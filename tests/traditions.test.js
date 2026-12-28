import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Buffer } from 'node:buffer'
import { decks } from '../src/reading/decks.js'
import { isScan, originalScan, preview, printSize } from '../src/reading/artwork.js'
import { association, recurring } from '../src/reading/traditions.js'
import { payload, readingMessages, localReading, personalContext } from '../src/reading/interpret.js'
import { clarify, followUpMessages } from '../src/reading/conversation.js'
import { spreads, freeSpread } from '../src/reading/spreads.js'
import { grid, ratio } from '../src/reading/layout.js'

const waite = decks['rider-waite']
const pick = number => ({ ...waite[Math.abs(number) - 1], inverted: number < 0 })

test('La edición de 1909 conserva 78 originales en alta resolución y vistas previas distintas', () => {
  const images = new Set()
  for (const card of waite) {
    const path = card.image
    assert.ok(isScan(path))
    assert.match(path, /\/rws-1909\/\d+\.jpeg$/)
    const bytes = readFileSync('public' + path)
    assert.equal(bytes.readUInt16BE(), 0xffd8)
    // JPEG SOF0 or SOF2 contains the encoded dimensions, without decoding
    // every illustration or installing an image processing dependency.
    const start = bytes.indexOf(Buffer.from([0xff, 0xc0]))
    const sof = start >= 0 ? start : bytes.indexOf(Buffer.from([0xff, 0xc2]))
    assert.ok(sof >= 0)
    assert.ok(bytes.readUInt16BE(sof + 5) >= 1400 && bytes.readUInt16BE(sof + 7) >= 800, card.title)
    images.add(bytes.toString('base64', 23000, 23032))
    const thumb = readFileSync('public' + preview(path))
    assert.equal(thumb.toString('ascii', 8, 12), 'WEBP')
    assert.ok(thumb.length < bytes.length)
  }
  assert.equal(images.size, 78)
  assert.equal(new Set(waite.map(originalScan)).size, 78)
  assert.match(originalScan(waite[21]), /00_Fool\.jpeg$/)
  assert.match(originalScan(waite[73]), /Wands_10\.jpeg$/)
  assert.equal(originalScan(decks.fenestra[3]), null)
  assert.equal(preview(decks.fenestra[2].image), decks.fenestra[2].image)
  assert.ok(printSize(350) >= 700)
  assert.ok(printSize(50) <= 144)
})

test('Cada carta del tarot tiene un tema y un paso propios en cada orientación', () => {
  const symbols = waite.map(c => association(c))
  assert.equal(symbols.filter(s => s.kind === 'major').length, 22)
  assert.equal(symbols.filter(s => s.kind === 'number').length, 40)
  assert.equal(symbols.filter(s => s.kind === 'court').length, 16)
  assert.equal(symbols[21].numeral, '0')
  assert.equal(symbols[7].numeral, 'VIII')
  assert.equal(symbols[10].numeral, 'XI')
  const elements = { Bastos: 'Fuego', Copas: 'Agua', Espadas: 'Aire', Oros: 'Tierra' }
  for (const [name, element] of Object.entries(elements)) {
    const suit = symbols.filter(s => s.name === name)
    assert.equal(suit.length, 14)
    assert.ok(suit.every(s => s.element === element))
    assert.deepEqual(suit.slice(10).map(s => s.rank), ['Sota', 'Caballero', 'Reina', 'Rey'])
  }
  for (const [i, upright] of symbols.entries()) {
    const inverted = association(pick(-(i + 1)))
    assert.notEqual(inverted.idea, upright.idea)
    assert.notEqual(inverted.step, upright.step)
    assert.equal(inverted.image, upright.image)
    assert.ok(upright.image && upright.step && inverted.step)
    const fenestra = association(decks.fenestra[i])
    assert.equal(fenestra.image, '')
    assert.equal(fenestra.hint, upright.hint)
  }
})

test('Las asociaciones distinguen los palos españoles, los arcanos de Kier y los otros oráculos', () => {
  for (const deck of [decks.egipcio, decks.angel, decks.symbolon]) {
    assert.ok(deck.every(c => !c.suit && association(c) === null))
  }
  for (const deck of [decks['baraja-espanola'], decks.oraculo]) {
    for (const c of deck) {
      const symbol = association(c)
      assert.equal(symbol.kind, 'spanish')
      assert.equal(symbol.name.toLowerCase(), c.suit)
      assert.ok(!symbol.rank && !symbol.element && !symbol.image)
    }
  }
})

test('El padre como arquetipo y el Diez de Bastos invertido llegan al mensaje y a la conversación', () => {
  const spread = freeSpread(1)
  const q = '¿Cómo puedo entender a mi papá?'
  const emperor = pick(4)
  assert.match(association(emperor).label, /IV · El padre/)
  assert.match(localReading(q, spread, [emperor]), /figura paterna/)
  assert.doesNotMatch(localReading('¿Cómo me organizo en el trabajo?', spread, [emperor]), /patern|padre/)
  const ten = pick(-74)
  const reading = payload('Carta del día', 'Rider-Waite', spread, [ten])
  const summary = localReading(reading.pregunta, spread, [ten])
  const messages = followUpMessages(reading, summary, [], { question: '¿Por qué esa idea?' })
  for (const content of [readingMessages(reading)[1].content, messages[1].content]) {
    assert.match(content, /Diez de Bastos \(invertida\)/)
    assert.match(content, /Bastos \(Fuego\)/)
    assert.match(content, /Diez · culminación/)
    assert.match(content, /repartir una carga/)
    assert.doesNotMatch(content, /Tenacidad|Presión intensa|https:|\.jpeg/)
  }
  assert.match(summary, /Diez de Bastos invertido/)
  assert.match(summary, /repartir una carga/)
  assert.match(localReading('Consejo del día', spread, [ten]), /tarea concreta/)
})

test('Solo se señalan patrones reales, sin contar la corte ni confundir el número de catálogo con el rango', () => {
  const cards = [41, 38, -69].map(pick)
  const patterns = recurring(cards.map(c => association(c)))
  assert.match(patterns, /cinco en Copas y Bastos/)
  assert.match(patterns, /2 cartas de Copas/)
  assert.equal(recurring([4, 26, 64, 75].map(n => association(pick(n)))), '')
  const reading = payload('¿Qué puedo aclarar?', 'Rider-Waite', spreads[0], cards)
  assert.ok(readingMessages(reading)[1].content.includes(patterns))
  const many = payload('¿Cómo organizarme?', 'Rider-Waite', freeSpread(78), waite)
  assert.equal(many.simbolos.length, 0)
  assert.equal(many.patrones, '')
  assert.equal(many.palos.match(/Bastos \(Fuego\)/g).length, 1)
  assert.equal(many.cartas.length, 78)
})

test('Las dudas permiten añadir contexto familiar sin alterar el resultado ni extraer otra carta', async t => {
  const cards = [pick(4)]
  const reading = payload('¿Cómo reparto el trabajo?', 'Rider-Waite', freeSpread(1), cards)
  const previous = JSON.stringify(reading)
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const { messages } = JSON.parse(options.body)
    assert.match(messages[1].content, /figura paterna/)
    assert.equal(messages[2].content, 'Aclara el reparto de tareas.')
    assert.match(messages[1].content, /trono de piedra/)
    assert.match(messages[0].content, /tirada está cerrada/)
    return Response.json({ message: { content: 'El Emperador puede simbolizar a quien pone límites.' } })
  })
  await clarify({ model: 'prueba', provider: 'ollama' }, { reading, text: 'Aclara el reparto de tareas.' }, [],
    { focus: 0, question: '¿Y si mi padre es mi jefe?' }, undefined, undefined, { cards })
  assert.equal(JSON.stringify(reading), previous)
  const uncertain = payload('¿Qué le pasa a Daniel?', 'Rider-Waite', freeSpread(1), cards)
  assert.match(readingMessages(uncertain)[1].content, /no revela/)
})

test('Las dudas sobre el significado de las cartas no presuponen una relación personal', () => {
  for (const question of ['¿Qué quiere decir el Diez de Bastos?', '¿Qué me quiere decir esta carta?',
    '¿Qué relación hay entre esas cartas?', '¿Qué quieren decir Los Enamorados?']) {
    assert.equal(personalContext(question), '')
  }
  assert.match(personalContext('¿Qué quiere Daniel?'), /no revela/)
  assert.match(personalContext('¿Cómo puedo cuidar mi relación?'), /reciprocidad/)
})

test('Las tiradas libres aprovechan el espacio sin superponer cartas y se centran sin espacio para rótulos', () => {
  for (const [width, height] of [[307, 540], [374, 640], [1228, 508], [1360, 867]]) {
    for (const n of [1, 2, 3, 4, 5, 6, 9, 11, 19, 34, 40, 78]) {
      const points = freeSpread(n).points
      const result = grid(width, height, points, true)
      assert.ok(result[0].size >= grid(width, height, points)[0].size)
      assert.ok(Math.abs(result[0].y + result.at(-1).y - height) < 1e-7)
      for (const [i, card] of result.entries()) {
        const { x, y, size } = card
        const top = y - size * ratio / 2
        assert.ok(top >= 0 && x - size / 2 >= 0 && x + size / 2 <= width)
        assert.ok(y + size * ratio / 2 <= height + 1e-8)
        const prev = result[i - 1]
        if (prev) assert.ok(y === prev.y ? x - prev.x >= size : top >= prev.y + size * ratio / 2)
      }
    }
  }
})
