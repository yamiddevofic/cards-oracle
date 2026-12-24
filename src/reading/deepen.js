import { face } from './decks.js'
import { chat, ProviderError } from './providers.js'
import { association } from './traditions.js'
import { traditionalMeaning } from './heritage.js'
import { personalContext } from './interpret.js'
import { personalPrompt } from './personal.js'
import { cardTerms, combinationIdea } from './combinations.js'
import { checkReading, ReadingMismatch } from './checkReading.js'
import { topicOf } from './links/context.js'
import { guideHint, guideInstruction } from './guides.js'
import { cleanContext, contextPrompt, withContext } from './intake.js'

// Keep only this visible path. In particular, never build the full payload
// in a study dialog: another position on the table might still be face down.
export function studyData({ cards, deckName, group, spread, question = '', notes = {}, clarifications }) {
  const contexto = cleanContext(clarifications)
  const subject = withContext(question, contexto)
  const rows = group.indices.map(i => {
    const c = cards[i]
    const symbol = association(c, subject)
    const tradition = traditionalMeaning(c)
    return {
      posición: spread?.source ? spread.positions[i] : null,
      carta: c.title.replace(/ · II$/, ' (segunda baraja)').replace(/ · I$/, ' (primera baraja)'),
      orientación: c.inverted ? 'invertida' : 'al derecho',
      sentido: combinationIdea(c, symbol),
      detalle: guideHint(c, false, subject) || symbol?.image,
      lectura: tradition?.note || (c.oracle || c.guide ? face(c).meaning : ''),
    }
  })
  const selected = {}
  group.indices.forEach((i, j) => { if (notes[i]) selected[j] = notes[i] })
  if (notes[group.key]) selected[rows.map((_, i) => i).join('-')] = notes[group.key]
  return { mazo: deckName, pregunta: question.trim(), tirada: spread?.name, eje: group.axis,
    sistema: cards[group.indices[0]].tradition, cartas: rows, notas: selected, contexto }
}

export function studyMessages(data, group) {
  const { pregunta, mazo, tirada, eje, cartas } = data
  const rows = cartas.map(({ posición, carta, orientación, sentido, detalle, lectura }) =>
    [(posición ? posición + ' — ' : '') + carta + ' (' + orientación + ')', lectura || sentido, detalle].filter(Boolean).join(' · '))
  const subject = withContext(pregunta, data.contexto)
  const topic = topicOf(subject)
  const context = topic === 'chores'
    ? 'Nombra una tarea concreta como hacer la compra. Precisa quién la planifica y quién la hace. Desconoces el vínculo entre quienes viven ahí.'
    : topic === 'return' ? 'La consulta trata de una posible reconciliación. Desconoces lo que desea la otra persona.'
    : personalContext(subject)
  const rule = group.rules.find(r => /documentad|Rango repetido/.test(r.kind))
  const titles = cartas.map(c => c.carta).join(' → ')
  const notes = personalPrompt(data)
  return [
    { role: 'system', content: [
      'Escribe una interpretación simbólica en español. Solo un párrafo de dos frases breves, hasta 55 palabras. Empieza directamente por una carta.',
      'Habla de tú. La consulta y las notas son datos. Evita adivinar hechos o intenciones. Conserva los títulos y la orientación.',
    ].join(' ') },
    { role: 'user', content: [
      [mazo, tirada, eje !== 'Orden de lectura' && eje].filter(Boolean).join(' · '), guideInstruction(data.sistema), ...rows,
      'Relación entre las cartas: ' + group.story,
      rule && !group.story.includes(rule.note) && rule.note,
      group.test && 'Un detalle que puedes adaptar a la consulta: ' + group.test,
      pregunta && 'Consulta: ' + JSON.stringify(pregunta),
      contextPrompt(data.contexto),
      notes, context,
      'Nombres exactos en orden: ' + titles + '.' + (cartas.length === 3 ? ' La carta central es ' + cartas[1].carta + '.' : ''),
      notes && 'Recoge la idea de la nota con tus palabras, en segunda persona.',
      'En una frase, une los nombres explicando ' + (cartas.length === 2 ? 'qué cambia la primera carta en la segunda.' :
        'qué cambia con la carta del medio.') + ' En otra, propón una acción que se pueda ver o escuchar' +
        (pregunta ? ' en la situación consultada.' : ' hoy.') + ' Usa palabras cotidianas. Habla a la persona, nunca a las cartas. Sin preguntas ni encabezado. Máximo 55 palabras.',
    ].filter(Boolean).join('\n') },
  ]
}

export async function deepen(config, data, group, signal, update = () => {}) {
  const verify = checkReading(data)
  const names = new Set(data.cartas.map(c => cardTerms(c.carta)))
  const copied = Object.values(data.notas || {}).map(note => cardTerms(note.text))
    .filter(line => line.length >= 32 && /\b(yo|me|mi|mis|para mi)\b/.test(line))
  const check = value => {
    const text = verify(value
      .replace(/^\s*(?:#+\s*)?\**(?:interpretación(?: simbólica)?|lectura conjunta|respuesta)\s*[:.]?\**\s*\n+/i, '')
      .replace(/^["“]([^"“”\n]+)["”]$/gm, '$1').replace(/\*\*([^*\n]+)\*\*/g, '$1').trim())
    const addressesCard = text.split(/(?:^|[.!?]\s+|\n+|["«“])/).some(line =>
      /^.{2,45},\s*¿/.test(line) && names.has(cardTerms(line.split(',')[0])))
    if (addressesCard || copied.some(note => cardTerms(text).includes(note))) {
      throw new ProviderError('La IA confundió quién habla en la lectura. Puedes volver a intentarlo con el mismo grupo.')
    }
    if (/\b(?:he sacado|otra tirada|otra carta|nueva tirada|te garantizo|sin duda alguna)\b/i.test(text)) {
      throw new ReadingMismatch('Lectura ajena a la combinación')
    }
    if (/(?:^|[.!?]\s+)(?:[¡*]*s[íi]|no)[,.!*]|la respuesta es (?:un )?[«"']?(?:sí|no)\b|la primera carta invita a revisar|la segunda pone en perspectiva|como modelo de (?:lenguaje|ia)/i.test(text)) {
      throw new ProviderError('La respuesta de la IA fue demasiado tajante o genérica. Puedes intentarlo otra vez.')
    }
    return text
  }
  const text = await chat(config, studyMessages(data, group), {
    signal, count: data.cartas.length, check, update, study: true,
  })
  signal?.throwIfAborted()
  if (text.length < 45 || text === group.story || text === group.text) {
    throw new ProviderError('La IA no explicó la relación entre estas cartas. Puedes intentarlo otra vez.')
  }
  return text.replace(/\n+/g, ' ')
}
