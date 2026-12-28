export const ratio = 1.7

// A card held up to the reader, in the part of the screen no panel covers.
export const heldSize = ({ width, height }) => Math.min(width * 0.58, height * 0.78 / ratio, 400)

// Fit the *rotated* outer corners, leaving room above the crown to lift a card.
export function fan(width, height, count, picking = false) {
  if (!width || !height) return []
  const wide = width / height
  const angle = picking ? Math.min(0.38, 0.95 / wide) : Math.min(0.48, 1.36 / wide)
  const s = Math.sin(angle), c = Math.cos(angle)
  const size = Math.min(width / 4.12, height / (picking ? 2.25 : 2.38), picking ? 310 : 240)
  // On a very wide table the ends of the arc would hang over its lower edge.
  const deep = picking ? Math.max(0, height - size * (ratio * (1 + c) + s + 0.34) / 2) / (1 - c) : Infinity
  const radius = Math.min((width * 0.97 - size * (c + ratio * s)) / (2 * s), size * 9.8, deep)
  const drop = radius * (1 - c)
  const center = (height - drop + size * (picking ? 0.04 : -0.04)) / 2
  // The visible strip of each card, in card widths. It decides how it leans.
  const strip = 2 * angle * radius / size / Math.max(1, count - 1)
  return Array.from({ length: count }, (_, i) => {
    const a = count < 2 ? 0 : (2 * i - count + 1) / (count - 1) * angle
    return { x: width / 2 + Math.sin(a) * radius, y: center + radius * (1 - Math.cos(a)), a, size, strip }
  })
}

// Short arcs leave a wider strip of each card available for touch.
function rows(width, height, count) {
  const lines = Math.ceil(count / Math.min(13, Math.max(9, Math.round(width / 42))))
  const cols = Math.ceil(count / lines)
  const size = Math.min(190, height / (1.98 + (lines - 1) * 1.08), width / (cols * 0.3 + 0.85))
  const gap = Math.min(size * 0.82, (width - size * 1.25) / Math.max(1, cols - 1))
  const step = Math.min((height - size * 2) / Math.max(1, lines - 1), size * 1.54)
  const start = (height - step * (lines - 1)) / 2
  return Array.from({ length: count }, (_, i) => {
    const line = Math.floor(i / cols)
    const inRow = Math.min(cols, count - line * cols)
    const index = i % cols - (inRow - 1) / 2
    const u = 2 * index / Math.max(1, cols - 1)
    return { x: width / 2 + gap * index, y: start + step * line + size * 0.09 * u * u, a: 0.1 * u, size, strip: gap / size, line }
  })
}

// Keep the rest positions fixed, including the gaps left by selected cards.
// The stack occupies the right edge or the bottom-right corner on a phone.
// `aside` is how much more room the table keeps at the left than at the right.
export function selection(width, height, count, aside = 0) {
  const beside = width >= 700 && width > 1.42 * height
  const space = beside ? Math.min(width * 0.17, 300) : Math.min(height * 0.29, 220)
  const size = beside ? Math.min(space * 0.85, height * 0.42) : space * 0.53
  // On a phone the right corner belongs to Jess.
  const x = beside ? width - space / 2 : width / 2
  const y = beside ? height * 0.51 : height - space / 2
  // The same room on both sides, so that the arc opens in the middle.
  const inset = beside ? Math.max(0, space - Math.max(0, aside)) : 0
  const arcWidth = beside ? width - space - inset : width
  const arcHeight = beside ? height : height - space
  const arc = arcWidth < 560 || !beside ? rows(arcWidth, arcHeight, count) : fan(arcWidth, arcHeight, count, true)
  for (const seat of arc) seat.x += inset
  return { arc, stack: { x, y, size }, bottom: beside ? 0 : space }
}

// The height of the stack is real, so its cards only differ by a small slip.
export function stacked({ x, y, size }, i) {
  return {
    x: x + size * 0.014 * Math.sin(i * 3.78), y: y + size * 0.01 * Math.sin(i * 2.3),
    size, a: 0.045 + 0.03 * Math.sin(i * 4.08),
  }
}

function fitGrid(width, height, cols, rows) {
  // Leave a small margin for the lift and contact shadow on either side.
  const rowHeight = height / rows
  const gap = Math.min(26, Math.max(5, rowHeight * 0.085))
  const size = Math.max(1, Math.min(395, width / (cols * 1.17), (rowHeight - gap) / ratio))
  return { cols, rows, gap, size }
}

export function grid(width, height, points, free = false) {
  const count = points.length
  let fit
  if (free) {
    // Free readings have no prescribed geometry. Fit as many rows as needed
    // without changing the order in which the user placed the cards.
    for (let cols = 1; cols <= count; cols++) {
      const candidate = fitGrid(width, height, cols, Math.ceil(count / cols))
      if (!fit || candidate.size > fit.size) fit = candidate
    }
  } else {
    const cols = 1 + 2 * Math.max(...points.map(([x]) => Math.abs(x)))
    const rows = 1 + 2 * Math.max(...points.map(([, y]) => Math.abs(y)))
    fit = fitGrid(width, height, cols, rows)
  }
  const { cols, rows, gap, size } = fit
  const spacing = Math.min(width / cols, size * (points.length === 11 ? 1.28 : 1.32))
  return points.map(([x, y], i) => {
    if (free) {
      const row = Math.floor(i / cols)
      x = i % cols - (Math.min(cols, count - row * cols) - 1) / 2
      y = row - (rows - 1) / 2
    }
    return {
      x: width / 2 + x * spacing, y: height / 2 + y * (size * ratio + gap), a: 0, size,
    }
  })
}
