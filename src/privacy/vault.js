import { seal as sealDevice, unseal as unsealDevice } from './deviceKey.js'

// A code that only the owner of the readings knows. With it, everything
// private that the site keeps in the browser is stored encrypted, and nothing
// can be read, not even with the developer tools, until the code is written.
//
// The data has a key of its own. That key is wrapped with the code and, once
// more, with the non-exportable key of this device, so a copied file is not
// enough to try codes on another computer.
export const lockKey = 'oraculo.puerta.v1'
export const codeLength = { least: 6, most: 64 }
// What anybody may know: whether the sound is on.
const open = new Set([lockKey, 'oraculo.sonido'])
export const isPrivate = name => typeof name === 'string' && name.startsWith('oraculo.') && !open.has(name)

const rounds = 600000
const free = 5
const text = new TextEncoder(), words = new TextDecoder()
const to64 = bytes => { let s = ''; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b); return btoa(s) }
const from64 = value => Uint8Array.from(atob(value), c => c.charCodeAt(0))
const names = storage => Array.from({ length: storage.length }, (_, i) => storage.key(i))

export class WrongCode extends Error {
  constructor(wait = 0) {
    super(wait ? 'Demasiados intentos. Espere ' + Math.ceil(wait / 1000) + ' segundos.' : 'Ese no es el código.')
    this.wait = wait
  }
}

const importKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', true, ['encrypt', 'decrypt'])
async function fromCode(code, salt, times) {
  const base = await crypto.subtle.importKey('raw', text.encode(code.normalize('NFKC')), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: times }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}
// The name of the entry is authenticated: one cannot be put in place of another.
async function close(key, plain, name) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  return [to64(iv), to64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: text.encode(name) }, key, text.encode(plain)))]
}
async function disclose(key, [iv, data], name) {
  return words.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: from64(iv), additionalData: text.encode(name) }, key, from64(data)))
}

export function readLock(storage) {
  try {
    const lock = JSON.parse(storage.getItem(lockKey))
    return lock?.salt && lock.wrapped ? lock : null
  } catch { return null }
}
export const isLocked = storage => !!readLock(storage)

async function wrap(storage, raw, code, device, times) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const inner = await close(await fromCode(code, salt, times), to64(raw), lockKey)
  storage.setItem(lockKey, JSON.stringify({ salt: to64(salt), rounds: times, wrapped: await device.seal(JSON.stringify(inner)) }))
}

function closed(value) {
  try {
    const sealed = JSON.parse(value)?.cerrado
    return Array.isArray(sealed) && sealed.length === 2 ? sealed : null
  } catch { return null }
}

// Reads like localStorage, from memory. Every change is encrypted on its way
// to the browser, one after another and in order.
function createVault(storage, raw, key, device, full, times) {
  const values = new Map()
  let last = Promise.resolve()
  const queue = work => (last = last.then(work).catch(error => full(error)))
  const put = (name, value) => queue(async () => {
    const sealed = await close(key, value, name)
    // Only the newest value is worth writing.
    if (values.get(name) === value) storage.setItem(name, JSON.stringify({ cerrado: sealed }))
  })
  async function take(name) {
    const value = storage.getItem(name)
    if (value === null) return values.delete(name)
    const sealed = closed(value)
    if (sealed) values.set(name, await disclose(key, sealed, name))
    else {
      // It was written before the code existed, or while it was being set.
      values.set(name, value)
      put(name, value)
    }
  }
  return {
    get length() { return values.size + names(storage).filter(name => !isPrivate(name)).length },
    key: i => [...values.keys(), ...names(storage).filter(name => !isPrivate(name))][i] ?? null,
    getItem: name => isPrivate(name) ? values.get(name) ?? null : storage.getItem(name),
    setItem(name, value) {
      if (!isPrivate(name)) return storage.setItem(name, value)
      values.set(name, String(value))
      put(name, String(value))
    },
    removeItem(name) {
      if (!isPrivate(name)) return storage.removeItem(name)
      values.delete(name)
      queue(() => { if (!values.has(name)) storage.removeItem(name) })
    },
    take,
    settled: () => last,
    async load() {
      for (const name of names(storage).filter(isPrivate)) {
        // A damaged entry does not hide the others.
        try { await take(name) } catch { /* It stays as it is. */ }
      }
    },
    recode: code => wrap(storage, raw, code, device, times),
    async unprotect() {
      await last
      for (const [name, value] of values) storage.setItem(name, value)
      storage.removeItem(lockKey)
    },
  }
}

const browser = { seal: sealDevice, unseal: unsealDevice }

export async function protect(storage, code, { device = browser, full = () => {}, times = rounds } = {}) {
  const raw = crypto.getRandomValues(new Uint8Array(32))
  // The lock goes first: if the page is closed halfway, what was still plain
  // is accepted and encrypted the next time.
  await wrap(storage, raw, code, device, times)
  const vault = createVault(storage, raw, await importKey(raw), device, full, times)
  await vault.load()
  await vault.settled()
  return vault
}

export async function unlock(storage, code, { device = browser, full = () => {}, now = Date.now } = {}) {
  const lock = readLock(storage)
  const wait = (lock.until || 0) - now()
  if (wait > 0) throw new WrongCode(wait)
  const wrapped = JSON.parse(await device.unseal(lock.wrapped))
  let raw
  try {
    raw = from64(await disclose(await fromCode(code, from64(lock.salt), lock.rounds), wrapped, lockKey))
  } catch {
    const failed = (lock.failed || 0) + 1
    const pause = failed < free ? 0 : Math.min(30000 * 2 ** (failed - free), 3600000)
    storage.setItem(lockKey, JSON.stringify({ ...lock, failed, until: pause ? now() + pause : 0 }))
    throw new WrongCode(pause)
  }
  storage.setItem(lockKey, JSON.stringify({ ...lock, failed: 0, until: 0 }))
  const vault = createVault(storage, raw, await importKey(raw), device, full, lock.rounds)
  await vault.load()
  return vault
}

// Without the code there is nothing to recover here: what is private leaves
// this browser. What was copied to an account is still there.
export function forgetEverything(storage) {
  for (const name of names(storage).filter(isPrivate)) storage.removeItem(name)
  storage.removeItem(lockKey)
}

// For whoever uses this browser without the code: nothing is seen or kept.
export function visitorStorage(storage) {
  const values = new Map()
  const outside = name => !isPrivate(name)
  return {
    get length() { return values.size }, key: i => [...values.keys()][i] ?? null,
    getItem: name => values.get(name) ?? (outside(name) ? storage?.getItem(name) ?? null : null),
    setItem: (name, value) => { values.set(name, String(value)) },
    removeItem: name => { values.delete(name) },
  }
}
