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
