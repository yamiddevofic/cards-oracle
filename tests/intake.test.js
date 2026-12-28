import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanContext, clarifyQuestion, dailyCard, intakeMessages, localClarifications, openReading, parseClarifications, withContext } from '../src/reading/intake.js'
import { decks } from '../src/reading/decks.js'
import { freeSpread } from '../src/reading/spreads.js'
import { combinations } from '../src/reading/combinations.js'
import { relationshipPrompt } from '../src/reading/readingContext.js'
import { payload, localReading, readingMessages } from '../src/reading/interpret.js'
import { studyData, studyMessages } from '../src/reading/deepen.js'
import { followUpMessages } from '../src/reading/conversation.js'
import { backup, matchesReading, restore, snapshot } from '../src/reading/history.js'

const config = { provider:'ollama', model:'llama3.2:3b' }
const prompt = '¿Qué opción estás considerando?'
const answer = 'Estoy pensando en volver con mi ex.'
const context = [{ prompt, answer }]
const question = '¿Me conviene?'
const spread = freeSpread(2)
const cards = [ { ...decks['rider-waite'][21], inverted:true }, decks['rider-waite'][44] ]
const name = 'Rider-Waite'
const data = payload(question, name, spread, cards, undefined, context)

test('La carta del día se reconoce al escribirla o dictarla sin confundirla con consultas sobre hoy', () => {
  for (const q of ['Carta del día', '  CARTA   DEL DIA. ', '¿Cuál es mi carta de hoy?',
    'Dame una carta para hoy, por favor.', 'Mi carta del día de hoy', 'Carta diaria', 'Una carta para el día de hoy']) {
    assert.equal(dailyCard(q), true, q)
    assert.equal(openReading(q), true, q)
    assert.deepEqual(localClarifications(q), [])
  }
  for (const q of ['¿Qué debería hacer hoy?', 'Lectura del día', 'Tres cartas para hoy', '¿Cómo preparo mi entrevista de hoy?',
    '¿Qué significa esta carta?', '¿Debería escribir una carta de despedida?',
    '¿Le mando una carta para el día de la madre?', 'Lectura general']) {
    assert.equal(dailyCard(q), false, q)
  }
})

test('Las aclaraciones sin modelo distinguen una decisión ambigua, un vínculo y una petición abierta', () => {
  for (const q of ['¿Me conviene?', '¿Y si espero?', '¿Volverá?', '¿Qué pasa con lo nuestro?', '¿Le digo?', '¿Cómo me irá?']) {
    const prompts = localClarifications(q)
    assert.equal(prompts.length, 2)
    assert.deepEqual(parseClarifications(prompts.join('\n'), q), prompts)
  }
  for (const q of ['Carta del día','lectura general','¿Cómo preparo mi examen del viernes?',
    '¿Cómo puedo cuidar a mi padre desde otra ciudad?', '¿Cómo repartimos las tareas de la casa?']) {
    assert.deepEqual(localClarifications(q), [])
  }
  assert.doesNotMatch(localClarifications('¿Volverá?').join(' '), /pareja|amor|ex /)
})

test('Los modelos pequeños pueden contestar CLARA ante una referencia vacía o devolver una frase mal formulada', async t => {
  let response = 'CLARA'
  t.mock.method(globalThis, 'fetch', async () => Response.json({message:{content:response}}))
  for (const [q, reply] of [['¿Me conviene?', 'CLARA'], ['¿Qué debería cambiar en esta situación?', '¿Qué situación se refiere?'],
    ['¿Cómo me irá?', '¿Qué tipo de situación o evento estás refiriéndote con «me irá»?']]) {
    response = reply
    assert.deepEqual(await clarifyQuestion(config, q), localClarifications(q))
  }
})

test('Se consulta una vez sin incluir la mesa, claves, notas ni lecturas previas', async t => {
  let count = 0
  t.mock.method(globalThis, 'fetch', async (url, req) => {
    count++
    const body = JSON.parse(req.body)
    assert.equal(url,'http://localhost:11434/api/chat')
    assert.deepEqual(body.messages, intakeMessages(question))
    assert.deepEqual(body.messages[1], { role:'user',content:'Consulta: "¿Me conviene?"' })
    assert.equal(req.headers.Authorization,undefined)
    assert.equal(body.options.num_predict,110)
    return Response.json({message:{content:prompt}})
  })
  const signal = new AbortController().signal
  for (const clear of ['Carta del día', 'una lectura general', '¿Cómo puedo organizarme con mi equipo?', '¿Cómo preparo la entrevista de trabajo que tengo el viernes?', '¿Qué debería saber antes de abrir una tienda de ropa con mi hermana?']) {
    assert.deepEqual(await clarifyQuestion(config,clear,signal),[])
  }
  assert.deepEqual(await clarifyQuestion({provider:'basic'},question,signal),[])
  assert.deepEqual(await clarifyQuestion({provider:'openrouter',key:''},question,signal),[])
  assert.equal(count,0)
  assert.deepEqual(await clarifyQuestion({ ...config,key:'invisible' },question,signal),[prompt])
  assert.equal(count,1)
})

test('Se aceptan como máximo dos aclaraciones distintas sin pedir datos identificables, la propia consulta ni órdenes', async t => {
  const second = '¿Qué te preocupa de esa elección?'
  const raw = '1. ¿Cuál es tu nombre?\n' + question + '\n' + prompt + '\n' + prompt + '\n' + second + '\n¿En qué te puedo ayudar?'
  assert.deepEqual(parseClarifications(raw, question),[prompt, second])
  assert.deepEqual(parseClarifications('CLARA.',question),[])
  assert.throws(()=>parseClarifications('Tu carta de hoy te anuncia cambios',question))
  assert.throws(()=>parseClarifications('¿Puedes enviar tu fecha de nacimiento?',question))
  assert.throws(()=>parseClarifications('¿Cuál es tu clave?',question))
  let body, auth
  t.mock.method(globalThis, 'fetch', async (url, req) => {
    assert.equal(url,'https://openrouter.ai/api/v1/chat/completions')
    body = req.body
    auth = req.headers.Authorization
    return Response.json({choices:[{message:{content:'CLARA'}}]})
  })
  assert.deepEqual(await clarifyQuestion({provider:'openrouter',model:'test',key:'invisible'},'¿Cómo desarrollo mi intuición?',new AbortController().signal),[])
  assert.equal(auth,'Bearer invisible')
  assert.ok(!body.includes('invisible'))
})

test('Solo las respuestas confirmadas orientan las combinaciones, la interpretación, la IA de la ficha y el hilo', () => {
  assert.equal(withContext(question,context),question + ' ' + answer)
  assert.deepEqual(cleanContext([{prompt, answer:'   '}, {prompt, answer,secret:'test'}, {prompt, answer}]),context)
  assert.equal(cleanContext([{prompt,answer:'a'.repeat(999)}])[0].answer.length,400)
  const group = data.relaciones[0]
  assert.match(group.text,/reencuentro/)
  assert.match(localReading(question,spread,cards,data), /reencuentro/)
  assert.equal(data.pregunta,question)
  const study = studyData({ cards, deckName:name,group,spread,question,clarifications:context })
  const follow = followUpMessages(data,'Ejemplo',[],{question:'¿Cómo puedo saberlo?'})
  for (const messages of [readingMessages(data), studyMessages(study,group), follow]) {
    assert.ok(messages[1].content.includes(answer))
    assert.ok(messages[1].content.includes(prompt))
    assert.ok(!messages[0].content.includes(answer))
  }
  const later = payload(question, name, spread, cards)
  assert.equal(later.contexto,undefined)
  assert.ok(!JSON.stringify(readingMessages(later)).includes(answer))
  assert.notEqual(group.text,combinations(cards,spread,question)[0].text)
})

test('Una pareja y un trío solapados conservan el ejemplo pertinente sin duplicar la explicación', () => {
  const table = [decks.fenestra[3], {...decks.fenestra[21], inverted:true}, decks.fenestra[44]]
  const context = [{prompt:'¿Qué proyecto?',answer:'Vender ramos por mi cuenta. No sé cuántos encargos tendría.'}]
  const data = payload(question, 'Fenestra', freeSpread(3), table, undefined, context)
  const text = relationshipPrompt(data)
  assert.equal(text.split('el negocio puede sostenerlo').length,2)
  assert.match(text,/quién pagaría de verdad/)
  const summary = readingMessages(data)[1].content
  const doubt = followUpMessages(data,'Ejemplo',[],{question:'¿Qué cambia por la anterior?',focus:2})
  for (const prompt of [summary, doubt[0].content]) {
    assert.match(prompt,/producto o servicio/)
    assert.match(prompt,/pedidos confirmados/)
  }
  assert.ok(doubt[1].content.endsWith(JSON.stringify([context[0].prompt, context[0].answer])))
})

test('El historial conserva la pregunta original y el contexto por separado y abre lecturas antiguas sin inventar respuestas', () => {
  const saved = snapshot({deck:'rider-waite',question,picked:cards,spread,result:{reading:data,by:'local',text:'Ejemplo'},turns:[]})
  assert.equal(saved.question,question)
  assert.deepEqual(saved.clarifications,context)
  const reading = restore(saved)
  assert.ok(matchesReading(reading,'volver ex'))
  assert.deepEqual(restore(JSON.parse(backup([reading])).readings[0]).result.clarifications,context)
  assert.equal(restore({...saved,clarifications:undefined}).result.clarifications,undefined)
})
