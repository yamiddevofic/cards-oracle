import test from 'node:test'
import assert from 'node:assert/strict'
import { decks } from '../src/reading/decks.js'
import { plainCards } from '../src/reading/plainCards.js'
import { described } from '../src/reading/intent.js'
import { payload, readingMessages } from '../src/reading/interpret.js'
import { spreads } from '../src/reading/spreads.js'

test('Cada carta de Rider-Waite se explica en palabras sencillas y sin dar consejos', () => {
  assert.equal(plainCards.length, decks['rider-waite'].length)
  const all = plainCards.flat()
  assert.equal(new Set(all).size, decks['rider-waite'].length * 2)
  for (const text of all) {
    assert.ok(text.split(/\s+/).length <= 22, text)
    assert.equal(described(text), text)
    assert.doesNotMatch(text, /\b(?:energ[ií]a c[oó]smica|arquetip|vibraci|dualidad|introspecci|manifesta|sostenible|perspectiva)/i)
  }
})

test('La IA recibe la respuesta sencilla de la mesa y contesta desde ella', () => {
  const cards = [2, 7, 21].map(i => decks['rider-waite'][i])
  const said = question => readingMessages(payload(question, 'Rider-Waite', spreads[0], cards))[1].content
  assert.match(said('¿Por qué no tengo amigos?'), /Respuesta de la mesa: .*Puede ser firme sin pelear.*empieza con «Porque»/s)
  assert.doesNotMatch(said('¿Cómo me irá en el trabajo?'), /empieza con «Porque»/)
})
