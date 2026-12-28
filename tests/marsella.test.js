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
  assert.match(data.tradicion[0], /mesa/i)
  assert.equal(DECK_OPTIONS.find(d => d.value === 'fenestra').hidden, true)
})

import { schoolStudy, schoolPair } from '../src/reading/escuelaMarsella.js'
import { combinations } from '../src/reading/combinations.js'
import { readingMessages } from '../src/reading/interpret.js'

test('El índice vincula cada arcano y los números con sus estudios', () => {
  const cards = decks.marsella
  assert.match(schoolStudy(cards[0]).links[0][1], /3jkF57w/)
  assert.match(schoolStudy(cards[21]).links[0][1], /2IK6djB/)
  assert.match(schoolStudy(cards[10]).links[0][1], /fb.watch/)
  assert.equal(schoolStudy(cards[29]).theme, 'Perfección en cuatro ámbitos')
  for (const card of cards) assert.ok(schoolStudy(card).links.every(([, url]) => url.startsWith('https://')))
  assert.equal(schoolStudy(decks['rider-waite'][0]), null)
})

test('Las parejas de la escuela se incorporan a la lectura', () => {
  const cards = [decks.marsella[0], decks.marsella[20]]
  assert.equal(schoolPair(cards).theme, 'inicio y realización')
  const spread = freeSpread(2)
  const data = payload('¿Qué observo?', 'Marsella', spread, cards)
  assert.match(data.parejasEscuela[0], /inicio y realización/)
  assert.match(combinations(cards, spread)[0].story, /inicio y realización/)
  assert.ok(readingMessages(data).length)
})
