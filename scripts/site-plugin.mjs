import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { renderPage, sitePages, sitemap, socialPath } from './pages.mjs'

async function output(file, contents) {
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, contents)
}

// The table needs these files one after the other. Naming them in the page
// brings them all at once.
function ahead(bundle) {
  const wanted = new Set(), styles = new Set()
  const add = chunk => {
    if (!chunk || chunk.isEntry || wanted.has(chunk.fileName)) return
    wanted.add(chunk.fileName)
    chunk.viteMetadata?.importedCss.forEach(css => styles.add(css))
    chunk.imports.forEach(name => add(bundle[name]))
  }
  for (const path of ['/src/scene/patterns.js', '/src/App.jsx', '/src/scene/engine.js', '/src/reading/preferences.js', '/src/reading/profile.js'])
    add(Object.values(bundle).find(file => file.moduleIds?.some(id => id.endsWith(path))))
  return [...[...styles].map(css => `<link rel="preload" as="style" crossorigin href="/${css}">`),
    ...[...wanted].map(js => `<link rel="modulepreload" crossorigin href="/${js}">`)].map(tag => `    ${tag}\n`).join('')
}

// All routes use Vite's final HTML shell, including hashed scripts and CSS.
// A static server can serve the resulting directory without a JS runtime.
export default function sitePlugin() {
  const pages = sitePages()
  const images = new Map([...pages.values()].map(page => [socialPath(page), page]))
  const map = sitemap(pages)
  let template
  return {
    name: 'tarot-pages',
    enforce: 'post',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?')[0]
        if (path === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8')
          return res.end(map)
        }
        if (images.has(path)) {
          try {
            const { socialImage } = await import('./social.mjs')
            const jpeg = await socialImage(images.get(path))
            res.setHeader('Content-Type', 'image/jpeg')
            return res.end(jpeg)
          } catch (error) { return next(error) }
        }
        if (pages.has(path)) req.url = '/index.html'
        next()
      })
    },
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html
      const path = ctx.originalUrl?.split('?')[0]
      return renderPage(html, pages.get(path) || pages.get('/'))
    },
    generateBundle(_, bundle) {
      template = bundle['index.html'].source
      bundle['index.html'].source = renderPage(template, pages.get('/'), ahead(bundle))
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: map })
    },
    async writeBundle({ dir }) {
      const { socialImage } = await import('./social.mjs')
      for (const page of pages.values()) {
        if (page.path !== '/') await output(join(dir, page.path, 'index.html'), renderPage(template, page))
        await output(join(dir, socialPath(page)), await socialImage(page))
      }
    },
  }
}
