import { shelf } from '../privacy/shelf.js'
import { cardsOf } from './personal.js'

// What Jess wrote about some cards and the reader wanted to keep. It is only
// for reading it again: unlike the reader's own meanings, it never takes part
// in another reading.
export const keptKey = 'oraculo.explicaciones.v1'
export const keptLimit = 1200

const line = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : ''

function clean(value) {
  const text = line(value?.text, keptLimit)
  if (!text || typeof value.id !== 'string' || !value.id || !cardsOf(value.ref)) return null
  return { id: value.id, ref: value.ref, text, question: line(value.question, 400), at: Number.isFinite(value.at) ? value.at : 0 }
}

function read(storage) {
  const source = JSON.parse(storage.getItem(keptKey) || '[]')
  return Array.isArray(source) ? source.map(clean).filter(Boolean) : []
}

function write(storage, list) {
  storage.setItem(keptKey, JSON.stringify(list))
  return list
}

export function loadKept() {
  try { return read(shelf) } catch { return [] }
}

export const isKept = (list, ref, text) => list.some(entry => entry.ref === ref && entry.text === line(text, keptLimit))

// Every change reads the storage again, so that another tab loses nothing.
export function keepAnswer(storage, { ref, text, question }, at = Date.now()) {
  const list = read(storage)
  const entry = clean({ id: at.toString(36) + Math.random().toString(36).slice(2, 8), ref, text, question, at })
  return !entry || isKept(list, ref, text) ? list : write(storage, [entry, ...list])
}

export const editKept = (storage, id, text) => write(storage, read(storage).map(entry => entry.id === id ? clean({ ...entry, text }) || entry : entry))
export const dropKept = (storage, id) => write(storage, read(storage).filter(entry => entry.id !== id))
