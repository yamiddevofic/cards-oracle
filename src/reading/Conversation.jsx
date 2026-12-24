import { useLayoutEffect, useRef } from 'react'
import { ArrowLeft, ArrowUp, Bookmark, BookmarkCheck, ChevronDown, Mic, Settings2, Sparkles, Square } from 'lucide-react'
import { preview } from './artwork'
import { Dialog } from './Dialogs'
import { providerName } from './providers'
import './conversation.css'

function cardLabel(picked, spread, i) {
  const card = picked[i]
  return spread.positions[i] + ' · ' + card.title + (card.inverted ? ' (invertida)' : '')
}

function ReadingFocus({ picked, spread, deckName, focus, select, pending }) {
  const multiple = picked.length > 1
  const card = multiple ? picked[focus] : picked[0]
  const previews = card ? [card] : picked.slice(0, 3)
  return <div className="reading-focus">
    <span className="focus-previews" aria-hidden="true">
      {previews.map(c => <img key={c.number} src={preview(c.image)} alt="" className={c.inverted ? 'inverse' : ''}/>)}
    </span>
    <div>
      <strong>{card ? card.title : 'Toda la tirada'}</strong>
      <span>{deckName} · {card ? (multiple ? spread.positions[focus] : spread.name) :
        spread.name + ' · ' + picked.length + ' cartas'}{card?.reversed && (card.inverted ? ' · Invertida' : ' · Al derecho')}</span>
    </div>
    {multiple && <>
      <ChevronDown size={18}/>
      <select aria-label="Enfocar la pregunta en una carta" disabled={pending} value={focus ?? ''}
        onChange={event => select(event.target.value === '' ? null : Number(event.target.value))}>
        <option value="">Toda la tirada</option>
        {picked.map((c, i) => <option key={c.number} value={i}>{cardLabel(picked, spread, i)}</option>)}
      </select>
    </>}
  </div>
}

function Exchange({ question, context, answer, initial, pending, by, memory }) {
  return <div className="exchange">
    <div className="doubt">
      {context && <span>{context}</span>}
      <p>{question}</p>
    </div>
    <div className="reply">
      <span><Sparkles size={15}/>{initial ? 'Mensaje final' : by}</span>
      {answer && <p>{answer}</p>}
      {memory && <div className="reply-memory">{memory}</div>}
      {pending && <div role="status" className="reply-progress">Interpretando tu duda…</div>}
    </div>
  </div>
}

export default function Conversation({ thread, config, result, question, picked, deckName, spread, close, back, settings, listening, dictate, history, saveCurrent }) {
  const { focus, setFocus, turns, draft, edit, send, cancel, pending, error } = thread
  const input = useRef(null)
  const log = useRef(null)
  const follow = useRef(true)
  const basic = config.provider === 'basic' || config.offline
  const missingKey = config.provider === 'openrouter' && !config.key
  const ongoing = Boolean(pending)
  const saved = !!history.savedId && !history.error
  const saveLabel = saved ? 'Lectura y conversación guardadas' : 'Guardar en historial'
  const suggestions = focus == null
    ? ['¿Por qué ese consejo?', '¿Cómo lo aplico?']
    : ['¿Qué aporta esta carta?', '¿Cómo se relaciona con las demás?']

  useLayoutEffect(() => {
    if (follow.current && (turns.length || pending)) log.current.scrollTop = log.current.scrollHeight
  }, [turns, pending])

  function submit(event) {
    event.preventDefault()
    if (listening || ongoing || basic || missingKey) return
    follow.current = true
    send()
  }

  return <Dialog title="Sobre tu tirada" close={close}>
    <button className="icon chat-back" onClick={back} aria-label="Volver al mensaje final"><ArrowLeft/></button>
    <button className="icon chat-save" title={saveLabel} aria-label={saveLabel} disabled={saved} onClick={saveCurrent}>
      {saved ? <BookmarkCheck/> : <Bookmark/>}
    </button>
    <h2>Sobre tu tirada</h2>
    <ReadingFocus {...{ picked, spread, deckName, focus }} select={setFocus} pending={ongoing}/>
    <div className="conversation-log" role="log" aria-label="Conversación sobre la tirada" ref={log} tabIndex={0}
      onScroll={event => {
        const node = event.currentTarget
        follow.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48
      }}>
      <Exchange question={[question, ...(result.reading?.contexto || []).flatMap(r => [r.prompt, r.answer])].join('\n')} answer={result.text} initial/>
      {turns.map((turn, i) => <Exchange key={i} {...turn}
        context={turn.focus != null && cardLabel(picked, spread, turn.focus)}/>)}
      {pending && <Exchange {...pending} pending context={pending.focus != null && cardLabel(picked, spread, pending.focus)}/>}
    </div>
    <form className="composer" onSubmit={submit}>
      {!turns.length && !draft && !pending && !listening && !error && <div className="starters">
        {suggestions.map(text => <button key={text} type="button" onClick={() => {
          edit(text)
          input.current.focus()
        }}>{text}</button>)}
      </div>}
      {error && <div role="alert">{error}</div>}
      {history.error && <div role="alert">{history.error}</div>}
      <div className="compose-field">
        <textarea ref={input} rows={1} maxLength={600} aria-label="Tu duda sobre la tirada"
          placeholder={listening ? 'Te escucho…' : ongoing ? 'Esperando la respuesta…' : '¿Qué quieres aclarar?'}
          value={ongoing ? '' : draft} readOnly={ongoing || listening} onChange={e => edit(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
          }}/>
        {!ongoing && <button type="button" className={'dictate-doubt' + (listening ? ' listening' : '')}
          onClick={dictate} aria-label={listening ? 'Detener dictado' : 'Dictar duda'}>
          {listening ? <Square size={15}/> : <Mic size={18}/>}
        </button>}
        {ongoing
          ? <button key="stop" type="button" className="send-doubt" aria-label="Detener respuesta" onClick={e => {
            e.preventDefault()
            cancel()
            input.current.focus()
          }}><Square size={15}/></button>
          : !basic && !missingKey && <button key="send" className="send-doubt" type="submit" aria-label="Enviar pregunta" disabled={!draft.trim() || listening}><ArrowUp size={20}/></button>}
      </div>
      {basic || missingKey
        ? <button type="button" className="primary enable-ai" onClick={settings}><Settings2 size={16}/>
          {config.offline ? 'Sin internet · Elegir IA local' : missingKey ? 'Añadir clave de OpenRouter' : 'Configurar IA para responder'}</button>
        : <div className="chat-provider">
          <button type="button" onClick={settings} disabled={ongoing} aria-label="Ajustes de la conversación">
            <Settings2 size={14}/><span>{providerName[config.provider]} · {config.model}</span>
          </button>
          <span>{config.provider === 'openrouter' ? 'La nube recibe la lectura y el contexto del hilo.' : 'Sin sacar más cartas'}</span>
        </div>}
    </form>
  </Dialog>
}
