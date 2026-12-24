import { normalizeConfig } from './providers.js'

export const settingsKey = 'oraculo.ajustes.v1'
export const soundKey = 'oraculo.sonido'
export const defaults = { ollama: 'llama3.2:3b', openrouter: 'openrouter/free' }

const identifier = value => typeof value === 'string' ? value.trim() : ''

// Keep the two model selections independent. Only durable, recognised fields
// travel to storage. A connection test is valid for the current page only.
function fields(value) {
  return {
    provider: ['ollama', 'openrouter'].includes(value?.provider) ? value.provider : 'basic',
    reverse: value?.reverse !== false,
    autoTest: value?.autoTest !== false,
    ollama: identifier(value?.ollama) || defaults.ollama,
    openrouter: identifier(value?.openrouter) || defaults.openrouter,
    reasoning: ['off', 'minimal', 'low', 'required'].includes(value?.reasoning) ? value.reasoning : undefined,
    embeddingModel: identifier(value?.embeddingModel) || undefined,
  }
}

export function activeConfig(preferences) {
  const { provider, reverse, key, reasoning, embeddingModel } = preferences
  return normalizeConfig({
    provider, reverse, key, model: preferences[provider], autoTest: preferences.autoTest,
    reasoning: provider === 'openrouter' ? reasoning : undefined,
    embeddingModel: provider === 'basic' ? undefined : embeddingModel,
  })
}

export function soundEnabled() {
  try { return localStorage.getItem(soundKey) !== 'false' } catch { return true }
}

// The browser keeps the non-exportable wrapping key in IndexedDB. The API
// credential is optional and is never written as plaintext or to the history.
// Only open IndexedDB for users who actually choose to remember a credential.
async function deviceKey(create) {
  const candidate = create && await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  let timer
  return new Promise((resolve, reject) => {
    // A blocked database must not prevent the reading table from opening.
    const unavailable = () => reject(new Error('Almacenamiento de claves no disponible'))
    timer = setTimeout(unavailable, 5000)
    const open = indexedDB.open('oraculo', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('claves')
    open.onerror = open.onblocked = unavailable
    open.onsuccess = () => {
      const db = open.result
      try {
        const transaction = db.transaction('claves', create ? 'readwrite' : 'readonly')
        const store = transaction.objectStore('claves')
        const lookup = store.get('openrouter')
        lookup.onsuccess = () => {
          if (!lookup.result && candidate) store.add(candidate, 'openrouter')
        }
        transaction.oncomplete = () => resolve(lookup.result || candidate)
        transaction.onabort = () => reject(transaction.error)
      } catch (error) { reject(error) }
      finally { db.close() }
    }
  }).finally(() => clearTimeout(timer))
}

async function seal(text) {
  const key = await deviceKey(true)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text))
  return { iv: [...iv], data: [...new Uint8Array(data)] }
}

async function unseal({ iv, data }) {
  if (!Array.isArray(iv) || iv.length !== 12 || !Array.isArray(data)) throw new Error('Clave incompleta')
  const key = await deviceKey(false)
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(iv) }, key, Uint8Array.from(data))
  return new TextDecoder().decode(plain)
}

export async function loadPreferences() {
  let record
  try {
    record = JSON.parse(localStorage.getItem(settingsKey))
  } catch {
    return { ...fields(), key: '', rememberKey: false, warning: 'No se pudieron leer los ajustes de este navegador.' }
  }
  const preferences = { ...fields(record), key: '', rememberKey: false }
  if (record?.credential) {
    try {
      preferences.key = await unseal(record.credential)
      preferences.rememberKey = true
    } catch {
      preferences.warning = 'No se pudo recuperar la clave de OpenRouter. Vuelve a introducirla para usar la nube.'
    }
  }
  return preferences
}

export function sessionPreferences(value) {
  const key = normalizeConfig({ provider: 'openrouter', key: value.key }).key
  const rememberKey = Boolean(value.rememberKey && key)
  return { ...fields(value), key: rememberKey || value.provider === 'openrouter' ? key : '', rememberKey }
}

export async function savePreferences(value) {
  const preferences = sessionPreferences(value)
  const record = fields(preferences)
  if (preferences.rememberKey) record.credential = await seal(preferences.key)
  // A single write replaces all preferences, including any previous credential.
  localStorage.setItem(settingsKey, JSON.stringify(record))
  return preferences
}
