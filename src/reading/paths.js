// Work with positions, never card numbers or the order in which the user
// opened them. A hidden position interrupts a line rather than closing a gap.
export function paths(count, spread, revealed) {
  const visible = revealed && new Set(revealed)
  const groups = new Map()
  const order = Array.from({ length: count }, (_, i) => i + 1)
  for (const [axis, ...line] of [...(spread.lines || []), ['Orden de lectura', ...order]]) {
    for (const size of [3, 2]) {
      for (let i = 0; i + size <= line.length; i++) {
        const indices = line.slice(i, i + size).map(n => n - 1)
        if (indices.some(n => n >= count || (visible && !visible.has(n)))) continue
        const key = indices.join('-')
        if (groups.has(key)) continue
        const sequence = indices.every((n, j) => n === indices[0] + j)
        groups.set(key, { key, indices, axis, sequence })
      }
    }
  }
  return [...groups.values()]
}
