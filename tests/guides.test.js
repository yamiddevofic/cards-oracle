import test from 'node:test'
import assert from 'node:assert/strict'
import { decks, face, shuffle } from '../src/reading/decks.js'
import { correspondence, guideHint, variation } from '../src/reading/guides.js'
import { freeSpread, spreads } from '../src/reading/spreads.js'
import { combinations } from '../src/reading/combinations.js'
import { payload, readingMessages } from '../src/reading/interpret.js'
import { studyData, studyMessages } from '../src/reading/deepen.js'
import { followUpMessages } from '../src/reading/conversation.js'
import { checkReading, ReadingMismatch } from '../src/reading/checkReading.js'
import { profile } from '../src/reading/links/profiles.js'
import { situation } from '../src/reading/links/context.js'

const kier = decks.egipcio
const symbolon = decks.symbolon
const select = (cards, ...ids) => ids.map(id => ({ ...cards[Math.abs(id)-1], inverted: id < 0 }))
const trio = (deck, ...ids) => combinations(select(deck,...ids), spreads[0])[0]
const unique = values => assert.equal(new Set(values).size, values.length)

test('Cada cara de los siete mazos tiene una aportación propia para las cartas anterior y siguiente', () => {
  let count = 0
  for (const deck of Object.values(decks)) {
    const faces = deck.flatMap(card => card.reversed ? [card, {...card,inverted:true}] : [card])
    const profiles = faces.map(profile)
    unique(profiles.map(row => row[0]))
    unique(profiles.map(row => row[1]))
    for (const [idea, story, tag] of profiles) {
      assert.ok(idea.length > 4)
      assert.equal(story.split('*').length, 2, story)
      assert.ok(situation('day',tag), tag)
    }
    count += faces.length
  }
  assert.equal(count, 838)
  assert.notDeepEqual(profile(decks.oraculo[0]), profile(decks.oraculo[38]))
})

test('Las 78 láminas de Kier tienen tres zonas ordenadas, dos sentidos propios y la marca de la edición', () => {
  assert.equal(kier.length, 78)
  unique(kier.map(c => c.guide.title))
  unique(kier.map(c => c.guide.principle))
  unique(kier.flatMap(c => c.guide.planes.map(p => p.reading)))
  unique(kier.slice(0,22).map(c => correspondence(c.number).letter))
  for (const c of kier) {
    const g = c.guide
    assert.equal(g.planes.length, 3)
    assert.ok(0 < g.upper && g.upper < g.lower && g.lower < 640)
    assert.equal(g.upright, face(c).meaning)
    assert.equal(g.reversed, face({...c,inverted:true}).meaning)
    assert.notEqual(g.upright, g.reversed)
    const hint = guideHint(c,true)
    for (const plane of g.planes) {
      assert.ok(plane.sign && hint.includes(plane.sign))
      assert.ok(plane.reading && hint.includes(plane.reading))
    }
    if (c.number <= 22) {
      assert.ok(correspondence(c.number).key)
      assert.match(correspondence(c.number).letter, /^[א-ת]$/)
    } else {
      const digit = (c.number - 1) % 9 + 1
      assert.ok(g.imprint.endsWith(' · ' + digit))
      assert.ok(correspondence(c.number).calculation.endsWith('= ' + digit))
    }
  }
  assert.equal(correspondence(1).letter,'א')
  assert.equal(correspondence(22).letter,'ת')
  assert.equal(correspondence(78).calculation,'7 + 8 = 15 → 1 + 5 = 6')
  assert.match(kier[27].guide.imprint, /Marte · Z/)
  assert.equal(kier[61].guide.title,'Proscripción')
  assert.match(kier[70].guide.imprint, /Ñ/)
  assert.match(variation[28],/Plutón/)
  assert.match(guideHint(kier[0],false,'¿Y el plano físico?'),/dar|volumen/)
  assert.ok(!guideHint(kier[0],false,'¿Y el plano físico?').includes(kier[0].guide.planes[0].reading))
  assert.match(trio(kier,1,23,70).text,/Mago.*Labrador.*Cooperación/)
  assert.match(trio(kier,-28,47,58).text,/despeje.*umbral.*cubo/)
  assert.notEqual(trio(kier,-28,47,58).text, trio(kier,28,47,58).text)
})

test('Symbolon cubre doce personajes y sus 66 reuniones, con escenas y lecturas distintas, sin inversión', () => {
  assert.equal(symbolon.length, 78)
  const people = symbolon.slice(0,12).map(c => c.guide.actors[0])
  unique(people.map(a=>a.sign))
  unique(people.map(a=>a.role))
  for (const key of ['title','theme','scene','symbol']) unique(symbolon.map(c=>c.guide[key]))
  unique(symbolon.flatMap(c=>c.guide.views))
  const pairs = new Set()
  for (const c of symbolon) {
    const {actors,views} = c.guide
    assert.equal(views.length,3)
    assert.equal(actors.length, c.number > 12 ? 2 : 1)
    for (const actor of actors) {
      assert.ok(people.includes(actor))
      assert.ok(guideHint(c).includes(actor.planet))
    }
    for (const text of views) assert.ok(text && guideHint(c,true,'¿Qué me aconseja?').includes(text))
    if (actors.length===2) {
      assert.notEqual(actors[0],actors[1])
      pairs.add(actors.map(a=>a.sign).sort().join('/'))
    }
    assert.equal(c.reversed,null)
  }
  assert.equal(pairs.size,66)
  assert.ok(!shuffle(symbolon,true).cards.some(c=>c.inverted))
  assert.equal(symbolon[70].guide.title,'El Fénix')
  assert.match(trio(symbolon,1,4,13).text,/Rabieta.*mal genio/)
  assert.match(trio(symbolon,5,11,32).text,/Caída.*perder su puesto/)
  assert.notEqual(trio(symbolon,13,4,1).text,trio(symbolon,1,4,13).text)
  assert.match(guideHint(symbolon[12],false,'¿Cuál es el camino?'),/Camino —/)
  assert.doesNotMatch(guideHint(symbolon[12],false,'¿Cuál es el camino?'),/Resultado —/)
})

test('La IA de la ficha, la lectura y el hilo reciben la tradición de su mazo y solo la información visible', () => {
  for (const [deck,name,ids,expected,other] of [
    [kier,'Egipcio de Kier',[-1,23,70],/Superior · Los ojos de Horus/,/Aries · Marte|Nueve de Copas/],
    [symbolon,'Symbolon',[13,1,4],/Aries · Marte/,/Los ojos de Horus|Nueve de Copas/],
  ]) {
    const cards=select(deck,...ids), spread=spreads[0], question='¿Qué sugiere esta imagen?'
    const reading = payload(question,name,spread,cards)
    const group = combinations(cards,spread,question,[0,1])[0]
    const data = studyData({cards,deckName:name,group,spread,question})
    assert.equal(data.cartas.length,2)
    for (const msgs of [studyMessages(data,group),readingMessages(reading),followUpMessages(reading,'Lectura',[],{question:'¿Qué más?'})]) {
      assert.match(msgs[1].content,expected)
      assert.doesNotMatch(msgs[1].content,other)
    }
  }
  const verify = checkReading(payload('Hoy','Symbolon',freeSpread(1),select(symbolon,13)))
  assert.doesNotThrow(()=>verify('El Guerrero te muestra el enfado de La Rabieta.'))
  assert.throws(()=>verify('El Bufón te invita a actuar.'), ReadingMismatch)
  assert.throws(()=>verify('La carta del Guerrero te representa.'), ReadingMismatch)
  assert.throws(()=>verify('El Guerrero invertido te representa.'), ReadingMismatch)
})
