import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'
import { useStage } from '../scene/useStage'
import { clamp } from '../scene/physics'
import { heldSize, ratio } from './layout'

const whole = { zoom: 1, x: 0, y: 0 }
const most = 3

// The card in the hand can be brought closer: a tap, the wheel, two fingers or
// the buttons. This is only the glass over the free part of the table; the
// card itself is the one of the scene.
export default function Loupe({ name, leave }) {
  const stage = useStage()
  const glass = useRef(null)
  const fingers = useRef(new Map())
  const start = useRef(null)
  const [lens, set] = useState(whole)

  // Keep the point under the finger where it is, and the card in sight.
  function look(old, zoom, at = { x: 0, y: 0 }, pan = { x: 0, y: 0 }) {
    const next = clamp(zoom, 1, most)
    const wide = heldSize(stage.area) * (next - 1) / 2
    const move = (value, point, shift, room) => clamp(point - (point - value) * next / old.zoom + shift, -room, room)
    return { zoom: next, x: move(old.x, at.x, pan.x, wide), y: move(old.y, at.y, pan.y, wide * ratio) }
  }
  const from = event => {
    const { x, y } = stage.area
    return { x: event.clientX - x, y: event.clientY - y }
  }

  useLayoutEffect(() => { stage.magnify(lens) }, [stage, lens])
  useEffect(() => () => stage.magnify(whole), [stage])
  useEffect(() => {
    const node = glass.current
    const wheel = event => {
      event.preventDefault()
      const at = from(event)
      set(old => look(old, old.zoom * Math.exp(-clamp(event.deltaY, -120, 120) * 0.0026), at))
    }
    node.addEventListener('wheel', wheel, { passive: false })
    return () => node.removeEventListener('wheel', wheel)
  })

  function down(event) {
    if (event.target.closest('button')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    fingers.current.set(event.pointerId, from(event))
    if (fingers.current.size === 1) start.current = { ...from(event), moved: false }
  }
  function drag(event) {
    const all = fingers.current
    const before = all.get(event.pointerId)
    if (!before) return
    const now = from(event)
    const other = [...all].find(([id]) => id !== event.pointerId)?.[1]
    all.set(event.pointerId, now)
    if (other) {
      start.current.moved = true
      const spread = (a, b) => Math.max(20, Math.hypot(a.x - b.x, a.y - b.y))
      set(old => look(old, old.zoom * spread(now, other) / spread(before, other), { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 },
        { x: (now.x - before.x) / 2, y: (now.y - before.y) / 2 }))
    } else {
      if (Math.hypot(now.x - start.current.x, now.y - start.current.y) > 7) start.current.moved = true
      if (start.current.moved) set(old => look(old, old.zoom, undefined, { x: now.x - before.x, y: now.y - before.y }))
    }
  }
  function up(event) {
    if (!fingers.current.delete(event.pointerId) || fingers.current.size || start.current.moved || event.type !== 'pointerup') return
    const at = from(event)
    const half = heldSize(stage.area) * lens.zoom / 2
    const inside = Math.abs(at.x - lens.x) < half && Math.abs(at.y - lens.y) < half * ratio
    if (lens.zoom > 1) set(whole)
    else if (inside) set(look(lens, 2.2, at))
    else leave()
  }
  function keys(event) {
    const step = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[event.key]
    if (step && lens.zoom > 1) set(old => look(old, old.zoom, undefined, { x: step[0], y: step[1] }))
    else if (event.key === '+' || event.key === '-') set(old => look(old, old.zoom * (event.key === '+' ? 1.5 : 1 / 1.5)))
    else return
    event.preventDefault()
  }

  return <div className="loupe" ref={glass} data-near={lens.zoom > 1 || undefined} role="group" aria-label={'Zoom de ' + name}
    onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}>
    <div className="loupe-tools">
      <button type="button" className="icon" aria-label="Alejar la carta" title="Alejar" disabled={lens.zoom <= 1} onClick={() => set(old => look(old, old.zoom / 1.5))}><ZoomOut size={19}/></button>
      <button type="button" className="icon" aria-label="Acercar la carta" title="Acercar" disabled={lens.zoom >= most} onClick={() => set(old => look(old, old.zoom * 1.5))}><ZoomIn size={19}/></button>
    </div>
  </div>
}
