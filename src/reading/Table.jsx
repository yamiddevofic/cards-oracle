import { useMemo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { selection, stacked, grid, heldSize, ratio } from './layout'
import { poseAt, raisedPose, restingPose, transition } from './tableMotion'
import { useLayer, useSceneStatus, useStage } from '../scene/useStage'
import { useReducedMotion, useSize } from '../scene/measure'
import Flat from '../scene/Flat'
import { follow } from '../scene/physics'

const place = ({ x, y, a }) => 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) rotate(' + a + 'rad)'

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

export default function Table({ back, stage, spread, deck, picked, revealed, select, inspect, onSettled, onPoint, held }) {
  const container = useRef(null)
  const flat = useRef(null)
  const tracks = useRef(new Map())
  const origin = useRef(null)
  const touch = useRef(null)
  const lift = useRef(new Map())
  const glass = useRef({ zoom: { value: 1, speed: 0 }, x: { value: 0, speed: 0 }, y: { value: 0, speed: 0 } })
  const [hover, setHover] = useState(null)
  const scene = useStage()
  const status = useSceneStatus(scene)
  const reduced = useReducedMotion()
  const [width, height] = useSize(container)
  const picking = stage === 'pick'
  const reading = stage === 'read'
  const blocked = !!onSettled
  const oracleNext = reading && spread.oracleMethod ? picked.findIndex((_, i) => !revealed.includes(i)) : -1
  const { cards, seats, arc } = useMemo(() => {
    const cards = reading ? picked : [...picked, ...deck.filter(c => !picked.includes(c))]
    if (!width || !height) return { cards, seats: [] }
    const { offsetLeft, offsetParent } = container.current
    const { arc, stack } = reading ? {} : selection(width, height, deck.length, 2 * offsetLeft + width - (offsetParent?.clientWidth ?? width))
    const layout = reading ? grid(width, height, spread.points, !spread.source && !spread.oracleMethod) : []
    const seats = cards.map((card, i) => {
      if (reading) return restingPose(layout[i], card, 'read', i, back, revealed.includes(i))
      if (i < picked.length) return restingPose(stacked(stack, i), card, 'dealt', i, back, false)
      const index = deck.indexOf(card)
      return restingPose(arc[index], card, 'fan', index, back, false)
    })
    return { cards, seats, arc }
  }, [deck, picked, reading, width, height, spread, back, revealed])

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

  useLayoutEffect(() => {
    if (!seats.length) return
    const now = performance.now()
    const node = container.current
    // Choosing and reading can use a different box. Translate the old stack
    // into the new table's coordinates before dealing.
    const previous = origin.current
    const moved = previous && previous.stage !== stage
    const dx = moved ? previous.left - node.offsetLeft : 0
    const dy = moved ? previous.top - node.offsetTop : 0
    origin.current = { stage, left: node.offsetLeft, top: node.offsetTop }
    const next = new Map()
    seats.forEach((seat, i) => {
      let target = seat
      if (picking && onSettled && seat.zone === 'fan') {
        target = { ...seat, zone: 'away', x: arc[0].x, y: height + seat.size * 2.2, a: 0.2, tilt: 0 }
      } else if (!blocked && seat.zone !== 'dealt' && hover === seat.id) target = raisedPose(seat, reduced)
      const index = seat.zone === 'fan' ? seat.z : i
      next.set(seat.id, transition(tracks.current.get(seat.id), target, now, {
        width, height, reduced, index, count: reading ? picked.length : deck.length, dx, dy, path: arc,
      }))
    })
    tracks.current = next
    // A change of reduced motion or size re-registers the layer below.
  }, [seats, arc, width, height, stage, hover, reduced, picking, reading, blocked, onSettled, deck.length, picked.length])

  useLayer('cards', container, (now, dt) => {
    let moving = false
    const items = []
    for (const track of tracks.current.values()) {
      track.pose = poseAt(track, now, back)
      if (track.pose !== track.to) moving = true
      items.push({ ...track.pose })
    }
    // Shade each strip of the ribbon under the card that covers it.
    const ribbon = items.filter(pose => pose.zone === 'fan').sort((a, b) => a.z - b.z)
    ribbon.forEach((pose, i) => { pose.order = -i; if (Math.abs(ribbon[i + 1]?.y - pose.y) < pose.size * 0.8) pose.cover = ribbon[i + 1] })
    // The card being studied is held up to the reader, in the part of the
    // screen that the panel leaves free. The others stay put.
    const { area, lens } = scene
    const { zoom, x, y } = glass.current
    for (const [key, state] of Object.entries(glass.current)) {
      if (reduced) Object.assign(state, { value: lens[key], speed: 0 })
      else if (dt && follow(state, lens[key], dt, 11, key === 'zoom' ? 0.001 : 0.1)) moving = true
      else if (state.value !== lens[key]) moving = true
    }
    const base = heldSize(area)
    // The larger print is requested once, not at every step of the way.
    const focus = { x: area.x + x.value, y: area.y + y.value, size: base * zoom.value, zoom: zoom.value, detail: base * (lens.zoom > 1 ? 3 : 1) }
    for (const pose of items) {
      const goal = held === pose.id ? 1 : 0
      const state = lift.current.get(pose.id) || { value: 0, speed: 0 }
      if (!goal && !state.value) continue
      lift.current.set(pose.id, state)
      if (reduced || !dt) { if (reduced) state.value = goal }
      else if (follow(state, goal, dt, 6.5)) moving = true
      if (reduced && state.value !== goal) moving = true
      if (!dt && state.value !== goal) moving = true
      pose.face = Math.min(1, Math.max(0, state.value))
      pose.focus = focus
    }
    if (status === 'off') flat.current?.(items)
    if (!moving && seats.length) onSettled?.()
    return { items, moving }
  }, [seats, hover, reduced, stage, blocked, onSettled, status, held, back])

  return <div className={'board table ' + stage} ref={container} onKeyDown={navigate}>
    {status === 'off' && <Flat count={cards.length} drawing={flat}/>}
    {seats.map((seat, i) => {
      const c = cards[i]
      const dealt = seat.zone === 'dealt'
      const label = reading ? (i + 1) + '. ' + spread.positions[i] + (seat.flip ? ' · ' + c.title + (c.inverted ? ' invertida' : '') : '')
        : dealt ? 'Carta elegida ' + (i + 1) : 'Carta del abanico ' + (seat.z + 1)
      const point = active => {
        setHover(active ? c.number : null)
        onPoint?.(active && reading ? i : null)
      }
      return <button key={c.number} type="button" className="piece" aria-label={label} title={reading ? spread.positions[i] : undefined}
        style={{ width: seat.size, height: seat.size * ratio, transform: place(seat), zIndex: seat.z }}
        data-raised={!blocked && hover === c.number || undefined}
        disabled={blocked || dealt || (reading && spread.oracleMethod && !revealed.includes(i) && i !== oracleNext)}
        onPointerEnter={e => { if (!blocked && !dealt && e.pointerType !== 'touch') point(true) }}
        onPointerLeave={() => point(false)}
        onPointerDown={e => {
          if (e.pointerType !== 'touch' || e.currentTarget.disabled) return
          touch.current = e.isPrimary ? { button: e.currentTarget, x: e.clientX, y: e.clientY } : null
          point(e.isPrimary)
        }}
        onPointerCancel={() => { touch.current = null; point(false) }}
        onFocus={e => { if (e.target.matches(':focus-visible')) point(true) }}
        onBlur={() => point(false)}
        onClick={e => {
          point(false)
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
