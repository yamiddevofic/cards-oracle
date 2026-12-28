import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { Vector2, Vector3 } from 'three'
import { dealing, dealt } from '../src/landing/scenes.js'
import { berth, inner, carried, deckOrder, deckPlaces, pushed, ribbon, rim, wall, stowed, swept, swing } from '../src/reading/deckPlaces.js'
import { decks, shuffle } from '../src/reading/decks.js'
import { ratio, selection } from '../src/reading/layout.js'
import { burning, ignite, left } from '../src/reading/noteFire.js'
import { chestBox, flameAt, gravity, laidNote, movePaper, noteSeat, pose, reachOver } from '../src/reading/noteMotion.js'
import { deckSize } from '../src/reading/packetLayouts.js'
import { lasts, passTime, poses } from '../src/reading/shuffleMotion.js'
import { restingPose } from '../src/reading/tableMotion.js'
import { gestureNames, score } from '../src/reading/sound.js'
import { project, unproject } from '../src/scene/camera.js'
import { things } from '../src/scene/places.js'
import { thickness } from '../src/scene/physics.js'
import { fitShadow, lampAt, tableSlope } from '../src/scene/shade.js'

const corners = ({ x, y, a, size }) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
  const dx = i * size / 2, dy = j * size * ratio / 2
  return [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)]
})
// Two rectangles are apart if some side of either separates them.
function overlap(one, two) {
  const shapes = [corners(one), corners(two)]
  return [one.a, one.a + Math.PI / 2, two.a, two.a + Math.PI / 2].every(angle => {
    const [p, q] = shapes.map(shape => shape.map(([x, y]) => x * Math.cos(angle) + y * Math.sin(angle)))
    return Math.max(...p) > Math.min(...q) + 0.5 && Math.max(...q) > Math.min(...p) + 0.5
  })
}
const random = (seed => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32)(7)
const boards = [[1161, 494], [1138, 744], [378, 586], [348, 480], [308, 420], [782, 925], [1700, 820], [640, 250]]

test('Los mazos se eligen con aire y sin tapar el cofre', () => {
  assert.equal(deckOrder.length, 7)
  for (const [width, height] of boards) {
    const { homes, chest, zone } = deckPlaces(width, height)
    homes.forEach((home, i) => {
      for (const other of homes.slice(i + 1)) assert.ok(!overlap(home, other), 'mazos ' + width)
      for (const [x, y] of corners(home)) assert.ok(x > -1 && x < width + 1 && y > zone - home.size * 0.1 && y < height + home.size * 0.1, 'fuera ' + width)
      homes.slice(i + 1).filter(two => Math.abs(two.y - home.y) < home.size)
        .forEach(two => assert.ok(Math.abs(two.x - home.x) > home.size * 1.07, 'aire entre mazos ' + width))
    })
    assert.ok(chest.unit * (inner.wide + wall * 2) < width && chest.y + chest.unit * 0.65 < zone)
  }
})

test('El mazo elegido se abre solo, grande y sin tocar el cofre', () => {
  for (const [width, height] of boards) {
    const { homes, room, zone } = deckPlaces(width, height)
    const seats = ribbon(room, 78)
    assert.equal(seats.length, 78)
    assert.ok(room.size > homes[0].size, 'más grande ' + width)
    for (const pose of seats) for (const [x, y] of corners(pose)) assert.ok(x > -1 && x < width + 1 && y > zone - room.size * 0.12 && y < height + room.size * 0.12, 'fuera ' + width)
    swept(seats, 1).forEach((pose, i) => {
      assert.ok(Math.hypot(pose.x - seats[i].x, pose.y - seats[i].y) < 0.01)
      if (i) assert.ok(pose.h >= room.size * thickness * 0.5)
    })
    const front = seats[0]
    for (const home of homes) {
      const start = carried(home, front, 0), end = carried(home, front, 1)
      for (const [pose, seat, flip] of [[start, home, 1], [end, front, 0]]) {
        assert.ok(Math.hypot(pose.x - seat.x, pose.y - seat.y, pose.air) < 0.001)
        assert.equal(pose.flip, flip)
      }
    }
  }
})

test('Las cartas del abanico se apoyan unas en otras y ninguna atraviesa a otra', () => {
  for (const [width, height] of boards) for (const count of [36, 40, 78]) {
    const seats = ribbon(deckPlaces(width, height).room, count)
    for (const open of [0.25, 0.5, 0.75, 1]) {
      const cards = swept(seats, open)
      // How high the face of a card is over a point of the table, if it is there.
      const face = ({ x, y, a, size, h, tilt }, px, py) => {
        const u = (px - x) * Math.cos(a) + (py - y) * Math.sin(a), v = (py - y) * Math.cos(a) - (px - x) * Math.sin(a)
        return Math.abs(u) < size / 2 && Math.abs(v) < size * ratio / 2 ? h - Math.tan(tilt) * u : null
      }
      for (let i = 0; i < count; i += 3) for (let u = -0.48; u < 0.5; u += 0.24) for (let v = -0.48; v < 0.5; v += 0.12) {
        const { x, y, a, size } = cards[i], du = u * size, dv = v * size * ratio
        const px = x + du * Math.cos(a) - dv * Math.sin(a), py = y + du * Math.sin(a) + dv * Math.cos(a)
        const under = face(cards[i], px, py)
        for (let j = i + 1; j < count; j++) {
          const over = face(cards[j], px, py)
          if (over !== null) assert.ok(open === 1 ? over > under : over > under - size * thickness, [width, height, count, open, i, j, u, v, over - under].join(' '))
        }
      }
    }
  }
})

test('El cofre espera en el centro y la fricción lo detiene al fondo', () => {
  for (const [width, height] of boards) {
    const { homes, chest, front } = deckPlaces(width, height)
    assert.equal(front.unit, chest.unit)
    assert.ok(front.y >= chest.y && front.y < height / 2, 'centro ' + width)
    const metre = homes[0].size / 0.07, far = (front.y - chest.y) / metre
    const box = { value: 0, speed: 0 }
    let time = 0, before = 0, fastest = 0
    while (pushed(box, 1, far, 1 / 60)) {
      time += 1 / 60
      assert.ok(time < 1.2 && box.value >= before && box.value <= 1, 'no vuelve atrás')
      fastest = Math.max(fastest, box.speed * far)
      before = box.value
    }
    assert.deepEqual(box, { value: 1, speed: 0 })
    assert.ok(fastest < 1, 'nadie lanza un cofre: ' + fastest)
  }
})

test('Los siete mazos entran al cofre por encima del borde y caben dentro, apilados', () => {
  for (const [width, height] of boards) {
    const { homes, chest } = deckPlaces(width, height)
    const { unit } = chest
    homes.forEach((home, slot) => {
      const below = 78 * Math.floor(slot / 2)
      const flat = stowed(home, chest, slot, 0, 78, below)
      assert.ok(Math.hypot(flat.x - home.x, flat.y - home.y) < 1e-9)
      const seat = berth(chest, slot)
      let previous = flat
      for (let t = 0; t <= 1.0001; t += 0.01) {
        const pose = stowed(home, chest, slot, t, 78, below)
        const step = Math.hypot(pose.x - previous.x, pose.y - previous.y, pose.h - previous.h)
        assert.ok(step < Math.max(width, height) * 0.06, 'salto en ' + t.toFixed(2))
        const over = Math.abs(pose.x - chest.x) < unit * (inner.wide / 2 + wall) + pose.size / 2 && Math.abs(pose.y - chest.y) < unit * (inner.deep / 2 + wall) + pose.size / 2
        // Over the walls until it is right above its place.
        if (over && Math.hypot(pose.x - seat.x, pose.y - seat.y) > 1) assert.ok(pose.h - pose.size * thickness * 39 > unit * rim * 0.9, 'atraviesa el cofre')
        previous = pose
      }
      assert.ok(Math.abs(Math.abs(previous.a) - Math.PI / 2) < 1e-9, 'queda de lado')
      assert.ok(Math.abs(previous.x - chest.x) + previous.size * ratio / 2 < unit * inner.wide / 2, 'cabe a lo ancho')
      assert.ok(Math.abs(previous.x - chest.x) - previous.size * ratio / 2 > 0.025 * unit, 'no pisa la otra pila')
      assert.ok(previous.size < unit * inner.deep, 'cabe a lo profundo')
      const bottom = previous.h - previous.size * thickness * 39
      assert.ok(Math.abs(bottom - unit * (inner.floor + thickness * below)) < 0.01, 'descansa sobre el de abajo')
      // Three decks fit under the edge; the fourth goes up into the lid.
      const arch = 0.62 * Math.sqrt((inner.deep / 2) ** 2 - 0.5 ** 2)
      assert.ok(previous.h + previous.size * thickness * 39 < unit * (rim + (slot > 5 ? arch : 0)), 'la tapa cierra')
    })
  }
})
test('La tapa del cofre se abre, cae y se queda quieta', () => {
  const lid = { value: 0, speed: 0 }
  let time = 0
  while (swing(lid, true, 1 / 60)) assert.ok((time += 1 / 60) < 3)
  assert.equal(lid.value, 1)
  time = 0
  while (swing(lid, false, 1 / 60)) assert.ok((time += 1 / 60) < 3 && lid.value >= 0)
  assert.equal(lid.value, 0)
})

test('Un sonido que no existe no interrumpe lo que hacía la mano', () => {
  assert.deepEqual(score(), [])
  assert.deepEqual(score('toString'), [])
  // Choosing a spread called for a sound without saying which one, and the
  // error left the choice undone.
  const files = readdirSync(new URL('../src/', import.meta.url), { recursive: true }).filter(name => name.endsWith('.jsx'))
  for (const file of files) {
    const text = readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')
    assert.doesNotMatch(text, /(?<![.\w])play\(\)/, file)
    for (const [, name] of text.matchAll(/(?<![.\w])(?:play|make)\('(\w+)'/g)) assert.ok(gestureNames.includes(name), file + ': ' + name)
  }
})

test('La sombra sigue la inclinación de la mesa vista desde la lámpara', () => {
  const [sx, sy] = tableSlope()
  const z = lampAt.clone().normalize(), x = new Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x)
  for (const [px, py] of [[1, 0], [0, 1], [-3, 2]]) {
    const point = new Vector3(px, py, 0)
    assert.ok(Math.abs(point.dot(x) * sx + point.dot(y) * sy + point.dot(z)) < 1e-9)
  }
})

test('El mapa de sombras tiene la forma de la mesa y no gasta más en una pantalla alargada', () => {
  for (const [w, h] of [[1366, 658], [375, 812], [2560, 1080]]) {
    const shadow = { camera: { updateProjectionMatrix() {} }, mapSize: new Vector2() }
    fitShadow(shadow, w, h, 2048)
    const { camera, mapSize } = shadow
    const across = (camera.right - camera.left) / mapSize.x, down = (camera.top - camera.bottom) / mapSize.y
    assert.ok(Math.abs(across / down - 1) < 0.002)
    assert.ok(mapSize.x * mapSize.y <= 2048 ** 2 * 1.002)
    assert.ok(mapSize.x <= 4096 && mapSize.y <= 4096)
  }
})

test('Cada gesto tiene su propio sonido', () => {
  const heard = gestureNames.map(name => score(name, { mass: 78, count: 20 }))
  assert.equal(new Set(heard.map(strokes => JSON.stringify(strokes))).size, gestureNames.length)
  for (const stroke of heard.flat()) {
    assert.ok(stroke.at >= 0 && stroke.gain > 0 && stroke.gain < 0.6)
    assert.ok(['snap', 'slide', 'thud', 'knock'].includes(stroke.kind))
  }
  // A deck lands lower and louder than a card.
  const [card] = score('place', { mass: 1 }), [deck] = score('place', { mass: 78 })
  assert.ok(deck.pitch < card.pitch && deck.gain > card.gain)
  // The clicks of the arc crowd where the hand goes faster.
  const clicks = score('spread', { count: 40 }).filter(stroke => stroke.kind === 'snap').map(stroke => stroke.at)
  assert.ok(clicks[1] - clicks[0] > 2 * (clicks[21] - clicks[20]))
})

test('Los siete mazos de la portada se reparten sin atravesarse', () => {
  for (const [w, h] of [[503, 314], [330, 206], [620, 388]]) {
    for (let age = 0; age <= dealt + 0.1; age += 0.02) {
      const items = dealing(w, h, age)
      items.forEach((one, i) => items.slice(i + 1).forEach(two => {
        if (overlap(one, two)) assert.ok(Math.abs(one.h - two.h) > one.thick * 0.98, 'se cruzan en ' + age.toFixed(2))
      }))
    }
    const end = dealing(w, h, dealt)
    for (const pose of end) {
      assert.ok(Math.abs(pose.h - pose.thick / 2) < 0.01 && Math.abs(pose.tilt) < 1e-6)
      for (const [x, y] of corners(pose)) assert.ok(x > 0 && x < w && y > 0 && y < h)
    }
    end.forEach((one, i) => end.slice(i + 1).forEach(two => assert.ok(!overlap(one, two))))
  }
})

test('El paquete que se invierte da media vuelta en el aire, separado de los demás', () => {
  for (const key of ['rider-waite', 'baraja-espanola']) {
    for (const [width, height] of [[1161, 494], [378, 586]]) {
      const size = deckSize(width, height)
      let order = decks[key]
      for (let n = 0; n < 6; n++) {
        const { cards, passes: [pass] } = shuffle(order, true, 1, random)
        let previous = null, fastest = 0
        for (let ms = 0; ms <= lasts(pass); ms += 10) {
          const items = poses(pass, ms, width, height, '/back')
          pass.forEach(({ turn }, i) => {
            if (previous) assert.ok(Math.hypot(items[i].x - previous[i].x, items[i].y - previous[i].y, items[i].h - previous[i].h) < size * 0.16, 'salto en ' + ms)
            if (previous && turn) fastest = Math.max(fastest, Math.abs(items[i].a - previous[i].a) / 0.01)
          })
          if (ms > passTime * 0.2 && ms < passTime * 0.2 + 760) {
            const packet = items.filter((_, i) => pass[i].turn), rest = items.filter((_, i) => !pass[i].turn)
            for (const other of rest) {
              const one = packet[0]
              if (!overlap(one, other)) continue
              const gap = Math.min(...packet.map(p => Math.abs(p.h - other.h)))
              const side = packet[0].h > other.h
              assert.ok(gap > size * thickness * 0.98, 'se tocan en ' + ms)
              assert.ok(packet.every(p => p.h > other.h === side), 'se atraviesan en ' + ms)
            }
          }
          previous = items
        }
        assert.ok(fastest > 6 && fastest < 14, 'giro de una mano: ' + fastest)
        order = cards
      }
    }
  }
})

test('Lo que está bajo el dedo es el punto de la mesa que se ve ahí', () => {
  const view = { tilt: 0.6, yaw: 0.015, dolly: -30 }
  for (const [width, height] of boards) for (const h of [0, 25, 90]) for (const [i, j] of [[0.1, 0.2], [0.5, 0.5], [0.9, 0.95]]) {
    const point = { x: i * width, y: j * height, h }
    const found = unproject(project(point, view, width, height), h, view, width, height)
    assert.ok(Math.hypot(found.x - point.x, found.y - point.y) < 1e-6)
  }
})

const paperRoom = (width, height, more) => {
  const { front: chest, homes } = deckPlaces(width, height)
  const seat = noteSeat(width, height, chest, homes[0].size)
  return { bounds: { left: 0, top: -90, right: width, bottom: height }, chest, seat, box: chestBox(chest), things: [], ...more }
}
const frame = 1 / 60
const open = { bounds: { left: 0, top: 0, right: 1e5, bottom: 1e5 }, box: { left: -9, right: -8, top: -9, bottom: -8 } }

test('El papelito cae con la gravedad y frena con la fricción del paño', () => {
  const room = paperRoom(1161, 494, open)
  const { seat } = room, g = gravity(seat.metre)
  const note = laidNote({ ...seat, x: 5e4, y: 5e4 }, 0.09)
  let time = 0
  while (note.z) { movePaper(note, null, 1 / 600, room); time += 1 / 600 }
  // Con el aire, algo más que la caída libre desde nueve centímetros.
  const free = Math.sqrt(2 * 0.09 / 9.81)
  assert.ok(time > free && time < free * 1.3, time + ' s')
  // Coulomb: se detiene en v² / 2μg, y no sigue flotando.
  const start = note.x
  note.vx = 1500
  while (movePaper(note, null, frame, room));
  const expected = 1500 ** 2 / (2 * 0.45 * g)
  assert.ok(Math.abs(note.x - start - expected) < expected * 0.05, (note.x - start) + ' / ' + expected)
  assert.equal(note.spin, 0)
})

test('El papelito gira según de dónde se agarre, y se apoya en el borde contrario', () => {
  const room = paperRoom(1161, 494, open)
  const { seat } = room
  const drag = (gx, gy) => {
    const note = laidNote({ ...seat, x: 5e4, y: 5e4, a: 0 })
    note.grip = [gx * seat.wide, gy * seat.high]
    const from = { x: note.x + note.grip[0], y: note.y + note.grip[1] }
    for (let i = 0; i <= 60; i++) movePaper(note, { x: from.x + i * 12, y: from.y }, frame, room)
    return note
  }
  assert.ok(Math.abs(drag(0, 0).a) < 1e-9, 'por el medio no gira')
  const up = drag(0, -0.45), down = drag(0, 0.45)
  assert.ok(up.a > 0.5 && down.a < -0.5, up.a + ' ' + down.a)
  assert.ok(Math.abs(up.a + down.a) < 1e-6, 'de un lado y del otro es igual')
  // El medio queda detrás de la mano.
  const [gx] = up.grip.map((_, i) => i ? 0 : up.grip[0] * Math.cos(up.a) - up.grip[1] * Math.sin(up.a))
  assert.ok(gx > seat.high * 0.2)
  const held = pose(up, seat)
  assert.ok(held.share > 0.4 && held.share <= 0.5 && held.slope > 0)
  assert.equal(pose({ ...up, grip: [0, 0] }, seat).share, 0)
})


test('La mano levanta el papelito sobre la vela, y ahí la llama lo toca', () => {
  for (const [width, height] of [[1161, 700], [390, 760]]) {
    const all = things(width, height), room = paperRoom(width, height, { things: all })
    const { seat } = room, candle = all.find(one => one.flame)
    const note = laidNote(seat)
    note.grip = [seat.wide * 0.3, 0]
    const from = { x: seat.x + seat.wide * 0.3, y: seat.y }
    let lit = null
    // El cofre está en medio: la mano lo rodea.
    for (let k = 1; k <= 90 && !lit; k++) {
      const side = Math.min(1, k / 30), t = Math.max(0, Math.min(1, (k - 30) / 40)), point = { x: from.x + (candle.x - from.x) * side, y: from.y + (candle.y - from.y) * t }
      const lift = reachOver(note, all, seat, () => point)
      if (k < 5) assert.ok(lift < candle.flame / 2, 'lejos no se levanta')
      movePaper(note, { ...point, lift }, frame, room)
      lit = flameAt(note, all, seat)
    }
    assert.equal(lit, candle)
    // Sobre la mesa, sin nadie que lo levante, la llama queda muy arriba.
    assert.equal(flameAt({ ...note, z: 0 }, all, seat), undefined)
  }
})

test('El fuego empieza donde tocó la llama y no deja nada del papelito', () => {
  const { seat } = paperRoom(1161, 494)
  const fire = ignite(seat, [-seat.wide / 2, seat.high * 0.2], 3)
  assert.ok(fire.arrives(-0.5, 0.2) < 0.02)
  assert.ok(fire.arrives(0.4, 0) > fire.arrives(-0.2, 0) + 0.5)
  assert.ok(fire.ends > 2 && fire.ends < 7, fire.ends + ' s')
  let before = 1
  for (fire.time = 0; fire.time < fire.ends; fire.time += 0.1) {
    const rest = left(fire)
    assert.ok(rest <= before)
    if (rest > 0.02 && fire.time > 0.2) assert.ok(burning(fire).length, 'sigue ardiendo')
    before = rest
  }
  assert.equal(before, 0)
})

test('Al elegir, cada fila se apoya encima de la anterior sin atravesarla', () => {
  const { arc } = selection(360, 440, 26)
  const poses = arc.map((seat, i) => restingPose(seat, { number: i }, 'fan', i, 'dorso', false))
  const lines = [...new Set(arc.map(seat => seat.line))]
  assert.ok(lines.length > 1)
  for (const line of lines.slice(1)) {
    const top = one => one.h + Math.sin(one.tilt) * one.size / 2, bottom = one => one.h - Math.sin(one.tilt) * one.size / 2
    const above = poses.filter((_, i) => arc[i].line === line - 1), here = poses.filter((_, i) => arc[i].line === line)
    assert.ok(Math.min(...here.map(bottom)) >= Math.max(...above.map(top)), 'fila ' + line)
  }
})
