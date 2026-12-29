import { useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { DECK_OPTIONS } from '../constants/decks'
import { Dialog } from '../shell/Dialog'
import Diagram from '../shell/Diagram'
import BirthDate from '../atlas/BirthDate'
import { preview } from './artwork'
import { byReference } from './catalogue'
import { decks, oracleFigures } from './decks'
import { byHand } from './history'
import { localReading, payload } from './interpret'
import { DeckSelect } from './Library'
import { cleanRecipient, foldedName, recipientLimit } from './people'
import { freeSpread, spreads } from './spreads'
import { todayDate } from './profile'

const storyLimit = 6000
const pad = number => String(number).padStart(2, '0')
const clock = date => pad(date.getHours()) + ':' + pad(date.getMinutes())

// Card by card, in the order of the spread. A name, a number or part of a name
// that belongs to only one card is enough.
function CardField({ label, meaning, cards, taken, value, change, id }) {
  const card = byReference(cards, value.text)
  const repeated = card && taken.includes(card.number)
  return <li>
    <span className="real-print">{card && !repeated ? <img src={preview(card.image)} alt="" className={value.inverted ? 'inverse' : ''}/> : <i/>}</span>
    <div>
      <label><strong>{label}</strong>{meaning && <small>{meaning}</small>}
        <input type="text" list={id} autoComplete="off" value={value.text} placeholder="Nombre o número" onChange={e => change({ ...value, text: e.target.value })}
          aria-invalid={!!value.text && (!card || repeated) || undefined}/></label>
      {repeated ? <p className="field-error">Esa carta ya está en otra posición.</p> :
        card?.reversed && <label className="toggle"><input type="checkbox" checked={value.inverted} onChange={e => change({ ...value, inverted: e.target.checked })}/>Salió invertida</label>}
    </div>
  </li>
}

const blank = { text: '', inverted: false }

// A reading done with a real deck, written down to keep it with the others.
export default function ManualReading({ deck: current, people, names, reverse, save, close }) {
  const [now] = useState(() => new Date())
  const [day, setDay] = useState(todayDate(now))
  const [hour, setHour] = useState(clock(now))
  const [person, call] = useState(names[0] || '')
  const [birth, setBirth] = useState('')
  const [question, ask] = useState('')
  const [deck, setDeck] = useState(current)
  const [figure, setFigure] = useState(oracleFigures[0])
  const [layout, lay] = useState(() => (current === 'oraculo' ? spreads.find(item => item.oracleMethod) : spreads.find(item => !item.deck)).name)
  const [amount, count] = useState(1)
  const [rows, fill] = useState({})
  const [story, tell] = useState('')
  const [error, warn] = useState('')
  const all = decks[deck]
  const spread = useMemo(() => spreads.find(item => item.name === layout) || freeSpread(amount), [layout, amount])
  const row = i => rows[i] || blank
  const found = spread.positions.map((_, i) => byReference(all, row(i).text))
  const known = people.find(item => foldedName(item.name) === foldedName(person))
  const when = new Date(day + 'T' + (hour || '12:00'))

  async function submit(event) {
    event.preventDefault()
    const name = cleanRecipient(person)
    if (!name) return warn('Escriba el nombre de la persona.')
    if (!question.trim()) return warn('Escriba la pregunta que se hizo.')
    if (Number.isNaN(when.getTime()) || when > Date.now() + 60000) return warn('Revise la fecha y la hora: no pueden ser futuras.')
    const missing = found.findIndex(card => !card)
    if (missing >= 0) return warn('Falta la carta de «' + (spread.positions.length === 1 ? 'Su carta' : spread.positions[missing]) + '».')
    if (new Set(found.map(card => card.number)).size !== found.length) return warn('Hay una carta repetida.')
    const picked = found.map((card, i) => ({ ...card, inverted: !!card.reversed && row(i).inverted }))
    const label = DECK_OPTIONS.find(item => item.value === deck).label
    const text = story.trim()
    try {
      await save({
        created: when.getTime(), deck, question: question.trim(), spread, picked, figure: deck === 'oraculo' ? figure : null, person: name, turns: [],
        // Without a description the cards still say what they mean.
        result: text ? { text, by: byHand } : { text: localReading(question.trim(), spread, picked, payload(question.trim(), label, spread, picked, {}, [], reverse, figure)), by: 'Lectura sin IA' },
      }, birth)
    } catch { warn('No se pudo guardar. Revise si el navegador tiene espacio.') }
  }

  return <Dialog title="Registrar una lectura" status="Una tirada que hizo con cartas de verdad" kind="wide" name="real-reading" close={close} footer={<>
    {error && <p role="alert">{error}</p>}
    <button className="primary" form="real-form">Guardar en el historial</button>
  </>}>
    <form id="real-form" onSubmit={submit} onChange={() => warn('')} noValidate>
      <section>
        <h3>La consulta</h3>
        <div className="real-grid">
          <label className="labelled"><span>Fecha</span><input type="date" max={todayDate(now)} value={day} onChange={e => setDay(e.target.value)}/></label>
          <label className="labelled"><span>Hora</span><input type="time" value={hour} onChange={e => setHour(e.target.value)}/></label>
          <label className="labelled wide"><span>Persona</span><input type="text" list="real-people" maxLength={recipientLimit} autoComplete="off" value={person} placeholder="Nombre de quien consultó" onChange={e => call(e.target.value)}/>
            <datalist id="real-people">{names.map(name => <option key={name} value={name}/>)}</datalist></label>
        </div>
        {cleanRecipient(person) && (known?.profile.nacimiento ? <p className="meta">Su perfil ya tiene la fecha de nacimiento.</p>
          : <details className="real-birth"><summary>Agregar su fecha de nacimiento</summary><BirthDate value="" change={setBirth}/></details>)}
        <label className="labelled"><span>Pregunta</span><textarea rows={2} maxLength={400} value={question} placeholder="Lo que se preguntó" onChange={e => ask(e.target.value)}/></label>
      </section>
      <section>
        <h3>La tirada</h3>
        <div className="real-layout">
          <DeckSelect deck={deck} change={value => {
            setDeck(value)
            fill({})
            lay((value === 'oraculo' ? spreads.find(item => item.oracleMethod) : spreads.find(item => !item.deck)).name)
          }}/>
          <select className="field" aria-label="Tipo de tirada" value={layout} onChange={e => { lay(e.target.value); fill({}) }}>
            {spreads.filter(item => !item.deck || item.deck === deck).map(item => <option key={item.name} value={item.name}>{item.name} · {item.positions.length} cartas</option>)}
            <option value="libre">Una carta o tirada libre</option>
          </select>
          {layout === 'libre' && <div className="amount">
            <button type="button" className="icon" aria-label="Quitar una carta" disabled={amount < 2} onClick={() => count(amount - 1)}><Minus size={17}/></button>
            <b>{amount} {amount === 1 ? 'carta' : 'cartas'}</b>
            <button type="button" className="icon" aria-label="Agregar una carta" disabled={amount >= Math.min(30, all.length)} onClick={() => count(amount + 1)}><Plus size={17}/></button>
          </div>}
        </div>
        {deck === 'oraculo' && <div className="chips" role="group" aria-label="Figura que representa a la persona">{oracleFigures.map(item =>
          <button key={item.number} type="button" className="chip" aria-pressed={figure.number === item.number} onClick={() => setFigure(item)}>{item.name}</button>)}</div>}
        <Diagram points={spread.points} labels width={280} height={150}/>
        <datalist id="real-cards">{all.map(card => <option key={card.number} value={card.title}/>)}</datalist>
        <ol className="real-cards">{spread.positions.map((name, i) => <CardField key={deck + layout + i} id="real-cards" cards={all} label={spread.positions.length === 1 ? 'La carta' : (i + 1) + '. ' + name}
          meaning={layout === 'libre' ? '' : spread.meanings[i]} taken={found.filter((card, k) => card && k < i).map(card => card.number)} value={row(i)} change={value => fill(old => ({ ...old, [i]: value }))}/>)}</ol>
      </section>
      <section>
        <h3>Lo que se respondió <small>Opcional</small></h3>
        <textarea rows={6} maxLength={storyLimit} aria-label="Descripción de la respuesta" value={story} placeholder="Cuente con sus palabras qué dijo la lectura" onChange={e => tell(e.target.value)}/>
        <p className="meta">Si lo deja vacío, se arma una lectura con el significado de las cartas.</p>
      </section>
    </form>
  </Dialog>
}
