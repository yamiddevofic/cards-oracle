import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activeConfig, loadPreferences, savePreferences, settingsKey, soundEnabled, soundKey } from '../src/reading/preferences.js'

function withStorage(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = new Map()
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  return storage
}

test('Los ajustes y el sonido se recuperan sin afectar al historial ni a los modelos de otros proveedores', async t => {
  const storage = withStorage(t)
  const initial = await loadPreferences()
  assert.equal(initial.provider, 'basic')
  assert.ok(initial.reverse && initial.autoTest && soundEnabled())
  storage.setItem('oraculo.guardarLecturas', 'true')
  storage.setItem(soundKey, 'false')
  const input = { ...initial, provider: 'ollama', ollama: ' gemma4:e4b ', embeddingModel: ' embeddinggemma:latest ',
    reverse: false, autoTest: false, key: 'ignorar', connection: { state: 'success' }, question: 'privada' }
  await savePreferences(input)
  const restored = await loadPreferences()
  assert.equal(soundEnabled(), false)
  assert.equal(storage.getItem('oraculo.guardarLecturas'), 'true')
  assert.doesNotMatch(storage.getItem(settingsKey), /ignorar|privada|connection|success/)
  assert.deepEqual(activeConfig(restored), {
    provider: 'ollama', model: 'gemma4:e4b', key: '', reverse: false, autoTest: false,
    embeddingModel: 'embeddinggemma:latest', reasoning: undefined,
  })
  await savePreferences({ ...restored, provider: 'openrouter', openrouter: 'empresa/modelo', reasoning: 'low' })
  const cloud = await loadPreferences()
  assert.equal(activeConfig(cloud).model, 'empresa/modelo')
  assert.equal(activeConfig(cloud).reasoning, 'low')
  assert.deepEqual(activeConfig({ ...cloud, provider: 'ollama' }), activeConfig(restored))
  assert.equal(activeConfig({ ...cloud, provider: 'basic' }).embeddingModel, undefined)
})

test('Una clave de sesión solo se utiliza con OpenRouter y no se restaura al recargar', async t => {
  const storage = withStorage(t)
  const config = { provider: 'openrouter', openrouter: 'proveedor/modelo', key: ' Bearer ejemplo-privado ' }
  const session = await savePreferences(config)
  assert.equal(activeConfig(session).key, 'ejemplo-privado')
  for (const provider of ['basic', 'ollama']) assert.equal(activeConfig({ ...session, provider }).key, '')
  assert.doesNotMatch(storage.getItem(settingsKey), /ejemplo-privado|Bearer|credential/)
  const restored = await loadPreferences()
  assert.equal(restored.provider, 'openrouter')
  assert.equal(restored.openrouter, 'proveedor/modelo')
  assert.equal(restored.key, '')
  assert.equal(restored.rememberKey, false)
})

test('Una clave irrecuperable no pierde el modelo ni se reemplaza por una copia en texto legible', async t => {
  const storage = withStorage(t)
  storage.setItem(settingsKey, JSON.stringify({ provider: 'openrouter', key: 'ignorar', credential: {},
    openrouter: 'modelo-personal', reverse: false, autoTest: false }))
  const result = await loadPreferences()
  assert.match(result.warning, /recuperar la clave/)
  assert.equal(result.key, '')
  assert.equal(result.openrouter, 'modelo-personal')
  assert.equal(result.reverse, false)
  assert.equal(result.autoTest, false)
})

test('Los ajustes dañados o el almacenamiento bloqueado permiten continuar con opciones locales', async t => {
  const storage = withStorage(t)
  storage.setItem(settingsKey, '{')
  assert.equal((await loadPreferences()).provider, 'basic')
  storage.setItem(settingsKey, JSON.stringify({ provider: 'desconocido', ollama: {}, reverse: 0 }))
  const restored = await loadPreferences()
  assert.equal(restored.provider, 'basic')
  assert.equal(restored.ollama, 'llama3.2:3b')
  storage.getItem = storage.setItem = () => { throw new Error('Bloqueado') }
  assert.ok(soundEnabled())
  assert.match((await loadPreferences()).warning, /ajustes/)
  await assert.rejects(savePreferences(restored), /Bloqueado/)
})
