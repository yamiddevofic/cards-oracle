import { letterOfKier, letterOfWaite } from './letters.js'
import { decanOfCard, elements, planets, signNamed, signOf } from './zodiac.js'

const suits = { bastos: 'fuego', copas: 'agua', espadas: 'aire', oros: 'tierra' }
const courts = /^(?:Sota|Paje|Caballero|Caballo|Reina|Rey) /

// What each deck associates with a card: signs, planets, element and letter.
// Every tradition has its own table, so one is never applied to another. The
// Spanish decks and the angels have none, and nothing is invented for them.
export function correspondencesOf(card) {
  if (!card) return null
  const { tradition, guide, number, title, suit } = card
  if (tradition === 'waite') {
    if (!suit) {
      const letter = letterOfWaite(number)
      return letter && { source: 'Golden Dawn', signs: letter.sign ? [signOf(letter.sign)] : [], planets: letter.planet ? [letter.planet] : [],
        element: letter.element || '', letter }
    }
    const decan = decanOfCard(title)
    const element = elements[suits[suit]]?.name || ''
    if (decan) return { source: 'Golden Dawn', signs: [decan.sign], planets: [decan.planet], degrees: decan.degrees, element, letter: null }
    return { source: 'Golden Dawn', signs: [], planets: [], element, court: courts.test(title), letter: null }
  }
  if (tradition === 'kier') {
    const major = /^(.+) en (.+) · /.exec(guide.imprint)
    if (major) return { source: 'Egipcio de Kier', signs: [signNamed(major[2])].filter(Boolean), planets: [major[1]], element: '', letter: letterOfKier(number) }
    const planet = guide.imprint.split(' · ')[0]
    return { source: 'Egipcio de Kier', signs: [], planets: planets[planet] ? [planet] : [], element: '', letter: null }
  }
  if (tradition === 'symbolon') return { source: 'Symbolon', signs: guide.actors.map(actor => signNamed(actor.sign)).filter(Boolean),
    planets: guide.actors.map(actor => actor.planet), element: '', letter: null }
  return null
}

// The same, in one line, for Jess.
export function correspondenceHint(card) {
  const found = correspondencesOf(card)
  if (!found) return ''
  const { signs, planets: ruling, element, letter, degrees } = found
  return [
    signs.length && (signs.length > 1 ? 'signos ' : 'signo ') + signs.map(sign => sign.name).join(' y ') + (degrees ? ' (' + degrees + ')' : '')
      + ' — ' + signs.map(sign => sign.words.join(', ').toLowerCase()).join(' / '),
    ruling.length && (new Set(ruling).size > 1 ? 'planetas ' : 'planeta ') + [...new Set(ruling)].join(' y '),
    element && 'elemento ' + element.toLowerCase(),
    letter && 'letra hebrea ' + letter.name + ' (' + letter.sense.toLowerCase() + ')',
  ].filter(Boolean).join('; ')
}

// Whether a question is about these associations.
export const asksForLore = text => /\b(?:signos?|zodiac|astro(?:l|s)|planetas?|elementos?|letras?|hebre|k?h?abal|cabal|numerolog|aries|tauro|geminis|cancer|leo|virgo|libra|escorpio|sagitario|capricornio|acuario|piscis)/
  .test(text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())

// Every card of a tradition that carries a sign or a letter, to go back from
// the sign to the cards.
export function cardsWith(cards, test) {
  return cards.filter(card => { const found = correspondencesOf(card); return found && test(found) })
}
