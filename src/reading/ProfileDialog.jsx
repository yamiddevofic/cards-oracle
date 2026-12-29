import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Lock, UserRoundPlus } from 'lucide-react'
import { Dialog } from '../shell/Dialog'
import { Choices, StepDialog } from '../shell/Steps'
import { reducedMotion } from '../scene/measure'
import BirthDate from '../atlas/BirthDate'
import BirthSheet from '../atlas/BirthSheet'
import { cleanRecipient, foldedName, recipientLimit } from './people'
import { answerOf, birthDetails, cleanProfile, emptyProfile, label, questions, tradeLimit, validBirthDate } from './profile'

const unsaved = 'No se pudieron guardar las respuestas. El navegador no tiene espacio o no permite guardar en este sitio. Puede usarlas durante esta visita.'

// What the date says, on its own sheet: the question and its result are not
// mixed on the same screen.
function Results({ name, date, profile, onProfileChange, close, back, next, openLore }) {
  return <Dialog title={'La fecha de ' + name} status="Signo, números y carta natal" name="birth-results" close={close} footer={<>
    <button type="button" className="text-button" onClick={back}>Corregir la fecha</button>
    <button type="button" className="primary" onClick={next}>Continuar</button>
  </>}><BirthSheet date={date} openLore={openLore} profile={profile} onProfileChange={onProfileChange}/></Dialog>
}

// The answers to one question. `advance` goes on after a single tap, with an
// instant to see what was chosen; what is written ends with Enter or the button.
function Answers({ question, draft, edit, advance }) {
  const { id, title, options, hint, type } = question
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  function choose(value) {
    const next = { ...draft, [id]: draft[id] === value ? undefined : value }
    edit(next)
    clearTimeout(timer.current)
    if (next[id]) timer.current = setTimeout(() => advance(next), reducedMotion() ? 0 : 260)
  }
  if (options) return <Choices label={title} value={draft[id]} choose={choose} options={options.map(([key, text]) => [key, label(text, draft.trato)])}/>
  if (type === 'date') return <div className="step-field">
    <BirthDate label={title} value={draft[id]} change={value => edit({ ...draft, [id]: value || undefined })} done={() => advance(draft)}/>
  </div>
  return <div className="step-field">
    <input aria-label={title} maxLength={tradeLimit} value={draft[id] || ''} autoComplete="off" placeholder={hint} onChange={e => edit({ ...draft, [id]: e.target.value })}
      onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); advance(draft) } }}/>
  </div>
}

const answered = ({ id }, draft) => !!draft[id]?.trim()

function Privacy({ config }) {
  return <p className="privacy-note"><Lock size={15}/><span>Se guarda con cifrado en este navegador. {config.provider === 'basic' ? 'Si activa una IA, recibirá' : 'La IA recibe'} la edad, el signo, los números, la carta natal y las casas que indique, nunca la fecha exacta.</span></p>
}

// Before the first reading of somebody: one question after another, all of
// them optional. Whoever only lacks the date is asked only for it.
function Interview({ person: { name, profile }, role, config, save, skip, close, openLore }) {
  const [draft, edit] = useState(profile)
  const [step, go] = useState(0)
  const [results, reveal] = useState(false)
  const [error, warn] = useState('')
  const available = emptyProfile(profile) ? questions : questions.filter(({ id }) => id === 'nacimiento')
  const asked = value => available.filter(({ when }) => !when || when(value))
  const shown = asked(draft)
  const question = shown[step]
  const back = step ? { go: () => go(step - 1) } : { go: skip, label: 'Ahora no' }
  const forward = value => { if (step + 1 < asked(value).length || !emptyProfile(cleanProfile(value))) go(step + 1); else skip() }
  const advance = value => { if (question.id === 'nacimiento' && validBirthDate(value.nacimiento)) reveal(true); else forward(value) }
  if (results) return <Results {...{ name, close, openLore }} profile={draft} onProfileChange={edit} date={draft.nacimiento} back={() => reveal(false)} next={() => { reveal(false); forward(draft) }}/>
  async function finish(answer) {
    try { await save(draft, answer === 'yes') } catch { warn(unsaved) }
  }
  return <StepDialog {...{ step, close, back }} total={shown.length} title={question?.title || '¿Recuerdo las respuestas de ' + name + '?'}
    why={question ? 'Sobre ' + name + '. ' + question.why : 'Así no vuelvo a preguntarlas. Puede cambiarlas o borrarlas en Menú › ' + (role === 'tarotista' ? 'Personas.' : 'Mi perfil.')}
    next={question && <button type="button" className={answered(question, draft) ? 'primary' : 'secondary'} onClick={() => advance(draft)}>
      {answered(question, draft) ? 'Continuar' : 'Saltar'}
    </button>}>
    {question ? <Answers {...{ question, draft, edit, advance }}/> : <>
      <Choices label="Recordar sus respuestas" options={[['yes', 'Sí, recuérdelas'], ['no', 'No, solo por hoy']]} choose={finish}/>
      <Privacy config={config}/>
      {error && <p role="alert">{error}</p>}
    </>}
  </StepDialog>
}

// Later, from the menu: a summary where each answer can be corrected.
function Summary({ person: { name, profile, today }, config, save, close, openLore }) {
  const [draft, edit] = useState(profile)
  const [open, show] = useState(null)
  const [results, reveal] = useState(false)
  const [remember, keep] = useState(!today)
  const [error, warn] = useState('')
  async function submit() {
    try { await save(draft, remember) } catch { warn(unsaved); keep(false) }
  }
  const question = questions[open]
  const birth = birthDetails(draft.nacimiento)
  const done = () => show(null)
  if (results && birth) return <Results {...{ name, close, openLore }} profile={draft} onProfileChange={edit} date={draft.nacimiento} back={() => { reveal(false); show(questions.findIndex(({ id }) => id === 'nacimiento')) }} next={() => reveal(false)}/>
  if (question) return <StepDialog title={question.title} why={question.why} close={close} back={{ go: done }}
    next={<button type="button" className="primary" onClick={done}>Listo</button>}><Answers {...{ question, draft, edit }} advance={done}/></StepDialog>
  return <Dialog title={name} status="Lo que tengo en cuenta en sus lecturas" name="profile" close={close} footer={<>
    <button type="button" className="text-button" onClick={() => save({}, true)} disabled={emptyProfile(profile)}>Borrar respuestas</button>
    <button type="button" className="primary" onClick={submit}>Guardar</button>
  </>}>
    {birth && <button type="button" className="birth-box" onClick={() => reveal(true)}>
      <span><small>Signo, números y carta natal</small><strong>{birth.signo} · camino {birth.camino} · {birth.arcanos[0].carta}</strong></span><ChevronRight size={18}/>
    </button>}
    <ul className="answers">{questions.map((question, i) => <li key={question.id}>
      <button type="button" onClick={() => show(i)}>
        <span>{question.short}</span><strong>{answerOf(question, draft) || 'Sin contestar'}</strong><ChevronRight size={17}/>
      </button>
    </li>)}</ul>
    <label className="toggle"><input type="checkbox" checked={remember} onChange={e => keep(e.target.checked)}/>Recordar estas respuestas</label>
    <Privacy config={config}/>
    {error && <p role="alert">{error}</p>}
  </Dialog>
}

export default function ProfileDialog({ first, ...props }) {
  return first ? <Interview {...props}/> : <Summary {...props}/>
}

// Everybody who has consulted here, and a place for somebody new.
export function PeopleDialog({ people, names, seated, open, close }) {
  const [name, write] = useState('')
  const clean = cleanRecipient(name)
  const suggested = names.filter(one => !people.some(item => foldedName(item.name) === foldedName(one)))
  return <Dialog title="Personas" status="Para quién se hacen las lecturas" name="people" close={close}>
    {people.length > 0 ? <ul className="answers people-list">{people.map(person => {
      const birth = birthDetails(person.profile.nacimiento)
      return <li key={person.id}><button type="button" onClick={() => open(person)}>
        <i aria-hidden="true">{person.name[0]}</i>
        <span><b>{person.name}</b>{birth ? birth.signo + ' · camino ' + birth.camino : emptyProfile(person.profile) ? 'Sin contexto todavía' : 'Sin fecha de nacimiento'}{person.id === seated && ' · en la mesa'}</span><ChevronRight size={17}/>
      </button></li>
    })}</ul> : <p className="lead">Agregue a quien consulta. Lo que cuente se tendrá en cuenta en sus lecturas y no se lo volveré a preguntar.</p>}
    <form className="save-birth" onSubmit={event => { event.preventDefault(); if (clean) open({ name: clean, profile: {} }) }}>
      <label><span>{people.length ? 'Agregar a otra persona' : 'Nombre de quien consulta'}</span>
        <input type="text" maxLength={recipientLimit} autoComplete="off" value={name} onChange={e => write(e.target.value)} placeholder="Nombre"/></label>
      <button className="secondary" disabled={!clean}><UserRoundPlus size={17}/>Agregar</button>
    </form>
    {suggested.length > 0 && <div className="chips">{suggested.slice(0, 3).map(one => <button key={one} type="button" className="chip" onClick={() => write(one)}>{one}</button>)}</div>}
  </Dialog>
}

// Whoever only reads for themselves has one profile. This asks for the name
// that opens it.
export function MeDialog({ open, close }) {
  const [name, write] = useState('')
  const clean = cleanRecipient(name)
  return <Dialog title="Mi perfil" name="people" close={close}>
    <p className="lead">Lo que me cuente se tendrá en cuenta en sus lecturas y no se lo volveré a preguntar.</p>
    <form className="save-birth" onSubmit={event => { event.preventDefault(); if (clean) open({ name: clean }) }}>
      <label><span>¿Cómo se llama?</span>
        <input type="text" maxLength={recipientLimit} autoComplete="off" value={name} onChange={e => write(e.target.value)} placeholder="Su nombre"/></label>
      <button className="secondary" disabled={!clean}>Continuar</button>
    </form>
  </Dialog>
}
