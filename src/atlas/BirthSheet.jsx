import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { birthDetails } from '../reading/profile'
import { decks } from '../reading/decks'
import { preview } from '../reading/artwork'
import { NumberInPlace } from './Numbers'
import { Five } from './Five'
import Glyph from './Glyph'
import './birth.css'

export function Change({ change }) {
  if (!change) return null
  const [hour, minute] = change.at.split(':').map(Number)
  const said = new Date(2000, 0, 1, hour, minute).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
  return <p className="note">Ese día el Sol cambió de signo hacia las {said}, hora de Colombia. Si nació antes, es {change.before.name}; si nació después, {change.after.name}.</p>
}

// Everything that comes out of a birth date, each thing in its own section.
export default function BirthSheet({ date, openLore }) {
  const [active, choose] = useState('camino')
  const birth = birthDetails(date)
  if (!birth) return null
  const { solar, cambio, numeros, arcanos, edad } = birth
  return <div className="birth-sheet">
    <section>
      <div className="birth-top">
        <div className="birth-box"><span><small>Edad</small><strong>{edad} {edad === 1 ? 'año' : 'años'}</strong></span></div>
        <button type="button" className="birth-box" onClick={() => openLore('astrologia', solar.id)}>
          <Glyph sign={solar} size={46}/><span><small>Signo solar</small><strong>{solar.name}</strong></span><ChevronRight size={18}/>
        </button>
      </div>
      {cambio && <div style={{ marginTop: 12 }}><Change change={cambio}/></div>}
    </section>
    <section>
      <h3>Numerología tántrica</h3>
      <Five chart={numeros} active={active} choose={choose}/>
      <NumberInPlace place={numeros.find(({ id }) => id === active)} openLore={openLore}/>
    </section>
    <section>
      <h3>Carta natal del tarot</h3>
      <div className="birth-cards">{arcanos.map(({ numero, carta, papel, sentido }) => <div className="birth-card" key={numero}>
        <img src={preview(decks['rider-waite'][numero - 1].image)} alt=""/>
        <div><small>{papel[0].toUpperCase() + papel.slice(1)}</small><strong>{numero} · {carta}</strong><p>{sentido}</p></div>
      </div>)}</div>
      <p className="meta">Se suman el día, el mes y el año. Es una carta suya, no una de la tirada.</p>
    </section>
  </div>
}
