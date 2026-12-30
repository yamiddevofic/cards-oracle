import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { storyPictures } from '../src/lore/deckStories.js'
import { tableFiles, builtFiles } from '../src/offline/files.js'
import { backs } from '../src/reading/backs.js'
import { needsInternet, chat, listModels, verifyKey, embedLocal } from '../src/reading/providers.js'
import { howMany } from '../src/reading/spreads.js'

test('La copia incluye las imágenes y reversos de todos los mazos, sin rutas externas ni de usuario', () => {
  const files = tableFiles()
  assert.equal(files.length, 686 + storyPictures.length)
  assert.equal(new Set(files).size, files.length)
  assert.equal(files.filter(f => f.startsWith('/images/')).length, 677 + storyPictures.length)
  assert.ok(files.includes('/images/historia/tarocchi-appropriati.webp'))
  assert.equal(files.filter(f => f === backs.oraculo).length, 1)
  assert.ok(Object.values(backs).every(url => files.includes(url)))
  for (const file of files) {
    assert.match(file, /^\/(?:images\/|favicon\.svg$|(?:favicon-96|apple-touch-icon|icon-192|icon-512)\.png$|site\.webmanifest$|mesa-roja(?:-vertical)?\.webp$|index\.html$)/)
    assert.ok(existsSync(new URL('..' + (file === '/index.html' ? file : '/public' + file), import.meta.url)), file)
  }
})

test('El manifiesto solo incorpora código, estilos y fuentes de la aplicación en el mismo origen', () => {
  const manifest = {
    app: { file: 'assets/site-1.js', css: ['assets/style.css'], assets: ['assets/font.woff2', 'https://example.org/source.js', 'assets/../user.js'] },
    renderer: { file: 'assets/mesa.js', assets: ['assets/font.woff2', 'assets/file.json', 'assets/query.js?secret'] },
    other: { file: '/api/chat' },
  }
  assert.deepEqual(builtFiles(manifest), ['/assets/site-1.js', '/assets/style.css', '/assets/font.woff2', '/assets/mesa.js'])
  assert.throws(() => builtFiles({ app: { file: 'https://example.net/app.js', css: ['assets/app.css'] } }))
  assert.throws(() => builtFiles({ app: { file: 'assets/site.js' } }))
})

test('Sin red se bloquean el chat, el catálogo y las pruebas de nube. Se permiten chat y memoria locales', async t => {
  const online = Object.getOwnPropertyDescriptor(navigator, 'onLine')
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: false })
  t.after(() => {
    if (online) Object.defineProperty(navigator, 'onLine', online)
    else delete navigator.onLine
  })
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push(url)
    assert.ok(!options.headers.Authorization)
    return Response.json(url.endsWith('/embed') ? { embeddings: [[1,0]] } : { message: { content: 'respuesta' } })
  })
  const router = {provider: 'openrouter', model:'local', key:'solo-prueba'}
  const local = { provider:'ollama', model:'gemma4:e4b' }
  const cloud = { ...local, model:'qwen:cloud' }
  assert.ok(needsInternet(router) && needsInternet(cloud))
  assert.ok(!needsInternet(local))
  for (const request of [chat(router, []), listModels('openrouter'), verifyKey(router), chat(cloud, [])])
    await assert.rejects(request, /internet/)
  assert.deepEqual(calls, [])
  assert.equal(await chat(local, []), 'respuesta')
  assert.deepEqual(await embedLocal('embeddinggemma',['consulta']), [[1,0]])
  assert.deepEqual(calls, ['http://localhost:11434/api/chat', 'http://localhost:11434/api/embed'])
})

test('La invitación a escoger las cartas escribe las cantidades sin cifras', () => {
  assert.equal(howMany(1), 'una carta')
  assert.equal(howMany(21), 'veintiuna cartas')
  assert.equal(howMany(31), 'treinta y una cartas')
  assert.equal(howMany(78), 'setenta y ocho cartas')
  for (let i = 1; i <= 78; i++) assert.doesNotMatch(howMany(i), /\d|undefined/)
})
