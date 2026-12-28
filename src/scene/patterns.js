import { clamp } from './physics'

// The weave and the folds of the cloth. They are drawn with whole waves, which
// repeat exactly: there are no seams, nothing to download, and every sine that
// depends on one of them can be read from a table.
const wave = 2 * Math.PI
const table = (size, make) => Float64Array.from({ length: size }, (_, k) => make(wave * k / size))
const round = (n, size) => ((n % size) + size) % size

// A tileable height field, turned into the slopes that the light needs.
function relief(field, size, paint) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const row = y * size, up = (y ? y - 1 : size - 1) * size, down = (y + 1 < size ? y + 1 : 0) * size
    for (let x = 0; x < size; x++) {
      const left = x ? x - 1 : size - 1, right = x + 1 < size ? x + 1 : 0
      paint(data, 4 * (row + x), field[row + left] - field[row + right], field[up + x] - field[down + x], field[row + x])
    }
  }
  return data
}

function weave(size, waves, strength) {
  // sin(a + 0.9 sin b), split so that a and b can have a table each.
  const bendSin = table(size, a => Math.sin(0.9 * Math.sin(a))), bendCos = table(size, a => Math.cos(0.9 * Math.sin(a)))
  const field = new Float64Array(size * size)
  for (const [u, v, phase, amount] of waves) {
    const sine = table(size, a => amount * Math.sin(a + phase)), cosine = table(size, a => amount * Math.cos(a + phase))
    const du = round(u, size), dv = round(v, size), back = round(-u, size)
    for (let y = 0, at = 0; y < size; y++) {
      let k = dv * y % size, m = back * y % size
      for (let x = 0; x < size; x++, at++) {
        field[at] += sine[k] * bendCos[m] + cosine[k] * bendSin[m]
        if ((k += du) >= size) k -= size
        if ((m += dv) >= size) m -= size
      }
    }
  }
  return relief(field, size, (data, i, dx, dy, here) => {
    const nx = dx * strength, ny = dy * strength, half = 127.5 / Math.sqrt(nx * nx + ny * ny + 1)
    data[i] = 127.5 + nx * half
    data[i + 1] = 127.5 + ny * half
    data[i + 2] = 127.5 + half
    data[i + 3] = 128 + 60 * here
  })
}

// Satin falls in long, soft ridges that split and fade. Whole frequencies and
// periodic warps keep the drawing seamless, so it can also scroll.
function drape(size) {
  const warps = [table(size, a => 0.075 * Math.sin(a + wave * 0.18)), table(size, a => 0.04 * Math.sin(a + 1.1)),
    table(size, a => 0.085 * Math.sin(a + wave * 0.55)), table(size, a => 0.035 * Math.sin(a + 2.6))]
  const fade = (phase, power, amount) => table(size, a => amount * (0.5 + 0.5 * Math.sin(a + phase)) ** power)
  const fades = [fade(0.6, 1.4, 1), fade(2.4, 1.8, 0.8), fade(4, 2, 0.42)]
  const ridge = (a, sharp) => (0.5 + 0.5 * Math.sin(a)) ** sharp
  const field = new Float32Array(size * size)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = wave * (i / size + warps[0][j] + warps[1][round(2 * i - j, size)])
      const y = wave * (j / size + warps[2][i] + warps[3][round(i + 2 * j, size)])
      field[j * size + i] =
        fades[0][round(i - j, size)] * ridge(2 * x + 3 * y + 0.9 * Math.sin(x - y), 3.2) +
        fades[1][round(2 * j - i, size)] * ridge(4 * x - 2 * y + 1.2 * Math.sin(x + y + 1), 4) +
        fades[2][round(2 * i + j, size)] * ridge(-3 * x + 6 * y + 0.8 * Math.sin(2 * x), 3)
    }
  }
  const steep = 127.5 * size / 52
  return relief(field, size, (data, k, dx, dy, here) => {
    data[k] = clamp(127.5 + dx * steep, 0, 255)
    data[k + 1] = clamp(127.5 + dy * steep, 0, 255)
    data[k + 3] = clamp(here * 150, 0, 255)
  })
}

// The same for every scene, so they are worked out only once. The page asks for
// them while it waits for the rest of the files (src/main.jsx).
let napkin, satin
export const nap = { size: 128, get data() {
  return napkin ??= weave(128, Array.from({ length: 26 }, (_, i) =>
    [Math.round(29 * Math.sin(i * 2.4)), Math.round(31 * Math.cos(i * 1.7 + 0.4)), i * 1.9, 0.26]), 0.42)
} }
export const folds = { size: 384, get data() { return satin ??= drape(384) } }
export const prepare = () => { void nap.data; void folds.data }
