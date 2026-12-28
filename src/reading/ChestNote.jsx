import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLayer, useStage } from '../scene/useStage'
import { clamp } from '../scene/physics'
import { burn, burning, drift, ignite, kindling, paintFire, sheet, spit } from './noteFire'
import { openIt, touchIt } from './noteInk'
import { blowAway, flameAt, grip, laidNote, movePaper, pose, reachOver } from './noteMotion'

const nothing = []

// The drawing of the paper as a picture, to burn it point by point.
function picture(svg) {
  const copy = svg.cloneNode(true)
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', 500)
  copy.setAttribute('height', 320)
  const image = new Image()
  image.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(copy))
  return image
}

// A slip of old paper that says what to do with the closed chest. It is only
// an invitation that can be played with: the chest is the one that opens, and
// it is also the one that a screen reader finds. Over a candle, it burns.
export default function ChestNote({ board, room, gone, done, play }) {
  const paper = useRef(null)
  const shade = useRef(null)
  const drawing = useRef(null)
  const ashes = useRef(null)
  const air = useRef(null)
  const note = useRef(null)
  const hand = useRef(null)
  const fire = useRef(null)
  const latest = useRef({ done, play })
  const stage = useStage()
  const [held, hold] = useState(false)
  const { seat, reduced } = room
  useEffect(() => { latest.current = { done, play } })

  function catchFire(it, flame) {
    const { image } = hand.current
    if (!image.complete || !image.naturalWidth) return
    const dense = clamp(window.devicePixelRatio || 1, 1, 1.6)
    const width = Math.round(seat.wide * dense), height = Math.round(seat.high * dense)
    Object.assign(ashes.current, { width, height })
    const start = ignite(seat, grip(it, flame), 1 + Math.random() * 50)
    fire.current = { ...start, sheet: sheet(start, image, width, height), bits: [], due: 0 }
    latest.current.play?.('burn')
  }

  // Returns whether there is something left to see.
  function blaze(it, dt) {
    const now = fire.current
    now.time += dt
    ashes.current.getContext('2d').putImageData(burn(now.sheet, now.time), 0, 0)
    ashes.current.style.visibility = 'visible'
    drawing.current.style.visibility = 'hidden'
    // What is left of the paper is what throws the shadow.
    const dark = shade.current.firstChild, ink = dark.getContext('2d')
    ink.globalCompositeOperation = 'copy'
    ink.drawImage(ashes.current, 0, 0, dark.width, dark.height)
    ink.globalCompositeOperation = 'source-in'
    ink.fillStyle = '#1a0206'
    ink.fillRect(0, 0, dark.width, dark.height)
    shade.current.dataset.burnt = ''
    const pen = air.current.getContext('2d')
    const { innerWidth: wide, innerHeight: high } = window
    if (air.current.width !== wide || air.current.height !== high) Object.assign(air.current, { width: wide, height: high })
    else pen.clearRect(0, 0, wide, high)
    if (reduced) return now.time < now.ends
    const alight = burning(now)
    const { height } = pose(it, seat)
    const cos = Math.cos(it.a), sin = Math.sin(it.a)
    const seen = ({ u, v }) => {
      const x = u * seat.wide, y = v * seat.high
      return stage.over(board.current, { x: it.x + x * cos - y * sin, y: it.y + x * sin + y * cos, h: height })
    }
    const { scale } = stage.over(board.current, { x: it.x, y: it.y, h: height })
    const metre = seat.metre * scale
    // The longer the front, the more flames; every one starts on it.
    now.due += alight.length * dt * 1.9
    for (; now.due > 1 && alight.length; now.due--) {
      const { x, y } = seen(alight[Math.floor(Math.random() * alight.length)])
      const luck = Math.random()
      spit(now.bits, luck < 0.86 ? 'flame' : luck < 0.92 ? 'smoke' : luck < 0.96 ? 'spark' : 'flake', x, y, metre)
    }
    now.bits = drift(now.bits, dt, metre)
    const middle = alight.length ? seen(alight[Math.floor(alight.length / 2)]) : null
    const power = Math.min(1, alight.length / 160)
    if (middle) now.glow = now.glow ? { x: now.glow.x + (middle.x - now.glow.x) * 0.12, y: now.glow.y + (middle.y - now.glow.y) * 0.12, power } : { ...middle, power }
    paintFire(pen, now.bits, metre, alight.length ? now.glow : null)
    return now.time < now.ends || now.bits.length > 0
  }

  useLayer('chest-note', board, (now, dt) => {
    // It falls on the table from the height of a hand. Until somebody moves
    // it, it follows the size of the table.
    let it = note.current
    if (!it) it = note.current = { ...laidNote(seat, reduced ? 0 : 0.09), seat }
    else if (!it.moved && it.seat !== seat) it = note.current = { ...laidNote(seat), seat }
    const table = { ...room, ...stage.around(board.current) }
    let moving
    if (gone) moving = !reduced && blowAway(it, dt, table)
    else {
      const finger = held && hand.current
      let target = null
      if (finger) {
        const under = high => stage.under(board.current, finger.x, finger.y, high)
        target = { ...under(it.z), lift: reachOver(it, table.things, seat, under) }
      }
      moving = movePaper(it, target, dt, table)
      if (it.landed) {
        it.landed = false
        latest.current.play?.('place', { mass: 1 })
      }
      const flame = finger && !fire.current && flameAt(it, table.things, seat)
      it.heat = flame ? (it.heat || 0) + dt : 0
      if (it.heat > kindling) catchFire(it, flame)
      // Nobody holds a paper that is burning between the fingers.
      if (finger && fire.current && fire.current.arrives(it.grip[0] / seat.wide, it.grip[1] / seat.high) < fire.current.time + 0.25) release()
    }
    if (fire.current && dt) moving = blaze(it, dt) && (!gone || moving)
    if (!moving && (gone || fire.current) && dt) latest.current.done()
    const { height, slope, axis } = pose(it, seat)
    paper.current.style.transform = `translate3d(${it.x}px,${it.y}px,${height + 1}px) translate(-50%,-50%) rotate3d(${axis[0]},${axis[1]},0,${slope}rad) rotate(${it.a}rad)`
    // Away from the lamp of the scene, as far as the paper is high.
    shade.current.style.transform = `translate3d(${it.x + 1.5 + height * 0.5}px,${it.y + 2 + height * 0.59}px,.5px) translate(-50%,-50%) rotate(${it.a}rad)`
    shade.current.style.opacity = 0.66 / (1 + height / 60)
    return { items: nothing, moving: moving || !!fire.current || (gone && !dt) }
  }, [held, room, stage, gone])

  function take(event) {
    if (event.button || gone || held) return
    const { clientX: x, clientY: y } = event
    const it = note.current
    const point = grip(it, stage.under(board.current, x, y, pose(it, seat).height))
    if (fire.current && fire.current.arrives(point[0] / seat.wide, point[1] / seat.high) < fire.current.time + 0.4) return
    event.currentTarget.setPointerCapture(event.pointerId)
    hand.current = { id: event.pointerId, x, y, image: picture(drawing.current) }
    it.grip = point
    it.moved = true
    hold(true)
    play?.('leaf')
  }
  function carry(event) {
    if (hand.current?.id === event.pointerId) Object.assign(hand.current, { x: clamp(event.clientX, 0, innerWidth), y: clamp(event.clientY, 0, innerHeight) })
  }
  function release() {
    hand.current = null
    hold(false)
  }
  const drop = event => { if (hand.current?.id === event.pointerId) release() }

  const size = { width: seat.wide, height: seat.high }
  return <>
    <i className="chest-note-shade" ref={shade} style={size} aria-hidden="true"><canvas width="105" height="67"/></i>
    <div className="chest-note" ref={paper} style={size} aria-hidden="true" data-held={held || undefined} data-gone={gone || undefined}
      onPointerDown={take} onPointerMove={carry} onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop}>
      <svg viewBox="0 0 250 160" ref={drawing}>
        <defs>
          <linearGradient id="note-paper" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fbf0d6"/><stop offset=".55" stopColor="#f2e0b9"/><stop offset="1" stopColor="#dfc18b"/></linearGradient>
          <radialGradient id="note-age" cx=".5" cy=".48" r=".68"><stop offset=".6" stopColor="#8a5a24" stopOpacity="0"/><stop offset="1" stopColor="#7a4316" stopOpacity=".42"/></radialGradient>
          <linearGradient id="note-curl" x1="0" y1="0" x2="1" y2="1"><stop offset=".08" stopColor="#c29a5e"/><stop offset=".34" stopColor="#fff6df"/><stop offset=".6" stopColor="#d9b87f"/></linearGradient>
        </defs>
        {/* Torn by hand, with one corner that asks to be picked up. */}
        <path fill="url(#note-paper)" d="M4 7 17 4 31 6 48 3 66 5 83 3 104 6 122 3 141 5 160 3 181 6 200 3 219 5 233 3 246 6 247 22 244 39 247 57 245 74 247 93 245 111 246 126 219 155 201 157 183 154 164 157 143 155 125 158 104 155 86 157 65 154 47 157 29 155 15 157 4 154 6 138 3 121 5 103 3 85 6 66 3 48 5 28Z"/>
        <path fill="url(#note-age)" d="M4 7 17 4 31 6 48 3 66 5 83 3 104 6 122 3 141 5 160 3 181 6 200 3 219 5 233 3 246 6 247 22 244 39 247 57 245 74 247 93 245 111 246 126 219 155 201 157 183 154 164 157 143 155 125 158 104 155 86 157 65 154 47 157 29 155 15 157 4 154 6 138 3 121 5 103 3 85 6 66 3 48 5 28Z"/>
        {/* It was folded in two. */}
        <path d="M125 4V157" stroke="#7a4a1c" strokeOpacity=".13" strokeWidth="1.4"/><path d="M126.4 4V157" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2"/>
        <g fill="none" stroke="#8a1c2c" strokeOpacity=".62" strokeLinecap="round">
          <path d="M30 13H220M30 147H205M13 30V130M237 30V112" strokeWidth="1.1"/>
          <path d="M13 30C13 20 20 13 30 13M237 30C237 20 230 13 220 13M13 130C13 140 20 147 30 147" strokeWidth="1.1"/>
          <path d="M19 19c5 1 8 4 9 9M231 19c-5 1-8 4-9 9M19 141c5-1 8-4 9-9" strokeWidth="1.4"/>
        </g>
        {/* The way to the chest. */}
        <g fill="none" stroke="#8a1c2c" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M125 47C119 40 131 33 125 22M118.5 29 125 21 131.5 29"/></g>
        <path fill="#8a1c2c" d="M96 35l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2ZM154 35l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2Z"/>
        <g fill="#3a1a12"><path transform="translate(125 85)" d={touchIt}/><path transform="translate(125 124)" d={openIt}/></g>
        <path fill="#5b2a10" fillOpacity=".3" d="M246 126 217 157 212 128Z"/>
        <path fill="url(#note-curl)" d="M246 126 219 155C222 145 221 136 216 129 226 132 236 131 246 126Z"/>
      </svg>
      <canvas ref={ashes}/>
    </div>
    {createPortal(<canvas className="note-fire" ref={air} width="1" height="1" aria-hidden="true"/>, document.body)}
  </>
}
