import { grid, ratio } from '../reading/layout.js'
import { carry, clamp, follow, mix, reach, span, thickness } from '../scene/physics.js'

// What each part of the page does with its cards. A scene receives its box on
// the screen and answers with the place of every card; `card()` gives them the
// weight, so nothing here is an animation with a fixed duration.
const traits = ['x', 'y', 'size', 'a', 'h', 'flip', 'tilt', 'pitch', 'bend']
const pixels = new Set(['x', 'y', 'size', 'h'])

export function card(id, faces, count = 1) {
  const state = Object.fromEntries(traits.map(key => [key, { value: 0, speed: 0 }]))
  let placed = false
  return (box, goal, { dt, still }, rate = 5) => {
    const pose = { id, count, opacity: 1, ...faces }
    let moving = false
    for (const key of traits) {
      const to = goal[key] || 0
      if (!placed || still) Object.assign(state[key], { value: to, speed: 0 })
      else moving = follow(state[key], to, dt, rate, pixels.has(key) ? 0.06 : 0.0006) || moving
      pose[key] = state[key].value
    }
    placed = true
    // A card that turns needs half its width of air below it, and one that
    // travels is carried over the others.
    const { x, y, flip, size } = pose
    const way = Math.hypot((goal.x || 0) - x, (goal.y || 0) - y)
    pose.h += size * 0.54 * Math.sin(Math.PI * clamp(flip)) + Math.min(size * 0.4, way * 0.22)
    pose.x += box.x
    pose.y += box.y
    return { pose, moving }
  }
}

const gather = results => ({ items: results.map(r => r.pose), moving: results.some(r => r.moving) })
const wobble = i => 0.03 * Math.sin(i * 4.1 + 1)

// Ask, cut, discover: one deck that goes through the three steps.
export function ritual({ back, prints }) {
  const piles = [0, 1, 2].map(i => card('pile' + i, { back }, 25))
  const cards = prints.map((print, i) => card('card' + i, { back, print }))
  return (box, env) => {
    const { width: w, height: h } = box
    const step = Math.min(2, Math.floor(env.progress * 3))
    const size = Math.min(w * 0.255, h * 0.4 / ratio * 1.15)
    const thick = size * 0.004 * 25
    const results = piles.map((move, i) => {
      const one = step !== 1
      const small = step === 2 ? 0.72 : 1
      const soloY = step === 0 && h > w * 1.05 ? 0.6 : 0.5 + 0.03 * (i - 1)
      return move(box, {
        x: w / 2 + (one ? wobble(i) * 40 : (i - 1) * size * 1.3), y: step === 2 ? h * 0.2 : h * (one ? soloY : 0.5 + 0.03 * (i - 1)),
        size: size * (step === 0 ? 1.24 : small), a: (one ? 0.6 : 2.4) * wobble(i + 2),
        h: thick * (0.5 + (one ? i : 0)) + (step === 1 && i === 1 ? size * 0.12 : 0),
      }, env, 6.4 - i * 0.6)
    })
    cards.forEach((move, i) => {
      const dealt = step === 2
      results.push(move(box, {
        x: dealt ? w * (1 + 2 * i) / 6 : w / 2 + wobble(1) * 40, y: dealt ? h * 0.68 : h * 0.5,
        size: size * (step === 0 ? 1.24 : 1), a: dealt ? wobble(i) * 0.5 : wobble(4) * 0.6,
        h: dealt ? 0.6 : step === 1 ? 0.4 + i * 0.3 : thick * 3 + 0.5 + i * 0.7, flip: dealt ? 1 : 0,
        tilt: dealt && env.over ? env.at.x * 0.1 : 0,
      }, env, 6.6 - i * 0.8))
    })
    return gather(results)
  }
}

// The card of a reading that was kept, beside its note.
export function keepsake({ print }) {
  const one = card('kept', { back: print })
  return (box, env) => {
    const { width: w, height: h } = box
    const size = Math.min(w * 0.3, h * 0.74 / ratio)
    return gather([one(box, {
      x: w * 0.3, y: h * 0.5, size, a: env.seen ? -0.07 : 0.1, h: 0.8 + (env.over ? size * 0.2 : 0),
      tilt: env.over ? env.at.x * 0.2 : 0,
    }, env, 5)])
  }
}

// Eight decks on the cloth, in two balanced rows. They arrive in one tower and
// the hand deals them from the top to each side in turn. The last one stays.
const sheets = 30
const places = [
  [-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0],
  [-1.5, 1], [-0.5, 1], [0.5, 1], [1.5, 1],
]
const leaving = [0, 7, 3, 4, 2, 5, 1, 6]
const flight = 0.78
const leaves = order => 0.25 + order * 0.2
export const dealt = leaves(leaving.length - 2) + flight

// Every deck, `age` seconds after the hand touches the tower.
export function dealing(w, h, age) {
  const size = Math.min(w * 0.19, h * 0.86 / (2 * ratio + 0.2))
  const thick = size * thickness * sheets
  const seats = places.map(([across, row], i) => ({
    x: w / 2 + across * size * 1.24, y: h * 0.51 + (row - 0.5) * size * (ratio + 0.2), a: wobble(i) * 0.6,
  }))
  const tower = seats[leaving.at(-1)]
  return seats.map((seat, i) => {
    const order = leaving.indexOf(i)
    const level = leaving.length - 1 - order
    const t = level ? span(age, leaves(order), leaves(order) + flight) : 1
    // Lifted off the tower, carried, and let go just over the cloth.
    const u = span(t, 0.12, 0.94)
    const way = reach(u)
    const push = 60 * u * (1 - 3 * u + 2 * u * u)
    return {
      size, thick, x: mix(tower.x, seat.x, way), y: mix(tower.y, seat.y, way), a: mix(tower.a + wobble(i) * 0.5 * Math.sign(level), seat.a, way),
      h: thick / 2 + thick * level * (1 - reach(span(t, 0.6, 0.94))) + size * (0.25 + 0.07 * level) * carry(t),
      // The hand leans the deck toward where it speeds up and holds it back at
      // the end, so that no card slides off.
      tilt: clamp((seat.x - tower.x) / size * push * 0.011, -0.13, 0.13), pitch: clamp((seat.y - tower.y) / size * push * 0.011, -0.13, 0.13),
    }
  })
}

export function decks({ prints }) {
  const lifts = prints.map(() => ({ value: 0, speed: 0 }))
  return (box, env) => {
    const { width: w, height: h } = box
    const age = env.still ? dealt : env.age
    const ready = age >= dealt
    const items = []
    let moving = env.seen && !ready
    const px = (env.at.x + 1) / 2 * w, py = (env.at.y + 1) / 2 * h
    dealing(w, h, age).forEach(({ thick, ...pose }, i) => {
      const { size } = pose
      const dx = (px - pose.x) / size, dy = (py - pose.y) / size
      items.push({ id: 'deck' + i, back: prints[i], count: sheets, opacity: 1, ...pose, x: box.x + pose.x, y: box.y + pose.y })
      // The cover under the pointer rises from its deck to be looked at.
      const chosen = ready && env.over && Math.abs(dx) < 0.62 && Math.abs(dy) < 0.95
      const lift = lifts[i]
      if (env.still) Object.assign(lift, { value: chosen ? 1 : 0, speed: 0 })
      else moving = follow(lift, chosen ? 1 : 0, env.dt, 9, 0.002) || moving
      if (!lift.value) return
      items.push({
        id: 'cover' + i, back: prints[i], count: 1, opacity: 1, size, a: pose.a, ground: false,
        x: box.x + pose.x, y: box.y + pose.y - size * 0.06 * lift.value, h: thick + 0.6 + size * 0.3 * lift.value,
        tilt: clamp(dx, -0.6, 0.6) * 0.34 * lift.value, pitch: clamp(dy, -0.9, 0.9) * 0.16 * lift.value,
      })
    })
    return { items, moving }
  }
}

// A small spread that turns its cards one by one.
export function lesson({ back, prints }, points) {
  const cards = prints.map((print, i) => card('lesson' + i, { back, print }))
  return (box, env) => {
    const { width: w, height: h } = box
    const area = grid(w * 0.8, h * 0.72, points)
    return gather(cards.map((move, i) => {
      const { x, y, size } = area[i]
      const open = env.seen && (env.still || env.age > 0.35 + i * 0.42)
      return move(box, {
        x: open || env.age > 0.1 ? x + w * 0.1 : w / 2, y: y + h * 0.07, size: size * 0.96, a: wobble(i) * 0.6, h: 0.6 + (env.age > 0.1 ? 0 : i), flip: open ? 1 : 0,
      }, env, 6.5)
    }))
  }
}

// The same cards in every spread: they only change places.
export function spreads({ back, prints }, layouts) {
  const cards = prints.map((print, i) => card('spread' + i, { back, print }))
  return (box, env) => {
    const points = layouts[env.active] || layouts[0]
    const { width: w, height: h } = box
    const single = points.length === 1
    const seats = grid(w * 0.88, h * (single ? 0.72 : 0.86), points)
    return gather(cards.map((move, i) => {
      const used = i < points.length && env.seen
      const { x, y, size } = seats[used ? i : 0]
      return move(box, {
        x: x + w * 0.06 + (used ? 0 : wobble(i) * 20), y: y + h * (single ? 0.14 : 0.07), size, a: wobble(i) * (used ? 0.35 : 1),
        h: used ? 12 + i * 0.4 : 0.6 + (cards.length - i) * 0.7, flip: used ? 1 : 0,
      }, env, 7 - i * 0.2)
    }))
  }
}

// Seven decks in a row. Each one is a link that leans toward the pointer.
export function collection({ print }, i) {
  const cover = card('deck' + i, { back: print })
  const rest = card('rest' + i, { back: print }, 30)
  return (box, env) => {
    const { width: w, height: h } = box
    const size = Math.min(w * 0.92, h / ratio * 0.96)
    const thick = size * 0.004 * 30
    const away = env.seen ? 0 : 1
    const seat = { x: w / 2 + away * 90, y: h / 2 + away * 40, size, a: wobble(i) * 0.7 + away * 0.2 }
    return gather([
      rest(box, { ...seat, h: thick / 2 }, env, 5.4 - (i % 7) * 0.32),
      cover(box, {
        ...seat, y: seat.y - (env.over ? size * 0.1 : 0), h: thick + 0.6 + (env.over ? size * 0.3 : 0),
        tilt: env.over ? env.at.x * 0.3 : 0, pitch: env.over ? env.at.y * 0.2 - 0.08 : 0,
      }, env, env.over ? 8 : 5.4 - (i % 7) * 0.32),
    ])
  }
}

// A card in the air, for looking at it closely.
export function portrait({ back, print }) {
  const one = card('portrait', { back, print })
  return (box, env) => {
    const { width: w, height: h } = box
    const size = Math.min(w * 0.5, h * 0.76 / ratio)
    const air = env.still ? 0 : Math.sin(env.now / 1900)
    const { pose, moving } = one(box, {
      x: w / 2, y: h * 0.505, size, h: size * 0.2, flip: env.seen ? 1 : 0,
      tilt: env.pointer.x * 0.24, pitch: env.pointer.y * 0.14, a: mix(-0.05, 0.035, reach(env.pass)),
    }, env, 4.4)
    pose.tilt += air * 0.035
    pose.h += size * 0.012 * air
    return { items: [pose], moving }
  }
}
