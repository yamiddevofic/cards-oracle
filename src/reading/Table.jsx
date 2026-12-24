import { useMemo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { fan, selection, stacked, grid, ratio } from './layout'
import { poseAt, raisedPose, restingPose, transition } from './tableMotion'
import { backStyle } from './backs'
import { preview } from './artwork'

const preference = '(prefers-reduced-motion: reduce)'
const transform = ({ x, y, a }) => 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) rotate(' + a + 'rad)'

// Only paint the CSS fallback while the GPU is unavailable. Keep the actual
// buttons anchored independently, so the lift never moves the user's target.
function drawFallback(node, items, back) {
  const layers = node.children
  items.forEach((pose, i) => {
    const { size, flip, inverted, url, opacity, z } = pose
    const style = layers[i].style
    style.width = size + 'px'
    style.height = size * ratio + 'px'
    style.zIndex = z
    style.opacity = opacity
    style.transform = transform(pose) + ' scaleX(' + Math.abs(Math.cos(flip * Math.PI)) + ') rotate(' + (inverted ? 180 : 0) + 'deg)'
    style.background = url === back ? '' : 'url("' + (size <= 140 ? preview(url) : url) + '") center / 100% 100% no-repeat'
  })
}

function navigate(e) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  const buttons = [...e.currentTarget.querySelectorAll('.piece:enabled')]
  const index = buttons.indexOf(e.target)
  if (index < 0) return
  const direction = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : index + direction
  buttons[next]?.focus()
}

export default function Table({ gathering, back, stage, spread, deck, picked, revealed, select, inspect, onSettled }) {
  const container = useRef(null)
  const canvas = useRef(null)
  const layers = useRef(null)
  const engine = useRef(null)
  const tracks = useRef(new Map())
  const origin = useRef(null)
  const touch = useRef(null)
  const [hover, setHover] = useState(null)
  const [reduced, setReduced] = useState(() => matchMedia(preference).matches)
  const [[width, height], resize] = useState([0, 0])
  const picking = stage === 'pick'
  const reading = stage === 'read'
  const blocked = gathering || !!onSettled
  const { cards, seats } = useMemo(() => {
    const cards = reading ? picked : [...picked, ...deck.filter(c => !picked.includes(c))]
    if (!width || !height) return { cards, seats: [] }
    const { arc, stack } = picking ? selection(width, height, deck.length) : { arc: fan(width, height, deck.length) }
    const layout = reading ? grid(width, height, spread.points, !spread.source) : []
    const seats = cards.map((card, i) => {
      if (reading) return restingPose(layout[i], card, 'read', i, back, revealed.includes(i))
      if (i < picked.length) return restingPose(stacked(stack, i), card, 'dealt', i, back, false)
      const index = deck.indexOf(card)
      return restingPose(arc[index], card, 'fan', index, back, false)
    })
    return { cards, seats }
  }, [deck, picked, reading, picking, width, height, spread, back, revealed])

  useLayoutEffect(() => {
    const node = container.current
    const measure = () => resize([node.clientWidth, node.clientHeight])
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    const media = matchMedia(preference)
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    const node = container.current
    // Some mobile browsers drop or retarget the synthetic click just after
    // a change of layout. A stationary tap belongs to its original button.
    function tap(event) {
      const start = touch.current
      touch.current = null
      if (!start || !event.cancelable || event.touches.length) return
      event.preventDefault()
      const end = event.changedTouches[0]
      if (Math.hypot(end.clientX - start.x, end.clientY - start.y) <= 14) start.button.click()
    }
    node.addEventListener('touchend', tap, { passive: false })
    return () => node.removeEventListener('touchend', tap)
  }, [])

  useEffect(() => {
    let active = true
    const items = () => Array.from(tracks.current.values(), track => track.pose)
    function fallback() {
      if (!active) return
      engine.current?.dispose()
      engine.current = null
      canvas.current.classList.remove('ready')
      drawFallback(layers.current, items(), back)
    }
    import('./renderer').then(({ createTable }) => {
      if (!active) return
      engine.current = createTable(canvas.current, fallback, 64)
      if (tracks.current.size) engine.current?.draw(items(), container.current.clientWidth, container.current.clientHeight)
    }).catch(fallback)
    return () => {
      active = false
      engine.current?.dispose()
      engine.current = null
    }
  }, [back])

  useLayoutEffect(() => {
    if (!seats.length) return
    const now = performance.now()
    const node = container.current
    if (width !== node.clientWidth || height !== node.clientHeight) {
      resize([node.clientWidth, node.clientHeight])
      return
    }
    // Switching from choosing to reading can change the height of the header.
    // Translate the old stack into the new table's coordinates before dealing.
    const rect = node.getBoundingClientRect()
    const previous = origin.current
    const dx = previous && previous.stage !== stage ? previous.left - rect.left : 0
    const dy = previous && previous.stage !== stage ? previous.top - rect.top : 0
    origin.current = { stage, left: rect.left, top: rect.top }
    const next = new Map()
    seats.forEach((seat, i) => {
      let target = seat
      if (gathering) {
        target = { ...seat, zone: 'stack', x: width / 2, y: height / 2, a: 0 }
      } else if (picking && onSettled && seat.zone === 'fan') {
        target = { ...seat, zone: 'away', x: width / 2, y: height - seat.size * 0.5, a: 0, opacity: 0 }
      } else if (!blocked && seat.zone !== 'dealt' && hover === seat.id) {
        target = raisedPose(seat, stage === 'setup', reduced)
      }
      const index = seat.zone === 'fan' ? seat.z : i
      next.set(seat.id, transition(tracks.current.get(seat.id), target, now, {
        width, height, reduced, index, count: reading ? picked.length : deck.length, dx, dy,
      }))
    })
    tracks.current = next
    let frame
    function tick(time) {
      let moving = false
      const items = []
      for (const track of next.values()) {
        track.pose = poseAt(track, time, back)
        if (track.pose !== track.to) moving = true
        items.push(track.pose)
      }
      if (!canvas.current.classList.contains('ready')) drawFallback(layers.current, items, back)
      engine.current?.draw(items, width, height)
      if (moving) frame = requestAnimationFrame(tick)
      else onSettled?.()
    }
    tick(now)
    return () => cancelAnimationFrame(frame)
  }, [back, seats, width, height, stage, hover, reduced, picking, reading, gathering, blocked, onSettled, deck.length, picked.length])

  return <div className={'table ' + stage}
    ref={container} style={{ '--back': backStyle(back) }} onKeyDown={navigate}>
    <canvas ref={canvas} aria-hidden="true" />
    <div ref={layers} className="flat-cards" aria-hidden="true">
      {cards.map(c => <i key={c.number}/>)}
    </div>
    {seats.map((seat, i) => {
      const c = cards[i]
      const dealt = seat.zone === 'dealt'
      const label = reading ? (i + 1) + '. ' + spread.positions[i] + (seat.flip ? ' · ' + c.title + (c.inverted ? ' invertida' : '') : '')
        : dealt ? 'Carta elegida ' + (i + 1) : 'Carta del abanico ' + (seat.z + 1)
      return <button key={c.number} type="button" className="piece" aria-label={label}
        style={{ width: seat.size, height: seat.size * ratio, transform: transform(seat), zIndex: seat.z }}
        data-raised={!blocked && hover === c.number || undefined}
        disabled={stage === 'setup' || blocked || dealt}
        onPointerEnter={e => { if (!blocked && !dealt && e.pointerType !== 'touch') setHover(c.number) }}
        onPointerLeave={() => setHover(null)}
        onPointerDown={e => {
          if (e.pointerType !== 'touch' || e.currentTarget.disabled) return
          touch.current = e.isPrimary ? { button: e.currentTarget, x: e.clientX, y: e.clientY } : null
          setHover(e.isPrimary ? c.number : null)
        }}
        onPointerCancel={() => { touch.current = null; setHover(null) }}
        onFocus={e => { if (e.target.matches(':focus-visible')) setHover(c.number) }}
        onBlur={() => setHover(null)}
        onClick={e => {
          setHover(null)
          if (reading) inspect(i)
          else if (picking) {
            if (!e.detail && e.isTrusted) {
              const button = e.currentTarget
              const adjacent = button.nextElementSibling || button.previousElementSibling
              if (adjacent && !adjacent.disabled) adjacent.focus({ preventScroll: true })
            }
            select(c)
          }
        }}/>
    })}
  </div>
}
