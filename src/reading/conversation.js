import { chat } from './providers.js'
import { checkReading, ReadingMismatch } from './checkReading.js'
import { meaningExcerpt, personalContext } from './interpret.js'
import { historyWindow } from './memory.js'
import { highlights, relationshipPrompt, searchContext } from './readingContext.js'
import { personalPrompt } from './personal.js'
import { association, symbolHint } from './traditions.js'
import { guideHint, guideInstruction } from './guides.js'
import { contextPrompt, withContext } from './intake.js'

const instructions = [
  'Aclara la última duda en español, de tú, en dos a cuatro frases directas. Usa el hilo sin repetir la lectura.',
  'La tirada está cerrada. Nunca extraigas ni propongas cartas nuevas. Respeta mazo, título, posición y orientación. Las claves ya incluyen la inversión y nunca son títulos.',
  'Explica el papel de la carta en su posición con un detalle del símbolo, palo o número. Si tiene vecinas, explica qué cambian según el orden y el eje.',
  'Aplica esa diferencia a un ejemplo concreto de lo que cuenta la persona. Distingue interpretación y hechos. Aclara límites o errores previos sin predecir ni atribuir intenciones.',
].join(' ')

const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export function asksForNewDraw(text) {
  const request = fold(text).replace(/^(?:(?:por favor|ahora|puedes|podrias|quiero que|me puedes|me podrias|vuelve a) )+/, '')
  // Deal requests stop here, before making even a local embedding request.
  return /^(?:saca(?:r|s)?|saques|extrae(?:r|s)?|extraigas|roba(?:r)?|tira(?:r|s)?|tires)(?:me)? (?:\w+ ){0,4}(?:cartas?|otra|mas)\b/.test(request)
    || /^(?:haz|hacer|hagas|realiza|realizar|realices|repite|repetir)(?:me)? (?:\w+ ){0,3}tirada\b/.test(request)
    || /^(?:(?:quiero|dame|me das|me gustaria) )?(?:otra|una nueva|una|mas) (?:tirada|cartas?)\b/.test(request)
    || /^(?:baraja|barajar|barajes|mezcla las cartas)(?: de nuevo| otra vez| el mazo| las cartas)?$/.test(request)
}

function checkAnswer(reading) {
  const check = checkReading(reading)
  return text => {
    const answer = fold(text).replace(/\b(?:sin|no puedo|no voy a|no hace falta|no necesitamos) (?:sacar|extraer|anadir) (?:una |otra |nueva |mas ){0,3}cartas?\b/g, '')
    if (/\b(?:he sacado|saque|sacare|voy a sacar|he extraido|baraje|he barajado|vuelvo a barajar|hare otra tirada)\b/.test(answer)
      || /\b(?:saca|sacar|sacamos|extraer|extrae|anadimos) (?:una |otra |nueva |mas |dos |tres |\d+ ){0,3}cartas?\b/.test(answer)
      || /\b(?:en esta nueva tirada|la nueva carta es|la carta adicional es)\b/.test(answer)) {
      throw new ReadingMismatch('La respuesta introduce una tirada nueva')
    }
    return check(text)
  }
}

function questionText(reading, turn) {
  const card = reading.cartas[turn.focus]
  const focus = card ? 'Sobre ' + card.carta + ' (' + card.orientación + '), ' + card.posición + '.\n' : ''
  return focus + turn.question.trim()
}

export function followUpMessages(reading, summary, turns, next, matches = [], hits = []) {
  const { pregunta, mazo, tirada, cartas, simbolos = [], patrones, palos } = reading
  const options = { question: next.question, focus: next.focus, hits }
  const chosen = highlights(reading, options)
  const positions = new Set(chosen.slice(0, 2).flatMap(g => g.indices))
  if (Number.isInteger(next.focus)) positions.add(next.focus)
  const context = [
    'Consulta original: ' + JSON.stringify(pregunta),
    'Mazo: ' + mazo + '\nTirada: ' + tirada,
    guideInstruction(reading.sistema),
    ...cartas.map((c, i) => c.posición + ' — ' + c.carta + ' (' + c.orientación + ') — ' + c.claves +
      (c.significado ? ' | ' + c.significado : '') + (simbolos[i] ? ' · ' + simbolos[i] : '') +
      (reading.tradicion?.[i] && (cartas.length <= 6 || (cartas.length <= 11 ? positions.has(i) : c.significado || next.focus === i))
        ? ' · Tradición: ' + reading.tradicion[i] : '')),
    palos && 'Asociaciones de la tirada: ' + palos,
    patrones && 'Hilo entre las cartas: ' + patrones,
    relationshipPrompt(reading, options),
    personalPrompt(reading, chosen, next.focus),
    contextPrompt(reading.contexto),
  ].filter(Boolean).join('\n')
  const history = turns.map(turn => ({ question: questionText(reading, turn), answer: turn.answer }))
  const wantsWords = /\b(?:como (?:se |le |les |lo |se lo |puedo )?(?:digo|pido|hablo|decir|pedir|explico)|que (?:le |les |puedo |le puedo )?(?:digo|decir)|que palabras)\b/.test(fold(next.question))
  const guidance = wantsWords
    ? ' La persona pide ayuda para expresar algo. Incluye una frase literal entre comillas, en primera persona, que pueda decirle al interlocutor que menciona.'
    : ''
  return [
    { role: 'system', content: [instructions + guidance, personalContext(next.question) ||
      personalContext(withContext(pregunta, reading.contexto))].filter(Boolean).join(' ') },
    { role: 'user', content: context },
    { role: 'assistant', content: summary },
    ...historyWindow(history, matches).flatMap(i => [
      { role: 'user', content: history[i].question },
      { role: 'assistant', content: history[i].answer },
    ]),
    { role: 'user', content: questionText(reading, next) },
  ]
}

export async function clarify(config, result, turns, next, signal, update, { cards = [], cache = new Map(), report } = {}) {
  const { reading, text } = result
  const history = turns.map(turn => ({ question: questionText(reading, turn), answer: turn.answer }))
  const older = historyWindow(history).length < history.length ? history.slice(0, -2) : []
  const { matches, hits, details } = await searchContext(config.embeddingModel, reading, questionText(reading, next), {
    older: older.map(turn => turn.question + '\n' + turn.answer),
    cache, signal, report, focus: next.focus,
  })
  if (Number.isInteger(next.focus)) details.push(next.focus)
  signal?.throwIfAborted()
  const context = withContext(reading.pregunta, reading.contexto) + ' ' + next.question
  const simbolos = reading.cartas.map((c, i) => {
    if (!cards[i] || (cards.length > 11 && !details.includes(i))) return reading.simbolos?.[i]
    const expanded = details.includes(i) || (cards.length <= 3 && !Number.isInteger(next.focus))
    return guideHint(cards[i], expanded, next.question) || symbolHint(association(cards[i], context), cards.length <= 3 || details.includes(i))
  })
  const cartas = reading.cartas.map((c, i) => {
    if (!details.includes(i) || !cards[i] || (cards[i].suit && !cards[i].tradition && !cards[i].oracle)) return c
    // In a short reading the oriented tradition and image already cover this
    // card. An older predictive gloss can obscure the user's actual question.
    if (cards.length <= 11 && cards[i].tradition === 'waite' && reading.tradicion?.[i] && simbolos[i]) return c
    const extra = meaningExcerpt(cards[i], context)
    return extra ? { ...c, significado: extra } : c
  })
  const messages = followUpMessages({ ...reading, cartas, simbolos }, text, turns, next, matches, hits)
  return chat(config, messages, { signal, update, count: cartas.length, check: checkAnswer(reading) })
}
