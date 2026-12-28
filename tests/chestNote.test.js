import test from 'node:test'
import assert from 'node:assert/strict'
import { deckPlaces } from '../src/reading/deckPlaces.js'
import { blowAway, chestBox, laidNote, movePaper, noteSeat } from '../src/reading/noteMotion.js'

const boards = [[1161, 494], [1138, 744], [378, 586], [782, 925], [1700, 820], [640, 250]]
const frame = 1 / 60
const paperRoom = (width, height, more) => {
  const { front: chest, homes } = deckPlaces(width, height)
  const seat = noteSeat(width, height, chest, homes[0].size)
  return { bounds: { left: 0, top: -90, right: width, bottom: height }, chest, seat, box: chestBox(chest), things: [], ...more }
}
const outline = ({ x, y, a }, { wide, high }) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
  const dx = i * wide / 2, dy = j * high / 2
  return [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)]
})
// How far the paper goes into the chest: the least overlap of any direction.
function sunk(note, { seat, box }) {
  const paper = outline(note, seat), chest = [[box.left, box.top], [box.right, box.top], [box.right, box.bottom], [box.left, box.bottom]]
  return Math.min(...[0, Math.PI / 2, note.a, note.a + Math.PI / 2].map(angle => {
    const [p, q] = [paper, chest].map(shape => shape.map(([x, y]) => x * Math.cos(angle) + y * Math.sin(angle)))
    return Math.min(Math.max(...p) - Math.min(...q), Math.max(...q) - Math.min(...p))
  }))
}

for (const [width, height] of boards) test('El papelito choca con el cofre sin atravesarlo y se queda quieto, en ' + width + ' × ' + height, () => {
  for (const reduced of [false, true]) {
    const room = paperRoom(width, height, { reduced })
    const { seat, chest } = room
    assert.ok(sunk(laidNote(seat), room) < 0, 'empieza sin tocar el cofre ' + width)
    for (const [i, j] of [[0.1, 0.8], [0.95, 0.9], [0.5, 0], [0.42, 0.1], [0.02, 0.02], [2, 2], [-1, 0.5]]) for (const side of [-0.4, 0, 0.45]) {
      const note = laidNote(seat)
      note.grip = [side * seat.wide, side * seat.high * 0.8]
      const [dx, dy] = [note.grip[0] * Math.cos(seat.a) - note.grip[1] * Math.sin(seat.a), note.grip[0] * Math.sin(seat.a) + note.grip[1] * Math.cos(seat.a)]
      const start = { x: seat.x + dx, y: seat.y + dy }
      const label = [width, height, i, j, side, reduced].join(' ')
      const solid = when => {
        assert.ok([note.x, note.y, note.a].every(Number.isFinite), label)
        assert.ok(sunk(note, room) < 3, 'atraviesa el cofre ' + when + ' ' + label + ': ' + sunk(note, room))
      }
      for (let k = 1; k <= 60; k++) {
        const t = Math.min(1, k / 18)
        movePaper(note, { x: start.x + (i * width - start.x) * t, y: start.y + (j * height - start.y) * t }, frame, room)
        solid('en la mano')
      }
      let time = 0
      while (movePaper(note, null, frame, room)) { solid('suelto'); assert.ok((time += frame) < 2, 'no para ' + label) }
      assert.ok(note.z === 0 && !note.vx && !note.spin)
      assert.ok(Math.max(...outline(note, seat).map(([x]) => x)) > 40 && Math.min(...outline(note, seat).map(([x]) => x)) < width - 40 && note.y > -91 && note.y < height + 1, 'se pierde ' + label)
    }
    const note = laidNote(seat)
    let time = 0
    while (blowAway(note, frame, room)) assert.ok((time += frame) < 1.7)
    assert.ok(Math.hypot(note.x - chest.x, note.y - chest.y) > Math.min(width, height) * 0.8, 'el aire se lo lleva')
  }
})
