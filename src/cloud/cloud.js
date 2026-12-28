import { deleteReading as forgetReading, listReadings, portable, restore, writeReading } from '../reading/history.js'
import { consultantsKey, loadConsultants, mergeConsultants, writeConsultants } from '../reading/consultants.js'
import { cleanRecipient, recipientsKey } from '../reading/people.js'

// The history of this browser, copied to an account. The browser stays the
// one that is read: without connection, or without an account, nothing changes.
const sessionKey = 'oraculo.nube.sesion.v1'
const verifierKey = 'oraculo.nube.clave.v1'
const ownerKey = 'oraculo.nube.cuenta.v1'
const goneKey = 'oraculo.nube.borradas.v1'
const page = 500

// What Supabase's own mail service sends for the whole site. With an SMTP of
// the site this number is another one: change it here too.
export const linksPerHour = 2

const issues = {
  offline: ['No hay internet', 'Sus lecturas siguen en este navegador y se copiarán cuando vuelva la conexión.'],
  unreachable: ['No se pudo llegar a su cuenta', 'El servicio no responde; puede estar en pausa. Sus lecturas siguen en este navegador.'],
  expired: ['Su sesión terminó', 'Vuelva a entrar para seguir copiando las lecturas. Las de este navegador se conservan.'],
  link: ['Ese enlace ya no sirve', 'Los enlaces se usan una sola vez y vencen pronto. Pida uno nuevo y ábralo en este mismo navegador.'],
  address: ['No se pudo enviar el correo', 'Revise la dirección. Si está bien, este sitio todavía no puede escribir a correos externos: entre con Google.'],
  limit: ['Demasiados intentos seguidos', 'Espere cinco minutos antes de volver a intentarlo.'],
  soon: ['Acaba de pedir un enlace', 'Entre un enlace y otro hay que esperar 60 segundos. Revise también el correo no deseado.'],
  mails: ['Ya no quedan correos por ahora', 'El sitio envía como máximo ' + linksPerHour + ' enlaces por hora, sumando los de todas las personas. Espere hasta una hora, o entre con Google, que no tiene esa espera.'],
  setup: ['La cuenta no está lista en este sitio', 'Falta crear la tabla o sus permisos en la base de datos. Sus lecturas siguen en este navegador.'],
  space: ['No hay espacio en este navegador', 'Algunas lecturas de su cuenta no se pudieron traer. Borre las que no necesite y vuelva a copiar.'],
  server: ['No se pudo copiar el historial', 'El servicio falló. Lo intentaré de nuevo; sus lecturas siguen en este navegador.'],
}
export const cloudIssue = kind => ({ kind, title: issues[kind][0], text: issues[kind][1] })
export const cloudIssues = Object.keys(issues)

class CloudError extends Error {
  constructor(kind) {
    super(issues[kind][0])
    this.kind = kind
  }
}

const url64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const read = (storage, key) => { try { return JSON.parse(storage.getItem(key)) } catch { return null } }

export function createCloud(project, { storage, ask = (...args) => fetch(...args), now = Date.now }) {
  const listeners = new Set()
  let session = read(storage, sessionKey)
  let state = { user: session?.user || null, sent: '', working: false, at: 0, issue: null, foreign: false, version: 0 }
  let timer, running = null, again = false, held = () => null
  // Which version of each reading is known to be in the account.
  let copied = new Map(), copiedPeople = new Map()

  function set(patch) {
    state = { ...state, ...patch }
    listeners.forEach(listener => listener())
  }

  // Never echo what the server says: it can quote an address or a question.
  async function call(path, { method = 'GET', body, token, prefer } = {}) {
    let response
    try {
      response = await ask(project.url + path, {
        method, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(20000),
        headers: { apikey: project.key, ...(token && { Authorization: 'Bearer ' + token }), ...(body && { 'Content-Type': 'application/json' }), ...(prefer && { Prefer: prefer }) },
        ...(body && { body: JSON.stringify(body) }),
      })
    } catch { throw new CloudError(globalThis.navigator?.onLine === false ? 'offline' : 'unreachable') }
    if (!response.ok) {
      const { error_code: code, msg } = await response.json().catch(() => ({})) || {}
      const { status } = response
      if (path.startsWith('/rest/')) throw new CloudError(status === 401 ? 'expired' : status === 403 || status === 404 ? 'setup' : 'server')
      // The same code says that this person has to wait some seconds and that
      // the site has no more e-mails this hour: only the first one counts them.
      if (status === 429) throw new CloudError(code !== 'over_email_send_rate_limit' ? 'limit' : /\d+ seconds?/.test(msg) ? 'soon' : 'mails')
      if (path.includes('grant_type=refresh_token') && status < 500) throw new CloudError('expired')
      if (path.includes('grant_type=pkce') && status < 500) throw new CloudError('link')
      if (path.startsWith('/auth/v1/otp') && (status < 500 || code === 'email_address_not_authorized')) throw new CloudError('address')
      throw new CloudError('server')
    }
    return response.status === 204 ? null : response.json().catch(() => null)
  }

  // Google sends the name of the person. Whoever enters by e-mail has none.
  const nameOf = user => cleanRecipient(user.name || user.user_metadata?.full_name || user.user_metadata?.name || '')

  function keepSession(data) {
    session = data && { access: data.access_token, refresh: data.refresh_token, until: now() + (data.expires_in || 3600) * 1000,
      user: { id: data.user.id, email: data.user.email || '', name: nameOf(data.user) } }
    if (session) storage.setItem(sessionKey, JSON.stringify(session))
    else storage.removeItem(sessionKey)
    // Google may give the name later than the first entry.
    if (session && state.user?.id === session.user.id && state.user.name !== session.user.name) set({ user: session.user })
  }

  // A refresh token works once. With several tabs open, only one spends it.
  async function token() {
    const renew = async () => {
      session = read(storage, sessionKey)
      if (!session) throw new CloudError('expired')
      if (session.until - now() > 60000) return session.access
      const data = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh } })
      keepSession({ ...data, user: data.user || session.user })
      return session.access
    }
    return globalThis.navigator?.locks ? navigator.locks.request(sessionKey, renew) : renew()
  }

  async function challenge() {
    const verifier = url64(crypto.getRandomValues(new Uint8Array(48)))
    storage.setItem(verifierKey, JSON.stringify(verifier))
    return url64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
  }

  function fail(error) {
    const kind = error instanceof CloudError ? error.kind : 'server'
    if (kind === 'expired') {
      keepSession(null)
      set({ user: null })
    }
    set({ issue: cloudIssue(kind) })
    return false
  }

  const gone = () => read(storage, goneKey) || {}

  async function exchange() {
    const access = await token()
    const localConsultants = await loadConsultants(storage)
    const remoteConsultants = new Map()
    for (let from = 0; ; from += page) {
      const rows = await call('/rest/v1/consultantes?select=id,updated,name,profile&order=id&limit=' + page + '&offset=' + from, { token: access })
      rows.forEach(row => {
        if (typeof row?.id === 'string' && typeof row.name === 'string' && Number.isSafeInteger(row.updated)) remoteConsultants.set(row.id, row)
      })
      if (rows.length < page) break
    }
    const consultantUp = [], consultantDown = []
    let changed = false
    for (const consultant of localConsultants) {
      const row = remoteConsultants.get(consultant.id)
      if (!row || row.updated < consultant.updated) consultantUp.push(consultant)
    }
    for (const [id, row] of remoteConsultants) {
      const local = localConsultants.find(item => item.id === id)
      if (!local || local.updated < row.updated) consultantDown.push(row)
    }
    for (let i = 0; i < consultantUp.length; i += 50) {
      await call('/rest/v1/consultantes?on_conflict=user_id,id', { method: 'POST', token: access, body: consultantUp.slice(i, i + 50), prefer: 'resolution=merge-duplicates,return=minimal' })
    }
    const consultants = mergeConsultants(localConsultants, consultantDown)
    copiedPeople = new Map(consultants.map(item => [item.id, item.updated]))
    if (consultantDown.length) {
      await writeConsultants(storage, consultants)
      changed = true
    }
    const remote = new Map()
    for (let from = 0; ; from += page) {
      const rows = await call('/rest/v1/lecturas?select=id,updated,deleted,consultante_id&order=id&limit=' + page + '&offset=' + from, { token: access })
      rows.forEach(row => remote.set(row.id, row))
      if (rows.length < page) break
    }
    const local = new Map(listReadings(storage).records.map(record => [record.id, record]))
    const erased = gone()
    const up = [], down = []
    for (const [id, at] of Object.entries(erased)) {
      const row = remote.get(id)
      // Somebody went on with it on another device after it was deleted here.
      if (row && !row.deleted && row.updated <= at) {
        // Every row of one shipment carries the same columns.
        up.push({ id, updated: at, deleted: true, consultante_id: null, data: null })
        remote.delete(id)
      }
    }
    for (const [id, record] of local) {
      const row = remote.get(id)
      if (!row || row.updated < record.updated) up.push({ id, updated: record.updated, deleted: false,
        consultante_id: copiedPeople.has(record.consultantId) ? record.consultantId : null, data: portable(record) })
    }
    for (const [id, row] of remote) {
      const record = local.get(id)
      // The reading on the table is never changed under the reader's eyes.
      if (id === held() || (record && record.updated >= row.updated)) continue
      if (!row.deleted) down.push(id)
      else if (record) {
        forgetReading(storage, id)
        changed = true
      }
    }
    for (let i = 0; i < up.length; i += 50) {
      await call('/rest/v1/lecturas?on_conflict=user_id,id', { method: 'POST', token: access, body: up.slice(i, i + 50), prefer: 'resolution=merge-duplicates,return=minimal' })
    }
    const left = gone()
    for (const id of Object.keys(erased)) if (left[id] === erased[id]) delete left[id]
    storage.setItem(goneKey, JSON.stringify(left))
    let full = false
    for (let i = 0; i < down.length && !full; i += 50) {
      const rows = await call('/rest/v1/lecturas?select=data,consultante_id&id=in.(' + down.slice(i, i + 50).join(',') + ')', { token: access })
      for (const { data, consultante_id } of rows) {
        // What comes back is checked like any imported copy.
        const record = data && restore({ ...data, ...(consultante_id && { consultantId: consultante_id }) })
        if (!record) continue
        try { writeReading(storage, record) } catch { full = true; break }
        changed = true
      }
    }
    storage.setItem(ownerKey, JSON.stringify(session.user.id))
    copied = new Map([...local.values()].map(record => [record.id, record.updated]))
    for (const { id, updated } of remote.values()) copied.set(id, Math.max(updated, copied.get(id) || 0))
    set({ at: now(), issue: full ? cloudIssue('space') : null, ...(changed && { version: state.version + 1 }) })
    return true
  }

  function sync() {
    if (!state.user) return Promise.resolve(false)
    // On a shared computer, what one person read is not sent to another's account.
    const owner = read(storage, ownerKey)
    if (running) {
      again = true
      return running
    }
    clearTimeout(timer)
    if (owner && owner !== state.user.id && (listReadings(storage).records.length || storage.getItem(consultantsKey) !== null)) {
      set({ foreign: true })
      return Promise.resolve(false)
    }
    set({ working: true })
    // The server may be stricter with the time than this computer's clock.
    running = exchange().catch(error => {
      if (error.kind !== 'expired' || !session?.refresh) throw error
      storage.setItem(sessionKey, JSON.stringify({ ...session, until: 0 }))
      return exchange()
    }).catch(fail).then(done => {
      running = null
      set({ working: false })
      if (again) {
        again = false
        later()
      }
      return done
    })
    return running
  }

  function later(wait = 1500) {
    if (!state.user) return
    clearTimeout(timer)
    timer = setTimeout(sync, wait)
  }

  return {
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener) },
    get: () => state,
    sync, later,
    hold(reader) { held = reader },
    sessionKey,

    // Another tab came in or went out.
    look() {
      session = read(storage, sessionKey)
      if ((session?.user.id || null) === (state.user?.id || null)) return
      set({ user: session?.user || null, sent: '', issue: null, foreign: false, version: state.version + 1 })
      later(1000)
    },

    // A reading was deleted here: its copy goes too.
    erased(ids) {
      if (!state.user) return
      storage.setItem(goneKey, JSON.stringify({ ...gone(), ...Object.fromEntries(ids.map(id => [id, now()])) }))
      later(200)
    },

    async providers() {
      const { external = {} } = await call('/auth/v1/settings') || {}
      return { email: external.email !== false, google: !!external.google }
    },

    async sendLink(email, home) {
      set({ issue: null })
      try {
        const code = await challenge()
        await call('/auth/v1/otp?redirect_to=' + encodeURIComponent(home), { method: 'POST', body: { email, create_user: true, code_challenge: code, code_challenge_method: 's256' } })
        set({ sent: email })
        return true
      } catch (error) { return fail(error) }
    },
    forgetLink() { set({ sent: '', issue: null }) },

    async googleAddress(home) {
      return project.url + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(home) + '&code_challenge=' + await challenge() + '&code_challenge_method=s256'
    },

    // Back from the e-mail or from Google, with a code that only this browser
    // can turn into a session.
    async arrive(address) {
      const query = new URL(address).searchParams
      const code = query.get('code')
      const refused = query.get('error_code') || query.get('error') || /[#&]error(?:_code)?=/.test(new URL(address).hash)
      if (!code && !refused) return false
      const verifier = read(storage, verifierKey)
      if (!verifier) return fail(new CloudError('link')) || 'refused'
      storage.removeItem(verifierKey)
      if (refused) return fail(new CloudError('link')) || 'refused'
      try {
        keepSession(await call('/auth/v1/token?grant_type=pkce', { method: 'POST', body: { auth_code: code, code_verifier: verifier } }))
        set({ user: session.user, sent: '', issue: null })
        sync()
        return 'in'
      } catch (error) { return fail(error) || 'refused' }
    },

    // The readings of somebody else that were left in this browser.
    adopt() {
      storage.removeItem(ownerKey)
      set({ foreign: false })
      return sync()
    },
    async sweep() {
      const records = listReadings(storage).records
      const active = records.find(record => record.id === held())
      for (const { id } of records) if (id !== held()) forgetReading(storage, id)
      if (active?.consultantId) {
        const consultants = await loadConsultants(storage)
        await writeConsultants(storage, consultants.filter(item => item.id === active.consultantId))
      } else storage.removeItem(consultantsKey)
      storage.removeItem(ownerKey)
      storage.removeItem(goneKey)
      storage.removeItem(recipientsKey)
      set({ foreign: false, version: state.version + 1 })
      return sync()
    },

    // Leaving takes from this browser only what is known to be in the account.
    async leave() {
      await running
      const done = !state.foreign && await sync()
      let left = !done
      if (done) for (const { id, updated } of listReadings(storage).records) {
        // One may have been saved while the rest were travelling.
        if (id !== held() && copied.get(id) >= updated) forgetReading(storage, id)
        else left = true
      }
      const people = await loadConsultants(storage)
      const staying = new Set(listReadings(storage).records.map(record => record.consultantId))
      const stay = people.filter(item => !done || staying.has(item.id) || !(copiedPeople.get(item.id) >= item.updated))
      if (stay.length) left = true
      if (!stay.length) storage.removeItem(consultantsKey)
      else if (stay.length < people.length) await writeConsultants(storage, stay)
      if (!left) storage.removeItem(recipientsKey)
      const access = session?.access
      clearTimeout(timer)
      keepSession(null)
      // Whoever comes in next is asked about what stays here.
      if (!left) storage.removeItem(ownerKey)
      if (done) storage.removeItem(goneKey)
      set({ user: null, at: 0, issue: null, foreign: false, version: state.version + 1 })
      if (access) await call('/auth/v1/logout?scope=local', { method: 'POST', token: access }).catch(() => {})
      return done
    },

    async eraseCopy() {
      try {
        await call('/rest/v1/lecturas?id=neq.', { method: 'DELETE', token: await token() })
        await call('/rest/v1/consultantes?id=neq.', { method: 'DELETE', token: await token() })
      } catch (error) { return fail(error) }
      clearTimeout(timer)
      const access = session?.access
      const owner = session?.user.id
      keepSession(null)
      const hasLocal = listReadings(storage).records.length || (await loadConsultants(storage)).length
      if (hasLocal && owner) storage.setItem(ownerKey, JSON.stringify(owner))
      else storage.removeItem(ownerKey)
      storage.removeItem(goneKey)
      set({ user: null, at: 0, issue: null })
      if (access) await call('/auth/v1/logout?scope=local', { method: 'POST', token: access }).catch(() => {})
      return true
    },
  }
}
