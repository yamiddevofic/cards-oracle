// Installed only after "Preparar sin conexión". The page stages a complete
// set of files, then publishes its name in the index in one operation.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

async function saved(url) {
  const pointer = await caches.match('/oraculo-copy', { cacheName: 'oraculo-index-v1' })
  if (!pointer) return
  const { name } = await pointer.json()
  if (!name.startsWith('oraculo-files-v1-')) return
  // Development imports may include a new Vite timestamp during a hot reload.
  return caches.match(url, { cacheName: name, ignoreSearch: true })
}

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || req.headers.has('authorization') || req.headers.has('X-Oraculo-Prepare')) return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  const home = url.pathname === '/' || url.pathname === '/index.html'
  if (!home && !/^\/(?:images\/|assets\/|src\/|node_modules\/|@vite\/|@react-refresh$|favicon\.svg$|(?:favicon-96|apple-touch-icon|icon-192|icon-512)\.png$|site\.webmanifest$|mesa-roja(?:-vertical)?\.webp$)/.test(url.pathname)) return
  // Online requests always use the current server. Never record user traffic.
  event.respondWith(fetch(req).catch(async error => {
    const copy = await saved(home ? '/index.html' : url.pathname)
    if (copy) return copy
    throw error
  }))
})
