import { useState } from 'react'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Dialog, Tabs } from '../shell/Dialog'
import { numberNote, numbers, numberSources, places, tantricChart } from '../lore/numbers'
import { findConsultant } from '../reading/consultants'
import { cleanRecipient, recipientLimit } from '../reading/people'
import BirthDate from './BirthDate'
import { Five } from './Five'
import { AskJess, Sources, Traits } from './shared'
import { useTrail } from './useTrail'
import './atlas.css'

// One number in one place: what the place is about, what the number says there
// and how the sum was made.
export function NumberInPlace({ place, openLore }) {
  const { name, value, from, about, id, steps } = place
  const number = numbers[value]
  return <div className="in-place" key={id}>
    <p className="in-place-title"><strong>{name} {value || '—'}</strong><span>{from}</span></p>
    <p className="meta">{about}</p>
    {number ? <>
      <p className="in-place-text">{number.at[id]}</p>
      <p><strong>{number.body}.</strong> {number.idea}</p>
      <p className="sum">{steps.join(' → ')}</p>
      {openLore && <button type="button" className="text-button" onClick={() => openLore('numerologia', value)}>Todo sobre el {value}<ChevronRight size={16}/></button>}
    </> : <p>Las dos últimas cifras del año son 00. Las fuentes que seguimos no describen un don para el cero, así que queda en blanco.</p>}
  </div>
}

function Mine({ people, active, saveBirth, open }) {
  const [name, call] = useState(active || '')
  const known = findConsultant(people, name)
  const [date, write] = useState(known?.profile.nacimiento || '')
  const [origin, take] = useState(date)
  const [place, choose] = useState('camino')
  const [state, tell] = useState('')
  const chart = date && tantricChart(date)
  const clean = cleanRecipient(name)
  const saved = !!known && known.profile.nacimiento === date
  function pick(value) {
    call(value)
    tell('')
    const birth = findConsultant(people, value)?.profile.nacimiento
    if (birth) { take(birth); write(birth) }
  }
  async function save(event) {
    event.preventDefault()
    try { await saveBirth(clean, date); tell('Guardado en el perfil de ' + clean + '. Se tendrá en cuenta en sus lecturas.') }
    catch { tell('No se pudo guardar en este navegador.') }
  }
  return <div className="numerology">
    <div className="numerology-date">
      {people.length > 0 && <div className="chips" role="group" aria-label="Personas guardadas">{people.map(one =>
        <button key={one.id} type="button" className="chip" aria-pressed={known?.id === one.id} onClick={() => pick(one.name)}>{one.name}</button>)}</div>}
      <BirthDate key={origin} value={origin} change={value => { write(value); tell('') }}/>
      {!chart && <p className="lead">Con la fecha de nacimiento se obtienen cinco números. No hacen falta cartas.</p>}
    </div>
    {chart && <>
      <Five chart={chart} active={place} choose={choose}/>
      <NumberInPlace place={chart.find(({ id }) => id === place)} openLore={(_, value) => open(value)}/>
      <AskJess title="Mis números" text={chart.filter(one => one.value).map(one => one.name + ' ' + one.value + ': ' + numbers[one.value].at[one.id]).join(' ')}/>
      {!saved && <form className="save-birth" onSubmit={save}>
        <label><span>Guardar en el perfil de</span><input type="text" maxLength={recipientLimit} autoComplete="off" value={name} placeholder="Nombre de la persona" onChange={e => { call(e.target.value); tell('') }}/></label>
        <button className="secondary" disabled={!clean}>Guardar</button>
      </form>}
      {(state || saved) && <p className="meta" role="status">{state || 'Esta fecha está en el perfil de ' + known.name + '.'}</p>}
      <p className="meta">{numberNote}</p>
    </>}
  </div>
}

function All({ open }) {
  return <>
    <p className="lead">Del 1 al 10, los diez cuerpos del yoga; el 11 los reúne. Toque un número para ver qué significa en cada posición.</p>
    <div className="number-grid">{Object.entries(numbers).map(([value, { body, idea }]) => <button key={value} type="button" onClick={() => open(Number(value))}>
      <b>{value}</b><span><strong>{body}</strong><small>{idea}</small></span>
    </button>)}</div>
    <h3>Las cinco posiciones</h3>
    <Traits rows={places.map(({ name, from, about }) => [name, from + '. ' + about])}/>
    <p className="note">{numberNote}</p>
  </>
}

function One({ value, turn }) {
  const { body, idea, balanced, lacking, practice, at } = numbers[value]
  return <div className="lore-page">
    <header className="number-hero"><b>{value}</b><div><h3>{body}</h3><p>{idea}</p></div></header>
    <div className="lore-columns even">
      <div>
        <h3>En equilibrio y en desequilibrio</h3>
        <Traits rows={[['Cuando está fuerte', balanced], ['Cuando está débil', lacking]]}/>
        <p className="note"><strong>Para practicar. </strong>{practice}</p>
        <AskJess title={'El ' + value + ' en numerología'} text={value + ', ' + body + '. ' + idea}/>
      </div>
      <div>
        <h3>En cada posición</h3>
        <Traits rows={places.map(({ id, name }) => [name, at[id]])}/>
      </div>
    </div>
    <div className="pager">
      <button type="button" className="text-button" disabled={value === 1} onClick={() => turn(value - 1)}><ArrowLeft size={16}/>El {value - 1}</button>
      <button type="button" className="text-button" disabled={value === 11} onClick={() => turn(value + 1)}>El {value + 1}<ChevronRight size={16}/></button>
    </div>
  </div>
}

export default function Numerology({ start = 0, close, leave, people = [], active, saveBirth }) {
  const { current, open, turn, back } = useTrail(start, leave)
  const [tab, go] = useState('mine')
  return <Dialog title={current ? 'El ' + current : 'Numerología tántrica'} status={current ? 'Número' : 'Los números de su fecha de nacimiento'} kind="wide" name="atlas" close={close} view={current + tab}
    back={back}>
    <div hidden={!!current}>
      <Tabs label="Numerología" value={tab} change={go} options={[['mine', 'Mis números'], ['all', 'Los números']]}/>
      <div hidden={tab !== 'mine'}><Mine {...{ people, active, saveBirth, open }}/></div>
      {tab === 'all' && <All open={open}/>}
    </div>
    {!!current && <One key={current} value={current} turn={turn}/>}
    <Sources list={numberSources}/>
  </Dialog>
}
