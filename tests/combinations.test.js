import test from 'node:test'
import assert from 'node:assert/strict'
import { decks } from '../src/reading/decks.js'
import { spreads, freeSpread } from '../src/reading/spreads.js'
import { combinations } from '../src/reading/combinations.js'
import { documented, repeatedRank, suitRule } from '../src/reading/pairings.js'
import { around, highlights, relationshipPrompt, searchContext } from '../src/reading/readingContext.js'
import { interpret, localReading, payload, readingMessages } from '../src/reading/interpret.js'
import { clarify } from '../src/reading/conversation.js'
import { checkReading, ReadingMismatch } from '../src/reading/checkReading.js'
import { oracleThemes } from '../src/reading/oracle.js'
import { snapshot, restore } from '../src/reading/history.js'

function pick(deck, ...ids) {
  return ids.map(id => {
    const card = decks[deck].find(c => c.number === Math.abs(id))
    assert.ok(card && (id > 0 || card.reversed))
    return { ...card, inverted: id < 0 }
  })
}
const tarot = (...ids) => pick('rider-waite', ...ids)
const spanish = (...ids) => pick('baraja-espanola', ...ids)
const oracle = (...ids) => pick('oraculo', ...ids)
const trio = (cards, q = '') => combinations(cards, spreads[0], q)[0]
const config = { provider: 'openrouter', key: 'solo-prueba', model: 'prueba', embeddingModel: 'embeddinggemma:latest' }

test('Una carta oculta no aporta ni título ni significado ni crea una vecindad a través del hueco', () => {
  const cards = tarot(4, 3, 1)
  assert.deepEqual(combinations(cards, spreads[0], '', [2, 0]), [])
  const partial = combinations(cards, spreads[0], '', [1, 0])
  assert.deepEqual(partial.map(g => g.indices), [[0, 1]])
  assert.doesNotMatch(JSON.stringify(partial), /Mago|talento/)
  const all = combinations(cards, spreads[0], '', [2, 0, 1])
  assert.deepEqual(around(all, 0)[0].indices, [0, 1])
  assert.deepEqual(around(all, 1)[0].indices, [0, 1, 2])
  assert.deepEqual(around(all, 2)[0].indices, [1, 2])
  assert.equal(around(all, 1).length, 3)
})

test('El control reconoce alias de las figuras y distingue las dos barajas con el mismo naipe', () => {
  const verify = checkReading(payload('Consulta', 'Rider-Waite', spreads[0], tarot(34, 61, 37)))
  assert.doesNotThrow(() => verify('Entre el Caballo de Oros y el As de Copas, el Paje de Espadas pide claridad.'))
  assert.throws(() => verify('El Paje de Oros te pide prudencia.'), ReadingMismatch)
  const double = checkReading(payload('Consulta', 'Oráculo', freeSpread(2), oracle(1, -39)))
  assert.doesNotThrow(() => double('El As de Oros de la segunda baraja invertido.'))
  assert.throws(() => double('As de Oros (primera baraja) invertido.'), ReadingMismatch)
  assert.throws(() => double('El As de Oros de la segunda baraja al derecho.'), ReadingMismatch)
  assert.equal(oracleThemes.length, decks.oraculo.length)
  assert.ok(oracleThemes.every(pair => pair.length === 2 && pair[0] && pair[1]))
})

test('La Emperatriz cambia según el orden, la orientación y el contexto familiar', () => {
  const upright = trio(tarot(4, 3, 1), '¿Cómo empiezo un proyecto?')
  assert.match(upright.text, /Emperador.*Emperatriz.*Mago.*tarea/)
  assert.doesNotMatch(upright.text, /materna|paterna/)
  assert.match(upright.rules[0].href, /learntarot.com\/maj04/)
  assert.match(trio(tarot(4, 3, 1), 'Mi familia').text, /paterna.*materna/)
  assert.match(trio(tarot(4, -3, 1)).text, /desgaste/)
  assert.ok(!trio(tarot(4, -3, 1)).rules.some(r => r.kind === 'Pareja documentada'))
  assert.notEqual(trio(tarot(1, 3, 4)).text, upright.text)
  assert.equal(trio(pick('fenestra', 4, 3, 1), '¿Cómo empiezo un proyecto?').text, upright.text)
})

test('Cada arcano mayor participa en parejas contrastadas con el curso de Bunning', () => {
  const deck = decks['rider-waite']
  const covered = new Set()
  let count = 0
  for (const [i, a] of deck.entries()) {
    for (const b of deck.slice(i + 1)) {
      const note = documented([a, b])
      if (!note) continue
      assert.match(note.href, /^https:\/\/www\.learntarot\.com\/maj\d\d\.htm$/)
      assert.deepEqual(documented([b, a]), note)
      assert.ok(!documented([{ ...a, inverted: true }, b]))
      for (const c of [a, b]) if (!c.suit) covered.add(c.title)
      count++
    }
  }
  assert.equal(covered.size, 22)
  assert.ok(count >= 98)
})

test('Al cambiar el orden de una pareja se distingue su recorrido y se conserva la misma fuente', () => {
  for (const cards of [tarot(4, 3), tarot(-43, 39), spanish(1, 17)]) {
    const direct = combinations(cards, freeSpread(2))[0]
    const reverse = combinations(cards.toReversed(), freeSpread(2))[0]
    assert.deepEqual(direct.rules[0], reverse.rules[0])
    assert.notEqual(direct.text, reverse.text)
    assert.ok(direct.text.includes(direct.rules[0].note))
  }
})

test('Las parejas que Waite condiciona al orden solo aplican en ese orden y al derecho', () => {
  for (const [x, y, theme] of [[74, 59, /al acostarte/], [75, 47, /rivalidad/]]) {
    const rule = documented(tarot(x, y))
    assert.ok(rule.ordered)
    assert.match(rule.source, /Waite/)
    assert.match(rule.note, theme)
    assert.equal(combinations(tarot(x, y), freeSpread(2))[0].story, rule.note)
    for (const [a, b] of [[y, x], [-x, y], [x, -y], [-x, -y]]) {
      assert.ok(!documented(tarot(a, b))?.ordered)
      assert.doesNotMatch(combinations(tarot(a, b), freeSpread(2))[0].story, theme)
    }
    assert.ok(trio(tarot(1, x, y)).rules.some(r => r.ordered && r.pair))
  }
})

test('Una aclaración explícita sobre la anterior, la siguiente o un eje prima sobre los embeddings', () => {
  const data = spread => payload('Consulta', 'Fenestra', spread, decks.fenestra.slice(0, spread.positions.length))
  const choose = (spread, question, focus, hits = []) => highlights(data(spread), { question, focus, hits }).map(g => g.key)
  assert.equal(choose(spreads[0], '¿Cómo modifica la anterior a esta carta?', 1, ['1-2'])[0], '0-1')
  assert.equal(choose(spreads[0], '¿Qué aporta la siguiente?', 1, ['0-1'])[0], '1-2')
  assert.equal(choose(spreads[0], '¿Cómo influyen la anterior y la siguiente?', 1)[0], '0-1-2')
  assert.deepEqual(choose(spreads[2], '¿Y las diagonales?', 4).slice(0, 2), ['0-4-8', '6-4-2'])
  assert.equal(choose(spreads[2], '¿Cómo se lee la columna del presente?', 4)[0], '1-4-7')
  assert.equal(choose(spreads[3], '¿Cómo se lee el eje vertical?', 0)[0], '2-0-4')
  assert.equal(choose(spreads[3], '¿Y el eje horizontal?', 0)[0], '3-0-1')
  assert.ok(choose(spreads[3], '¿Cómo interviene la carta anterior?', 0).every(k => k.split('-').includes('0')))
})

test('El Caballero, la Sota y el As se leen según su baraja, también en las dos series del oráculo', () => {
  assert.match(trio(tarot(34, 61, 37)).text, /pregunta.*conversación/)
  assert.match(trio(spanish(9, 28, 11)).text, /hogar/)
  assert.match(trio(oracle(8, 26, 10)).text, /pausa.*confianza.*mesura/)
  assert.match(trio(oracle(8, -26, 10)).text, /pausa.*compromisos propios.*mesura/)
  assert.match(trio(oracle(47, 66, 49)).text, /resultado.*sirve.*mesa/)
  assert.match(trio(oracle(-8, -66, -49)).text, /cansancio.*inacción.*cambiar/)
  assert.ok(!repeatedRank(oracle(1, 39)))
  assert.ok(!documented(oracle(1, 10, 7)))
  const reading = payload('¿Cómo repartimos las tareas?', 'Baraja Española', spreads[0], spanish(9, 28, 11))
  const prompt = readingMessages(reading)[1].content
  assert.doesNotMatch(prompt, /El Nido|Caballero del orden|Dama del pensamiento/i)
  assert.match(prompt, /As de Copas \(al derecho\) — el hogar y el sentido de pertenencia/)
  assert.equal(spanish(11)[0].upright.keys, 'El Nido')
})

test('El nombre y la serie del oráculo fijan el ejemplar aunque la búsqueda local prefiera el otro', () => {
  const data = payload('Consulta', 'Oráculo', freeSpread(6), oracle(8, 26, 10, 47, -66, 49))
  const first = (question, hit) => highlights(data, { question, hits: [hit] })[0].key
  assert.equal(first('¿Qué aporta el Paje de Espadas · II?', '0-1-2'), '3-4-5')
  assert.equal(first('¿Qué aporta la Sota de Espadas de la segunda baraja?', '0-1-2'), '3-4-5')
  assert.equal(first('¿Y la Sota de Espadas de la primera serie?', '3-4-5'), '0-1-2')
  assert.equal(first('¿Qué dice la carta número 5?', '0-1-2'), '3-4-5')
  assert.equal(first('¿Y la anterior a la Sota de Espadas II?', '0-1-2'), '3-4')
  const check = checkReading(data)
  assert.doesNotThrow(() => check('La Sota de Espadas II invertida invita a actuar.'))
  assert.throws(() => check('La Sota de Espadas I invertida invita a actuar.'), ReadingMismatch)
  assert.throws(() => check('El Paje de Espadas de la segunda serie al derecho.'), ReadingMismatch)
})

test('Cada inversión disponible modifica la lectura de los tríos de ejemplo', () => {
  for (const cards of [tarot(4, 3, 1), tarot(34, 61, 37), spanish(9, 28, 11), oracle(8, 26, 10), oracle(47, 66, 49)]) {
    const versions = cards.reduce((rows, c) => rows.flatMap(row =>
      c.reversed ? [[...row, c], [...row, { ...c, inverted: true }]] : [[...row, c]]), [[]])
    assert.equal(new Set(versions.map(row => trio(row).text)).size, versions.length)
  }
})

test('Se distinguen el ejemplo documentado, las repeticiones y la lectura por palos', () => {
  assert.match(documented(tarot(-43, 39)).source, /Waite/)
  assert.ok(!documented(tarot(43, 39)))
  assert.match(documented(spanish(1, 11, 7)).note, /mensaje/)
  assert.ok(!documented(spanish(11, 1, 7)))
  assert.match(repeatedRank(spanish(2, 12)).note, /pacto/)
  assert.match(repeatedRank(spanish(-2, 12)).note, /términos/)
  assert.match(repeatedRank(spanish(9, 19, 29)).note, /desplazamiento/)
  assert.match(repeatedRank(tarot(24, 38)).note, /acuerdo/)
  assert.match(repeatedRank(tarot(-24, -38)).note, /desconfianza/)
  assert.ok(!repeatedRank(tarot(-24, 38)))
  assert.match(suitRule(spanish(11, 21)).note, /reparar/)
  assert.match(suitRule(spanish(21, 11)).note, /dificultad/)
  assert.match(suitRule(tarot(23, 24, 25)).note, /intensifica/)
  assert.match(suitRule(tarot(23, 51, 25)).note, /restan fuerza/)
  assert.match(suitRule(tarot(23, 37, 51)).note, /contrarrestan/)
  assert.match(suitRule(tarot(34, 61, 37)).note, /resistencia.*apoya/)
  assert.ok(!suitRule(tarot(1, 37, 51)))
})

test('Las tradiciones del mismo trío se distinguen en la ficha y aportan contexto sin inventar cartas', () => {
  const group = trio(spanish(2, 12, 22))
  assert.match(group.rules[0].source, /El Rey de Copas/)
  assert.match(group.rules[1].source, /Peralta Gil/)
  assert.match(group.rules[1].href, /#page=44$/)
  const spanishText = relationshipPrompt(payload('¿Qué nos conviene?', 'Baraja Española', spreads[0], spanish(2, 12, 22)))
  assert.match(spanishText, /seguridad.*decisión en equipo/)
  assert.doesNotMatch(spanishText, /Rey de Copas|Peralta/)
  const tarotText = relationshipPrompt(payload('¿Qué nos conviene?', 'Rider-Waite', spreads[0], tarot(24, 38, 52)))
  assert.match(tarotText, /seguridad.*reorganizar/)
  assert.ok(trio(tarot(24, 38, 52)).rules.some(r => r.href.includes('#page=50')))
  for (const cards of [spanish(-2, 12, 22), oracle(2, 11, 20), tarot(24, -38, 52)]) {
    assert.ok(!trio(cards).rules.some(r => r.kind === 'Trío de un mismo rango'))
  }
})

test('Las líneas reales conviven con el orden de elección en cada tirada', () => {
  for (const [spread, focus, axes] of [
    [spreads[1], 3, ['0-3-5', '3-1-4', '2-3-4']],
    [spreads[2], 4, ['1-4-7', '3-4-5', '0-4-8', '6-4-2']],
    [spreads[3], 0, ['2-0-4', '3-0-1', '0-1-2']],
    [freeSpread(78), 65, ['64-65-66', '64-65', '65-66']],
  ]) {
    const groups = combinations(decks.fenestra.slice(0, spread.positions.length), spread)
    const keys = around(groups, focus).map(g => g.key)
    assert.ok(axes.every(k => keys.includes(k)))
    assert.equal(new Set(keys).size, keys.length)
  }
})

test('La memoria prioriza una combinación sin perder posiciones y el historial recupera esa selección', () => {
  const spread = spreads[3], picked = decks.fenestra.slice(0, 11)
  const data = payload('Consulta', 'Fenestra', spread, picked)
  const hits = ['2-3', '7-8', '6-7-8']
  const selected = highlights(data, { hits })
  assert.equal(selected[0].key, hits[0])
  assert.equal(new Set(selected.flatMap(g => g.indices)).size, 11)
  const result = { text: 'Lectura de prueba.', by: 'Modelo', hits, vectors: [[0.1, 0.2]] }
  const record = snapshot({ deck: 'fenestra', question: 'Consulta', spread, picked, result, turns: [] })
  assert.deepEqual(record.result, { text: result.text, by: result.by, hits })
  assert.deepEqual(restore(record).result.hits, hits)
  record.result.hits = ['42-0', 'sin-formato', '2-3']
  assert.deepEqual(restore(record).result.hits, ['2-3'])
})

test('Se conserva el texto con y sin IA y se reconocen Paje y Caballo sin renombrar las cartas', () => {
  const cards = tarot(34, 61, 37)
  const spread = spreads[0], q = '¿Qué aporta el Paje de Espadas?'
  const data = payload(q, 'Rider-Waite', spread, cards)
  assert.match(localReading(q, spread, cards), /conversación sincera/)
  assert.match(readingMessages(data)[1].content, /Caballero de Oros → Sota de Espadas → As de Copas/)
  const many = payload(q, 'Rider-Waite', freeSpread(78), decks['rider-waite'])
  assert.deepEqual(highlights(many)[0].indices, [59, 60, 61])
  assert.deepEqual(highlights(many, { question: '¿Y el Caballo de Oros?' })[0].indices, [32, 33, 34])
  assert.ok(relationshipPrompt(many).length < 2800)
  assert.deepEqual(combinations(cards.slice(0, 1), freeSpread(1)), [])
})

test('Los embeddings priorizan relaciones reales y reutilizan la memoria local al aclarar dudas', async t => {
  const cards = tarot(4, 3, 1, 34, 61, 37, 24, 52, 74)
  const reading = payload('¿Cómo organizo la semana?', 'Rider-Waite', spreads[2], cards)
  const before = JSON.stringify(reading)
  const cache = new Map(), batches = [], chats = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const body = JSON.parse(options.body)
    if (url.endsWith('/embed')) {
      assert.ok(!options.headers.Authorization && body.input.length <= 16)
      batches.push(body.input.length)
      return Response.json({ embeddings: body.input.map(doc =>
        doc.includes('query:') || doc.includes('conversación sincera') ? [1, 0] : [0, 1]) })
    }
    chats.push(body.messages[1].content)
    return Response.json({ choices: [{ message: { content: 'Una pregunta clara puede abrir la conversación.' } }] })
  })
  const text = await interpret(config, reading, undefined, undefined, { cache })
  assert.ok(cache.size && batches.length >= 2)
  const calls = batches.length
  await clarify(config, { reading, text }, [], { question: '¿Cómo puedo decirlo?' }, undefined, undefined, { cards, cache })
  assert.deepEqual(batches.slice(calls), [1])
  assert.equal(chats.length, 2)
  for (const prompt of chats) {
    assert.match(prompt, /conversación sincera/)
    assert.doesNotMatch(prompt, /embeddinggemma|solo-prueba|https?:|\/images\/|\[1,0\]/)
  }
  assert.equal(JSON.stringify(reading), before)
})

test('Se conserva la combinación sin embeddings y una cancelación detiene la generación', async t => {
  const reading = payload('Trabajo', 'Rider-Waite', spreads[0], tarot(4, 3, 1))
  const notices = []
  t.mock.method(globalThis, 'fetch', async url => {
    assert.match(url, /embed$/)
    throw new Error('Sin Ollama')
  })
  const fallback = await searchContext(config.embeddingModel, reading, 'Trabajo', { report: s => notices.push(s) })
  assert.deepEqual(fallback.hits, [])
  assert.match(notices[0], /no disponible/)
  assert.match(relationshipPrompt(reading, fallback), /Emperatriz/)
  await assert.rejects(interpret(config, reading, AbortSignal.abort()), { name: 'AbortError' })
})
