import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canAsk, cloudIds, clouds } from '../src/reading/clouds.js'
import { chat, listModels, verifyKey } from '../src/reading/providers.js'

const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } })
const answer = () => json({ choices: [{ message: { content: 'Listo.' }, finish_reason: 'stop' }] })

function serve(t, reply) {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, headers: options.headers || {}, body: options.body && JSON.parse(options.body) })
    return reply(url)
  })
  return calls
}

test('Cada servicio dice si es gratis, cuánto permite y dónde se confirma', () => {
  for (const id of cloudIds) {
    const { name, url, keys, model, free, terms, limits, isFree } = clouds[id]
    assert.ok(name && model && [url, keys].every(link => link.startsWith('https://')), id)
    assert.equal(!!free, !!(terms && limits && isFree), id)
    if (free) assert.ok(isFree(model), 'el modelo inicial de ' + id + ' es gratis')
  }
  assert.deepEqual(cloudIds.filter(id => clouds[id].free), ['openrouter', 'google', 'groq'])
})

test('Cada clave viaja solo a la dirección de su proveedor', async t => {
  const calls = serve(t, answer)
  for (const provider of cloudIds) {
    assert.equal(await chat({ provider, model: clouds[provider].model, key: 'clave-' + provider }, [{ role: 'user', content: 'Hola' }], { count: 3 }), 'Listo.')
    const { url, headers, body } = calls.at(-1)
    assert.equal(url, clouds[provider].url + '/chat/completions')
    assert.equal(headers.Authorization, 'Bearer clave-' + provider)
    assert.equal(body.model, clouds[provider].model)
    assert.ok((body.max_tokens || body.max_completion_tokens) >= 550 && !('thinks' in body))
  }
  const sent = Object.fromEntries(calls.map((call, i) => [cloudIds[i], call]))
  assert.equal(sent.anthropic.headers['anthropic-dangerous-direct-browser-access'], 'true')
  // Estos rechazan la solicitud si se les pide una temperatura.
  for (const id of ['anthropic', 'openai']) assert.ok(!('temperature' in sent[id].body), id)
  assert.equal(sent.google.body.reasoning_effort, 'minimal')
  assert.deepEqual(sent.deepseek.body.thinking, { type: 'disabled' })
})

test('La lista de modelos deja los que conversan y pone los gratis primero', async t => {
  const calls = serve(t, () => json({ data: [{ id: 'models/gemini-4-carbon' }, { id: 'models/gemini-embedding-001' }, { id: 'models/gemini-helium' }, { id: 'models/imagen-4' }] }))
  assert.deepEqual((await listModels('google', undefined, 'clave')).map(m => m.id), ['gemini-helium', 'gemini-4-carbon'])
  assert.equal(calls[0].headers.Authorization, 'Bearer clave')
  await listModels('openrouter', undefined, 'clave')
  assert.equal(calls[1].headers.Authorization, undefined, 'el catálogo de OpenRouter es público')
  await assert.rejects(listModels('groq'), /Escriba la clave de Groq/)
})

test('Los problemas nombran al servicio que falló', async t => {
  let status = 401, body = {}
  serve(t, () => json(body, status))
  const ask = provider => chat({ provider, model: 'x', key: 'clave' }, [])
  await assert.rejects(ask('mistral'), /Mistral rechazó la clave/)
  await assert.rejects(verifyKey({ provider: 'openai', key: 'clave' }), /OpenAI rechazó la clave/)
  status = 400
  body = [{ error: { code: 400, message: 'API key not valid. Please pass a valid API key.' } }]
  await assert.rejects(ask('google'), /Google Gemini rechazó la clave/)
  status = 429
  body = {}
  await assert.rejects(ask('groq'), error => /Groq alcanzó el límite/.test(error.message) && /100 al día/.test(error.message))
  await assert.rejects(ask('xai'), error => /xAI Grok alcanzó/.test(error.message) && !/gratis/.test(error.message))
})

test('Solo se consulta a una nube que tenga su clave', () => {
  assert.ok(canAsk({ provider: 'groq', key: 'x' }) && canAsk({ provider: 'ollama' }))
  assert.ok(!canAsk({ provider: 'groq', key: '' }) && !canAsk({ provider: 'basic' }) && !canAsk({ provider: 'groq', key: 'x', offline: true }))
})
