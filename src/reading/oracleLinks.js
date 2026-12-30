import { oracleTreatise } from './oracleTreatise.js'

const numberPattern = /\b([1-9]|[1-6]\d|7[0-8])\b/g
const mainVerb = /\b(?:predice|predicen|anuncia|anuncian|advierte|advierten|indica|indican|significa|significan|modifica|modifican|asegura|aseguran|dice|dicen|avisa|avisan|ofrece|ofrecen|quiere decir|es|son|puede|pueden|resulta|resultan|ser[aá]|estar[aá]|tendr[eé]is|debe|deb[eé]is|promete|prometen)\b/i

function extractTargets(text, self) {
  const numbers = []
  const seen = new Set()
  for (const match of text.matchAll(numberPattern)) {
    const number = Number(match[1])
    if (number !== self && !seen.has(number)) {
      seen.add(number)
      numbers.push(number)
    }
  }
  return numbers
}

function classifyRelation(text) {
  if (/(?:misma |en (?:la )?)l[ií]nea/i.test(text)) return 'same-line'
  if (/\b(?:al lado|inmediat[ao]|junto|seguid[ao]|sigue|precedid[ao]|precede|despu[eé]s|antes|siguen)\b/i.test(text)) return 'adjacent'
  return 'near'
}

function classifyOrientation(text, fullSentence) {
  if (/salga como salga/i.test(text)) return 'any'
  if (/\b(?:de cabeza|al rev[eé]s|voltead[ao])\b/i.test(text)) return 'reversed'
  if (/\b(?:sentido natural|al derecho)\b/i.test(text)) return 'upright'
  // Inherit orientation from the start of the sentence if the clause omits it.
  if (/^(?:al lado|junto|cerca|inmediat[ao]|seguid[ao]|precedid[ao])/i.test(text)) {
    if (/salga como salga/i.test(fullSentence)) return 'any'
    if (/\b(?:de cabeza|al rev[eé]s|voltead[ao])\b/i.test(fullSentence.split(/;/)[0])) return 'reversed'
  }
  return 'any'
}

function parseRules(entry) {
  const rules = []
  for (const sentence of entry.detail.split(/(?<=[.!?])\s+/)) {
    if (!/\d/.test(sentence)) continue
    const clauses = sentence.split(/;\s+/)
    for (const rawClause of clauses) {
      const clause = rawClause.trim()
      const targets = extractTargets(clause, entry.number)
      if (!targets.length) continue
      const base = (mainVerb.test(clause) ? clause : sentence.trim()).replace(/^(?:pero|y|o)\s+/i, '')
      const capitalized = base[0].toUpperCase() + base.slice(1)
      const cleanText = /[.!?…]$/.test(capitalized) ? capitalized : capitalized + '.'
      rules.push({
        source: entry.number,
        targets,
        relation: classifyRelation(clause),
        orientation: classifyOrientation(clause, sentence),
        text: cleanText,
      })
    }
  }
  return rules
}

const byCard = new Map(oracleTreatise.map(entry => [entry.number, parseRules(entry)]))

export function oracleTreatiseRules(number) {
  return byCard.get(number) || []
}

function cardLabel(card) {
  return `${card.title} (n.º ${card.number}${card.inverted ? ', invertida' : ''})`
}

function placementOf(i, j, spread) {
  if (spread?.oracleMethod) {
    const rowA = Math.floor(i / 7), colA = i % 7
    const rowB = Math.floor(j / 7), colB = j % 7
    if (rowA === rowB && Math.abs(colA - colB) === 1) {
      return { adjacent: true, sameLine: true, sameColumn: false, where: `juntas en la línea ${rowA + 1}` }
    }
    if (colA === colB && Math.abs(rowA - rowB) === 1) {
      return { adjacent: true, sameLine: false, sameColumn: true, where: `juntas en la columna ${colA + 1}` }
    }
    if (rowA === rowB) {
      return { adjacent: false, sameLine: true, sameColumn: false, where: `en la misma línea ${rowA + 1}` }
    }
    if (colA === colB) {
      return { adjacent: false, sameLine: false, sameColumn: true, where: `en la misma columna ${colA + 1}` }
    }
    return { adjacent: false, sameLine: false, sameColumn: false, where: 'presentes en la tirada' }
  }
  if (Math.abs(i - j) === 1) return { adjacent: true, sameLine: true, sameColumn: false, where: 'consecutivas' }
  return { adjacent: false, sameLine: false, sameColumn: false, where: 'presentes en la tirada' }
}

/**
 * Detects explicit cross-references from the 1870 treatise among visible oracle cards.
 * Only cards that are revealed (when `revealed` is provided) are inspected.
 */
export function findOracleLinks(cards = [], spread = null, revealed = null) {
  const visible = revealed ? new Set(revealed) : null
  const positions = []
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i]
    if (!card?.oracle) continue
    if (visible && !visible.has(i)) continue
    positions.push({ index: i, card })
  }
  if (positions.length < 2) return []

  const results = []
  const seen = new Set()

  for (const { index: i, card } of positions) {
    const rules = oracleTreatiseRules(card.number)
    for (const rule of rules) {
      if (rule.orientation === 'reversed' && !card.inverted) continue
      if (rule.orientation === 'upright' && card.inverted) continue

      const matched = positions.filter(({ index: j, card: other }) => j !== i && rule.targets.includes(other.number))
      if (!matched.length) continue

      // Pick the closest visible match for each referenced card number.
      const bestByNumber = new Map()
      for (const candidate of matched) {
        const place = placementOf(i, candidate.index, spread)
        const rank = place.adjacent ? 3 : (place.sameLine || place.sameColumn) ? 2 : 1
        const prev = bestByNumber.get(candidate.card.number)
        if (!prev || rank > prev.rank) bestByNumber.set(candidate.card.number, { ...candidate, place, rank })
      }
      const chosen = [...bestByNumber.values()]
      const completa = chosen.length === rule.targets.length
      if (!completa) continue

      const indices = [i, ...chosen.map(item => item.index)].sort((a, b) => a - b)
      const dedupeKey = `${i}:${chosen.map(item => item.card.number).sort((a, b) => a - b).join(',')}:${rule.text}`
      if (seen.has(dedupeKey)) continue

      const rows = spread?.oracleMethod ? new Set(indices.map(idx => Math.floor(idx / 7))) : new Set([0])
      const cols = spread?.oracleMethod ? new Set(indices.map(idx => idx % 7)) : null
      const allSameRow = rows.size === 1
      const allSameCol = !!cols && cols.size === 1
      const minRank = Math.min(...chosen.map(item => item.rank))

      let exacta = false
      if (rule.relation === 'adjacent') {
        exacta = chosen.length === 1 ? chosen[0].rank === 3
          : chosen.some(item => item.rank === 3) && (allSameRow || allSameCol || minRank >= 2)
      } else if (rule.relation === 'same-line') {
        exacta = allSameRow || allSameCol
      } else {
        exacta = minRank >= 2
      }
      if (!exacta) continue
      seen.add(dedupeKey)

      const primaryPlace = allSameRow && chosen.length > 1
        ? { where: spread?.oracleMethod ? `en la línea ${[...rows][0] + 1}` : 'en la misma tirada' }
        : allSameCol && chosen.length > 1
          ? { where: `en la columna ${[...cols][0] + 1}` }
          : chosen.sort((a, b) => b.rank - a.rank)[0].place
      results.push({
        source: i,
        targets: chosen.map(item => item.index),
        indices,
        desde: cardLabel(card),
        con: chosen.map(item => cardLabel(item.card)),
        donde: primaryPlace.where,
        relacion: rule.relation,
        exacta,
        completa,
        texto: rule.text,
      })
    }
  }

  return results.sort((a, b) => Number(b.exacta) - Number(a.exacta) || Number(b.completa) - Number(a.completa) || a.source - b.source)
}

export function formatOracleLinks(links = [], limit = 6) {
  const shown = limit > 0 ? links.slice(0, limit) : links
  return shown.map(link => {
    const scope = link.exacta ? 'coincidencia directa' : 'ambas presentes'
    return `${link.desde} + ${link.con.join(', ')} (${link.donde} · ${scope}): ${link.texto}`
  })
}

export function oracleLinksPrompt(links = [], limit = 8) {
  if (!links.length) return ''
  return 'Conexiones explícitas del tratado detectadas entre cartas visibles en esta tirada:\n' +
    formatOracleLinks(links, limit).map(line => '- ' + line).join('\n')
}
