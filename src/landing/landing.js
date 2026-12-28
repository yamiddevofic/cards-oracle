import { spreads as layouts, freeSpread } from '../reading/spreads'
import { createEngine } from '../scene/engine'
import { clamp } from '../scene/physics'
import { spreadPath } from '../sharing/links'
import { collection, decks, keepsake, lesson, portrait, ritual, spreads } from './scenes'

const quiet = matchMedia('(prefers-reduced-motion: reduce)')
const flatView = { tilt: 0, yaw: 0, dolly: 0 }
const points = Object.fromEntries([...layouts, freeSpread(1), freeSpread(3)].map(s => [spreadPath(s), s.points]))

const cast = (node, data) => {
  const { scene, index } = node.dataset
  if (scene === 'ritual') return ritual(data)
  if (scene === 'decks') return decks(data)
  if (scene === 'keepsake') return keepsake(data)
  if (scene === 'lesson') return lesson(data, points['/tiradas/decision/'])
  if (scene === 'collection') return collection(data, Number(index))
  if (scene === 'portrait') return portrait(data)
  if (scene === 'spreads') return spreads(data, points)
}

// The front page below the table, on the same cloth. The words, the links and
// their order are plain HTML; this draws what is behind them. The canvas is
// taller than the window and scrolls with the page, so moving through it costs
// nothing: it is only drawn again when a card moves or when the window is about
// to leave it. Where the page holds a scene still, the browser holds the whole
// canvas with it, in the same way (`position: sticky`). Nothing is ever drawn
// to follow the scroll, which would always arrive one frame late and tremble.
export async function startLanding(guide) {
  const canvas = document.createElement('canvas')
  canvas.className = 'guide-canvas'
  const track = document.createElement('div')
  track.className = 'guide-track'
  track.setAttribute('aria-hidden', 'true')
  track.append(canvas)
  guide.prepend(track)
  let frame = 0, rested = 0, previous = 0, drawn = 0, width = 0, height = 0, page = 0, view = 0, top = -1, held = null, pins = [], table = null
  let dirty = true, visible = false, stopped = false, ready = false, sharpen = false, map = '', way = 1, before = 0
  const pointer = { x: 0, y: 0, active: false }
  const stops = new AbortController()
  const { signal } = stops

  function stop() {
    if (stopped) return
    stopped = true
    stops.abort()
    cancelAnimationFrame(frame)
    clearTimeout(rested)
    size.disconnect()
    seen.disconnect()
    guide.classList.remove('guide-live')
    track.remove()
    engine?.dispose()
  }
  const next = () => { if (!frame && visible && ready && !stopped) frame = requestAnimationFrame(tick) }
  const wake = () => { dirty = true; next() }
  const engine = createEngine(canvas, {
    endless: true, onLost: stop,
    onReady(first) { if (first) guide.classList.add('guide-live'); wake() },
  })

  const actors = [...guide.querySelectorAll('[data-scene]')].map(node => {
    const prints = (node.dataset.cards || '').split(' ').filter(Boolean)
    const actor = { node, prints, back: node.dataset.back, seen: false, since: 0, over: false, at: { x: 0, y: 0 }, moving: false,
      step: cast(node, { back: node.dataset.back, print: prints[0], prints }) }
    // The whole link reacts, not only the picture.
    const area = node.closest('a') || node
    area.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return
      const box = node.getBoundingClientRect()
      actor.over = true
      actor.at = { x: clamp(2 * (event.clientX - box.left) / box.width - 1, -1, 1), y: clamp(2 * (event.clientY - box.top) / box.height - 1, -1, 1) }
      wake()
    }, { signal, passive: true })
    area.addEventListener('pointerleave', () => { actor.over = false; wake() }, { signal })
    area.addEventListener('focusin', () => { actor.over = true; wake() }, { signal })
    area.addEventListener('focusout', () => { actor.over = false; wake() }, { signal })
    return actor
  })
  const panels = [...guide.querySelectorAll('[data-tray]')]
  const altar = guide.querySelector('[data-altar]')
  const how = guide.querySelector('.how')
  const steps = [...guide.querySelectorAll('.how-steps li')]

  // The list of spreads: the one under the pointer or the focus, otherwise the
  // one that is passing by the middle of the window.
  const list = guide.querySelector('.spread-list')
  const rows = [...list.querySelectorAll('a')]
  let chosen = null, active = rows[0]
  const choose = event => { chosen = event.target.closest('a'); wake() }
  list.addEventListener('pointerover', event => { if (event.pointerType !== 'touch') choose(event) }, { signal })
  list.addEventListener('focusin', choose, { signal })
  list.addEventListener('pointerleave', () => { chosen = null; wake() }, { signal })
  list.addEventListener('focusout', () => { chosen = null; wake() }, { signal })
  function pass() {
    let next = chosen
    if (!next) {
      const middle = innerHeight * 0.5
      next = rows.reduce((best, row) => {
        const { top, height } = row.getBoundingClientRect()
        const far = Math.abs(top + height / 2 - middle)
        return !best || far < best.far ? { row, far } : best
      }, null).row
    }
    if (next === active && next.dataset.now !== undefined) return
    delete active.dataset.now
    active = next
    active.dataset.now = ''
  }

  function progress() {
    const box = how.getBoundingClientRect()
    const travel = box.height - innerHeight
    // With less motion the three steps are read at once, over the last scene.
    const value = quiet.matches || travel < 80 ? 1 : clamp(-box.top / travel)
    const now = Math.min(2, Math.floor(value * 3))
    how.dataset.step = now
    steps.forEach((node, i) => node.toggleAttribute('data-now', travel < 80 || i === now))
    return value
  }

  function tick(now) {
    frame = 0
    if (stopped || !visible) return
    const still = quiet.matches
    const moving = actors.some(actor => actor.moving)
    // After a rest, the time that passed says nothing about the device.
    const gap = (now - previous) / 1000
    const dt = gap < 0.15 ? Math.max(0.001, gap) : 0.016
    previous = now

    // Keep the window well inside the canvas, and leave it alone otherwise.
    const shell = guide.getBoundingClientRect()
    const spare = (height - view) / 2
    const pin = pins.find(({ start, travel }) => -shell.top > start - spare * 0.8 && -shell.top < start + travel + spare * 0.8)
    const last = Math.max(0, page - height)
    // Most of the room is left on the side the reader is heading for: the
    // browser keeps on scrolling while a busy device draws.
    if (Math.abs(-shell.top - before) > 1) way = Math.sign(-shell.top - before)
    before = -shell.top
    const wanted = pin ? pin.start - spare : Math.round(clamp(-shell.top - spare * (1 - 0.5 * way), 0, last))
    const above = -shell.top - top, below = 2 * spare - above
    const short = (above < spare * 0.4 && top > 0) || (below < spare * 0.4 && top < last)
    const jump = top < 0 || pin !== held || (!pin && short && wanted !== top)
    if (jump) {
      top = wanted
      held = pin
      track.style.top = top + 'px'
      track.style.height = height + (pin?.travel || 0) + 'px'
      canvas.style.top = pin ? -spare + 'px' : 'auto'
    }
    const sheet = canvas.getBoundingClientRect()
    // While a scene is held the cloth waits with it, and then goes on.
    const waited = pins.reduce((sum, { start, travel }) => sum + clamp(-shell.top - start, 0, travel), 0)
    const locate = node => {
      const box = node.getBoundingClientRect()
      return { x: box.left - sheet.left, y: box.top - sheet.top, width: box.width, height: box.height, top: box.top }
    }
    const near = box => box.width > 0 && box.y < height && box.y + box.height > 0
    const position = progress()
    pass()
    const seats = actors.map(actor => locate(actor.node))
    const trays = panels.map(locate).filter(near)
    const end = altar && locate(altar)
    const altarBox = end && near(end) ? end : null

    const key = [...seats, ...trays].filter(near).map(box => Math.round(box.x) + ',' + Math.round(box.y)).join() + active.pathname + how.dataset.step
    const shifted = key !== map
    map = key
    const flames = !still && altarBox && altarBox.top < innerHeight && now - drawn > (engine.slow ? 90 : 32)
    const airy = !still && actors.some((actor, i) => actor.node.dataset.scene === 'portrait' && near(seats[i]) && seats[i].top < innerHeight && seats[i].top + seats[i].height > 0)
    const floats = airy && now - drawn > 32
    let arrived = false
    actors.forEach((actor, i) => {
      const box = seats[i]
      // Nothing starts without its pictures, or with its box still out of sight.
      actor.loaded = near(box) && engine.loaded(actor.seen || !actor.back ? actor.prints : [actor.back, ...actor.prints])
      const inside = box.top + Math.min(150, box.height * 0.35) < innerHeight * 0.88 && box.top + box.height > innerHeight * 0.12
      if (actor.seen || !near(box) || !(still || (inside && actor.loaded))) return
      actor.seen = arrived = true
      actor.since = now
    })
    const changed = dirty || jump || moving || shifted || floats || arrived
    dirty = false
    if (changed || flames || sharpen) {
      sharpen = false
      drawn = now
      const items = []
      actors.forEach((actor, i) => {
        const box = seats[i]
        actor.moving = false
        if (!near(box)) return
        const age = actor.seen ? (now - actor.since) / 1000 : 0
        const result = actor.step(box, {
          now, dt, still, pointer, age, progress: position, seen: actor.seen, over: actor.over, at: actor.at,
          active: active.getAttribute('href'), pass: clamp(1 - (box.top + box.height) / (innerHeight + box.height)),
        })
        // All the cards of a scene appear together, never one at a time.
        for (const pose of result.items) items.push(actor.loaded ? pose : { ...pose, wait: true })
        actor.moving = result.moving || (actor.node.dataset.scene === 'lesson' && age > 0 && age < 3)
      })
      const settling = engine.draw([{ key: 'guide', items, place: { left: 0, top: 0 } }], {
        width, height, view: flatView, now, dt, pointer, changed, moved: jump || shifted, alive: !still, focus: 0, still,
        scroll: sheet.top - shell.top - waited, page: page - pins.reduce((sum, { travel }) => sum + travel, 0), trays, altar: altarBox, table,
      })
      if (settling) dirty = true
      // A device that had to lower the resolution gets it back when at rest.
      if (changed) {
        clearTimeout(rested)
        if (engine.slow) rested = setTimeout(() => { engine.sharpen(); sharpen = true; next() }, 450)
      }
    }
    if (dirty || altarBox || airy || actors.some(actor => actor.moving)) next()
  }

  function measure() {
    // A phone's address bar comes and goes: do not rebuild the canvas for it.
    view = guide.clientWidth === width ? Math.max(view, innerHeight) : innerHeight
    width = guide.clientWidth
    page = guide.clientHeight
    // As tall as the pixels allow, so that it seldom has to be moved.
    const dense = Math.min(2, devicePixelRatio || 1)
    const wanted = Math.min(page, Math.round(view * clamp(3.4e6 / (dense * dense * width * view), 1.36, 2.1)))
    if (Math.abs(wanted - height) > 120 || wanted > page || !height) height = wanted
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    table = { width, height: document.querySelector('.oracle')?.offsetHeight || view }
    const shell = guide.getBoundingClientRect()
    pins = [...guide.querySelectorAll('.how-pin, .spread-stage > div')].map(node => {
      const style = getComputedStyle(node), hall = node.parentElement
      return {
        start: hall.getBoundingClientRect().top - shell.top - parseFloat(style.top),
        travel: style.position === 'sticky' && node.offsetHeight ? hall.offsetHeight - node.offsetHeight : 0,
      }
    }).filter(({ travel }) => travel > 1)
    top = -1
    wake()
  }
  const size = new ResizeObserver(measure)
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake() }, { rootMargin: '40%' })
  if (!engine) return stop()
  if (!await engine.prepare() || stopped) return
  ready = true
  size.observe(guide)
  seen.observe(guide)
  window.addEventListener('scroll', next, { signal, passive: true })
  window.addEventListener('resize', measure, { signal, passive: true })
  quiet.addEventListener('change', wake, { signal })
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return
    pointer.active = true
    pointer.x = 2 * event.clientX / innerWidth - 1
    pointer.y = 2 * event.clientY / innerHeight - 1
    next()
  }, { signal, passive: true })
  measure()
}
