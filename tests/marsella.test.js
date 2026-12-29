import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { decks } from '../src/reading/decks.js'
import { profile } from '../src/reading/links/profiles.js'
import { payload } from '../src/reading/interpret.js'
import { freeSpread } from '../src/reading/spreads.js'
import { DECK_OPTIONS } from '../src/constants/decks.js'
import { association } from '../src/reading/traditions.js'

test('Marsella contiene 78 láminas locales y dos orientaciones por carta', () => {
  const cards = decks.marsella
  assert.equal(cards.length, 78)
  assert.deepEqual(cards.slice(0, 1).map(c => c.title), ['El Mago'])
  assert.equal(cards[7].title, 'La Justicia')
  assert.equal(cards[10].title, 'La Fuerza')
  assert.equal(cards[21].title, 'El Loco')
  for (const card of cards) {
    assert.ok(existsSync('public' + card.image), card.image)
    assert.ok(card.upright.meaning && card.reversed.meaning)
    assert.equal(association(card), null)
    assert.ok(profile(card)[0] && profile({ ...card, inverted: true })[0])
  }
})
test('La consulta recibe el enfoque de la escuela y Fenestra queda como variante oculta', () => {
  const data = payload('¿Qué debo observar?', 'Marsella', freeSpread(1), [decks.marsella[0]])
  assert.match(data.enfoque, /Jodorowsky/)
  assert.match(data.tradicion[0], /Recursos disponibles y comienzo/i)
  assert.match(data.estudios[0].observacion, /mesa/i)
  assert.equal(DECK_OPTIONS.find(d => d.value === 'fenestra').hidden, true)
})

import { schoolStudy, schoolPair } from '../src/reading/escuelaMarsella.js'
import { combinations } from '../src/reading/combinations.js'
import { readingMessages } from '../src/reading/interpret.js'
import { sitePages } from '../scripts/pages.mjs'

test('El índice vincula cada arcano y los números con sus estudios', () => {
  const cards = decks.marsella
  assert.match(schoolStudy(cards[0]).links[0][1], /^https:\/\/www\.facebook\.com\//)
  assert.match(schoolStudy(cards[21]).observation, /caminante/i)
  assert.match(schoolStudy(cards[10]).observation, /animal/i)
  assert.equal(schoolStudy(cards[29]).theme, 'Perfección')
  for (const card of cards) {
    const study = schoolStudy(card)
    assert.ok(study.observation && study.prompt)
    assert.ok(study.links.every(([, url]) => /^https:\/\/(www\.facebook\.com|fb\.watch)\//.test(url)))
  }
  assert.equal(schoolStudy(decks['rider-waite'][0]), null)
})

test('Las parejas de la escuela se incorporan a la lectura', () => {
  const cards = [decks.marsella[0], decks.marsella[20]]
  assert.equal(schoolPair(cards).theme, 'inicio y realización')
  const spread = freeSpread(2)
  const data = payload('¿Qué observo?', 'Marsella', spread, cards)
  assert.match(data.parejasEscuela[0], /Mago.*Mundo/)
  assert.match(combinations(cards, spread)[0].story, /Mago.*Mundo/)
  assert.ok(readingMessages(data).length)
})

test('Las síntesis del curso llegan al modelo y las parejas incluyen mellizos', () => {
  const cards = [decks.marsella[0], decks.marsella[10]]
  assert.match(schoolPair(cards).note, /impulso|energía/)
  const data = payload('¿Qué observo?', 'Marsella', freeSpread(2), cards)
  const message = readingMessages(data).at(-1).content
  assert.match(message, /instrumentos/)
  assert.match(message, /animal/)
  assert.match(message, /destreza del Mago/)
  assert.match(schoolStudy(decks.marsella[22]).observation, /recursos/)
  assert.match(schoolStudy(decks.marsella[36]).observation, /afectos/)
})

test('Las fichas públicas muestran estudios y créditos de la edición usada', () => {
  const pages = sitePages()
  const html = pages.get('/cartas/marsella/el-mago/').content()
  assert.match(html, /Estudios de la escuela/)
  assert.match(html, /instrumentos/)
  assert.match(html, /Parejas del curso/)
  assert.match(html, /CC BY-NC-SA 3.0/)
  assert.match(html, /Dr. Yoav Ben-Dov/)
  assert.match(pages.get('/cartas/marsella/as-de-oros/').content(), /recursos/)
})
