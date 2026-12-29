import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decks } from '../src/reading/decks.js'
import { spreads, freeSpread } from '../src/reading/spreads.js'
import { localReading, payload } from '../src/reading/interpret.js'
import {
  absolute, cardPath, cardShare, fragmentShare, messageShare, readSpread, readText, spreadShare, textLink,
} from '../src/sharing/links.js'

test('Las cartas se comparten con su mazo, sentido y texto, sin adjuntar datos de la mesa', () => {
  const paths = new Set()
  for (const [deck, cards] of Object.entries(decks)) {
    for (const card of cards) {
      const path = cardPath(deck, card)
      assert.match(path, /^\/cartas\/[a-z-]+\/[a-z0-9-]+\/$/)
      assert.ok(!paths.has(path), path)
      paths.add(path)
      const shared = cardShare(deck, { ...card, notes: 'nota-privada-42', question: 'consulta-privada-24' })
      assert.equal(shared.path, path)
      assert.equal(shared.text, card.upright.meaning)
      assert.doesNotMatch(JSON.stringify(shared), /nota-privada-42|consulta-privada-24/)
      if (card.reversed) {
        const reverse = cardShare(deck, { ...card, inverted: true })
        assert.equal(reverse.path, path + '#invertida')
        assert.equal(reverse.text, card.reversed.meaning)
      }
    }
  }
})

test('Se reconstruyen las tiradas a partir de referencias locales, sin preguntas, figuras ni notas', () => {
  for (const [deck, cards] of Object.entries(decks)) {
    for (const spread of [...spreads.filter(item => !item.oracleMethod || deck === 'oraculo'), freeSpread(1), freeSpread(2), freeSpread(cards.length)]) {
      const picked = cards.slice().reverse().slice(0, spread.positions.length).map((c, i) => ({
        ...c, inverted: Boolean(c.reversed && i % 2 === 0), question: 'secreto', figure: 'secreto', notes: 'secreto',
      }))
      const item = spreadShare(deck, spread, picked)
      assert.doesNotMatch(JSON.stringify(item), /secreto/)
      assert.deepEqual(item.draw, picked.map((card, i) => ({
        image: card.image, inverted: card.inverted, point: spread.points[i], position: spread.positions[i],
      })))
      const { pathname, hash, search } = new URL(absolute(item.path))
      assert.equal(search, '')
      const decoded = readSpread(pathname, hash, decks)
      assert.equal(decoded.deck, deck)
      assert.deepEqual(decoded.spread.positions, spread.positions)
      assert.deepEqual(decoded.cards, picked.map(c => ({ ...cards.find(card => card.number === c.number), inverted: c.inverted })))
    }
  }
})

test('Una tirada inválida no se presenta al lector como si estuviera completa', () => {
  const path = '/tiradas/tres-cartas/'
  for (const hash of [
    '#mazo=rider-waite&cartas=1,2', '#mazo=rider-waite&cartas=1,2,3,4',
    '#mazo=rider-waite&cartas=1,-1,3', '#mazo=rider-waite&cartas=0,2,3',
    '#mazo=angel&cartas=1,-2,3', '#mazo=baraja-espanola&cartas=1,2,41',
    '#mazo=constructor&cartas=1,2,3', '#mazo=rider-waite&cartas=1,2,3&texto=extra',
    '#mazo=rider-waite&cartas=1,2,x', '#mazo=angel&cartas=' + '1,'.repeat(85) + '4',
  ]) assert.equal(readSpread(path, hash, decks), null, hash)
})

test('El enlace de un fragmento conserva únicamente su texto, incluidos acentos, saltos y emojis', () => {
  const text = '¿Qué te inspira? ✨\n“Algo” + 2% & una #señal <b>literal</b>.'
  for (const path of [undefined, '/cartas/rider-waite/el-mago/#invertida', '/tiradas/cruz-celta/']) {
    const item = fragmentShare(text, path)
    const url = new URL(textLink(item.path, text))
    assert.equal(url.search, '')
    assert.equal(url.origin, 'https://tarot.yamid.dev')
    assert.equal(readText(url.hash), text)
    assert.equal(new URLSearchParams(url.hash.slice(1)).has('cara'), Boolean(path?.endsWith('#invertida')))
    assert.doesNotMatch(url.pathname, /Algo|literal/)
  }
  assert.equal(textLink('/', '   '), null)
  assert.equal(textLink('/', '🌙'.repeat(2000)), null)
  assert.equal(readText('#texto=' + 'x'.repeat(9000)), null)
  assert.equal(readText('#mazo=angel&cartas=1'), null)
})

test('El borrador del mensaje descarta las notas de la lectura local y las citas privadas literales', () => {
  const secret = 'Secreto personal'
  const note = { 0: { text: secret, primary: true }, 2: { text: secret, primary: false } }
  const cards = decks['rider-waite'].slice(0, 3)
  const reading = payload('Una duda privada', 'Rider-Waite', spreads[0], cards, note)
  const answer = localReading(reading.pregunta, spreads[0], cards, reading)
  assert.match(answer, /Secreto personal/)
  assert.equal(messageShare(answer, reading).text, localReading(reading.pregunta, spreads[0], cards, { ...reading, notas: {} }))
  const byModel = messageShare('Una duda privada, Secreto personal y más datos.', {
    ...reading, contexto: [{ answer: 'más datos' }],
  })
  assert.doesNotMatch(JSON.stringify(byModel), /duda privada|Secreto personal|más datos/)
  assert.equal(byModel.path, '/compartir/mensaje/')
})
