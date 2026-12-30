import { useContext, useEffect, useRef, useState } from 'react'
import { Bookmark, BookmarkCheck, BookOpen, MessagesSquare, PenLine, Sparkles, Square } from 'lucide-react'
import { DECK_OPTIONS } from '../constants/decks'
import { ReadingTools } from './readingTools'
import { KeepButton } from './JessAnswer'
import { useJessAnswer } from './useJessAnswer'
import { cardAnswer } from './answer'
import { reference } from './personal'
import { needsInternet, providerName } from './providers'
import Trouble from '../shell/Trouble'
import { agree } from './profile'
import { withContext } from './intake'
import { reply, replyData } from './reply'
import { byHand } from './history'
import { face } from './decks'

const calm = 900

// What the card that was just turned over answers. It is there at once, put
// together on this device. Jess writes hers for this question meanwhile and
// takes its place when it is complete, so nobody reads half a sentence. An AI
// on the computer starts by itself; one in the cloud waits to be asked.
//
// `reply` is what was already written about a single card, by Jess or by the
// reader, and `answered` keeps what she writes now.
export default function CardAnswer({ cards, index, spread, explore, discuss, replies, reply: given, answered, keep, revealed }) {
  const { deck, config, notes, profile, question, clarifications, busy, tired, settings } = useContext(ReadingTools)
  const card = cards[index]
  const info = face(card)
  const single = cards.length === 1
  const mine = notes[index]
  const ready = agree(cardAnswer({ card, index, spread, question: withContext(question, clarifications), reverse: config.reverse }), profile)
  const data = replyData({ cards, index, deckName: DECK_OPTIONS.find(d => d.value === deck).label, spread, question, notes, clarifications, reverse: config.reverse, revealed })
  const jess = useJessAnswer({
    id: JSON.stringify(['respuesta', config.provider, config.model, data]),
    entry: { ref: reference(deck, cards, [index]), question },
    ask: (signal, update) => reply(config, data, signal, update, profile),
  })
  const { pending, waiting, error, available, write } = jess
  const text = jess.text || given?.text || ''
  const written = !!text && !pending
  const by = providerName[config.provider] + ' · ' + config.model
  useEffect(() => {
    if (jess.text && !pending && jess.text !== given?.text) answered?.({ text: jess.text, by })
  }, [jess.text, pending, given, answered, by])
  const own = available && !needsInternet(config)
  const [declined, decline] = useState(false)
  const start = useRef(write)
  useEffect(() => { start.current = write })
  // Whoever turns the cards quickly does not leave a queue of answers behind.
  // Nor does each card insist when the computer has just said it cannot.
  useEffect(() => {
    if (!own || busy || tired || declined || error || text) return
    const timer = setTimeout(() => start.current(), calm)
    return () => clearTimeout(timer)
  }, [own, busy, tired, declined, error, text])

  return <div className="reply">
    {question && <p className="asked" data-no-quote="">{question}</p>}
    <h3>{single ? 'Su respuesta' : spread.positions[index]}</h3>
    {card.oracle && info.keys && !info.meaning.startsWith(info.keys) && <p className="keywords">{info.keys}</p>}
    {mine?.primary && <p className="own-note" data-no-quote=""><PenLine size={15}/>{mine.text}</p>}
    <p className="reply-text" key={written ? 'jess' : 'table'} data-quote="" aria-live="polite">{written ? text : ready}</p>
    {mine && !mine.primary && <p className="own-note" data-no-quote=""><PenLine size={15}/>{mine.text}</p>}
    {pending ? <p className="reply-state"><span role="status">{waiting || 'La estoy ajustando a su pregunta…'}</span>
      <button type="button" className="text-button" onClick={() => { decline(true); jess.stop() }}><Square size={12} fill="currentColor"/>Detener</button></p>
      : written && <p className="reply-state"><span>{!jess.text && given?.by === byHand ? byHand : 'Escrito por Jess con IA'}</span></p>}
    <div className="connection-tools">
      <button type="button" className="chip" onClick={explore}><BookOpen size={15}/>Ver el detalle</button>
      {!single && <button type="button" className="chip" onClick={() => discuss(written ? text : ready)}><MessagesSquare size={15}/>{replies ? 'Seguir el chat · ' + replies : 'Preguntar a Jess'}</button>}
      {single && !keep.saved && <button type="button" className="chip" onClick={keep.save}><Bookmark size={15}/>Guardar la lectura</button>}
      {single && keep.saved && <span className="kept"><BookmarkCheck size={15}/>En el historial</span>}
      {jess.text && !pending ? !single && <KeepButton {...jess}/> : available && !pending && !error && !given && (!own || declined || tired) &&
        <button type="button" className="chip" disabled={busy} onClick={write}><Sparkles size={15}/>Que responda Jess</button>}
    </div>
    {single && <p className="meta fragment-hint">Si quiere aclarar solo una frase, selecciónela y toque «Preguntar a Jess».</p>}
    {error && !pending && <Trouble issue={error} {...(error.kind !== 'storage' && { retry: write, settings })}/>}
  </div>
}
