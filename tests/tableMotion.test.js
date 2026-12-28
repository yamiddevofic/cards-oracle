import test from 'node:test'
import assert from 'node:assert/strict'
import { cut, decks, shuffle } from '../src/reading/decks.js'
import { fan, grid, ratio, selection, stacked } from '../src/reading/layout.js'
import { poseAt, raisedPose, restingPose, transition } from '../src/reading/tableMotion.js'
import { lasts, poses } from '../src/reading/shuffleMotion.js'
import { freeSpread, spreads } from '../src/reading/spreads.js'

const width = 1230, height = 420, back = '/dorso.jpg'
const context = { width, height, index: 0, count: 26 }
const { arc, stack } = selection(width, height, 26)
const card = { ...decks.fenestra[73], inverted: true }
const base = restingPose(arc[11], card, 'fan', 11, back, false)
const held = raisedPose(base, false)
const gathered = restingPose(stacked(stack, 0), card, 'dealt', 0, back, false)
const first = grid(width, height, spreads[0].points)[0]
const dealt = restingPose(first, card, 'read', 0, back, false)
const open = restingPose(first, card, 'read', 0, back, true)
const stopped = pose => ({ pose, to: pose })

test('El dorso es idéntico para ambas orientaciones en el abanico, la pila y la mesa', () => {
  const standard = { ...card, inverted: false }
  for (const [seat, zone, index] of [[arc[11], 'fan', 11], [stacked(stack, 0), 'dealt', 0], [first, 'read', 0]]) {
    const down = restingPose(seat, card, zone, index, back, false)
    const normal = restingPose(seat, standard, zone, index, back, false)
    assert.deepEqual(down, normal)
    assert.deepEqual(raisedPose(down, false), raisedPose(normal, false))
    assert.equal(down.url, back)
    assert.equal(down.inverted, false)
  }
  assert.equal(card.inverted, true)
  assert.equal(open.inverted, true)
  const upright = restingPose(first, standard, 'read', 0, back, true)
  assert.equal(upright.inverted, false)
  assert.equal(transition(stopped(open), upright, 0, context).to, upright)
})

test('La zona de toque se queda quieta mientras el naipe se eleva por encima del abanico', () => {
  assert.equal(base.x, arc[11].x)
  assert.equal(base.y, arc[11].y)
  assert.ok(held.y < base.y && held.z > arc.length && held.size < base.size * 1.05)
  const path = transition(stopped(base), held, 0, context)
  const halfway = poseAt(path, path.duration / 2, back)
  assert.ok(halfway.y < base.y && halfway.y > held.y)
  assert.equal(poseAt(path, path.duration, back), held)
  const reduced = raisedPose(base, true)
  assert.equal(reduced.y, base.y)
  assert.equal(reduced.size, base.size)
})

test('Recoger, deshacer, repartir y revelar preservan identidad, orden y orientación', () => {
  const path = transition(stopped(held), gathered, 0, context)
  assert.equal(path.kind, 'deal')
  path.pose = poseAt(path, 175, back)
  assert.ok(path.pose.h > base.size * 0.2)
  assert.equal(path.pose.url, back)
  // Another hover/selection while this card is flying must not restart it.
  assert.equal(transition(path, { ...gathered }, 175, context), path)
  const undo = transition(path, base, 175, context)
  assert.equal(undo.kind, 'return')
  assert.equal(undo.from, path.pose)
  assert.equal(poseAt(undo, 800, back), base)
  const moving = transition(stopped(gathered), dealt, 100, { ...context, count: 3, dx: 8, dy: 18 })
  assert.equal(moving.kind, 'layout')
  assert.equal(poseAt(moving, 100, back).x, gathered.x + 8)
  assert.equal(poseAt(moving, 100, back).y, gathered.y + 18)
  assert.equal(poseAt(moving, 1000, back), dealt)
  const flip = transition(stopped(dealt), open, 0, context)
  assert.equal(flip.kind, 'flip')
  for (let t = 0; t <= 1; t += 0.05) {
    const pose = poseAt(flip, flip.duration * t, back)
    assert.equal(pose.inverted, t > 0.5)
    assert.equal(pose.id, card.number)
    assert.equal(pose.url, t <= 0.5 ? back : card.image)
  }
  assert.equal(poseAt(flip, flip.duration, back), open)
  for (const to of [base, gathered, dealt, open]) {
    assert.equal(poseAt(transition(path, to, 0, { ...context, reduced: true }), 0, back), to)
  }
})

test('El abanico abre progresivamente y las 78 posiciones se reparten en el orden elegido', () => {
  const pack = decks.fenestra
  const spread = grid(width, height, freeSpread(78).points)
  const seats = fan(width, height, pack.length)
  let previous = -1
  for (const [i, c] of pack.entries()) {
    const options = { ...context, index: i, count: pack.length }
    const entry = restingPose(seats[i], c, 'fan', i, back, false)
    const opening = transition(null, entry, 0, options)
    assert.equal(poseAt(opening, 0, back).x, width / 2)
    assert.equal(poseAt(opening, 1060, back), entry)
    const pile = restingPose(stacked(stack, i), c, 'dealt', i, back, false)
    const target = restingPose(spread[i], c, 'read', i, back, false)
    const moving = transition(stopped(pile), target, 0, options)
    assert.ok(moving.start > previous)
    previous = moving.start
    assert.equal(poseAt(moving, 2400, back), target)
    assert.equal(target.id, c.number)
  }
})

test('Todas las cartas del montón tienen sitio en escritorio, tableta y móvil', () => {
  for (const [w, h] of [[1230, 420], [1560, 740], [760, 302], [737, 737], [374, 583], [307, 347]]) {
    for (const n of [13, 14, 26]) {
      const { arc, stack } = selection(w, h, n)
      assert.equal(arc.length, n)
      assert.equal(new Set(arc.map(p => [p.x, p.y].join())).size, n)
      for (const { x, y, size, a } of [...arc, stacked(stack, 0)]) {
        const rx = size * (Math.cos(a) + ratio * Math.abs(Math.sin(a))) / 2
        const ry = size * (ratio * Math.cos(a) + Math.abs(Math.sin(a))) / 2
        assert.ok(x >= rx && x + rx <= w, [w, h, x, rx].join())
        assert.ok(y >= ry - 3 && y + ry <= h + 4, [w, h, y, ry].join())
      }
    }
  }
})

test('El barajado usa las cartas reales, las dibuja todas y termina nivelado', () => {
  let seed = 123
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
  for (const deck of [decks['rider-waite'], decks['baraja-espanola'], decks.symbolon]) {
    const { cards, passes } = shuffle(deck, true, 7, random)
    assert.deepEqual(cut(cards).flat(), cards)
    for (const [w, h] of [[1160, 466], [390, 499], [320, 365]]) {
      for (const pass of passes) {
        const end = poses(pass, lasts(pass), w, h, back)
        const top = end.find(pose => pose.id === pass.at(-1).card.number)
        assert.ok(top)
        assert.equal(top.x, w / 2)
        assert.equal(top.y, h / 2)
        assert.ok(Math.abs(top.bend) < 1e-9)
        assert.ok(Math.abs(Math.sin(top.a)) < 1e-9)
        for (let k = 0; k < 25; k++) {
          const layers = poses(pass, k / 25 * lasts(pass), w, h, back)
          assert.equal(layers.length, pass.length)
          assert.equal(new Set(layers.map(p => p.id)).size, layers.length)
          for (const item of layers) {
            assert.equal(item.flip, 0)
            assert.ok(item.bend >= 0 && item.bend <= 0.14)
            assert.ok(item.size > (w > 1000 ? 200 : 108))
          }
        }
      }
    }
  }
})

test('El dibujo durante la mezcla es independiente del sentido real de las cartas', () => {
  const { passes } = shuffle(decks.fenestra, true, 1)
  const [pass] = passes
  const opposite = pass.map(step => ({ ...step, card: { ...step.card, inverted: !step.card.inverted } }))
  for (let i = 0; i <= 50; i++) {
    const draw = steps => poses(steps, i / 50 * lasts(steps), width, height, back)
    assert.deepEqual(draw(pass), draw(opposite))
  }
})
