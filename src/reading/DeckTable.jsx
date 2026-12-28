import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronRight } from 'lucide-react'
import { DECK_OPTIONS } from '../constants/decks'
import { decks } from './decks'
import { backs, shapeOf } from './backs'
import { cover } from './covers'
import { ratio } from './layout'
import { useLayer, useSceneStatus, useStage } from '../scene/useStage'
import { useReducedMotion, useSize } from '../scene/measure'
import Flat from '../scene/Flat'
import { clamp, flex, mix, reach, thickness } from '../scene/physics'
import ChestNote from './ChestNote'
import { chestBox, noteSeat } from './noteMotion'
import { carried, deckOrder, deckPlaces, inner, journey, pushed, ribbon, rim, wall, stowed, swept, swing } from './deckPlaces'

const most = Math.max(...deckOrder.map(key => decks[key].length))
const optionOf = key => DECK_OPTIONS.find(option => option.value === key)

// Nobody squares a deck perfectly: each one leans its own hair to a side.
const askew = k => [0.016 * Math.sin(k * 2.1 + 1), 0.014 * Math.cos(k * 3.3)]

// Seconds that a deck takes to the chest, and between one hand and the next.
const trip = 0.92, turn = 0.13

// What a deck is called, said next to it like in a comic. It is written on the
// screen and not on the cloth, so it is always straight and easy to read. On a
// phone the first touch asks for the name and the second one opens the deck.
function Name({ deck, board, touch, stay, learn }) {
  const bubble = useRef(null)
  useLayoutEffect(() => {
    const node = bubble.current
    const over = board.current.querySelector(`[data-deck='${deck}']`).getBoundingClientRect()
    const { offsetWidth: wide, offsetHeight: high } = node
    const middle = over.left + over.width / 2
    let left = clamp(middle - wide / 2, 12, innerWidth - wide - 12)
    // Above the deck, or below it when there is no room or another deck is there.
    const top = over.top - high - 20
    const others = [...board.current.querySelectorAll('[data-deck]')].map(one => one.getBoundingClientRect())
    const covers = others.some(one => one.bottom > top && one.bottom < over.top + 8 && one.left < left + wide && one.right > left)
    const below = top < 8 || (covers && over.bottom + high + 16 < innerHeight - 8)
    // Below, Jess keeps her corner.
    const jess = document.querySelector('.jess-corner')?.getBoundingClientRect()
    if (below && jess && over.bottom + 16 + high > jess.top) left = Math.max(8, Math.min(left, jess.left - wide - 6))
    node.toggleAttribute('data-below', below)
    node.style.left = left + 'px'
    node.style.top = (below ? over.bottom + 16 : top) + 'px'
    node.style.setProperty('--tip', clamp(middle - left, 26, wide - 26) + 'px')
  }, [deck, board])
  const { label, note } = optionOf(deck)
  return createPortal(<div className="deck-bubble" ref={bubble} aria-hidden="true"
    // The deck keeps the focus: losing it closes the bubble before the click arrives.
    onMouseDown={e => e.preventDefault()} onPointerEnter={() => stay(true)} onPointerLeave={e => { if (e.pointerType !== 'touch') stay(false) }}>
    <strong>{label}</strong><p>{note}</p>{touch && <em>Toque el mazo otra vez para abrirlo</em>}
    <small>{decks[deck].length} cartas<button type="button" tabIndex={-1} onClick={() => learn(deck)}>Ver más<ChevronRight size={14}/></button></small>
  </div>, document.body)
}

// `phase` says where the decks belong: all in the chest while the reader is
// being welcomed and until they open it, all on the cloth to choose one, or only the chosen one, open
// in front, with the others put away. `gathered` picks its cards up again
// while the question is being asked. `waiting` is when the closed chest can be
// opened, and a slip of paper before it says so.
export default function DeckTable({ deck, phase, waiting, open, choose, change, learn, gathered, play }) {
  const board = useRef(null)
  const flat = useRef(null)
  const motion = useRef(null)
  const sound = useRef(play)
  const scene = useStage()
  const status = useSceneStatus(scene)
  const reduced = useReducedMotion()
  const [width, height] = useSize(board)
  const chosen = phase === 'open' ? deck : null
  // Fenestra is a visual edition of Rider-Waite: it shares that place in the
  // chest, but keeps its own back and card faces once selected.
  const chosenSlot = chosen === 'fenestra' ? 'rider-waite' : chosen
  const restingSlot = deck === 'fenestra' ? 'rider-waite' : deck
  // The deck under the hand rises a little, with its edge lit.
  const [near, setNear] = useState(null)
  const [touch, setTouch] = useState(false)
  // Names wait until every deck is out of the chest and lies on the cloth.
  const [laidOut, setLaidOut] = useState(false)
  // The slip of paper flies off when the lid goes up.
  const [invited, invite] = useState(phase === 'closed')
  const [aired, air] = useState(false)
  // There is time to go from the deck to its bubble before it closes.
  const leaving = useRef(0)
  const stay = kept => {
    clearTimeout(leaving.current)
    if (!kept) leaving.current = setTimeout(() => setNear(null), 260)
  }
  useEffect(() => () => clearTimeout(leaving.current), [])
  useEffect(() => {
    if (!near) return
    const leave = event => { if (event.type !== 'pointerdown' || !event.target.closest?.('[data-deck], .deck-bubble')) setNear(null) }
    const events = ['scroll', 'resize', 'pointerdown']
    events.forEach(name => window.addEventListener(name, leave, { passive: true }))
    return () => events.forEach(name => window.removeEventListener(name, leave))
  }, [near])
  useEffect(() => { sound.current = play })
  const places = useMemo(() => {
    if (!width || !height) return null
    const { homes, room, chest, front } = deckPlaces(width, height)
    const arcs = Object.fromEntries(deckOrder.map(key => [key, ribbon(room, decks[key].length)]))
    return { homes, arcs, chest, front, far: (front.y - chest.y) / (homes[0].size / 0.07) }
  }, [width, height])

  const noteRoom = useMemo(() => places && { width, height, chest: places.front, box: chestBox(places.front, status === 'off'), seat: noteSeat(width, height, places.front, places.homes[0].size), reduced }, [places, width, height, reduced, status])

  useLayer('decks', board, (now, dt) => {
    if (!places || status === 'loading') return { items: [], moving: status === 'loading' }
    const goals = deckOrder.map(key => ({ way: key === chosenSlot ? 1 : 0, kept: phase === 'closed' || (chosenSlot && key !== chosenSlot) ? 1 : 0 }))
    // Whenever the table is laid, the decks come out of the chest.
    const state = motion.current ??= {
      lid: { value: 0, speed: 0 }, wait: 0,
      // Where the chest is, between the middle of the table and the back.
      place: { value: phase === 'closed' ? 0 : 1, speed: 0 },
      decks: deckOrder.map(() => ({ way: 0, kept: 1, pace: 0, open: 0, lit: 0, slip: [{ bend: 0, speed: 0 }, { bend: 0, speed: 0 }] })),
    }
    const all = state.decks
    const say = (name, options) => { if (dt && !reduced) sound.current?.(name, options) }
    // It is only moved with the lid closed and everything inside.
    const full = all.every(one => one.kept === 1), back = phase === 'closed' && full && !state.lid.value ? 0 : 1
    let moving = false, laid = 0
    if (reduced) Object.assign(state.place, { value: back, speed: 0 })
    else if (dt) {
      const still = !state.place.speed
      if (pushed(state.place, back, places.far, dt)) moving = true
      if (still && state.place.speed) say('push', { lasts: Math.sqrt(2.4 * places.far) })
    } else if (state.place.value !== back) moving = true
    const chest = { ...places.chest, y: mix(places.front.y, places.chest.y, state.place.value) }
    const lidOpen = state.place.value === 1 && !(phase === 'closed' && full) && (phase === 'choose' || all.some((one, k) => one.kept !== goals[k].kept || (one.kept > 0 && one.kept < 1)))
    if (reduced) Object.assign(state.lid, { value: phase === 'choose' ? 1 : 0, speed: 0 })
    else if (dt) {
      if (lidOpen && state.lid.value < 0.05 && !state.lid.speed) say('lid')
      const falling = state.lid.speed
      if (swing(state.lid, lidOpen, dt)) moving = true
      if (falling < -1.2 && !state.lid.value) say('shut')
    } else if (state.lid.value !== (lidOpen ? 1 : 0)) moving = true
    state.wait = Math.max(0, state.wait - dt)
    // The chosen deck needs the cloth in front to be free.
    const cleared = all.every((one, k) => deckOrder[k] === chosenSlot || one.kept > 0.45)
    // The one that comes back to the cloth had the last place, on top.
    const inChest = deckOrder.filter(key => key !== (chosenSlot || restingSlot)).concat(chosenSlot || restingSlot)
    const slots = deckOrder.map(key => inChest.indexOf(key))
    // A pile is taken apart from the top.
    const blocked = k => !goals[k].kept && all.some((one, j) => slots[j] > slots[k] && one.kept === 1 && !goals[j].kept)
    const items = [{ id: 'chest', chest: true, opacity: 1, ...chest, open: state.lid.value }]
    deckOrder.forEach((key, k) => {
      const one = all[k], goal = goals[k]
      const home = places.homes[k], arc = places.arcs[key], front = arc[0]
      const spread = key === chosenSlot && !gathered
      if (reduced) Object.assign(one, goal, { pace: 0, open: spread ? 1 : 0 })
      else if (dt) {
        // Open cards are gathered first; nobody carries a deck like that.
        if (one.kept !== goal.kept && one.way === 0) {
          const resting = one.kept === 0 || one.kept === 1
          if (!resting || (state.lid.value > 0.62 && !state.wait && !blocked(k))) {
            if (resting) { state.wait = turn; say('lift', { mass: decks[key].length }) }
            const before = one.kept
            one.kept = clamp(one.kept + (goal.kept ? dt : -dt) / trip)
            if (before < 0.94 && one.kept >= 0.94) say('stow', { mass: decks[key].length })
            if (one.kept === 0) say('place', { mass: decks[key].length })
          }
        } else if (one.way !== goal.way) {
          const free = goal.way ? cleared && one.kept === 0 : one.open === 0
          const wish = free ? (goal.way ? 1 : -1) / journey(home, front) : 0
          one.pace += clamp(wish - one.pace, -dt * 16, dt * 16)
          one.way = clamp(one.way + one.pace * dt)
          if (one.way === goal.way) {
            // The bottom card stops on the cloth; the ones above go on a hair.
            const far = Math.hypot(front.x - home.x, front.y - home.y) || 1
            const kick = 1.15 * Math.sign(one.pace) / far
            one.slip[0].speed = kick * (front.x - home.x)
            one.slip[1].speed = kick * (front.y - home.y)
            one.pace = 0
            say('place', { mass: decks[key].length })
          }
        }
        const wide = spread && one.way === 1
        if (wide && !one.open) say('spread', { count: decks[key].length })
        if (!wide && one.open === 1) say('gather', { count: decks[key].length })
        one.open = clamp(one.open + (wide ? dt / 1.05 : -dt / 0.4))
        for (const axis of one.slip) flex(axis, 0, dt, 760, 21)
      }
      const lit = laidOut && phase === 'choose' && near === key ? 1 : 0
      one.lit = reduced ? lit : clamp(one.lit + clamp(lit - one.lit, -dt * 6, dt * 6))
      if (one.lit !== lit) moving = true
      if (one.way !== goal.way || one.kept !== goal.kept || one.open !== (spread ? 1 : 0) || one.slip.some(axis => axis.bend || axis.speed)) moving = true
      const count = decks[key].length
      const visualKey = chosen === 'fenestra' && key === chosenSlot ? 'fenestra' : key
      const visualBack = backs[visualKey]
      const common = { back: visualBack, opacity: 1, still: true }
      if (one.open > 0) {
        const cards = swept(arc, one.open)
        laid = count
        cards.forEach((pose, i) => items.push({ ...common, ...pose, id: 'open' + i, flip: 0, url: visualBack, z: 40 + i, order: -i, cover: one.open === 1 ? cards[i + 1] : undefined }))
        return
      }
      const print = cover(visualKey)
      const drawn = { ...common, id: key, count, print, detail: Math.min(280, home.size * 1.4) }
      if (one.kept > 0) {
        // Behind the closed lid there is nothing to draw.
        const hidden = one.kept === 1 && !state.lid.value
        const below = inChest.slice(0, slots[k]).reduce((sum, other, i) => i % 2 === slots[k] % 2 ? sum + decks[other].length : sum, 0)
        const seat = stowed(home, chest, slots[k], one.kept, count, below)
        return items.push({ ...drawn, ...seat, url: print, skew: [0, 0], ground: false, z: 200, ...(hidden && { opacity: 0, parked: true }) })
      }
      const seat = carried(home, front, one.way, one.pace)
      const level = Math.abs(Math.cos(Math.PI * seat.flip))
      const lift = reach(one.lit)
      items.push({
        ...drawn, ...seat, url: seat.flip > 0.5 ? print : visualBack,
        skew: askew(k).map((slant, i) => (slant + one.slip[i].bend) * level), h: seat.air + seat.size * (thickness * count / 2 + 0.09 * lift), glow: lift, z: 200 + Math.round(10 * one.way),
      })
    })
    if (state.lid.value > 0.12 !== aired) air(state.lid.value > 0.12)
    const onCloth = phase === 'choose' && all.every(one => !one.kept && !one.way)
    if (onCloth !== laidOut) setLaidOut(onCloth)
    // The cards of an open deck are kept for the next one: only their print
    // changes, so nothing has to be built while the hand is moving.
    for (let i = laid; i < most; i++) items.push({ id: 'open' + i, parked: true, opacity: 0 })
    if (status === 'off') flat.current?.(items.filter(item => !item.chest))
    return { items, moving }
  }, [places, deck, phase, gathered, reduced, status, near, laidOut, aired])

  function keys(event) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const all = [...board.current.querySelectorAll('[data-deck]')]
    all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus()
  }

  return <div className={status === 'off' ? 'board decks is-flat' : 'board decks'} ref={board} role="group" aria-label={chosen ? 'Mazo elegido' : 'Mazos'} onKeyDown={chosen ? undefined : keys}>
    {status === 'off' && <Flat count={deckOrder.length + most} drawing={flat}/>}
    {places && laidOut && phase === 'choose' && near && <Name key={near} {...{ board, touch, stay }} deck={near} learn={key => { setNear(null); learn(key) }}/>}
    {places && phase === 'choose' && deckOrder.map((key, i) => {
      const { label } = optionOf(key)
      const { x, y, size, a } = places.homes[i]
      const [wide, tall] = shapeOf(backs[key])
      const top = Math.max(0.7, size * thickness * decks[key].length)
      return <button key={key} type="button" className="piece deck-choice" data-deck={key} aria-label={label + ', ' + decks[key].length + ' cartas'}
        style={{ width: size * wide, height: size * ratio * tall, transform: `translate(${x}px,${y}px) translateZ(${top}px) translate(-50%,-50%) rotate(${a}rad)` }}
        onPointerDown={e => setTouch(e.pointerType === 'touch')}
        onPointerEnter={e => { if (e.pointerType !== 'touch') { stay(true); setTouch(false); setNear(key) } }} onPointerLeave={e => { if (e.pointerType !== 'touch') stay(false) }}
        onFocus={e => { if (e.target.matches(':focus-visible')) setNear(key) }} onBlur={e => { if (!e.relatedTarget?.closest('.deck-bubble')) setNear(null) }}
        onClick={e => {
          // A keyboard or a screen reader has already said the name.
          if (e.detail && touch && near !== key) return setNear(key)
          setNear(null)
          choose(key)
        }}/>
    })}
    {places && waiting && <button type="button" className="piece chest-door is-closed" aria-label="Abrir el cofre"
      style={{ width: places.chest.unit * (inner.wide + wall * 2), height: places.chest.unit * (inner.deep + rim), transform: `translate(${places.front.x}px,${places.front.y}px) translateZ(${places.front.unit * rim * 0.7}px) translate(-50%,-50%)` }} onClick={open}/>}
    {noteRoom && invited && (waiting || phase !== 'closed') && status !== 'loading' && <ChestNote board={board} room={noteRoom} gone={aired} done={() => invite(false)} play={play}/>}
    {places && phase === 'open' && !gathered && <button type="button" className="piece chest-door" aria-label="Cambiar de mazo" title="Cambiar de mazo"
      style={{ width: places.chest.unit * (inner.wide + wall * 2), height: places.chest.unit * (inner.deep + rim), transform: `translate(${places.chest.x}px,${places.chest.y}px) translateZ(${places.chest.unit * rim / 2}px) translate(-50%,-50%)` }} onClick={change}/>}
  </div>
}
