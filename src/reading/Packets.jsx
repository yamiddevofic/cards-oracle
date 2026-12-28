import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ratio } from './layout'
import { useLayer, useSceneStatus, useStage } from '../scene/useStage'
import { useReducedMotion, useSize } from '../scene/measure'
import Flat from '../scene/Flat'
import { carry, clamp, mix, reach, slide, thickness } from '../scene/physics'

const keys = ['x', 'y', 'a', 'size', 'h', 'glow']

// Solid packets of cards: the squared deck and the three piles of the cut.
// `layout` gives each one its place and, optionally, where it comes from.
export default function Packets({ label, layout, packets, back, choose }) {
  const holder = useRef(null)
  const flat = useRef(null)
  const tracks = useRef(new Map())
  const scene = useStage()
  const status = useSceneStatus(scene)
  const reduced = useReducedMotion()
  const [width, height] = useSize(holder)
  const [hover, setHover] = useState(null)
  const seats = useMemo(() => width && height ? layout(width, height) : [], [layout, width, height])

  useLayoutEffect(() => {
    if (!seats.length) return
    const now = performance.now()
    const next = new Map()
    packets.forEach(({ id, count, enabled }, i) => {
      const seat = seats[i]
      if (!count || !seat) return
      const raised = enabled && hover === id && !reduced
      const to = {
        ...seat, a: seat.a || 0, h: seat.size * thickness * count / 2 + (raised ? seat.size * 0.1 : 0),
        glow: enabled && hover === id ? 0.8 : 0,
      }
      const previous = tracks.current.get(id)
      const origin = previous?.pose || { ...to, ...seat.from }
      if (previous && keys.every(key => previous.to[key] === to[key])) return next.set(id, previous)
      const travel = Math.hypot(origin.x - to.x, origin.y - to.y) > 4
      next.set(id, {
        from: origin, to, pose: reduced ? to : origin, count,
        start: now + (travel ? seat.delay || 0 : 0), duration: travel ? seat.duration || 620 : 190, travel,
        push: seat.push,
      })
    })
    tracks.current = next
  }, [seats, packets, hover, reduced])

  useLayer('cards', holder, now => {
    let moving = !seats.length
    const items = []
    for (const [id, track] of tracks.current) {
      const { from, to, start, duration, travel, push, count } = track
      const t = reduced ? 1 : clamp((now - start) / duration)
      const f = push ? slide(t, 0.22) : reach(t)
      const pose = { ...to }
      for (const key of keys) pose[key] = mix(from[key], to[key], f)
      // A packet is lifted off the others before it can move sideways.
      if (travel && !push) pose.h += to.size * 0.22 * carry(t)
      track.pose = pose
      if (t < 1) moving = true
      items.push({ ...pose, id, count, back, url: back, flip: 0, opacity: 1, z: items.length })
    }
    if (status === 'off') flat.current?.(items)
    return { items, moving }
  }, [seats, packets, hover, reduced, status, back])

  return <div ref={holder} className="board packets" role="group" aria-label={label}>
    {status === 'off' && <Flat count={packets.length} drawing={flat}/>}
    {seats.length > 0 && packets.map(({ id, count, name, title, enabled }, i) => {
      const { x, y, a = 0, size } = seats[i] || {}
      return count > 0 && <button key={id} type="button" className="piece" aria-label={name} title={title} disabled={!enabled}
        style={{ width: size, height: size * ratio, transform: `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${a}rad)` }}
        onPointerEnter={e => { if (e.pointerType !== 'touch') setHover(id) }} onPointerLeave={() => setHover(null)}
        onFocus={e => { if (e.target.matches(':focus-visible')) setHover(id) }} onBlur={() => setHover(null)}
        onClick={() => choose(id)}/>
    })}
  </div>
}
