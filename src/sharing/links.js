import { DECK_OPTIONS } from '../constants/decks.js'
import { freeSpread, spreads } from '../reading/spreads.js'

export const origin = 'https://tarot.yamid.dev'
export const brand = 'La Mesa Roja'
export const home = {
  path: '/',
  title: 'Tarot online gratis y tiradas de cartas | ' + brand,
  description: 'Elija entre 7 mazos y haga una tirada de tarot gratis y sin registro. Descubra su carta del día, pruebe la Cruz Celta y consulte los significados en español.',
}
export const appShare = {
  label: 'Compartir La Mesa Roja', title: brand + ' · Tarot online', path: home.path, text: home.description,
}

export const absolute = path => origin + path
export const deckName = key => DECK_OPTIONS.find(d => d.value === key)?.label
export const cardName = card => card.guide?.title || card.title
export const deckPath = key => '/cartas/' + key + '/'
export const cardPath = (key, card) => deckPath(key) + cardName(card).normalize('NFD')
  .replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '/'

const layouts = {
  'Línea del tiempo': 'tres-cartas',
  'La pirámide': 'piramide',
  'El cuadro': 'cuadro',
  'Cruz Celta': 'cruz-celta',
  'Situación, obstáculo y consejo': 'situacion-obstaculo-consejo',
  'Mente, cuerpo y espíritu': 'mente-cuerpo-espiritu',
  'Relación': 'relacion',
  'Decisión': 'decision',
  'Sí o no': 'si-o-no',
  'La herradura': 'herradura',
  'Las doce casas': 'doce-casas',
  'Tirada libre': 'libre',
}
export function spreadPath(spread) {
  return '/tiradas/' + (spread.positions.length === 1 ? 'carta-del-dia' : layouts[spread.name]) + '/'
}

export function cardShare(deck, card) {
  const side = card.reversed ? (card.inverted ? ' · Invertida' : ' · Al derecho') : ''
  return {
    label: 'Compartir carta',
    title: cardName(card) + ' · ' + deckName(deck) + side,
    path: cardPath(deck, card) + (card.inverted ? '#invertida' : ''),
    text: (card.inverted ? card.reversed : card.upright).meaning,
    image: card.image,
    inverted: card.inverted,
  }
}

// A share is a public layout and signed catalogue numbers. Never serialize the
// reading, its question, the selected figure, personal notes or conversation.
export function spreadShare(deck, spread, cards) {
  const ids = cards.map(c => c.inverted ? -c.number : c.number)
  return {
    label: 'Compartir tirada',
    draw: cards.map(({ image, inverted }, i) => ({
      image, inverted, point: spread.points[i], position: spread.positions[i],
    })),
    title: (cards.length === 1 ? 'Tirada de una carta' : spread.name) + ' · ' + deckName(deck),
    path: spreadPath(spread) + '#mazo=' + deck + '&cartas=' + ids.join(','),
    text: cards.map((card, i) => spread.positions[i] + ' — ' + cardName(card) +
      (card.inverted ? ' (invertida)' : '')).join('\n'),
  }
}

export function readSpread(path, hash, decks) {
  const match = /^#mazo=([a-z-]+)&cartas=(-?\d{1,2}(?:,-?\d{1,2}){0,77})$/.exec(hash)
  if (!match || !deckName(match[1])) return null
  const [, deck, numbers] = match
  const ids = numbers.split(',').map(Number)
  if (new Set(ids.map(Math.abs)).size !== ids.length) return null
  const spread = [...spreads, freeSpread(ids.length)].find(s => spreadPath(s) === path)
  if (!spread || spread.positions.length !== ids.length) return null
  const cards = ids.map(id => {
    const card = decks[deck].find(c => c.number === Math.abs(id))
    return card && (id > 0 || card.reversed) ? { ...card, inverted: id < 0 } : null
  })
  return cards.includes(null) ? null : { deck, spread, cards }
}

export function messageShare(answer, reading, question) {
  // A local answer can include explicit note sections. An AI answer can
  // paraphrase personal details, so the sender always previews the draft.
  let text = answer.split('\n\nOtra perspectiva de la mesa\n').at(-1).split(/\n\nLo que añades? a la lectura\n/)[0]
  const personal = [question, reading?.pregunta, ...Object.values(reading?.notas || {}).map(n => n.text),
    ...(reading?.contexto || []).map(c => c.answer)]
  for (const value of personal) {
    if (value?.trim().length >= 4) text = text.replaceAll(value.trim(), '[…]')
  }
  return { label: 'Compartir mensaje', title: 'Mensaje de tarot', path: '/compartir/mensaje/', text, personal: true }
}

export function fragmentShare(text, path = '/compartir/frase/', title, image) {
  return { label: 'Compartir fragmento', title: title || 'Una frase para reflexionar', path, text,
    personal: true, image, inverted: path.endsWith('#invertida') }
}

// Fragments stay out of HTTP requests, social crawlers and the site map.
// They are still readable by anyone with the complete link.
export function textLink(path, text) {
  const [page, anchor] = path.split('#')
  const params = new URLSearchParams({ texto: text })
  if (anchor === 'invertida') params.set('cara', 'invertida')
  const url = absolute(page === '/' ? '/compartir/frase/' : page) + '#' + params
  return text.trim() && url.length <= 8000 ? url : null
}

export function readText(hash) {
  if (hash.length > 8000 || !hash.startsWith('#texto=')) return null
  const text = new URLSearchParams(hash.slice(1)).get('texto')
  return text?.trim() ? text : null
}
