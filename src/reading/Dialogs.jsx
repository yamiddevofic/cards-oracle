import { useContext, useState } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, ChevronRight, MessagesSquare, Share2, Square } from 'lucide-react'
import Prose from './Prose'
import { Dialog, Tabs } from '../shell/Dialog'
import Trouble from '../shell/Trouble'
import { useSceneStatus, useStage } from '../scene/useStage'
import { ShareIcon } from '../sharing/ShareIcon'
import { cardShare, messageShare, spreadShare } from '../sharing/links'
import { ShareButton } from '../sharing/Share'
import { preview } from './artwork'
import { combinations } from './combinations'
import { around, highlights } from './readingContext'
import { findOracleLinks } from './oracleLinks'
import Connections from './Connections'
import DeckGuide from './DeckGuide'
import CardAnswer from './CardAnswer'
import Correspondences from '../atlas/Correspondences'
import { byHand } from './history'
import { CardSummary } from './Insight'
import Loupe from './Loupe'
import Meaning, { CardTitle } from './Meaning'
import PersonalNote from './PersonalNote'
import { personalText } from './personal'
import { withContext } from './intake'
import { ReadingTools } from './readingTools'

const basic = 'Lectura sin IA'

// One card, the one that was turned over. First what it answers and how it
// reads with the others; its meaning, tradition and sources are in the detail,
// one step away and with the way back always in the same corner.
export function Study({ index, spread, picked, revealed, question, detail, explore, back, inspect, close, finish, discuss, replies, reply, answered, keep }) {
  const { deck } = useContext(ReadingTools)
  const flat = useSceneStatus(useStage()) === 'off'
  const card = picked[index]
  const total = picked.length
  const place = total === 1 ? 'Su carta' : spread.positions[index]
  const wide = detail && !!card.guide
  const share = cardShare(deck, card)
  const next = picked.findIndex((_, i) => !revealed.includes(i))
  const oracleRowComplete = spread.oracleMethod && index === revealed.at(-1) && revealed.length % 7 === 0 && revealed.length < total
  const target = oracleRowComplete ? -1 : index + 1 < total ? index + 1 : next
  const groups = around(combinations(picked, spread, question, revealed), index)
  const face = card.reversed ? card.inverted ? 'Invertida' : 'Al derecho' : ''
  const oracleLinks = card.oracle && total > 1 ? findOracleLinks(picked, spread, revealed).filter(link => link.indices.includes(index)) : []
  return <Dialog title={card.guide?.title || card.title} name="study" kind={wide ? 'wide' : 'side'} close={close} quote={share} view={index + (detail ? ' detalle' : '')}
    status={detail ? 'Detalle · ' + place : face || place}
    back={detail ? back : undefined} backLabel="Volver a la respuesta" seat={detail ? 46 : undefined}
    tools={<ShareIcon item={share}/>} footer={<>
      {total > 1 && !detail && <button className="icon" aria-label="Carta anterior" title="Carta anterior" disabled={!index} onClick={() => inspect(index - 1)}><ArrowLeft size={18}/></button>}
      {total > 1 && <span className="count">{index + 1} de {total}</span>}
      {total === 1 ? <button className="primary" onClick={() => discuss()}><MessagesSquare size={17}/>{replies ? 'Seguir el chat · ' + replies : 'Seguir preguntando'}</button>
        : <button className="primary" onClick={() => target < 0 ? finish() : inspect(target)}>{target < 0 ? 'Ver el mensaje' : 'Siguiente carta'}<ArrowRight size={17}/></button>}
    </>}>
    {!wide && !flat && <Loupe key={card.number} name={card.title} leave={close}/>}
    <div className="answer-view" hidden={detail}>
      {flat && <img className={'sheet-art' + (card.inverted ? ' inverse' : '')} src={card.image} alt=""/>}
      <CardAnswer key={index} cards={picked} index={index} spread={spread} explore={explore} discuss={discuss} {...{ replies, reply, answered, keep, revealed }}/>
      {oracleLinks.length > 0 && <details className="symbol-notes" open>
        <summary>Conexiones del tratado detectadas ({oracleLinks.length})</summary>
        {oracleLinks.map((link, i) => <p key={i}><strong>{link.desde} + {link.con.join(', ')}</strong> ({link.donde}): {link.texto}</p>)}
      </details>}
      {total > 1 && <Connections key={'vecinas' + index} brief cards={picked} focus={index} {...{ spread, groups, inspect, question }}/>}
    </div>
    {detail && <Detail key={index} {...{ card, index, picked, revealed, spread, groups, question, inspect, flat }}/>}
  </Dialog>
}

function Detail({ card, index, picked, revealed, spread, groups, question, inspect, flat }) {
  const { notes, config } = useContext(ReadingTools)
  const [tab, go] = useState('meaning')
  // The summary saves reading the rest. Without an AI there is none to offer first.
  const mute = config.provider === 'basic'
  const several = picked.length > 1
  const neighbours = <Connections cards={picked} focus={index} {...{ spread, groups, inspect, question }}/>
  const summary = <CardSummary cards={picked} index={index} spread={spread} revealed={revealed}/>
  if (card.guide) return <DeckGuide titled card={card} cards={picked} index={index} summary={summary} context={several && neighbours}/>
  return <div>
    {flat && <CardTitle card={card}/>}
    <Tabs label="Detalle de la carta" value={tab} change={go} options={[['meaning', 'Significado'],
      ...(several ? [['group', 'Relaciones']] : []), ['note', notes[index] ? 'Mi nota ·' : 'Mi nota']]}/>
    <div hidden={tab !== 'meaning'}>
      {!mute && summary}<Meaning card={card} question={question}/>{mute && summary}
      <Correspondences card={card}/>
      {several && <div className="position-note"><h3>{spread.positions[index]}</h3><p>{spread.meanings[index]}</p><p className="prompt">{spread.prompts[index]}</p></div>}
    </div>
    {several && <div hidden={tab !== 'group'}>{neighbours}</div>}
    <div hidden={tab !== 'note'}><PersonalNote key={card.number} cards={picked} indices={[index]} open/></div>
  </div>
}

// The whole reading as plain text, with the notes and the conversation.
function transcript({ question, answers, deckName, spread, picked, result, thread }) {
  const single = picked.length === 1
  const list = picked.map((c, i) => (single ? '' : spread.positions[i] + ' — ') + c.title + (c.reversed ? (c.inverted ? ' (invertida)' : ' (al derecho)') : ''))
  const dialogue = thread.turns.flatMap(turn => ['', turn.focus == null ? 'Su duda' : 'Su duda sobre ' + list[turn.focus], ...(turn.quote ? ['«' + turn.quote + '»'] : []), turn.question, 'Jess', turn.answer])
  const notes = personalText(result.reading?.notas, picked)
  return [question, ...answers.flatMap(r => [r.prompt, r.answer]), deckName + ' · ' + spread.name, ...list, '', result.text,
    ...(notes.length ? ['', 'Mis interpretaciones', ...notes] : []), ...dialogue].join('\n')
}

// The message of the whole spread. The question stays on its strip of paper
// and every card is read in its own panel, so none of them is repeated here.
export function Message({ question, result, deckName, spread, picked, close, visit, retry, revise, settle, settings, thread, discuss, history, saveCurrent }) {
  const { deck } = useContext(ReadingTools)
  const [tab, go] = useState('message')
  const single = picked.length === 1
  const groups = result.reading?.relaciones
  const answers = result.reading?.contexto || []
  const saved = history.savedId && !history.error
  const real = result.by === byHand
  const written = result.by !== basic && !real
  const share = { ...messageShare(result.text || '', result.reading), complete: () => transcript({ question, answers, deckName, spread, picked, result, thread }) }
  const tabs = [['message', 'Mensaje'], ...(single ? [] : [['cards', 'Cartas']]), ...(groups?.length ? [['links', 'Relaciones']] : [])]
  return <Dialog title="Su mensaje" kind="side" name="message" close={close}
    status={result.loading ? (result.searching ? 'Busco cómo se relacionan sus cartas…' : result.text ? 'Escribiendo…' : 'Leyendo sus cartas…')
      : real ? byHand : written ? 'Escrito por Jess con IA' : 'Compuesto en su dispositivo, sin IA'}
    footer={result.loading ? <button type="button" className="secondary" onClick={settle}><Square size={13} fill="currentColor"/>Detener y leer sin IA</button>
      : <button type="button" className="primary" onClick={discuss}><MessagesSquare size={17}/>{thread.turns.length || thread.pending || thread.draft ? 'Seguir conversando' : 'Preguntar más'}</button>}>
    <p className="asked" data-no-quote="">{question}</p>
    {result.loading ? result.text ? <Prose text={result.text} live/> : <>
      <div className="writing" aria-hidden="true"><i/><i/><i/><i/></div>
      {result.waiting && <div className="note" role="status">{result.waiting}</div>}
    </> : <>
      {tabs.length > 1 && <Tabs label="Partes del mensaje" value={tab} change={go} options={tabs}/>}
      <div hidden={tab !== 'message'}>
        {result.issue && (retry || result.notesChanged) && <Trouble issue={result.issue} settings={settings} retry={result.notesChanged ? null : retry}>{written ? 'Conservo el mensaje anterior.' : 'Mientras tanto, esta es la lectura sin IA.'}</Trouble>}
        {result.settled && retry && <div className="note" role="status">Esta es la versión sin IA.
          <div className="note-actions"><button type="button" className="text-button" onClick={retry}>Pedírsela a Jess</button></div>
        </div>}
        {written && result.reading?.balanza && <p className="note">{result.reading.balanza}</p>}
        <Prose text={result.text}/>
        {written && result.reading?.crucesTratado?.length > 0 && <details className="symbol-notes">
          <summary>Conexiones del tratado detectadas ({result.reading.crucesTratado.length})</summary>
          {result.reading.crucesTratado.map((link, i) => <p key={i}><strong>{link.desde} + {link.con.join(', ')}</strong> ({link.donde}): {link.texto}</p>)}
        </details>}
        {spread.oracleMethod && result.revealed && result.revealed < spread.positions.length && (() => {
          const rows = Math.floor(result.revealed / 7)
          const extra = result.revealed % 7
          const scope = rows === 1 && !extra ? 'la primera línea de 6'
            : `${rows === 1 ? 'la primera línea' : `las primeras ${rows} de 6 líneas`}${extra ? ` y ${extra} ${extra === 1 ? 'carta' : 'cartas'} de la línea ${rows + 1}` : ''}${result.revealed > 7 ? ' junto con sus columnas verticales' : ''}`
          return <p className="note">
            Jess integró {scope}. Cierre este mensaje para seguir descubriendo y completarlo con las líneas siguientes.
          </p>
        })()}
        {result.notesChanged && <div className="note" role="status">
          Cambió sus notas después de recibir este mensaje.
          <div className="note-actions"><button type="button" className="text-button" disabled={!!thread.pending} onClick={revise}>Actualizar el mensaje</button></div>
        </div>}
        {result.memory && <p className="meta">{result.memory}</p>}
        {history.error && <p role="alert">{history.error}</p>}
        <div className="answer-actions">
          <button type="button" className="chip" disabled={saved} onClick={saveCurrent}>{saved ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>}{saved ? 'Guardada en el historial' : 'Guardar'}</button>
          <ShareButton item={share} className="chip"><Share2 size={16}/>Compartir</ShareButton>
        </div>
      </div>
      {!single && <div hidden={tab !== 'cards'}>
        <p className="meta">{deckName} · {spread.name}</p>
        {result.reading?.patrones && <p>{result.reading.patrones}</p>}
        <ul className="drawn">{picked.map((card, i) => <li key={card.number}><button type="button" onClick={() => visit(i)}>
          <img loading="lazy" src={preview(card.image)} alt="" className={card.inverted ? 'inverse' : ''}/>
          <span>{spread.positions[i]}<strong>{card.title}</strong>{card.inverted && 'Invertida'}</span><ChevronRight size={18}/>
        </button></li>)}</ul>
        {(!spread.oracleMethod || !result.revealed || result.revealed === spread.positions.length) &&
          <ShareButton item={spreadShare(deck, spread, picked)} className="chip"><Share2 size={16}/>Compartir la tirada</ShareButton>}
      </div>}
      {!!groups?.length && <div hidden={tab !== 'links'}>
        <Connections cards={picked} spread={spread} question={withContext(question, answers)} groups={highlights(result.reading, { hits: result.hits })}/>
      </div>}
    </>}
  </Dialog>
}
