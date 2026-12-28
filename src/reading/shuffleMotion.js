import { clamp, drop, mix, reach, span, thickness } from '../scene/physics.js'
import { deckSize } from './packetLayouts.js'

export const passTime = 1340
export const releaseStart = 0.33
export const releaseSpan = 0.36
const fall = 0.07
const apart = 0.2

// Turning a packet round takes its own time: the riffle waits for it with the
// two halves already apart. The hand goes for it while they are still opening.
const turnTime = 900
const early = 0.1
const turns = pass => pass.some(step => step.turn)
const wait = pass => turns(pass) ? turnTime - (apart - early) * passTime : 0
export const lasts = pass => passTime + wait(pass)
export const releaseAfter = pass => releaseStart * passTime + wait(pass)

// `t` is the clock of the riffle and `q` the one of the turn, from 0 to 1.
function clocks(pass, ms) {
  const pause = wait(pass), stop = apart * passTime
  return {
    t: ms <= stop ? ms / passTime : Math.max(stop, ms - pause) / passTime,
    q: pause ? clamp((ms - early * passTime) / turnTime) : 0,
  }
}

// A packet that changes direction is lifted clear of everything, taken to one
// side, turned half a circle over the table and put back where it was.
const held = q => q < 0.64 ? reach(q / 0.26) : q < 0.94 ? mix(1, 0.06, reach(span(q, 0.64, 0.94))) : 0.06 * drop(span(q, 0.94, 1))
const aside = q => reach(span(q, 0.1, 0.44)) - reach(span(q, 0.48, 0.84))
const halfTurn = q => Math.PI * reach(span(q, 0.12, 0.8))

// Follow each card from its index in the old stack to its index in the new one.
// A riffle: cut, square the halves side by side, raise the inner edges with the
// thumbs, let the cards fall one by one, push, arch the bridge and settle.
export function poses(pass, ms, width, height, back) {
  const { t, q } = clocks(pass, ms)
  const size = deckSize(width, height)
  const count = pass.length
  const split = reach(t / apart)
  const thumbs = reach(span(t, apart, 0.32))
  const push = reach(span(t, 0.76, 0.9))
  const bridge = t < 0.99 ? Math.sin(Math.PI * reach(span(t, 0.8, 0.98))) : 0
  const loose = 1 - push
  const packet = pass.filter(step => step.turn)
  const top = packet.at(-1)
  // As far as the packet can go without leaving the table while it turns.
  const out = Math.min(size * 1.16, Math.max(0, width / 2 - size))
  const near = Math.min(size * 0.45, Math.max(0, height / 2 - size))
  return pass.map(({ card, from, side, rank, turn }, i) => {
    // A fraction of one card's interval, so neighbours can never overtake.
    const variation = Math.sin(card.number * 5.18 + rank * 0.67)
    const releaseAt = releaseStart + (i + variation * 0.22) * releaseSpan / count
    const falling = span(t, releaseAt, releaseAt + fall)
    // Gravity: the edge accelerates until it hits the cards below.
    const landed = 1 - drop(falling)
    // The other hand holds up any cards that lie on the packet being turned.
    const over = top && side === top.side && from > top.from
    const raised = turn ? held(q) : over ? held(q) * 1.5 : 0
    const away = turn ? aside(q) : 0
    const lifted = side > 0 ? Math.sin(Math.PI * split) * 0.24 : 0
    const stack = mix(from, rank, split)
    // Until they are pushed home, interleaved cards slope toward the middle.
    const level = mix(stack, mix((i + rank) / 2, i, push), landed)
    const slope = landed * loose
    // It stays the other way round. The backs look the same both ways, and the
    // next riffle starts from zero, so nothing tells which cards are inverted.
    const a = (turn || 0) * halfTurn(q) + side * 0.045 * split * loose + variation * 0.012 * slope
    const tilt = side * Math.asin(Math.min(0.3, Math.max(0, i - rank) * thickness)) * slope + (turn ? side * raised * 0.07 : 0)
    const pitch = turn ? raised * 0.06 : 0
    const cos = Math.cos(a), sin = Math.sin(a)
    const x = width / 2 + side * size * loose * (0.54 * split - 0.112 * landed + variation * 0.01 * landed)
    return {
      id: card.number, back, url: back, size, flip: 0, opacity: 1, count: 1,
      x: mix(x, width / 2 + side * out, away), y: height / 2 - size * loose * variation * 0.012 * landed + near * away, a,
      h: size * (thickness * (level + 0.5) + lifted + raised * 0.34),
      // Those leans belong to the table; the card may be lying the other way.
      tilt: tilt * cos + pitch * sin, pitch: pitch * cos - tilt * sin,
      bend: bridge * 0.085 + (turn ? raised * 0.03 : 0), curl: 0.15 * thumbs * (1 - landed), side: cos < 0 ? -side : side,
      z: t < 0.22 ? from : falling < 1 ? count + i : i, ground: i % 6 === 0 || level < 1,
    }
  })
}
