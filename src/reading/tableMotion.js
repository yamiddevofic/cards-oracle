import { carry, clamp, lean, mix, reach, slide, span, thickness, toss } from '../scene/physics.js'

// Positions are in CSS pixels on the table; `h` is the height of the card's
// centre above the cloth. The resting position also serves as the hit area,
// even while the illustrated card is somewhere else.
const channels = ['x', 'y', 'size', 'a', 'h', 'tilt', 'pitch', 'bend', 'glow', 'opacity']
export const dealInterval = count => Math.min(165, 1500 / Math.max(1, count - 1))

export function restingPose(seat, card, zone, index, back, open) {
  // A very slight, repeatable skew. No randomness enters the deal or the draw loop.
  const skew = zone === 'fan' ? Math.sin(card.number * 5.31) * 0.003 : 0
  const { strip, line = 0, ...at } = seat
  const stock = seat.size * thickness
  // Every card of a ribbon leans on the previous one by the same angle.
  const tilt = zone === 'fan' ? lean(strip || 0.2) : 0
  // A row that overlaps the one above lies on top of it, not through it.
  const h = zone === 'fan' ? Math.sin(tilt) * seat.size / 2 + stock + line * (Math.sin(tilt) * seat.size + stock) : zone === 'dealt' ? stock * (index + 0.5) : stock / 2
  return {
    ...at, id: card.number, zone, a: seat.a + skew, z: index + (zone === 'fan' ? 0 : 100),
    // Reversal belongs to the printed face. Never rotate the back, even if
    // its illustration looks almost symmetric (e.g. the roses in Fenestra).
    // A closed card does not carry its face or its orientation to the scene.
    back, url: open ? card.image : back, inverted: open && !!card.inverted, flip: open ? 1 : 0,
    ...(open ? { print: card.image, turned: !!card.inverted } : {}),
    h, tilt, pitch: 0, bend: 0, glow: 0, opacity: 1,
  }
}

// Draw a card out along its own length, still held in place by the ones on
// top. A dealt card is tipped toward the reader by its far edge.
export function raisedPose(seat, reduced) {
  if (reduced) return { ...seat, glow: 1 }
  const reading = seat.zone === 'read'
  const offset = seat.size * (reading ? 0.01 : 0.27)
  return {
    ...seat, x: seat.x + Math.sin(seat.a) * offset, y: seat.y - Math.cos(seat.a) * offset, z: 200, glow: 1,
    h: seat.h + seat.size * (reading ? 0.11 : 0.002), pitch: reading ? 0.12 : 0, bend: reading ? 0.012 : 0,
  }
}

// A place along a row of seats, between two of them if `p` is a fraction.
export function along(seats, p) {
  const i = Math.min(seats.length - 1, Math.max(0, Math.floor(p)))
  const a = seats[i], b = seats[Math.min(seats.length - 1, i + 1)]
  const t = clamp(p - i)
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), a: mix(a.a, b.a, t) }
}

// The hand sweeps the packet over the seats. A card stays with the packet
// until the hand reaches its seat, then friction stops it there.
export function released(hand, seat) {
  const ahead = seat - hand
  return ahead > 1 ? hand : ahead > -1 ? seat - (ahead + 1) ** 2 / 4 : seat
}

// One track per physical card. Crossing another hit area or dealing a second
// card must not restart a flight or a flip already in progress.
export function transition(previous, to, now, { width, height, reduced, index, count, dx = 0, dy = 0, path }) {
  const old = previous?.to
  if (!reduced && !dx && !dy && old && old.zone === to.zone && old.url === to.url &&
      old.inverted === to.inverted && old.z === to.z && channels.every(key => old[key] === to[key])) return previous
  let from = previous?.pose
  if (from && (dx || dy)) from = { ...from, x: from.x + dx, y: from.y + dy }
  let kind = 'hover', duration = 210, delay = 0
  if (reduced || (!from && to.zone !== 'fan')) {
    return { pose: to, to }
  } else if (!from) {
    kind = 'spread'
    from = { ...to, a: 0, x: width / 2, y: height / 2, h: to.size * thickness * (index + 0.5), tilt: 0 }
    duration = 1050
  } else if (to.zone === 'away') {
    kind = 'gather'
    duration = 820
  } else if (from.zone === 'fan' && to.zone === 'dealt') {
    kind = 'deal'
    duration = 640
  } else if (from.zone === 'dealt' && to.zone === 'fan') {
    kind = 'return'
    duration = 560
  } else if (from.flip !== to.flip) {
    kind = 'flip'
    duration = 720
  } else if (from.zone === 'dealt' && to.zone === 'read') {
    kind = 'layout'
    // Always lay the first choice in position one. Bound the total duration
    // for a free spread that can contain the entire deck.
    delay = 90 + index * dealInterval(count)
    duration = 720
  }
  return { from, to, pose: from, kind, start: now + delay, duration, index, count, path }
}

export function poseAt(track, now, back) {
  const { from, to, kind, start, duration, index, count, path } = track
  if (!duration || now >= start + duration) return to
  const t = clamp((now - start) / duration)
  const { size } = to
  const pose = { ...to }
  const blend = (f, keys = channels) => { for (const key of keys) pose[key] = mix(from[key], to[key], f) }

  if (kind === 'deal' || kind === 'return') {
    const f = reach(t)
    blend(f)
    // Out from under its neighbours along its own axis, then over them.
    const outside = kind === 'deal' ? from : to
    const cx = outside.x + Math.sin(outside.a) * size * 0.95, cy = outside.y - Math.cos(outside.a) * size * 0.95
    const u = 1 - f
    pose.x = u * u * from.x + 2 * u * f * cx + f * f * to.x
    pose.y = u * u * from.y + 2 * u * f * cy + f * f * to.y
    const air = carry(t)
    const sign = from.x > to.x ? 1 : -1
    pose.h += size * 0.36 * air
    pose.pitch = 0.2 * air * u
    pose.tilt -= sign * 0.13 * Math.sin(Math.PI * f)
    pose.bend += 0.045 * air
    pose.z = 300 + to.z
  } else if (kind === 'layout') {
    // Dealt with a flick: it skims the cloth, lands and friction stops it.
    const f = slide(t, 0.2)
    blend(f)
    const air = toss(span(t, 0.17, 0.6))
    const sign = from.x > to.x ? 1 : -1
    pose.h = mix(from.h, to.h, Math.min(1, t * 6)) + size * 0.17 * air
    pose.a += sign * 0.42 * f * (1 - f)
    pose.tilt = sign * -0.09 * air
    pose.pitch = 0.07 * air
    pose.bend += 0.03 * air
    pose.z = t < 0.26 ? from.z : 300 + to.z
  } else if (kind === 'spread') {
    if (path?.length > 1) {
      const settle = reach(t / 0.24)
      const hand = reach(span(t, 0.16, 1)) * (count + 1)
      const p = released(hand, index)
      const at = along(path, p)
      for (const key of ['x', 'y', 'a']) pose[key] = mix(from[key], key === 'a' ? at.a + (to.a - path[index].a) * clamp(hand / 2) : at[key], settle)
      // Higher cards ride on the packet until those below have been left.
      pose.h = mix(from.h, to.h + Math.max(0, index - p) * size * thickness, settle)
      pose.tilt = to.tilt * settle
      pose.bend = 0.03 * clamp(index - hand, 0, 1)
    } else blend(reach(t))
  } else if (kind === 'gather') {
    const scoop = reach(t / 0.62)
    if (path?.length > 1) {
      const hand = (1 - scoop) * (count + 1)
      const at = along(path, released(hand, index))
      Object.assign(pose, { x: at.x, y: at.y, a: at.a })
    }
    // Then the whole packet leaves by the reader's edge of the table.
    const leave = slide(span(t, 0.56, 1), 0.7)
    pose.x = mix(pose.x, to.x, leave)
    pose.y = mix(pose.y, to.y, leave)
    pose.a = mix(pose.a, to.a, leave)
    pose.h = mix(from.h, size * thickness * (index + 0.5), scoop)
    pose.tilt = mix(from.tilt, 0, scoop)
    pose.opacity = 1
  } else if (kind === 'flip') {
    const f = reach(t)
    blend(f)
    // Turning a card on the table keeps one long edge against the cloth.
    const turn = Math.sin(Math.PI * f)
    pose.flip = mix(from.flip, to.flip, f)
    pose.h = Math.max(to.h, size * (0.5 * turn + 0.02 * turn))
    pose.bend = 0.055 * turn * Math.cos(Math.PI * f)
    pose.pitch = mix(from.pitch, to.pitch, f) + 0.05 * turn
    pose.z = 300 + to.z
    // Only for the flat fallback, which has a single face per card.
    if (pose.flip <= 0.5) {
      pose.url = back
      pose.inverted = false
    }
  } else {
    blend(reach(t))
    if (from.z === 200 && t < 0.45) pose.z = 199
  }
  return pose
}
