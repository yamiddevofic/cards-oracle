import { useEffect, useLayoutEffect, useRef } from 'react'
import { ArrowUp, Mic, Square, X } from 'lucide-react'
import { Dialog } from '../shell/Dialog'
import { reducedMotion } from '../scene/measure'
import './chat.css'

// The one place to talk with Jess, whether it is about the site or about a
// reading. Before the first message she receives the reader in the middle;
// afterwards she moves up and leaves the room to the conversation.
//
// `size` is how many exchanges there are and `draft` what is being written:
// with either of them the talk goes down to its end, wherever it was.
export function Chat({ fresh, greeting, starters, start, children, name, last, size, draft, topic, ...rest }) {
  const log = useRef(null)
  const follow = useRef(true)
  const seen = useRef(size)
  useLayoutEffect(() => {
    if (size > seen.current) follow.current = true
    seen.current = size
  }, [size])
  useEffect(() => {
    const box = log.current
    if (!draft || !box || box.scrollHeight - box.scrollTop - box.clientHeight < 2) return
    follow.current = true
    box.scrollTo({ top: box.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [draft])
  // The panel has no height until it opens, so a talk that is taken up again
  // goes to its last message once it is on screen.
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight }, [])
  // Show a new answer from its beginning, and keep up with one being written.
  useLayoutEffect(() => {
    const box = log.current
    const node = box?.lastElementChild
    if (!node || !follow.current) return
    const tall = node.offsetHeight > box.clientHeight - 24
    box.scrollTop = tall ? node.offsetTop - box.offsetTop - 12 : box.scrollHeight
  }, [last])
  return <Dialog title="Jess" kind="side" name={name + ' chat' + (fresh ? ' fresh' : '')} seat={fresh ? 104 : 46} {...rest}>
    {fresh && <div className="welcome">
      <p>{greeting}</p>
      {!!starters?.length && <ul>{starters.map(text => <li key={text}><button type="button" onClick={() => start(text)}>{text}</button></li>)}</ul>}
    </div>}
    <div className="talk" role="log" aria-label="Conversación con Jess" ref={log} tabIndex={fresh ? -1 : 0} hidden={fresh}
      onScroll={({ currentTarget: box }) => { follow.current = box.scrollHeight - box.scrollTop - box.clientHeight < 60 }}>
      {topic && <p className="topic">{topic}</p>}
      {children}
    </div>
  </Dialog>
}

// The fragment that the next question is about.
export function Quote({ text, drop }) {
  return <div className="cited"><blockquote>{text}</blockquote>
    {drop && <button type="button" className="icon" aria-label="Quitar la cita" title="Quitar la cita" onClick={drop}><X size={16}/></button>}
  </div>
}

export function Suggestions({ list, choose }) {
  return <div className="next">{list.map(text => <button key={text} type="button" className="chip" onClick={() => choose(text)}>{text}</button>)}</div>
}

export function Exchange({ question, quote, about, pending, wait, text, by, children }) {
  return <div className="exchange">
    <div className="mine">{about && <span>{about}</span>}{quote && <blockquote>{quote}</blockquote>}<p>{question}</p></div>
    {text || children ? <div className="hers">
      {text && <p data-quote={pending ? undefined : ''}>{text}</p>}
      {children}
    </div> : pending && <div className="hers typing" aria-hidden="true"><i/><i/><i/></div>}
    {pending && !text && wait && <p className="signed" role="status">{wait}</p>}
    {by && <p className="signed">{by}</p>}
  </div>
}

export function Composer({ label, placeholder, value, write, send, stop, busy, voice, dictate, limit, field }) {
  const own = useRef(null)
  const input = field || own
  function submit(event) {
    event.preventDefault()
    if (!busy && !voice && value.trim()) send()
  }
  return <form className="composer" onSubmit={submit}>
    <textarea ref={input} rows={1} maxLength={limit} aria-label={label} placeholder={placeholder}
      value={busy ? '' : value} readOnly={busy || voice} onChange={e => write(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e) }}/>
    {dictate && !busy && <button type="button" className={'icon mic' + (voice ? ' listening' : '')} onClick={dictate}
      aria-label={voice ? 'Detener el dictado' : 'Dictar'}>{voice ? <Square size={15}/> : <Mic size={18}/>}</button>}
    {busy ? <button key="stop" type="button" className="stop" aria-label="Detener la respuesta" onClick={e => {
      e.preventDefault()
      stop()
      input.current.focus()
    }}><Square size={12} fill="currentColor"/>Detener</button> :
      <button key="send" className="icon solid" aria-label="Enviar" disabled={!value.trim() || voice}><ArrowUp size={20}/></button>}
  </form>
}
