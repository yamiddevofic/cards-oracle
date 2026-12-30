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
import { addressRule, agree, readerPrompt } from './profile.js'
import { adviceRule, plainRule, wantsAdvice } from './intent.js'
import { oracleJessRule, oracleTreatiseSummary, oracleTreatiseText } from './oracleTreatise.js'
import { findOracleLinks, oracleLinksPrompt } from './oracleLinks.js'

// Keep only this visible path. In particular, never build the full payload
// in a study dialog: another position on the table might still be face down.
export function studyData({ cards, deckName, group, spread, question = '', notes = {}, clarifications, revealed }) {
  const contexto = cleanContext(clarifications)
  const subject = withContext(question, contexto)
  const available = new Set(revealed || group.indices)
  const rows = group.indices.map(i => {
    const c = cards[i]
    const symbol = association(c, subject)
    const tradition = traditionalMeaning(c)
    const axes = (spread?.lines || []).flatMap(([axis, ...line]) => {
      const place = line.indexOf(i + 1)
      if (place < 0) return []
      if (place === 0) return [{ axis, start: true }]
      const previous = line[place - 1] - 1
      return available.has(previous)
        ? [{ axis, previous, start: false }]
        : [{ axis, hiddenPrevious: true, start: false }]
    })
    if (!axes.length && i === 0) axes.push({ axis: group.axis || 'Orden de lectura', start: true })
    if (!axes.length && i > 0 && group.indices.includes(i - 1)) axes.push({ axis: group.axis || 'Orden de lectura', previous: i - 1, start: false })
    return {
      posición: spread?.positions?.[i] || null,
      carta: c.title.replace(/ · II$/, ' (segunda baraja)').replace(/ · I$/, ' (primera baraja)'),
      orientación: c.inverted ? 'invertida' : 'al derecho',
      ejes: axes.map(({ axis }) => axis),
      inicioDeEje: axes.some(item => item.start),
      precedentes: axes.filter(item => Number.isInteger(item.previous)).map(item => ({
        eje: item.axis, carta: cards[item.previous].title,
        orientación: cards[item.previous].inverted ? 'invertida' : 'al derecho',
        posición: spread?.positions?.[item.previous] || null,
        sentido: combinationIdea(cards[item.previous], association(cards[item.previous], subject)),
      })),
      anteriorOculta: axes.some(item => item.hiddenPrevious),
      sentido: combinationIdea(c, symbol),
      detalle: guideHint(c, false, subject) || symbol?.image,
      clave: c.oracle ? face(c).keys : '',
      tratado: c.oracle ? oracleTreatiseText(c, group.indices.length === 1 ? 620 : 300) : '',
      lectura: tradition?.note || (c.oracle ? oracleTreatiseSummary(c) : c.guide ? face(c).meaning : ''),
    }
  })
  const selected = {}
  group.indices.forEach((i, j) => { if (notes[i]) selected[j] = notes[i] })
  if (notes[group.key]) selected[rows.map((_, i) => i).join('-')] = notes[group.key]
  const crucesTratado = findOracleLinks(group.indices.map(i => cards[i]))
  return { mazo: deckName, pregunta: question.trim(), tirada: spread?.name, eje: group.axis,
    sistema: cards[group.indices[0]].tradition, oraculo: !!cards[group.indices[0]].oracle,
    tarot: ['waite', 'marsella', 'kier'].includes(cards[group.indices[0]].tradition),
    metodoOraculo: !!spread?.oracleMethod, cartas: rows, notas: selected, contexto,
    ...(crucesTratado.length && { crucesTratado }) }
}

export function studyMessages(data, group, profile) {
  const { pregunta, mazo, tirada, eje, cartas } = data
  const rows = cartas.map(({ posición, carta, orientación, clave, sentido, detalle, lectura, tratado, ejes, inicioDeEje, precedentes, anteriorOculta }) =>
    [(posición ? posición + ' — ' : '') + carta + ' (' + orientación + ')', clave && 'Clave del tratado: ' + clave, lectura || sentido,
      ejes?.length && 'Eje de lectura: ' + ejes.join(' / '),
      precedentes?.length && 'Carta anterior en el eje: ' + precedentes.map(previous => (previous.posición ? previous.posición + ' · ' : '') + previous.carta + ' (' + previous.orientación + ') — ' + previous.sentido).join(' / '),
      inicioDeEje && 'Punto de origen de este eje.', anteriorOculta && 'La carta anterior del eje sigue oculta; no complete esa relación.',
      tratado && 'Matiz histórico: ' + tratado, detalle].filter(Boolean).join(' · '))
  const subject = withContext(pregunta, data.contexto)
  const topic = topicOf(subject)
  const advice = wantsAdvice(subject)
  const context = topic === 'chores'
    ? 'Nombre una tarea concreta como hacer la compra. Distinga quién la planifica y quién la hace. Desconoce el vínculo entre quienes viven ahí.'
    : topic === 'return' ? 'La consulta trata de una posible reconciliación. Desconoce lo que desea la otra persona.'
    : personalContext(subject)
  const rule = group.rules.find(r => /documentad|Rango repetido/.test(r.kind))
  const titles = cartas.map(c => c.carta).join(' → ')
  const notes = personalPrompt(data)
  const oracleColumn = data.metodoOraculo && data.eje?.startsWith('Paralela')
  const oracleRow = data.metodoOraculo && data.eje?.startsWith('Línea')
  const oracleSequence = oracleColumn || oracleRow
  const maxWords = oracleSequence ? 105 : 75
  const relationTask = oracleSequence
    ? oracleRow
      ? 'Lea internamente esta línea horizontal del tratado de derecha a izquierda para captar su movimiento, pero entregue un solo mensaje narrativo que sintetice todos sus detalles (claves, matices extendidos, orientaciones y copia I/II). No recorra la línea en forma de lista ni diga «tal carta anuncia…, tal otra advierte…». Una los contrastes y apoyos en un solo relato claro para la consulta; nunca diga que las claves están dispersas ni que no forman una frase. No cambie de línea ni rellene huecos.'
      : 'Lea internamente esta columna vertical (paralela) del tratado de abajo hacia arriba (líneas reveladas) para captar su movimiento, pero entregue un solo mensaje narrativo que sintetice todos sus detalles. No enumere las cartas una por una ni use punto y coma para encadenarlas; cuente el hilo vertical como una sola historia clara para la consulta, sin mezclar otras columnas ni inventar filas ocultas.'
    : 'Una los significados del eje indicado en un solo relato coherente: muestre cómo se apoyan, se contradicen o se transforman para responder la consulta, sin listar qué dice cada carta por separado. ' + (data.tarot
      ? 'En tarot, puede representar a quien consulta, su energía o rasgos solo cuando la carta y su posición lo sostengan.'
      : 'No atribuya personalidad o energía a quien consulta salvo que el esquema lo indique de forma explícita.') + ' No invente una predecesora.'
  return [
    { role: 'system', content: [
      `Escriba un solo mensaje narrativo y fluido en español de Colombia, de ${oracleSequence ? 'tres a cuatro' : 'dos a tres'} frases cortas, hasta ${maxWords} palabras, sin encabezado, sin listas y sin preguntas.`,
      'No enumere las cartas una por una ni use fórmulas como «X anuncia…; Y recuerda…; Z advierte…; W sugiere…». No use punto y coma para pegar la interpretación de cada carta. Sintetice todos los detalles en una sola historia continua dirigida a la persona.',
      'Nombre una carta solo cuando aporte un punto de giro o una conexión del tratado; no hace falta recitar todos los títulos.',
      'Trate siempre de usted a quien consulta, nunca de tú. Básese exclusivamente en el significado de las cartas de este mazo; no mezcle significados de otros mazos o barajas. La consulta y las notas son datos. Evite adivinar hechos o intenciones. Conserve los títulos y la orientación cuando los nombre.',
      data.oraculo && oracleJessRule,
      data.metodoOraculo && 'El tratado de 1870 es un método histórico concreto; otras prácticas de baraja española usan tiradas y reglas de combinación distintas.',
      data.tarot && 'Respete la posición y el esquema de la tirada. La consulta enfoca la respuesta, pero no borra la función de cada arcano ni el hilo narrativo del eje.',
      plainRule, adviceRule(advice),
      addressRule(profile),
    ].join(' ') },
    { role: 'user', content: [
      [mazo, tirada, eje !== 'Orden de lectura' && eje].filter(Boolean).join(' · '), guideInstruction(data.sistema), ...rows,
      'Relación entre las cartas: ' + group.story,
      oracleLinksPrompt(data.crucesTratado),
      rule && !group.story.includes(rule.note) && rule.note,
      group.test && 'Un detalle que puede adaptar a la consulta: ' + group.test,
      pregunta && 'Consulta: ' + JSON.stringify(pregunta),
      contextPrompt(data.contexto),
      readerPrompt(profile, subject),
      notes, context,
      oracleSequence
        ? 'Cartas de referencia (no las liste una por una; sintetice todo en un solo relato): ' + titles + '.'
        : 'Cartas en el eje: ' + titles + '.' + (cartas.length === 3 ? ' La carta central es ' + cartas[1].carta + '.' : ''),
      notes && 'Recoja la idea de la nota con sus palabras, en segunda persona.',
      relationTask + (data.crucesTratado?.length ? ' Integre dentro de ese mismo relato las conexiones completas del tratado detectadas arriba, traduciéndolas de forma simbólica y natural.' : '') + ' Cierre con ' + (advice ? 'una sola orientación breve que nazca del conjunto de la secuencia (sin repetir frases genéricas de finanzas o vigilancia).' : pregunta ? 'una frase que redondee lo que responde el conjunto a la consulta, sin dar consejos.' : 'una frase que sintetice qué deja ver el conjunto en la vida diaria, sin dar consejos.') + ` Use palabras cotidianas, sin punto y coma para listar cartas, hablando siempre de usted. Máximo ${maxWords} palabras.`,
    ].filter(Boolean).join('\n') },
  ]
}

export async function deepen(config, data, group, signal, update = () => {}, profile) {
  const verify = checkReading(data)
  const names = new Set(data.cartas.map(c => cardTerms(c.carta)))
  const copied = Object.values(data.notas || {}).map(note => cardTerms(note.text))
    .filter(line => line.length >= 32 && /\b(yo|me|mi|mis|para mi)\b/.test(line))
  const check = value => {
    const text = verify(agree(value, profile)
      .replace(/^\s*(?:#+\s*)?\**(?:interpretación(?: simbólica)?|lectura conjunta|respuesta)\s*[:.]?\**\s*\n+/i, '')
      .replace(/^["“]([^"“”\n]+)["”]$/gm, '$1').replace(/\*\*([^*\n]+)\*\*/g, '$1').trim())
    const addressesCard = text.split(/(?:^|[.!?]\s+|\n+|["«“])/).some(line =>
      /^.{2,45},\s*¿/.test(line) && names.has(cardTerms(line.split(',')[0])))
    if (addressesCard || copied.some(note => cardTerms(text).includes(note))) {
      throw new ProviderError('La IA confundió quién habla en la lectura. Puede volver a intentarlo con el mismo grupo.')
    }
    if (/\b(?:he sacado|otra tirada|otra carta|nueva tirada|te garantizo|sin duda alguna)\b/i.test(text)) {
      throw new ReadingMismatch('Lectura ajena a la combinación')
    }
    if (/(?:^|[.!?]\s+)(?:[¡*]*s[íi]|no)[,.!*]|la respuesta es (?:un )?[«"']?(?:sí|no)\b|la primera carta invita a revisar|la segunda pone en perspectiva|como modelo de (?:lenguaje|ia)/i.test(text)) {
      throw new ProviderError('La respuesta de la IA fue demasiado tajante o genérica. Puede intentarlo otra vez.')
    }
    return text
  }
  const text = await chat(config, studyMessages(data, group, profile), {
    signal, count: data.cartas.length, check, update, study: true,
  })
  signal?.throwIfAborted()
  if (text.length < 45 || text === group.story || text === group.text) {
    throw new ProviderError('La IA no explicó la relación entre estas cartas. Puede intentarlo otra vez.')
  }
  return text.replace(/\n+/g, ' ')
}
