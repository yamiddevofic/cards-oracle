import { seal, unseal } from '../privacy/deviceKey.js'
import { shelf } from '../privacy/shelf.js'
import { cloudIds, clouds, isCloud } from './clouds.js'
import { normalizeConfig } from './providers.js'

export const settingsKey = 'oraculo.ajustes.v1'
export const soundKey = 'oraculo.sonido'
export const defaults = { ollama: 'llama3.2:3b', ...Object.fromEntries(cloudIds.map(id => [id, clouds[id].model])) }

const identifier = value => typeof value === 'string' ? value.trim() : ''

// Every provider keeps its own model, and each key is only ever used with the
// service it belongs to. Only durable, recognised fields
// travel to storage. A connection test is valid for the current page only.
function fields(value) {
  const provider = value?.provider === 'ollama' || isCloud(value?.provider) ? value.provider : 'basic'
  return {
    provider,
    // The service that comes back when choosing the cloud again.
    cloud: isCloud(provider) ? provider : isCloud(value?.cloud) ? value.cloud : 'openrouter',
    reverse: value?.reverse !== false,
    autoTest: value?.autoTest !== false,
    clarify: value?.clarify !== false,
    ...Object.fromEntries(Object.keys(defaults).map(id => [id, identifier(value?.[id]) || defaults[id]])),
    reasoning: ['off', 'minimal', 'low', 'required'].includes(value?.reasoning) ? value.reasoning : undefined,
    embeddingModel: identifier(value?.embeddingModel) || undefined,
  }
}

export function activeConfig(preferences) {
  const { provider, reverse, keys, reasoning, embeddingModel } = preferences
  return normalizeConfig({
    provider, reverse, key: keys?.[provider], model: preferences[provider], autoTest: preferences.autoTest,
    reasoning: provider === 'openrouter' ? reasoning : undefined,
    embeddingModel: provider === 'basic' ? undefined : embeddingModel,
  })
}

export function soundEnabled() {
  try { return shelf.getItem(soundKey) !== 'false' } catch { return true }
}

export async function loadPreferences() {
  let record
  try {
    record = JSON.parse(shelf.getItem(settingsKey))
  } catch {
    return { ...fields(), keys: {}, rememberKey: false, warning: 'No se pudieron leer los ajustes de este navegador.' }
  }
  const preferences = { ...fields(record), keys: {}, rememberKey: false }
  // When there was only one service its key was kept by itself.
  const sealed = { ...(record?.credential && { openrouter: record.credential }), ...record?.credentials }
  for (const provider of cloudIds) if (sealed[provider]) {
    try {
      preferences.keys[provider] = await unseal(sealed[provider])
      preferences.rememberKey = true
    } catch {
      preferences.warning = 'No se pudo recuperar la clave de ' + clouds[provider].name + '. Vuelva a introducirla para usarlo.'
    }
  }
  return preferences
}

export function sessionPreferences(value) {
  const keys = {}
  for (const provider of cloudIds) {
    const { key } = normalizeConfig({ provider, key: value.keys?.[provider] })
    if (key && (value.rememberKey || value.provider === provider)) keys[provider] = key
  }
  return { ...fields(value), keys, rememberKey: Boolean(value.rememberKey && Object.keys(keys).length) }
}

export async function savePreferences(value) {
  const preferences = sessionPreferences(value)
  const record = fields(preferences)
  if (preferences.rememberKey) {
    record.credentials = {}
    for (const [provider, key] of Object.entries(preferences.keys)) record.credentials[provider] = await seal(key)
  }
  // A single write replaces all preferences, including any previous credentials.
  shelf.setItem(settingsKey, JSON.stringify(record))
  return preferences
}
