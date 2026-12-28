import assert from 'node:assert/strict'
import test from 'node:test'
import { asksForLore, cardsWith, correspondenceHint, correspondencesOf } from '../src/lore/correspondences.js'
import { birthCards } from '../src/lore/birthCards.js'
import { letterOfPlanet, letterOfSign, letterOfWaite, letters } from '../src/lore/letters.js'
import { numbers, places, reduce, tantricChart } from '../src/lore/numbers.js'
import { planetList, planetNamed, planetOf, ruledBy } from '../src/lore/planets.js'
import { drawSky, sky } from '../src/lore/sky.js'
import { decansOf, elements, modes, planets, signOf, signs, solarSign } from '../src/lore/zodiac.js'
import { decks } from '../src/reading/decks.js'
import { restore, snapshot } from '../src/reading/history.js'
import { readerPrompt } from '../src/reading/profile.js'
import { spreads } from '../src/reading/spreads.js'

test('La reducción tántrica conserva el 10 y el 11, y reduce el 22 y el 33', () => {
  assert.equal(reduce('10').value, 10)
  assert.equal(reduce('11').value, 11)
  assert.equal(reduce('29').value, 11)
  assert.equal(reduce('22').value, 4)
  assert.equal(reduce('12').value, 3)
  assert.equal(reduce('31').value, 4)
  const chart = date => tantricChart(date).map(({ value }) => value)
  assert.deepEqual(chart('1990-07-18'), [9, 7, 9, 10, 8])
  assert.equal(chart('2000-01-01')[2], 0)
  assert.equal(tantricChart('18/07/1990'), null)
  for (let day = 0; day < 40000; day += 37) {
    const date = new Date(Date.UTC(1920, 0, 1 + day)).toISOString().slice(0, 10)
    for (const [i, value] of chart(date).entries()) assert.ok(value >= (i === 2 ? 0 : 1) && value <= 11, date)
  }
})

test('Cada número tiene significado y explicación en las cinco posiciones', () => {
  assert.equal(places.length, 5)
  for (let n = 1; n <= 11; n++) {
    assert.ok(numbers[n], 'número ' + n)
    for (const { id } of places) assert.ok(numbers[n].at[id].length > 20, n + ' en ' + id)
  }
})

test('El signo sale de la posición del Sol y avisa cuando cambia ese día', () => {
  for (const [date, name] of [['1990-07-18', 'Cáncer'], ['2000-01-01', 'Capricornio'], ['1985-04-05', 'Aries'], ['1999-08-10', 'Leo'], ['2004-02-29', 'Piscis'], ['1970-11-10', 'Escorpio']]) {
    const { sign, change } = solarSign(date)
    assert.equal(sign.name, name, date)
    assert.equal(change, null, date)
  }
  // The equinox of March 2024 was on the 20th at 03:06 UTC: the 19th in Colombia.
  const { change } = solarSign('2024-03-19')
  assert.deepEqual([change.before.name, change.after.name], ['Piscis', 'Aries'])
  assert.match(change.at, /^2[12]:/)
})

test('Los doce signos están completos y tienen su constelación', () => {
  assert.equal(signs.length, 12)
  signs.forEach((sign, i) => {
    assert.equal(sign.place, i)
    assert.ok(elements[sign.element] && modes[sign.mode], sign.name)
    const { points, paths } = drawSky(sign.id, 200, 120, 14)
    assert.ok(points.length >= 3 && paths.length, sign.name)
    for (const point of points) for (const value of Object.values(point)) if (typeof value === 'number') assert.ok(Number.isFinite(value))
  })
  assert.equal(Object.keys(sky).length, 12)
})

test('Los diez planetas explican qué significan y toda carta que tiene uno lleva a su página', () => {
  assert.deepEqual(planetList.map(({ name }) => name), Object.keys(planets))
  for (const planet of planetList) {
    for (const key of ['essence', 'light', 'shadow', 'card', 'orbit', 'about', 'glyph']) assert.ok(planet[key]?.length, planet.name + ' ' + key)
    assert.equal(planet.words.length, 3)
    assert.equal(planetOf(planet.id), planet)
    assert.equal(signOf(planet.id), null)
    assert.ok(ruledBy(planet).length)
  }
  // Exaltations of the old tradition, for the seven visible ones.
  assert.deepEqual(planetList.filter(({ exalted }) => exalted).map(({ exalted }) => exalted.name), ['Aries', 'Tauro', 'Virgo', 'Piscis', 'Capricornio', 'Cáncer', 'Libra'])
  for (const cards of Object.values(decks)) for (const card of cards) for (const name of correspondencesOf(card)?.planets || []) assert.ok(planetNamed(name), card.title + ' ' + name)
})

test('Los decanos cubren las cartas del dos al diez una sola vez', () => {
  const cards = signs.flatMap(sign => decansOf(sign).map(({ card, planet }) => { assert.ok(planets[planet]); return card }))
  assert.equal(new Set(cards).size, 36)
  assert.deepEqual(decansOf(signs[0]).map(({ card, planet }) => card + ', ' + planet), ['Dos de Bastos, Marte', 'Tres de Bastos, Sol', 'Cuatro de Bastos, Venus'])
})

test('Las veintidós letras se reparten en tres, siete y doce', () => {
  assert.equal(letters.length, 22)
  const count = {}
  for (const { group } of letters) count[group] = (count[group] || 0) + 1
  assert.deepEqual(Object.values(count).sort((a, b) => a - b), [3, 7, 12])
  for (const sign of signs) assert.ok(letterOfSign(sign.id), sign.name)
  for (const planet of ['Sol', 'Luna', 'Mercurio', 'Venus', 'Marte', 'Júpiter', 'Saturno']) assert.ok(letterOfPlanet(planet), planet)
  // The Golden Dawn starts to count in El Loco, and exchanges VIII and XI.
  assert.equal(letterOfWaite(8).sign, 'leo')
  assert.equal(letterOfWaite(11).sign, 'libra')
})

test('Las asociaciones son las de cada mazo y no se inventan donde no hay', () => {
  for (const [key, cards] of Object.entries(decks)) {
    const found = cards.map(correspondencesOf)
    if (['oraculo', 'baraja-espanola', 'angel', 'marsella'].includes(key)) assert.ok(found.every(one => one === null), key)
    else assert.ok(found.every(one => one && (one.signs.length || one.planets.length || one.element || one.letter)), key)
    for (const one of found.filter(Boolean)) {
      assert.ok(one.signs.every(Boolean), key)
      for (const planet of one.planets) assert.ok(planets[planet], key + ' ' + planet)
    }
  }
  const strength = decks['rider-waite'].find(card => /Fuerza/.test(card.title))
  assert.match(correspondenceHint(strength), /Leo/)
  assert.ok(cardsWith(decks['rider-waite'], one => one.signs.some(sign => sign.id === 'leo')).length >= 4)
  assert.ok(asksForLore('¿Qué signo tiene esta carta?') && !asksForLore('¿Cómo mejoro en mi trabajo?'))
})

test('La IA recibe signo, números y carta natal, pero no la fecha exacta', () => {
  const prompt = readerPrompt({ nacimiento: '1990-07-18' })
  assert.match(prompt, /Cáncer/)
  assert.match(prompt, /camino/i)
  assert.match(prompt, /Fuerza/)
  assert.doesNotMatch(prompt, /1990|18 de julio|07-18/)
  assert.equal(Object.keys(birthCards).length, 22)
})

test('Una lectura presencial conserva su fecha, su persona y lo que se respondió', () => {
  const spread = spreads.find(one => one.positions.length === 3)
  const created = Date.UTC(2025, 4, 3, 15, 30)
  const picked = decks['rider-waite'].slice(0, 3).map((card, i) => ({ ...card, inverted: i === 1 }))
  const record = snapshot({ deck: 'rider-waite', question: '¿Qué sigue?', spread, picked, person: 'Prueba', consultantId: 'uno', real: true, created,
    result: { text: 'Se habló de calma.', by: 'Registrada por usted' }, turns: [] })
  const back = restore(JSON.parse(JSON.stringify(record)))
  assert.equal(back.created, created)
  assert.equal(back.real, true)
  assert.equal(back.person, 'Prueba')
  assert.equal(back.result.text, 'Se habló de calma.')
  assert.deepEqual(back.picked.map(card => !!card.inverted), [false, true, false])
  // Edited later, it still happened that day.
  assert.equal(snapshot({ ...record, spread, picked, real: undefined }, record).real, true)
})
