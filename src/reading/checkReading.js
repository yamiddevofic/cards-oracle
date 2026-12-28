import { DECK_OPTIONS } from '../constants/decks.js'
import { decks } from './decks.js'
import { seriesAfter } from './oracle.js'

export class ReadingMismatch extends Error {}

const ranks = ['As', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez']

// Compare names independently of accents, typography and Markdown emphasis.
function words(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-zA-Z0-9]+/g, ' ').trim()
    .replace(/\bpaje(?= de (oros|copas|espadas|bastos)\b)/gi, 'Sota')
    .replace(/\bcaballo(?= de (oros|copas|espadas|bastos)\b)/gi, 'Caballero')
    .replace(/\b(\d+) de (oros|copas|espadas|bastos)\b/gi, (match, n, suit) =>
      ranks[n - 1] ? ranks[n - 1] + ' de ' + suit : match)
}

function title(text) {
  return words(text.replace(/ (?:· II?|\((?:primera|segunda) baraja\))$/, '')).toLowerCase()
    .replace(/^(?:el|la|los|las) /, '')
}

// Only pass labels normalized by words(). Match longer labels first, e.g.
// "Oráculo con baraja española" before "Baraja Española".
function labelsPattern(labels) {
  const ordered = [...new Set(labels)].sort((a, b) => b.length - a.length)
  return new RegExp('\\b(?:' + ordered.join('|') + ')\\b', 'gi')
}

const names = labelsPattern(Object.values(decks).flat().flatMap(c =>
  [title(c.title), ...(c.guide?.actors?.map(a => title(a.role)) || [])]))
const deckNames = labelsPattern(DECK_OPTIONS.map(d => words(d.label)))
const suits = / de (?:oros|copas|espadas|bastos)$/i
const invertedAfter = /^ (?:sale |esta |en posicion )?(?:invertid[ao]s?|al reves)\b/i
const invertedBefore = /\binversion (?:del|de(?: el| las?| los?)?) $/i
const uprightAfter = /^ (?:sale |esta )?al derecho\b/i
// A reversed meaning can refer back to what the card means upright.
// Require an actual claim about how this draw came out.
const describesUpright = /^(?:la carta |el arcano )?al derecho\b|\b(?:sale|salio|esta|aparece) al derecho\b/i
const describesReversed = /^(?:invertida|al reves)\b|\b(?:carta|posicion|sale|salio|esta|aparece) (?:invertida|al reves)\b/i
const attribution = /^ (?:te |le |nos |indica\b|representa\b|invita\b|sugiere\b|simboliza\b|aconseja\b|recuerda\b|habla de\b)/i

function unknownTitle(text) {
  // A recognized card has already been replaced by #. Look for a new
  // name attributed to a card, including a keyword turned into a title.
  return /\b(?:[Cc]arta|[Aa]rcano|[Ii]nversion) (?:del? )?(?:[Ll]as? |[Ll]os? |[Ee]l )?[A-Z0-9]/.test(text)
    || /\b(?:la inversion|el arcano|la carta) del? (?:la |el )?(?!#)\w+ (?:te|le) (?:recuerda|invita|aconseja)\b/i.test(text)
    || /\b(?:[Ll]a|[Ee]l) [A-Z][a-z]+ (?:(?:te|le) (?:recuerda|invita|aconseja)|invertid[ao])\b/.test(text)
    || /\b\d+ de (?:oros|copas|espadas|bastos)\b/i.test(text)
}

// Small models sometimes change the title's gender or singularize the suit.
// Only repair grammatical agreement for unambiguous, already verified titles.
const malformedSuit = /\b(?:caballera|caballa|soto|reino|reya) de (?:oros?|copas?|espadas?|bastos?)\b|\b(?:as|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|sota|caballero|caballo|paje|rey|reina) de (?:oro|copa|espada|basto)\b/i
function agreement(text) {
  return text
    .replace(/\b([Ll])a ((?:Caballero|Caballo|Rey|As|Dos|Tres|Cuatro|Cinco|Seis|Siete|Ocho|Nueve|Diez) de (?:Oros|Copas|Bastos|Espadas))\b/g,
      (_, l, card) => (l === 'L' ? 'El ' : 'el ') + card)
    .replace(/\b([Ee])l ((?:Sota|Reina) de (?:Oros|Copas|Bastos|Espadas))\b/g,
      (_, e, card) => (e === 'E' ? 'La ' : 'la ') + card)
    .replace(/\b((?:[Ee]l|del|al) (?:Loco|Emperador|Mago|Hierofante|Ermitaño|Colgado|Diablo|Carro|Sol|Mundo|Juicio|(?:As|Dos|Tres|Cuatro|Cinco|Seis|Siete|Ocho|Nueve|Diez|Caballo|Caballero|Rey) de (?:Bastos|Copas|Espadas|Oros))) invertida\b/g,
      (match, card, offset, value) => /\bcarta (?:de )?$/i.test(value.slice(0, offset)) ? match : card + ' invertido')
}

export function checkReading({ mazo, cartas, sistema, eje }) {
  const deck = words(mazo).toLowerCase()
  const upright = new Set(), reversed = new Set(), series = new Map()
  const actors = new Set()
  for (const card of cartas) {
    const group = card.orientación === 'invertida' ? reversed : upright
    const key = title(card.carta)
    group.add(key)
    if (sistema === 'symbolon') {
      const print = decks.symbolon.find(c => title(c.title) === key)
      for (const actor of print?.guide.actors || []) actors.add(title(actor.role))
    }
    const copy = /\((primera|segunda) baraja\)$/.exec(card.carta)
    if (copy) series.set(key + copy[1], group)
  }

  return text => {
    const plain = words(text)
    if (malformedSuit.test(plain)) throw new ReadingMismatch('Nombre de carta incorrecto')
    for (const name of plain.match(deckNames) || []) {
      if (name.toLowerCase() !== deck) throw new ReadingMismatch('Otro mazo')
    }
    // "la fuerza" and "el mundo" also occur in everyday advice. Check
    // the suit, orientation or attribution before treating them as titles.
    // The printed description of Querubín Kerub calls it «Ángel Mediador».
    // Separately, El Ángel and El Mediador are titles in Symbolon.
    const content = upright.has('querubin kerub') ? plain.replace(/\bAngel Mediador\b/g, '#') : plain
    const rest = content.replace(names, (name, index) => {
      const key = name.toLowerCase()
      let after = content.slice(index + name.length)
      const copy = suits.test(key) && seriesAfter(after)
      const group = copy && series.get(key + copy.name)
      if (copy && !group) throw new ReadingMismatch('Otra baraja')
      if (copy) after = after.slice(copy.length)
      const inverse = invertedAfter.test(after) || invertedBefore.test(content.slice(0, index))
      const direct = uprightAfter.test(after)
      if (upright.has(key) || reversed.has(key)) {
        // Only a focused trio has a single, unambiguous middle card.
        if (eje && cartas.length === 3 && title(cartas[1].carta) !== key &&
          (/^ (?:(?:al derecho|invertid[ao]s?|pasado|presente|futuro posible) )?(?:como |es |es la |como la )?(?:carta central|carta del medio)\b/i.test(after) ||
          /\b(?:carta central|carta del medio) (?:es )?(?:el |la |los )?$/i.test(content.slice(0, index)))) {
          throw new ReadingMismatch('Otra posición central')
        }
        if ((inverse && (!reversed.has(key) || group === upright)) || (direct && (!upright.has(key) || group === reversed))) {
          throw new ReadingMismatch('Otra orientación')
        }
        return '#'
      }
      // A character in the scene is a legitimate interpretation, but
      // cannot be announced as a separate card, position or reversal.
      if (actors.has(key) && !inverse && !direct && !/\b(?:la )?carta (?:del? |de la |el |la )?$/i.test(content.slice(0, index))) return '#'
      if (suits.test(name) || inverse || direct || (/^[A-Z]/.test(name) && attribution.test(after))) {
        throw new ReadingMismatch('Otra carta')
      }
      return name
    })
    const masked = rest.replace(/\bcarta (?:numero )?(\d+)\b/gi, (match, number) =>
      +number > 0 && +number <= cartas.length ? '#' : match)
      .replace(/\b(?:el|la|las|los) #/gi, '#')
    if (unknownTitle(masked)) throw new ReadingMismatch('Carta desconocida')
    if ((!reversed.size && describesReversed.test(masked)) || (!upright.size && describesUpright.test(masked))) {
      throw new ReadingMismatch('Otra orientación')
    }
    return agreement(text)
  }
}
