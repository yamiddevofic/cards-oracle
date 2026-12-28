import test from 'node:test'
import assert from 'node:assert/strict'
import { decks } from '../src/reading/decks.js'
import { spreads, freeSpread } from '../src/reading/spreads.js'
import { traditionalMeaning } from '../src/reading/heritage.js'
import { combinations } from '../src/reading/combinations.js'
import { localReading, payload, readingMessages } from '../src/reading/interpret.js'
import { personalPrompt, reference, writeBook, bookKey, meaningsFor, snapshotNotes } from '../src/reading/personal.js'
import { backup, matchesReading, restore, snapshot } from '../src/reading/history.js'
import { followUpMessages } from '../src/reading/conversation.js'
import { searchContext } from '../src/reading/readingContext.js'
import { studyData, studyMessages, deepen } from '../src/reading/deepen.js'
import { checkReading, ReadingMismatch } from '../src/reading/checkReading.js'

const pick = (deck, ...numbers) => numbers.map(n => ({ ...decks[deck][Math.abs(n)-1], inverted: n < 0 }))
const tarot = (...ids) => pick('rider-waite', ...ids)
const cards = tarot(4, -22, 45)
const [spread] = spreads
const group = combinations(cards, spread).at(-1)
const deckName = 'Rider-Waite'
const question = '¿Vuelvo con mi ex?'
const notes = {
  0: { text: 'Nota ajena a esta pareja.', primary: true },
  1: { text: 'Para mí es saltar sin red.', primary: false },
  '1-2': { text: 'Brindo por mi independencia.', primary: true },
}
const reading = payload(question, deckName, spread, cards, notes)

test('La IA no puede cambiar los títulos ni declarar que un extremo es el centro del trío', () => {
  const group = combinations(cards, spread, question)[0]
  const check = checkReading(studyData({cards,deckName,group,spread,question}))
  assert.throws(() => check('El Nueve de Copas es la carta central.'), ReadingMismatch)
  assert.throws(() => check('La carta central es el Emperador.'), ReadingMismatch)
  assert.throws(() => check('El Nueve de Copas (futuro posible) como la carta central.'), ReadingMismatch)
  assert.doesNotThrow(() => check('El Loco invertido es la carta central.'))
  assert.equal(check('El Loco invertida y la Nueve de Copas.'),'El Loco invertido y el Nueve de Copas.')
  const spanish = pick('baraja-espanola',9,28,11)
  const checkSpanish = checkReading(payload(question,'Baraja Española',spread,spanish))
  assert.throws(() => checkSpanish('La Caballera de Oro te invita a hablar.'), ReadingMismatch)
  assert.equal(checkSpanish('La Caballero de Oros cumple el acuerdo.'),'El Caballero de Oros cumple el acuerdo.')
})

test('La tradición se consulta por carta y cara, sin trasladarla al oráculo doble o a Kier', () => {
  for (const [name, deck] of Object.entries(decks)) {
    const expected = ['rider-waite','fenestra','baraja-espanola','marsella'].includes(name)
    for (const c of deck) {
      const front = traditionalMeaning(c)
      if (!expected) {
        assert.equal(front, null)
        continue
      }
      assert.ok(front.note.length >= 30, c.title)
      assert.match(front.href, /^https:\/\//)
      if (c.reversed) {
        const back = traditionalMeaning({ ...c, inverted: true })
        assert.ok(back.note.length >= 30 && back.note !== front.note, c.title)
      }
    }
  }
  assert.match(traditionalMeaning(cards[1]).note, /Descuido/)
  assert.match(traditionalMeaning(cards[2]).note, /Satisfacción/)
  assert.match(traditionalMeaning(tarot(-45)[0]).note, /lealtad/)
  assert.match(traditionalMeaning(tarot(-38)[0]).location, /§ 4/)
  assert.match(traditionalMeaning(tarot(-68)[0]).note, /favorable/)
  assert.match(traditionalMeaning(pick('baraja-espanola', 11)[0]).note, /casa/)
  assert.match(traditionalMeaning(pick('baraja-espanola', -28)[0]).href, /page=136/)
})

test('Las 58 caras españolas conservan su tradición y proponen un paso propio incluso sin IA', () => {
  const steps = new Set()
  for (const c of decks['baraja-espanola']) {
    for (const card of c.reversed ? [c, { ...c, inverted: true }] : [c]) {
      const { action, note } = traditionalMeaning(card)
      assert.ok(action.length > 32)
      // What to do is only for whoever asks for it.
      assert.ok(localReading('Consejo del día', freeSpread(1), [card]).includes(action))
      const text = localReading('Carta del día', freeSpread(1), [card])
      assert.ok(!text.includes(action) && text.includes(note), text)
      steps.add(action)
    }
  }
  assert.equal(steps.size, 58)
  const question = '¿Cómo repartimos las responsabilidades de casa?'
  const single = localReading(question, freeSpread(1), pick('baraja-espanola', 11))
  assert.match(single, /casa.*tarea completa.*As de Copas/s)
  assert.doesNotMatch(single, /lugar que tienes en mente|cambio podrías experimentar/)
  const spanish = pick('baraja-espanola',9,28,11)
  const group = combinations(spanish,spread,question)[0]
  assert.match(group.story, /Caballero de Oros.*Sota de Espadas.*comprar.*As de Copas/)
  const info = studyData({cards:spanish,deckName:'Baraja Española',group,spread,question})
  assert.match(studyMessages(info,group)[1].content,/hacer la compra/)
  assert.doesNotMatch(combinations(spanish,spread,'¿Qué cambia en el trabajo?')[0].story, /comprar lo que se acaba/)
})

test('El salto y el deseo forman ocho lecturas diferentes por orden y cara, y se adaptan a la pregunta', () => {
  const outputs = new Set()
  for (const a of [22,-22]) for (const b of [45,-45]) for (const ids of [[a,b],[b,a]]) {
    const [relation] = combinations(tarot(...ids), freeSpread(2))
    assert.ok(relation.specific)
    assert.doesNotMatch(relation.text, /la primera carta|la segunda carta|pone en perspectiva/i)
    outputs.add(relation.text)
  }
  assert.equal(outputs.size, 8)
  assert.match(group.text, /salta.*imaginar|saltar.*imaginar/)
  assert.match(combinations(cards, spread, question).at(-1).text, /ruptura/)
  assert.match(combinations(cards, spread, '¿Debo cambiar de trabajo?').at(-1).text, /puesto/)
  assert.match(combinations(cards, spread, '¿Me conviene abrir un negocio?').at(-1).text, /negocio/)
})

test('Una nota reutilizable distingue mazo, ejemplar, orientación y orden. Una nota local solo se aplica a la mesa', () => {
  const ref = reference('rider-waite', cards, [1,2])
  assert.equal(ref, 'rider-waite/-22,45')
  const storage = new Map()
  const local = { getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v) }
  const book = writeBook(local, ref, { ...notes['1-2'], secret: 'no persistir' })
  assert.doesNotMatch(storage.get(bookKey), /secret/)
  const resolve = (ids, deck = 'rider-waite', localNotes = {}) =>
    meaningsFor(deck, pick(deck, ...ids), spread, book, localNotes)
  assert.deepEqual(resolve([-22,45,9]), { '0-1': notes['1-2'] })
  assert.deepEqual(resolve([45,-22,9]), {})
  assert.deepEqual(resolve([22,45,9]), {})
  assert.deepEqual(resolve([-22,45,9], 'fenestra'), {})
  assert.deepEqual(resolve([-22,45,9], 'rider-waite', { '0-1': null }), {})
  assert.deepEqual(resolve([4,-22,45], 'rider-waite', { '1-2': notes[1] }), { '1-2': notes[1] })
  assert.notEqual(reference('oraculo', pick('oraculo', 26,66), [0]), reference('oraculo', pick('oraculo', 26,66), [1]))
  assert.deepEqual(writeBook(local, ref, null), {})
})

test('Las notas solo admiten recorridos reales y se conservan en el historial, búsqueda y copia', () => {
  const raw = { ...notes, '0-2': notes[0], '0-0':notes[1], 9:notes[1], '-1':notes[0], 2:{ text:'   ' } }
  assert.deepEqual(snapshotNotes(raw, 3, spread), notes)
  const fields = { question, deck:'rider-waite', picked:cards, spread, turns:[],
    result:{ reading, text:'Una posibilidad.', by:'Local', notesChanged:true } }
  const saved = snapshot(fields)
  const record = restore(saved)
  assert.deepEqual(record.result.notes, notes)
  assert.equal(record.result.notesChanged, true)
  assert.ok(matchesReading(record,'brindo independencia'))
  assert.deepEqual(restore(JSON.parse(backup([record])).readings[0]).result.notes, notes)
  assert.ok(!restore({ ...saved, notes: undefined }).result.notes)
})

test('Las notas se agrupan como perspectiva del consultante en lectura, chat y memoria local', async t => {
  const basic = localReading(question,spread,cards,reading)
  assert.match(basic, /^Su interpretación/)
  const user = readingMessages(reading)[1].content
  const chat = followUpMessages(reading, basic, [], {question:'¿Qué significa la última carta?', focus:2})[1].content
  for (const value of [basic,user,chat]) {
    assert.ok(value.includes(notes['1-2'].text))
    assert.ok(value.includes(notes[1].text))
  }
  assert.match(user, /Tradición: Descuido/)
  assert.match(personalPrompt(reading), /prioritaria/)
  let indexed = []
  t.mock.method(globalThis,'fetch',async (_,options)=>{
    indexed = JSON.parse(options.body).input
    return Response.json({ embeddings:indexed.map(t=>[t.includes('independencia')?1:0,0]) })
  })
  await searchContext('embeddinggemma',reading,'¿Y mi independencia?')
  assert.ok(indexed.slice(1).some(s=>s.includes('Brindo por mi independencia.')))
})

test('La petición sobre la pareja omite la posición oculta, su nota y el resto de la mesa', async t => {
  const visible = combinations(cards,spread,question,[2,1])[0]
  const data = studyData({ cards, deckName, spread, group:visible, question, notes })
  const messages = studyMessages(data,visible)
  const body = JSON.stringify(messages)
  assert.doesNotMatch(body, /Emperador|Nota ajena|carnero|\.jpeg|https?:/)
  assert.match(body,/Presente — El Loco \(invertida\)/)
  assert.match(body,/Futuro posible — Nueve de Copas \(al derecho\)/)
  assert.match(body,/Brindo por mi independencia/)
  let answer = 'El Emperador indica que debes frenarte y consultar a alguien más.'
  t.mock.method(globalThis,'fetch',async (_url,opts)=>{
    assert.deepEqual(JSON.parse(opts.body).messages,messages)
    assert.equal(opts.headers.Authorization,undefined)
    return Response.json({message:{content:answer}})
  })
  const config = { provider:'ollama', model:'test',key:'no-compartir' }
  await assert.rejects(deepen(config,data,visible),ReadingMismatch)
  answer = 'El Loco al derecho da un salto hacia el deseo del Nueve de Copas.'
  await assert.rejects(deepen(config,data,visible),ReadingMismatch)
  answer = 'El Loco invertido refleja la prisa por alcanzar la satisfacción del Nueve de Copas. «Nueve de Copas, ¿qué estás esperando?»'
  await assert.rejects(deepen(config,data,visible),/confundió quién habla/)
  answer = 'El Loco invertido da prisa al deseo del Nueve de Copas. Tu independencia también merece un brindis.'
  assert.equal(await deepen(config,data,visible),answer)
  const plain = answer
  answer = '**Interpretación simbólica**\n\n"' + plain + '"'
  assert.equal(await deepen(config,data,visible),plain)
})
