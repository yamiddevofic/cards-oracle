import { clamp, follow } from '../scene/physics.js'
import { inner, rim, wall } from './deckPlaces.js'

// The slip of paper in front of the closed chest is a rigid body: a thin plate
// with weight, inertia and Coulomb friction against the cloth. Everything is
// worked out per unit of mass, in pixels and seconds; a deck is 70 mm wide, so
// that gravity is the real one at any size of the table.
// The steps are so short that not even a quick hand gets it inside the wood.
const step = 1 / 2400
const cloth = 0.45 // Paper on cloth.
const edge = 0.3 // The edge of the paper against wood, wax and stone.
const bounce = 0.08
const raised = 0.012 // Metres that two fingers lift it.
const pad = 0.008 // Radius of a fingertip.
const terminal = 1.5 // Metres per second of a paper that falls flat.
const reachable = 4 // Metres per second of a very quick hand.
const strength = 22 // The pull of the fingers, in times its weight.

export const gravity = metre => 9.81 * metre

// Where it waits: on the cloth before the chest, a little crooked.
export function noteSeat(width, height, { y, unit }, deck) {
  const start = y + unit * 0.98, free = height - start
  const wide = Math.min(300, width * 0.68, free * 1.36)
  const high = wide * 0.64
  // In the middle of the cloth that the chest leaves, but not far from it.
  return { wide, high, metre: deck / 0.07, x: width / 2 + wide * 0.03, y: start + high * 0.54 + Math.min(unit * 0.5, Math.max(0, free - high * 1.1) / 2), a: -0.055 }
}

// The chest seen from above, with its plinth. Drawn flat it stands up instead.
export function chestBox({ x, y, unit }, flat) {
  const half = unit * (inner.wide / 2 + wall + 0.06)
  const deep = unit * (flat ? (inner.deep + rim) / 2 : inner.deep / 2 + wall + 0.06)
  return { left: x - half, right: x + half, top: y - deep, bottom: y + deep }
}

// `z` is the height of the point that is held, or was held last. `drop` lets it
// fall on the table from the first moment.
export const laidNote = (seat, drop = 0) => ({ x: seat.x, y: seat.y, a: seat.a, vx: 0, vy: 0, spin: 0, z: drop * seat.metre, rise: 0, grip: [0, 0], age: 0 })

const turned = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]

// Which point of the paper is under the finger.
export const grip = (note, point) => turned(point.x - note.x, point.y - note.y, -note.a)

// Held by a point that is not its middle, a plate rests on the opposite edge.
// The balance of moments says how much of its weight the cloth still carries.
// A fingertip has some width, so near the middle it can hold it level. Higher
// than two fingers' width, the whole sheet is in the air.
export function pose(note, { wide, high, metre }) {
  const [gx, gy] = note.grip
  const far = Math.hypot(gx, gy)
  const [ux, uy] = far > 1e-6 ? [gx / far, gy / far] : [1, 0]
  const behind = Math.abs(ux) * wide / 2 + Math.abs(uy) * high / 2
  const lever = Math.min(1, far / (pad * metre))
  const low = Math.min(note.z, raised * metre * 1.02), free = note.z - low
  const share = lever * far / (behind + far)
  const [wx, wy] = turned(ux, uy, note.a)
  return { ux, uy, behind, lever, free, share: free ? 0 : share, height: free + low * (1 - share), slope: Math.atan(lever * low / (behind + far)), axis: [wy, -wx] }
}

// How far a point of the table is from the paper, if its middle were at `x, y`.
export function gapTo(point, { x, y, a }, { wide, high }) {
  const [px, py] = turned(point.x - x, point.y - y, -a)
  return Math.hypot(Math.max(0, Math.abs(px) - wide / 2), Math.max(0, Math.abs(py) - high / 2))
}

// Nobody drags a paper through a candle or a crystal: the hand lifts it over.
// `under` tells which point of the table is below the fingers at each height.
export function reachOver(note, things, seat, under) {
  const [hx, hy] = turned(...note.grip, note.a)
  return things.reduce((most, thing) => {
    const high = thing.flame || thing.top * 1.15
    const { x, y } = under(high)
    const gap = gapTo(thing, { x: x - hx, y: y - hy, a: note.a }, seat)
    return Math.max(most, high * clamp(1.6 - Math.max(0, gap - (thing.flame ? 0 : thing.r)) / thing.u))
  }, raised * seat.metre)
}

// The flame that is touching the paper, if any: it goes up from the wick.
export function flameAt(note, things, seat) {
  const { height } = pose(note, seat)
  return things.find(thing => thing.flame && height > thing.top * 0.9 && height < thing.top + thing.u * 2.2 && gapTo(thing, note, seat) < thing.u * 0.3)
}

const grid = [-0.4, -0.2, 0, 0.2, 0.4].flatMap(i => [-0.4, -0.2, 0, 0.2, 0.4].map(j => [i, j]))
const corners = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]

// Where the paper touches something: the point, the way out and how deep.
function touching(note, { bounds, box, things = [], seat }, held) {
  const { wide, high } = seat
  const found = []
  const hit = (x, y, nx, ny, deep) => found.push({ x: x - note.x, y: y - note.y, nx, ny, deep, push: 0, rub: 0 })
  const points = corners.map(([i, j]) => {
    const [dx, dy] = turned(i * wide, j * high, note.a)
    return [note.x + dx, note.y + dy]
  })
  // In the hand it may hang over the edge of the table. Alone, its middle stays
  // on it, so that there is always something to pick it up by; on a phone, as
  // much as the chest leaves room for.
  const half = Math.hypot(wide, high) / 2
  if (!held) {
    const { x, y } = note
    const reach = Math.max(...points.map(([px]) => Math.abs(px - x))) + 1
    const first = Math.min(bounds.left, box.left - reach), final = Math.max(bounds.right, box.right + reach)
    if (x < first) hit(x, y, 1, 0, first - x)
    if (x > final) hit(x, y, -1, 0, x - final)
    if (y < bounds.top) hit(x, y, 0, 1, bounds.top - y)
    if (y > bounds.bottom) hit(x, y, 0, -1, y - bounds.bottom)
  }
  // Two boxes are apart if one of their sides separates them. If none does, the
  // way out is the shortest. Alone, it never ends up behind the chest.
  const wood = [[box.left, box.top], [box.right, box.top], [box.right, box.bottom], [box.left, box.bottom]]
  const [cx, cy] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2]
  const near = Math.hypot(note.x - clamp(note.x, box.left, box.right), note.y - clamp(note.y, box.top, box.bottom)) < half
  let way = null
  for (const angle of near ? [0, Math.PI / 2, note.a, note.a + Math.PI / 2] : []) {
    let nx = Math.cos(angle), ny = Math.sin(angle)
    if ((note.x - cx) * nx + (note.y - cy) * ny < 0) { nx = -nx; ny = -ny }
    const edge = Math.max(...wood.map(([x, y]) => x * nx + y * ny)), start = Math.min(...points.map(([x, y]) => x * nx + y * ny))
    if (edge <= start) { way = null; break }
    if ((held || ny > -0.5) && (!way || edge - start < way.deep)) way = { nx, ny, edge, start, deep: edge - start }
  }
  if (way) {
    const { nx, ny, edge, start } = way
    for (const [x, y] of points) if (edge - x * nx - y * ny > 0 && x > box.left - 1 && x < box.right + 1 && y > box.top - 1 && y < box.bottom + 1) hit(x, y, nx, ny, edge - x * nx - y * ny)
    for (const [x, y] of wood) if (x * nx + y * ny > start && !gapTo({ x, y }, note, seat)) hit(x, y, nx, ny, x * nx + y * ny - start)
  }
  const { height } = pose(note, seat)
  for (const { x: px, y: py, r, top } of held ? [] : things) {
    if (height > top) continue
    const [lx, ly] = grip(note, { x: px, y: py })
    const cx = clamp(lx, -wide / 2, wide / 2), cy = clamp(ly, -high / 2, high / 2)
    let nx = cx - lx, ny = cy - ly, deep
    const gap = Math.hypot(nx, ny)
    if (gap > r) continue
    if (gap > 1e-9) { nx /= gap; ny /= gap; deep = r - gap } else {
      // Its middle is under the paper: the nearest side is the way out.
      const sx = wide / 2 - Math.abs(lx), sy = high / 2 - Math.abs(ly)
      ;[nx, ny] = sx < sy ? [-Math.sign(lx) || 1, 0] : [0, -Math.sign(ly) || 1]
      deep = Math.min(sx, sy) + r
    }
    const [wx, wy] = turned(nx, ny, note.a), [qx, qy] = turned(cx, cy, note.a)
    hit(note.x + qx, note.y + qy, wx, wy, deep)
  }
  return found
}

// How much of the weight on the cloth goes to each point of the grid.
const even = grid.map(() => 1 / grid.length)
let last = {}
function footing(held, { wide, high }, ux, uy, behind) {
  if (last.held !== held || last.wide !== wide) {
    const weights = grid.map(([i, j]) => Math.exp(-(i * wide * ux + j * high * uy + behind) / (0.08 * wide)))
    const total = weights.reduce((a, b) => a + b)
    last = { held, wide, weights: weights.map(weight => weight / total) }
  }
  return last.weights
}

function advance(note, hand, dt, room) {
  const { seat } = room
  const { wide, high, metre } = seat
  const g = gravity(metre)
  const inertia = (wide ** 2 + high ** 2) / 12
  const { ux, uy, behind, lever, share, free } = pose(note, seat)
  const aloft = note.z > 0
  const push = (x, y, jx, jy) => {
    note.vx += jx
    note.vy += jy
    note.spin += (x * jy - y * jx) / inertia
  }

  // Friction, shared out among the points that touch the cloth. Lying flat
  // they all do; lifted, only those of the edge that still rests on it.
  // While it falls that edge is a hinge, which carries a quarter of the weight.
  const load = !aloft ? 1 : free ? 0 : hand ? share : lever * 0.25
  if (load) {
    const weights = aloft ? footing(note.grip, seat, ux, uy, behind) : even
    const most = cloth * g * dt
    const rubs = grid.map(([i, j], k) => {
      const [x, y] = turned(i * wide, j * high, note.a)
      const vx = note.vx - note.spin * y, vy = note.vy + note.spin * x
      const pull = most * load * weights[k] / Math.max(Math.hypot(vx, vy), most)
      return [x, y, -vx * pull, -vy * pull]
    })
    for (const rub of rubs) push(...rub)
  }

  // The fingers pull from one point, with a strength that has a limit, and the
  // paper turns under them unless their own friction can hold it.
  const [hx, hy] = turned(...note.grip, note.a)
  const pull = { x: 0, y: 0 }, limit = strength * g * dt
  let goal
  if (hand) {
    const held = 2 * g * 0.5 * pad * metre * 2 / 3 / inertia * dt
    note.spin -= clamp(note.spin, -held, held)
    const ex = hand.x - note.x - hx, ey = hand.y - note.y - hy
    goal = [hand.vx + ex * 120, hand.vy + ey * 120]
    const speed = Math.hypot(...goal), top = reachable * metre
    if (speed > top) goal = goal.map(v => v * top / speed)
  }
  const contacts = touching(note, room, !!hand)
  for (const c of contacts) c.back = bounce * Math.max(0, -((note.vx - note.spin * c.y) * c.nx + (note.vy + note.spin * c.x) * c.ny) - g * dt * 4)
  for (let pass = 0; pass < (contacts.length ? 10 : 1); pass++) {
    if (goal) {
      // Mass seen from the point that is held: a 2 × 2 matrix, inverted.
      const a = 1 + hy * hy / inertia, b = -hx * hy / inertia, d = 1 + hx * hx / inertia
      const dx = goal[0] - (note.vx - note.spin * hy), dy = goal[1] - (note.vy + note.spin * hx)
      const area = a * d - b * b
      let x = pull.x + (d * dx - b * dy) / area, y = pull.y + (a * dy - b * dx) / area
      const size = Math.hypot(x, y)
      if (size > limit) { x *= limit / size; y *= limit / size }
      push(hx, hy, x - pull.x, y - pull.y)
      Object.assign(pull, { x, y })
    }
    for (const c of contacts) {
      const along = (nx, ny) => (note.vx - note.spin * c.y) * nx + (note.vy + note.spin * c.x) * ny
      const mass = (nx, ny) => 1 / (1 + (c.x * ny - c.y * nx) ** 2 / inertia)
      const normal = Math.max(0, c.push + (c.back - along(c.nx, c.ny)) * mass(c.nx, c.ny))
      push(c.x, c.y, (normal - c.push) * c.nx, (normal - c.push) * c.ny)
      c.push = normal
      const rub = clamp(c.rub - along(-c.ny, c.nx) * mass(-c.ny, c.nx), -edge * normal, edge * normal)
      push(c.x, c.y, (rub - c.rub) * -c.ny, (rub - c.rub) * c.nx)
      c.rub = rub
    }
  }
  note.x += note.vx * dt
  note.y += note.vy * dt
  note.a += note.spin * dt
  for (const { nx, ny, deep } of contacts) {
    const out = Math.min(0.5, Math.max(0, deep - 0.2) * 0.3)
    note.x += nx * out
    note.y += ny * out
  }

  if (!hand && aloft) {
    // Level it falls freely; from one edge it swings down like a lid.
    const fall = free ? 1 : (1 - lever) + lever * 0.75 * (behind + Math.hypot(...note.grip)) / behind
    note.rise -= g * (fall - (note.rise / (terminal * metre)) ** 2) * dt
    note.z += note.rise * dt
    if (note.z <= 0) {
      Object.assign(note, { z: 0, rise: 0 })
      note.landed = true
    }
  }
  // Below what friction stops in one instant, it is at rest.
  if (!hand && !note.z && !contacts.some(c => c.deep > 0.5) && Math.hypot(note.vx, note.vy) + Math.abs(note.spin) * wide / 2 < cloth * g * dt * 1.5) Object.assign(note, { vx: 0, vy: 0, spin: 0 })
  return contacts
}

// The hand does not go through the wood either: it slides along the side of the
// chest that it came to, until the finger is out again.
function outside(note, hand, { left, right, top, bottom }) {
  const { x, y } = hand, before = note.last || hand
  if (x <= left || x >= right || y <= top || y >= bottom) {
    note.side = null
    return hand
  }
  note.side ??= before.y >= bottom ? { y: bottom } : before.x <= left ? { x: left } : before.x >= right ? { x: right } : before.y <= top ? { y: top } : { y: bottom }
  return { ...hand, ...note.side }
}

// `hand` is null, or the point of the table where the finger is, and how high
// it has to `lift` the paper. Returns
// whether the paper is still moving.
export function movePaper(note, finger, dt, room) {
  const hand = finger && outside(note, finger, room.box)
  const { seat, reduced } = room
  if (hand && dt) {
    if (reduced) note.z = hand.lift > raised * seat.metre * 1.1 ? hand.lift : 0
    else {
      const lift = { value: note.z / seat.metre, speed: note.rise / seat.metre }
      follow(lift, (hand.lift || raised * seat.metre) / seat.metre, dt, 22, 0.00001)
      note.z = lift.value * seat.metre
      note.rise = lift.speed * seat.metre
    }
  }
  if (!hand) note.last = null
  const steps = Math.max(1, Math.round(dt / step))
  // The hand goes on between two readings of the screen, instead of jumping.
  const from = note.last || hand
  if (dt) {
    for (let i = 1; i <= steps; i++) {
      advance(note, hand && {
        x: from.x + (hand.x - from.x) * i / steps, y: from.y + (hand.y - from.y) * i / steps,
        vx: (hand.x - from.x) / dt, vy: (hand.y - from.y) / dt,
      }, dt / steps, room)
    }
    if (hand) note.last = { x: hand.x, y: hand.y }
    if (reduced && !hand) Object.assign(note, { vx: 0, vy: 0, spin: 0, z: 0, rise: 0 })
  }
  return !!hand || !!(note.z || note.vx || note.vy || note.spin) || touching(note, room, false).some(c => c.deep > 0.5)
}

// The lid goes up and the air of the chest takes the paper off the table. The
// drag of each part of it follows the wind there. Returns whether it is in sight.
export function blowAway(note, dt, { bounds, chest, seat }) {
  const { wide, high, metre } = seat
  const inertia = (wide ** 2 + high ** 2) / 12
  const steps = Math.max(1, Math.round(dt / step)), h = dt / steps
  note.age += dt
  for (let i = 0; i < steps && dt; i++) {
    const { vx, vy, spin } = note
    for (const [i, j] of grid) {
      const [x, y] = turned(i * wide, j * high, note.a)
      const dx = note.x + x - chest.x, dy = note.y + y - chest.y
      const wind = 2.4 * metre / (Math.hypot(dx, dy) || 1)
      const fx = (dx * wind - vx + spin * y) * 3 * h / grid.length, fy = (dy * wind - vy - spin * x) * 3 * h / grid.length
      note.vx += fx
      note.vy += fy
      note.spin += (x * fy - y * fx) / inertia
    }
    note.x += note.vx * h
    note.y += note.vy * h
    note.a += note.spin * h
    note.z += (0.03 * metre - note.z) * 6 * h
  }
  const out = Math.hypot(wide, high)
  return note.age < 1.6 && note.x > bounds.left - out && note.x < bounds.right + out && note.y > bounds.top - out && note.y < bounds.bottom + out * 1.4
}
