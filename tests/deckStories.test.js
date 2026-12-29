import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { DECK_OPTIONS } from '../src/constants/decks.js'
import { deckStories, storyPath, storyPictures } from '../src/lore/deckStories.js'
import { deckLessons } from '../src/lore/deckLessons.js'
import { decks } from '../src/reading/decks.js'
import { sitePages } from '../scripts/pages.mjs'
import { tableFiles } from '../src/offline/files.js'

test('Cada mazo tiene su historia, con fuentes y página propia', () => {
  const pages = sitePages()
  assert.ok(pages.has('/mazos/'))
  for (const { value } of DECK_OPTIONS) {
    const { lead, when, facts, chapters, sources } = deckStories[value]
    assert.ok(lead && when && chapters.length >= 3, value)
    assert.ok(facts.some(([name, text]) => name === 'Cartas' && text.startsWith(String(decks[value].length))), value + ' dice cuántas cartas tiene')
    assert.ok(sources.length >= 2 && sources.every(([name, href]) => name && /^https?:\/\//.test(href)), value)
    assert.match(pages.get(storyPath(value)).content(), /Fuente|href="http/)
  }
})

test('Las imágenes históricas existen, dicen de quién son y funcionan sin conexión', () => {
  const files = tableFiles()
  for (const { src, alt, caption, credit, href, width, height } of storyPictures) {
    assert.ok(existsSync('public' + src), src)
    assert.ok(alt && caption && width && height, src)
    assert.match(credit, /dominio público|CC0|CC BY-SA/i, src)
    assert.match(href, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    assert.ok(files.includes(src), src)
  }
})

test('El oráculo repite todos los naipes menos las dos figuras de quien consulta', () => {
  const times = {}
  for (const { title } of decks.oraculo) times[title.split(' · ')[0]] = (times[title.split(' · ')[0]] || 0) + 1
  assert.deepEqual(Object.keys(times).filter(name => times[name] === 1).sort(), ['Caballo de Copas', 'Sota de Oros'])
})

test('Cada mazo se enseña de lo básico al detalle, y las cuentas cuadran', () => {
  for (const { value } of DECK_OPTIONS) {
    const { points, groups, example, beside } = deckLessons[value], all = decks[value]
    assert.equal(points.length, value === 'oraculo' ? 4 : 3, value)
    assert.equal(groups.reduce((sum, { count }) => sum + count, 0), all.length, value + ': los grupos suman el mazo')
    for (const { name, card } of groups) assert.ok(all[card], name)
    // The sample card of a suit belongs to it.
    for (const { name, card } of groups) if (all[card].suit) assert.equal(all[card].suit === name.toLowerCase() || value === 'oraculo', true, value + ' ' + name)
    assert.ok(example.steps.length >= 3 && example.cards.every(at => all[at]), value)
    const placed = Object.entries(beside).flatMap(([chapter, pictures]) => { assert.ok(deckStories[value].chapters[chapter], value); return pictures })
    assert.deepEqual(placed.sort(), deckStories[value].gallery.map((_, i) => i), value + ': cada imagen acompaña un capítulo')
  }
  assert.match(decks['rider-waite'][38].title, /Tres de Copas/)
  assert.equal(decks['baraja-espanola'][18].title, 'Caballo de Copas')
  for (const at of deckLessons.oraculo.example.cards) assert.match(decks.oraculo[at].title, /^Cuatro de Espadas/)
})
