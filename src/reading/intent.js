// What a question asks for. An answer only proposes something to do when it
// was asked to, and it begins in another way when somebody wants to know why,
// or what comes next. Accents are optional: people write in a hurry.
const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const counsel = [
  // «¿Qué puedo hacer?», «no sé qué decirle», but not «¿por qué puedo…?».
  /(?<!\bpor )\bque (?:mas )?(?:puedo|podria|debo|deberia|tengo que|necesito|hago|hacer|decir(?:le|les)?|(?:le |les )(?:digo|escribo|respondo|pido)|digo|respondo|paso|pasos|camino tomo|me conviene|nos conviene|me toca hacer|tener en cuenta|tener presente)\b/,
  /(?<!\bpor )\b(?:que|cual) (?:\p{L}+ ){0,2}(?:me |nos |le )?(?:ayudaria|ayudaran?|serviria|convendria)\b/u,
  /\b(?:deberia|debo|debemos|tengo que|me conviene|nos conviene|vale la pena|sera bueno que)\b/,
  /\b(?:ayudeme|ayudame|orienteme|orientame|guieme|guiame|digame que hacer|dime que hacer|deme ideas|dame ideas|una idea para)\b/,
]
// «Consejo» asks for one, except when the doubt is about the one received.
const named = /\b(?:consejos?|aconsej\w+|recomiend\w+|recomend\w+|suger\w+|sugier\w+)\b/
const refused = /\b(?:sin|no (?:quiero|necesito|pido|pedi|le pedi|me de|me des)|ni) (?:un |mas |ningun )?(?:consejos?|recomendacion(?:es)?)\b/
// «¿Cómo organizo…?», «¿cómo hacer…?», but not «amigos como otros» nor «¿cómo estoy?».
const manner = /(?:^|[¿?¡!.,;:]\s*|\b(?:y|pero|saber|se|entonces|de) )como (?:(?:me|nos|se|lo|la|los|las|le|les|no) ){0,2}(\p{L}+)/gu
const states = /^(?:estoy|voy|soy|yo|veo|quedo|esto|eso|tengo|otro|amigo|nuestro|cuando|uno|dicho)$/

const adviceIn = sentence => {
  if (counsel.some(match => match.test(sentence))) return true
  if (named.test(sentence) && !/\bpor que\b|\bque (?:significa|quiere decir)\b/.test(sentence)) return true
  return [...sentence.matchAll(manner)].some(([, verb]) => /(?:o|ar|er|ir|amos|emos|imos|arl[oae]s?|erl[oae]s?|irl[oae]s?|arme|erme|irme)$/.test(verb) && !states.test(verb))
}

export function wantsAdvice(question = '') {
  const text = fold(question)
  if (refused.test(text)) return false
  return text.split(/(?<=[?.!;\n])\s*/).some(adviceIn)
}

export const asksWhy = (question = '') =>
  /\bpor que\b|\ba que se debe\b|\bcual es (?:la|el) (?:causa|razon|motivo|origen)\b|\bque (?:hay detras|me (?:impide|frena|bloquea)|esta pasando|pasa conmigo)\b/.test(fold(question))

// Futures need their accent: «pasara» is another tense.
export const asksAhead = (question = '') =>
  /\b(?:va|van|voy|vamos) a \p{L}+r(?:me|se|le|les|lo|la)?(?!\p{L})|(?<!\p{L})\p{L}+(?:ré|rán?|remos)(?!\p{L})|(?<!\p{L})(?:lo que viene|qu[eé] (?:me |nos )?(?:viene|espera)|futuro)(?!\p{L})/iu.test(question.replace(/detrás|atrás|quizás?/gi, ''))

const imperative = new RegExp('(?:^|[,:] |\\by )(?:no )?(?:se |lo |le )?(?:' + [
  'pruebe', 'compruebe', 'mire', 'aclaren?', 'revise', 'distinga', 'reconozca', 'averigüe', 'elija', 'localice', 'escuche', 'pregúntese', 'separe', 'haga',
  'reduzca', 'observe', 'recupere', 'busque', 'contraste', 'recuerde', 'deje', 'use', 'fíjese', 'prepare', 'decida', 'identifique', 'ensaye', 'cambie', 'dese', 'dé',
  'permítase', 'anote', 'anótela', 'disfrute', 'fije', 'úsela', 'vuelva', 'establezca', 'compare', 'explique', 'comience', 'pregunte', 'ponga', 'imagine', 'conviene',
  'proteja', 'piense', 'tome', 'permita', 'reserve', 'cuestione', 'acepte', 'enumere', 'pida', 'explore', 'confirme', 'reúna', 'ordene', 'dedique', 'defina', 'repita',
  'cuide', 'considere', 'prepárese', 'asegúrese', 'intente', 'hable', 'convierta', 'respete', 'examine', 'preste', 'nombre', 'atrévase', 'suelte', 'acuerden', 'empiece',
].join('|') + ')(?!\\p{L})', 'iu')

// The sentences that describe something. Those that tell the reader what to
// do, and the questions for the reader, are left for whoever asks for advice.
export const described = (text = '') => text.split(/(?<=[.?!])\s+/)
  .filter(sentence => sentence && !sentence.includes('?') && !imperative.test(sentence)).join(' ')

// How Jess speaks, for every prompt. Small models follow a rule better when it
// is short, says what to do and comes again next to the question.
export const plainRule = 'Hable como en una charla con un conocido, con palabras de todos los días que cualquiera entienda a la primera. Nada de acertijos, metáforas ni frases solemnes. No use palabras como florecer, germinar, nutrirse, fluir, energía, plenitud o proceso. Diga las cosas por su nombre y con frases cortas, como en «Los dos llegan cansados y ya casi no hablan». No suponga si le habla a un hombre o a una mujer.'
export const adviceRule = advice => advice
  ? 'La persona pide un consejo. Dele uno solo, breve y específico para esta carta y esta consulta, sacado de lo que dice literalmente la carta. No invente rutinas ni consejos genéricos o repetitivos (como «revisar sus finanzas», «organizar un presupuesto sencillo», «dedicar un día esta semana» o «actualizar su portafolio»), salvo que la consulta y la carta hablen de eso de forma directa.'
  : 'La persona no pidió consejos. No le diga qué hacer y no proponga pasos, tareas, ejercicios ni frases para decirle a alguien. Solo responda lo que pregunta.'
// The first words of an answer decide the rest of it.
export const openingRule = question => asksWhy(question)
  ? 'Pregunta por qué: empiece por la causa que muestran las cartas, por ejemplo «Porque…».'
  : 'La primera frase ya contesta la pregunta.'
export const loyalRule = 'Lo que la persona busca está en su consulta. No la contradiga ni le proponga lo contrario: si busca compañía, hable de estar con otros, no de disfrutar a solas. Si la carta parece ir en otra dirección, diga cómo se relaciona con eso que busca.'
