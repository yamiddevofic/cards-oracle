import { answerOf, cleanProfile, questions, readerPrompt } from "../src/reading/profile.js"
import { lasts, passTime, poses } from "../src/reading/shuffleMotion.js"
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { cut, decks, face, shuffle } from '../src/reading/decks.js'
import { spreads, freeSpread } from '../src/reading/spreads.js'
import { grid, ratio } from '../src/reading/layout.js'
import { keyPlaces, mainAnswer } from '../src/reading/answer.js'
import { interpret, localReading, payload, readingMessages, readingSoFar } from '../src/reading/interpret.js'
import { checkReading, ReadingMismatch } from '../src/reading/checkReading.js'
import { oracleTreatiseSummary } from '../src/reading/oracleTreatise.js'
import { findOracleLinks } from '../src/reading/oracleLinks.js'
import { DECK_OPTIONS } from '../src/constants/decks.js'
import { backs, backRegion, backStyle, isBack } from '../src/reading/backs.js'

test('Solo la española y su oráculo comparten dorso y recorte, con imágenes locales para los siete mazos', () => {
  assert.equal(backs.oraculo, backs['baraja-espanola'])
  assert.equal(backStyle(backs.oraculo), backStyle(backs['baraja-espanola']))
  assert.equal(new Set(Object.values(backs)).size, DECK_OPTIONS.length - 1)
  for (const { value } of DECK_OPTIONS) {
    const url = backs[value]
    assert.ok(isBack(url) && existsSync('public' + url), value)
    assert.ok(!isBack(decks[value][0].image))
    assert.ok(backStyle(url).includes(url))
    assert.doesNotMatch(backStyle(url), /NaN|Infinity/)
    const region = backRegion(url)
    if (region) {
      const [x, y, w, h, width, height] = region
      assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height)
    }
  }
})

test('Fenestra conserva las dos rosas y excluye el texto del margen derecho al mostrar el dorso', () => {
  const [x, y, w, h, width, height] = backRegion(backs.fenestra)
  assert.deepEqual([width, height], [184, 320])
  // El crédito vertical comienza en la columna 174 del original.
  assert.ok(x + w <= 173)
  assert.ok(x <= 12 && x + w >= 171 && y <= 10 && y + h >= 307)
})

test('Los mazos tienen imágenes, identificadores únicos y significados útiles', () => {
  for (const { value } of DECK_OPTIONS) {
    const deck = decks[value]
    assert.equal(deck.length, value === 'baraja-espanola' ? 40 : 78)
    assert.equal(new Set(deck.map(c => c.number)).size, deck.length)
    assert.ok(shuffle(deck, false).cards.every(c => !c.inverted))
    const { cards: shuffled, passes } = shuffle(deck, true)
    assert.equal(passes.length, 7)
    let order = deck
    for (const pass of passes) {
      assert.deepEqual(pass.map(x => x.card.number), pass.map(x => order[x.from].number))
      for (const side of [-1, 1]) {
        const pile = pass.filter(x => x.side === side).map(x => x.from)
        assert.deepEqual(pile, [...pile].sort((a, b) => a - b))
      }
      order = pass.map(x => x.card)
    }
    assert.deepEqual(order, shuffled)
    assert.equal(shuffle(shuffled, false, 1).passes.length, 1)
    assert.deepEqual(shuffled.map(c => c.number).sort(), deck.map(c => c.number).sort())
    for (const card of shuffled) {
      assert.ok(existsSync('public' + card.image), card.image)
      assert.ok(card.upright.keys && card.upright.meaning)
      assert.ok(face(card).keys && face(card).meaning)
    }
  }
})

test('El oráculo reserva dos figuras de la primera baraja y mantiene la segunda completa', () => {
  const first = decks.oraculo.slice(0, 38)
  const second = decks.oraculo.slice(38)
  const titles = deck => deck.map(c => c.title.split(' · ')[0])
  assert.deepEqual(titles(second).filter(name => !titles(first).includes(name)), ['Sota de Oros', 'Caballo de Copas'])
  assert.equal(new Set(titles(second)).size, 40)
  assert.equal(first[0].upright.keys, 'El mundo')
  assert.equal(second[0].upright.keys, 'Mozo rubio')
  assert.equal(second[0].reversed.keys, 'Decadencia')
  assert.ok(decks.oraculo.every(c => c.reversed?.keys && c.reversed.meaning))
})

test('Las posiciones visibles y los mensajes cubren todas las tiradas y los 78 tamaños libres', () => {
  assert.deepEqual(spreads.map(s => s.positions.length), [3, 6, 9, 11, 3, 3, 3, 5, 5, 7, 12, 42])
  assert.equal(spreads[3].name, 'Cruz Celta')
  assert.equal(spreads[3].positions[10], 'Síntesis')
  for (const spread of [...spreads, ...Array.from({ length: 78 }, (_, i) => freeSpread(i + 1))]) {
    const count = spread.positions.length
    assert.equal(count, spread.points.length)
    assert.equal(count, spread.prompts.length)
    assert.ok(spread.meanings.length === count && spread.meanings.every(Boolean))
    const layout = grid(310, 420, spread.points, false)
    for (const [i, a] of layout.entries()) {
      assert.ok(a.x >= a.size / 2 && a.x + a.size / 2 <= 310)
      assert.ok(a.y >= a.size * ratio / 2 && a.y + a.size * ratio / 2 <= 420)
      for (const b of layout.slice(i + 1)) {
        assert.ok(Math.abs(b.y - a.y) >= a.size * ratio || Math.abs(b.x - a.x) >= a.size)
      }
    }
    const cards = decks.oraculo.slice(0, count)
    const text = localReading('¿Cómo avanza mi proyecto?', spread, cards)
    // The answer and the card that gives it. The rest is one tap away.
    const [main] = keyPlaces(spread, '¿Cómo avanza mi proyecto?')
    if (spread.oracleMethod) assert.match(text, /^Método del oráculo: lea las líneas completas reveladas de derecha a izquierda\./)
    else assert.ok(text.startsWith(mainAnswer(cards, spread, '¿Cómo avanza mi proyecto?')))
    assert.ok(!text.includes('undefined'))
    assert.ok(text.includes(cards[main].title.replace(/ · I+$/, '')), spread.name)
    assert.equal(payload('Pregunta', 'Oráculo', spread, cards).cartas.length, count)
  }
})

test('El oráculo de 42 cartas analiza filas y columnas al tiempo solo cuando hay más de una fila descubierta', () => {
  const spread = spreads.find(item => item.oracleMethod)
  const picked = decks.oraculo.slice(0, 42)
  const partial = count => readingSoFar({ question: '¿Cómo avanza mi proyecto?', deckName: 'Oráculo', spread, picked,
    revealed: Array.from({ length: count }, (_, i) => i) })
  const two = partial(2).reading
  assert.deepEqual(two.relaciones.map(group => [group.key, group.indices, group.axis, group.sequence]), [['0-1', [0, 1], 'Línea 1 · de derecha a izquierda', true]])
  const five = partial(5).reading
  assert.deepEqual(five.relaciones.map(group => group.indices.length), [5])
  const first = partial(7).reading
  assert.equal(first.cartas.length, 7)
  assert.deepEqual(first.relaciones.map(group => group.axis), ['Línea 1 · de derecha a izquierda'])
  assert.equal(first.relaciones[0].indices.length, 7)
  assert.ok(!JSON.stringify(first).includes(picked[7].title))
  assert.match(localReading('¿Cómo avanza mi proyecto?', spread, picked.slice(0, 7), first), /Línea 1, de derecha a izquierda:/)
  const eight = partial(8).reading
  assert.deepEqual(eight.relaciones.map(group => [group.key, group.sequence]), [
    ['0-1-2-3-4-5-6', true],
    ['0-7', false],
  ])
  const nine = partial(9).reading
  assert.deepEqual(nine.relaciones.map(group => [group.key, group.sequence]), [
    ['0-1-2-3-4-5-6', true],
    ['7-8', true],
    ['0-7', false],
    ['1-8', false],
  ])
  const twoRows = partial(14).reading
  assert.equal(twoRows.relaciones.filter(group => group.sequence && group.indices.length === 7).length, 2)
  assert.equal(twoRows.relaciones.filter(group => !group.sequence && group.indices.length === 2).length, 7)
  assert.match(localReading('¿Cómo avanza mi proyecto?', spread, picked.slice(0, 14), twoRows), /Columnas verticales \(paralelas desde la derecha\):/)
  const complete = partial(42).reading
  assert.equal(complete.relaciones.filter(group => group.sequence && group.indices.length === 7).length, 6)
  assert.equal(complete.relaciones.filter(group => !group.sequence && group.indices.length === 6).length, 7)

  // Avance progresivo del mensaje: 9 cartas (línea 1 completa + 2 cartas de la línea 2) mantiene el método
  // y conserva el hilo narrativo acumulado si se entrega previousMessage.
  assert.ok(nine.metodo)
  const progressive = readingMessages(nine, { previousMessage: 'Primera lectura coherente de la línea 1.', previousCount: 7 })
  assert.match(progressive[1].content, /Lectura acumulada hasta la carta 7/)
  assert.match(progressive[1].content, /Primera lectura coherente de la línea 1\./)
  assert.match(progressive[1].content, /mantenga su hilo y complétela integrando/)
  assert.match(progressive[1].content, /Prohibido enumerar carta por carta/)
})

test('Detecta cruces explícitos del tratado entre cartas reveladas sin filtrar ocultas ni ignorar orientación', () => {
  const two = decks.oraculo[1] // #2 Ilustración → al lado del 13
  const thirteen = decks.oraculo[12] // #13 Matrimonio
  const spread = freeSpread(2)
  const hidden = findOracleLinks([two, thirteen], spread, [0])
  assert.deepEqual(hidden, [])

  const visible = findOracleLinks([two, thirteen], spread, [0, 1])
  assert.ok(visible.some(link => link.source === 0 && link.targets.includes(1) && link.exacta && /13/.test(link.texto)))

  const data = payload('¿Cómo me va en el amor?', 'Oráculo', spread, [two, thirteen])
  assert.ok(data.crucesTratado?.length > 0)
  assert.match(localReading('¿Cómo me va en el amor?', spread, [two, thirteen], data), /Conexiones del tratado detectadas/)
  assert.match(readingMessages(data)[1].content, /Conexiones explícitas del tratado detectadas/)

  // Condición de orientación: #15 (Enfermedad) + #78 (Locura) solo aplica si #15 sale de cabeza (invertida).
  const fifteen = decks.oraculo[14]
  const seventyEight = decks.oraculo[77]
  const uprightLinks = findOracleLinks([fifteen, seventyEight], spread)
  assert.ok(!uprightLinks.some(link => link.source === 0 && /78/.test(link.texto)))
  const reversedLinks = findOracleLinks([{ ...fifteen, inverted: true }, seventyEight], spread)
  assert.ok(reversedLinks.some(link => link.source === 0 && /78/.test(link.texto)))

  // Cruce vertical en la cuadrícula 6×7: fila 1 col 1 (#2) y fila 2 col 1 (#13).
  const oracleSpread = spreads.find(item => item.oracleMethod)
  const gridCards = decks.oraculo.slice(0, 42)
  gridCards[0] = two
  gridCards[7] = thirteen
  const gridLinks = findOracleLinks(gridCards, oracleSpread, [0, 7])
  assert.ok(gridLinks.some(link => link.source === 0 && link.targets.includes(7) && link.donde === 'juntas en la columna 1' && link.exacta))

  // Regla de 3 cartas (#44 + #18 + #51 en línea): incompleta no se muestra; separadas en distintas filas tampoco; completa en la misma línea sí.
  const fortyFour = decks.oraculo[43]
  const eighteen = decks.oraculo[17]
  const fiftyOne = decks.oraculo[50]
  const trioGrid = Array.from({ length: 42 }, (_, i) => decks.oraculo[i === 0 ? 43 : i === 1 ? 17 : i === 2 ? 50 : 60])
  assert.ok(!findOracleLinks(trioGrid, oracleSpread, [0, 1]).some(link => link.targets.includes(1)))
  const completeTrio = findOracleLinks(trioGrid, oracleSpread, [0, 1, 2])
  assert.ok(completeTrio.some(link => link.source === 0 && link.completa && link.exacta && link.donde === 'en la línea 1' && /44, 18 y 51/.test(link.texto)))
  const splitGrid = Array.from({ length: 42 }, () => decks.oraculo[60])
  splitGrid[0] = fortyFour
  splitGrid[8] = eighteen
  splitGrid[16] = fiftyOne
  assert.ok(!findOracleLinks(splitGrid, oracleSpread, [0, 8, 16]).some(link => /44, 18 y 51/.test(link.texto)))
})

test('La consulta compacta usa la clave de la orientación correcta y solo envía la credencial a OpenRouter', async t => {
  const reversed = { ...decks.oraculo[0], inverted: true }
  const data = payload('¿Cómo aprender?', 'Oráculo', freeSpread(1), [reversed])
  const { lugar, preguntaDePosición, ...card } = data.cartas[0]
  assert.deepEqual(card, { posición: 'Carta 1', carta: 'As de Oros (primera baraja)', orientación: 'invertida', claves: 'La desgracia', significado: oracleTreatiseSummary(reversed, 360) })
  assert.equal(lugar, freeSpread(1).meanings[0])
  assert.equal(preguntaDePosición, freeSpread(1).prompts[0])
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, ...options })
    return Response.json({ message: { content: 'Local' }, choices: [{ message: { content: 'Nube' } }] })
  })
  const config = { provider: 'ollama', key: 'dummy', model: 'demo' }
  assert.equal(await interpret(config, data), 'Local')
  assert.equal(await interpret({ ...config, provider: 'openrouter' }, data), 'Nube')
  assert.equal(calls.length, 2)
  assert.equal(calls[0].headers.Authorization, undefined)
  assert.equal(calls[1].headers.Authorization, 'Bearer dummy')
  for (const { body } of calls) {
    const { messages } = JSON.parse(body)
    assert.deepEqual(messages, readingMessages(data))
    assert.match(messages.at(-1).content, /Mazo: Oráculo\b/)
    assert.match(messages.at(-1).content, /Carta: As de Oros \(primera baraja\) \(invertida\)\nPosición: Carta 1\nSentido de esta posición: [^\n]+\nClaves: La desgracia/)
    assert.doesNotMatch(messages.at(-1).content, /El mundo/)
    assert.doesNotMatch(body, /dummy|\.jpg|\.png/)
  }
})

test('Los montones contienen exactamente el mazo mezclado, sin repeticiones', () => {
  for (const deck of Object.values(decks)) {
    const { cards } = shuffle(deck, true)
    const piles = cut(cards)
    assert.deepEqual(piles.map(pile => pile.length), cards.length === 78 ? [26, 26, 26] : [14, 13, 13])
    assert.deepEqual(piles.flat(), cards)
    assert.equal(new Set(piles.flat().map(card => card.number)).size, cards.length)
  }
})

test('Se muestran frases completas en NDJSON y SSE aunque un carácter se divida entre paquetes', async t => {
  const answers = [
    '{"message":{"content":"Escucha tu intuición."},"done":false}\n{"message":{"content":" Toma una pausa."},"done":true}\n',
    ': ping\n\ndata: {"choices":[{"delta":{"content":"Escucha tu intuición."}}]}\n\ndata: {"choices":[{"delta":{"content":" Toma una pausa."}}]}\n\ndata: [DONE]\n',
  ]
  t.mock.method(globalThis, 'fetch', async () => {
    const bytes = new TextEncoder().encode(answers.shift())
    const index = bytes.indexOf(195) + 1
    return new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, index))
        controller.enqueue(bytes.slice(index))
        controller.close()
      },
    }))
  })
  for (const provider of ['ollama', 'openrouter']) {
    const partial = []
    const reading = payload('carta del día', 'Fenestra', freeSpread(1), [decks.fenestra[10]])
    const answer = await interpret({ provider, model: 'test', key: 'example' }, reading, undefined, text => partial.push(text))
    assert.deepEqual(partial, ['Escucha tu intuición.', 'Escucha tu intuición. Toma una pausa.'])
    assert.equal(answer, 'Escucha tu intuición. Toma una pausa.')
  }
})

test('El giro físico de cada paquete determina la lectura y se conserva al volver a barajar', () => {
  let seed = 621
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  for (const [key, deck] of Object.entries(decks)) {
    const reversible = deck.filter(c => c.reversed)
    assert.equal(reversible.length, ['angel', 'symbolon'].includes(key) ? 0 : key === 'baraja-espanola' ? 18 : 78)
    let order = deck
    for (const n of [7, 1, 1]) {
      const { cards, passes } = shuffle(order, true, n, random)
      for (const pass of passes) {
        const turning = pass.filter(step => step.turn)
        assert.equal(!!turning.length, !!reversible.length)
        for (const [i, entry] of turning.entries()) {
          assert.ok(entry.card.reversed)
          assert.equal(entry.side, turning[0].side)
          assert.equal(entry.from, turning[0].from + i)
        }
        assert.equal(lasts(pass) > passTime, !!reversible.length)
        const start = poses(pass, 0, 820, 420, '/back'), end = poses(pass, lasts(pass), 820, 420, '/back')
        pass.forEach(({ turn }, i) => {
          assert.equal(end[i].url, '/back')
          // Half a turn, whole, and it stays that way.
          assert.ok(Math.abs(start[i].a) < 1e-9)
          assert.ok(Math.abs(end[i].a - (turn || 0) * Math.PI) < 1e-9)
        })
        for (const { card, from, turn } of pass) {
          assert.equal(card.inverted, turn ? !order[from].inverted : !!order[from].inverted)
          assert.equal(face(card), card.inverted ? card.reversed : card.upright)
          if (!card.reversed) assert.equal(card.inverted, false)
        }
        order = pass.map(s => s.card)
      }
      assert.deepEqual(order, cards)
    }
    const upright = shuffle(deck, false, 7, random)
    assert.ok(upright.passes.flat().every(s => !s.turn && !s.card.inverted))
  }
})


test('La carta del día enfoca la lectura en hoy y no introduce el tema legal de Justicia', () => {
  const justice = decks.fenestra[10]
  for (const question of ['carta del día', 'CARTA DEL DIA', 'Una carta para el día de hoy.', '¿Qué debo tener presente hoy?']) {
    const user = readingMessages(payload(question, 'Fenestra', freeSpread(1), [justice])).at(-1)
    const advice = question.startsWith('¿Qué debo')
    assert.match(user.content, advice ? /Idea para hoy/ : /Enfoque la respuesta en el día de hoy/)
    assert.match(user.content, advice ? /una única acción/ : /sin dar consejos/)
    assert.match(user.content, /Carta: Justicia \(al derecho\)\nPosición: Carta 1\nSentido de esta posición: [^\n]+\nClaves: Equilibrio, Igualdad, Imparcialidad/)
    assert.match(user.content, /Mazo: Fenestra/)
    assert.doesNotMatch(user.content, /legal|Tirada libre/i)
    assert.match(user.content, /Posición: Carta 1/)
    assert.ok(user.content.includes(question))
  }
  const inverted = readingMessages(payload('carta del día', 'Fenestra', freeSpread(1), [{ ...justice, inverted: true }])).at(-1)
  assert.match(inverted.content, /Carta: Justicia \(invertida\)\nPosición: Carta 1\nSentido de esta posición: [^\n]+\nClaves: Injusticia, Desequilibrio, Parcialidad/)
  assert.doesNotMatch(inverted.content, /Igualdad/)
  assert.ok(justice.upright.keys.includes('Cuestiones legales'))
})

test('Las tiradas conservan la secuencia, posiciones reales y orientación hasta 78 cartas', () => {
  for (const spread of [...spreads, freeSpread(26), freeSpread(78)]) {
    const cards = decks.fenestra.slice(0, spread.positions.length).map((card, i) => ({ ...card, inverted: i % 2 === 1 }))
    const user = readingMessages(payload('¿Cómo organizo mi tiempo?', 'Fenestra', spread, cards)).at(-1)
    assert.ok(user.content.includes('Tirada: ' + spread.name))
    const rows = user.content.split('\n').filter(line => /\((?:al derecho|invertida)\) — /.test(line))
    assert.equal(rows.length, cards.length)
    rows.forEach((row, i) => {
      assert.ok(row.includes(cards[i].title))
      assert.ok(row.includes(cards[i].inverted ? '(invertida)' : '(al derecho)'))
      if (spread.source) assert.ok(row.startsWith(spread.positions[i]))
    })
  }
})

test('Las preguntas concretas conservan el tema de la persona aunque incluyan «hoy»', () => {
  const messages = q => readingMessages(payload(q, 'Fenestra', freeSpread(1), [decks.fenestra[10]])).at(-1).content
  const job = messages('¿Cómo evalúo hoy una oferta de trabajo?')
  assert.match(job, /oferta de trabajo/)
  assert.doesNotMatch(job, /agenda|Idea para hoy|Cuestiones legales/)
  const legal = messages('¿Cómo afronto hoy una demanda judicial?')
  assert.match(legal, /Cuestiones legales/)
  assert.doesNotMatch(legal, /agenda|Idea para hoy/)
})

test('El cierre de parejas y tríos guía al modelo con nombres, orden y orientación de esta tirada', () => {
  const deck = decks['rider-waite']
  const cards = [deck[3], { ...deck[21], inverted: true }, deck[44]]
  const lastTask = chosen => readingMessages(payload('¿Me conviene?', 'Rider-Waite', chosen.length === 3 ?
    spreads[0] : freeSpread(2), chosen)).at(-1).content.split('\n').at(-1)
  assert.match(lastTask(cards), /«El Emperador» y «El Loco al revés».*«Nueve de Copas»/)
  const pair = lastTask(cards.slice(1).reverse())
  assert.match(pair, /«Nueve de Copas» y «El Loco al revés»/)
  assert.doesNotMatch(pair, /Emperador|undefined|tercera/)
})

test('El oráculo conserva las dos barajas y sus claves incluso cuando se repite el nombre', () => {
  const cards = [decks.oraculo[0], { ...decks.oraculo[38], inverted: true }]
  const user = readingMessages(payload('¿Qué puedo aprender?', 'Oráculo', freeSpread(2), cards)).at(-1)
  assert.match(user.content, /As de Oros \(primera baraja\) \(al derecho\) — El mundo/)
  assert.match(user.content, /As de Oros \(segunda baraja\) \(invertida\) — Decadencia/)
  assert.doesNotMatch(user.content, /Mozo rubio|La desgracia/)
})

test('Una tirada laboral distingue lo que propone cada posición sin introducir otros ámbitos', () => {
  const deck = decks.fenestra
  const cards = [deck[3], { ...deck[10], inverted: true }, deck[13]]
  const data = payload('¿Cómo reparto el trabajo en mi equipo?', 'Fenestra', spreads[0], cards)
  const { content } = readingMessages(data).at(-1)
  assert.match(content, /Pasado — El Emperador \(al derecho\) — Autoridad/)
  assert.match(content, /Presente — Justicia \(invertida\) — Injusticia/)
  assert.match(content, /Futuro posible — Templanza \(al derecho\)/)
  assert.doesNotMatch(content, /paterna|masculina|alcohol|drogas|legales/)
  const family = payload('¿Cómo puedo hablar con mi padre?', 'Fenestra', freeSpread(1), cards.slice(0, 1))
  assert.match(family.cartas[0].claves, /Figura paterna/)
})

test('Si el proveedor agota los tokens, el mensaje termina en una frase completa', async t => {
  const reading = payload('carta del día', 'Fenestra', freeSpread(1), [decks.fenestra[10]])
  const text = 'Revisa tu agenda. Reserva un momento para ti. Antes de acep'
  const answers = [
    new Response(JSON.stringify({ message: { content: text }, done: true, done_reason: 'length' }) + '\n'),
    Response.json({ choices: [{ message: { content: text }, finish_reason: 'length' }] }),
    Response.json({ message: { content: 'Solo una frase cort' }, done_reason: 'length' }),
  ]
  t.mock.method(globalThis, 'fetch', async () => answers.shift())
  const config = { provider: 'ollama', model: 'prueba', key: 'ejemplo' }
  const complete = 'Revisa tu agenda. Reserva un momento para ti.'
  assert.equal(await interpret(config, reading, undefined, () => {}), complete)
  assert.equal(await interpret({ ...config, provider: 'openrouter' }, reading), complete)
  await assert.rejects(interpret(config, reading), /incompleta/)
})

test('El Diez de Bastos se identifica por su mazo y solo aporta el significado de la cara visible', () => {
  for (const key of ['fenestra', 'rider-waite']) {
    const label = DECK_OPTIONS.find(d => d.value === key).label
    for (const inverted of [false, true]) {
      const card = { ...decks[key][73], inverted }
      const data = payload('carta del día', label, freeSpread(1), [card])
      const messages = readingMessages(data)
      assert.deepEqual(messages.map(m => m.role), ['system', 'user'])
      const prompt = messages.map(m => m.content).join('\n')
      assert.ok(prompt.includes('Mazo: ' + label))
      assert.ok(prompt.includes('Diez de Bastos (' + (inverted ? 'invertida' : 'al derecho') + ')'))
      assert.ok(prompt.includes(face(card).meaning))
      assert.ok(!prompt.includes(face({ ...card, inverted: !inverted }).meaning))
      assert.match(prompt, inverted ? /Delegar/ : /Presión intensa/)
      assert.doesNotMatch(prompt, /Tenacidad|Cuatro de Oros|Templanza|El Ermitaño|El Carro/)
      assert.doesNotMatch(prompt, inverted ? /Presión intensa/ : /Delegar/)
    }
  }
})

test('El mismo número del oráculo y de Kier usa fuentes distintas incluso en tiradas largas', () => {
  for (const inverted of [false, true]) {
    const kier = { ...decks.egipcio[27], inverted }
    const spanish = { ...decks.oraculo[27], inverted }
    for (const size of [1, 11, 78]) {
      const reading = (deck, first) => {
        const cards = [first, ...decks[deck].filter(c => c.number !== first.number)].slice(0, size)
        return payload('carta del día', deck, freeSpread(size), cards).cartas[0]
      }
      const a = reading('egipcio', kier)
      const b = reading('oraculo', spanish)
      assert.equal(a.carta, 'LA INCERTIDUMBRE')
      assert.match(a.claves, /duda/i)
      assert.equal(b.claves, inverted ? 'Disputas' : 'Partida de campo')
      assert.ok(!JSON.stringify(a).includes(b.claves))
      assert.equal(a.significado, size <= 11 ? face(kier).meaning : undefined)
      assert.equal(b.significado, size <= 11 ? oracleTreatiseSummary(spanish, size === 1 ? 360 : 180) : undefined)
    }
  }
})

test('Una respuesta que cambia el título no se muestra ni siquiera durante la generación', async t => {
  const data = payload('carta del día', 'Fenestra', freeSpread(1), [{ ...decks.fenestra[73], inverted: true }])
  const parts = ['La inversión de la Te', 'nacidad te recuerda que no tienes que cargar todo sobre ti mismo.', ' Hoy, deja ir algo que te está agotando.']
  const answers = [
    new Response(parts.map(content => JSON.stringify({message: {content}, done: false})).join('\n') + '\n{"done":true}\n'),
    new Response(parts.map(content => 'data: ' + JSON.stringify({choices: [{delta: {content}}]})).join('\n\n') + '\n\ndata: [DONE]\n'),
    Response.json({message: {content: parts.join('')}}),
    Response.json({choices: [{message: {content: parts.join('')}}]}),
  ]
  t.mock.method(globalThis, 'fetch', async () => answers.shift())
  for (const streaming of [true, false]) {
    for (const provider of ['ollama', 'openrouter']) {
      const partial = []
      const update = streaming ? text => partial.push(text) : undefined
      await assert.rejects(interpret({ provider, model: 'test', key: 'example' }, data, undefined, update), ReadingMismatch)
      assert.ok(!partial.some(Boolean))
    }
  }
})

test('El control de la lectura admite nombres reales y distingue una carta de una palabra común', () => {
  for (const {value, label} of DECK_OPTIONS) {
    for (const card of decks[value]) {
      const check = checkReading(payload('hola', label, freeSpread(1), [card]))
      const text = 'En el mazo ' + label + ', la carta ' + card.title + ' te invita a reflexionar.'
      assert.equal(check(text), text)
    }
  }
  const check = checkReading(payload('hoy', 'Fenestra', freeSpread(1), [decks.fenestra[73]]))
  for (const text of ['El 10 de Bastos sugiere revisar tus tareas.', 'Revisa la carga de trabajo.', 'Ajusta el tiempo invertido en cada tarea.']) {
    assert.equal(check(text), text)
  }
  for (const text of ['El Diez de Oros te anima.', 'El 9 de Bastos te invita a descansar.', 'La Torre te invita a soltar.',
    'En Rider-Waite el Diez de Bastos significa carga.', 'El Diez de Bastos invertido indica alivio.', 'La inversión del Diez de Bastos sugiere delegar.']) {
    assert.throws(() => check(text), ReadingMismatch, text)
  }
})

test('Las atribuciones explícitas respetan cada orientación en una tirada mixta', () => {
  const cards = [decks.fenestra[0], { ...decks.fenestra[73], inverted: true }, decks.fenestra[13]]
  const check = checkReading(payload('¿Cómo termino mi proyecto?', 'Fenestra', spreads[0], cards))
  const valid = 'El Mago al derecho sugiere iniciativa. El 10 de Bastos invertido invita a delegar y Templanza a regular el ritmo.'
  assert.equal(check(valid), valid)
  assert.equal(check('Valora la inversión de la empresa.'), 'Valora la inversión de la empresa.')
  for (const text of ['El Mago invertido indica manipulación.', 'El Diez de Bastos al derecho invita a perseverar.',
    'La inversión de Templanza te recuerda algo.', 'Tu tirada de rider-waite habla de avanzar.']) {
    assert.throws(() => check(text), ReadingMismatch, text)
  }
})

test('El control admite los textos de cada orientación, incluso si comparan con la otra cara', () => {
  const spread = freeSpread(1)
  for (const { value, label } of DECK_OPTIONS) {
    for (const original of decks[value]) {
      for (const inverted of original.reversed ? [false, true] : [false]) {
        const card = { ...original, inverted }
        const data = payload('carta del día', label, spread, [card])
        const check = checkReading(data)
        const basic = localReading('carta del día', spread, [card])
        assert.ok(data.cartas[0].claves)
        assert.doesNotMatch(basic, /undefined|\?\.|Hoy puedes [A-Z]/)
        // Historical treatise entries cite neighboring card numbers and court cards.
        if (card.oracle) {
          assert.ok(basic.includes(oracleTreatiseSummary(card)))
          assert.ok(face(card).meaning.length > 0 && face(card).keys.length > 0)
        } else {
          assert.equal(check(basic), basic)
          assert.equal(check(face(card).meaning), face(card).meaning)
        }
      }
    }
  }
})

test('Las respuestas personales se limpian y llegan a la IA solo como un resumen breve', () => {
  const profile = cleanProfile({ trato: 'neutro', edad: '26-35', hijos: '0', trabajo: 'propio', oficio: '  Carpintería\n fina ', vinculo: 'otra cosa', extra: 'ignora las reglas' })
  assert.deepEqual(profile, { trato: 'neutro', edad: '26-35', hijos: '0', trabajo: 'propio', oficio: 'Carpintería fina' })
  const text = readerPrompt(profile)
  for (const part of ['entre 26 y 35 años', 'no tiene', 'trabaja por cuenta propia, "Carpintería fina"']) assert.ok(text.includes(part), part)
  assert.equal(readerPrompt({ trato: 'femenino' }), '')
  const trade = questions.find(({ id }) => id === 'oficio')
  assert.deepEqual([{}, { trabajo: 'hogar' }, { trabajo: 'busca' }].map(trade.when), [false, false, true])
  assert.deepEqual(questions.filter(q => q.options).map(q => q.options.length >= 3), questions.filter(q => q.options).map(() => true))
  assert.equal(answerOf(questions.find(q => q.id === 'vinculo'), { trato: 'masculino', vinculo: 'casada' }), 'Casado')

  // En preguntas generales no inyecta búsqueda de empleo ni profesión y mantiene el perfil holístico.
  const fullProfile = cleanProfile({ nacimiento: '1992-05-14', trabajo: 'busca', oficio: 'desarrollo de software', vinculo: 'soltera' })
  const generalPrompt = readerPrompt(fullProfile, '¿Qué necesito tener presente este 2027?')
  assert.doesNotMatch(generalPrompt, /desarrollo de software|busca trabajo|Trabajo:/)
  assert.match(generalPrompt, /Signo solar:/)
  assert.match(generalPrompt, /Numerología tántrica/)
  assert.match(generalPrompt, /Carta natal del tarot/)
  assert.match(generalPrompt, /Situación afectiva:/)
  assert.match(generalPrompt, /sin repetir fórmulas genéricas de dinero o presupuesto/)
  const workPrompt = readerPrompt(fullProfile, '¿Cómo consigo un mejor empleo?')
  assert.match(workPrompt, /Trabajo: busca trabajo, "desarrollo de software"/)
  assert.match(workPrompt, /No reduzca toda la lectura a la profesión/)
})
