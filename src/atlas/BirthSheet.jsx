import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { birthDetails } from '../reading/profile'
import { decks } from '../reading/decks'
import { preview } from '../reading/artwork'
import { NumberInPlace } from './Numbers'
import { Five } from './Five'
import Glyph from './Glyph'
import { planetNamed } from '../lore/planets'
import { astrologyHouseSources, houses } from '../lore/houses'
import { Sources } from './shared'
import './birth.css'

export function Change({ change }) {
  if (!change) return null
  const [hour, minute] = change.at.split(':').map(Number)
  const said = new Date(2000, 0, 1, hour, minute).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
  return <p className="note">Ese día el Sol cambió de signo hacia las {said}, hora de Colombia. Si nació antes, es {change.before.name}; si nació después, {change.after.name}.</p>
}

// Everything that comes out of a birth date, each thing in its own section.
export default function BirthSheet({ date, openLore, profile = {}, onProfileChange = () => {} }) {
  const [active, choose] = useState('camino')
  const [houseAnswer, answerHouse] = useState(profile.casaSol || profile.casaRegente || profile.signoNatal ? 'yes' : '')
  const birth = birthDetails(date)
  if (!birth) return null
  const { solar, cambio, numeros, arcanos, edad } = birth
  const possibleSigns = cambio ? [cambio.before, cambio.after] : [solar]
  const confirmedSign = possibleSigns.find(sign => sign.name === profile.signoNatal)
  const sunSigns = confirmedSign ? [confirmedSign] : possibleSigns
  const rulers = [...new Set(sunSigns.map(sign => sign.ruler))].map(planetNamed).filter(Boolean)
  const modernRulers = [...new Set(sunSigns.map(sign => sign.modern).filter(Boolean))].map(planetNamed).filter(Boolean)
  const rulerText = rulers.map(planet => `${planet.name} activa ${planet.about.toLowerCase()}`).join(' y ')
  function selectHouse(key, value) {
    onProfileChange({ ...profile, [key]: value ? Number(value) : undefined })
  }
  function answer(value) {
    answerHouse(value)
    if (value === 'no') onProfileChange({ ...profile, casaSol: undefined, casaRegente: undefined, signoNatal: undefined })
  }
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
    <section className="birth-astrology">
      <h3>Lectura astrológica inicial</h3>
      <p className="birth-astrology-intro">Una forma sencilla de leerlo es seguir tres preguntas: <b>¿cómo?, ¿qué? y ¿dónde?</b></p>
      <ol className="birth-astrology-steps">
        <li><span className="birth-step-number">1</span><div><small>¿CÓMO? · EL SIGNO</small><p>{cambio && !confirmedSign ? <>Su Sol puede estar en <strong>{sunSigns.map(sign => sign.name).join(' o ')}</strong>; hace falta la hora para confirmar cuál. </> : <>Su Sol está en <strong>{sunSigns[0].name}</strong>. </>}El signo describe el estilo con que expresa su identidad: {sunSigns.map(sign => sign.essence).join(' / ')}</p></div></li>
        <li><span className="birth-step-number">2</span><div><small>¿QUÉ? · EL PLANETA REGENTE</small><p>{rulerText}.</p></div></li>
        <li><span className="birth-step-number">3</span><div><small>¿DÓNDE? · LA CASA NATAL</small><p>La casa muestra el área de vida donde se expresa esa energía. Para saberla hace falta una carta natal calculada con hora y lugar de nacimiento; la fecha sola no basta.</p></div></li>
      </ol>
      {!!modernRulers.length && <p className="birth-modern-ruler">En la tradición moderna también se suele usar {modernRulers.map(planet => planet.name).join(' y ')} como regente de {sunSigns.filter(sign => sign.modern).map(sign => sign.name).join(' y ')}. Aquí se toma {rulers.map(planet => planet.name).join(' y ')} como referencia tradicional principal.</p>}
      <div className="birth-house-question" role="group" aria-labelledby="birth-house-title">
        <p id="birth-house-title"><strong>¿Sabe en qué casa natal está su Sol y en cuál está {rulers.length === 1 ? rulers[0].name : 'su planeta regente'}{modernRulers.length ? ' (regencia tradicional)' : ''}?</strong></p>
        <div className="birth-house-answers">
          <button type="button" aria-pressed={houseAnswer === 'yes'} onClick={() => answer('yes')}>Sí, las conozco</button>
          <button type="button" aria-pressed={houseAnswer === 'no'} onClick={() => answer('no')}>No todavía</button>
        </div>
        {houseAnswer === 'yes' && <div className="birth-house-selects">
          {cambio && <label><span>Signo confirmado en su carta natal</span><select aria-label="Signo solar confirmado en la carta natal" value={profile.signoNatal || ''} onChange={event => onProfileChange({ ...profile, signoNatal: event.target.value || undefined })}>
            <option value="">Elija si lo sabe</option>{possibleSigns.map(sign => <option key={sign.id} value={sign.name}>{sign.name}</option>)}
          </select></label>}
          <label><span>Casa de su Sol</span><select aria-label="Casa natal del Sol" value={profile.casaSol || ''} onChange={event => selectHouse('casaSol', event.target.value)}>
            <option value="">Elija si la sabe</option>{houses.map(({ number, name }) => <option key={number} value={number}>Casa {number} · {name}</option>)}
          </select></label>
          <label><span>Casa de {rulers.length === 1 ? rulers[0].name : 'su planeta regente'}</span><select aria-label="Casa natal del planeta regente" value={profile.casaRegente || ''} onChange={event => selectHouse('casaRegente', event.target.value)}>
            <option value="">Elija si la sabe</option>{houses.map(({ number, name }) => <option key={number} value={number}>Casa {number} · {name}</option>)}
          </select></label>
          <p className="meta">Así Jess puede explicar en qué área actúa su propósito y dónde se pone en juego la energía de su regente. Puede dejar cualquiera sin elegir.</p>
        </div>}
        {houseAnswer === 'no' && <p className="meta">No pasa nada; puede continuar sin este dato. ¿Listo para seguir?</p>}
      </div>
      <Sources list={astrologyHouseSources}/>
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
