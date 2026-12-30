import { marsellaCards } from './marsella.js'
import { kierPlates } from './kierPlates.js'
import { symbolonPlates } from './symbolonPlates.js'
import { kier as kierLinks } from './links/kier.js'
import { oracleTreatise } from './oracleTreatise.js'
import rider from '../rider.json' with { type: 'json' }
import kier from '../cartas.json' with { type: 'json' }
import spanish from '../baraja_espanola_data.json' with { type: 'json' }
import angels from '../angel_data.json' with { type: 'json' }

function card(number, image, title, keys, meaning, reverseKeys, reverse, suit) {
  return {
    number, image: '/images/' + image, title: title.replace(/^\d+\.\s*|:$/g, '').trim(), suit,
    upright: { keys: keys?.trim() || meaning.slice(0, 130), meaning: meaning.trim() },
    reversed: reverse?.trim() && reverse.trim() !== meaning.trim() ? { keys: reverseKeys?.trim() || reverse.split(/[.;]/)[0], meaning: reverse.trim() } : null,
  }
}

const suitOf = title => / (oros|copas|bastos|espadas)$/i.exec(title)?.[1].toLowerCase()
export const oracleFigures = [
  { label: 'Hombre', name: 'Caballo de Copas', number: 57 },
  { label: 'Mujer', name: 'Sota de Oros', number: 46 },
]
const tarot = fenestra => rider.map(c => ({
  ...card(c.numero, fenestra ? 'tarot_fenetra/' + c.numero + '.webp' : 'rws-1909/' + c.numero + '.jpeg',
    c.titulo, c.palabras_clave, c.descripcion, c.invertida.palabras_clave, c.invertida.significado, suitOf(c.titulo)),
  tradition: 'waite',
}))

function oracleCard(c, i) {
  const { valor, palo } = c.carta
  const rank = valor === 'caballero' ? 'Caballo' : valor[0].toUpperCase() + valor.slice(1)
  const title = rank + ' de ' + palo[0].toUpperCase() + palo.slice(1) + (i < 38 ? ' · I' : ' · II')
  const detail = oracleTreatise[i].detail.trim()
  const uprightKeys = c.palabras_clave?.trim() || oracleTreatise[i].upright
  const reversedKeys = c.palabras_clave_al_reves?.trim() || oracleTreatise[i].reversed
  const base = card(c.numero, 'baraja_span/' + c.numero + '.jpg', title,
    uprightKeys, detail, reversedKeys, detail, palo)
  return {
    ...base,
    reversed: reversedKeys ? { keys: reversedKeys, meaning: detail } : null,
    oracle: true, treatise: oracleTreatise[i],
  }
}

// The two decks share a source file, but palabras_clave belongs to the
// Spanish oracle. Kier has its own text for each orientation.
function kierCard({ numero }) {
  const guide = kierPlates[numero]
  const offset = (numero - 1) * 2
  return {
    ...card(numero, 'arcana_egipcio_kier/' + numero + '.jpg', guide.title.toUpperCase(),
      kierLinks[offset][0], guide.upright, kierLinks[offset + 1][0], guide.reversed),
    tradition: 'kier', guide,
  }
}

export const decks = {
  oraculo: kier.cartas_oraculo.map(oracleCard),
  'rider-waite': tarot(false),
  fenestra: tarot(true),
  marsella: marsellaCards(),
  egipcio: kier.cartas_oraculo.map(kierCard),
  'baraja-espanola': spanish.map((c, i) => card(i + 1, 'baraja_espanola/' + (i + 1) + '.jpg',
    c.titulo, c.palabra_clave, c.significado, null, c.invertida?.significado, suitOf(c.titulo))),
  angel: angels.map(c => ({ ...card(c.numero, 'cartas_angeles/' + c.numero + '.jpg',
    c.titulo, null, c.significado, null, c.invertido), tradition: 'angels' })).sort((a, b) => a.number - b.number),
  symbolon: Object.entries(symbolonPlates).map(([id, guide]) => ({
    ...card(Number(id), 'symbolon/' + id + '.jpg', guide.title, guide.link[0], guide.theme),
    tradition: 'symbolon', guide,
  })),
}

// A binomial cut and an order-preserving interleave (Gilbert–Shannon–Reeds).
// The same records drive the animation and determine the next real deck order.
export function riffle(cards, random = Math.random) {
  const left = cards.map(() => random() < 0.5)
  const cut = left.filter(Boolean).length
  let a = 0, b = cut
  return left.map(isLeft => {
    const from = isLeft ? a++ : b++
    return { card: cards[from], from, side: isLeft ? -1 : 1, rank: isLeft ? from : from - cut }
  })
}

// Turn one contiguous packet, preserving the order within that packet.
// Stop at cards without reverse text, including in a mixed Spanish deck.
function turnPacket(pass, random) {
  const side = random() < 0.5 ? -1 : 1
  const desired = Math.ceil(pass.length * (0.12 + random() * 0.17))
  for (const direction of [side, -side]) {
    let count = 0
    for (let i = pass.length - 1; i >= 0 && count < desired; i--) {
      const step = pass[i]
      if (step.side !== direction) continue
      if (!step.card.reversed) {
        if (count) break
        continue
      }
      step.turn = direction
      step.card = { ...step.card, inverted: !step.card.inverted }
      count++
    }
    if (count) return
  }
}

export function shuffle(deck, allowReverse, times = 7, random = Math.random) {
  let cards = deck.map(c => ({ ...c, inverted: Boolean(allowReverse && c.reversed && c.inverted) }))
  const passes = []
  for (let i = 0; i < times; i++) {
    const pass = riffle(cards, random)
    if (allowReverse) turnPacket(pass, random)
    passes.push(pass)
    cards = pass.map(step => step.card)
  }
  return { cards, passes }
}

export const face = c => c.inverted ? c.reversed : c.upright

export function cut(cards) {
  return Array.from({ length: 3 }, (_, i) => cards.slice(
    Math.ceil(cards.length * i / 3), Math.ceil(cards.length * (i + 1) / 3),
  ))
}
