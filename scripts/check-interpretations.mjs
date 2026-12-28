// Slow, deterministic audit of the text actually produced by the offline
// engine. This checks assembly, not literary quality or historical provenance.
import { strict as assert } from 'node:assert'
import { decks } from '../src/reading/decks.js'
import { describe } from '../src/reading/combinations.js'
import { association } from '../src/reading/traditions.js'
import { combinedText } from '../src/reading/readingContext.js'

const bad = /\*|undefined|\bnull\b|\[object |→|\?\.| {2}|\.\.|la primera carta invita|la segunda pone en perspectiva| (?:de|a) el /i
function check(cards, symbols) {
  const result = describe(cards, symbols, '', undefined)
  const text = combinedText(result)
  if (text.length < 32 || !/[.?!»]$/.test(text) || bad.test(text) || result.rules.some(r => !r.note || !r.source || !r.href)) {
    throw Error(JSON.stringify({ cards: cards.map(c => c.title + (c.inverted ? ' ↓' : '')), text, rules: result.rules }))
  }
}

// Name some decks to check only those, so that several can run at once.
const chosen = process.argv.slice(2)
let pairs = 0, triples = 0
for (const [id, originals] of Object.entries(decks)) {
  if (chosen.length && !chosen.includes(id)) continue
  const faces = originals.flatMap(c => c.reversed ? [c, { ...c, inverted: true }] : [c])
    .map(card => ({ card, symbol: association(card, '') }))
  let duos = 0, trios = 0
  for (const a of faces) for (const b of faces) {
    if (a.card.number === b.card.number) continue
    check([a.card, b.card], [a.symbol, b.symbol])
    duos++
    for (const c of faces) {
      if (c.card.number === a.card.number || c.card.number === b.card.number) continue
      check([a.card, b.card, c.card], [a.symbol, b.symbol, c.symbol])
      trios++
    }
  }
  const weights = originals.map(c => c.reversed ? 2 : 1)
  const total = faces.length
  const squares = weights.reduce((sum, x) => sum + x*x, 0)
  const cubes = weights.reduce((sum, x) => sum + x*x*x, 0)
  assert.equal(duos, total*total - squares)
  assert.equal(trios, total**3 - 3*total*squares + 2*cubes)
  pairs += duos
  triples += trios
  console.log(id, duos, trios)
}
console.log('Total', { pairs, triples })
