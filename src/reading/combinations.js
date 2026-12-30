import { face } from './decks.js'
import { schoolPair } from './escuelaMarsella.js'
import { paths } from './paths.js'
import { topicOf } from './links/context.js'
import { wantsAdvice } from './intent.js'
import { linkStory, profile } from './links/profiles.js'
import { association } from './traditions.js'
import { oracleThemes } from './oracle.js'
import { oracleTreatiseHref, oracleTreatiseSource, oracleTreatiseSummary } from './oracleTreatise.js'
import { findOracleLinks, formatOracleLinks } from './oracleLinks.js'
import { contrast, documented, exampleSources, repeatedRank, suitRule, trioTradition } from './pairings.js'

// Short noun phrases derived from the 40-card deck's own descriptions.
// They aren't tarot numerology or keywords from the double oracle.
const spanishIdeas = {
  oros: [
    ['la confianza en un buen resultado', 'la expectativa de un logro mayor'],
    ['la tentación de competir', 'las obligaciones económicas pendientes'],
    ['el potencial de un proyecto', 'la falta de preparación para llevarlo a cabo'],
    ['la estabilidad material', 'el desorden que dificulta organizar los recursos'],
    ['el reconocimiento por un acuerdo', 'el desacuerdo sobre lo que se comparte'],
    ['la posibilidad de superar un obstáculo', 'la comparación con lo que tienen otros'],
    ['el fruto de usar bien los recursos', 'la inseguridad ante un nuevo proyecto'],
    ['la sensatez al administrar', 'la tentación de gastar de más'],
    ['el orden en los asuntos cotidianos', 'los celos que alteran el equilibrio'],
    ['la experiencia al manejar recursos', 'el costo de buscar una ventaja a cualquier precio'],
  ],
  copas: [
    ['el hogar y el sentido de pertenencia'], ['la capacidad de crear en compañía'],
    ['una noticia que pide contexto'], ['la intimidad y el deseo'],
    ['la alegría de celebrar'], ['la nostalgia de una etapa pasada'],
    ['la satisfacción de un deseo'], ['la sensibilidad en el trato'],
    ['el impulso de ir al encuentro de alguien'], ['el lugar que ocupan los sueños'],
  ],
  espadas: [
    ['la necesidad de formalizar un compromiso', 'la conveniencia de revisar un acuerdo'],
    ['la incertidumbre sobre un apoyo', 'la distancia entre apariencia y hechos'],
    ['un desacuerdo que lleva tiempo', 'el desgaste de un conflicto sostenido'],
    ['la pérdida de tranquilidad', 'la claridad al recuperar la calma'],
    ['una separación o un cambio', 'la necesidad de asimilar una pérdida'],
    ['la vulnerabilidad ante un conflicto'], ['la confianza en una salida cercana'],
    ['la firmeza al expresar una idea', 'la llegada de un imprevisto'],
    ['la determinación al defender una postura'],
    ['la iniciativa para decidir', 'el aislamiento al tomar una decisión'],
  ],
  bastos: [
    ['la distancia que aún queda por recorrer', 'un avance que se demora'],
    ['el contacto con personas cercanas'], ['la solidaridad con los demás'],
    ['la capacidad de resistir'], ['la experiencia que deja un aprendizaje'],
    ['el desánimo ante una tarea'], ['el desarrollo de un oficio'],
    ['la pasión por lo que se hace'], ['el empuje para movilizar a otros'],
    ['el criterio que da la experiencia'],
  ],
}

// Accept the names a reader might use, but always render the actual title.
export function cardTerms(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/\bpaje\b/g, 'sota').replace(/\bcaballo\b/g, 'caballero')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

export function combinationIdea(card, symbol) {
  if (symbol?.idea) return symbol.idea
  if (card.oracle) return oracleThemes[card.number - 1][card.inverted ? 1 : 0]
  if (symbol?.kind === 'spanish') {
    const phrase = spanishIdeas[card.suit][(card.number - 1) % 10]?.[card.inverted ? 1 : 0]
    if (phrase) return phrase
  }
  if (profile(card)) return profile(card)[0]
  const key = face(card).keys.split(/[·.,;:!?\n]/)[0].trim()
  return '«' + (key.length > 64 || !key ? card.title : key) + '»'
}

// These are readings written for the application. The sources in "rules"
// describe the method or a particular pair, never an invented fixed trio.
function example([left, center, right], symbols, question, topic) {
  if (!right) return
  const sequence = [left, center, right].map(c => c.title.replace(/ · II?$/, '').replace('Caballo de', 'Caballero de')).join('|')
  if (left.tradition === 'waite' && sequence === 'El Emperador|La Emperatriz|El Mago') {
    const family = symbols[0].symbol.startsWith('la figura')
    const opening = left.inverted
      ? 'Cuando la protección se vuelve control, cuesta dejar espacio a lo que está creciendo.'
      : family ? 'La figura paterna pone límites y la materna invita a mirar qué necesita cuidado.'
        : 'El Emperador marca los límites de lo que puede sostener.'
    const middle = center.inverted
      ? 'La Emperatriz invertida señala el desgaste de cuidar sin apoyo.'
      : 'En el centro, la Emperatriz suaviza esa exigencia y pide espacio para cuidar lo que empieza a crecer.'
    const end = right.inverted
      ? 'Con el Mago invertido, revise qué puede cumplir antes de prometer ayuda.'
      : /equipo|trabaj|proyecto|negocio/i.test(question)
        ? 'El Mago propone dar forma a esa idea con una primera tarea, una persona responsable y un plazo.'
        : 'El Mago convierte ese cuidado en un gesto concreto que ya está en sus manos.'
    return [opening, middle, end].join(' ')
  }
  if (sequence !== 'Caballero de Oros|Sota de Espadas|As de Copas') return
  if (topic === 'chores' && !left.oracle && !left.inverted && !center.inverted && !right.inverted) {
    return left.tradition === 'waite'
      ? 'Imagine al Caballero de Oros preparando la cena. La Sota de Espadas pregunta quién se acordó de mirar qué faltaba y hacer la lista. El As de Copas cambia la medida de un reparto justo. Además de turnarse en la cocina, ¿quién puede sentarse a la mesa sin estar pendiente de lo que falta?'
      : 'El Caballero de Oros pide una mejora que se note en casa. La Sota de Espadas pone en palabras una tarea que suele quedar fuera del reparto, como acordarse de comprar lo que se acaba. Con el As de Copas, parte de sentirse en casa es poder descansar sin seguir dando instrucciones.'
  }
  if (left.tradition === 'waite') {
    const start = left.inverted ? 'Ante una rutina que ha perdido sentido' : 'Ante el compromiso constante del Caballero de Oros'
    const check = center.inverted ? 'la Sota de Espadas invertida aconseja verificar lo que ha oído antes de repetirlo.'
      : 'la Sota de Espadas pide comprobar con una pregunta lo que parecía seguro.'
    const end = right.inverted ? 'El As de Copas invertido deja espacio para reconocer lo que aún cuesta expresar.'
      : 'El As de Copas cambia el tono de esa pregunta. Puede abrir una conversación sincera sobre lo que siente.'
    return start + ', ' + check + ' ' + end
  }
  if (left.oracle) {
    const start = left.number === 8 ? (left.inverted ? 'El cansancio pide hacer una pausa.' : 'Una pausa le permite mirar lo ocurrido con calma.')
      : (left.inverted ? 'Antes de cerrar un trato, revise sus condiciones.' : 'Empiece por definir qué consideraría un buen resultado.')
    const middle = center.number === 26
      ? (center.inverted ? 'La Sota invertida invita a revisar qué compromisos propios necesita aclarar para recuperar la confianza.'
        : 'Si hay dudas sobre la confianza, la Sota pide comprobar los hechos antes de acusar.')
      : (center.inverted ? 'La Sota invita a distinguir la pausa de la inacción.' : 'La Sota plantea para qué sirve realmente lo que hace.')
    const end = right.number === 10 ? (right.inverted ? 'El As invita a recuperar lo aprendido.' : 'El As sugiere responder con mesura.')
      : (right.inverted ? 'El As deja abierta la posibilidad de cambiar el acuerdo.' : 'El As propone dar espacio a cada voz en la mesa.')
    return [start, middle, end].join(' ')
  }
  if (left.suit) {
    const start = left.inverted ? 'Si los celos alteran su tranquilidad' : 'Al poner en orden los asuntos prácticos'
    const middle = center.inverted ? 'la Sota de Espadas invertida le invita a dejar margen a lo inesperado.'
      : 'la Sota de Espadas pide decir con firmeza qué necesita sin herir al hablar.'
    return start + ', ' + middle + ' El As de Copas orienta esa conversación hacia los acuerdos que hacen que un lugar se sienta como hogar.'
  }
}

export function describe(cards, symbols, question, topic, axis = '') {
  if (cards.every(card => card.oracle) && (axis.startsWith('Paralela') || [6, 7].includes(cards.length))) {
    const isColumn = axis.startsWith('Paralela')
    const label = isColumn ? axis + ', siguiendo las líneas reveladas' : axis + ', leída de derecha a izquierda'
    const links = findOracleLinks(cards)
    const rules = links.map(link => ({
      kind: 'Cruce del tratado de 1870',
      pair: `${link.desde} + ${link.con.join(', ')}`,
      note: link.texto,
      source: oracleTreatiseSource,
      href: oracleTreatiseHref,
    }))
    const story = label + ': ' + cards.map(card =>
      card.title + ' (n.º ' + card.number + (card.inverted ? ', invertida' : ', al derecho') + ') — ' + oracleTreatiseSummary(card, 160)).join(' → ') +
      (links.length ? ' Cruces del tratado: ' + formatOracleLinks(links, 4).join(' · ') : '')
    return { text: story, story, test: '', rules, specific: true }
  }
  const [a, b, c] = cards
  const exact = documented(cards)
  const rank = repeatedRank(cards)
  const suits = suitRule(cards)
  const tailored = example(cards, symbols, question, topic)
  const rules = [exact, rank, trioTradition(cards), suits]
  if (c) {
    for (const pair of [[a, b], [b, c]]) {
      const link = documented(pair) || (!rank && repeatedRank(pair)) || (a.tradition === 'waite' && suitRule(pair))
      if (link) rules.push({ ...link, pair: pair.map(card => card.title).join(' + ') })
    }
  }
  const oracleRules = cards.every(card => card.oracle) ? findOracleLinks(cards).map(link => ({
    kind: 'Cruce del tratado de 1870',
    pair: `${link.desde} + ${link.con.join(', ')}`,
    note: link.texto,
    source: oracleTreatiseSource,
    href: oracleTreatiseHref,
  })) : []
  const sources = [...rules.filter(Boolean), ...oracleRules]
  if (tailored && !cards.some(card => card.inverted)) sources.push(...exampleSources(cards))
  if (!sources.length && a.tradition === 'waite') sources.push(contrast)

  const draft = linkStory(cards, topic, wantsAdvice(question))
  const study = schoolPair(cards)
  const story = (study && !cards.some(c => c.inverted) && study.note) || tailored || (exact && (c || exact.ordered) ? exact.note : [draft?.story, exact?.note].filter(Boolean).join(' ')) ||
    cards.map((card, i) => combinationIdea(card, symbols[i])).join(' → ')
  const test = draft?.test && !story.includes('?') ? draft.test : ''
  return {
    text: [story, test].filter(Boolean).join(' '), story, test, rules: sources,
    specific: Boolean(tailored || exact || draft?.specific),
  }
}

export function combinations(cards, spread, question = '', revealed) {
  if (cards.length < 2) return []
  const visible = revealed && new Set(revealed)
  const symbols = cards.map((c, i) => (!visible || visible.has(i)) && association(c, question))
  const topic = topicOf(question)
  return paths(cards.length, spread, revealed).map(path => {
    const { indices } = path
    const relation = describe(indices.map(n => cards[n]), indices.map(n => symbols[n]), question, topic, path.axis)
    return { ...path, ...relation }
  })
}
