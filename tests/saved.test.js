import test from 'node:test'
import assert from 'node:assert/strict'
import { decks } from '../src/reading/decks.js'
import { spreads } from '../src/reading/spreads.js'
import { dropKept, editKept, isKept, keepAnswer, keptKey, keptLimit } from '../src/reading/kept.js'
import { bookKey, cardsOf } from '../src/reading/personal.js'
import { cardSheet, summarize, summaryData, summaryMessages } from '../src/reading/summary.js'
import { ReadingMismatch } from '../src/reading/checkReading.js'

const shelf = () => {
  const storage = new Map()
  return { storage, getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) }
}
const pick = (deck, ...numbers) => numbers.map(n => ({ ...decks[deck][Math.abs(n) - 1], inverted: n < 0 }))

test('Lo que explica Jess se guarda aparte de los significados propios, y se edita y se borra', () => {
  const local = shelf()
  const ref = 'rider-waite/-22,45'
  let list = keepAnswer(local, { ref, text: ' El Loco invertido frena. ', question: '¿Cambio de trabajo?', clave: 'no guardar' }, 1000)
  assert.equal(list.length, 1)
  assert.equal(list[0].text, 'El Loco invertido frena.')
  assert.equal(local.storage.has(bookKey), false)
  assert.doesNotMatch(local.storage.get(keptKey), /clave/)
  assert.ok(isKept(list, ref, 'El Loco invertido frena.'))
  // The same text for the same cards is not kept twice.
  assert.equal(keepAnswer(local, { ref, text: 'El Loco invertido frena.' }, 2000).length, 1)
  list = keepAnswer(local, { ref, text: 'Otra explicación.' }, 3000)
  assert.deepEqual(list.map(e => e.text), ['Otra explicación.', 'El Loco invertido frena.'])
  list = editKept(local, list[1].id, 'x'.repeat(keptLimit + 50))
  assert.equal(list[1].text.length, keptLimit)
  assert.equal(list[1].question, '¿Cambio de trabajo?')
  // An empty edit never erases it by accident.
  assert.equal(editKept(local, list[0].id, '  ')[0].text, 'Otra explicación.')
  assert.deepEqual(dropKept(local, list[0].id).map(e => e.id), [list[1].id])
})

test('Solo se guardan referencias a cartas que existen, y lo dañado se descarta', () => {
  for (const ref of ['', 'otro/1', 'rider-waite/99', 'rider-waite/1,1', 'rider-waite/1,2,3,4,5,6,7,8', 'angel/-1']) {
    assert.equal(cardsOf(ref), null, ref)
    assert.deepEqual(keepAnswer(shelf(), { ref, text: 'Texto' }), [])
  }
  const seven = cardsOf('oraculo/1,2,3,4,5,6,7')
  assert.equal(seven.cards.length, 7)
  const local7 = shelf()
  assert.equal(keepAnswer(local7, { ref: 'oraculo/1,2,3,4,5,6,7', text: 'Explicación de una línea.' }, 1000).length, 1)
  const { deck, cards } = cardsOf('rider-waite/-22,45')
  assert.equal(deck, 'rider-waite')
  assert.deepEqual(cards.map(c => [c.number, c.inverted]), [[22, true], [45, false]])
  const local = shelf()
  local.setItem(keptKey, JSON.stringify([null, 3, { id: 'a' }, { id: 'b', ref: 'rider-waite/1', text: 'Queda' }]))
  assert.deepEqual(dropKept(local, 'z').map(e => e.text), ['Queda'])
})

test('El resumen de una carta reúne imagen, significado y tradición, sin contar el resto de la mesa', async t => {
  const cards = pick('rider-waite', 4, -22, 45)
  const question = '¿Cómo crezco en mi trabajo?'
  const data = summaryData({ cards, index: 1, deckName: 'Rider-Waite', spread: spreads[0], question,
    notes: { 0: { text: 'Nota de otra carta.', primary: true }, 1: { text: 'Para mí es saltar sin red.', primary: false } } })
  const body = JSON.stringify(summaryMessages(data))
  for (const part of ['El Loco (invertida)', 'Posición: Presente', 'Tradición (', 'Significado: ', 'Imagen: ', 'crezco en mi trabajo', 'saltar sin red']) assert.ok(body.includes(part), part)
  assert.doesNotMatch(body, /Emperador|Nueve de Copas|Nota de otra carta|\.jpeg/)
  let answer = 'El Loco invertido muestra a alguien al borde de un salto. La tradición habla de descuido. En su trabajo, conviene revisar el siguiente paso.'
  t.mock.method(globalThis, 'fetch', async () => Response.json({ message: { content: answer } }))
  const config = { provider: 'ollama', model: 'prueba' }
  assert.equal(await summarize(config, data), answer)
  answer = 'El Emperador indica que usted debe poner orden en su trabajo cuanto antes.'
  await assert.rejects(summarize(config, data), ReadingMismatch)
})

test('Todas las cartas de los siete mazos tienen ficha que resumir', () => {
  for (const [deck, cards] of Object.entries(decks)) {
    for (const card of cards.flatMap(c => c.reversed ? [c, { ...c, inverted: true }] : [c])) {
      const sheet = cardSheet(card)
      assert.ok(sheet.length && sheet.every(([name, text]) => name && typeof text === 'string' && text.trim()), deck + ' ' + card.number)
      assert.doesNotMatch(JSON.stringify(sheet), /undefined|null/, deck + ' ' + card.number)
    }
  }
})
