import cards from './oracleTreatise.json' with { type: 'json' }

export const oracleTreatise = cards

export const oracleTreatiseSource = 'Tratado completo de cartomancia, «O arte de la adivinación por medio de los naipes»; transcripción aportada al proyecto.'

export const doubleDeckMethod = [
  'El tratado original mezcla alternando cartas cabeza-pies y pies-cabeza, pide que quien consulta corte con la mano izquierda y toma las primeras 42 cartas. Las reparte en seis montones de siete; pasa una carta superior de cada montón a un séptimo montón y quedan siete montones de seis.',
  'Después forma una línea de siete con la carta superior de cada montón, dos líneas más con dos cartas de cada montón y tres líneas finales con las 21 cartas restantes. Reserva además una Sota de Oros y un Caballo de Copas sin número como figuras de quien consulta. La mesa digital conserva las 42 cartas y el tablero final de seis líneas de siete.',
  'Cada línea se lee de derecha a izquierda. Empiece por la primera; si no forma una frase clara para la consulta, examine la siguiente línea completa.',
  'Si ninguna línea funciona, considere las columnas paralelas desde la derecha. Use número, orientación, copia física y cartas vecinas para matizar, no para forzar una frase.',
  'Si no aparece un hilo claro, dígalo con sencillez. Trate el tratado como una fuente histórica y recreativa: sus asociaciones sirven como símbolos, no como hechos ni pronósticos.',
].join(' ')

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
