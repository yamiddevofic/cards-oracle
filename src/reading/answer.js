import { face } from './decks.js'
import { association } from './traditions.js'
import { traditionalMeaning } from './heritage.js'
import { combinationIdea } from './combinations.js'
import { profile } from './links/profiles.js'
import { situation, topicOf } from './links/context.js'
import { plainCards } from './plainCards.js'
import { asksAhead, asksWhy, described, wantsAdvice } from './intent.js'
import { schoolStudy } from './escuelaMarsella.js'
import { marsellaResponse } from './marsella.js'
import { oracleTreatiseSummary } from './oracleTreatise.js'

// The answer of one card to the question, from the place where it fell. It
// says it in the first sentence and then why. What to do comes only when it
// was asked for, or when the place itself is the advice of the spread. The
// picture and the sources are for whoever opens the detail.
const thing = /^(?:«|(?:el|la|los|las|lo|una?|unos|unas|sus?)(?![\p{L}]))/iu
const views = { now: 0, way: 1, end: 2 }

// «lleva a» and «el rumbo» make «lleva al rumbo», and «es» with «las» is «son».
const join = (lead, idea) => / (?:a|de)$/.test(lead) && idea.startsWith('el ') ? lead + 'l ' + idea.slice(3)
  : / es$/.test(lead) && /^(?:las|los|unas|unos|sus) /.test(idea) ? lead.slice(0, -2) + 'son ' + idea : lead + ' ' + idea

function idea(card, kind, question, lead = '') {
  // What a card describes and what it proposes are not the same when it comes
  // out reversed: the weight of a setback, or putting together what is left.
  if (card.tradition === 'marsella' && kind !== 'way') {
    const mode = /a favor|apoyo|recursos?/i.test(lead) ? 'resource'
      : /dificult|dif[ií]cil|complic|obst[aá]cul|frena|tensi[oó]n|l[ií]mite|pide cuidado/i.test(lead) ? 'challenge'
        : asksWhy(question) ? 'cause' : card.inverted ? 'shadow' : 'direct'
    const reading = marsellaResponse(card, mode)
    if (reading) return reading
  }
  const theme = combinationIdea(card, association(card, question))
  if (kind === 'now') return thing.test(theme) ? theme : 'la necesidad de ' + theme
  const proposed = profile(card)?.[0] || theme
  return kind === 'way' && thing.test(proposed) ? 'tener en cuenta ' + proposed : proposed
}

function step(card, kind, question) {
  const { guide } = card
  if (guide) return guide.planes ? face(card).meaning : guide.views[views[kind]]
  if (card.oracle || card.tradition === 'angels') return ''
  return association(card, question)?.step || traditionalMeaning(card)?.action || ''
}

const houses = {
  choice: 0, money: 1, talk: 2, family: 3, chores: 3, project: 4, team: 5, day: 5,
  love: 6, return: 6, others: 6, trip: 8, study: 8, work: 9, job: 9, enterprise: 9, friends: 10,
}

// The places that answer the question of the whole spread.
export function keyPlaces(spread, question = '') {
  if (spread.name === 'Las doce casas') return [houses[topicOf(question)] ?? 0]
  if (spread.why && asksWhy(question) && !wantsAdvice(question)) return spread.why
  return spread.key || [spread.positions.length - 1]
}

// How the answer of a place begins. Some places propose something to whoever
// asks for it, and describe the matter to the rest.
function leadOf(spread, index, question) {
  const [kind, lead, plain] = spread.leads?.[index] || ['way', 'Le ayudaría', 'Lo que más pesa en esto es']
  if (!plain || wantsAdvice(question)) return [kind, lead]
  if (spread.positions.length > 1) return ['now', plain]
  if (asksWhy(question)) return ['now', 'Lo que hay detrás de esto es']
  if (asksAhead(question)) return ['end', 'Por ahora, el camino lleva a']
  return ['now', topicOf(question) === 'day' ? 'Lo que marca su día es' : plain]
}

const advises = (spread, index, question) => wantsAdvice(question) || !!spread.advice?.includes(index)

function vote(spread, card, index, reverse) {
  if (!spread.balance || !(reverse || card.inverted) || !card.reversed) return ''
  const middle = index === (spread.positions.length - 1) / 2
  return (middle ? 'Pesa doble' : 'Suma') + ' hacia el ' + (card.inverted ? 'no' : 'sí') + '.'
}

export function placeAnswer(card, index, spread, question = '') {
  const [kind, lead] = leadOf(spread, index, question)
  return join(lead, idea(card, kind, question, lead)) + '.'
}

// Why the card says it, in one or two sentences that only describe.
export function because(card, kind) {
  const { guide } = card
  if (guide && !guide.planes) return described(guide.views[kind === 'end' ? 2 : 0])
  if (card.oracle) return oracleTreatiseSummary(card)
  if (guide) return described(face(card).meaning)
  if (card.tradition === 'waite') return plainCards[card.number - 1][card.inverted ? 1 : 0]
  if (card.tradition === 'marsella') {
    const note = traditionalMeaning(card)?.note
    return note || schoolStudy(card).observation
  }
  return described(traditionalMeaning(card)?.note)
}

// What comes after the answer: something to try, or the reason for it.
export function follow(card, index, spread, question = '') {
  const [kind, lead] = leadOf(spread, index, question)
  // What helps is told by the good side of the card.
  if (!advises(spread, index, question)) {
    if (card.tradition === 'marsella' && asksWhy(question)) {
      const cause = marsellaResponse(card, 'cause')
      if (cause) return 'La carta señala como posible causa ' + cause + '.'
    }
    return because(card, lead.includes('a favor') ? 'end' : kind)
  }
  // One thing to try and no more. Where the answer is given it is about the
  // matter of the question; in the other places it is the one of the card.
  const doing = step(card, kind, question)
  const topic = topicOf(question)
  const test = wantsAdvice(question) && situation(topic, profile(card)?.[2])
  return (test && (!doing || (topic !== 'day' && keyPlaces(spread, question).includes(index))) ? test : doing) || ''
}

// «¿Qué me ayudaría…?» is not asking where things are going. The place that
// looks ahead answers it with what it proposes.
export function mainAnswer(cards, spread, question = '') {
  const places = keyPlaces(spread, question).filter(i => cards[i])
  const [only] = places
  if (places.length === 1 && spread.leads?.[only][0] === 'end' && wantsAdvice(question) && !asksAhead(question)) return join('Le ayudaría', idea(cards[only], 'way', question)) + '.'
  return places.map(i => placeAnswer(cards[i], i, spread, question)).join(' ')
}

export function cardAnswer({ card, index, spread, question = '', reverse }) {
  return [vote(spread, card, index, reverse), placeAnswer(card, index, spread, question), follow(card, index, spread, question)].filter(Boolean).join(' ')
}
