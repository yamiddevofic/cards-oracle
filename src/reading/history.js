import { DECK_OPTIONS } from '../constants/decks.js'
import { decks, oracleFigures } from './decks.js'
import { freeSpread, spreads } from './spreads.js'
import { snapshotNotes } from './personal.js'
import { cleanContext } from './intake.js'

// One key per reading. Updating a conversation never rewrites unrelated entries.
// The version belongs to the stored schema, independent of the application release.
const prefix = 'oraculo.lectura.v1.'
export const automaticKey = 'oraculo.guardarLecturas'
const key = id => prefix + id
export const isHistoryKey = value => value === null || value.startsWith(prefix)
const filled = value => typeof value === 'string' && value.trim().length > 0

function copyTurn({ question, focus, answer, by }) {
  return { question, focus: focus ?? null, answer, by }
}

// Preserve the order of the semantic matches without persisting vectors,
// generated prompts or source URLs. Earlier backups lack this optional field.
function copyResult({ text, by, hits }, count) {
  const result = { text, by }
  if (Array.isArray(hits)) {
    const keys = hits.slice(0, 3).filter(k => typeof k === 'string' && /^\d{1,2}(-\d{1,2}){1,2}$/.test(k) &&
      k.split('-').every(n => Number(n) < count))
    if (keys.length) result.hits = keys
  }
  return result
}

function fields({ deck, question, spread, picked, figure, result, turns }) {
  if (!result?.text || result.loading || !picked.length || picked.length !== spread.positions.length) {
    throw new Error('La lectura aún no está terminada.')
  }
  const notes = snapshotNotes(result.reading?.notas ?? result.notes, picked.length, spread)
  const clarifications = cleanContext(result.reading?.contexto ?? result.clarifications)
  return {
    deck, question, spread: spread.name, figure: deck === 'oraculo' ? figure?.number : null,
    cards: picked.map(c => c.inverted ? -c.number : c.number),
    result: copyResult(result, picked.length),
    ...(Object.keys(notes).length && { notes }),
    ...(clarifications.length && { clarifications }),
    ...(result.notesChanged && { notesChanged: true }),
    turns: turns.map(copyTurn),
  }
}

export function snapshot(data, previous) {
  const now = Date.now()
  return {
    id: previous?.id ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(36)).join('-'),
    created: previous?.created ?? now, updated: now, revision: (previous?.revision ?? 0) + 1,
    ...fields(data),
  }
}

// Rehydrate from the local catalogue, never from stored HTML, URLs or prompts.
// Reject a partial or incompatible record rather than dealing replacements.
export function restore(entry) {
  const { id, created, updated, revision, deck, question, cards, result, turns } = entry
  const deckName = DECK_OPTIONS.find(option => option.value === deck)?.label
  if (!deckName || !filled(id) || !/^[a-z0-9-]{1,64}$/.test(id) || !Number.isSafeInteger(revision) || revision < 1 ||
      ![created, updated].every(n => Number.isSafeInteger(n) && n > 0 && n <= 8640000000000000) ||
      !filled(question) || !filled(result?.text) || !filled(result.by) || !Array.isArray(turns) ||
      !Array.isArray(cards) || !cards.length || cards.length > decks[deck].length ||
      cards.some(n => !Number.isSafeInteger(n)) || new Set(cards.map(Math.abs)).size !== cards.length) return null
  const spread = entry.spread === 'Tirada libre' ? freeSpread(cards.length) : spreads.find(s => s.name === entry.spread)
  if (spread?.positions.length !== cards.length) return null
  const figure = deck === 'oraculo' ? oracleFigures.find(f => f.number === entry.figure) : null
  if (deck === 'oraculo' && !figure) return null
  const picked = cards.map(number => {
    const c = decks[deck].find(candidate => candidate.number === Math.abs(number))
    if (!c || (number < 0 && !c.reversed)) return null
    return { ...c, inverted: number < 0 }
  })
  if (picked.includes(null)) return null
  if (turns.some(t => !filled(t?.question) || !filled(t.answer) || !filled(t.by) ||
      (t.focus !== null && (!Number.isInteger(t.focus) || !picked[t.focus])))) return null
  const restored = copyResult(result, picked.length)
  const clarifications = cleanContext(entry.clarifications)
  if (clarifications.length) restored.clarifications = clarifications
  const notes = snapshotNotes(entry.notes, picked.length, spread)
  if (Object.keys(notes).length) restored.notes = notes
  if (entry.notesChanged === true) restored.notesChanged = true
  return { id, created, updated, revision, deck, deckName, question, picked, spread, figure,
    result: restored, turns: turns.map(copyTurn) }
}

export function listReadings(storage) {
  const records = [], invalid = []
  for (let i = 0; i < storage.length; i++) {
    const name = storage.key(i)
    if (!name?.startsWith(prefix)) continue
    const value = storage.getItem(name)
    let record
    try { record = restore(JSON.parse(value)) } catch { /* Keep other readings accessible. */ }
    if (record && name === key(record.id)) records.push(record)
    else invalid.push(name)
  }
  return { records: records.sort((a, b) => b.updated - a.updated), invalid }
}

export function saveReading(storage, data, previous) {
  const record = snapshot(data, previous)
  const name = key(record.id)
  if (previous && JSON.parse(storage.getItem(name))?.revision !== previous.revision) {
    // Another tab edited or removed the same reading while this one was open.
    throw new Error('La lectura cambió en otra pestaña.')
  }
  storage.setItem(name, JSON.stringify(record))
  return { id: record.id, created: record.created, revision: record.revision }
}

export function deleteReading(storage, id) {
  storage.removeItem(key(id))
}

export function clearHistory(storage) {
  const { records, invalid } = listReadings(storage)
  for (const { id } of records) deleteReading(storage, id)
  for (const name of invalid) storage.removeItem(name)
}

export function matchesReading(record, query) {
  const clean = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  const terms = clean(query).trim().split(/\s+/)
  const content = clean([record.deckName, record.spread.name, record.question, ...record.picked.map(c => c.title),
    ...Object.values(record.result.notes || {}).map(n => n.text),
    ...(record.result.clarifications || []).map(row => row.answer)].join(' '))
  return terms.every(t => content.includes(t))
}

function portable(record) {
  const { id, created, updated, revision } = record
  return { id, created, updated, revision, ...fields(record) }
}

export function backup(records) {
  return JSON.stringify({ type: 'oraculo-lecturas', version: 1, readings: records.map(portable) }, null, 2)
}

export function importBackup(storage, text) {
  const data = JSON.parse(text)
  if (data?.type !== 'oraculo-lecturas' || data.version !== 1 || !Array.isArray(data.readings)) {
    throw new Error('Formato desconocido')
  }
  const incoming = data.readings.map(restore)
  if (incoming.includes(null)) throw new Error('Hay lecturas incompletas')
  // Validate everything first. An import can add records but never overwrite
  // this browser's copy or leave half of a backup behind if it runs out of space.
  const written = []
  try {
    for (const record of incoming) {
      const name = key(record.id)
      if (storage.getItem(name) !== null) continue
      storage.setItem(name, JSON.stringify(portable(record)))
      written.push(name)
    }
  } catch (error) {
    for (const name of written) storage.removeItem(name)
    throw error
  }
  return { added: written.length, skipped: incoming.length - written.length }
}
