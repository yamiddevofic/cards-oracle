import test from 'node:test'
import assert from 'node:assert/strict'
import { cardAnswer, keyPlaces, mainAnswer, placeAnswer } from '../src/reading/answer.js'
import { asksForNewDraw, clarify, followUpMessages } from '../src/reading/conversation.js'
import { decks, face } from '../src/reading/decks.js'
import { cleanQuote, quoteLimit } from '../src/reading/fragment.js'
import { restore, snapshot } from '../src/reading/history.js'
import { localReading, payload, readingMessages, readingSoFar } from '../src/reading/interpret.js'
import { reply, replyData, replyMessages } from '../src/reading/reply.js'
import { freeSpread, spreads } from '../src/reading/spreads.js'
import { helpMessages } from '../src/jess/ask.js'
import { answer } from '../src/jess/knowledge.js'

const question = '¿Qué me ayudaría a crecer en mi trabajo este mes?'
const deck = decks['rider-waite']
const cards = [deck[3], { ...deck[15], inverted: true }, deck[61]]
const all = Object.values(decks).flatMap(list => list.flatMap(card => card.reversed ? [card, { ...card, inverted: true }] : [card]))

test('Cada posición empieza su respuesta y toda carta la completa en una frase bien escrita', () => {
  for (const spread of [...spreads, freeSpread(1), freeSpread(4)]) {
    assert.equal(spread.leads.length, spread.positions.length, spread.name)
    assert.ok(spread.name === 'Las doce casas' || spread.key.every(i => spread.positions[i]), spread.name)
    spread.leads.forEach(([kind, lead, plain = lead], i) => {
      assert.ok(['now', 'way', 'end'].includes(kind) && /^[A-ZÁÉÍÓÚ].*(?: es| a| de| hacia| está en| se suma| ayudaría)$/.test(lead), lead)
      assert.match(plain, /^[A-ZÁÉÍÓÚ].*(?: es| a| de| hacia| está en| se suma)$/)
      for (const card of all) {
        const text = placeAnswer(card, i, spread, question)
        assert.doesNotMatch(text, / (?:a|de) el |undefined|null|\.\.|«.*»/, text)
      }
    })
  }
})

test('La carta revelada contesta primero y deja la imagen, la tradición y las fuentes para el detalle', () => {
  for (const card of all) {
    const text = cardAnswer({ card, index: 1, spread: spreads[0], question })
    assert.match(text, /^Lo que hoy pide su atención (?:es|son) /)
    assert.ok(text.length < 420, card.title + ' ' + text.length)
    assert.doesNotMatch(text, /https?:|Waite|undefined/)
  }
  const yes = spreads.find(s => s.balance)
  assert.match(cardAnswer({ card: deck[0], index: 0, spread: yes, question, reverse: true }), /^Suma hacia el sí\./)
  assert.match(cardAnswer({ card: { ...deck[0], inverted: true }, index: 2, spread: yes, question, reverse: true }), /^Pesa doble hacia el no\./)
  // Without reversed cards there is nothing to count.
  assert.doesNotMatch(cardAnswer({ card: deck[0], index: 0, spread: yes, question }), /Suma/)
})

test('El mensaje empieza por la respuesta a la pregunta, con y sin IA', () => {
  for (const spread of spreads) {
    const picked = (spread.oracleMethod ? decks.oraculo : deck).slice(0, spread.positions.length)
    const [first, ...rest] = localReading(question, spread, picked).split('\n\n').filter(part => !part.startsWith('Esta tirada no usó'))
    if (spread.oracleMethod) {
      assert.match(first, /^Método del oráculo: lea las líneas completas reveladas de derecha a izquierda\./)
      assert.match(rest.join('\n'), /Línea 1, de derecha a izquierda:/)
    } else assert.ok(first.startsWith(mainAnswer(picked, spread, question)), spread.name)
    assert.ok(rest.length <= (spread.oracleMethod ? 6 : 4), spread.name)
    const task = readingMessages(payload(question, spread.oracleMethod ? 'Oráculo' : 'Rider-Waite', spread, picked)).at(-1).content.split('\n').at(-1)
    if (spread.oracleMethod) {
      assert.match(task, /Aplique el método histórico de las dos barajas/)
      assert.match(task, /líneas horizontales.*columnas verticales/i)
    } else {
      assert.match(task, /Primer párrafo: una o dos frases que respondan la consulta de forma directa/)
      if (spread.key && picked.length > 3) assert.ok(task.includes('«' + spread.positions[spread.key[0]] + '»'), spread.name)
    }
  }
  const houses = spreads.find(s => s.name === 'Las doce casas')
  assert.deepEqual([keyPlaces(houses, question), keyPlaces(houses, '¿Cómo cuido mi relación de pareja?')], [[9], [6]])
  assert.match(mainAnswer(cards, spreads[0], question), /^Le ayudaría /)
  for (const ahead of ['¿Conseguiré el ascenso?', '¿Qué va a pasar con mi trabajo?']) assert.match(mainAnswer(cards, spreads[0], ahead), /^Si todo sigue igual/)
  assert.match(mainAnswer(deck.slice(0, 5), spreads.find(s => s.name === 'Decisión'), '¿Me quedo o me voy?'), /^La primera opción le lleva a .* La segunda opción le lleva a /)
  assert.match(localReading('¿Volverá mi ex conmigo?', spreads[0], cards), /^Las cartas no revelan qué siente otra persona/)
})

test('Jess responde con la carta visible, sin enterarse de las que siguen boca abajo', async t => {
  const data = replyData({ cards, index: 0, deckName: 'Rider-Waite', spread: spreads[0], question })
  const [system, user] = replyMessages(data)
  assert.match(system.content, /directo a la respuesta/)
  assert.match(user.content, /Consulta: "¿Qué me ayudaría/)
  assert.match(user.content, /Carta: El Emperador \(al derecho\)[^]*Posición: Pasado/)
  for (const hidden of cards.slice(1)) assert.ok(!user.content.includes(hidden.title))
  assert.ok(user.content.includes(face(cards[0]).meaning))
  const said = ['**Respuesta:** Los límites claros le ayudan a crecer.\n\nAcuerde hoy mismo qué decisiones le corresponden.', 'La Templanza le invita a esperar y a confiar en lo que viene.', 'La Templanza le invita a esperar y a confiar en lo que viene.', 'Corto.']
  t.mock.method(globalThis, 'fetch', async () => Response.json({ message: { content: said.shift() } }))
  const config = { provider: 'ollama', model: 'prueba' }
  assert.equal(await reply(config, data), 'Los límites claros le ayudan a crecer. Acuerde hoy mismo qué decisiones le corresponden.')
  await assert.rejects(reply(config, data))
})

test('Antes del mensaje se conversa solo sobre lo revelado, sin unir cartas que no son vecinas', () => {
  const table = { question, deckName: 'Rider-Waite', spread: spreads[0], picked: cards, notes: { 2: { text: 'Mi carta', primary: false }, 1: { text: 'Oculta', primary: false } } }
  const { reading, cards: shown, at } = readingSoFar({ ...table, revealed: [2, 0] })
  assert.deepEqual(shown, [cards[0], cards[2]])
  assert.deepEqual(reading.cartas.map(c => c.posición), ['Pasado', 'Futuro posible'])
  assert.deepEqual([at(0), at(1), at(2)], [0, -1, 1])
  assert.deepEqual(reading.relaciones, [])
  assert.deepEqual(reading.notas, { 1: { text: 'Mi carta', primary: false } })
  assert.ok(!JSON.stringify(reading).includes(cards[1].title))
  const pair = readingSoFar({ ...table, revealed: [1, 2] }).reading.relaciones
  assert.deepEqual(pair.map(g => [g.key, g.indices]), [['0-1', [0, 1]]])
  assert.equal(readingSoFar({ ...table, revealed: [0, 1, 2] }).reading.relaciones[0].key, '0-1-2')
  const messages = followUpMessages(reading, '', [], { question: '¿Qué me dicen?', focus: null })
  assert.deepEqual(messages.map(m => m.role), ['system', 'user', 'assistant', 'user'])
  assert.match(messages[2].content, /ha revelado hasta ahora/)
})

test('Un fragmento seleccionado llega a la IA con la duda, se recorta y se conserva con la conversación', async t => {
  assert.equal(cleanQuote('  Fije un\n momento.  '), 'Fije un momento.')
  assert.ok(cleanQuote('palabra '.repeat(200)).length <= quoteLimit + 1)
  const reading = payload(question, 'Rider-Waite', spreads[0], cards)
  const turn = { question: '¿Qué quiere decir esto?', quote: 'Fije un momento para revisar.', focus: 1 }
  let sent
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    sent = JSON.parse(options.body).messages
    return Response.json({ message: { content: 'Que ponga una fecha para decidir.' } })
  })
  await clarify({ provider: 'ollama', model: 'prueba' }, { reading, text: 'Su mensaje.' }, [], turn, undefined, undefined, { cards })
  assert.match(sent[0].content, /seleccionó un fragmento/)
  assert.match(sent.at(-1).content, /Fragmento que seleccioné: «Fije un momento para revisar\.»\n¿Qué quiere decir esto\?$/)
  assert.doesNotMatch(followUpMessages(reading, 'Mensaje', [], { question: '¿Y ahora?', focus: null })[0].content, /fragmento/)
  const record = restore(snapshot({ deck: 'rider-waite', question, spread: spreads[0], picked: cards, result: { text: 'Su mensaje.', by: 'Local' },
    turns: [{ ...turn, answer: 'Respuesta', by: 'Jess', early: true }, { question: 'Otra', focus: null, answer: 'Respuesta', by: 'Jess' }] }))
  assert.deepEqual(record.turns, [{ question: turn.question, quote: turn.quote, focus: 1, answer: 'Respuesta', by: 'Jess' }, { question: 'Otra', focus: null, answer: 'Respuesta', by: 'Jess' }])
  assert.ok(!asksForNewDraw(turn.question))
})

test('Fuera de una lectura Jess explica el fragmento sin inventar una tirada', () => {
  const [system, user] = helpMessages('¿Qué quiere decir esto?', 'library', undefined, { text: 'El As abre un ciclo.', title: 'As de Copas' })
  assert.match(system.content, /seleccionó un fragmento/)
  assert.match(system.content, /No saques cartas/)
  assert.match(user.content, /Estoy leyendo: As de Copas\nFragmento: "El As abre un ciclo\."/)
  assert.equal(answer('¿puedo seleccionar una frase y preguntarle?')?.id, 'fragmento')
  assert.match(answer('¿Puedo citar una respuesta de Jess?').text, /respuesta mía/)
  assert.match(answer('¿Puedo citar una respuesta de Jess?').text, /queda citada arriba de su pregunta/)
  assert.equal(answer('¿dónde veo la tradición y los símbolos?')?.id, 'detalle')
})
