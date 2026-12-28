import test from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { attend } from '../src/reading/attend.js'
import { chat } from '../src/reading/providers.js'
import { afterFailure, issue, trouble, waitText } from '../src/reading/trouble.js'

const local = { provider: 'ollama', model: 'gemma4:e4b' }
const cloud = { provider: 'openrouter', model: 'openrouter/free', key: 'ejemplo' }
const messages = [{ role: 'user', content: 'Hola' }]
const talk = (config, options) => attend(config, signal => chat(config, messages, { signal, count: 1, update() {} }), options)
const answer = () => new Response('{"message":{"content":"Pida ayuda hoy."},"done":true}\n')
const forever = signal => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }))

// Un Ollama de mentira: qué modelos tiene, cuál tiene abierto y qué contesta.
function ollama(t, { installed = ['gemma4:e4b'], open = () => [], chat: reply = answer }) {
  const calls = []
  t.mock.timers.enable({ apis: ['setTimeout'] })
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    const path = url.split('/').at(-1)
    calls.push(path)
    if (path === 'show') return installed.includes(JSON.parse(options.body).model) ? Response.json({}) : Response.json({ error: 'model not found' }, { status: 404 })
    if (path === 'ps') return Response.json({ models: open().map(model => ({ model })) })
    if (path === 'version') return Response.json({ version: '0' })
    return reply(options.signal)
  })
  const flush = async () => { for (let i = 0; i < 12; i++) await setImmediate() }
  return { calls, flush, pass: async seconds => {
    for (let i = 0; i < seconds; i++) { t.mock.timers.tick(1000); await flush() }
  } }
}
const settle = promise => { const out = {}; promise.then(value => { out.value = value }, error => { out.error = error }); return out }

test('Si el modelo no está instalado corta antes de pedir nada', async t => {
  const { calls } = ollama(t, { installed: [] })
  await assert.rejects(talk(local), { kind: 'missing' })
  assert.deepEqual(calls, ['show'])
})

test('Distingue un Ollama cerrado de uno que no admite esta página, sin quedarse esperando', async t => {
  let alive = false
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, { mode } = {}) => {
    calls.push(url)
    if (alive && mode === 'no-cors') return Response.json({})
    throw new TypeError('Failed to fetch')
  })
  await assert.rejects(talk(local), { kind: 'closed' })
  alive = true
  await assert.rejects(talk(local), { kind: 'blocked' })
  assert.ok(calls.every(url => !url.endsWith('/chat')))
})

test('Con la memoria llena corta de inmediato y dice cuánta falta, sin repetir el error crudo', async t => {
  const { calls } = ollama(t, { chat: () => Response.json({ error: 'model requires more system memory (9.6 GiB) than is available (5.2 GiB) secreto' }, { status: 500 }) })
  await assert.rejects(talk(local), error => {
    const { kind, title, text, door } = trouble(error, 'ollama')
    assert.equal(kind, 'memory')
    assert.match(title, /memoria/)
    assert.match(text, /Necesita 9,6 GB y hay 5,2 GB libres\. Cierre otras aplicaciones/)
    assert.match(door, /otro modelo/)
    assert.doesNotMatch(error.message, /secreto/)
    return true
  })
  assert.equal(calls.filter(path => path === 'chat').length, 1)
  assert.equal(trouble(issue('memory')).text.startsWith('Cierre'), true)
})

test('Si la IA está ocupada espera, avisa y sigue sola cuando se libera', async t => {
  let busy = 2
  const stages = []
  const { calls, pass } = ollama(t, { chat: () => busy-- > 0 ? Response.json({ error: 'server busy' }, { status: 503 }) : answer() })
  const out = settle(talk(local, { tell: stage => stages.push(stage) }))
  await pass(12)
  assert.equal(out.value, 'Pida ayuda hoy.')
  assert.equal(calls.filter(path => path === 'chat').length, 3)
  assert.ok(stages.includes('busy'))
  assert.match(waitText('busy'), /ocupada/)
})

test('Que haya otro modelo abierto no se cuenta como una causa: solo dice que se está cargando', async t => {
  let open = ['llama3.2:3b']
  const stages = []
  const { pass, flush } = ollama(t, { open: () => open, chat: forever })
  const controller = new AbortController()
  const out = settle(talk(local, { brief: true, signal: controller.signal, tell: stage => stages.push(stage) }))
  await pass(8)
  assert.equal(stages.at(-1), 'opening')
  open = ['gemma4:e4b', 'llama3.2:3b']
  await pass(40)
  assert.equal(stages.at(-1), 'slow')
  assert.equal(out.error, undefined)
  for (const stage of ['opening', 'slow', 'late', 'queue']) assert.doesNotMatch(waitText(stage), /memoria|otra aplicación|otro modelo|en uso|ocupad/i)
  for (const kind of ['slow', 'heavy', 'late']) assert.doesNotMatch(trouble(issue(kind)).text, /memoria|otra aplicación|en uso/i)
  controller.abort()
  await flush()
})

test('Un modelo que se abre o que va lento se cuenta, y nunca se queda cargando', async t => {
  let open = []
  const stages = []
  const { pass } = ollama(t, { open: () => open, chat: forever })
  const heavy = settle(talk(local, { brief: true, tell: stage => stages.push(stage) }))
  await pass(5)
  assert.equal(stages.at(-1), 'opening')
  await pass(180)
  assert.equal(heavy.error?.kind, 'heavy')
  open = ['gemma4:e4b', 'embeddinggemma:latest']
  const slow = settle(talk(local, { brief: true, tell: stage => stages.push(stage) }))
  await pass(5)
  assert.equal(stages.at(-1), 'asking')
  await pass(25)
  assert.equal(stages.at(-1), 'slow')
  await pass(160)
  assert.equal(slow.error?.kind, 'slow')
})

test('Lo que tarda en abrirse el modelo no se le quita al tiempo de leer', async t => {
  let open = []
  const { pass } = ollama(t, { open: () => open, chat: forever })
  const out = settle(talk(local, { brief: true }))
  await pass(90)
  open = ['gemma4:e4b']
  await pass(170)
  assert.equal(out.error, undefined)
  await pass(20)
  assert.equal(out.error?.kind, 'slow')
})

test('Una respuesta que se queda a medias se corta', async t => {
  const { pass } = ollama(t, { open: () => ['gemma4:e4b'], chat: () => new Response(new ReadableStream({
    start(controller) { controller.enqueue(new TextEncoder().encode('{"message":{"content":"Hable con calma. "}}\n')) },
  })) })
  const out = settle(talk(local))
  await pass(40)
  assert.equal(out.error, undefined)
  await pass(30)
  assert.equal(out.error?.kind, 'stuck')
})

test('Las respuestas locales van de una en una, y cancelar la primera deja pasar a la siguiente', async t => {
  let waiting = true
  const stages = []
  const { calls, flush } = ollama(t, { chat: signal => waiting ? forever(signal) : answer() })
  const controller = new AbortController()
  const first = settle(talk(local, { signal: controller.signal }))
  await flush()
  const second = settle(talk(local, { tell: stage => stages.push(stage) }))
  await flush()
  assert.deepEqual(stages, ['queue'])
  assert.equal(calls.filter(path => path === 'chat').length, 1)
  waiting = false
  controller.abort()
  await flush()
  assert.equal(first.error?.name, 'AbortError')
  assert.equal(second.value, 'Pida ayuda hoy.')
})

test('En la nube reintenta lo pasajero, corta lo que pide un arreglo y la prueba de los ajustes no espera', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let replies
  const good = () => Response.json({ choices: [{ message: { content: 'Vaya despacio.' }, finish_reason: 'stop' }] })
  const bad = code => () => Response.json({ error: { code, message: 'x' } }, { status: code })
  const call = t.mock.method(globalThis, 'fetch', async () => replies.shift()())
  const pass = async seconds => { for (let i = 0; i < seconds; i++) { t.mock.timers.tick(1000); for (let j = 0; j < 12; j++) await setImmediate() } }
  replies = [bad(429), good]
  const out = settle(talk(cloud))
  await pass(6)
  assert.equal(out.value, 'Vaya despacio.')
  for (const [code, kind] of [[401, 'key'], [402, 'credit']]) {
    replies = [bad(code)]
    await assert.rejects(talk(cloud), { kind })
  }
  const before = call.mock.callCount()
  replies = [bad(429), good]
  await assert.rejects(talk(cloud, { probe: true }), { kind: 'limit' })
  assert.equal(call.mock.callCount(), before + 1)
})

test('Una respuesta descartada no se cuenta como una IA caída', () => {
  assert.equal(afterFailure(trouble(issue('mismatch'))).state, 'success')
  assert.equal(afterFailure(trouble(issue('closed'))).state, 'error')
  assert.equal(afterFailure(trouble(new Error('x'), 'openrouter')).kind, 'unreachable')
})
