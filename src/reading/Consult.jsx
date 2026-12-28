import { useContext, useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'
import { Dialog } from '../shell/Dialog'
import { cloud as account, useCloud } from '../cloud/account'
import { StepDialog } from '../shell/Steps'
import { useThinking } from '../jess/useJess'
import { ideas } from '../jess/ideas'
import { answerLimit, clarifyQuestion, cleanContext, localClarifications, openReading, optionalPrompts } from './intake'
import { cleanRecipient, foldedName, recipientLimit, rememberRecipient } from './people'
import { ReadingTools } from './readingTools'
import { attend } from './attend'
import { canAsk, isCloud } from './clouds'
import { trouble, waitText } from './trouble'
import Trouble from '../shell/Trouble'

// The question first. Then, only if something is missing, one clarification
// per screen.
export default function Consult({ close, question, ask, start, config, automatic, listening, dictate, stopDictation, notice, notify, names = [], enter, role }) {
  const input = useRef(null)
  const pending = useRef(null)
  const [state, show] = useState('question')
  const [rows, setRows] = useState([])
  const [step, go] = useState(0)
  const [failure, setFailure] = useState(null)
  const [stage, tell] = useState('')
  // Until somebody writes, it follows the names: those of the account may
  // arrive with this window already open.
  const [written, setRecipient] = useState(null)
  const recipient = written ?? (names[0] || '')
  const [everyone, showEveryone] = useState(false)
  const { user } = useCloud()
  const reader = role === 'tarotista'
  const who = useRef(null)
  const { settings } = useContext(ReadingTools)
  const [active, focus] = useState(null)
  const last = useRef(null)
  const available = canAsk(config)
  const canReview = !openReading(question)
  const cloud = isCloud(config.provider)
  const voice = i => listening && active === i
  const answers = cleanContext(rows)
  useThinking(state === 'checking')
  useEffect(() => () => pending.current?.abort(), [])

  function cancel() {
    pending.current?.abort()
    pending.current = null
    stopDictation()
    notify('')
  }
  function proceed(data = []) {
    cancel()
    const remembered = rememberRecipient(recipient)
    start(data, remembered.name)
  }
  function edit() {
    cancel()
    show('question')
  }
  function update(i, answer) {
    setRows(previous => previous.map((r, j) => i === j ? { ...r, answer } : r))
    notify('')
  }
  async function submit(manual = false) {
    const original = question.trim()
    if (pending.current) return
    if (!cleanRecipient(recipient)) {
      who.current?.focus()
      return notify(reader ? 'Escriba el nombre de quien consulta.' : 'Escriba su nombre.')
    }
    if (!original) {
      input.current?.focus()
      return notify('Escriba o dicte una pregunta antes de barajar.')
    }
    cancel()
    ask(original)
    if (!manual && (!canReview || !automatic)) return proceed()
    const mode = 'context'
    go(0)
    if (last.current === original && rows.length && !failure) return show(mode)
    const controller = new AbortController()
    pending.current = controller
    setFailure(null)
    tell('')
    let prompts
    try {
      if (manual) prompts = optionalPrompts(original)
      else if (!available) prompts = localClarifications(original)
      else {
        show('checking')
        prompts = await attend(config, signal => clarifyQuestion(config, original, signal), { signal: controller.signal, tell, brief: true })
      }
    } catch (error) {
      if (controller.signal.aborted) return
      setFailure(trouble(error, config.provider))
      prompts = localClarifications(original)
      if (!prompts.length) prompts = optionalPrompts(original)
    }
    if (pending.current !== controller) return
    pending.current = null
    if (!prompts.length) return proceed()
    last.current = original
    setRows(prompts.map(prompt => ({ prompt, answer: '' })))
    show(mode)
  }
  function mic(i, answer) {
    const current = voice(i)
    return <button type="button" disabled={listening && !current}
      aria-label={current ? 'Detener dictado' : i === null ? 'Dictar pregunta' : 'Dictar respuesta ' + (i + 1)}
      title="Dictado por voz del navegador" className={'icon mic' + (current ? ' listening' : '')}
      onClick={() => {
        focus(i)
        dictate(i === null ? { value: question, write: ask, limit: 400, warn: notify }
          : { value: answer, write: value => update(i, value), limit: answerLimit, warn: notify })
      }}>
      {current ? <Square size={15}/> : <Mic size={18}/>}
    </button>
  }
  const alert = notice && <p className="notice" role="alert">{notice}</p>
  if (state === 'question') return <Dialog title="¿Qué quiere consultar?" name="ask" close={close} footer={<>
    <button type="button" className="text-button" onClick={() => submit(true)}>Agregar contexto</button>
    <button className="primary" form="question-form">Barajar</button>
  </>}>
    <form id="question-form" onSubmit={e => { e.preventDefault(); submit() }}>
      <label className="recipient-field">
        <span>{reader ? '¿Para quién es la lectura?' : '¿Cómo se llama?'}</span>
        <input ref={who} aria-label={reader ? 'Nombre de quien consulta' : 'Su nombre'} type="text" maxLength={recipientLimit} autoComplete="off"
          value={recipient} onChange={e => { setRecipient(e.target.value); notify('') }} placeholder={reader ? 'Nombre de quien consulta' : 'Su nombre'}/>
      </label>
      {reader && names.length > 1 && <div className="chips recipients" role="group" aria-label="Personas guardadas">{(everyone ? names : names.slice(0, 3)).map(name =>
        <button key={name} type="button" className="chip" aria-pressed={foldedName(name) === foldedName(recipient)} onClick={() => { setRecipient(name); notify('') }}>{name}</button>)}
        {names.length > 3 && <button type="button" className="chip more" aria-expanded={everyone} onClick={() => showEveryone(!everyone)}>{everyone ? 'Ver menos' : 'Ver las ' + names.length}</button>}</div>}
      {reader && account && !user && <p className="meta recipients-account">¿Guardó personas en su cuenta? <button type="button" className="text-button" onClick={enter}>Entrar para verlas</button></p>}
      <div className="question">
        <textarea ref={input} rows={3} aria-label="Su pregunta" maxLength={400} placeholder={listening ? 'Le escucho…' : 'Escriba su pregunta'}
          value={question} onChange={e => { ask(e.target.value); notify('') }}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit() } }}/>
        {mic(null)}
      </div>
      {alert}
      {!question && <div className="chips" role="group" aria-label="Ideas">
        {[ideas[0][2][0], ideas[1][2][0], 'Carta del día'].map(text => <button key={text} type="button" className="chip"
          onClick={() => { ask(text); input.current.focus() }}>{text}</button>)}
      </div>}
      {canReview && automatic && available && cloud && <p className="meta">Jess revisará su pregunta con la IA en la nube antes de barajar. Es una consulta adicional que puede tener costo.</p>}
    </form>
  </Dialog>
  if (state === 'checking') return <Dialog title="Un momento" name="ask" close={edit} status={waitText(stage) || 'Leo su pregunta por si falta algo…'} footer={<>
    <button type="button" className="text-button" onClick={edit}>Cambiar la pregunta</button>
    <button type="button" className="secondary" onClick={() => proceed()}>Barajar ya</button>
  </>}>
    <blockquote>{question}</blockquote>
  </Dialog>
  const { prompt, answer } = rows[step]
  const final = step === rows.length - 1
  const next = () => {
    stopDictation()
    if (final) proceed(answers)
    else go(step + 1)
  }
  return <StepDialog step={step} total={rows.length} title={prompt} close={close} why={'Sobre su pregunta: «' + question + '»'}
    back={step ? { go: () => go(step - 1) } : { go: edit }}
    next={<button className={answer.trim() || answers.length ? 'primary' : 'secondary'} form="context-form">{final ? 'Barajar' : answer.trim() ? 'Continuar' : 'Saltar'}</button>}>
    {failure && <Trouble issue={failure} settings={settings}>Mientras tanto, puede responder a esta pregunta de la mesa o saltarla.</Trouble>}
    <form id="context-form" onSubmit={e => { e.preventDefault(); next() }}>
      <div className="question">
        <textarea value={answer} maxLength={answerLimit} rows={3} aria-label={prompt} placeholder={voice(step) ? 'Le escucho…' : 'Su respuesta'}
          onChange={e => update(step, e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); next() } }}/>
        {mic(step, answer)}
      </div>
      {alert}
      <p className="meta">Evite datos privados.{available ? (cloud ? ' La IA en la nube' : ' La IA de su computador') + ' recibirá su respuesta al interpretar.' : ''}</p>
    </form>
  </StepDialog>
}
