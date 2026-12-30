// Work with positions, never card numbers or the order in which the user
// opened them. A hidden position interrupts a line rather than closing a gap.
export function paths(count, spread, revealed) {
  const visible = revealed && new Set(revealed)
  if (spread.oracleMethod) {
    const lines = (spread.lines || []).filter(([, ...cards]) => cards.length === 7)
    const rows = lines.flatMap(([axis, ...line]) => {
      const seen = line.map(number => number - 1).filter(n => n < count && (!visible || visible.has(n)))
      const runs = []
      for (const n of seen) {
        const last = runs.at(-1)
        if (last && n === last.at(-1) + 1) last.push(n)
        else runs.push([n])
      }
      return runs.filter(run => run.length >= 2).map(run => ({ key: run.join('-'), indices: run, axis, sequence: true }))
    })
    const columns = Array.from({ length: 7 }, (_, column) => {
      const seen = lines.map(([, ...cards]) => cards[column] - 1).filter(n => n < count && (!visible || visible.has(n)))
      const runs = []
      for (const n of seen) {
        const last = runs.at(-1)
        if (last && n === last.at(-1) + 7) last.push(n)
        else runs.push([n])
      }
      return runs.filter(run => run.length >= 2).map(run => ({
        key: run.join('-'),
        indices: run,
        axis: 'Paralela ' + (column + 1) + ' · desde la derecha · líneas 1 a 6',
        sequence: false,
      }))
    }).flat()
    return [...rows, ...columns]
  }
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
