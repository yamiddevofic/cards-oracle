import { decks } from './decks.js'

// The card that lies face up on each deck, so that it can be told apart.
const covers = { 'rider-waite': 1, marsella: 1, oraculo: 1, egipcio: 2, 'baraja-espanola': 9, angel: 4, fenestra: 18, symbolon: 2 }

export const cover = key => decks[key][covers[key] - 1].image
