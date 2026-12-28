import { isScan } from './artwork.js'
import { majors, minors } from './symbolism.js'

// The associations are an interpretive lens, separate from a deck's own keywords.
// Numbered cards follow Book T. The court roles follow Joan Bunning's lesson 3.
const suits = {
  oros: ['Oros', 'Tierra', 'los recursos, el cuerpo y el trabajo cotidiano', 'los recursos y la seguridad material'],
  copas: ['Copas', 'Agua', 'las emociones, la intuición y los vínculos', 'los afectos y la vida compartida'],
  espadas: ['Espadas', 'Aire', 'el pensamiento, la palabra y el conflicto', 'los desacuerdos y las decisiones'],
  bastos: ['Bastos', 'Fuego', 'la iniciativa, la creatividad y el esfuerzo', 'la actividad y el esfuerzo'],
}
const ranks = {
  As: ['Origen', 'Algo se presenta en potencia, todavía por desarrollar.'],
  Dos: ['Encuentro', 'Dos fuerzas se encuentran y pueden colaborar o quedar en tensión.'],
  Tres: ['Desarrollo', 'Una acción empieza a tomar forma y a mostrar sus efectos.'],
  Cuatro: ['Estabilidad', 'Lo que se afianza puede dar apoyo o volverse rígido.'],
  Cinco: ['Fricción', 'Aparece un obstáculo. La forma de responder sigue abierta.'],
  Seis: ['Realización', 'Un esfuerzo empieza a traducirse en un resultado concreto.'],
  Siete: ['Posibilidad', 'El resultado depende de cómo se use el margen de acción disponible.'],
  Ocho: ['Alcance', 'Conviene distinguir lo que se resuelve en esta etapa de lo que queda abierto.'],
  Nueve: ['Intensidad', 'Lo acumulado cobra fuerza, tanto si sostiene como si desgasta.'],
  Diez: ['Culminación', 'El proceso llega a su límite, que puede sentirse como plenitud o como exceso.'],
  Sota: ['Aprendizaje', 'La sota se acerca con curiosidad y se permite probar.'],
  Caballero: ['Búsqueda', 'El caballero lleva un impulso a la acción y puede excederse.'],
  Reina: ['Madurez interior', 'La reina cultiva las cualidades del palo y las expresa en el trato cotidiano.'],
  Rey: ['Dirección', 'El rey representa la responsabilidad de aplicar y dirigir las cualidades del palo.'],
}
const order = Object.keys(ranks)

// Keep the parental archetypes visible in the library. The model only needs the
// family association when the question supports that particular reading.
const family = /\b(?:familia\w*|padres?|madres?|pap[aá]|mam[aá]|matern\w*|patern\w*|hij[ao]s?|crianza|abuel[ao]s?)(?!\p{L})/iu
function archetype(title, label, question) {
  if (title === 'El Emperador') return family.test(question)
    ? 'la figura paterna, el cuidado y los límites' : 'la autoridad, la estructura y los límites'
  if (title === 'La Emperatriz') return family.test(question)
    ? 'la figura materna, el cuidado y la creación' : 'el cuidado y la capacidad de crear'
  return label.toLowerCase()
}

export function association(card, question = '') {
  if (card.tradition === 'marsella') return null
  const suit = suits[card.suit]
  if (card.tradition !== 'waite') {
    if (!suit) return null
    const [name, , , field] = suit
    return { kind: 'spanish', name, field, label: name, note: 'En la baraja española, este palo puede orientar la lectura hacia ' + field + '.',
      hint: name + ' · ' + field }
  }
  const scan = isScan(card.image)
  const major = majors[card.title]
  const rank = card.title.split(' de ')[0]
  const index = order.indexOf(rank)
  if (!major && (!suit || index < 0)) return null
  const data = major ? major.slice(2) : minors[card.suit][index]
  const [image, direct, step, inverted, reversedStep] = data
  const idea = card.inverted ? inverted : direct
  const guidance = { image: scan ? image : '', idea, step: card.inverted ? reversedStep : step }
  if (major) {
    const [numeral, archetypeName] = major
    const symbol = archetype(card.title, archetypeName, question)
    return { ...guidance, kind: 'major', numeral, symbol, label: numeral + ' · ' + archetypeName,
      hint: numeral + ' · ' + symbol + '. En esta carta, ' + idea }
  }
  const [name, element, field] = suit
  const [theme, note] = ranks[rank]
  return { ...guidance, kind: index < 10 ? 'number' : 'court', name, element, field, rank, theme, note,
    label: name + ' · ' + element,
    hint: name + ' (' + element + ') · ' + field + '. ' + rank + ' · ' + theme.toLowerCase() + '. En esta carta, ' + idea }
}

export function symbolHint(symbol, showScene = false) {
  if (!symbol) return ''
  return symbol.hint + (showScene && symbol.image ? '. ' + symbol.image : '')
}

function strongest(values) {
  const counts = new Map()
  for (const key of values) counts.set(key, (counts.get(key) || 0) + 1)
  const first = [...counts.entries()].sort((a, b) => b[1] - a[1])
  if (!first.length || first[0][1] < 2 || first[0][1] === first[1]?.[1]) return null
  return first[0]
}

const join = new Intl.ListFormat('es', { type: 'conjunction' })

// No "dominant" suit when two are tied. The four courts and all major arcana
// are excluded from number matching, even if a catalogue ID coincides.
export function recurring(symbols) {
  const suited = symbols.filter(s => s?.name)
  const numbered = suited.filter(s => s.kind === 'number')
  const repeated = strongest(numbered.map(s => s.rank))
  const leading = strongest(suited.map(s => s.name))
  const lines = []
  if (repeated) {
    const [rank] = repeated
    const matches = numbered.filter(s => s.rank === rank)
    const group = join.format(matches.map(s => s.name))
    lines.push('Se repite el ' + rank.toLowerCase() + ' en ' + group + '. ' + matches[0].note)
  }
  if (leading) {
    const [name, count] = leading
    const { field } = suited.find(s => s.name === name)
    lines.push('Las ' + count + ' cartas de ' + name + ' ponen el foco en ' + field + '.')
  }
  return lines.join(' ')
}

// Long spreads use a shared key instead of 78 copies of the same suit definitions.
export function legend(symbols) {
  const lines = new Set()
  for (const symbol of symbols) {
    if (symbol?.name) lines.add(symbol.name + (symbol.element ? ' (' + symbol.element + ')' : '') + ' · ' + symbol.field)
  }
  const included = new Set(symbols.map(s => s?.rank))
  for (const rank of order) if (included.has(rank)) lines.add(rank + ' · ' + ranks[rank][0].toLowerCase())
  return [...lines].join('. ')
}
