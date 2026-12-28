import { createHash } from 'node:crypto'

// La parte de Supabase que usa el sitio, en memoria y con las reglas de
// supabase/lecturas.sql: enlaces de un solo uso, sesiones que vencen y filas
// que solo ve su dueño.
export function fakeSupabase({ key = 'sb_publishable_prueba', members = null, names = {} } = {}) {
  const codes = new Map(), access = new Map(), refresh = new Map(), rows = new Map(), people = new Map(), calls = []
  let serial = 0, down = false
  const reply = (body, status = 200) => new Response(body === null ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  const grant = user => {
    const n = ++serial
    access.set('acceso-' + n, user)
    refresh.set('renueva-' + n, user)
    return { access_token: 'acceso-' + n, refresh_token: 'renueva-' + n, expires_in: 3600, user }
  }
  async function ask(address, { method = 'GET', headers = {}, body } = {}) {
    const { pathname, searchParams: query } = new URL(address)
    calls.push(method + ' ' + pathname)
    if (down) throw new TypeError('Failed to fetch')
    if (headers.apikey !== key) return reply({ message: 'Invalid API key' }, 401)
    const data = body && JSON.parse(body)
    if (pathname === '/auth/v1/settings') return reply({ external: { email: true, google: false } })
    if (pathname === '/auth/v1/otp') {
      if (members && !members.includes(data.email)) return reply({ code: 400, error_code: 'email_address_not_authorized', msg: data.email }, 400)
      const code = 'codigo-' + ++serial
      codes.set(code, { email: data.email, challenge: data.code_challenge })
      return reply({})
    }
    if (pathname === '/auth/v1/token' && query.get('grant_type') === 'pkce') {
      const wanted = codes.get(data.auth_code)
      codes.delete(data.auth_code)
      if (!wanted || createHash('sha256').update(data.code_verifier).digest('base64url') !== wanted.challenge) return reply({ error_code: 'flow_state_not_found' }, 404)
      return reply(grant({ id: 'id-' + wanted.email, email: wanted.email, user_metadata: names[wanted.email] ? { full_name: names[wanted.email] } : {} }))
    }
    if (pathname === '/auth/v1/token') {
      const user = refresh.get(data.refresh_token)
      refresh.delete(data.refresh_token)
      return user ? reply(grant(user)) : reply({ error_code: 'refresh_token_not_found' }, 400)
    }
    const token = (headers.Authorization || '').replace('Bearer ', '')
    const user = access.get(token)
    if (pathname === '/auth/v1/logout') { access.delete(token); return reply(null, 204) }
    if (!user) return reply({ code: 'PGRST301' }, 401)
    const guests = pathname.endsWith('/consultantes')
    const table = guests ? people : rows
    const own = [...table.values()].filter(row => row.user_id === user.id)
    if (method === 'DELETE') { own.forEach(row => table.delete(row.user_id + '/' + row.id)); return reply(null, 204) }
    if (method === 'POST') {
      // PostgREST rechaza un envío cuyas filas no traen las mismas columnas.
      if (new Set(data.map(row => Object.keys(row).sort().join())).size > 1) return reply({ code: 'PGRST102' }, 400)
      for (const row of data) {
        if (!guests && row.consultante_id && !people.has(user.id + '/' + row.consultante_id)) return reply({ code: '23503' }, 409)
        const place = user.id + '/' + row.id
        if ((!guests && row.deleted !== (row.data === null)) || !/^[a-z0-9-]{1,64}$/.test(row.id)) return reply({ code: '23514' }, 400)
        if (!table.has(place) || table.get(place).updated <= row.updated) table.set(place, { ...row, user_id: user.id })
      }
      return reply(null, 201)
    }
    const only = /^in\.\((.*)\)$/.exec(query.get('id') || '')?.[1].split(',')
    const fields = query.get('select').split(',')
    const start = Number(query.get('offset') || 0)
    return reply(own.filter(row => !only || only.includes(row.id)).sort((a, b) => a.id < b.id ? -1 : 1).slice(start, start + Number(query.get('limit') || 1000))
      .map(row => Object.fromEntries(fields.map(f => [f, row[f]]))))
  }
  return { ask, rows, people, calls, lastCode: () => [...codes.keys()].at(-1), expire: () => access.clear(), cut: value => { down = value }, forget: () => { access.clear(); refresh.clear() } }
}
