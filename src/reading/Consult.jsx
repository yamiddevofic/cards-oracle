import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, LoaderCircle, Mic, Sparkles, Square } from 'lucide-react'
import { answerLimit, clarifyQuestion, cleanContext, localClarifications, openReading, optionalPrompts } from './intake'
import { connectionError, providerName } from './providers'
import './consult.css'

export default function Consult({ children, deckName, question, ask, start, config, listening, dictate, stopDictation, notice, notify }) {
  const input = useRef(null)
  const heading = useRef(null)
  const pending = useRef(null)
  const [automatic, check] = useState(true)
  const [state, show] = useState('question')
  const [rows, setRows] = useState([])
  const [failure, setFailure] = useState('')
  const [active, focus] = useState(null)
  const last = useRef(null)
  const provider = providerName[config.provider]
  const available = !config.offline && !!provider && (config.provider !== 'openrouter' || config.key)
  const canReview = !openReading(question)
  const cloud = config.provider === 'openrouter'
  const voice = i => listening && active === i
  const answers = cleanContext(rows)
  useEffect(() => () => pending.current?.abort(), [])
  useEffect(() => {
    if (state !== 'question') heading.current?.focus()
  }, [state])

  function cancel() {
    pending.current?.abort()
    pending.current = null
    stopDictation()
    notify('')
  }
  function proceed(data = []) {
    cancel()
    start(data)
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
    if (!original) {
      input.current?.focus()
      return notify('Escribe o dicta una pregunta antes de barajar.')
    }
    cancel()
    ask(original)
    if (!manual && (!canReview || !automatic)) return proceed()
    const mode = manual ? 'manual' : available ? 'answers' : 'local'
    if (last.current === original && rows.length && !failure) return show(mode)
    const controller = new AbortController()
    pending.current = controller
    setFailure('')
    let prompts
    try {
      if (manual) prompts = optionalPrompts(original)
      else if (!available) prompts = localClarifications(original)
      else {
        show('checking')
        prompts = await clarifyQuestion(config, original, controller.signal)
      }
    } catch (error) {
      if (controller.signal.aborted) return
      setFailure(connectionError(error, config.provider))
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
      title="Dictado por voz del navegador" className={'icon mic ' + (current ? 'listening' : '')}
      onClick={() => {
        focus(i)
        dictate(i === null ? undefined : { value: answer, write: value => update(i, value) })
      }}>
      {current ? <Square size={15}/> : <Mic/>}
    </button>
  }
  return <div className="consult">
    {children}
    {state === 'question' ? <>
      <h2>¿Cuál es el motivo de tu consulta?</h2>
      <small>{deckName}</small>
      <form onSubmit={e => { e.preventDefault(); submit() }}>
        <div className="question">
          <Sparkles size={21} strokeWidth={1.45}/>
          <input ref={input} aria-label="Tu pregunta" maxLength={400} placeholder={listening ? 'Te escucho…' : 'Escribe tu pregunta aquí…'}
            value={question} onChange={e => { ask(e.target.value); notify('') }}/>
          {mic(null)}
        </div>
        {notice && <div className="notice" role="alert">{notice}</div>}
        {canReview && <div className="intake-offer">
          <label><input type="checkbox" checked={automatic} onChange={e => check(e.target.checked)}/>
            Pedir aclaraciones si hacen falta</label>
          {automatic && <p>{available ? <>Si hay dudas, {provider} revisará solo tu pregunta antes de barajar.{cloud && ' Es una consulta adicional que puede tener coste.'}</>
            : <>{config.offline && 'Sin internet. '}La aplicación detecta dudas frecuentes en este dispositivo, sin IA.</>}</p>}
        </div>}
        <button className="primary shuffle" type="submit"><Sparkles size={18}/>Continuar</button>
      </form>
      {(!available || !automatic) && <button className="subtle" onClick={() => submit(true)}>Añadir contexto</button>}
      <p className="caption">El mazo se barajará siete veces.</p>
    </> : <div className="intake" key={state}>
      <small>{deckName}</small>
      {state === 'checking' ? <>
        <h2 role="status" ref={heading} tabIndex={-1}>Revisando tu pregunta</h2>
        <blockquote>{question}</blockquote>
        <p className="intake-progress"><LoaderCircle size={17} className="spin"/>{provider} está comprobando si falta contexto…</p>
      </> : <>
        <h2 ref={heading} tabIndex={-1}>{state === 'manual' || failure ? 'Añade un poco de contexto' : 'Para entenderte mejor'}</h2>
        <blockquote>{question}</blockquote>
        {state === 'local' && <p className="intake-source">Preguntas de la aplicación · Sin IA</p>}
        {failure && <p role="alert">{failure} Puedes responder estas preguntas de la aplicación o continuar sin ellas.</p>}
        <form onSubmit={e => { e.preventDefault(); if (answers.length) proceed(answers) }}>
          {rows.map(({ prompt, answer }, i) => <div className="intake-row" key={i}>
            <label htmlFor={'clarification-' + i}>{prompt}</label>
            <div>
              <textarea id={'clarification-' + i} value={answer} maxLength={answerLimit} rows={2}
                placeholder={voice(i) ? 'Te escucho…' : 'Tu respuesta (opcional)'} onChange={e => update(i, e.target.value)}/>
              {mic(i, answer)}
            </div>
          </div>)}
          {notice && <div className="notice" role="alert">{notice}</div>}
          <p className="intake-private">Puedes contestar solo lo que quieras. Evita datos privados.
            {' '}{available ? 'Al interpretar, ' + provider + ' recibirá tus respuestas. ' : provider && 'Si usas IA después, recibirá tus respuestas. '}
            Si guardas la lectura, irán con ella.</p>
          <button className="primary" type="submit" disabled={!answers.length}>Continuar con mis respuestas</button>
        </form>
      </>}
      <div className="intake-options">
        <button onClick={edit}><ArrowLeft size={14}/>Editar pregunta</button>
        <button onClick={() => proceed()}>Continuar sin aclaraciones</button>
      </div>
    </div>}
  </div>
}
