import { clamp } from '../scene/physics.js'

// How the slip of paper burns. The front leaves the point that touched the
// flame and goes over the sheet at the speed of burning paper, faster where it
// is thinner. Ahead of it the heat browns the fibres; behind, the char glows,
// turns grey and crumbles. Times are in seconds.
const speed = 0.046 // Metres per second.
const scorch = 0.5
export const kindling = 0.06 // What it has to be in the flame to catch.
const columns = 64, rows = 41

function hash(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  return n - Math.floor(n)
}
function noise(x, y, seed) {
  const i = Math.floor(x), j = Math.floor(y)
  const u = (x - i) ** 2 * (3 - 2 * (x - i)), v = (y - j) ** 2 * (3 - 2 * (y - j))
  const top = hash(i, j, seed) * (1 - u) + hash(i + 1, j, seed) * u
  const low = hash(i, j + 1, seed) * (1 - u) + hash(i + 1, j + 1, seed) * u
  return top * (1 - v) + low * v
}
const rough = (x, y, seed) => (noise(x, y, seed) * 4 + noise(x * 2.1, y * 2.1, seed + 5) * 2 + noise(x * 4.3, y * 4.3, seed + 9)) / 7

// `x` and `y` go from -0.5 to 0.5 across the sheet, as everywhere below.
export function ignite({ wide, high, metre }, [x, y], seed = 1) {
  const start = [clamp(x / wide, -0.5, 0.5), clamp(y / high, -0.5, 0.5)]
  const pace = speed * metre
  const arrives = (u, v) => {
    const far = Math.hypot((u - start[0]) * wide, (v - start[1]) * high) / pace
    return far * (0.68 + 0.64 * rough(u * 7 + 20, v * 4.5 + 20, seed)) + 0.12 * Math.min(1, far * 4) * rough(u * 40 + 90, v * 26 + 90, seed + 3)
  }
  const cells = []
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const u = (i + 0.5) / columns - 0.5, v = (j + 0.5) / rows - 0.5
    cells.push({ u, v, at: arrives(u, v) })
  }
  cells.sort((a, b) => a.at - b.at)
  return { seed, start, arrives, cells, time: 0, ends: cells.at(-1).at + 1.15 }
}

// How much of the sheet the front has not reached.
export function left({ cells, time }) {
  let low = 0, high = cells.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (cells[middle].at <= time) low = middle + 1
    else high = middle
  }
  return 1 - low / cells.length
}

// Where there are flames now, and how long ago the front went by.
export function burning({ cells, time, ...fire }, lasts = 0.3) {
  const from = cells.length - Math.round(left({ ...fire, cells, time: time - lasts }) * cells.length)
  const to = cells.length - Math.round(left({ ...fire, cells, time }) * cells.length)
  return cells.slice(from, to)
}

// The same map for every pixel, worked out in a coarser grid and filled in
// between: nobody can see the difference, and the table does not stop for it.
function spreadOut(width, height, value) {
  const wide = Math.ceil(width / 3) + 1, high = Math.ceil(height / 3) + 1
  const coarse = new Float32Array(wide * high), map = new Float32Array(width * height)
  for (let j = 0, i = 0; j < high; j++) for (let k = 0; k < wide; k++, i++) coarse[i] = value(k / (wide - 1) - 0.5, j / (high - 1) - 0.5)
  for (let j = 0, i = 0; j < height; j++) {
    const y = j / height * (high - 1), row = Math.floor(y), v = y - row
    for (let k = 0; k < width; k++, i++) {
      const x = k / width * (wide - 1), column = Math.floor(x), u = x - column, p = row * wide + column
      map[i] = (coarse[p] * (1 - u) + coarse[p + 1] * u) * (1 - v) + (coarse[p + wide] * (1 - u) + coarse[p + wide + 1] * u) * v
    }
  }
  return map
}

// The sheet as it was printed, and the two maps that say when each of its
// pixels burns and how long its ash holds together.
export function sheet(fire, image, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const pen = canvas.getContext('2d', { willReadFrequently: true })
  pen.drawImage(image, 0, 0, width, height)
  const clean = pen.getImageData(0, 0, width, height)
  const at = spreadOut(width, height, fire.arrives)
  const holds = spreadOut(width, height, (u, v) => 0.2 + 0.8 * rough(u * 26 + 50, v * 17 + 50, fire.seed + 7))
  return { clean, at, holds, drawn: new ImageData(new Uint8ClampedArray(clean.data), width, height) }
}

export function burn({ clean: { data: paper }, at, holds, drawn }, time) {
  const { data } = drawn
  for (let i = 0, p = 0; i < at.length; i++, p += 4) {
    const age = time - at[i]
    if (age < -scorch || !paper[p + 3]) continue
    const ash = age - holds[i]
    if (ash > 0.12) { data[p + 3] = 0; continue }
    // Cream, brown, black; then a line of ember, and grey ash.
    const heat = clamp(1 + age / scorch), brown = heat * heat, black = clamp((heat - 0.72) / 0.28)
    const ember = age > -0.05 ? Math.exp(-Math.max(0, age) * 13) : Math.exp((age + 0.05) * 60)
    const grey = 46 * clamp(age / 0.7)
    for (let c = 0; c < 3; c++) {
      const tan = paper[p + c] * (1 - brown * [0.45, 0.68, 0.82][c])
      data[p + c] = tan * (1 - black) + ([24, 15, 13][c] + grey) * black + [255, 128, 30][c] * ember
    }
    data[p + 3] = paper[p + 3] * clamp(1 - ash / 0.12)
  }
  return drawn
}

// Flames, sparks, smoke and flakes of ash, in pixels of the screen. Hot gas
// goes up and slows down in the air; ash is light, but it falls.
const kinds = {
  flame: { lasts: 0.42, up: 0.2, lift: 1.1, drag: 3 },
  smoke: { lasts: 1.5, up: 0.2, lift: 0.5, drag: 1.5 },
  spark: { lasts: 0.8, up: 0.55, lift: 0.3, drag: 1.2 },
  flake: { lasts: 1.3, up: 0.16, lift: -0.35, drag: 2.4 },
}
export function spit(list, kind, x, y, metre) {
  const { lasts, up } = kinds[kind]
  const some = () => Math.random() - 0.5
  list.push({ kind, x, y, vx: some() * 0.16 * metre, vy: -(up + some() * up) * metre, age: 0, lasts: lasts * (0.7 + 0.6 * Math.random()), size: 0.7 + 0.6 * Math.random(), turn: Math.random() * 6 })
}
export function drift(list, dt, metre) {
  for (const one of list) {
    const { lift, drag } = kinds[one.kind]
    one.age += dt
    one.vy -= lift * metre * dt
    one.vx += Math.sin(one.turn + one.age * 9) * 0.5 * metre * dt
    one.vx *= Math.exp(-drag * dt)
    one.vy *= Math.exp(-drag * dt)
    one.x += one.vx * dt
    one.y += one.vy * dt
  }
  return list.filter(one => one.age < one.lasts)
}

let blobs
function blob(...stops) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')
  const light = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
  stops.forEach(([at, color]) => light.addColorStop(at, color))
  pen.fillStyle = light
  pen.fillRect(0, 0, 64, 64)
  return canvas
}

export function paintFire(pen, list, metre, glow) {
  blobs ??= {
    young: blob([0, '#fff6c8'], [0.25, '#ffd45ed9'], [0.6, '#ff8a1f66'], [1, '#ff5a0000']),
    old: blob([0, '#ffb03ae0'], [0.35, '#ff6a14a6'], [1, '#c81e0000']),
    smoke: blob([0, '#6b5b5866'], [1, '#6b5b5800']),
    halo: blob([0, '#ff9a3c80'], [0.4, '#ff6a1433'], [1, '#ff4a0000']),
  }
  const put = (image, x, y, wide, high, alpha) => {
    pen.globalAlpha = clamp(alpha)
    pen.drawImage(image, x - wide / 2, y - high / 2, wide, high)
  }
  pen.globalCompositeOperation = 'source-over'
  for (const { kind, x, y, age, lasts, size } of list) {
    const t = age / lasts
    if (kind === 'smoke') put(blobs.smoke, x, y, metre * 0.03 * size * (0.6 + 1.6 * t), metre * 0.03 * size * (0.6 + 1.6 * t), 0.5 * Math.sin(Math.PI * t))
    if (kind === 'flake') {
      pen.globalAlpha = 1 - t * t
      pen.fillStyle = t < 0.25 ? '#d2561c' : '#2a1d1b'
      pen.fillRect(x, y, metre * 0.0016 * size * (1 + Math.abs(Math.sin(age * 11))), metre * 0.0014 * size)
    }
  }
  pen.globalCompositeOperation = 'lighter'
  if (glow) put(blobs.halo, glow.x, glow.y, metre * 0.3, metre * 0.22, glow.power * (0.8 + 0.2 * Math.random()))
  for (const { kind, x, y, age, lasts, size } of list) {
    const t = age / lasts
    if (kind === 'flame') {
      // A tongue is wide where it is born and thin where it ends.
      const wide = metre * 0.022 * size * (1 - 0.75 * t)
      put(t < 0.45 ? blobs.young : blobs.old, x, y, wide, wide * (1.7 + 1.4 * t), 0.6 * (1 - t))
    }
    if (kind === 'spark') put(blobs.young, x, y, metre * 0.0028 * size, metre * 0.0028 * size, 1 - t)
  }
  pen.globalAlpha = 1
  pen.globalCompositeOperation = 'source-over'
}
