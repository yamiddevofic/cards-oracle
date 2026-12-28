import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { renderPage, sitePages } from '../scripts/pages.mjs'
import { decks } from '../src/reading/decks.js'
import { backs } from '../src/reading/backs.js'
import { cover } from '../src/reading/covers.js'
import { preview } from '../src/reading/artwork.js'

const template = '<html><head><title>x</title></head><body><div id="root"></div></body></html>'
const pages = sitePages()
const front = renderPage(template, pages.get('/'), '    <link rel="modulepreload" href="/a.js">\n')

test('La portada enseña el cargador con sus propios estilos, y solo la portada', () => {
  assert.match(front, /<style>[^<]*\.loader\{[^<]*<\/style>[\s\S]*<\/head>/)
  assert.match(front, /<div class="loader" id="loader" role="status"/)
  // Sin scripts no hay mesa que esperar. Si tarda lo dice, y si no llega ofrece volver a cargar.
  assert.match(front, /@media \(scripting:none\)\{\.loader\{display:none\}\}/)
  assert.match(front, /Está tardando más de lo normal[\s\S]*La mesa no terminó de cargar[^<]*<br><a href="\/">Volver a cargar<\/a>/)
  assert.match(front, /loader-in 0s 8s forwards[\s\S]*loader-in 0s 25s forwards/)
  assert.ok(front.indexOf('/a.js') < front.indexOf('</head>'))
  for (const [path, page] of pages) if (path !== '/') {
    assert.doesNotMatch(renderPage(template, page), /id="loader"/, path)
    break
  }
})

test('Lo que se pide por adelantado es justo lo que dibuja la primera mesa, y pesa poco', () => {
  const asked = [...front.matchAll(/rel="preload" as="image" href="([^"]+)"/g)].map(m => m[1])
  const drawn = new Set([...Object.values(backs), ...Object.keys(decks).map(key => preview(cover(key)))])
  assert.deepEqual(new Set(asked), drawn)
  assert.equal(asked.length, drawn.size)
  assert.ok(asked.every(url => existsSync('public' + url)))
  const total = asked.reduce((sum, url) => sum + statSync('public' + url).size, 0)
  assert.ok(total < 640 * 1024, Math.round(total / 1024) + ' KB')
})
