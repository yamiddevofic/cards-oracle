import cards from './oracleTreatise.json' with { type: 'json' }

export const oracleTreatise = cards

export const oracleTreatiseSource = 'Anónimo (1870), Tratado completo de cartomancia o arte de la adivinación por medio de los naipes. González y Comp., Editores. Repositorio Institucional de la UNAM.'
export const oracleTreatiseHref = 'https://repositorio.unam.mx/contenidos/4011473'

export const oracleJessRule = 'Su única fuente de significado es la clave, la orientación y la descripción extendida de la carta en el Tratado de cartomancia; nunca mezcle significados, palos ni arquetipos de otros mazos o barajas (como la baraja española clásica o el tarot). Responda la consulta de forma natural y cotidiana en español de Colombia, siempre de usted. Si se detectan conexiones explícitas completas del tratado entre cartas reveladas en la mesa, téngalas en cuenta e intégrelas con naturalidad. No recite el tratado al pie de la letra, no use expresiones antiguas como «vosotros» ni mencione números de cartas que no estén en la mesa. Sus referencias son históricas y recreativas, no hechos ni pronósticos, sobre todo en temas de salud, embarazo, muerte, fortuna, fidelidad, justicia o intenciones ajenas.'

export const isOracleReading = reading => !!reading?.metodo || !!reading?.tradicion?.some(text => text?.startsWith('Clave del tratado '))

export const doubleDeckSteps = [
  'De dos barajas españolas de 40 cartas se apartan el Caballo de Copas y la Sota de Oros como figuras de consulta. Las otras 78 cartas se numeran; I y II distinguen las dos copias de cada naipe.',
  'El tratado propone mezclar las 78 cartas alternando cabeza y pies, cortar con la mano izquierda y tomar las primeras 42.',
  'Reparta esas 42 en seis montones de siete. Pase la carta superior de cada montón a un séptimo montón: quedan siete montones de seis.',
  'La primera carta de cada montón forma la línea 1; las dos siguientes de cada montón forman las líneas 2 y 3; las 21 restantes forman las líneas 4, 5 y 6. La mesa muestra el tablero final de seis líneas de siete.',
  'Empiece por la línea inferior. Lea cada línea completa de derecha a izquierda y enlace sus claves como asociaciones simbólicas; suba a la siguiente si necesita más contexto.',
  'En cuanto haya cartas descubiertas en más de una fila, analice al mismo tiempo las líneas horizontales (de derecha a izquierda) y las columnas verticales (paralelas desde la derecha, de la línea 1 hacia arriba). Use clave, orientación, copia y cartas vecinas para construir el sentido; no invente cartas ni pronósticos. El tratado se usa como fuente histórica y recreativa, no como pronóstico.',
]

export const doubleDeckMethod = doubleDeckSteps.join(' ')

export function oracleTreatiseSummary(card, limit = 240) {
  const entry = card?.treatise || cards[card?.number - 1]
  const detail = entry?.detail?.trim()
  if (!detail) return ''
  const sentences = detail.split(/(?<=[.!?])\s+/)
  let summary = ''
  for (const sentence of sentences) {
    const candidate = summary ? summary + ' ' + sentence : sentence
    if (candidate.length <= limit) {
      summary = candidate
      continue
    }
    if (!summary) {
      const clause = sentence.split(/;\s+/)[0].trim()
      summary = clause.length <= limit + 80
        ? (/[.!?…]$/.test(clause) ? clause : clause + '.')
        : sentence.slice(0, limit).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '…'
    }
    break
  }
  return summary
}

export function oracleTreatiseText(card, limit = 280) {
  const entry = card?.treatise || cards[card?.number - 1]
  if (!entry) return ''
  const orientation = card.inverted ? 'reversed' : 'upright'
  const label = card.inverted ? 'invertida' : 'al derecho'
  let detail = entry.detail.trim()
  if (limit > 0 && detail.length > limit) {
    detail = detail.slice(0, limit).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '…'
  }
  return `Clave del tratado ${label}: ${entry[orientation]}.` + (detail ? ` Matiz: ${detail}` : '')
}
