import { boardTransform, lensDistance, project, unproject, viewFor } from './camera'
import { follow } from './physics'
import { things } from './places'

const motion = '(prefers-reduced-motion: reduce)'
const rest = value => ({ value, speed: 0 })

// Offsets inside the page layout. getBoundingClientRect() would already
// include the perspective that these numbers are used to calculate.
export function place(node, root) {
  let left = 0, top = 0
  for (let el = node; el && el !== root; el = el.offsetParent) {
    left += el.offsetLeft
    top += el.offsetTop
  }
  return { left, top, width: node.clientWidth, height: node.clientHeight }
}

// One clock, one camera and one table for the whole visit. Each step of the
// reading only describes where its cards are; it never owns a renderer.
export function createStage() {
  const media = matchMedia(motion)
  const layers = new Map()
  const listeners = new Set()
  const camera = { tilt: rest(0.96), dolly: rest(-420), yaw: rest(0), pitch: rest(0), focus: rest(0) }
  const pointer = { x: 0, y: 0, active: false }
  let root, engine, frame, previous = 0, drawn = 0, width = 0, height = 0
  let name = 'setup', status = 'loading', calm = false, visible = true, dirty = true, focused = false, cover = null
  let lens = { zoom: 1, x: 0, y: 0 }
  const seen = () => ({ tilt: camera.tilt.value + camera.pitch.value, yaw: camera.yaw.value, dolly: camera.dolly.value })

  const next = () => { if (!frame && root) frame = requestAnimationFrame(tick) }
  const wake = () => {
    dirty = true
    next()
  }

  function measure() {
    if (!root) return
    width = root.clientWidth
    height = root.clientHeight
    for (const layer of layers.values()) layer.place = place(layer.node, root)
    wake()
  }

  function lookAt() {
    const view = seen()
    const transform = status === 'off' ? '' : boardTransform(view, lensDistance(width, height))
    for (const { node, place: { left, top } } of layers.values()) {
      if (node.style.transform === transform) continue
      node.style.transformOrigin = width / 2 - left + 'px ' + (height / 2 - top) + 'px'
      node.style.transform = transform
    }
    return view
  }

  function moveCamera(dt) {
    const target = viewFor(name, width, height)
    // With a card in the hand or a panel open, the reader keeps still.
    // So it does on a device that needs its strength for the cards.
    const held = focused || calm || !!cover || !!engine?.slow
    // On the way to the page below, the edge has to meet its cloth exactly.
    const drift = (value, amount, now) => held ? now : pointer.active && window.scrollY < 4 ? value * amount : 0
    if (media.matches || status === 'off') {
      for (const key of ['tilt', 'dolly']) Object.assign(camera[key], rest(target[key]))
      Object.assign(camera.yaw, rest(0))
      Object.assign(camera.pitch, rest(0))
      Object.assign(camera.focus, rest(focused ? 1 : 0))
      return false
    }
    return [
      follow(camera.tilt, target.tilt, dt, 3.1),
      follow(camera.dolly, target.dolly, dt, 3),
      follow(camera.yaw, drift(pointer.x, 0.016, camera.yaw.value), dt, 3),
      follow(camera.pitch, drift(pointer.y, 0.008, camera.pitch.value), dt, 3),
      follow(camera.focus, focused ? 1 : 0, dt, 7),
    ].some(Boolean)
  }

  function run(layer, now, dt) {
    const { items, moving } = layer.step(now, dt)
    layer.items = items
    layer.active = moving
  }

  function tick(now) {
    frame = null
    const alive = !media.matches && status === 'on' && visible && !calm
    const dt = Math.min(0.05, Math.max(0.001, (now - previous) / 1000))
    let busy = moveCamera(dt)
    let changed = dirty
    dirty = false
    // Steps may settle and swap the layers while this loop is running.
    for (const layer of [...layers.values()]) {
      if (!layer.active) continue
      run(layer, now, dt)
      changed = true
      busy ||= layer.active
    }
    // Candlelight and dust do not need the full refresh rate of the screen.
    if (busy || changed || now - drawn > (engine?.slow ? 90 : 32)) {
      previous = drawn = now
      const view = lookAt()
      const settling = engine?.draw([...layers.values()], {
        width, height, view, now, dt, pointer, changed, alive, focus: camera.focus.value, still: media.matches,
      })
      busy ||= settling
    }
    // Never stop on a frame that was drawn at a lower resolution.
    if (dirty || busy || alive || engine?.soft) frame ||= requestAnimationFrame(tick)
  }

  const onPointer = event => {
    if (event.pointerType === 'touch') return
    pointer.active = true
    pointer.x = 2 * event.clientX / innerWidth - 1
    pointer.y = 2 * event.clientY / innerHeight - 1
    // Only the camera follows it: the cards and their shadows stay as they are.
    next()
  }
  const onLeave = () => { pointer.active = false; next() }

  return {
    wake, pointer,
    get status() { return status },
    get lens() { return lens },
    // The middle and the size of the screen that no panel covers.
    get area() {
      const { right = 0, bottom = 0 } = cover || {}
      const top = bottom ? 56 : 24
      return { x: (width - right) / 2, y: top + (height - bottom - top) / 2, width: width - right, height: height - bottom - top }
    },
    // The point of a board that is under a finger, `h` above the cloth.
    under(node, clientX, clientY, h = 0) {
      const box = root.getBoundingClientRect(), { left, top } = place(node, root)
      const point = { x: clientX - box.left, y: clientY - box.top }
      const { x, y } = status === 'off' ? point : unproject(point, h, seen(), width, height)
      return { x: x - left, y: y - top }
    },
    // The other way round: where a point of a board is seen in the window.
    over(node, { x, y, h = 0 }) {
      const box = root.getBoundingClientRect(), { left, top } = place(node, root)
      const point = { x: x + left, y: y + top, h }
      const seenAt = status === 'off' ? point : project(point, seen(), width, height)
      return { x: seenAt.x + box.left, y: seenAt.y + box.top, scale: seenAt.scale || 1 }
    },
    // The whole table as a board sees it: its sides, the candles and the crystals.
    around(node) {
      const { left, top } = place(node, root)
      return {
        bounds: { left: -left, top: -top, right: width - left, bottom: node.clientHeight },
        things: status === 'off' ? [] : things(width, height).map(one => ({ ...one, x: one.x - left, y: one.y - top })),
      }
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    report(next) {
      if (status === next) return
      status = next
      listeners.forEach(listener => listener())
      wake()
    },
    attach(node) {
      root = node
      const size = new ResizeObserver(measure)
      size.observe(node)
      const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake() })
      seen.observe(node)
      window.addEventListener('pointermove', onPointer, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
      media.addEventListener('change', wake)
      measure()
      return () => {
        size.disconnect()
        seen.disconnect()
        window.removeEventListener('pointermove', onPointer)
        document.documentElement.removeEventListener('pointerleave', onLeave)
        media.removeEventListener('change', wake)
        cancelAnimationFrame(frame)
        frame = null
        root = null
      }
    },
    connect(next) {
      engine = next
      wake()
    },
    look(next) { name = next; wake() },
    // Panels that cover the table stop the ambient light to save battery.
    rest(next) { calm = next; wake() },
    hold(next) {
      focused = next
      root?.toggleAttribute('data-held', next)
      wake()
    },
    // How close the card in the hand is: { zoom, x, y }, in screen pixels.
    magnify(next) {
      lens = next
      const cards = layers.get('cards')
      if (cards) cards.active = true
      wake()
    },
    // The area covered by a panel, in pixels: { right } or { bottom }.
    cover(next) {
      cover = next
      root?.toggleAttribute('data-covered', !!next)
      for (const layer of layers.values()) layer.active = true
      wake()
    },
    layer(key, node, step) {
      const layer = { key, node, step, active: true, items: [], place: root ? place(node, root) : { left: 0, top: 0 } }
      layers.set(key, layer)
      if (root) measure()
      run(layer, performance.now(), 0)
      return { remove() { if (layers.get(key) === layer) { layers.delete(key); wake() } } }
    },
  }
}
