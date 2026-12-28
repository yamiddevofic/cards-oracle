import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Avatar from '../jess/Avatar'
import { reducedMotion } from '../scene/measure'
import { flex } from '../scene/physics'
import { cloud, useCloud } from '../cloud/account'
import { pickRole } from './role'
import { RoleChoice } from './RoleDialog'

const stay = 7

// The card falls on the table and is thrown back to it: gravity, the friction
// of the cloth and a spring where it touches.
function landing() {
  const frames = []
  const settle = { bend: 0, speed: 0 }
  const fall = 0.42, total = 0.95, step = 1 / 60
  for (let t = 0; t <= total + 0.001; t += step) {
    const f = Math.min(1, t / fall)
    const height = 1 - f * f
    if (t > fall && !settle.hit) { settle.hit = true; settle.speed = 1.9 }
    if (settle.hit) flex(settle, 0, step, 420, 17)
    frames.push({ transform: `translateY(${-62 * height}vh) rotate(${-9 * height + settle.bend * 26}deg) scale(${1 + 0.16 * height - settle.bend * 0.35})`, opacity: Math.min(1, t / 0.12), offset: Math.min(1, t / total) })
  }
  frames.at(-1).offset = 1
  frames.at(-1).transform = 'none'
  return [frames, { duration: total * 1000, easing: 'linear', fill: 'backwards' }]
}
// Pushed away with the hand: it accelerates and leaves by the back.
const leaving = [[{ transform: 'none', opacity: 1 }, { transform: 'translateY(2.4vh) scale(1.01)', opacity: 1, offset: 0.24 }, { transform: 'translateY(-70vh) rotate(5deg) scale(.86)', opacity: 0 }], { duration: 430, easing: 'cubic-bezier(.5,0,.85,.4)', fill: 'forwards' }]

// Jess receives whoever arrives. The first time she asks who is using the table,
// and a tarot reader can go straight to their account. Otherwise it closes by
// itself after a few seconds, and waits while somebody is reading it with the
// pointer over it.
export default function Welcome({ role, name, close, enter, say }) {
  const { user } = useCloud()
  const [offered, offer] = useState(false)
  const asking = !role, offering = offered && !user
  const ref = useRef(null)
  const card = useRef(null)
  const gone = useRef(false)
  const leave = useRef(null)
  const [paused, pause] = useState(false)
  useEffect(() => {
    leave.current = () => {
      if (gone.current) return
      gone.current = true
      if (reducedMotion()) return close()
      const flight = card.current.animate(...leaving)
      flight.onfinish = close
      flight.oncancel = close
    }
  })
  useEffect(() => {
    const node = ref.current
    node.showModal()
    const falls = reducedMotion() ? null : card.current.animate(...landing())
    return () => { falls?.cancel(); node.close() }
  }, [])
  return <dialog ref={ref} className="greeting" aria-labelledby="greeting-title" onCancel={e => { e.preventDefault(); leave.current() }}
    onClick={e => { if (e.target === ref.current) leave.current() }}>
    <div className="greeting-card" ref={card} onPointerEnter={e => { if (e.pointerType !== 'touch') pause(true) }} onPointerLeave={() => pause(false)}>
      <Avatar size={124}/>
      {asking ? <>
        <h2 id="greeting-title">Le doy la bienvenida</h2>
        <p>Soy Jess. ¿Cómo va a usar la mesa?</p>
        <RoleChoice choose={value => { offer(value === 'tarotista' && !!cloud); pickRole(value) }}/>
        <p className="meta">Lo recordaré. Puede cambiarlo en el menú.</p>
      </> : offering ? <>
        <h2 id="greeting-title">Su mesa de tarotista</h2>
        <p>Entre a su cuenta para guardar sus consultas y encontrar a sus clientes y sus lecturas en cualquier dispositivo.</p>
        <button type="button" className="primary" onClick={() => { enter(); leave.current() }}>Entrar a mi cuenta</button>
        <button type="button" className="text-button" onClick={() => leave.current()}>Más tarde</button>
      </> : <>
      <h2 id="greeting-title">{name ? 'Qué bueno verle, ' + name : 'Le doy la bienvenida'}</h2>
      <p>{name ? 'Su mesa está lista. Abra el cofre y elija el mazo que hoy le llame la atención.' : (role === 'tarotista' ? 'Soy Jess, su ayudante en la mesa.' : 'Soy Jess, su tarotista.') + ' Los mazos están guardados en el cofre. Ábralo y elija el que más le llame la atención.'}</p>
      <button type="button" className="primary" onClick={() => { say?.(); leave.current() }}>Ir a la mesa<ArrowRight size={18}/>
        <i aria-hidden="true" data-paused={paused || undefined} style={{ animationDuration: stay + 's' }} onAnimationEnd={() => leave.current()}/></button>
      </>}
    </div>
  </dialog>
}
