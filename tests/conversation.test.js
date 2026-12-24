import test from 'node:test'
import assert from 'node:assert/strict'
import { asksForNewDraw, clarify, followUpMessages } from '../src/reading/conversation.js'
import { historyWindow, recall, defaultEmbedding } from '../src/reading/memory.js'
import { embedLocal } from '../src/reading/providers.js'
import { ReadingMismatch } from '../src/reading/checkReading.js'
import { decks } from '../src/reading/decks.js'
import { freeSpread, spreads } from '../src/reading/spreads.js'
import { payload } from '../src/reading/interpret.js'

const deck = decks.fenestra
const cards = [deck[0], { ...deck[73], inverted: true }, deck[13]]
const result = {
  reading: payload('¿Cómo termino mi proyecto?', 'Fenestra', spreads[0], cards),
  text: 'Reparte algunas responsabilidades para poder avanzar sin agotarte.',
}
const local = { provider: 'ollama', model: 'gemma4:e4b', embeddingModel: defaultEmbedding }
const cloud = { ...local, provider: 'openrouter', key: 'clave-ficticia', model: 'openrouter/free' }
const turns = Array.from({ length: 9 }, (_, i) => ({
  question: i ? 'Pregunta ' + i : '¿Qué hago con el alquiler?',
  answer: 'Respuesta ' + i, focus: i === 0 ? 1 : null,
}))
const doubt = { question: '¿Y si en casa me da pena pedir ayuda?', focus: 1 }
const answer = 'El Diez de Bastos invertido te invita a compartir el trabajo. Puedes pedir que se ocupen de la cena.'

test('Las peticiones de cartas nuevas se separan de las aclaraciones', () => {
  for (const question of ['Saca otra carta', '¿Me puedes hacer otra tirada?', 'Baraja de nuevo', 'Quiero que saques tres cartas más',
    'Hazme la tirada otra vez', 'Por favor, extrae una carta', 'Sácame otra', 'Quiero una nueva tirada']) {
    assert.equal(asksForNewDraw(question), true, question)
  }
  for (const question of ['Quiero entender esta tirada', 'Dame un ejemplo de esta carta', 'Explícame la segunda carta',
    '¿Cómo aplico lo que me dijiste?', '¿Por qué me salió al revés?', 'Sin sacar más cartas, ¿qué me aconsejas?']) {
    assert.equal(asksForNewDraw(question), false, question)
  }
})

test('El hilo conserva la consulta, el mensaje, todas las posiciones, los pares recientes y el foco', () => {
  const messages = followUpMessages(result.reading, result.text, turns, doubt)
  assert.equal(messages.length, 16)
  assert.equal(messages[0].role, 'system')
  assert.match(messages[0].content, /tirada está cerrada/)
  assert.match(messages[1].content, /Cómo termino mi proyecto/)
  assert.match(messages[1].content, /Mazo: Fenestra\nTirada: Línea del tiempo/)
  for (const c of result.reading.cartas) {
    assert.ok(messages[1].content.includes(c.posición + ' — ' + c.carta + ' (' + c.orientación + ') — ' + c.claves))
  }
  assert.equal(messages[2].content, result.text)
  assert.equal(messages[3].content, 'Pregunta 3')
  assert.equal(messages.at(-2).content, 'Respuesta 8')
  assert.equal(messages.at(-1).content, 'Sobre Diez de Bastos (invertida), Presente.\n' + doubt.question)
  assert.ok(messages.slice(1).every((m, i) => m.role === (i % 2 === 0 ? 'user' : 'assistant')))
  assert.deepEqual(historyWindow(turns, [0, 4]), [0, 4, 5, 6, 7, 8])
  assert.deepEqual(historyWindow([{ question: 'a', answer: 'b'.repeat(3500) }, { question: 'a', answer: 'c'.repeat(100) }]), [1])
})

test('Una duda breve conserva el tema aclarado y permite enfocar después una situación distinta', () => {
  const context = [{ prompt: '¿Sobre qué tema?', answer: 'Quiero vender ramos y no sé cuántos encargos tendría.' }]
  const reading = payload('¿Me conviene?', 'Fenestra', spreads[0], cards, undefined, context)
  const ask = question => followUpMessages(reading, result.text, [], { question, focus: 2 })
  const messages = ask('Dame un ejemplo')
  assert.match(messages[0].content, /producto o servicio/)
  assert.ok(!messages[0].content.includes(context[0].answer))
  assert.ok(messages[1].content.includes(context[0].answer))
  const changed = ask('¿Y si es mi pareja la que me ayuda?')
  assert.match(changed[0].content, /reciprocidad/)
  assert.doesNotMatch(changed[0].content, /producto o servicio/)
  assert.ok(changed[1].content.includes(context[0].answer))
})

test('La memoria local usa lotes, no envía claves y reutiliza solo vectores de documentos', async t => {
  const lengths = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'http://localhost:11434/api/embed')
    assert.equal(options.credentials, 'omit')
    assert.equal(options.headers.Authorization, undefined)
    const { input, model } = JSON.parse(options.body)
    assert.equal(model, defaultEmbedding)
    lengths.push(input.length)
    return Response.json({ embeddings: input.map(text => /deuda|alquiler/.test(text) ? [1, 0] : [0, 1]) })
  })
  const cache = new Map()
  const docs = turns.map(t => t.question)
  assert.equal((await recall(defaultEmbedding, 'deuda', docs, cache))[0], 0)
  assert.equal((await recall(defaultEmbedding, 'deuda otra vez', docs, cache))[0], 0)
  assert.equal(cache.size, turns.length)
  assert.deepEqual(lengths, [10, 1])
  await assert.rejects(embedLocal('modelo:cloud', ['texto']), /local/)
})

test('OpenRouter recibe la lectura y el contexto elegido, sin imágenes, clave ni vectores en el texto', async t => {
  let sent
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const body = JSON.parse(options.body)
    if (url.endsWith('/embed')) {
      assert.ok(!options.body.includes(cloud.key))
      return Response.json({ embeddings: body.input.map(q => /alquiler|deuda/.test(q) ? [1, 0] : [0, 1]) })
    }
    sent = body
    assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions')
    assert.equal(options.headers.Authorization, 'Bearer ' + cloud.key)
    return Response.json({ choices: [{ message: { content: answer } }] })
  })
  const next = { question: '¿Cómo se relaciona con pagar mi deuda?' }
  const text = await clarify(cloud, result, turns, next, undefined, undefined, { cards })
  assert.equal(text, answer)
  assert.ok(sent.messages[3].content.includes('alquiler'))
  assert.equal(sent.messages.at(-2).content, turns.at(-1).answer)
  assert.equal(sent.messages[2].content, result.text)
  assert.ok(sent.messages.length <= 16)
  assert.doesNotMatch(JSON.stringify(sent), /webp|\/images\/|embeddinggemma|clave-ficticia|\[1,0\]/)
})

test('La orientación, las posiciones y la tirada cerrada se validan antes de mostrar el texto', async t => {
  let text
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.ok(url.endsWith('/chat'))
    assert.equal(JSON.parse(options.body).model, local.model)
    return new Response(JSON.stringify({ message: { content: text }, done: true }) + '\n')
  })
  const shown = []
  const send = () => clarify(local, result, [], doubt, undefined, s => shown.push(s))
  for (text of ['La nueva carta es Templanza.', 'He sacado otra carta.', 'El Diez de Bastos al derecho indica esfuerzo.',
    'La carta 4 sugiere dialogar.', 'El Ocho de Oros trae una noticia.', 'La inversión de la Tenacidad te recuerda que pares.']) {
    await assert.rejects(send(), ReadingMismatch, text)
  }
  assert.deepEqual(shown, [])
  text = 'Sin sacar más cartas, la carta 2 te invita a delegar.'
  assert.equal(await send(), text)
  assert.deepEqual(shown, [text])
})

test('Si falla la búsqueda local, se conserva el hilo reciente. Cancelar impide pedir el chat', async t => {
  let chats = 0
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('/embed')) return Response.json({ embeddings: [[0.9]] })
    chats++
    const body = JSON.parse(options.body)
    assert.equal(body.messages[3].content, 'Pregunta 3')
    return Response.json({ message: { content: answer } })
  })
  const notices = []
  assert.equal(await clarify(local, result, turns, doubt, undefined, undefined, { report: s => notices.push(s) }), answer)
  assert.match(notices[0], /no disponible/)
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(clarify(local, result, turns, doubt, controller.signal), { name: 'AbortError' })
  assert.equal(chats, 1)
})

test('En 78 cartas la memoria amplía dos significados y el foco manual tiene prioridad', async t => {
  const many = { reading: payload('¿Cómo voy?', 'Fenestra', freeSpread(78), deck), text: 'Reflexiona sobre tus compromisos.' }
  const before = JSON.stringify(many)
  let calls = 0, details
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const body = JSON.parse(options.body)
    if (url.endsWith('/embed')) {
      calls++
      assert.ok(body.input.length <= 16)
      return Response.json({ embeddings: body.input.map(() => [1, 0]) })
    }
    const prompt = body.messages[1].content
    assert.equal((prompt.match(/Carta \d+ —/g) || []).length, 78)
    assert.ok(body.options.num_ctx >= 6144)
    details = prompt.split('\n').filter(row => row.includes(' | ')).map(row => row.split(' — ')[0])
    return Response.json({ message: { content: 'Identifica la tarea que más tiempo te exige.' } })
  })
  await clarify(local, many, [], { question: '¿Cómo actúo?' }, undefined, undefined, { cards: deck })
  assert.equal(calls, 5)
  assert.deepEqual(details, ['Carta 77', 'Carta 78'])
  await clarify(local, many, [], doubt, undefined, undefined, { cards: deck })
  assert.equal(calls, 5)
  assert.deepEqual(details, ['Carta 2'])
  assert.equal(JSON.stringify(many), before)
})
