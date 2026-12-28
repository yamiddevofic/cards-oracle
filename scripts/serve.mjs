// Serves dist/ as it is, for the tunnel that publishes the site. Only reads,
// only from that folder, and only listens on this computer.
import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createBrotliCompress, constants } from 'node:zlib'

const root = resolve(process.env.DIST || fileURLToPath(new URL('../dist', import.meta.url)))
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 4190)

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2',
}
const text = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.txt', '.xml', '.svg'])

const look = file => { try { return statSync(file) } catch { return null } }

// The file that an address asks for, never outside of the folder.
export function locate(address, folder = root) {
  let path
  try { path = decodeURIComponent(address) } catch { return null }
  if (path.includes('\0')) return null
  const file = resolve(folder, '.' + (path.startsWith('/') ? path : '/' + path))
  if (file !== folder && !file.startsWith(folder + sep)) return null
  // Hidden files are never part of a build.
  return file.slice(folder.length).split(sep).some(part => part.startsWith('.')) ? null : file
}

// The names of the assets change with their content; everything else is asked
// again, so that a new version is seen at once.
const keep = path => path.startsWith('/assets/') ? 'public, max-age=31536000, immutable'
  : path.startsWith('/images/') ? 'public, max-age=86400' : 'no-cache'

function plain(res, status, message, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...headers })
  res.end(message + '\n')
}

export const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405, 'Método no permitido', { Allow: 'GET, HEAD' })
  const [address, query] = (req.url || '/').split('?')
  let file = locate(address)
  if (!file) return plain(res, 400, 'Solicitud inválida')
  let stat = look(file)
  if (stat?.isDirectory()) {
    if (!address.endsWith('/')) return plain(res, 301, 'Movido', { Location: address.replace(/^\/+/, '/') + '/' + (query ? '?' + query : '') })
    file = join(file, 'index.html')
    stat = look(file)
  }
  if (!stat?.isFile()) return plain(res, 404, 'No encontrado')

  const kind = extname(file).toLowerCase()
  const etag = `W/"${stat.size.toString(16)}-${Math.trunc(stat.mtimeMs).toString(16)}"`
  const headers = {
    'Content-Type': types[kind] || 'application/octet-stream', 'Cache-Control': keep('/' + file.slice(root.length + 1).split(sep).join('/')), ETag: etag,
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), geolocation=(), microphone=(self)', ...(text.has(kind) && { Vary: 'Accept-Encoding' }),
  }
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end() }
  const pack = text.has(kind) && stat.size > 1024 && /\bbr\b/.test(req.headers['accept-encoding'] || '')
  if (pack) headers['Content-Encoding'] = 'br'
  else headers['Content-Length'] = stat.size
  res.writeHead(200, headers)
  if (req.method === 'HEAD') return res.end()
  const source = createReadStream(file)
  source.on('error', () => res.destroy())
  if (pack) source.pipe(createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })).pipe(res)
  else source.pipe(res)
})

if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(port, host, () => console.log(`La Mesa Roja en http://${host}:${port}`))
