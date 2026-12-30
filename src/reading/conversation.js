import { chat } from './providers.js'
import { checkReading, ReadingMismatch } from './checkReading.js'
import { meaningExcerpt, personalContext } from './interpret.js'
import { historyWindow } from './memory.js'
import { highlights, relationshipPrompt, searchContext } from './readingContext.js'
import { personalPrompt } from './personal.js'
import { association, symbolHint } from './traditions.js'
import { guideHint, guideInstruction } from './guides.js'
import { contextPrompt, withContext } from './intake.js'
import { addressRule, agree, readerPrompt } from './profile.js'
import { asksForLore, correspondenceHint } from '../lore/correspondences.js'
import { adviceRule, loyalRule, plainRule, wantsAdvice } from './intent.js'
import { isOracleReading, oracleJessRule, oracleTreatiseSummary } from './oracleTreatise.js'
import { oracleLinksPrompt } from './oracleLinks.js'

const instructions = [
  'Usted es Jess, la tarotista, y conversa con alguien sobre su tirada. Conteste la última duda en español de Colombia, siempre de usted, en dos a cuatro frases. La primera frase responde justo lo que se pregunta. Use el hilo sin repetir la lectura.',
  plainRule, loyalRule,
  'La tirada está cerrada. Nunca extraiga ni proponga cartas nuevas. Respete mazo, título, posición y orientación, y básese exclusivamente en la descripción propia de las cartas de este mazo sin mezclar significados de otros mazos o barajas. Las claves ya incluyen la inversión y nunca son títulos.',
  'Apóyese en lo que significa la carta en su posición y, si hace falta, en su vecina. Mencione un símbolo solo si aclara la respuesta. Las frases entre comillas de la lectura son ejemplos, nadie se las ha dicho a la persona.',
  'Si la persona señala una contradicción o un error, reconózcalo y corrija la respuesta. No prediga ni atribuya intenciones.',
].join(' ')

// Before the message there is only what has been turned over so far.
const opening = 'Estas son las cartas que ha revelado hasta ahora. ¿Qué quiere aclarar?'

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
  const quote = turn.quote ? 'Fragmento que seleccioné: «' + turn.quote + '»\n' : ''
  return focus + quote + turn.question.trim()
}

export function followUpMessages(reading, summary, turns, next, matches = [], hits = [], profile, astrology = []) {
  const { pregunta, mazo, tirada, cartas, simbolos = [], patrones, palos } = reading
  const options = { question: next.question, focus: next.focus, hits }
  const chosen = highlights(reading, options)
  const positions = new Set(chosen.slice(0, 2).flatMap(g => g.indices))
  if (Number.isInteger(next.focus)) positions.add(next.focus)
  const context = [
    'Consulta original: ' + JSON.stringify(pregunta),
    'Mazo: ' + mazo + '\nTirada: ' + tirada,
    reading.figuraConsultante && 'Figura que representa a quien consulta: ' + reading.figuraConsultante + '. Es un marcador aparte, no una carta adicional.',
    reading.metodo && 'Método de lectura: ' + reading.metodo,
    guideInstruction(reading.sistema),
    reading.asociaciones && 'Asociaciones de cada carta en la tradición de su mazo: ' + reading.asociaciones,
    ...cartas.map((c, i) => c.posición + ' — ' + c.carta + ' (' + c.orientación + ') — ' + c.claves +
      (c.significado ? ' | ' + c.significado : '') + (simbolos[i] ? ' · ' + simbolos[i] : '') +
      (reading.tradicion?.[i] && (reading.metodo ? i < 7 || positions.has(i) || next.focus === i
        : cartas.length <= 6 || (cartas.length <= 11 ? positions.has(i) : c.significado || next.focus === i))
        ? ' · Tradición: ' + reading.tradicion[i] : '')),
    palos && 'Asociaciones de la tirada: ' + palos,
    patrones && 'Hilo entre las cartas: ' + patrones,
    oracleLinksPrompt(reading.crucesTratado),
    !reading.metodo && relationshipPrompt(reading, options),
    personalPrompt(reading, chosen, next.focus),
    contextPrompt(reading.contexto),
    readerPrompt(profile, next.question || withContext(pregunta, reading.contexto)),
    astrology.length && 'Referencias astrológicas pertinentes: ' + astrology.join(' '),
    reading.balanza && 'Recuento de la tirada: ' + reading.balanza,
  ].filter(Boolean).join('\n')
  const history = turns.map(turn => ({ question: questionText(reading, turn), answer: turn.answer }))
  const advice = wantsAdvice(next.question)
  const wantsWords = /\b(?:como (?:se |le |les |lo |se lo |puedo )?(?:digo|pido|hablo|decir|pedir|explico)|que (?:le |les |puedo |le puedo )?(?:digo|decir)|que palabras)\b/.test(fold(next.question))
  const guidance = (wantsWords
    ? ' La persona pide ayuda para expresar algo. Incluya una frase literal entre comillas, en primera persona, que pueda decirle al interlocutor que menciona.'
    : '') + (next.quote ? ' La persona seleccionó un fragmento. Responda sobre ese fragmento, con otras palabras y sin repetirlo.' : '')
  return [
    { role: 'system', content: [instructions + guidance,
      isOracleReading(reading) && oracleJessRule,
      reading.crucesTratado?.length && 'Si la duda toca cartas con una conexión completa del tratado detectada arriba, mencione e integre esa conexión de forma natural y simbólica.',
      reading.metodo && 'En el oráculo de dos barajas, lea las líneas horizontales de derecha a izquierda y, cuando haya más de una fila descubierta, analice también al mismo tiempo las columnas verticales (paralelas desde la derecha, líneas 1 a la última revelada). Enlace sus claves como símbolos, responda de forma natural y no diga que no forman una frase ni que están dispersas. No invente cartas de filas ocultas ni presente los matices históricos como hechos o pronósticos.',
      adviceRule(advice || wantsWords), addressRule(profile), personalContext(next.question, advice) ||
      personalContext(withContext(pregunta, reading.contexto), advice)].filter(Boolean).join(' ') },
    { role: 'user', content: context },
    { role: 'assistant', content: summary || opening },
    ...historyWindow(history, matches).flatMap(i => [
      { role: 'user', content: history[i].question },
      { role: 'assistant', content: history[i].answer },
    ]),
    { role: 'user', content: questionText(reading, next) },
  ]
}

export async function clarify(config, result, turns, next, signal, update, { cards = [], cache = new Map(), report, profile } = {}) {
  const { reading, text } = result
  const history = turns.map(turn => ({ question: questionText(reading, turn), answer: turn.answer }))
  const older = historyWindow(history).length < history.length ? history.slice(0, -2) : []
  const { matches, hits, details, astrology } = await searchContext(config.embeddingModel, reading, questionText(reading, next), {
    older: older.map(turn => turn.question + '\n' + turn.answer),
    cache, signal, report, focus: next.focus, profile,
  })
  if (Number.isInteger(next.focus)) details.push(next.focus)
  signal?.throwIfAborted()
  const context = withContext(reading.pregunta, reading.contexto) + ' ' + next.question
  const simbolos = reading.cartas.map((c, i) => {
    if (!cards[i] || (cards.length > 11 && !details.includes(i))) return reading.simbolos?.[i]
    if (cards[i].oracle) return ''
    const expanded = details.includes(i) || (cards.length <= 3 && !Number.isInteger(next.focus))
    return guideHint(cards[i], expanded, next.question) || symbolHint(association(cards[i], context), cards.length <= 3 || details.includes(i))
  })
  const cartas = reading.cartas.map((c, i) => {
    if (!details.includes(i) || !cards[i] || (cards[i].suit && !cards[i].tradition && !cards[i].oracle)) return c
    // In a short reading the oriented tradition and image already cover this
    // card. An older predictive gloss can obscure the user's actual question.
    if (cards.length <= 11 && cards[i].tradition === 'waite' && reading.tradicion?.[i] && simbolos[i]) return c
    const extra = cards[i].oracle ? oracleTreatiseSummary(cards[i], 360) : meaningExcerpt(cards[i], context)
    return extra ? { ...c, significado: extra } : c
  })
  // Signs and letters are many words. They travel when they are asked for, or
  // when the talk is about a single card.
  const lore = cards.flatMap((card, i) => {
    const hint = (i === next.focus || asksForLore(next.question)) && correspondenceHint(card)
    return hint ? [card.title + ': ' + hint] : []
  }).slice(0, 12).join('. ')
  const messages = followUpMessages({ ...reading, cartas, simbolos, ...(lore && { asociaciones: lore }) }, text, turns, next, matches, hits, profile, astrology)
  const verify = checkAnswer(reading)
  return chat(config, messages, { signal, update, count: cartas.length, check: text => verify(agree(text, profile)) })
}
