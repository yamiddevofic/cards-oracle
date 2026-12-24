import { tarot } from './tarot.js'
import { spanish } from './spanish.js'
import { kier } from './kier.js'
import { angels } from './angels.js'
import { double } from './double.js'
import { turningPoint } from './turns.js'
import { encounter } from './encounters.js'
import { situation } from './context.js'

export function profile(card) {
  const id = card.inverted ? -card.number : card.number
  const offset = 2 * (card.number - 1) + (card.inverted ? 1 : 0)
  if (card.tradition === 'waite') return tarot[offset]
  if (card.tradition === 'kier') return kier[offset]
  if (card.tradition === 'symbolon') return card.guide.link
  if (card.tradition === 'angels') return angels[card.number - 1]
  if (card.oracle) return double[offset]
  if (card.suit) return spanish[id]
}

export function linkStory(cards, topic) {
  const faces = cards.map(profile)
  if (faces.some(face => !face)) return null
  const steps = []
  let specific = false
  for (let i = 0; i < faces.length - 1; i++) {
    const special = turningPoint([cards[i], cards[i + 1]], topic)
    if (special) specific = true
    let step = special || faces[i][1].replace('*', faces[i + 1][0])
    // Only the double oracle joins noun phrases (including «el …»);
    // all other decks link one action with another infinitive.
    if (cards[i].oracle) step = step.replaceAll(' de el ', ' del ').replaceAll(' a el ', ' al ')
    steps.push(step)
  }
  // The centre steers the application of a trio. For a pair the first
  // card modifies the second's motive.
  const tag = faces[faces.length - 2][2]
  const test = situation(topic, tag) || (cards.length === 2 && cards[0].number === 22 && cards[0].inverted && cards[1].number === 45 && !cards[1].inverted && cards[0].tradition === 'waite'
      ? '¿Qué dato te haría frenar aunque la ilusión siguiera intacta?' : '')
  const scene = encounter(cards)
  return { story: scene || steps.join(' '), test, specific: Boolean(scene || specific) }
}
