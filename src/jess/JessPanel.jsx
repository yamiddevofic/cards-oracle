import { useEffect, useRef, useState } from 'react'
import { MessagesSquare } from 'lucide-react'
import Diagram from '../shell/Diagram'
import { attend } from '../reading/attend'
import { canAsk, isCloud } from '../reading/clouds'
import { trouble, waitText } from '../reading/trouble'
import Trouble from '../shell/Trouble'
import { askHelp } from './ask'
import { quoteStarters } from '../reading/fragment'
import { Chat, Composer, Exchange, Quote, Suggestions } from './Chat'
import { ideas } from './ideas'
import { answer, greeting, suggested } from './knowledge'
import { useJess } from './useJess'

const inspire = 'Ideas para mi pregunta'
const fragmentStarters = [quoteStarters[0], quoteStarters[2]]

function Positions({ spread }) {
  return <>
    <Diagram points={spread.points} labels width={220} height={130}/>
    <ol>{spread.positions.map((name, i) => <li key={name}><strong>{name}</strong>{spread.meanings[i]}</li>)}</ol>
  </>
}

// Help about the site and ideas for a question. It answers by itself; the AI
// is only consulted when the reader asks for it, one question at a time.
export default function JessPanel({ role, place, spread, config, profile, takeIdea, settings, askReading, openReading, replies }) {
  const { close, think, shine, talk, say, quote, cite } = useJess()
  const [draft, write] = useState('')
  const request = useRef(null)
  const pending = talk.some(turn => turn.pending)
  const available = canAsk(config)
  useEffect(() => () => {
    request.current?.abort()
    say(old => old.some(turn => turn.pending) ? old.map(turn => turn.pending ? { ...turn, pending: false, text: turn.text || 'La respuesta quedó interrumpida.' } : turn) : old)
  }, [say])

  const add = turn => { say(old => [...old, turn].slice(-20)); shine() }
  const tell = (topic, question = topic.title) => add({ question, text: topic.text, positions: topic.positions && spread })
  const update = patch => say(old => old.map((turn, i) => i === old.length - 1 ? { ...turn, ...patch } : turn))

  function ask(question) {
    if (quote) {
      const about = quote
      cite(null)
      if (available) {
        say(old => [...old, { question, quote: about.text, pending: true }].slice(-20))
        return consult(question, about)
      }
      return add({ question, quote: about.text, text: 'Para aclarar un fragmento necesito una IA, en su computador o en la nube.' + (settings ? '' : ' Puede conectarla en la mesa, en Menú › Ajustes.'), connect: !!settings })
    }
    if (question === inspire) return add({ question, text: '¿Sobre qué tema quiere preguntar?', themes: true })
    const topic = answer(question)
    if (topic) return tell(topic, question)
    // Whatever is not about the site is about the cards, if there are any.
    add(askReading ? { question, text: 'Eso no es del sitio. Si es sobre sus cartas, se lo respondo con ellas a la vista.', reading: true } : available
      ? { question, text: 'Eso no lo tengo en mis notas. Si quiere, lo consulto.', offer: 'Consultar con la IA ' + (isCloud(config.provider) ? 'en la nube' : 'de su computador') }
      : { question, text: 'Eso no lo tengo en mis notas. Intente con otras palabras o escoja uno de los temas de abajo.' })
  }

  async function consult(question, about) {
    const controller = new AbortController()
    request.current = controller
    const done = think()
    update({ text: '', offer: '', issue: null, wait: '', pending: true })
    try {
      const text = await attend(config, signal => askHelp(config, question, place, profile, signal, partial => {
        if (!controller.signal.aborted) update({ text: partial })
      }, about), { signal: controller.signal, brief: true, tell: stage => update({ wait: waitText(stage) }) })
      if (controller.signal.aborted) return
      update({ text, pending: false })
      done()
      shine()
    } catch (error) {
      if (!controller.signal.aborted) update({ text: '', issue: trouble(error, config.provider), pending: false })
    } finally { done() }
  }

  const topics = suggested(place, role).map(topic => topic.title)
  // Ideas are for whoever has not asked yet.
  const starters = [...topics, ...(takeIdea || place === 'guide' ? [inspire] : [])]
  const left = quote ? [] : starters.filter(title => !talk.some(turn => turn.question === title)).slice(-2)
  const latest = talk.at(-1)

  return <Chat name="jess" close={close} fresh={!talk.length} size={talk.length} draft={draft} status={pending ? 'Escribiendo…' : openReading ? 'Dudas sobre el sitio' : role === 'tarotista' ? 'Su ayudante en la mesa' : 'Su tarotista'}
    greeting={quote ? '¿Qué quiere saber de esto?' : greeting(place)} starters={quote ? fragmentStarters : starters} start={ask} last={talk}
    footer={<>
      {openReading && !pending && <button type="button" className="chip to-reading" onClick={openReading}><MessagesSquare size={16}/>{replies ? 'Volver al chat de su lectura' : 'Hablar de su lectura'}</button>}
      {!!talk.length && !!left.length && !pending && <div className="next">{left.map(title => <button key={title} type="button" className="chip" onClick={() => ask(title)}>{title}</button>)}</div>}
      {quote && !!talk.length && !pending && !draft && <Suggestions list={fragmentStarters} choose={ask}/>}
      {quote && <Quote text={quote.text} drop={() => cite(null)}/>}
      <Composer label="Su duda para Jess" placeholder="Escriba su duda" limit={300} value={draft} write={write} busy={pending}
        send={() => { write(''); ask(draft.trim()) }}
        stop={() => { request.current?.abort(); update({ pending: false, text: latest.text || 'Listo, lo dejamos ahí.' }) }}/>
    </>}>
    {talk.map((turn, i) => <Exchange key={i} {...turn}>
      {(turn.positions || turn.themes || turn.ideas || turn.offer || turn.reading || turn.connect || turn.issue) && <>
        {turn.issue && <Trouble issue={turn.issue} settings={settings} retry={i === talk.length - 1 && !pending ? () => consult(turn.question, turn.quote && { text: turn.quote }) : undefined}/>}
        {turn.positions && <Positions spread={turn.positions}/>}
        {turn.themes && <div className="chips">{ideas.map(([id, title]) => <button key={id} type="button" className="chip"
          onClick={() => add({ question: title, text: 'Puede usar una de estas o cambiarla a su manera:', ideas: id })}>{title}</button>)}</div>}
        {turn.ideas && <ul>{ideas.find(([id]) => id === turn.ideas)[2].map(text => <li key={text}>
          {takeIdea ? <button type="button" onClick={() => { close(); takeIdea(text) }}><span>{text}</span><b>Usar</b></button> : text}
        </li>)}</ul>}
        {turn.reading && askReading && <button type="button" className="chip offer" onClick={() => askReading(turn.question)}>Preguntarlo sobre mis cartas</button>}
        {turn.connect && settings && <button type="button" className="chip offer" onClick={settings}>Conectar una IA</button>}
        {turn.offer && <button type="button" className="chip offer" disabled={pending} onClick={() => consult(turn.question)}>{turn.offer}</button>}
      </>}
    </Exchange>)}
  </Chat>
}
