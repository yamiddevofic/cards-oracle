import test from 'node:test'
import assert from 'node:assert/strict'
import { chat, connectionError, listModels, normalizeConfig, ProviderError, sameConnection, testConnection, verifyOpenRouterKey } from '../src/reading/providers.js'

const local = { provider: 'ollama', model: 'gemma4:e4b', key: 'ignored' }
const cloud = { provider: 'openrouter', model: 'openrouter/free', key: '  Bearer prueba-ficticia  ' }
const messages = [{ role: 'user', content: 'carta del día' }]

test('Ollama dispone de más tiempo para procesar la mesa antes del primer fragmento y aún se puede cancelar', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let controller
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    t.mock.timers.tick(160000)
    options.signal.throwIfAborted()
    controller?.abort()
    options.signal.throwIfAborted()
    return new Response('{"message":{"content":"Fíjate en las copas."},"done":true}\n')
  })
  const options = { count: 3, update() {} }
  assert.equal(await chat(local, messages, options), 'Fíjate en las copas.')
  await assert.rejects(testConnection(local), { name: 'TimeoutError' })
  await assert.rejects(chat(cloud, messages, options), { name: 'TimeoutError' })
  controller = new AbortController()
  await assert.rejects(chat(local, messages, { ...options, signal: controller.signal }), { name: 'AbortError' })
})

test('La lista de modelos no lleva credenciales y separa chat de embeddings', async t => {
  const get = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.headers, undefined)
    assert.equal(options.credentials, 'omit')
    if (url === 'http://localhost:11434/api/tags') return Response.json({ models: [
      { name: 'llama3.2:3b' }, { model: 'gemma4:e4b' }, { name: 'embeddinggemma:latest' },
      { name: 'vectores', capabilities: ['embedding'] },
    ] })
    assert.equal(url, 'https://openrouter.ai/api/v1/models')
    return Response.json({ data: [
      { id: 'vendor/chat', reasoning: { mandatory: false } },
      { id: 'vendor/audio', architecture: { output_modalities: ['audio'] } },
      { id: 'openrouter/free' },
      { id: 'vendor/razonador:free', reasoning: { mandatory: true, supported_efforts: ['high', 'low'] } },
    ] })
  })
  assert.deepEqual((await listModels('ollama')).map(m => m.id), ['gemma4:e4b', 'llama3.2:3b'])
  assert.deepEqual(await listModels('openrouter'), [
    { id: 'openrouter/free', reasoning: undefined },
    { id: 'vendor/razonador:free', reasoning: 'low' },
    { id: 'vendor/chat', reasoning: 'off' },
  ])
  assert.equal(get.mock.callCount(), 2)
})

test('Verificar la clave consulta solo la cuenta y no envía una generación ni expone datos', async t => {
  const get = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://openrouter.ai/api/v1/key')
    assert.equal(options.body, undefined)
    assert.equal(options.method ?? 'GET', 'GET')
    assert.equal(options.cache, 'no-store')
    assert.equal(options.redirect, 'error')
    assert.equal(options.headers.Authorization, 'Bearer prueba-ficticia')
    return Response.json({ data: { label: 'privado', usage: 30 } })
  })
  assert.equal(await verifyOpenRouterKey(cloud), undefined)
  await assert.rejects(verifyOpenRouterKey(local), /Selecciona OpenRouter/)
  await assert.rejects(verifyOpenRouterKey({ ...cloud, key: '  ' }), /Introduce la clave/)
  await assert.rejects(testConnection({ ...cloud, key: 'clave con espacios' }), /caracteres no válidos/)
  await assert.rejects(testConnection({ ...cloud, model: '   ' }), /modelo/)
  assert.equal(get.mock.callCount(), 1)
  assert.equal(normalizeConfig(local).key, '')
  assert.equal(normalizeConfig({ ...cloud, key: 'Authorization: Bearer ejemplo ' }).key, 'ejemplo')
  assert.ok(!sameConnection(cloud, { ...cloud, key: 'nueva' }))
  assert.ok(!sameConnection(cloud, { ...cloud, model: 'nuevo' }))
  assert.ok(sameConnection(cloud, { ...cloud, reverse: false }))
})

test('La prueba solicita únicamente un OK al modelo seleccionado por la misma API de chat', async t => {
  const call = t.mock.method(globalThis, 'fetch', async (url, options) => {
    const body = JSON.parse(options.body)
    assert.equal(body.messages.length, 1)
    assert.match(body.messages[0].content, /OK/)
    assert.doesNotMatch(options.body, /Fenestra|consulta|cartas|prueba-ficticia/i)
    assert.equal(body.stream, true)
    if (url === 'http://localhost:11434/api/chat') {
      assert.equal(options.headers.Authorization, undefined)
      assert.equal(body.model, local.model)
      assert.equal(body.think, false)
      return new Response('{"message":{"content":"OK"},"done":true}\n')
    }
    assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions')
    assert.equal(options.headers.Authorization, 'Bearer prueba-ficticia')
    assert.equal(body.model, cloud.model)
    return new Response(': OPENROUTER PROCESSING\n\ndata: {"choices":[{"delta":{"content":"OK"}}]}\n\ndata: [DONE]\n\n')
  })
  for (const config of [local, cloud]) assert.ok(await testConnection(config) >= 0)
  assert.equal(call.mock.callCount(), 2)
})

test('Gemma solicita una respuesta directa y el flujo solo muestra texto de la lectura', async t => {
  const results = [
    new Response('{"message":{"thinking":"oculto"}}\n{"message":{"content":"Pide ayuda."},"done":true}\n'),
    new Response('{"message":{"content":"","thinking":"oculto"},"done_reason":"length","done":true}\n'),
    Response.json({ message: { content: '' }, done_reason: 'stop' }),
  ]
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    assert.equal(JSON.parse(options.body).think, false)
    return results.shift()
  })
  const partials = []
  const options = { count: 1, update: part => partials.push(part) }
  assert.equal(await chat(local, messages, options), 'Pide ayuda.')
  await assert.rejects(chat(local, messages, options), /agotó el límite/)
  await assert.rejects(testConnection(local), /sin texto/)
  assert.deepEqual(partials, ['Pide ayuda.'])
})

test('Cada error da una indicación útil sin mostrar la clave, la consulta ni el mensaje crudo del servicio', async t => {
  const cases = [
    [cloud, 401, 'unauthorized', /clave/],
    [cloud, 402, 'insufficient funds', /Crédito/],
    [cloud, 403, 'unauthorized', /permisos/],
    [cloud, 404, 'no providers available for data policy', /privacidad/],
    [cloud, 404, 'invalid model', /identificador/],
    [cloud, 429, 'rate limited', /límite de solicitudes/],
    [cloud, 502, 'internal error', /proveedor disponible/],
    [cloud, 503, 'unavailable', /proveedor disponible/],
    [local, 403, 'forbidden', /OLLAMA_ORIGINS/],
    [local, 404, 'model not found', /instalado/],
    [local, 400, 'model does not support chat', /no admite chat/],
    [local, 500, 'not enough system memory', /memoria/],
  ]
  let response
  const call = t.mock.method(globalThis, 'fetch', async () => response)
  for (const [config, status, reason, hint] of cases) {
    const raw = reason + ' con prueba-ficticia y carta del día'
    response = Response.json({ error: config.provider === 'ollama' ? raw : { code: status, message: raw } }, { status })
    await assert.rejects(testConnection(config), err => {
      assert.ok(err instanceof ProviderError)
      const text = connectionError(err, config.provider)
      assert.match(text, hint)
      assert.ok(text.includes(String(status)))
      assert.doesNotMatch(text, /prueba-ficticia|carta del día/)
      return true
    })
  }
  assert.equal(call.mock.callCount(), cases.length)
  assert.match(connectionError(new TypeError(), 'ollama'), /localhost:11434/)
  assert.match(connectionError(new TypeError(), 'openrouter'), /permisos de red/)
  assert.match(connectionError(new DOMException('', 'TimeoutError'), 'ollama'), /demasiado/)
})

test('Los errores dentro de HTTP 200 no se confunden con una conexión verificada', async t => {
  const responses = [
    Response.json({ error: { code: 401, message: 'invalid token' } }),
    Response.json({ error: { code: 402, message: 'low credits' } }),
    new Response('data: {"choices":[{"delta":{"content":"Texto parcial"}}]}\n\ndata: {"error":{"code":429,"message":"slow down"}}\n\n'),
    new Response('data: {"choices":[{"finish_reason":"error","delta":{}}]}\n\n'),
    new Response('data: {"choices":[{"delta":{"reasoning":"oculto"}}]}\n\ndata: [DONE]\n\n'),
    new Response('data: {"choices":[{"delta":{"content":"OK"}}]}\n'),
    new Response('{"error":"model not found"}\n'),
  ]
  t.mock.method(globalThis, 'fetch', async () => responses.shift())
  await assert.rejects(verifyOpenRouterKey(cloud), /401/)
  await assert.rejects(testConnection(cloud), /402/)
  await assert.rejects(testConnection(cloud), /429/)
  await assert.rejects(testConnection(cloud), /interrumpió/)
  await assert.rejects(testConnection(cloud), /sin texto/)
  await assert.rejects(testConnection(cloud), /incompleta/)
  await assert.rejects(testConnection(local), /instalado/)
})

test('OpenRouter respeta los modelos con razonamiento opcional, obligatorio y automático', async t => {
  const bodies = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    bodies.push(JSON.parse(options.body))
    return Response.json({ choices: [{ message: { content: 'Lectura.' }, finish_reason: 'stop' }] })
  })
  for (const reasoning of ['off', 'low', 'required', undefined]) {
    const model = reasoning ? 'proveedor/modelo' : 'openrouter/free'
    await chat({ ...cloud, model, reasoning }, messages, { count: 1 })
  }
  assert.deepEqual(bodies[0].reasoning, { enabled: false })
  assert.deepEqual(bodies[1].reasoning, { effort: 'low' })
  assert.equal(bodies[2].reasoning, undefined)
  assert.equal(bodies[3].reasoning, undefined)
  assert.ok(bodies[3].max_tokens > bodies[0].max_tokens)
})

test('Cancelar la comprobación aborta la petición pendiente y no genera reintentos', async t => {
  const calls = t.mock.method(globalThis, 'fetch', (_, { signal }) => new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  }))
  const controller = new AbortController()
  const pending = testConnection(cloud, controller.signal)
  controller.abort()
  await assert.rejects(pending, { name: 'AbortError' })
  assert.equal(calls.mock.callCount(), 1)
})
