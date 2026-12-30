import { cardTerms } from './combinations.js'
import { recall } from './memory.js'
import { seriesAfter } from './oracle.js'
import { withContext } from './intake.js'
import { astrologyDocuments } from '../lore/houses.js'

const centered = (group, i) => group.indices.length === 3 && group.indices[1] === i

export function around(groups, i) {
  const candidates = groups.filter(g => g.indices.includes(i))
  // Lead with both immediate neighbours, then offer intersecting lines and
  // the underlying pairs. Don't prefer a farther card just for its score.
  const score = g => (centered(g, i) ? 8 : 0) + (g.sequence ? 4 : 0) + (g.indices.length === 2 ? 1 : 0)
  return candidates.sort((a, b) => score(b) - score(a))
}

export function combinedText(group) {
  // General suit descriptions explain the method and belong in the source
  // panel. Only concrete pairings and rank readings change this narrative.
  const rule = group.rules.find(r => /documentad|Rango repetido/.test(r.kind) && !group.text.includes(r.note))
  if (!rule || group.specific) return group.text
  const other = group.rules.find(r => r.kind === 'Trío de un mismo rango')
  if (other && other !== rule) {
    // Some sources have the name of a card. Only display their names in
    // the reference panel, where they cannot be mistaken for a drawn card.
    return [group.story, rule.note, other.note, group.test].filter(Boolean).join(' ')
  }
  return [group.story, rule.note, group.test].filter(Boolean).join(' ')
}

function mentions(reading, question) {
  const search = ' ' + cardTerms(question) + ' '
  return reading.cartas.flatMap((c, i) => {
    const name = cardTerms(c.carta.replace(/ \((primera|segunda) baraja\)$/, '')).replace(/^(el|la|los|las) /, '')
    if (search.includes(' carta ' + (i + 1) + ' ') || search.includes(' carta numero ' + (i + 1) + ' ')) return [i]
    const copy = /\((primera|segunda) baraja\)$/.exec(c.carta)
    const term = ' ' + name + ' '
    if (!copy) return search.includes(term) ? [i] : []
    for (let at = search.indexOf(term); at >= 0; at = search.indexOf(term, at + 1)) {
      const series = seriesAfter(search.slice(at + term.length - 1))
      if (!series || series.name === copy[1]) return [i]
    }
    return []
  })
}

// A direct question about one side or a named line takes precedence over
// similarity. "Anterior" follows deal order, even across a line break.
function requested(groups, question, main, named) {
  const text = cardTerms(question)
  if (main !== null) {
    const before = /\b(anterior|previa|la de antes|la que precede|la que esta atras)\b/.test(text)
    const after = /\b(siguiente|posterior|la de despues|la que sigue|la que esta adelante)\b/.test(text)
    if (before || after) {
      const key = [before && main - 1, main, after && main + 1].filter(Number.isInteger).join('-')
      return groups.filter(g => g.key === key)
    }
  }
  const lines = groups.filter(g => g.axis !== 'Orden de lectura' && (g.indices.length === 3 ||
    (g.indices.length >= 2 && /^Línea \d/.test(g.axis))))
  const columns = groups.filter(g => g.indices.length >= 2 && /^Paralela \d/.test(g.axis))
  if (text.includes('diagonal')) {
    const diagonals = lines.filter(g => g.axis.startsWith('Diagonal'))
    const specific = diagonals.filter(g => text.includes(cardTerms(g.axis)) ||
      named.some(i => g.indices.includes(i) && !centered(g, i)))
    return specific.length ? specific : diagonals
  }
  if (text.includes('eje vertical')) return lines.filter(g => g.axis === 'Eje del tiempo')
  if (text.includes('eje horizontal')) return lines.filter(g => g.axis === 'El otro y usted')
  const asksVertical = /\b(?:columna|paralela|verticales?)\b/.test(text)
  const asksHorizontal = /\b(?:fila|linea|horizontales?)\b/.test(text)
  if (asksVertical && asksHorizontal && columns.length && lines.length) {
    return [...lines, ...columns]
  }
  if (asksVertical) {
    const selected = columns.filter(g => text.includes(cardTerms(g.axis.split('·')[0])))
    if (selected.length || columns.length) return selected.length ? selected : columns
    const classic = lines.filter(g => text.includes(cardTerms(g.axis)))
    return classic.length ? classic : lines
  }
  if (/\b(?:fila|linea|eje|base|cima|horizontales?)\b/.test(text)) {
    const selected = lines.filter(g => text.includes(cardTerms(g.axis.split('·')[0])))
    return selected.length ? selected : lines
  }
  if (named.length >= 2) return groups.filter(g => named.every(i => g.indices.includes(i)) &&
    (g.indices.length === named.length || /^Línea \d|^Paralela \d/.test(g.axis)))
  return []
}

// Only real windows are candidates. The search ranks their relevance, it
// can't create an edge, reorder the cards, or choose an orientation.
export function highlights(reading, { question = withContext(reading.pregunta, reading.contexto), focus, hits = [] } = {}) {
  const groups = reading.relaciones || []
  if (!groups.length) return []
  const count = reading.cartas.length
  const named = mentions(reading, question)
  const fixed = Number.isInteger(focus)
  const main = fixed ? focus : named.length === 1 ? named[0] : null
  const picked = [], covered = new Set()
  const oracleGroups = !!reading.metodo && groups.every(g => /^(?:Línea|Paralela) \d/.test(g.axis))
  const limit = fixed ? 3 : count <= 3 ? 2 : count <= 6 ? 3 : count <= 9 ? 4 : 5
  function score(g) {
    const matches = g.indices.filter(i => named.includes(i)).length
    const novel = g.indices.filter(i => !covered.has(i)).length
    const rank = hits.indexOf(g.key)
    const relevance = rank < 0 ? 0 : Math.max(0, 3 - rank)
    const personal = reading.notas?.[g.key] ? 8 : g.indices.some(i => reading.notas?.[i]) ? 4 : 0
    return personal + (g.indices.length === 3 ? 3 : 0) + (g.specific ? 4 : 0) + (g.axis !== 'Orden de lectura' ? 2 : 0)
      + (centered(g, main) ? 5 : 0) + matches * 9 + relevance * 3 + novel * 4
      + (g.rules.some(r => r.kind !== 'Método de lectura') ? 1 : 0)
  }
  const candidates = fixed ? around(groups, focus) : groups.slice()
  function add(group) {
    if (!group || picked.includes(group)) return
    picked.push(group)
    group.indices.forEach(i => covered.add(i))
  }
  const direct = requested(candidates, question, main, named)
  const asksForAxis = /\b(?:fila|linea|columna|paralela|verticales?|horizontales?)\b/.test(cardTerms(question))
  direct.slice(0, oracleGroups && asksForAxis ? direct.length : 2).forEach(add)
  if (oracleGroups && !direct.length && !fixed) {
    const firstRow = candidates.find(g => /^Línea \d/.test(g.axis))
    const firstCol = candidates.find(g => /^Paralela \d/.test(g.axis))
    if (firstRow && firstCol) {
      add(firstRow)
      add(firstCol)
    }
  }
  if (count <= 3) add(groups.find(g => g.indices.length === count))
  else if (main !== null) add(around(groups, main)[0])
  else if (hits.length && !named.length) add(groups.find(g => g.key === hits[0]))
  // A whole deck has no dominant suit or rank. Keep both ends of its
  // sequence in view as well as the strongest matches in the middle.
  if (count > 11 && !fixed && !named.length && !oracleGroups) {
    const windows = groups.filter(g => g.indices.length === 3)
    add(windows[0])
    add(windows.at(-1))
  }
  // On a preset spread a semantic hit may overlap a principal axis.
  // Include the remaining positions even if that needs one more line.
  while (picked.length < limit || (!fixed && count <= 11 && covered.size < count)) {
    const next = candidates.filter(g => !picked.includes(g) &&
      (g.indices.some(i => !covered.has(i)) || (picked.length < limit &&
        (hits[0] === g.key || (g.specific && !picked.some(p => p.text === g.text))))))
      .sort((a, b) => score(b) - score(a))[0]
    if (!next) break
    add(next)
  }
  return picked
}

export function relationshipPrompt(reading, options) {
  const chosen = highlights(reading, options)
  if (!chosen.length) return ''
  // An ordered pair can be embedded verbatim in an overlapping trio.
  // Send the explanation once, retaining any separate prompt for that pair.
  const seen = new Set()
  const lines = chosen.flatMap((g, i) => {
    const names = g.indices.map(i => reading.cartas[i].carta).join(' → ')
    const axis = g.indices.length === 2 ? 'Pareja' : g.axis
    const rule = g.rules.find(r => !r.pair && r.kind !== 'Método de lectura')
    const description = i && !g.specific && !g.rules.some(r => r.kind === 'Trío de un mismo rango')
      ? rule?.note || g.story : combinedText(g)
    const parts = description.split(/(?<=[.?!»])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/)
    const fresh = parts.filter(sentence => !seen.has(sentence))
    parts.forEach(sentence => seen.add(sentence))
    return fresh.length ? [axis + ' (' + names + '). ' + fresh.join(' ')] : []
  })
  return ['Relaciones de esta mesa en orden de lectura. Son interpretaciones posibles.', ...lines].join('\n')
}

// Up to eleven cards, index pairs and trios separately. For large free
// spreads use one document per card, with its actual neighbours. This keeps
// a full deck within five batches and lets the chat reuse the same vectors.
function documentsFor(reading) {
  const { cartas, relaciones = [] } = reading
  if (cartas.length < 3 || !relaciones.length) return []
  const large = cartas.length > 11
  const groups = large
    ? [...new Map(cartas.map((_, i) => around(relaciones, i)[0]).filter(Boolean).map(group => [group.key, group])).values()]
    : relaciones
  // Keep the document short. In particular, repeating three full meanings
  // for each of 78 cards makes a CPU spend more time on recall than on chat.
  const titles = cartas.map(c => c.carta.replace(' (primera baraja)', ' I').replace(' (segunda baraja)', ' II')
    + (c.orientación === 'invertida' ? ' invertida' : ''))
  const themes = cartas.map((c, i) => {
    const topic = c.claves.split(/[,·]/).slice(0, 2).join(',').slice(0, 48)
    const detail = reading.sistema && reading.simbolos?.[i]
    return detail ? topic + ' · ' + detail.slice(0, 135) : topic
  })
  return groups.map((group, i) => {
    const rows = group.indices.map(index => titles[index] + ((!large || index === i) ? ' (' + themes[index] + ')' : ''))
    const axis = !large && group.axis !== 'Orden de lectura' ? group.axis + '. ' : ''
    const ranges = group.rules.filter(r => r.kind === 'Rango repetido' || r.kind === 'Trío de un mismo rango')
    const note = group.specific ? '. ' + group.text : ranges.map(r => ' ' + r.note).join('')
    const personal = [group.key, ...group.indices].map(n => reading.notas?.[n]?.text.slice(0, 130)).filter(Boolean)
    const extra = personal.length ? '. Mi interpretación: ' + personal.join(' · ') : ''
    return { key: group.key, indices: group.indices, text: axis + rows.join(' → ') + note + extra }
  })
}

export async function searchContext(model, reading, query, {
  older = [], focus, cache = new Map(), signal, report, profile,
} = {}) {
  const astronomy = astrologyDocuments(query, profile)
  const result = { matches: [], hits: [], details: [], astrology: [] }
  const exhaustive = astronomy.filter(item => item.exhaustive)
  const allHouseCombinations = exhaustive.length === 24
  if (!model) return { ...result, astrology: (allHouseCombinations ? exhaustive : astronomy.slice(0, 6)).map(item => item.text) }
  const focused = Number.isInteger(focus)
  const multiAxis = reading.cartas.length > 3 && reading.cartas.length <= 11
  const records = focused && !multiAxis ? [] : documentsFor(reading)
    .filter(row => !focused || row.indices.includes(focus))
  const documents = [...older, ...records.map(r => r.text), ...astronomy.map(item => item.text)]
  if (!documents.length) return result
  try {
    const order = await recall(model, query, documents, cache, signal)
    const matches = order.filter(i => i < older.length).slice(0, 2)
    const relevant = order.filter(i => i >= older.length).map(i => i - older.length)
    const relationIndices = relevant.filter(i => i < records.length)
    const astrologyIndices = relevant.filter(i => i >= records.length).map(i => i - records.length)
    const hits = [...new Set(relationIndices.map(i => records[i].key))].slice(0, 3)
    const details = reading.cartas.length > 11 ? relationIndices.slice(0, 2) : []
    const astrology = allHouseCombinations
      ? exhaustive.map(item => item.text)
      : [...new Set(astrologyIndices.map(i => astronomy[i].text))].slice(0, 5)
    report?.(hits.length ? 'Memoria local · Combinaciones de esta tirada' : 'Memoria local · Contexto de esta tirada')
    return { matches, hits, details, astrology }
  } catch {
    signal?.throwIfAborted()
    report?.('Memoria local no disponible · Se usaron las cartas y su orden')
    return result
  }
}
