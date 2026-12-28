import { ratio } from './layout.js'

// The squared deck keeps the size it had while it was being shuffled.
export const deckSize = (width, height) => Math.min(width * (width / height < 1.35 ? 0.4 : 0.26), height * 0.47, 310)
export const deckSeat = (width, height) => [{ x: width / 2, y: height / 2, size: deckSize(width, height) }]

// Three piles taken from the deck, side by side or in a triangle on a phone.
function piles(width, height) {
  const tall = width / height < 0.95
  const size = tall ? Math.min(width * 0.36, height * 0.25) : Math.min(width * 0.23, height * 0.48, 300)
  const across = tall ? size * 0.72 : Math.min(width * 0.315, size * 1.6)
  const down = tall ? size * ratio * 0.56 : 0
  return [[-1, -1, -0.05], [tall ? 1 : 0, -1, 0.012], [tall ? 0 : 1, 1, 0.045]]
    .map(([x, y, a]) => ({ x: width / 2 + x * across, y: height / 2 + y * down, a, size }))
}

// Once a pile is chosen it comes to the middle and the other two are pushed
// off the table along the cloth.
export const cutLayout = decided => (width, height) => {
  const [{ x, y, size: whole }] = deckSeat(width, height)
  return piles(width, height).map((seat, i) => {
    if (decided === null) return { ...seat, from: { x, y, a: 0, size: whole }, delay: 110 * (2 - i), duration: 680 }
    if (decided === i) return { ...seat, x, y, a: 0, delay: 120, duration: 560 }
    const away = i < decided || (i === 1 && decided === 0 && width / height < 0.95) ? -1 : 1
    return { ...seat, x: x + away * width * 0.95, a: seat.a + away * 0.3, push: true, duration: 640 }
  })
}
