import cards from './oracleTreatise.json' with { type: 'json' }

export const oracleTreatise = cards

export const oracleTreatiseSource = 'Anónimo (1870), Tratado completo de cartomancia o arte de la adivinación por medio de los naipes. González y Comp., Editores. Repositorio Institucional de la UNAM.'
export const oracleTreatiseHref = 'https://repositorio.unam.mx/contenidos/4011473'

export const doubleDeckSteps = [
  'De dos barajas españolas de 40 cartas se apartan el Caballo de Copas y la Sota de Oros como figuras de consulta. Las otras 78 cartas se numeran; I y II distinguen las dos copias de cada naipe.',
  'El tratado propone mezclar las 78 cartas alternando cabeza y pies, cortar con la mano izquierda y tomar las primeras 42.',
  'Reparta esas 42 en seis montones de siete. Pase la carta superior de cada montón a un séptimo montón: quedan siete montones de seis.',
  'La primera carta de cada montón forma la línea 1; las dos siguientes de cada montón forman las líneas 2 y 3; las 21 restantes forman las líneas 4, 5 y 6. La mesa muestra el tablero final de seis líneas de siete.',
  'Empiece por la línea inferior. Lea cada línea completa de derecha a izquierda y enlace sus claves como asociaciones simbólicas; suba a la siguiente si necesita más contexto.',
  'Si ninguna línea basta por sí sola, considere las columnas paralelas empezando por la derecha. Use clave, orientación, copia y cartas vecinas para construir el sentido; no invente cartas ni pronósticos. El tratado se usa como fuente histórica y recreativa, no como pronóstico.',
]

export const doubleDeckMethod = doubleDeckSteps.join(' ')

const crossReference = /\b(?:n[uú]mero|n[uú]meros|al lado|junto|cerca|inmediata|inmediato|precedida|precedido|seguida|seguido|acompañada|acompañado)\b/i
const prediction = /\b(?:predice|predicen|predicción|anuncia|anuncian|presagia|presagian|augura|auguran|advierte|advierten|vaticina|presagio|embarazo|enfermedad|muerte|morir|prisión|duelo|ruina|calumnia|traición|vicioso|infiel|fatal|desgracia|pleito|proceso)\b/i

function symbolicExcerpt(detail) {
  const sentences = detail.split(/(?<=[.!?])\s+/)
  for (const sentence of sentences) {
    const clause = sentence.split(/;|,\s*(?:pero|aunque|sin embargo)\b/i)[0].trim()
    if (clause.length >= 24 && !crossReference.test(clause) && !prediction.test(clause)) return clause
  }
  return ''
}

export function oracleTreatiseText(card, limit = 280) {
  const entry = card?.treatise || cards[card?.number - 1]
  if (!entry) return ''
  const orientation = card.inverted ? 'reversed' : 'upright'
  const label = card.inverted ? 'invertida' : 'al derecho'
  let detail = symbolicExcerpt(entry.detail)
  if (limit > 0 && detail.length > limit) {
    detail = detail.slice(0, limit).replace(/\s+\S*$/, '') + '…'
  }
  return `Clave del tratado ${label}: ${entry[orientation]}.` + (detail ? ` Matiz simbólico: ${detail}` : '')
}
