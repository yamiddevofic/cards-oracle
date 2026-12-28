import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Avatar from './Avatar'
import { reducedMotion } from '../scene/measure'
import { cleanQuote } from '../reading/fragment'
import { assistant, JessContext, moods, useJess } from './useJess'

const patience = 45000

// Jess only falls asleep when nobody does anything at the table of the start.
// She thinks while the AI works and lights her bulb when there is an answer,
// until she is touched.
//
// There is only one Jess. Every panel keeps a seat for her and she takes the
// one on top, so that whoever is answering is the same one from the table.
export function JessProvider({ children }) {
  const [tasks, count] = useState(0)
  const [company, gather] = useState(0)
  const [state, set] = useState({ mood: 'awake', since: 0 })
  const [shown, show] = useState(false)
  const [seats, arrange] = useState([])
  // What has been said stays for the whole visit, also with the panel closed.
  const [talk, say] = useState([])
  // A fragment that somebody selected somewhere on the site to ask her.
  const [quote, cite] = useState(null)
  // While there are cards on the table she takes the reader to the talk about
  // them: { open, replies }.
  const [desk, setDesk] = useState(null)
  const last = useRef(null)
  const settle = useCallback(mood => set(old => ({ mood, since: old.since + 1 })), [])
  const take = useCallback(id => {
    arrange(old => [...old, id])
    return () => arrange(old => old.filter(seat => seat !== id))
  }, [])
  const think = useCallback(() => {
    count(n => n + 1)
    settle('awake')
    let done = false
    return () => {
      if (done) return
      done = true
      count(n => n - 1)
      // An answer may already have lit the bulb.
      set(old => ({ ...old, since: old.since + 1 }))
    }
  }, [settle])
  const watch = useCallback(() => {
    gather(n => n + 1)
    set(old => old.mood === 'asleep' ? { mood: 'awake', since: old.since + 1 } : old)
    return () => gather(n => n - 1)
  }, [])
  const thinking = tasks > 0
  const busy = thinking || shown || company > 0
  useEffect(() => {
    if (busy || state.mood === 'asleep') return
    let rest = 0
    const wait = () => {
      clearTimeout(rest)
      rest = setTimeout(() => settle('asleep'), patience)
    }
    wait()
    const signs = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchmove']
    signs.forEach(sign => window.addEventListener(sign, wait, { passive: true }))
    return () => {
      clearTimeout(rest)
      signs.forEach(sign => window.removeEventListener(sign, wait))
    }
  }, [busy, state, settle])
  const value = useMemo(() => ({
    mood: thinking ? 'thinking' : state.mood, shown, think, watch, take, last, seat: seats.at(-1), talk, say, quote, cite, desk, setDesk,
    shine: () => settle('bright'),
    touch: () => settle('awake'),
    open(fragment) {
      settle('awake')
      show(true)
      cite(fragment?.text ? { text: cleanQuote(fragment.text), title: fragment.title } : null)
    },
    close() { settle('awake'); show(false); cite(null) },
  }), [thinking, state.mood, shown, think, watch, take, seats, talk, quote, desk, settle])
  return <JessContext.Provider value={value}>{children}</JessContext.Provider>
}

// She travels in the top layer, above the panel that is opening, because a
// dialog would cut anything that comes from outside its box.
function travel(node, from) {
  const host = node.closest('dialog') || document.body
  const box = node.getBoundingClientRect()
  if (!from || !box.width || reducedMotion() || !HTMLElement.prototype.showPopover) return
  // A panel that is sliding in is not yet where it will be.
  const [slideX = 0, slideY = 0] = (host.matches('dialog') ? getComputedStyle(host).translate : '').split(' ').map(n => parseFloat(n) || 0)
  const left = box.left - slideX, top = box.top - slideY
  const x = from.left + from.width / 2 - left - box.width / 2, y = from.top + from.height / 2 - top - box.height / 2
  // From one panel to the next she simply stays where she was.
  if (Math.hypot(x, y) < 90) return
  const double = document.createElement('div')
  double.className = 'jess-travel'
  double.popover = 'manual'
  double.style.cssText = `left:${left}px;top:${top}px;width:${box.width}px;height:${box.height}px`
  double.append(node.querySelector('svg').cloneNode(true))
  host.append(double)
  double.showPopover()
  node.style.opacity = 0
  const scale = from.width / box.width
  const flight = double.animate([
    { transform: `translate(${x}px,${y}px) scale(${scale})` },
    { transform: `translate(${x * 0.42}px,${y * 0.42 - 26}px) scale(${(scale + 1) / 2}) rotate(${Math.sign(x) * -5}deg)`, offset: 0.5 },
    { transform: 'none' },
  ], { duration: 560, easing: 'cubic-bezier(.4,.1,.2,1)' })
  const land = () => { double.remove(); node.style.opacity = '' }
  flight.onfinish = land
  return () => { flight.cancel(); land() }
}

function JessButton({ size }) {
  const { mood, open, close, shown, touch, last, desk } = useJess()
  const reading = !shown && desk
  const action = shown ? 'Cerrar ayuda' : !reading ? 'Abrir ayuda' : reading.leave ? 'Cerrar el chat' : 'Abrir el chat de esta lectura'
  const root = useRef(null)
  useLayoutEffect(() => {
    const node = root.current
    let stop = travel(node, last.current)
    // The dialog may not have been shown yet when its content is measured.
    const retry = node.getBoundingClientRect().width ? 0 : requestAnimationFrame(() => { stop = travel(node, last.current) })
    return () => {
      cancelAnimationFrame(retry)
      const box = node.getBoundingClientRect()
      if (box.width) last.current = box
      stop?.()
    }
  }, [last])
  return <button ref={root} type="button" className="jess-button" data-mood={mood}
    aria-label={assistant + ' · ' + moods[mood] + '. ' + action + (reading?.replies ? ', ' + reading.replies + (reading.replies === 1 ? ' respuesta' : ' respuestas') : '')} title={shown ? undefined : reading ? action : 'Preguntar a ' + assistant}
    onPointerEnter={e => { if (e.pointerType !== 'touch' && mood === 'asleep') touch() }} onClick={() => shown ? close() : reading ? reading.open() : open()}>
    <Avatar mood={mood} size={size}/>
    {reading && !!reading.replies && <span className="replies" aria-hidden="true">{reading.replies}</span>}
  </button>
}

export function JessSeat({ size = 54 }) {
  const jess = useJess()
  const id = useId()
  const take = jess?.take
  useLayoutEffect(() => take?.(id), [take, id])
  if (!jess) return null
  return <span className="jess-seat" style={{ width: size, height: size }}>{jess.seat === id && <JessButton size={size}/>}</span>
}

// Her place at the edge of the table.
export function JessCorner() {
  const corner = useRef(null)
  // Her eyes follow the pointer, so she seems to be paying attention.
  useEffect(() => {
    const node = corner.current
    let frame = 0
    const look = event => {
      if (event.pointerType === 'touch' || frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const eyes = document.querySelector('.jess-seat .jess-button') || node
        const { left, top, width, height } = eyes.getBoundingClientRect()
        const x = event.clientX - left - width / 2, y = event.clientY - top - height / 2
        const far = Math.max(90, Math.hypot(x, y))
        eyes.style.setProperty('--look-x', (x / far).toFixed(2))
        eyes.style.setProperty('--look-y', (y / far).toFixed(2))
      })
    }
    window.addEventListener('pointermove', look, { passive: true })
    return () => {
      window.removeEventListener('pointermove', look)
      cancelAnimationFrame(frame)
    }
  }, [])
  const { desk, shown } = useJess()
  return <div className="jess-corner" ref={corner}>
    {desk && !shown && !!desk.replies && <button type="button" className="chip to-talk" onClick={desk.open}>Volver al chat</button>}
    <JessSeat size={88}/>
  </div>
}
