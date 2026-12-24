import { connectionError, embedLocal, sameConnection, testConnection, verifyOpenRouterKey } from './providers.js'

async function checkChat(config, signal, update, mode) {
  const cloud = config.provider === 'openrouter'
  let verified = false
  try {
    if (cloud) {
      update({ state: 'checking', stage: 'key' })
      await verifyOpenRouterKey(config, signal)
      signal.throwIfAborted()
      verified = true
      if (mode === 'key') return { state: 'verified', detail: 'Falta comprobar si el modelo responde.' }
    }
    update({ state: 'checking', stage: 'model', verified })
    const seconds = await testConnection(config, signal)
    return { state: 'success', verified, seconds }
  } catch (error) {
    return { state: 'error', verified, detail: connectionError(error, config.provider) }
  }
}

async function checkMemory(config, signal) {
  try {
    const [vector] = await embedLocal(config.embeddingModel, ['Prueba de memoria local'], signal)
    return { state: 'success', detail: 'Memoria lista · ' + vector.length + ' dimensiones' }
  } catch (error) {
    if (error.name === 'TimeoutError') return { state: 'error', detail: 'Ollama tardó en cargar la memoria. Puedes volver a probarla.' }
    return { state: 'error', detail: 'Memoria no disponible. Revisa el modelo en Ollama. Puedes seguir usando el hilo reciente.' }
  }
}

// One owner per test, shared by the settings dialog and the table. Saving a
// draft while it is being tested keeps the same request and its final result.
function probe(test, matches, ready, notify) {
  let current, saved, timer, pending
  const same = (a, b) => a && a.autoTest === b.autoTest && matches(a, b)

  function stop() {
    clearTimeout(timer)
    pending?.abort()
    pending = null
    if (current?.status?.state === 'checking') current.status = null
  }

  function publish(status) {
    current.status = status
    notify(status)
  }

  async function run(mode) {
    stop()
    const controller = new AbortController()
    pending = controller
    const update = status => {
      if (!controller.signal.aborted) publish(status)
    }
    publish({ state: 'checking' })
    const result = await test(current.config, controller.signal, update, mode)
    if (controller.signal.aborted) return
    pending = null
    publish(result)
  }

  function select(config, committed) {
    if (!same(current?.config, config)) {
      stop()
      current = same(saved?.config, config) ? saved : { config, status: null }
      notify(current.status)
    }
    current.config = config
    if (matches(config, committed) && config.autoTest === committed.autoTest) saved = current
    if (config.autoTest && ready(config) && !current.status) {
      publish({ state: 'checking', stage: 'waiting' })
      timer = setTimeout(run, 900)
    }
  }

  function report(config, status) {
    // A reading or follow-up is more recent evidence than a pending test.
    if (matches(current.config, config)) {
      stop()
      publish(status)
    } else if (saved && matches(saved.config, config)) saved.status = status
  }

  return {
    select, run, report, stop,
    cancel() { stop(); publish({ state: 'idle' }) },
  }
}

export function chatProbe(notify) {
  return probe(checkChat, sameConnection,
    c => c.provider !== 'basic' && c.model && (c.provider !== 'openrouter' || c.key), notify)
}

export function memoryProbe(notify) {
  return probe(checkMemory, (a, b) => a.embeddingModel === b.embeddingModel, c => c.embeddingModel, notify)
}
