import { marsellaMeaning } from './marsella.js'
import { waiteMeaning } from './links/waite.js'
import { spanishMeaning } from './links/spanishTradition.js'

export function traditionalMeaning(card) {
  if (card.tradition === 'marsella') return marsellaMeaning(card)
  if (card.tradition === 'waite') return waiteMeaning(card)
  if (card.suit && !card.oracle) return spanishMeaning(card)
  // The two-pack oracle, Kier, Symbolon and Angels have their own texts.
  return null
}
