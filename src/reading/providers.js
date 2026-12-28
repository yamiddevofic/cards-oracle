import { clouds, isCloud } from './clouds.js'
import { connectionError, issue, ProviderError } from './trouble.js'

export { connectionError, ProviderError }

const ollama = 'http://localhost:11434/api'

export const providerName = { ollama: 'Ollama', ...Object.fromEntries(Object.entries(clouds).map(([id, { name }]) => [id, name])) }

// A local Ollama process is still reachable when there is no internet.
// Its explicitly remote models need a connection just like the cloud.
export const needsInternet = config => isCloud(config.provider) ||
  (config.provider === 'ollama' && /[:-]cloud\b/i.test(config.model))

export function normalizeConfig(config) {
  const cloud = isCloud(config.provider)
  return {
    ...config,
    model: (config.model || '').trim(),
    key: cloud ? (config.key || '').trim().replace(/^(?:authorization:\s*)?bearer(?:\s+|$)/i, '').trim() : '',
  }
}

export function sameConnection(a, b) {
  return a.provider === b.provider && a.model === b.model && a.key === b.key
}

// Never echo provider response bodies. They can quote the request or its key.
// Only the two sizes that explain a lack of memory are taken from them.
function failure(provider, error, status) {
  const local = provider === 'ollama'
  const raw = typeof error === 'string' ? error : error?.message || ''
  const code = Number(error?.code) || status
  if (local) {
    const sizes = /\(([\d.]+) GiB\)[^(]*\(([\d.]+) GiB\)/.exec(raw)
    const size = text => Number(text).toLocaleString('es-CO', { maximumFractionDigits: 1 })
    if (code === 404 || /model.*not found|pull model/i.test(raw)) return issue('missing', { status: code })
    if (/does not support chat|embedding|does not support generate/i.test(raw)) return issue('unfit', { status: code })
    // A runner that the system stopped has nearly always run out of memory.
    if (/memory|out of ram|allocat|signal: killed/i.test(raw)) {
      return issue('memory', { status: code, facts: sizes ? { needs: size(sizes[1]), free: size(sizes[2]) } : undefined })
    }
    return issue({ 401: 'login', 403: 'blocked', 429: 'busy', 503: 'busy' }[code] || 'broken', { status: code })
  }
  const about = { status: code || undefined, provider }
  // Some services answer a wrong key or an empty balance as any other error.
  if (/api[ _]key.{0,20}(not valid|invalid)|(invalid|incorrect).{0,10}api[ _]key/i.test(raw)) return issue('key', about)
  if (/credit balance|insufficient[ _](balance|quota|credit)|exceeded your current quota.{0,40}billing/i.test(raw) && provider !== 'google') return issue('credit', about)
  const known = { 401: 'key', 402: 'credit', 403: 'denied', 429: 'limit' }[code]
  if (known) return issue(known, about)
  if (/privacy|data policy|data collection/i.test(raw)) return issue('privacy', about)
  if (code === 404 || /invalid model|not a valid model|model not found|model.{0,80}does not exist/i.test(raw)) return issue('route', about)
  return issue({ 400: 'rejected', 408: 'late', 422: 'rejected', 502: 'unavailable', 503: 'unavailable', 504: 'late', 529: 'unavailable' }[code] || 'service', about)
}

async function request(url, options, provider) {
  if (provider !== 'ollama' && globalThis.navigator?.onLine === false) throw issue('offline')
  const response = await fetch(url, {
    ...options, redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    // Google wraps its errors in a list.
    throw failure(provider, (Array.isArray(body) ? body[0] : body)?.error || body?.message, response.status)
  }
  return response
}

function authorization({ provider, key }) {
  const { name, headers } = clouds[provider]
  if (!key) throw new ProviderError('Escriba la clave de ' + name + '.', { kind: 'nokey' })
  if (/[^\x21-\x7e]/.test(key)) throw new ProviderError('Revise la clave de ' + name + '. Contiene espacios o caracteres no válidos.')
  return { Authorization: 'Bearer ' + key, ...headers }
}

function timedRequest(signal, timeoutMs = 15000) {
  const timeout = AbortSignal.timeout(timeoutMs)
  return { signal: signal ? AbortSignal.any([signal, timeout]) : timeout, cache: 'no-store' }
}

// OpenRouter lists its models to anyone and has a place to ask about the key.
// The others only show the list to a key they accept.
export async function verifyKey(config, signal) {
  const settings = normalizeConfig(config)
  const { provider } = settings
  if (!isCloud(provider)) throw new ProviderError('Seleccione un proveedor en la nube para verificar la clave.')
  const { url, check = '/models', name } = clouds[provider]
  const response = await request(url + check, {
    ...timedRequest(signal), headers: authorization(settings),
  }, provider)
  const { data, error } = await response.json()
  if (error) throw failure(provider, error)
  if (!data || typeof data !== 'object' || Array.isArray(data) !== (check === '/models')) throw new ProviderError(name + ' no confirmó la clave.')
  // No account information is kept in the UI.
}

// Catalogs help choose the exact identifier. They don't prove that the
// credentials work or that a particular model can generate a response.
const speechless = /embed|whisper|tts|audio|speech|realtime|transcri|image|imagen|veo|video|sora|dall-e|moderation|guard|safeguard|ocr|orpheus|aqa|robotics|computer-use|babbage|davinci|instruct-0914/i

export async function listModels(provider, signal, key) {
  const local = provider === 'ollama'
  const cloud = clouds[provider]
  const settings = normalizeConfig({ provider, key })
  const response = await request(local ? ollama + '/tags' : cloud.url + '/models', {
    ...timedRequest(signal), ...(!local && !cloud.open && { headers: authorization(settings) }),
  }, provider)
  const data = await response.json()
  if (data.error) throw failure(provider, data.error)
  const models = local ? data.models : data.data
  if (!Array.isArray(models)) throw new ProviderError('No se pudo leer la lista de modelos.')
  return models.flatMap(m => {
    const id = local ? m.name || m.model : m.id?.replace(/^models\//, '')
    if (!id) return []
    if (local) {
      if (m.capabilities ? !m.capabilities.includes('completion') : /embed/i.test(id)) return []
      return [{ id }]
    }
    if (!cloud.open && (speechless.test(id) || m.capabilities?.completion_chat === false)) return []
    if (m.architecture?.output_modalities && !m.architecture.output_modalities.includes('text')) return []
    const mode = m.reasoning
    const effort = mode?.mandatory && ['minimal', 'low'].find(e => mode.supported_efforts?.includes(e))
    return [{ id, reasoning: mode ? (mode.mandatory ? effort || 'required' : 'off') : undefined }]
  }).sort((a, b) => Number(isFree(provider, b.id)) - Number(isFree(provider, a.id)) || a.id.localeCompare(b.id))
}

// What Ollama has open right now, whoever asked for it.
export async function runningModels(signal) {
  const response = await request(ollama + '/ps', timedRequest(signal, 4000), 'ollama')
  const { models } = await response.json()
  return (Array.isArray(models) ? models : []).map(m => m.model || m.name)
}

// Before asking for a reading: whether Ollama is there and has the model. It
// takes an instant, and without either of them there is nothing to wait for.
export async function confirmModel(config, signal) {
  const { model } = normalizeConfig(config)
  if (!model) throw new ProviderError('Escriba o seleccione un modelo.')
  try {
    const response = await request(ollama + '/show', {
      ...timedRequest(signal, 6000), method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model }),
    }, 'ollama')
    response.body?.cancel().catch(() => {})
  } catch (error) {
    signal?.throwIfAborted()
    // A computer at full load may take long to say even this. Only what is
    // certain stops the request.
    if (error instanceof TypeError || error.kind === 'missing' || error.kind === 'blocked') throw error
  }
}

// A browser gives the same error for a program that is closed, for one that
// does not accept this page and for an answer that was cut short.
export async function diagnose(error, { provider }) {
  if (!(error instanceof TypeError) || provider !== 'ollama') return error
  try {
    await fetch(ollama + '/version', timedRequest(undefined, 3000))
    return issue('interrupted')
  } catch { /* Not readable from here. It may still be running. */ }
  try {
    await fetch(ollama + '/version', { ...timedRequest(undefined, 3000), mode: 'no-cors' })
    return issue('blocked')
  } catch { return issue('closed') }
}

// Embeddings always go to the local endpoint, even if chat uses the cloud.
// This function deliberately takes neither the chat configuration nor a key.
export async function embedLocal(model, input, signal) {
  if (!model?.trim() || /[:-]cloud\b/i.test(model)) throw new ProviderError('Elija un modelo de embeddings local.')
  const response = await request(ollama + '/embed', {
    // A cold embedding model can be queued behind Ollama loading the chat
    // model. In a real conversation recall() enforces a shorter budget.
    ...timedRequest(signal, 90000), method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: model.trim(), input, truncate: true }),
  }, 'ollama')
  const { embeddings } = await response.json()
  const size = embeddings?.[0]?.length
  if (!size || !Array.isArray(embeddings) || embeddings.length !== input.length ||
    embeddings.some(vector => !Array.isArray(vector) || vector.length !== size || !vector.every(Number.isFinite))) {
    throw new ProviderError('El modelo no devolvió vectores válidos.')
  }
  return embeddings
}

export const isFree = (provider, model) => !!clouds[provider]?.isFree?.(model)

// Whoever looks after a request wants to know that something is arriving.
const listeners = new Set()
export function onPulse(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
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
  if (provider !== 'openrouter') {
    const { budget = 'max_tokens', tune } = clouds[provider]
    const { thinks, ...extra } = tune?.(model) || {}
    return {
      [budget]: probe ? (thinks ? 512 : 64) : thinks ? 2048 : concise ? 150 : study ? 200 : 550,
      ...(!thinks && { temperature: 0.45 }),
      ...extra,
    }
  }
  // The free router can pick a reasoning model on each request. Leave
  // mandatory reasoning enabled and prefer a supported low effort.
  const free = isFree(provider, model)
  const required = reasoning && reasoning !== 'off'
  return {
    max_tokens: probe ? (free || required ? 512 : 64) : free ? 2048 : required ? 1024 : concise ? 150 : study ? 200 : 550,
    ...(!required && { temperature: 0.45 }),
    ...(reasoning === 'off' && { reasoning: { enabled: false } }),
    ...(['minimal', 'low'].includes(reasoning) && { reasoning: { effort: reasoning } }),
  }
}

function checkedText(text, reason, check) {
  if (reason === 'content_filter') throw issue('filtered')
  if (reason === 'error') throw new ProviderError('El proveedor interrumpió la respuesta. Reintente o elija otro modelo.')
  if (reason === 'length') {
    if (!text?.trim()) throw issue('spent')
    text = text.match(/^.*[.!?…][»”"]?(?=\s|$)/s)?.[0]
    if (!text) throw issue('short')
  }
  if (typeof text !== 'string' || !text.trim()) throw issue('empty')
  return check(text.trim())
}

async function streamText(response, provider, update, check, heartbeat) {
  const local = provider === 'ollama'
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
    if (event.error || choice?.error) throw failure(provider, event.error || choice.error)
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
    if (!complete) throw issue('interrupted')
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
  const { provider, model } = settings
  const local = provider === 'ollama'
  if (!local && !isCloud(provider)) throw new ProviderError('Seleccione un proveedor de IA.')
  if (!model) throw new ProviderError('Escriba o seleccione un modelo.')
  if (local && needsInternet(settings) && (settings.offline || globalThis.navigator?.onLine === false)) {
    throw issue('offline')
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
  // Whoever supervises the request (attend.js) decides first, and knows why.
  heartbeat(localReading ? 420000 : undefined)
  try {
    const response = await request(local ? ollama + '/chat' : clouds[provider].url + '/chat/completions', {
      method: 'POST', signal: AbortSignal.any(signals),
      headers: { 'Content-Type': 'application/json', ...(!local && authorization(settings)) },
      body: JSON.stringify({ model, messages, stream: Boolean(update), ...options(settings, count, messages, concise, study) }),
    }, provider)
    if (update && !response.headers.get('content-type')?.startsWith('application/json')) {
      return await streamText(response, provider, update, check, () => {
        heartbeat()
        listeners.forEach(listener => listener())
      })
    }
    const result = await response.json()
    const choice = result.choices?.[0]
    if (result.error || choice?.error) throw failure(provider, result.error || choice.error)
    return local
      ? checkedText(result.message?.content, result.done_reason, check)
      : checkedText(choice?.message?.content, choice?.finish_reason, check)
  } finally {
    clearTimeout(timer)
  }
}

export async function testConnection(config, signal) {
  const start = performance.now()
  await chat(config, [{ role: 'user', content: 'Responda únicamente con la palabra OK.' }], { signal, update: () => {} })
  return (performance.now() - start) / 1000
}
