import { cardTerms } from './combinations.js'

// How a card can be called: by its name, its number or, in Symbolon, by the
// sign or the character that identifies it.
export function catalogueNames(card) {
  const { title, guide, number } = card
  if (!guide) return [title]
  if (guide.planes) return [title, guide.principle, guide.imprint]
  const alias = { 4: 'El Niño', 5: 'El Padre', 20: 'Mnemósine', 71: 'Phoenix', 75: 'La Pitonisa' }
  return [title, alias[number], ...guide.actors.flatMap(a => [a.role, a.sign, a.planet, a.sign + ' ' + a.planet])]
    .filter(Boolean)
}

// «12», «12i» if it is reversed, or a name.
export function byReference(all, input) {
  const match = input.trim().match(/^(\d+)([di]?)$/)
  if (match) {
    const c = all.find(c => c.number === Number(match[1]) ||
      (Number(match[1]) === 0 && ['waite', 'marsella'].includes(c.tradition) && c.title === 'El Loco'))
    return c && { ...c, inverted: !!c.reversed && match[2] === 'i' }
  }
  const title = text => cardTerms(text).replace(/^(el|la|los|las) /, '')
  const name = title(input)
  const direct = all.find(c => title(c.title) === name)
  if (direct) return direct
  // Search by sign or character only if it identifies one of the twelve.
  const people = all.filter(c => c.guide?.actors?.length === 1 && catalogueNames(c).some(t => title(t) === name))
  return people.length === 1 ? people[0] : undefined
}
