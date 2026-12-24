const ollama = 'http://localhost:11434/api'
const openRouter = 'https://openrouter.ai/api/v1'

export const providerName = { ollama: 'Ollama', openrouter: 'OpenRouter' }

// A local Ollama process is still reachable when there is no internet.
// Its explicitly remote models need a connection just like OpenRouter.
export const needsInternet = config => config.provider === 'openrouter' ||
  (config.provider === 'ollama' && /[:-]cloud\b/i.test(config.model))

export function normalizeConfig(config) {
  const cloud = config.provider === 'openrouter'
  return {
    ...config,
    model: (config.model || '').trim(),
    key: cloud ? (config.key || '').trim().replace(/^(?:authorization:\s*)?bearer(?:\s+|$)/i, '').trim() : '',
  }
}

export function sameConnection(a, b) {
  return a.provider === b.provider && a.model === b.model && a.key === b.key
}

export class ProviderError extends Error {
  constructor(message, status) {
    super(status ? message + ' (' + status + ')' : message)
    this.status = status
  }
}

// Never echo provider response bodies. They can quote the request or its key.
function failure(local, error, status) {
  const raw = typeof error === 'string' ? error : error?.message || ''
  const code = Number(error?.code) || status
  let message
  if (local) {
    if (code === 404 || /model.*not found|pull model/i.test(raw)) message = 'El modelo no está instalado en Ollama. Elige uno de la lista o instálalo primero.'
    else if (/does not support chat|embedding|does not support generate/i.test(raw)) message = 'Este modelo no admite chat. Elige un modelo de generación de texto.'
    else if (/memory|out of ram|allocat/i.test(raw)) message = 'Ollama necesita más memoria. Cierra otras aplicaciones o elige un modelo más pequeño.'
    else if (code === 403) message = 'Ollama rechazó el acceso del navegador. Revisa el origen permitido en OLLAMA_ORIGINS.'
    else if (code === 401) message = 'Este modelo requiere iniciar sesión en Ollama. También puedes elegir un modelo local.'
    else if (code === 503 || code === 429) message = 'Ollama está ocupado. Vuelve a intentarlo en un momento.'
    else message = 'Ollama no pudo ejecutar el modelo. Revisa su nombre y el registro de Ollama.'
  } else {
    if (code === 401) message = 'OpenRouter rechazó la clave. Revisa que esté completa y siga activa.'
    else if (code === 402) message = 'Crédito o límite de gasto insuficiente en OpenRouter. Revisa tu saldo y los límites de la clave.'
    else if (code === 403) message = 'OpenRouter denegó el acceso. Revisa los permisos de la clave y las restricciones del proveedor.'
    else if (code === 429) message = 'OpenRouter alcanzó el límite de solicitudes. Espera un momento o elige otro modelo.'
    else if (/privacy|data policy|data collection/i.test(raw)) message = 'Ningún proveedor coincide con tus ajustes de privacidad de OpenRouter. Revisa esos ajustes o elige otro modelo.'
    else if (code === 404 || /invalid model|not a valid model|model not found/i.test(raw)) message = 'Modelo o ruta no disponible en OpenRouter. Comprueba el identificador o elige otro modelo.'
    else if (code === 408 || code === 504) message = 'El proveedor tardó demasiado en responder. Vuelve a intentarlo.'
    else if (code === 502 || code === 503) message = 'No hay un proveedor disponible para este modelo. Prueba otro o vuelve a intentarlo más tarde.'
    else if (code === 400 || code === 422) message = 'OpenRouter rechazó la solicitud. Comprueba el modelo y que admita chat de texto.'
    else message = 'OpenRouter no pudo completar la solicitud. Vuelve a intentarlo o elige otro modelo.'
  }
  return new ProviderError(message, code)
}

export function connectionError(error, provider) {
  if (error instanceof ProviderError) return error.message
  if (error.name === 'TimeoutError') return providerName[provider] + ' tardó demasiado en responder. Prueba otra vez o elige un modelo más pequeño.'
  if (error.name === 'SyntaxError') return 'El servicio devolvió un formato inesperado. Comprueba el modelo y vuelve a intentarlo.'
  return provider === 'ollama'
    ? 'No se pudo acceder a localhost:11434. Inicia Ollama en este dispositivo y comprueba que OLLAMA_ORIGINS permita esta página.'
    : 'No se pudo acceder a OpenRouter. Revisa la conexión y los permisos de red del navegador.'
}

async function request(url, options, local) {
  if (!local && globalThis.navigator?.onLine === false) throw new ProviderError('OpenRouter requiere internet. Puedes usar Ollama con un modelo instalado o la lectura sin IA.')
  const response = await fetch(url, {
    ...options, redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw failure(local, body?.error, response.status)
  }
  return response
}

function authorization(key) {
  if (!key) throw new ProviderError('Introduce la clave de OpenRouter.')
  if (/[^\x21-\x7e]/.test(key)) throw new ProviderError('Revisa la clave de OpenRouter. Contiene espacios o caracteres no válidos.')
  return { Authorization: 'Bearer ' + key }
}

function timedRequest(signal, timeoutMs = 15000) {
  const timeout = AbortSignal.timeout(timeoutMs)
  return { signal: signal ? AbortSignal.any([signal, timeout]) : timeout, cache: 'no-store' }
}

export async function verifyOpenRouterKey(config, signal) {
  const { provider, key } = normalizeConfig(config)
  if (provider !== 'openrouter') throw new ProviderError('Selecciona OpenRouter para verificar la clave.')
  const response = await request(openRouter + '/key', {
    ...timedRequest(signal), headers: authorization(key),
  }, false)
  const { data, error } = await response.json()
  if (error) throw failure(false, error)
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new ProviderError('OpenRouter no confirmó la clave.')
  // No account information is kept in the UI.
}

// Catalogs help choose the exact identifier. They don't prove that the
// credentials work or that a particular model can generate a response.
export async function listModels(provider, signal) {
  const local = provider === 'ollama'
  const response = await request(local ? ollama + '/tags' : openRouter + '/models', timedRequest(signal), local)
  const data = await response.json()
  if (data.error) throw failure(local, data.error)
  const models = local ? data.models : data.data
  if (!Array.isArray(models)) throw new ProviderError('No se pudo leer la lista de modelos.')
  return models.flatMap(m => {
    const id = local ? m.name || m.model : m.id
    if (!id) return []
    if (local) {
      if (m.capabilities ? !m.capabilities.includes('completion') : /embed/i.test(id)) return []
      return [{ id }]
    }
    if (m.architecture?.output_modalities && !m.architecture.output_modalities.includes('text')) return []
    const mode = m.reasoning
    const effort = mode?.mandatory && ['minimal', 'low'].find(e => mode.supported_efforts?.includes(e))
    return [{ id, reasoning: mode ? (mode.mandatory ? effort || 'required' : 'off') : undefined }]
  }).sort((a, b) => Number(isFree(b.id)) - Number(isFree(a.id)) || a.id.localeCompare(b.id))
}

// Embeddings always go to the local endpoint, even if chat uses OpenRouter.
// This function deliberately takes neither the chat configuration nor a key.
export async function embedLocal(model, input, signal) {
  if (!model?.trim() || /[:-]cloud\b/i.test(model)) throw new ProviderError('Elige un modelo de embeddings local.')
  const response = await request(ollama + '/embed', {
    // A cold embedding model can be queued behind Ollama loading the chat
    // model. In a real conversation recall() enforces a shorter budget.
    ...timedRequest(signal, 90000), method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: model.trim(), input, truncate: true }),
  }, true)
  const { embeddings } = await response.json()
  const size = embeddings?.[0]?.length
  if (!size || !Array.isArray(embeddings) || embeddings.length !== input.length ||
    embeddings.some(vector => !Array.isArray(vector) || vector.length !== size || !vector.every(Number.isFinite))) {
    throw new ProviderError('El modelo no devolvió vectores válidos.')
  }
  return embeddings
}

function isFree(model) {
  return model === 'openrouter/free' || model.endsWith(':free')
}

function options({ provider, model, reasoning }, count, messages, concise, study) {
  const probe = !count
  if (provider === 'ollama') {
    const characters = messages.reduce((n, msg) => n + msg.content.length, 0)
    const context = characters > 13000 ? 8192 : count > 55 || characters > 8500 ? 6144 : 4096
    return {
      // Gemma 4 and similar models can otherwise spend the entire output
      // allowance thinking and return a successful response with no text.
      think: false,
      options: {
        num_predict: probe ? 64 : concise ? 110 : study ? 165 : count === 1 ? 256 : 350, temperature: concise ? 0.05 : count <= 1 || study ? 0.15 : 0.25,
        repeat_penalty: 1.1, repeat_last_n: 128, num_ctx: context,
      },
    }
  }
  // The free router can pick a reasoning model on each request. Leave
  // mandatory reasoning enabled and prefer a supported low effort.
  const free = isFree(model)
  const required = reasoning && reasoning !== 'off'
  return {
    max_tokens: probe ? (free || required ? 512 : 64) : free ? 2048 : required ? 1024 : concise ? 150 : study ? 200 : 550,
    ...(!required && { temperature: 0.45 }),
    ...(reasoning === 'off' && { reasoning: { enabled: false } }),
    ...(['minimal', 'low'].includes(reasoning) && { reasoning: { effort: reasoning } }),
  }
}

function checkedText(text, reason, check) {
  if (reason === 'content_filter') throw new ProviderError('El proveedor filtró la respuesta. Prueba otro modelo.')
  if (reason === 'error') throw new ProviderError('El proveedor interrumpió la generación. Prueba de nuevo.')
  if (reason === 'length') {
    if (!text?.trim()) throw new ProviderError('El modelo agotó el límite antes de responder. Prueba uno que pueda responder directamente.')
    text = text.match(/^.*[.!?…][»”"]?(?=\s|$)/s)?.[0]
    if (!text) throw new ProviderError('Respuesta incompleta. El modelo alcanzó el límite de texto.')
  }
  if (typeof text !== 'string' || !text.trim()) throw new ProviderError('El modelo respondió sin texto. Comprueba que admita chat o prueba otro modelo.')
  return check(text.trim())
}

async function streamText(response, local, update, check, heartbeat) {
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = '', text = '', complete = false
  let reason
  function record(line) {
    if (!line.trim() || (!local && !line.startsWith('data:'))) return
    const data = local ? line : line.slice(5).trim()
    if (data === '[DONE]') {
      complete = true
      return
    }
    const event = JSON.parse(data)
    const choice = event.choices?.[0]
    if (event.error || choice?.error) throw failure(local, event.error || choice.error)
    const part = local ? event.message?.content : choice?.delta?.content
    if (event.done || choice?.finish_reason) {
      reason = local ? event.done_reason : choice.finish_reason
      complete = true
      if (reason === 'error' || reason === 'content_filter') return
    }
    if (part) {
      text += part
      // Don't publish an unverified title split across transport chunks.
      const sentence = /[.!?…]/.test(part) && text.match(/^.*[.!?…][»”"]?(?=\s|$)/s)?.[0]
      if (sentence) update(check(sentence.trim()))
    }
  }
  try {
    while (!complete) {
      const { done, value } = await reader.read()
      if (done) break
      // Keep-alive comments and reasoning-only chunks also mean the model
      // is still working. Neither is part of the user's reading.
      heartbeat()
      const lines = (buffer + value).split('\n')
      buffer = lines.pop()
      lines.forEach(record)
    }
    if (!complete && buffer.trim()) record(buffer)
    if (!complete) throw new ProviderError('Respuesta incompleta. Se interrumpió la conexión.')
    return checkedText(text, reason, check)
  } finally {
    // The last NDJSON record may arrive just before the HTTP body closes.
    // Cancel only interrupted responses, not a successful request.
    if (!complete) reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

export async function chat(config, messages, { signal, count = 0, update, check = text => text, concise = false, study = false } = {}) {
  const settings = normalizeConfig(config)
  const { provider, model, key } = settings
  const local = provider === 'ollama'
  if (!local && provider !== 'openrouter') throw new ProviderError('Selecciona un proveedor de IA.')
  if (!model) throw new ProviderError('Escribe o selecciona un modelo.')
  if (local && needsInternet(settings) && (settings.offline || globalThis.navigator?.onLine === false)) {
    throw new ProviderError('Este modelo de Ollama requiere internet. Elige un modelo instalado en el equipo.')
  }
  const idle = new AbortController()
  let timer
  const heartbeat = (delay = local ? 150000 : 90000) => {
    clearTimeout(timer)
    timer = setTimeout(() => idle.abort(new DOMException('Tiempo agotado', 'TimeoutError')), delay)
  }
  const signals = [idle.signal, AbortSignal.timeout(count ? 600000 : 180000)]
  if (signal) signals.push(signal)
  // A CPU may spend several minutes loading the model and processing the
  // spread before its first token. Restore the idle limit once it streams.
  const localReading = local && count && !concise && !needsInternet(settings)
  heartbeat(localReading ? 300000 : undefined)
  try {
    const response = await request(local ? ollama + '/chat' : openRouter + '/chat/completions', {
      method: 'POST', signal: AbortSignal.any(signals),
      headers: { 'Content-Type': 'application/json', ...(!local && authorization(key)) },
      body: JSON.stringify({ model, messages, stream: Boolean(update), ...options(settings, count, messages, concise, study) }),
    }, local)
    if (update && !response.headers.get('content-type')?.startsWith('application/json')) {
      return await streamText(response, local, update, check, heartbeat)
    }
    const result = await response.json()
    const choice = result.choices?.[0]
    if (result.error || choice?.error) throw failure(local, result.error || choice.error)
    return local
      ? checkedText(result.message?.content, result.done_reason, check)
      : checkedText(choice?.message?.content, choice?.finish_reason, check)
  } finally {
    clearTimeout(timer)
  }
}

export async function testConnection(config, signal) {
  const start = performance.now()
  await chat(config, [{ role: 'user', content: 'Responde únicamente con la palabra OK.' }], { signal, update: () => {} })
  return (performance.now() - start) / 1000
}
