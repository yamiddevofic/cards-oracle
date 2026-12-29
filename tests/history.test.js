import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decks, oracleFigures } from '../src/reading/decks.js'
import { spreads, freeSpread } from '../src/reading/spreads.js'
import { automaticKey, backup, clearHistory, deleteReading, importBackup, listReadings, matchesReading, restore, saveReading, snapshot } from '../src/reading/history.js'

function memory(limit = Infinity) {
  const values = new Map()
  return {
    get length() { return values.size },
    key: i => [...values.keys()][i],
    getItem: name => values.get(name) ?? null,
    setItem(name, value) {
      if (!values.has(name) && values.size >= limit) throw new DOMException('Sin espacio', 'QuotaExceededError')
      values.set(name, value)
    },
    removeItem: name => values.delete(name),
  }
}

const deck = 'rider-waite'
const reading = {
  deck, spread: spreads[0], question: '¿Cómo converso con mi papá?',
  picked: [-26, 4, -64].map(n => ({ ...decks[deck][Math.abs(n) - 1], inverted: n < 0 })),
  result: { text: 'Habla sobre el acuerdo.', by: 'Lectura sin IA', reading: 'No duplicar contexto', error: 'sin guardar' },
  config: { key: 'secreto', model: 'nombre' }, vectors: [[0.12, 0.56]], draft: 'incompleta', turns: [],
}
const reply = { question: '¿Por qué?', focus: 1, answer: 'La figura paterna de El Emperador.', by: 'Ollama' }

test('La lectura se reabre sin mezclar y el chat se guarda en la misma entrada', () => {
  const store = memory()
  const initial = saveReading(store, reading)
  const updated = saveReading(store, { ...reading, turns: [{ ...reply, key: 'secreto' }] }, initial)
  assert.equal(updated.id, initial.id)
  assert.equal(updated.created, initial.created)
  assert.equal(updated.revision, 2)
  assert.equal(store.length, 1)
  assert.doesNotMatch(store.getItem(store.key(0)), /secreto|vectors|incompleta|duplicar|\.(?:jpeg|webp)|sin guardar/)
  const [entry] = listReadings(store).records
  assert.deepEqual(entry.picked, reading.picked)
  assert.deepEqual(entry.turns, [reply])
  assert.deepEqual(entry.spread, reading.spread)
  assert.equal(entry.result.text, reading.result.text)
  assert.ok(matchesReading(entry, 'Como emperador linea Rider'))
  assert.ok(!matchesReading(entry, 'estudios'))
  assert.throws(() => saveReading(store, reading, initial), /otra pestaña/)
  deleteReading(store, entry.id)
  assert.equal(store.length, 0)
  assert.throws(() => saveReading(store, reading, updated), /otra pestaña/)
  assert.equal(store.length, 0)
})

test('Las tiradas libres de todos los mazos, las dos figuras y los cuatro diseños conservan cada posición', () => {
  for (const [deck, cards] of Object.entries(decks)) {
    for (const spread of [...spreads.filter(item => !item.oracleMethod || deck === 'oraculo'), freeSpread(1), freeSpread(cards.length)]) {
      for (const figure of deck === 'oraculo' ? oracleFigures : [null]) {
        const picked = cards.slice().reverse().slice(0, spread.points.length).map((c, i) => ({ ...c, inverted: !!c.reversed && i % 2 === 0 }))
        const data = snapshot({ ...reading, deck, spread, picked, figure })
        const opened = restore(JSON.parse(JSON.stringify(data)))
        assert.deepEqual(opened.spread, spread)
        assert.deepEqual(opened.picked, picked)
        assert.deepEqual(opened.figure, figure)
      }
    }
  }
})

test('La copia restaura solo entradas nuevas y mantiene los ajustes y otros datos del sitio', () => {
  const storage = memory()
  storage.setItem(automaticKey, 'true')
  storage.setItem('otro.tipo', 'no tocar')
  saveReading(storage, reading)
  saveReading(storage, { ...reading, question: 'Otra pregunta', turns: [reply] })
  const records = listReadings(storage).records
  const text = backup(records)
  clearHistory(storage)
  assert.equal(storage.length, 2)
  assert.equal(storage.getItem(automaticKey), 'true')
  assert.deepEqual(importBackup(storage, text), { added: 2, skipped: 0 })
  assert.deepEqual(importBackup(storage, text), { added: 0, skipped: 2 })
  assert.deepEqual(listReadings(storage).records, records)
  assert.equal(storage.getItem('otro.tipo'), 'no tocar')
  const limited = memory(1)
  assert.throws(() => importBackup(limited, text), { name: 'QuotaExceededError' })
  assert.equal(limited.length, 0)
})

test('Las respuestas parciales, cartas inventadas e importaciones dañadas no pisan lecturas válidas', () => {
  const storage = memory()
  const saved = saveReading(storage, reading)
  const data = snapshot(reading)
  assert.throws(() => snapshot({ ...reading, result: { loading: true, text: 'parcial' } }))
  for (const invalid of [
    { deck: 'otro' }, { deck: 'symbolon' }, { question: '' }, { cards: [4, -4, 2] }, { cards: [999, 2, 3] },
    { cards: [1] }, { spread: 'Otra' }, { turns: [{ ...reply, focus: 3 }] }, { result: {} }, { id: 'otra.clave' },
  ]) assert.equal(restore({ ...data, ...invalid }), null)
  storage.setItem('oraculo.lectura.v1.corrupta', '{')
  assert.equal(listReadings(storage).invalid.length, 1)
  const file = JSON.parse(backup(listReadings(storage).records))
  file.readings.push({ ...data, cards: [] })
  assert.throws(() => importBackup(storage, JSON.stringify(file)))
  assert.throws(() => importBackup(storage, '{}'))
  assert.equal(listReadings(storage).records[0].id, saved.id)
})

test('El historial conserva la cantidad de filas del oráculo que ya se leyeron', () => {
  const storage = memory()
  const spread = spreads.find(item => item.oracleMethod)
  const picked = decks.oraculo.slice(0, spread.positions.length)
  const partial = { deck: 'oraculo', question: '¿Cómo avanza?', spread, picked, figure: oracleFigures[0], person: '',
    result: { text: 'La primera línea deja un mensaje.', by: 'Jess', reading: {}, revealed: 14 }, turns: [] }
  const saved = saveReading(storage, partial)
  const [restored] = listReadings(storage).records
  assert.equal(restored.id, saved.id)
  assert.equal(restored.result.revealed, 14)
  assert.equal(restored.picked.length, 42)
  assert.equal(restore({ ...snapshot(partial), result: { text: 'Mensaje', by: 'Jess', revealed: 15 } }).result.revealed, undefined)
})
