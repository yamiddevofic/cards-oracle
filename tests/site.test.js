import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { loadImage } from '@napi-rs/canvas'
import { decks } from '../src/reading/decks.js'
import { absolute, cardPath, home } from '../src/sharing/links.js'
import { renderPage, sitePages, sitemap, socialPath } from '../scripts/pages.mjs'
import { socialImage } from '../scripts/social.mjs'

const template = readFileSync('index.html', 'utf8')
const pages = sitePages()
const map = sitemap(pages)
const text = name => readFileSync('public/' + name, 'utf8')

test('La mesa puede arrancar desde el HTML base y el generado sin depender de las imágenes sociales', () => {
  for (const html of [template, renderPage(template, pages.get('/'))]) {
    assert.equal(html.match(/id="root"/g)?.length, 1)
    assert.ok(html.includes('<title>' + home.title + '</title>'))
    assert.ok(html.includes('<div id="sharing"></div>'))
    assert.ok(html.includes('src="/src/main.jsx"'))
  }
})

test('El sitio se identifica con un único nombre público y ofrece iconos cuadrados', async () => {
  const html = renderPage(template, pages.get('/'))
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  assert.equal(data['@graph'][0]['@type'], 'WebSite')
  assert.equal(data['@graph'][0].name, 'La Mesa Roja')
  assert.equal(data['@graph'][0].url, 'https://tarot.yamid.dev/')
  assert.match(html, /La Mesa Roja <small>Tarot online/)
  assert.match(html, /Tiradas de tarot gratis en español/)
  assert.ok(html.includes(home.description))
  assert.ok(text('robots.txt').includes('Sitemap: ' + absolute('/sitemap.xml')))
  const manifest = JSON.parse(text('site.webmanifest'))
  assert.equal(manifest.short_name, data['@graph'][0].name)
  for (const { src, sizes } of [...manifest.icons, { src: '/apple-touch-icon.png', sizes: '180x180' }, { src: '/favicon-96.png', sizes: '96x96' }]) {
    const { width, height } = await loadImage('public' + src)
    assert.equal(width + 'x' + height, sizes)
  }
})

test('Cada página sirve metadatos estáticos únicos y enlaces rastreables, sin publicar las lecturas privadas', () => {
  const visited = new Set(['/'])
  const titles = new Set()
  const descriptions = new Set()
  const images = new Set()
  const urls = new Set([...map.matchAll(/<loc>(.+?)<\/loc>/g)].map(m => m[1]))
  for (const [path, page] of pages) {
    const url = absolute(path)
    const html = renderPage(template, page)
    const image = absolute(socialPath(page))
    assert.ok(html.includes('<link rel="canonical" href="' + url + '">'), path)
    assert.ok(html.includes('property="og:url" content="' + url + '"'), path)
    assert.ok(html.includes('property="og:image" content="' + image + '"'), path)
    assert.ok(html.includes('name="twitter:image" content="' + image + '"'), path)
    assert.match(html, /name="twitter:card" content="summary_large_image"/)
    assert.doesNotMatch(html, /undefined|<div id="root"><\/div>|localhost|\[object Object\]/)
    assert.equal(html.includes('id="root"'), path === '/')
    assert.equal(html.includes('id="page-actions"'), path !== '/')
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, path)
    assert.equal(urls.has(url), !page.private)
    assert.equal(html.includes('noindex'), !!page.private)
    assert.ok(page.description.trim() && !descriptions.has(page.description), path)
    assert.ok(page.title.trim() && !titles.has(page.title), path)
    assert.ok(!images.has(image), path)
    titles.add(page.title)
    descriptions.add(page.description)
    images.add(image)
    for (const [, src] of html.matchAll(/<img[^>]* src="(\/[^"]+)"/g)) assert.ok(existsSync('public' + src), src)
    if (page.private) continue
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
    assert.equal(graph['@graph'][0].url, url)
    for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) {
      assert.ok(pages.has(href), path + ' → ' + href)
      if (visited.has(path)) visited.add(href)
    }
  }
  assert.equal(visited.size, urls.size)
  for (const url of urls) assert.doesNotMatch(url, /\/compartir\/|#|\?/)
  for (const [key, cards] of Object.entries(decks)) {
    for (const card of cards) assert.ok(urls.has(absolute(cardPath(key, card))))
  }
})

test('Las vistas previas de inicio, carta y tirada son imágenes JPEG horizontales distintas', async () => {
  const outputs = []
  for (const path of ['/', '/cartas/rider-waite/el-mago/', '/tiradas/cruz-celta/']) {
    const jpeg = await socialImage(pages.get(path))
    assert.equal(jpeg.readUInt16BE(0), 0xffd8)
    const image = await loadImage(jpeg)
    assert.deepEqual([image.width, image.height], [1200, 630])
    assert.ok(jpeg.length < 300000)
    assert.ok(outputs.every(previous => !previous.equals(jpeg)))
    outputs.push(jpeg)
  }
})

test('Los estilos del chat no alcanzan las secciones de la portada', () => {
  // Both load on the front page: a shared class name once painted over «Qué es La Mesa Roja».
  const chat = new Set(readFileSync('src/jess/chat.css', 'utf8').match(/^\s*\.[a-z][\w-]*/gm).map(name => name.trim().slice(1)))
  const used = renderPage(template, pages.get('/')).matchAll(/class="([^"]+)"/g)
  assert.deepEqual([...used].flatMap(([, names]) => names.split(/\s+/)).filter(name => chat.has(name)), [])
})
