// Positions are in CSS pixels. The resting position also serves as the hit
// area, even when the illustrated card has lifted away from the fan.
const channels = ['x', 'y', 'size', 'a', 'lift', 'tilt', 'bend', 'flip', 'opacity']
const smooth = t => t * t * (3 - 2 * t)
const clamp = t => Math.max(0, Math.min(t, 1))
export const dealInterval = count => Math.min(145, 1400 / Math.max(1, count - 1))

export function restingPose(seat, card, zone, index, back, open) {
  // A very slight, repeatable skew. No randomness enters the deal or the draw loop.
  const skew = zone === 'fan' ? Math.sin(card.number * 5.31) * 0.003 : 0
  return {
    ...seat, id: card.number, zone, a: seat.a + skew, z: index + (zone === 'fan' ? 0 : 100),
    // Reversal belongs to the printed face. Never rotate the back, even if
    // its illustration looks almost symmetric (e.g. the roses in Fenestra).
    url: open ? card.image : back, inverted: open && !!card.inverted, flip: open ? 1 : 0,
    lift: 0, tilt: 0, bend: 0, opacity: 1,
  }
}

export function raisedPose(seat, setup, reduced) {
  const reading = seat.zone === 'read'
  const offset = reduced ? 0 : seat.size * (reading ? 0.045 : setup ? 0.115 : 0.235)
  return {
    ...seat, x: seat.x + Math.sin(seat.a) * offset, y: seat.y - Math.cos(seat.a) * offset,
    lift: reduced ? 0.25 : reading ? 0.56 : 1, z: setup ? seat.z : 200,
    size: seat.size * (reduced ? 1 : reading ? 1.012 : 1.035),
    tilt: reduced ? 0 : Math.sin(seat.a) * 0.12 - 0.026, bend: reduced ? 0 : 0.028,
  }
}

// One track per physical card. Crossing another hit area or dealing a second
// card must not restart a flight or a flip already in progress.
export function transition(previous, to, now, { width, height, reduced, index, count, dx = 0, dy = 0 }) {
  const old = previous?.to
  if (!reduced && !dx && !dy && old && old.zone === to.zone && old.url === to.url &&
      old.inverted === to.inverted && old.z === to.z && channels.every(key => old[key] === to[key])) return previous
  let from = previous?.pose
  if (from && (dx || dy)) from = { ...from, x: from.x + dx, y: from.y + dy }
  let kind = 'hover', duration = 175, delay = 0
  if (reduced || (!from && to.zone !== 'fan')) {
    return { pose: to, to }
  } else if (!from) {
    kind = 'spread'
    from = { ...to, a: 0, x: width / 2, y: height / 2, lift: 0, tilt: 0, bend: 0 }
    delay = 155 * index / Math.max(1, count - 1)
    duration = 440
  } else if (to.zone === 'stack' || to.zone === 'away') {
    kind = 'gather'
    duration = to.zone === 'away' ? 385 : 255
    delay = to.zone === 'away' ? 170 : 0
  } else if (from.zone === 'fan' && to.zone === 'dealt') {
    kind = 'deal'
    duration = 455
  } else if (from.zone === 'dealt' && to.zone === 'fan') {
    kind = 'return'
    duration = 375
  } else if (from.flip !== to.flip) {
    kind = 'flip'
    duration = 455
  } else if (from.zone === 'dealt' && to.zone === 'read') {
    kind = 'layout'
    // Always lay the first choice in position one. Bound the total duration
    // for a free spread that can contain the entire deck.
    delay = 90 + index * dealInterval(count)
    duration = 465
  }
  return { from, to, pose: from, kind, start: now + delay, duration }
}

export function poseAt(track, now, back) {
  const { from, to, kind, start, duration } = track
  if (!duration || now >= start + duration) return to
  const t = clamp((now - start) / duration)
  const f = smooth(t)
  const air = Math.sin(Math.PI * f)
  const pose = { ...to }
  for (const key of channels) pose[key] = from[key] + (to[key] - from[key]) * f
  if (kind === 'deal' || kind === 'return' || kind === 'layout') {
    const sign = from.x > to.x ? 1 : -1
    // Pull from the bottom of the gathered stack before lifting over it.
    pose.z = kind === 'layout' && t < 0.26 ? from.z : 300 + to.z
    pose.lift += air * 1.12
    pose.y -= pose.size * (kind === 'layout' ? 0.12 : 0.22) * air
    if (kind === 'layout') pose.x -= Math.min(pose.size * 0.28, from.x * 0.1) * air
    pose.a += sign * air * 0.08
    pose.tilt += sign * air * 0.16
    pose.bend += air * 0.075
    pose.size *= 1 + 0.08 * air
  } else if (kind === 'spread' || kind === 'gather') {
    // Let the outside corners trail the sweep of the packet.
    pose.a = from.a + (to.a - from.a) * smooth(t * t * 0.4 + t * 0.6)
    pose.bend += 0.055 * air
    pose.lift += 0.32 * air
    pose.opacity = from.opacity + (to.opacity - from.opacity) * smooth(clamp((t - 0.5) * 2))
  } else if (kind === 'flip') {
    pose.z = 300 + to.z
    pose.lift += 1.1 * air
    pose.y -= pose.size * 0.047 * air
    pose.size *= 1 + 0.045 * air
    pose.preload = to.url
    if (pose.flip <= 0.5) {
      pose.url = back
      pose.inverted = false
    }
  } else if (kind === 'hover' && from.z === 200 && t < 0.45) {
    pose.z = 199
  }
  return pose
}
