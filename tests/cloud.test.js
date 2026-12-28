import { Buffer } from 'node:buffer'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cloudIssue, cloudIssues, createCloud } from '../src/cloud/cloud.js'
import { cloudProject, isSecretKey } from '../src/cloud/project.js'
import { decks } from '../src/reading/decks.js'
import { spreads } from '../src/reading/spreads.js'
import { automaticKey, deleteReading, keepsReadings, listReadings, saveReading } from '../src/reading/history.js'
import { consultantsKey } from '../src/reading/consultants.js'
import { fakeSupabase } from './supabase.mjs'

const project = { url: 'https://ejemplo.supabase.co', key: 'sb_publishable_prueba' }
const home = 'https://mesa.example/'

function memory() {
  const values = new Map()
  return {
    get length() { return values.size }, key: i => [...values.keys()][i], getItem: name => values.get(name) ?? null,
    setItem: (name, value) => values.set(name, value), removeItem: name => values.delete(name),
  }
}
const reading = question => ({
  deck: 'rider-waite', spread: spreads[0], question, picked: [26, 4, 64].map(n => ({ ...decks['rider-waite'][n - 1], inverted: false })),
  result: { text: 'Hable del acuerdo.', by: 'Lectura sin IA' }, turns: [],
})
const asked = storage => listReadings(storage).records.map(r => r.question).sort()

async function enter(server, email, storage = memory(), options) {
  const cloud = createCloud(project, { storage, ask: server.ask, ...options })
  assert.equal(await cloud.sendLink(email, home), true)
  assert.equal(await cloud.arrive(home + '?code=' + server.lastCode()), 'in')
  await cloud.sync()
  return { cloud, storage }
}

test('Las lecturas se guardan solas, salvo que alguien lo haya apagado', () => {
  const storage = memory()
  assert.equal(keepsReadings(storage), true)
  storage.setItem(automaticKey, 'false')
  assert.equal(keepsReadings(storage), false)
})

test('Sin proyecto no hay cuenta, y una clave secreta nunca sirve', () => {
  assert.equal(cloudProject({}), null)
  assert.equal(cloudProject(), null)
  assert.equal(cloudProject({ VITE_SUPABASE_URL: 'http://ejemplo.supabase.co', VITE_SUPABASE_KEY: project.key }), null)
  assert.deepEqual(cloudProject({ VITE_SUPABASE_URL: project.url + '/', VITE_SUPABASE_KEY: ' ' + project.key }), project)
  const role = value => 'x.' + Buffer.from(JSON.stringify({ role: value })).toString('base64url') + '.y'
  for (const key of ['sb_secret_abc', role('service_role')]) {
    assert.ok(isSecretKey(key))
    assert.equal(cloudProject({ VITE_SUPABASE_URL: project.url, VITE_SUPABASE_KEY: key }), null)
  }
  assert.ok(!isSecretKey(role('anon')))
})

test('Una lectura pasa a otro dispositivo, con sus cambios y sus borrados', async () => {
  const server = fakeSupabase()
  const first = memory()
  const saved = saveReading(first, reading('¿Cómo hablo con mi papá?'))
  const { cloud: laptop } = await enter(server, 'ana@example.com', first)
  const { cloud: phone, storage: second } = await enter(server, 'ana@example.com')
  assert.deepEqual(asked(second), ['¿Cómo hablo con mi papá?'])
  assert.deepEqual(listReadings(second).records[0].picked.map(c => c.number), [26, 4, 64])
  // Sigue la conversación en el teléfono.
  const [copy] = listReadings(second).records
  await new Promise(r => setTimeout(r, 3))
  saveReading(second, { ...reading('¿Cómo hablo con mi papá?'), turns: [{ question: '¿Por qué?', focus: null, answer: 'Por el acuerdo.', by: 'Ollama' }] }, copy)
  await phone.sync()
  await laptop.sync()
  assert.equal(listReadings(first).records[0].turns.length, 1)
  await new Promise(r => setTimeout(r, 3))
  laptop.erased([saved.id])
  deleteReading(first, saved.id)
  await laptop.sync()
  await phone.sync()
  assert.deepEqual(asked(second), [])
  assert.equal([...server.rows.values()][0].data, null)
  // Y no reaparece.
  await laptop.sync()
  assert.deepEqual(asked(first), [])
})

test('Cada cuenta ve solo lo suyo y no recibe lo que otra persona leyó en este navegador', async () => {
  const server = fakeSupabase()
  const shared = memory()
  saveReading(shared, reading('Lo de Ana'))
  const { cloud } = await enter(server, 'ana@example.com', shared)
  server.forget()
  await cloud.sync()
  assert.equal(cloud.get().user, null)
  assert.equal(cloud.get().issue.kind, 'expired')
  assert.deepEqual(asked(shared), ['Lo de Ana'])
  const other = createCloud(project, { storage: shared, ask: server.ask })
  await other.sendLink('beto@example.com', home)
  await other.arrive(home + '?code=' + server.lastCode())
  await other.sync()
  assert.equal(other.get().foreign, true)
  assert.ok([...server.rows.values()].every(row => row.user_id === 'id-ana@example.com'))
  await other.sweep()
  assert.deepEqual(asked(shared), [])
  assert.equal(other.get().foreign, false)
  const { storage } = await enter(server, 'ana@example.com')
  assert.deepEqual(asked(storage), ['Lo de Ana'])
})

test('Salir quita de este navegador lo que ya está en la cuenta, y nada si no se pudo copiar', async () => {
  const server = fakeSupabase()
  const { cloud, storage } = await enter(server, 'ana@example.com')
  saveReading(storage, reading('Sin copiar'))
  server.cut(true)
  assert.equal(await cloud.leave(), false)
  assert.deepEqual(asked(storage), ['Sin copiar'])
  server.cut(false)
  const again = await enter(server, 'ana@example.com', storage)
  assert.equal(await again.cloud.leave(), true)
  assert.deepEqual(asked(storage), [])
  assert.ok(!Array.from({ length: storage.length }, (_, i) => storage.key(i)).some(name => name.startsWith('oraculo.nube')))
  const { cloud: last, storage: here } = await enter(server, 'ana@example.com')
  assert.deepEqual(asked(here), ['Sin copiar'])
  assert.equal(await last.eraseCopy(), true)
  assert.equal(server.rows.size, 0)
  assert.deepEqual(asked(here), ['Sin copiar'])
})

test('Lo que se guarda mientras se sale no se pierde', async () => {
  const server = fakeSupabase()
  let slow = null
  const ask = async (address, options) => {
    const answer = await server.ask(address, options)
    if (slow && options.method === 'POST' && address.includes('/rest/')) slow()
    return answer
  }
  const storage = memory()
  const cloud = createCloud(project, { storage, ask })
  await cloud.sendLink('ana@example.com', home)
  await cloud.arrive(home + '?code=' + server.lastCode())
  await cloud.sync()
  saveReading(storage, reading('Primera'))
  slow = () => { slow = null; saveReading(storage, reading('A última hora')) }
  assert.equal(await cloud.leave(), true)
  assert.deepEqual(asked(storage), ['A última hora'])
  assert.deepEqual([...server.rows.values()].map(row => row.data.question), ['Primera'])
  // Y no pasa sin preguntar a la cuenta de otra persona.
  const other = createCloud(project, { storage, ask })
  await other.sendLink('beto@example.com', home)
  await other.arrive(home + '?code=' + server.lastCode())
  assert.equal(other.get().foreign, true)
})

test('La lectura que está en la mesa no cambia mientras se lee', async () => {
  const server = fakeSupabase()
  const { cloud, storage } = await enter(server, 'ana@example.com')
  const saved = saveReading(storage, reading('En la mesa'))
  await cloud.sync()
  const { cloud: other, storage: far } = await enter(server, 'ana@example.com')
  await new Promise(r => setTimeout(r, 3))
  other.erased([saved.id])
  deleteReading(far, saved.id)
  await other.sync()
  let table = saved.id
  cloud.hold(() => table)
  await cloud.sync()
  assert.deepEqual(asked(storage), ['En la mesa'])
  table = null
  await cloud.sync()
  assert.deepEqual(asked(storage), [])
})

test('La sesión se renueva sola y las fallas dicen qué pasa sin repetir el correo', async () => {
  const server = fakeSupabase({ members: ['ana@example.com'] })
  let time = Date.now()
  const { cloud } = await enter(server, 'ana@example.com', memory(), { now: () => time })
  time += 2 * 3600 * 1000
  server.expire()
  assert.equal(await cloud.sync(), true)
  // El servidor la da por vencida antes que el reloj de este equipo.
  server.expire()
  assert.equal(await cloud.sync(), true)
  server.cut(true)
  assert.equal(await cloud.sync(), false)
  assert.equal(cloud.get().issue.kind, 'unreachable')
  assert.ok(cloud.get().user)
  server.cut(false)
  const stranger = createCloud(project, { storage: memory(), ask: server.ask })
  assert.equal(await stranger.sendLink('otra@example.com', home), false)
  assert.equal(stranger.get().issue.kind, 'address')
  assert.doesNotMatch(JSON.stringify(stranger.get().issue), /otra@/)
})

test('Al pedir demasiados enlaces dice cuál es el límite y cuánto esperar', async () => {
  const refusal = async body => {
    const cloud = createCloud(project, { storage: memory(), ask: async () => new Response(JSON.stringify(body), { status: 429 }) })
    assert.equal(await cloud.sendLink('ana@example.com', home), false)
    return cloud.get().issue
  }
  const mails = await refusal({ code: 429, error_code: 'over_email_send_rate_limit', msg: 'email rate limit exceeded' })
  assert.equal(mails.kind, 'mails')
  assert.match(mails.text, /2 enlaces por hora.*una hora/)
  const soon = await refusal({ code: 429, error_code: 'over_email_send_rate_limit', msg: 'For security purposes, you can only request this after 43 seconds.' })
  assert.equal(soon.kind, 'soon')
  assert.match(soon.text, /60 segundos/)
  assert.equal((await refusal({ error_code: 'over_request_rate_limit' })).kind, 'limit')
  assert.equal((await refusal({})).kind, 'limit')
})

test('El enlace sirve una vez y solo en el navegador que lo pidió', async () => {
  const server = fakeSupabase()
  const mine = createCloud(project, { storage: memory(), ask: server.ask })
  await mine.sendLink('ana@example.com', home)
  const link = home + '?code=' + server.lastCode()
  const other = createCloud(project, { storage: memory(), ask: server.ask })
  assert.equal(await other.arrive(link), 'refused')
  assert.equal(await mine.arrive(home), false)
  assert.equal(await mine.arrive(link), 'in')
  assert.equal(await mine.arrive(link), 'refused')
  assert.equal(await other.arrive(home + '#error=access_denied&error_code=otp_expired'), 'refused')
  for (const kind of cloudIssues) assert.ok(cloudIssue(kind).text)
})

test('Google da el nombre, y los consultantes salen con la cuenta sin romper la relación con sus lecturas', async () => {
  const server = fakeSupabase({ names: { 'ana@example.com': '  Ana   María Pérez ' } })
  const storage = memory()
  // Una lectura cuyo consultante todavía no existe no puede impedir la copia.
  saveReading(storage, { ...reading('Con dueño'), person: 'Ana', consultantId: 'sin-registro' })
  const { cloud } = await enter(server, 'ana@example.com', storage)
  assert.equal(cloud.get().user.name, 'Ana María Pérez')
  assert.equal(cloud.get().issue, null)
  assert.equal(server.rows.size, 1)
  // Un borrado y una lectura nueva viajan en el mismo envío.
  const [old] = listReadings(storage).records
  await new Promise(r => setTimeout(r, 3))
  cloud.erased([old.id])
  deleteReading(storage, old.id)
  saveReading(storage, reading('Otra'))
  assert.equal(await cloud.sync(), true)
  assert.equal(await cloud.leave(), true)
  assert.equal(storage.getItem(consultantsKey), null)
})
