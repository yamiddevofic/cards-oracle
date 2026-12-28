import { useEffect, useRef } from 'react'
import { ChevronDown, CircleHelp, Settings2 } from 'lucide-react'
import { Chat, Composer, Exchange, Quote, Suggestions } from '../jess/Chat'
import { preview } from './artwork'
import { cloudName, isCloud } from './clouds'
import { quoteStarters } from './fragment'
import Trouble from '../shell/Trouble'

function cardLabel(picked, spread, i) {
  const card = picked[i]
  return spread.positions[i] + ' · ' + card.title + (card.inverted ? ' (invertida)' : '')
}

// Whether the next question is about the whole reading or a single card. What
// is still face down is not on the list.
function About({ picked, revealed, spread, focus, select, disabled }) {
  const shown = picked.map((_, i) => i).filter(i => revealed.includes(i))
  const all = shown.length === picked.length ? 'Toda la tirada' : 'Las cartas reveladas'
  const card = picked[focus]
  return <label className="chat-about">
    <span aria-hidden="true">{(card ? [card] : shown.slice(0, 3).map(i => picked[i])).map(c => <img key={c.number} src={preview(c.image)} alt="" className={c.inverted ? 'inverse' : ''}/>)}</span>
    <strong>{card ? card.title : all}</strong><ChevronDown size={16}/>
    <select aria-label="Sobre qué quiere preguntar" disabled={disabled} value={focus ?? ''}
      onChange={event => select(event.target.value === '' ? null : Number(event.target.value))}>
      <option value="">{all}</option>
      {shown.map(i => <option key={i} value={i}>{cardLabel(picked, spread, i)}</option>)}
    </select>
  </label>
}

// There is one talk for each reading. It is reached from Jess herself, from any
// card and from the message, and `back` returns to where it was opened.
export default function Conversation({ thread, config, question, picked, revealed, spread, finished, card, close, back, help, settings, listening, dictate, history }) {
  const { focus, setFocus, quote, cite, turns, draft, edit, send, stop, pending, waiting, error } = thread
  const input = useRef(null)
  const missingKey = isCloud(config.provider) && !config.key
  // Without an AI there is nobody to answer: say so instead of offering a box.
  const mute = config.provider === 'basic' || config.offline || missingKey
  const about = i => i != null && cardLabel(picked, spread, i)
  const starters = quote ? quoteStarters : focus == null
    ? finished ? ['Explíquemelo más fácil', '¿Qué carta pesa más aquí?', '¿Qué me recomienda hacer?'] : ['¿Qué me dicen hasta ahora?', '¿Qué carta pesa más aquí?']
    : ['¿Qué responde esta carta a mi pregunta?', '¿Qué me recomienda hacer?', ...(revealed.length > 1 ? ['¿Cómo se relaciona con las demás?'] : [])]
  // With a fragment in hand the next thing is to write the doubt.
  useEffect(() => { if (quote && matchMedia('(pointer: fine)').matches) input.current?.focus() }, [quote])
  const ready = !mute && !error && !pending

  return <Chat name="conversation" close={close} fresh={!turns.length && !pending} last={pending || turns} size={turns.length + (pending ? 1 : 0)} draft={pending ? '' : draft}
    status={pending ? (pending.answer ? 'Escribiendo…' : 'Lo estoy pensando…') : 'El chat de esta lectura'}
    topic={question && <>Sobre su pregunta <q>{question}</q></>}
    greeting={mute ? 'Para conversar sobre su tirada necesito una IA, en su computador o en la nube. Sin ella, el mensaje y el significado de cada carta siguen disponibles.'
      : quote ? '¿Qué quiere saber de esto?' : finished ? '¿Qué le gustaría aclarar de su lectura?' : '¿Qué le gustaría aclarar de lo que ha salido?'}
    starters={ready ? starters : []} start={send}
    back={back} backLabel={card ? 'Volver a la carta' : 'Volver al mensaje'}
    tools={<button type="button" className="icon help" onClick={help} aria-label="Dudas sobre el sitio" title="Dudas sobre el sitio"><CircleHelp size={19}/></button>}
    footer={mute ? <button type="button" className="primary" onClick={settings}><Settings2 size={16}/>
      {config.offline ? 'Elegir una IA sin internet' : missingKey ? 'Agregar la clave de ' + cloudName(config.provider) : 'Conectar una IA'}</button> : <>
      {error?.title ? <Trouble issue={error} retry={() => send()} settings={settings}/> : (error || history.error) && <div role="alert">{error || history.error}</div>}
      {quote && !!turns.length && ready && !draft && <Suggestions list={quoteStarters} choose={send}/>}
      {quote && <Quote text={quote} drop={pending ? undefined : () => cite('', focus)}/>}
      {picked.length > 1 && !quote && <About {...{ picked, revealed, spread, focus }} select={setFocus} disabled={!!pending}/>}
      <Composer field={input} label="Su duda sobre la tirada" limit={600} value={draft} write={edit} send={() => send()} stop={stop}
        busy={!!pending} voice={listening} dictate={dictate}
        placeholder={listening ? 'Le escucho…' : pending ? 'Esperando la respuesta…' : 'Escriba su duda'}/>
    </>}>
    {turns.map((turn, i) => <Exchange key={i} question={turn.question} quote={turn.quote} text={turn.answer} about={about(turn.focus)} by={turn.memory}/>)}
    {pending && <Exchange question={pending.question} quote={pending.quote} text={pending.answer} about={about(pending.focus)} pending wait={waiting} by={pending.memory}/>}
  </Chat>
}
