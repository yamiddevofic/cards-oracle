// Every sound of the table is made here, from what each gesture does to the
// paper, the cloth and the wood. `score` writes it down as a list of strokes,
// and `sound` plays them. There are four kinds of stroke:
//   · snap: the edge of a card let go, short and bright;
//   · slide: paper over paper or cloth, brighter the faster it goes;
//   · thud: something with weight that lands on the padded table;
//   · knock: wood against wood, which rings at its own pitches.
// A heavier deck sounds lower and longer than a single card.
const clamp = (n, low, high) => Math.max(low, Math.min(high, n))
const weigh = mass => clamp((mass || 1) / 78, 0.013, 1)
const thud = (at, mass, gain = 1) => ({ kind: 'thud', at, gain: (0.16 + 0.34 * Math.sqrt(weigh(mass))) * gain, pitch: 150 - 72 * Math.sqrt(weigh(mass)), lasts: 0.05 + 0.09 * weigh(mass) })
const slide = (at, lasts, gain, from, to, pan = 0, way = 0) => ({ kind: 'slide', at, lasts, gain, from, to, pan, way })
const snap = (at, gain, pitch, pan = 0) => ({ kind: 'snap', at, gain, pitch, pan })

const gestures = {
  // One card leaves the fan: a finger pulls it over the others.
  pick: () => [slide(0, 0.16, 0.15, 1500, 3100), snap(0.13, 0.1, 2700)],
  // It turns over in the air and its edge touches the cloth.
  turn: () => [slide(0, 0.1, 0.07, 2300, 3300), snap(0.05, 0.13, 3200), thud(0.3, 1, 0.8), snap(0.302, 0.07, 1900)],
  back: () => [slide(0, 0.2, 0.12, 2700, 1300), thud(0.19, 1, 0.7)],
  lift: ({ mass }) => [slide(0, 0.12, 0.05 + 0.05 * weigh(mass), 700, 1500)],
  place: ({ mass, delay = 0 }) => [thud(delay, mass), slide(delay + 0.004, 0.07, 0.05 * weigh(mass) + 0.02, 1100, 600)],
  // The hand sweeps along the arc. Each card clicks as it is left behind; the
  // hand starts and ends at rest, so the clicks crowd in the middle.
  spread: ({ count = 78 }) => sweep(count, 1.05, -1, 0.1),
  gather: ({ count = 78 }) => [...sweep(count, 0.4, 1, 0.12), thud(0.4, count, 0.8)],
  // The deck is parted: one half slides off and is put down.
  cut: () => [slide(0, 0.16, 0.15, 900, 1700), thud(0.3, 26), thud(0.42, 26, 0.8), slide(0.16, 0.2, 0.08, 1200, 700)],
  // Two halves let go by the thumbs, and the bridge that joins them.
  riffle: ({ count = 40, start = 0, lasts = 0.48, skip = 0 }) => {
    const falls = Array.from({ length: count }, (_, i) => {
      const u = i / Math.max(1, count - 1)
      // They leave the thumbs one by one, never exactly on time.
      return snap(start + lasts * u + 0.004 * Math.sin(i * 7.7), 0.05 + 0.05 * u, 1700 + 900 * u + 260 * Math.sin(i * 3.1), i % 2 ? 0.16 : -0.16)
    }).filter(stroke => stroke.at >= skip)
    const end = start + lasts
    const bridge = Array.from({ length: 16 }, (_, i) => snap(end + 0.16 + 0.17 * (i / 15) ** 0.8, 0.045 * (1 - i / 22), 2500 - 60 * i))
    return [...falls, slide(end + 0.05, 0.16, 0.08, 800, 1500), ...bridge, thud(end + 0.36, 60, 0.7)].filter(stroke => stroke.at >= skip)
  },
  // One card after another, each sliding to its place.
  deal: ({ count = 1, every = 0.1, delay = 0 }) => Array.from({ length: Math.min(count, 26) }, (_, i) => {
    const at = delay + i * every, pan = 0.4 * Math.sin(i * 2.2)
    return [slide(at, 0.13, 0.11, 1300 + 200 * Math.sin(i * 1.7), 2500, pan), thud(at + 0.13, 1, 0.65)]
  }).flat(),
  // The chest pushed along the cloth, with its feet dragging the folds.
  push: ({ lasts = 0.5 }) => [thud(0, 78, 0.35), slide(0, lasts, 0.17, 260, 620), slide(0.04, lasts * 0.8, 0.07, 700, 300), { kind: 'knock', at: lasts, gain: 0.07, pitch: 140, lasts: 0.09 }],
  // Old hinges, then the lid at rest; and the lid let go.
  lid: () => [...[0, 0.05, 0.11, 0.19, 0.28].map((at, i) => ({ kind: 'knock', at, gain: 0.022 + 0.006 * (i % 2), pitch: 620 + 85 * i, lasts: 0.03 })), { kind: 'knock', at: 0.42, gain: 0.08, pitch: 210, lasts: 0.09 }],
  shut: () => [{ kind: 'knock', at: 0, gain: 0.36, pitch: 158, lasts: 0.17 }, thud(0, 78, 0.6), { kind: 'knock', at: 0.09, gain: 0.06, pitch: 176, lasts: 0.07 }],
  stow: ({ mass }) => [slide(0, 0.1, 0.06, 1000, 600), { kind: 'knock', at: 0.05, gain: 0.05 + 0.08 * weigh(mass), pitch: 235 - 40 * weigh(mass), lasts: 0.07 }, thud(0.05, mass, 0.5)],
  // Paper that catches fire: a breath, and fibres that crackle until it is ash.
  burn: () => [slide(0, 0.5, 0.13, 420, 1500), slide(0.35, 3.4, 0.07, 1300, 700), ...Array.from({ length: 46 }, (_, i) =>
    snap(0.12 + 3.5 * (i / 46) ** 1.1 + 0.05 * Math.sin(i * 9.1) ** 2, 0.03 + 0.07 * Math.sin(i * 5.3) ** 2, 2300 + 1500 * Math.sin(i * 3.7), 0.3 * Math.sin(i * 2.9)))],
  // Paper on the table, for a panel or a choice of spread.
  leaf: () => [slide(0, 0.18, 0.08, 1100, 2300), snap(0.15, 0.05, 2100)],
}

function sweep(count, lasts, way, gain) {
  const clicks = Math.min(count, 48)
  const strokes = Array.from({ length: clicks }, (_, i) => {
    const u = (i + 0.5) / clicks
    // The inverse of a movement that starts and ends at rest.
    const at = lasts * (0.5 - Math.sin(Math.asin(1 - 2 * u) / 3))
    return snap(at, 0.03 + 0.045 * 4 * u * (1 - u), 2000 + 1000 * 4 * u * (1 - u) + 180 * Math.sin(i * 5.3), way * (0.5 - u) * 1.2)
  })
  return [slide(0.03, lasts * 0.94, gain, 700, 2100, -0.6 * way, 0.6 * way), ...strokes]
}

// A sound only accompanies a gesture: an unknown one is silent, never an error
// that would stop what the hand was doing.
export const score = (name, options = {}) => Object.hasOwn(gestures, name) ? gestures[name](options) : []
export const gestureNames = Object.keys(gestures)

let context, output, noise
const active = new Set()

export function silence() {
  for (const source of active) source.stop()
  active.clear()
}

// A small room with curtains: the first reflections and a very short tail.
function room() {
  const length = Math.floor(context.sampleRate * 0.26)
  const buffer = context.createBuffer(2, length, context.sampleRate)
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side)
    let low = 0
    for (let i = 0; i < length; i++) {
      low += ((Math.random() * 2 - 1) - low) * 0.32
      data[i] = low * Math.exp(-i / context.sampleRate / 0.055)
    }
  }
  const walls = context.createConvolver()
  walls.buffer = buffer
  return walls
}

// The context is created only after an action, as browsers ask.
function ready() {
  if (!globalThis.AudioContext) return false
  if (!context) {
    try { context = new AudioContext() } catch { return false }
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    output = context.createGain()
    output.gain.value = 0.9
    const limiter = context.createDynamicsCompressor()
    limiter.threshold.value = -14
    limiter.ratio.value = 5
    const wet = context.createGain()
    wet.gain.value = 0.2
    output.connect(limiter)
    output.connect(room()).connect(wet).connect(limiter)
    limiter.connect(context.destination)
  }
  if (context.state === 'suspended') context.resume().catch(() => {})
  return true
}

function run(source, nodes, pan, start, end, to) {
  const place = context.createStereoPanner()
  place.pan.setValueAtTime(clamp(pan, -1, 1), start)
  if (to) place.pan.linearRampToValueAtTime(clamp(to, -1, 1), end)
  nodes.reduce((from, node) => from.connect(node), source).connect(place).connect(output)
  source.onended = () => { active.delete(source); place.disconnect() }
  active.add(source)
  source.start(start, ...(source.buffer ? [Math.random() * 0.6] : []))
  source.stop(end + 0.02)
}
function filter(type, frequency, q) {
  const node = context.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}
function hiss() {
  const source = context.createBufferSource()
  source.buffer = noise
  source.loop = true
  return source
}
function envelope(start, peak, rise, end) {
  const node = context.createGain()
  node.gain.setValueAtTime(0.0001, start)
  node.gain.linearRampToValueAtTime(peak, start + rise)
  node.gain.exponentialRampToValueAtTime(0.0001, end)
  return node
}

const strokes = {
  snap(start, { gain, pitch, pan }) {
    // No two cards are let go exactly alike.
    const tone = pitch * (0.92 + Math.random() * 0.16)
    run(hiss(), [filter('bandpass', tone, 1.5), envelope(start, gain * 2.2, 0.0012, start + 0.026)], pan, start, start + 0.03)
  },
  slide(start, { gain, lasts, from, to, pan, way }) {
    const band = filter('bandpass', from, 0.8)
    band.frequency.setValueAtTime(from, start)
    band.frequency.linearRampToValueAtTime(to, start + lasts * 0.55)
    band.frequency.linearRampToValueAtTime(from * 0.8, start + lasts)
    const level = context.createGain()
    level.gain.setValueAtTime(0.0001, start)
    // Friction is heard as much as the hand is moving.
    level.gain.linearRampToValueAtTime(gain, start + lasts * 0.45)
    level.gain.linearRampToValueAtTime(0.0001, start + lasts)
    run(hiss(), [filter('highpass', 340, 0.5), band, level], pan, start, start + lasts, way)
  },
  thud(start, { gain, pitch, lasts, pan = 0 }) {
    const body = context.createOscillator()
    body.frequency.setValueAtTime(pitch * 1.5, start)
    body.frequency.exponentialRampToValueAtTime(pitch * 0.7, start + lasts)
    run(body, [envelope(start, gain * 0.6, 0.004, start + lasts)], pan, start, start + lasts)
    run(hiss(), [filter('lowpass', pitch * 5, 0.4), envelope(start, gain * 0.55, 0.002, start + lasts * 0.6)], pan, start, start + lasts * 0.6)
  },
  knock(start, { gain, pitch, lasts, pan = 0 }) {
    // A box does not ring like a string: its partials are not in harmony.
    for (const [times, share] of [[1, 1], [2.32, 0.45], [4.1, 0.2]]) {
      const partial = context.createOscillator()
      partial.frequency.value = pitch * times
      run(partial, [envelope(start, gain * share, 0.002, start + lasts / Math.sqrt(times))], pan, start, start + lasts)
    }
    run(hiss(), [filter('bandpass', pitch * 6, 1), envelope(start, gain * 0.4, 0.001, start + 0.02)], pan, start, start + 0.02)
  },
}

export function sound(name, options) {
  if (!ready()) return
  const start = context.currentTime + 0.012
  for (const stroke of score(name, options)) strokes[stroke.kind](start + stroke.at, stroke)
}
