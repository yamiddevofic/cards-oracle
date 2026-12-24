import { tableFiles, builtFiles } from './files.js'

const index = 'oraculo-index-v1'
const pointer = '/oraculo-copy'
const prefix = 'oraculo-files-v1-'
const script = '/oraculo-sw.js'
// Updating must contact the source. Otherwise the previous service worker
// could silently serve a partial mix of two versions during a network loss.
const options = { cache: 'no-cache', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
  headers: { 'X-Oraculo-Prepare': '1' } }

async function read(path, signal) {
  const res = await fetch(path, { ...options, signal })
  if (!res.ok || (path !== '/index.html' && res.headers.get('Content-Type')?.includes('text/html')))
    throw new Error('Recurso no disponible')
  return res
}

async function applicationFiles(signal) {
  if (!import.meta.env.DEV) return builtFiles(await (await read('/oraculo-assets.json', signal)).json())
  // Vite dev has no manifest. Include its actual versioned modules, including
  // the lazy WebGL renderer and fonts that might not be visible yet.
  await import('../reading/renderer')
  await Promise.all(['500 20px "Cormorant Garamond"', '600 20px "Cormorant Garamond"',
    '400 14px Inter', '500 14px Inter', '600 14px Inter'].map(font => document.fonts.load(font)))
  const files = new Map()
  for (const entry of performance.getEntriesByType('resource')) {
    const { origin, pathname, search } = new URL(entry.name)
    if (origin !== location.origin || !/^\/(?:src\/|node_modules\/(?:\.vite\/|@fontsource\/|vite\/dist\/client\/env\.mjs$)|@vite\/client$|@react-refresh$)/.test(pathname)) continue
    if (!['script','link','css'].includes(entry.initiatorType) || !/^(?:\?import(?:&t=\d+)?|\?(?:v|t)=[a-z0-9.-]+)?$/i.test(search)) continue
    files.set(pathname, pathname + search)
  }
  if (!files.has('/src/main.jsx') || !files.has('/src/reading/renderer.js')) throw new Error('Faltan módulos')
  return [...files.values()]
}

export async function currentCopy() {
  const response = await caches.match(pointer, { cacheName: index })
  if (!response) return null
  const data = await response.json()
  if (!data.name?.startsWith(prefix) || !(await caches.has(data.name))) return null
  const reg = await navigator.serviceWorker.getRegistration('/')
  if (!reg?.active || new URL(reg.active.scriptURL).pathname !== script) return null
  if ((await (await caches.open(data.name)).keys()).length !== data.files) return null
  return data
}

async function stage(cache, files, signal, progress) {
  let next = 0, done = 0
  const abort = new AbortController()
  const combined = AbortSignal.any([signal, abort.signal])
  async function saveBatch() {
    while (next < files.length) {
      const path = files[next++]
      const res = await read(path, combined)
      await cache.put(path, res)
      done++
      if (done % 6 === 0) progress(Math.round(done * 100 / files.length))
    }
  }
  try {
    await Promise.all(Array.from({ length: 5 }, saveBatch))
  } finally {
    abort.abort()
  }
}

// Serialise updates and removals across tabs. A failed download must never
// invalidate the last complete copy. Clean up interrupted staging caches
// only when no other tab could be writing to them.
function exclusive(operation, signal) {
  return navigator.locks ? navigator.locks.request(index, signal ? { signal } : {}, operation) : operation()
}

async function cleanCopies(keep) {
  const cachesInUse = await caches.keys()
  await Promise.all(cachesInUse.filter(key => key.startsWith(prefix) && key !== keep)
    .map(key => caches.delete(key)))
}

function activate(signal) {
  const cancelled = AbortSignal.any([signal, AbortSignal.timeout(30000)])
  return new Promise((resolve, reject) => {
    const stop = () => reject(cancelled.reason)
    if (cancelled.aborted) return stop()
    cancelled.addEventListener('abort', stop, { once: true })
    navigator.serviceWorker.ready.then(resolve, reject).finally(() => cancelled.removeEventListener('abort', stop))
  })
}

async function install(signal, progress) {
  const old = await currentCopy()
  const reg = await navigator.serviceWorker.getRegistration('/')
  if (reg?.active && new URL(reg.active.scriptURL).pathname !== script) throw new Error('El sitio ya tiene otro servicio')
  if (navigator.locks) await cleanCopies(old?.name)
  const files = [...new Set([...tableFiles(), ...await applicationFiles(signal)])]
  const name = prefix + crypto.randomUUID()
  const cache = await caches.open(name)
  try {
    await stage(cache, files, signal, progress)
    signal.throwIfAborted()
    await navigator.serviceWorker.register(script, { scope: '/' })
    const worker = await activate(signal)
    if (new URL(worker.active.scriptURL).pathname !== script) throw new Error('No se pudo activar la copia')
    signal.throwIfAborted()
    const record = { name, date: Date.now(), files: files.length }
    await (await caches.open(index)).put(pointer, Response.json(record))
    if (old) await caches.delete(old.name).catch(() => {})
    return record
  } catch (error) {
    await caches.delete(name)
    throw error
  }
}

export function prepareCopy(signal, progress) {
  return exclusive(() => install(signal, progress), signal)
}

export function removeCopy() {
  return exclusive(async () => {
    await caches.delete(index)
    await cleanCopies()
    const reg = await navigator.serviceWorker.getRegistration('/')
    if (reg?.active && new URL(reg.active.scriptURL).pathname === script) await reg.unregister()
  })
}
