// Motion laws shared by every card on the table. Lengths are fractions of a
// card's width, times are fractions of a movement. Nothing here is random.

// A 70 mm tarot card printed on 0.28 mm stock.
export const thickness = 0.004

export const clamp = (t, min = 0, max = 1) => Math.max(min, Math.min(t, max))
export const mix = (a, b, t) => a + (b - a) * t
export const span = (t, from, to) => clamp((t - from) / (to - from))

// The path of an unhurried hand: the curve with the least change of
// acceleration, starting and stopping at rest.
export const reach = value => {
  const t = clamp(value)
  return t * t * t * (t * (6 * t - 15) + 10)
}

// A push followed by constant (Coulomb) friction against the cloth. Speed
// grows until `release`, then falls in a straight line to zero.
export const slide = (value, release = 0.24) => {
  const t = clamp(value)
  return t < release ? t * t / release : 1 - (1 - t) ** 2 / (1 - release)
}

// Height left during a free fall from rest: gravity, not easing.
export const drop = value => 1 - clamp(value) ** 2

// Height of a tossed card between leaving the hand and touching the cloth.
export const toss = value => {
  const t = clamp(value)
  return 4 * t * (1 - t)
}

// Picked up by the hand, carried, then let go just above its place.
export const carry = (t, lifted = 0.34, released = 0.76) =>
  t < released ? reach(t / lifted) : drop(span(t, released, 1))

// Cards spread in a ribbon lean on the one before them. Two parallel cards
// one thickness apart, `strip` card widths from each other, make this angle.
export const lean = strip => Math.asin(clamp(thickness / Math.max(strip, thickness * 5), 0, 0.2))

// A paper spring: how a card keeps trembling for an instant after landing.
// Semi-implicit Euler stays stable with the uneven steps of a busy device.
export function flex(state, push, dt, stiffness = 1500, damping = 26) {
  const steps = Math.max(1, Math.ceil(dt / 0.006))
  const step = dt / steps
  for (let i = 0; i < steps; i++) {
    state.speed += (push - stiffness * state.bend - damping * state.speed) * step
    state.bend += state.speed * step
  }
  if (Math.abs(state.bend) < 0.0002 && Math.abs(state.speed) < 0.006 && !push) state.bend = state.speed = 0
  return state
}

// Critically damped follower for the camera and other slow, heavy things.
// `rest` is the distance nobody can see: below it the movement is over.
export function follow(state, goal, dt, rate = 5, rest = 0.0004) {
  const offset = state.value - goal
  const push = (state.speed + rate * offset) * dt
  const decay = Math.exp(-rate * dt)
  state.speed = (state.speed - rate * push) * decay
  state.value = goal + (offset + push) * decay
  if (Math.abs(state.value - goal) < rest && Math.abs(state.speed) < rest * 5) {
    state.value = goal
    state.speed = 0
  }
  return state.value !== goal || state.speed !== 0
}
