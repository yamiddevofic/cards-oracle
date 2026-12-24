import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate } from 'node:timers/promises'
import { chatProbe, memoryProbe } from '../src/reading/checks.js'

const basic = { provider: 'basic', model: '', key: '', autoTest: true }
const local = { ...basic, provider: 'ollama', model: 'gemma4:e4b', embeddingModel: 'embeddinggemma:latest' }
const cloud = { ...basic, provider: 'openrouter', model: 'openrouter/free', key: 'ejemplo' }

function setup(t, create = chatProbe) {
  const states = []
  const probe = create(state => states.push(state))
  t.mock.timers.enable({ apis: ['setTimeout'] })
  t.after(() => probe.stop())
  return {
    probe, states, latest: () => states.at(-1),
    tick: async (ms = 950) => { t.mock.timers.tick(ms); await setImmediate() },
  }
}

test('La prueba automática agrupa la escritura y se conserva al guardar o reabrir los ajustes', async t => {
  const { probe, latest, tick } = setup(t)
  const call = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.match(url, /localhost:11434\/api\/chat$/)
    const body = JSON.parse(options.body)
    assert.equal(body.model, local.model)
    assert.equal(body.messages.length, 1)
    assert.match(body.messages[0].content, /OK/)
    return Response.json({ message: { content: 'OK' } })
  })
  probe.select(basic, basic)
  probe.select({ ...local, model: 'gem' }, basic)
  await tick(650)
  probe.select(local, basic)
  await tick(500)
  assert.equal(call.mock.callCount(), 0)
  probe.select(local, local)
  await tick(500)
  assert.equal(latest().state, 'success')
  probe.select({ ...local, reverse: false }, local)
  probe.select({ ...local, embeddingModel: 'otro' }, local)
  await tick()
  assert.equal(call.mock.callCount(), 1)
})

test('La clave se comprueba antes de la generación y una clave inválida detiene la prueba', async t => {
  const { probe, latest, states, tick } = setup(t)
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push(url.split('/').at(-1))
    if (options.headers.Authorization === 'Bearer incorrecta') return Response.json({}, { status: 401 })
    if (url.endsWith('/key')) return Response.json({ data: { label: 'privado' } })
    assert.equal(options.headers.Authorization, 'Bearer ejemplo')
    return Response.json({ choices: [{ message: { content: 'OK' } }] })
  })
  probe.select({ ...cloud, key: '' }, basic)
  await tick()
  assert.deepEqual(calls, [])
  probe.select({ ...cloud, key: 'incorrecta' }, basic)
  await tick()
  assert.deepEqual(calls, ['key'])
  assert.equal(latest().state, 'error')
  probe.select(cloud, basic)
  await tick()
  assert.deepEqual(calls, ['key', 'key', 'completions'])
  assert.equal(latest().state, 'success')
  assert.ok(states.some(s => s?.stage === 'key'))
  assert.ok(states.some(s => s?.stage === 'model' && s.verified))
  assert.doesNotMatch(JSON.stringify(states), /privado|ejemplo/)
})

test('Se puede cancelar, desactivar y probar a mano sin reintentos al guardar', async t => {
  const { probe, latest, tick } = setup(t)
  const call = t.mock.method(globalThis, 'fetch', async () => Response.json({ data: {} }))
  probe.select(cloud, cloud)
  probe.cancel()
  probe.select(cloud, cloud)
  await tick()
  assert.equal(latest().state, 'idle')
  const manual = { ...cloud, autoTest: false }
  probe.select(manual, manual)
  await tick()
  assert.equal(call.mock.callCount(), 0)
  await probe.run('key')
  assert.equal(latest().state, 'verified')
  await tick()
  assert.equal(call.mock.callCount(), 1)
})

test('Una prueba atrasada no sustituye el resultado de otra conexión ni de una lectura real', async t => {
  const { probe, latest, tick } = setup(t)
  let release, first
  const call = t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (!first) {
      first = options.signal
      await new Promise(resolve => { release = resolve })
      return Response.json({}, { status: 404 })
    }
    return Response.json({ message: { content: 'OK' } })
  })
  probe.select(local, local)
  await tick()
  const edited = { ...local, model: 'otro' }
  probe.select(edited, local)
  assert.ok(first.aborted)
  await tick()
  release()
  await setImmediate()
  assert.equal(latest().state, 'success')
  probe.select(local, local)
  probe.report(local, { state: 'success', seconds: 123 })
  await tick()
  assert.equal(latest().seconds, 123)
  assert.equal(call.mock.callCount(), 2)
})

test('Los embeddings se comprueban una vez y solo en Ollama, aunque el proveedor de texto cambie', async t => {
  const { probe, latest, tick } = setup(t, memoryProbe)
  const call = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.match(url, /localhost:11434\/api\/embed$/)
    assert.equal(options.headers.Authorization, undefined)
    assert.deepEqual(JSON.parse(options.body).input, ['Prueba de memoria local'])
    return Response.json({ embeddings: [[0.2, 0.1]] })
  })
  probe.select(cloud, cloud)
  await tick()
  assert.equal(call.mock.callCount(), 0)
  probe.select({ ...cloud, embeddingModel: local.embeddingModel }, cloud)
  await tick()
  assert.match(latest().detail, /2 dimensiones/)
  probe.select(local, local)
  await tick()
  assert.equal(call.mock.callCount(), 1)
})
