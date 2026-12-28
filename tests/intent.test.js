import test from 'node:test'
import assert from 'node:assert/strict'
import { cardAnswer } from '../src/reading/answer.js'
import { followUpMessages } from '../src/reading/conversation.js'
import { decks } from '../src/reading/decks.js'
import { asksAhead, asksWhy, described, wantsAdvice } from '../src/reading/intent.js'
import { localReading, payload, readingMessages } from '../src/reading/interpret.js'
import { replyData, replyMessages } from '../src/reading/reply.js'
import { freeSpread, spreads } from '../src/reading/spreads.js'

const friends = '¿Por qué no he encontrado amigos?'
const imperative = /(?:^|[.:] )(?:Pruebe|Elija|Busque|Dígale|Haga|Reserve|Pida|Averigüe|Anote|Dedique|Empiece|Puede empezar)\b/

test('Se distingue quién pide un consejo de quién solo pregunta', () => {
  for (const question of ['¿Qué puedo hacer para tener amigos?', 'Deme un consejo', '¿Cómo aplico esto?', '¿Qué me recomienda?', '¿Debería cambiar de trabajo?', 'no sé qué decirle']) assert.ok(wantsAdvice(question), question)
  for (const question of [friends, '¿Qué quiere decir eso?', 'Carta del día', '¿Volverá mi ex?', 'No quiero consejos, solo la respuesta', '¿Qué significa ese consejo?', '¿Pero eso no contradice mi pregunta? Quiero amigos, no estar solo.']) assert.ok(!wantsAdvice(question), question)
  assert.ok(asksWhy(friends) && !asksWhy('¿Qué viene para mí?') && asksAhead('¿Conseguiré amigos?'))
  assert.equal(described('La carta habla de confianza. Pruebe a llamar hoy. ¿A quién extraña?'), 'La carta habla de confianza.')
})

test('Sin pedir consejo, ninguna carta de ningún mazo manda hacer algo', () => {
  for (const list of Object.values(decks)) for (const card of list) for (const side of card.reversed ? [card, { ...card, inverted: true }] : [card]) {
    const text = cardAnswer({ card: side, index: 0, spread: freeSpread(1), question: friends })
    assert.doesNotMatch(text, imperative, card.title + ': ' + text)
    assert.doesNotMatch(text, /Quiero comprobar que entendí/)
  }
})

test('Las instrucciones de la IA solo hablan de consejos si se pidieron o si la tirada los trae', () => {
  const cards = decks['rider-waite'].slice(2, 5)
  const plain = spreads[0], counsel = spreads.find(spread => spread.advice)
  const prompts = (question, spread) => {
    const data = payload(question, 'Rider-Waite', spread, cards)
    return [readingMessages(data)[0].content, replyMessages(replyData({ cards, index: 0, deckName: 'Rider-Waite', spread, question }))[0].content, followUpMessages(data, 'Resumen', [], { question })[0].content]
  }
  for (const text of prompts(friends, plain)) assert.match(text, /no pidió consejos/)
  for (const text of prompts('¿Qué puedo hacer para tener amigos?', plain)) assert.match(text, /pide un consejo/)
  assert.match(prompts(friends, counsel)[0], /pide un consejo/)
  assert.match(prompts(friends, plain)[0], /empiece por la causa/)
  for (const text of prompts(friends, plain)) assert.match(text, /No la contradiga/)
})

test('El mensaje sin IA nombra la carta que da la respuesta', () => {
  const text = localReading(friends, spreads[0], decks['rider-waite'].slice(2, 5))
  assert.match(text.split('\n\n')[0], /Lo muestran? .+ en «.+»\.$/)
})
