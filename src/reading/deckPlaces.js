import { clamp, drop, follow, lean, mix, reach, span, thickness } from '../scene/physics.js'
import { along, released } from './tableMotion.js'
import { ratio } from './layout.js'

export const deckOrder = ['rider-waite', 'fenestra', 'egipcio', 'symbolon', 'angel', 'oraculo', 'baraja-espanola']

// The closed chest waits in the middle of the table. Opened, it is pushed to
// the back and the seven decks have the whole cloth for themselves. Once one is
// chosen the others wait inside, and the table belongs to the cards of that one.
// A chest does not change its size: the same one, made for these decks, has to
// fit in both places. `front` is where it waits and `chest` where it ends.
export function deckPlaces(width, height) {
  const tall = width / height < 1.12
  const size = tall ? Math.min(width * 0.208, height / (3.5 * ratio)) : Math.min(width / 8.3, height / (1.72 * ratio), 230)
  const long = size * ratio
  const unit = Math.min(size * 0.9, (height - long * (tall ? 2.5 : 1.16)) / (tall ? 1.92 : 1.84), height * (tall ? 0.185 : 0.148))
  // It stays on the cloth and in sight also with the lid up.
  const chest = { x: width / 2, y: unit * (tall ? 1.1 : 1), unit }
  const front = { ...chest, y: Math.max(chest.y, height * (tall ? 0.36 : 0.34)) }
  const zone = unit * (tall ? 1.92 : 1.84)
  const free = height - zone
  const step = Math.min(size * 1.32, (width - size * 1.2) / 6)
  const sag = tall ? 0 : clamp(free - 1.12 * long, 0, 0.26 * long)
  const rest = Math.max(0, free - (tall ? 2.14 : 1) * long - sag)
  const homes = deckOrder.map((_, i) => {
    const slot = tall ? (i < 4 ? i - 1.5 : i - 5) : i - 3
    const askew = 0.018 * Math.sin(i * 2.3 + 0.4)
    if (!tall) return { x: width / 2 + slot * step, y: zone + rest * 0.8 + long / 2 + sag * (slot / 3) ** 2, size, a: 0.02 * slot + askew }
    // Phones have two rows, of four and three.
    const gap = Math.min(long * 0.24, rest * 0.34)
    return { x: width / 2 + slot * width * (i < 4 ? 0.244 : 0.29), y: zone + (rest - gap) * 0.32 + long * 0.52 + (i < 4 ? 0 : long * 1.08 + gap), size, a: askew }
  })
  const large = tall ? Math.min(width * 0.4, free / (1.4 * ratio)) : Math.min(width / 5, free / (1.3 * ratio), 290)
  const deep = clamp(free - 1.06 * large * ratio, 0.06 * large, (tall ? 0.36 : 0.5) * large * ratio)
  return { homes, chest, front, zone, room: { width, size: large, sag: deep, top: zone + Math.max(0, free - 1.03 * large * ratio - deep) * (tall ? 0.66 : 0.5) } }
}

// The whole deck in one arc in front of the reader, as wide as the table lets.
export function ribbon({ width, size, sag, top }, count) {
  const half = Math.min(width / 2 - size * 0.06, size * 4.5)
  let angle = 0.1, radius = 1
  // The wider the angle, the deeper the arc: open it until it fills its room.
  // All the cards turn around one point, and each one rests on the one before
  // only on its side of it. Those of a real fan never reach that far: past the
  // point they would have to go through each other.
  for (; angle < 0.62; angle += 0.01) {
    const corner = size / 2 * Math.cos(angle) + size * ratio / 2 * Math.sin(angle)
    radius = (half - corner) / Math.sin(angle)
    if (radius * (1 - Math.cos(angle)) > sag) break
    const wider = angle + 0.01, next = (half - size / 2 * Math.cos(wider) - size * ratio / 2 * Math.sin(wider)) / Math.sin(wider)
    if ((next - size * ratio / 2) * Math.cos(wider) - size / 2 * Math.sin(wider) < next * 0.3) break
  }
  const strip = 2 * angle * radius / size / Math.max(1, count - 1)
  // What the arc does not need is shared out above and below it.
  const spare = Math.max(0, sag - radius * (1 - Math.cos(angle))) * 0.45
  return Array.from({ length: count }, (_, i) => {
    const a = (2 * i / Math.max(1, count - 1) - 1) * angle
    return { x: width / 2 + Math.sin(a) * radius, y: top + spare + size * ratio / 2 + radius * (1 - Math.cos(a)), size, a, strip }
  })
}

// How long an unhurried hand takes between two places, in seconds.
export const journey = (home, front) => 0.44 + Math.hypot(home.x - front.x, home.y - front.y) / 1900

// From its place (0) to the end of the arc (1) or back. The deck is lifted,
// turned over in the air, carried level with the others below it, and let go
// just over the cloth.
// `pace` is the speed of `t`: the hand leans the deck toward where it speeds
// up, and against it when it brakes, so that no card slides off.
export function carried(home, front, t, pace = 0) {
  const f = clamp(t)
  const g = reach(span(f, 0.07, 0.95))
  const u = span(f, 0.07, 0.95)
  const push = 60 * u * (1 - 3 * u + 2 * u * u) * pace * pace / 1000
  // Going back the same path is walked in the other direction.
  const s = pace < 0 ? 1 - f : f
  const air = s < 0.66 ? reach(s / 0.34) : s < 0.93 ? mix(1, 0.055, reach(span(s, 0.66, 0.93))) : 0.055 * drop(span(s, 0.93, 1))
  const dx = front.x - home.x, dy = front.y - home.y
  const size = mix(home.size, front.size, g)
  return {
    x: mix(home.x, front.x, g), y: mix(home.y, front.y, g), size, a: mix(home.a, front.a, g),
    // Face up at home, so that it can be told apart, and face down in front.
    flip: 1 - reach(span(f, 0.2, 0.76)),
    air: air * home.size * (pace < 0 ? 0.68 : 0.8),
    tilt: clamp(dx * push * 0.022, -0.17, 0.17), pitch: clamp(dy * push * 0.022, -0.17, 0.17),
  }
}

// The chest, in units of the width that a deck has inside it. The decks lie in
// two piles, turned sideways: a finger of air around them, and room for the
// seven. The tallest pile goes up into the arch of the lid.
export const inner = { wide: 3.62, deep: 1.16, floor: 0.2 }
export const wall = 0.075
export const rim = 1.28
const across = 0.905

export function berth({ x, y, unit }, slot) {
  return { x: x + (slot % 2 ? 1 : -1) * across * unit, y, size: unit }
}

// From its place on the cloth (0) to its pile in the chest (1). The hand lifts
// it, turns it sideways on the way, holds it over its pile and lowers it.
// `below` is how many cards are already in that pile.
export function stowed(home, chest, slot, t, count, below = 0) {
  const f = clamp(t)
  const seat = berth(chest, slot)
  const go = reach(span(f, 0.12, 0.68))
  const size = mix(home.size, seat.size, go)
  const lying = home.size * thickness * count / 2
  const above = chest.unit * (rim + 0.2) + home.size * thickness * count / 2
  const inside = chest.unit * (inner.floor + thickness * (below + count / 2))
  return {
    x: mix(home.x, seat.x, go), y: mix(home.y, seat.y, go), size, a: mix(home.a, slot % 2 ? Math.PI / 2 : -Math.PI / 2, reach(span(f, 0.14, 0.62))), flip: 1,
    pitch: 0, tilt: 0,
    h: mix(mix(lying, above, reach(span(f, 0, 0.42))), inside, reach(span(f, 0.66, 1))),
  }
}

// The closed chest is pushed along the cloth by a hand, which lets it go; then
// only friction acts and it stops by itself. `way` goes from the front (0) to
// the back (1), `far` is the length of the way in metres. Returns whether it
// still moves.
const drag = 0.34 * 9.81 // Wood and brass on cloth.
const shove = 1.1 // Metres per second squared, over what friction takes.
export function pushed(box, goal, far, dt) {
  if (box.value === goal && !box.speed) return false
  if (far < 0.001) return Object.assign(box, { value: goal, speed: 0 }), false
  const way = Math.sign(goal - box.value) || 1
  let time = dt
  while (time > 0) {
    const h = Math.min(time, 1 / 480), left = Math.abs(goal - box.value) * far
    const speed = Math.abs(box.speed) * far
    // It is let go where friction alone takes it to its place.
    const next = speed * speed / (2 * drag) < left ? speed + shove * h : speed - drag * h
    if (next <= 0 || left < 0.0004) return Object.assign(box, { value: goal, speed: 0 }), false
    box.speed = way * next / far
    box.value += box.speed * h
    if ((goal - box.value) * way <= 0) return Object.assign(box, { value: goal, speed: 0 }), false
    time -= h
  }
  return true
}

// The lid is raised by the hand and let go to close: it falls faster the lower
// it is, and knocks once more before it rests. Returns whether it moves.
export function swing(lid, open, dt) {
  if (open) return follow(lid, 1, dt, 6.5, 0.002)
  if (!lid.value && !lid.speed) return false
  // Leaning back past its balance, it first needs a push.
  lid.speed -= (lid.value > 0.75 ? 5 : 6 + 9 * (1 - lid.value)) * dt
  lid.value += lid.speed * dt
  if (lid.value > 0) return true
  lid.value = 0
  lid.speed = lid.speed < -1.2 ? -lid.speed * 0.2 : 0
  return !!lid.speed
}

// One sweep of the hand along the arc. Every card rides on the packet until the
// hand passes over its seat; there the cloth holds it back and it stays, leaning
// on the one before. Played backwards, the hand gathers them again.
export function swept(seats, open) {
  const hand = reach(open) * (seats.length + 1)
  return seats.map((seat, i) => {
    const p = released(hand, i)
    const { x, y, a } = along(seats, p)
    // The packet lies on the cards already left, and leans as they do.
    const tilt = lean(seat.strip) * clamp(hand / 2)
    const { size } = seat
    return {
      x, y, a, size, tilt, h: Math.sin(tilt) * size / 2 + size * thickness * (0.6 + Math.max(0, i - p)),
      bend: 0.02 * clamp(i - hand) * Math.min(1, hand),
    }
  })
}
