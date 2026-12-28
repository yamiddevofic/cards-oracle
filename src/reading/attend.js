import { confirmModel, diagnose, needsInternet, onPulse, runningModels } from './providers.js'
import { issue } from './trouble.js'

// One look every few seconds is enough to know why an answer is not coming.
const step = 4000
const limits = {
  local: { brief: 180000, long: 360000, silence: 60000, whole: 900000, pauses: [3000, 6000, 12000, 20000, 30000] },
  cloud: { brief: 45000, long: 90000, silence: 45000, whole: 300000, pauses: [4000, 12000] },
}
const passing = new Set(['busy', 'limit', 'unavailable'])

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const leave = () => { clearTimeout(timer); reject(signal.reason) }
    const timer = setTimeout(() => { signal?.removeEventListener('abort', leave); resolve() }, ms)
    signal?.addEventListener('abort', leave, { once: true })
  })
}

// A model on this computer writes one thing at a time. The table waits for
// its turn here, where it can say so, instead of inside Ollama.
let last = Promise.resolve()
async function turn(signal, waiting) {
  const before = last
  let free, idle = false
  const mine = new Promise(resolve => { free = resolve })
  last = before.then(() => mine)
  before.then(() => { idle = true })
  await Promise.resolve()
  if (!idle) waiting()
  try {
    await Promise.race([before, new Promise((_, reject) => {
      if (signal?.aborted) reject(signal.reason)
      signal?.addEventListener('abort', () => reject(signal.reason), { once: true })
    })])
  } catch (error) {
    free()
    throw error
  }
  return free
}

const plain = name => (name || '').trim().toLowerCase().replace(/:latest$/, '')

// Whether the model is already loaded. That another one is loaded too says
// nothing about who is using it, so it is not taken as a reason.
async function lookLocal(config, signal) {
  return (await runningModels(signal)).map(plain).includes(plain(config.model)) ? 'open' : 'opening'
}

// Runs one request under watch. It ends with an answer, with a problem that
// has a name, or when its time is over: never by waiting for ever.
async function supervise(work, { config, local, brief, signal, say, heard }) {
  const { silence, whole, ...first } = limits[local ? 'local' : 'cloud']
  const own = new AbortController()
  const watched = signal ? AbortSignal.any([signal, own.signal]) : own.signal
  watched.throwIfAborted()
  let timer, over = false, spent = 0, quiet = 0, lost = 0, waited = 0, reading = !local
  const cut = kind => own.abort(issue(kind))
  const offline = () => cut('offline')
  const still = onPulse(() => {
    heard.yes = true
    quiet = 0
    say('writing')
  })

  async function look() {
    spent += step
    quiet += step
    if (heard.yes) {
      if (quiet >= silence) return cut(local ? 'stuck' : 'interrupted')
    } else {
      let state = 'open'
      if (local) try {
        state = await lookLocal(config, watched)
        lost = 0
      } catch (error) {
        // Gone twice in a row is gone. A slow reply only means a busy computer.
        if (!over && error instanceof TypeError && ++lost > 1) return cut('closed')
      }
      if (over || heard.yes) return schedule()
      // Opening the model has its own time, and reading starts from zero.
      const open = state === 'open'
      if (!reading && open) {
        reading = true
        waited = 0
      }
      waited += step
      if (open) say(waited < (local ? 24000 : 16000) ? 'asking' : local ? 'slow' : 'late')
      else say(state)
      if (waited >= first[brief ? 'brief' : 'long']) return cut(!local ? 'late' : open ? 'slow' : 'heavy')
    }
    if (spent >= whole) return cut(local ? 'slow' : 'late')
    schedule()
  }
  const schedule = () => { if (!over) timer = setTimeout(look, step) }

  schedule()
  if (needsInternet(config)) globalThis.addEventListener?.('offline', offline)
  try {
    return await Promise.race([work(watched), new Promise((_, reject) => {
      watched.addEventListener('abort', () => reject(watched.reason), { once: true })
    })])
  } finally {
    over = true
    clearTimeout(timer)
    still()
    globalThis.removeEventListener?.('offline', offline)
  }
}

// Asks the AI for something and looks after it. If it cannot be done, it says
// so at once; if the model is busy, it waits, tells why and goes on by itself.
// `probe` is the test of the settings, which wants to know the state as it is.
export async function attend(config, work, { signal, tell = () => {}, brief = false, probe = false } = {}) {
  const local = config.provider === 'ollama' && !needsInternet(config)
  const { pauses } = limits[local ? 'local' : 'cloud']
  let stage
  const say = next => { if (next !== stage && !signal?.aborted) tell(stage = next) }
  const release = local && !probe ? await turn(signal, () => say('queue')) : () => {}
  try {
    say('asking')
    if (local && !probe) await confirmModel(config, signal)
    for (let attempt = 0; ; attempt++) {
      const heard = { yes: false }
      try {
        return await supervise(work, { config, local, brief, signal, say, heard })
      } catch (error) {
        signal?.throwIfAborted()
        if (probe || heard.yes || !passing.has(error?.kind) || attempt >= pauses.length) throw error
        say('busy')
        await sleep(pauses[attempt], signal)
      }
    }
  } catch (error) {
    signal?.throwIfAborted()
    throw await diagnose(error, config)
  } finally { release() }
}
