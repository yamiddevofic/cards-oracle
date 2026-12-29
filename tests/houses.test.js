import assert from 'node:assert/strict'
import test from 'node:test'
import { astrologyDocuments, houses, rulerInHouse, signInHouse } from '../src/lore/houses.js'
import { cleanProfile, readerPrompt } from '../src/reading/profile.js'
import { searchContext } from '../src/reading/readingContext.js'
import { signNamed } from '../src/lore/zodiac.js'

test('Las casas guardan una sola área base y componen el signo y su regente por posición', () => {
  assert.equal(houses.length, 12)
  assert.deepEqual(houses.map(place => place.number), Array.from({ length: 12 }, (_, i) => i + 1))
  const leo = signNamed('Leo')
  const cusp = signInHouse(leo, 8)
  const ruler = rulerInHouse(leo, 8)
  assert.equal(cusp.kind, 'sign-on-house-cusp')
  assert.match(cusp.text, /Leo en la cúspide de casa 8/)
  assert.match(ruler.text, /Regente tradicional de Leo: Sol en casa 8/)
  assert.match(ruler.text, /qué función o energía se activa/)
})

test('Una pregunta amplia por las doce casas recupera juntas las combinaciones del signo pertinente', async () => {
  const query = '¿Qué indica Leo en cada una de las 12 casas y dónde actúa su regente?'
  const docs = astrologyDocuments(query)
  const combinations = docs.filter(item => item.exhaustive)
  assert.equal(combinations.length, 24)
  assert.equal(new Set(combinations.map(item => item.key)).size, 24)
  assert.equal(new Set(combinations.map(item => item.house)).size, 12)
  const { astrology } = await searchContext(null, { cartas: [], relaciones: [] }, query)
  assert.equal(astrology.length, 24)
  assert.ok(astrology.some(text => text.includes('Leo en la cúspide de casa 10')))
  assert.ok(astrology.some(text => text.includes('Sol en casa 10')))
})

test('Una casa concreta queda fijada por el texto y el perfil no comparte la fecha exacta', () => {
  const docs = astrologyDocuments('¿Cómo se expresa Leo en casa 8?')
  assert.ok(docs.length > 0)
  assert.ok(docs.every(item => item.house === undefined || item.house === 8))
  const profile = cleanProfile({ nacimiento: '2000-01-10', casaSol: '10', casaRegente: 6, signoNatal: 'Leo' })
  assert.deepEqual([profile.casaSol, profile.casaRegente], [10, 6])
  assert.equal(profile.signoNatal, undefined)
  const prompt = readerPrompt({ nacimiento: '2000-01-10', casaSol: 10, casaRegente: 6 })
  assert.match(prompt, /Sol en Capricornio, casa 10/)
  assert.match(prompt, /Saturno, regente tradicional de Capricornio, en casa 6/)
  assert.doesNotMatch(prompt, /2000-01-10/)
  assert.equal(cleanProfile({ casaSol: 0, casaRegente: 13 }).casaSol, undefined)
})
