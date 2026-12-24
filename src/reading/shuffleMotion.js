export const passTime = 1220
export const releaseStart = 0.31
export const releaseSpan = 0.4
function ease(value) {
  const t = Math.min(1, Math.max(0, value))
  return t * t * (3 - 2 * t)
}

// Follow each card from its index in the old stack to its index in the new one.
// Only the outer layers of a flush packet and the falling cards need drawing.
export function poses(pass, t, width, height, back) {
  const split = ease(t / 0.22)
  const straighten = ease((t - 0.81) / 0.19)
  // On narrow screens separate the halves diagonally so that the two
  // packets and a rotating corner fit without shrinking the whole deck.
  const portrait = width / height < 1.35
  const flush = Math.min(width * 0.49, height * 0.53, 400)
  const open = Math.min(width / (portrait ? 2.74 : 3.72), height / (portrait ? 2.9 : 2.035), 390)
  const size = flush + (open - flush) * split * (1 - straighten)
  const squeeze = straighten === 1 ? 0 : Math.sin(Math.PI * straighten)
  const tension = ease((t - 0.125) / 0.19)
  // The lower edges must clear the live pass counter even with 78 cards.
  const thickness = size * 0.00073
  const layers = []
  let turningTop = false
  const top = { '-1': -1, 1: -1, 0: -1 }
  for (let i = pass.length - 1; i >= 0; i--) {
    const { card, from, side, rank, turn } = pass[i]
    // A fraction of one card's interval, so neighbours can never overtake.
    const variation = Math.sin(card.number * 5.18 + rank * 0.67)
    const releaseAt = releaseStart + (i + variation * 0.22) * releaseSpan / pass.length
    const release = ease((t - releaseAt) / 0.12)
    const rotation = turn ? ease((t - 0.135) / Math.min(0.37, releaseAt - 0.135)) : 0
    // Show the sweep of the packet while it lifts, then square every back
    // the same way. Only the cards themselves retain the actual half-turn.
    const raised = rotation === 1 ? 0 : Math.sin(rotation * Math.PI)
    const angle = (turn || 0) * raised * Math.PI / 2
    const falling = release === 1 ? 0 : Math.sin(release * Math.PI)
    const group = release === 1 ? 0 : side
    if (top[group] < 0) top[group] = i
    const movingLayer = release > 0 && release < 1 && (i % 3 === 0 || i === top[group])
    const visibleTurn = turn && !turningTop && rotation > 0 && rotation < 1
    if (visibleTurn) turningTop = true
    if (top[group] !== i && i % 12 !== 0 && !movingLayer && !visibleTurn) continue
    const bank = split * (1 - release)
    const level = from * (1 - split) + rank * bank + i * release
    const loose = release * (1 - straighten)
    const splitX = portrait ? 0.47 - raised * 0.28 : 0.71 + raised * 0.07
    const separation = splitX * bank + (0.216 + variation * 0.015) * loose - squeeze * 0.026
    const splitY = portrait ? side * bank * 0.29 : 0
    const depth = thickness * (pass.length - 1 - level)
    const tilt = side * (bank * (0.135 + 0.15 * tension) + falling * 0.18 + raised * 0.19)
    layers.push({
      id: card.number, x: width / 2 + side * size * separation + depth * 0.18,
      y: height / 2 + depth - size * (0.052 * bank + 0.037 * falling + raised * 0.068 + variation * loose * 0.009 + splitY),
      a: angle + side * (0.082 * bank + 0.026 * loose) + variation * (0.009 * loose + 0.014 * falling),
      lift: bank * 0.6 + falling * 0.48 + raised * 0.68 + squeeze * 0.06, tilt,
      bend: Math.max(0, bank * 0.13 * tension - falling * 0.043) + squeeze * 0.035, size, flip: 0,
      castShadow: top[group] === i || visibleTurn || (release === 0 && rank === 0),
      z: visibleTurn ? 3 * pass.length + i : t < 0.22 ? from : release < 1 ? pass.length + i : i, url: back,
    })
  }
  return layers
}

