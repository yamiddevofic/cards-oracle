import test from 'node:test'
import assert from 'node:assert/strict'
import { deckStories } from '../src/lore/deckStories.js'
import { appropriatiMessages, appropriatiTones, localVerse, majorArcana, randomArcanum } from '../src/reading/appropriati.js'

const informal = /(?<![\p{L}])(?:tú|tus?|ti|te|contigo|tuy[oa]s?|eres|estás|tienes|puedes|quieres|necesitas|sientes|debes|sabes)(?![\p{L}])/iu

test('La historia de Marsella incluye Tarocchi Appropriati y Michael Dummett', () => {
  const chapters = deckStories.marsella.chapters.flat().join(' ')
  assert.match(chapters, /Tarocchi Appropriati/)
  assert.match(chapters, /Michael Dummett/)
  assert.ok(deckStories.marsella.sources.some(([label, href]) => /Dummett/.test(label) && /^https:\/\//.test(href)))
})

test('Tarocchi Appropriati genera versos distintos para los 22 arcanos y los tres tonos en usted', () => {
  const cards = majorArcana('marsella')
  assert.equal(cards.length, 22)
  const seen = new Set()
  for (const card of cards) {
    for (const { id: tone } of appropriatiTones) {
      const verse = localVerse(card, { name: 'Doña Clara', trait: 'su risa serena', tone })
      assert.equal(verse.lines.length, 4)
      assert.match(verse.title, /Doña Clara/)
      assert.match(verse.note, /su risa serena/)
      assert.doesNotMatch(verse.text, informal, `${card.title} (${tone})`)
      assert.ok(!seen.has(verse.lines.join('\n')), `verso duplicado en ${card.title} (${tone})`)
      seen.add(verse.lines.join('\n'))
    }
  }
  const other = randomArcanum('marsella', cards[0].number)
  assert.notEqual(other.number, cards[0].number)
})

test('El prompt de Jess para Tarocchi Appropriati conserva el carácter literario y el tono', () => {
  const [card] = majorArcana('marsella')
  const [system, user] = appropriatiMessages(card, { name: 'Don Mateo', trait: 'siempre trae café', tone: 'ironico' })
  assert.match(system.content, /Tarocchi Appropriati/)
  assert.match(system.content, /No haga adivinación/)
  assert.match(system.content, /irónico/)
  assert.match(user.content, /Don Mateo/)
  assert.match(user.content, /siempre trae café/)
})
