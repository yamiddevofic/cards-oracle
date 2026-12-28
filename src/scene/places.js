// Where the things of the table are, for the right side; the left one is its
// mirror. `u` is the radius of a candle. They stand in the strips that the
// cards leave free (see `--strip` in index.css), so nothing has ever to be
// moved out of the way. On a page the reader looks straight down, and they
// lean back to be seen.
const hem = 0.974
// Side, height of the wax and the way each candle is turned.
export const candles = [[-1, 2.5, 0.3], [1, 1.95, 2.1]]
export const places = {
  table: {
    lean: 0, unit: (w, h) => Math.min(h * 0.042, w * 0.036),
    seats(w, h, u) {
      // As far back as the hem of the cloth allows, whole and not on the edge.
      const table = Math.max(h * 2.3, w * 1.5)
      const back = (x, radius) => h / 2 - table + Math.sqrt((table * hem - radius * u) ** 2 - x * x)
      const candle = { x: w / 2 - 2.22 * u }
      candle.y = back(candle.x, 2.3)
      const tall = w / h < 0.9
      const crystal = tall ? { x: w / 2 - 6 * u } : { x: w / 2 - 2.65 * u, y: candle.y - 4.5 * u }
      crystal.y ??= back(crystal.x, 1.7)
      return { candle, crystal }
    },
  },
  altar: {
    lean: 0.72, unit: (w, h) => Math.min(h * 0.05, w * 0.03),
    seats: (w, h) => ({ candle: { x: w * 0.39, y: h * 0.05 }, crystal: { x: w * 0.29, y: h * -0.13 } }),
  },
}

// What a paper on the table can run into, seen from above and in the pixels of
// the table: the two dishes, with the flame of their candle, and the two groups
// of crystals. `top` is how high each one is.
export function things(w, h) {
  const u = places.table.unit(w, h)
  const { candle, crystal } = places.table.seats(w, h, u)
  return candles.flatMap(([side, wax]) => [
    { x: w / 2 + side * candle.x, y: h / 2 - candle.y, r: 2.3 * u, top: wax * u, flame: (wax + 0.75) * u, u },
    { x: w / 2 + side * crystal.x, y: h / 2 - crystal.y, r: 1.7 * u, top: 1.9 * u, u },
  ])
}
