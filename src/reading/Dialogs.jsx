import { useContext, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Check, ChevronDown, Copy, Expand, Layers, MessagesSquare, RotateCw, X } from 'lucide-react'
import { DECK_OPTIONS } from '../constants/decks'
import { decks, face } from './decks'
import { backs } from './backs'
import { isScan, originalScan, preview } from './artwork'
import { association } from './traditions'
import { cardTerms, combinations } from './combinations'
import { around, highlights } from './readingContext'
import { freeSpread } from './spreads'
import Connections from './Connections'
import DeckGuide from './DeckGuide'
import PersonalNote from './PersonalNote'
import { personalText } from './personal'
import { traditionalMeaning } from './heritage'
import { withContext } from './intake'
import { ReadingTools } from './readingTools'

export function DeckSelect({ deck, change }) {
  return <label className="deck-picker">
    <Layers size={17}/>{DECK_OPTIONS.find(d => d.value === deck).label}<ChevronDown size={15}/>
    <select aria-label="Mazo" value={deck} onChange={e => change(e.target.value)}>
      {DECK_OPTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
    </select>
  </label>
}

export function Dialog({ title, close, children, wide }) {
  const ref = useRef()
  useEffect(() => {
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={ref} className={wide ? 'wide' : ''} aria-label={title}
    onCancel={e => { if (e.target === ref.current) { e.preventDefault(); close() } }}
    onClick={e => { if (e.target === ref.current) close() }}>
    <section>
      <button type="button" className="icon close" aria-label="Cerrar" onClick={close}><X/></button>
      {children}
    </section>
  </dialog>
}

const references = {
  waite: ['A. E. Waite', 'https://www.globalgreyebooks.com/online-ebooks/arthur-edward-waite_pictorial-key-to-the-tarot_complete-text.html'],
  order: ['Book T · Golden Dawn', 'https://www.mr-kaplan.com/Library/Mathers/Book-T.html'],
  bunning: ['Joan Bunning', 'https://www.learntarot.com/less3.htm'],
  emperor: ['Joan Bunning · El Emperador', 'https://www.learntarot.com/maj04.htm'],
  spanish: ['Antonio Peralta Gil · Los palos', 'https://elreydecopas.com/wp-content/uploads/2021/11/La-baraja-espanola-su-interpretacion.pdf#page=22'],
  course: ['Curso de cartomancia', 'https://elreydecopas.com/wp-content/uploads/2021/07/curso_iniciatico_de_cartomancia_con_baraja_espanola_VF.pdf#page=70'],
}

function Meaning({ card, question = '', cards, index, library }) {
  const info = face(card)
  const symbol = association(card, question)
  const tradition = traditionalMeaning(card)
  const personal = <PersonalNote key={card.title + Boolean(card.inverted)} cards={cards} indices={[index]} library={library}/>
  if (card.guide) return <>{personal}<p>{info.meaning}</p></>
  const original = <>
    {info.keys && !info.meaning.startsWith(info.keys) && <p className="keywords">{info.keys}</p>}
    <p>{info.meaning}</p>
  </>
  if (!symbol) return <>{personal}{original}</>
  const spanish = symbol.kind === 'spanish'
  const sources = spanish ? ['spanish', 'course'] : symbol.rank ? ['waite', 'order', 'bunning'] : ['waite']
  if (symbol.numeral === 'IV') sources.push('emperor')
  return <>
    {tradition && <div className="tradition">
      <a href={tradition.href} target="_blank" rel="noreferrer">Lectura tradicional · {tradition.author} ↗</a>
      <p>{tradition.note}</p>
    </div>}
    {personal}
    {spanish ? <>{tradition?.action && <p>{tradition.action}</p>}{original}</> : <>
      <div className="symbol-caption">
        <span>{symbol.label}</span>
        {symbol.rank && <><i aria-hidden="true">✦</i><span>{symbol.rank} · {symbol.theme}</span></>}
      </div>
      <p>{symbol.image || symbol.idea[0].toUpperCase() + symbol.idea.slice(1) + '.'} {symbol.step}</p>
    </>}
    <details className="symbol-notes">
      <summary>{spanish ? 'El palo de ' + symbol.name : 'Símbolos, significado y fuentes'}</summary>
      {symbol.image && <p>Una lectura actual pone el acento en {symbol.idea}.</p>}
      {symbol.rank && <p>El palo de {symbol.name} se asocia con {symbol.field}. {symbol.note}</p>}
      {symbol.numeral === 'IV' && <p>El padre puede representar a quien protege y pone límites. También puede hablar de tu manera de ejercer la autoridad.</p>}
      {symbol.numeral === 'III' && <p>La madre simboliza la capacidad de cuidar, nutrir y dar forma a lo que está creciendo.</p>}
      {spanish ? <p>{symbol.note}</p> : original}
      <div className="sources">{sources.map(key => {
        const [text, link] = references[key]
        return <a key={key} href={link} target="_blank" rel="noreferrer">{text}</a>
      })}
        {symbol.image && <a href={originalScan(card)} target="_blank" rel="noreferrer">Original de 1909</a>}
        {library === 'fenestra' && <a href={backs.fenestra} target="_blank" rel="noreferrer">Dorso original de Fenestra · Chatriya Hemharnvibul</a>}
      </div>
    </details>
  </>
}

function Detail({ card, context, cards, index, library, question, children, flip }) {
  const [zoom, setZoom] = useState(false)
  if (card.guide) return <>
    <DeckGuide {...{ card, context, cards, index, library, flip }}/>
    {children}
  </>
  return <>
    <button aria-label={zoom ? 'Reducir imagen' : 'Ampliar imagen'} className={'art ' + (zoom ? 'zoom' : '')} onClick={() => setZoom(!zoom)}>
      <img src={card.image} alt={card.title} className={card.inverted ? 'inverse' : ''}/><Expand size={17}/>
    </button>
    <h2>{card.title}</h2>
    {card.reversed && <small>{card.inverted ? 'Invertida' : 'Al derecho'}</small>}
    {context}
    <Meaning {...{ card, cards, index, library, question }}/>
    {children}
  </>
}

export function Study({ index, spread, picked, revealed, question, inspect, close, finish }) {
  const next = picked.findIndex((_, i) => !revealed.includes(i))
  const target = index + 1 < picked.length ? index + 1 : next
  const groups = around(combinations(picked, spread, question, revealed), index)
  return <Dialog key={index} title={spread.positions[index]} close={close}>
    <small>{index + 1} / {picked.length} · {spread.positions[index]}</small>
    <Detail card={picked[index]} cards={picked} {...{ index, question }}
      context={<Connections cards={picked} focus={index} {...{ spread, groups, inspect, question }}/>}>
      <blockquote>{spread.prompts[index]}</blockquote>
    </Detail>
    <div className="actions">
      {index > 0 && <button className="icon" aria-label="Carta anterior" onClick={() => inspect(index - 1)}><ArrowLeft/></button>}
      <button className="primary" onClick={() => target < 0 ? finish() : inspect(target)}>
        {target < 0 ? 'Mensaje final' : 'Siguiente carta'}<ArrowRight size={18}/>
      </button>
    </div>
    <button className="subtle" onClick={close}>Volver a la mesa</button>
  </Dialog>
}

function catalogueNames(card) {
  const { title, guide, number } = card
  if (!guide) return [title]
  if (guide.planes) return [title, guide.principle, guide.imprint]
  const alias = { 4: 'El Niño', 5: 'El Padre', 20: 'Mnemósine', 71: 'Phoenix', 75: 'La Pitonisa' }
  return [title, alias[number], ...guide.actors.flatMap(a => [a.role, a.sign, a.planet, a.sign + ' ' + a.planet])]
    .filter(Boolean)
}

function byReference(all, input) {
  const match = input.trim().match(/^(\d+)([di]?)$/)
  if (match) {
    const c = all.find(c => c.number === Number(match[1]) ||
      (Number(match[1]) === 0 && c.tradition === 'waite' && c.title === 'El Loco'))
    return c && { ...c, inverted: !!c.reversed && match[2] === 'i' }
  }
  const title = text => cardTerms(text).replace(/^(el|la|los|las) /, '')
  const name = title(input)
  const direct = all.find(c => title(c.title) === name)
  if (direct) return direct
  // Search by sign or character only if it identifies one of the twelve.
  const people = all.filter(c => c.guide?.actors?.length === 1 && catalogueNames(c).some(t => title(t) === name))
  return people.length === 1 ? people[0] : undefined
}

function MyMeanings({ visit }) {
  const { book } = useContext(ReadingTools)
  const saved = Object.entries(book).reverse()
  const panel = useRef()
  const [expanded, expand] = useState(false)
  if (!saved.length) return null
  return <details ref={panel} className="my-meanings" onToggle={e => expand(e.currentTarget.open)}>
    <summary>Mis significados</summary>
    {expanded && <div>{saved.map(([reference, note]) => {
      const [deck, signed] = reference.split('/')
      const ids = signed.split(',').map(Number)
      const cards = ids.map(n => decks[deck].find(c => c.number === Math.abs(n)))
      const name = DECK_OPTIONS.find(d => d.value === deck).label
      const titles = cards.map((c, i) => (c.guide?.title || c.title) + (ids[i] < 0 ? ' (invertida)' : ''))
      return <button key={reference} type="button" onClick={() => {
        panel.current.open = false
        visit(deck, ids)
      }}>
        <span className="saved-art">{cards.map((card, i) => <img key={card.number} src={preview(card.image)}
          className={ids[i] < 0 ? 'inverse' : ''} loading="lazy" alt=""/>)}</span>
        <span><span>{name}{note.primary && ' · Prioritaria'}</span>
          <strong>{titles.join(' → ')}</strong><em>{note.text}</em></span>
        <ArrowRight size={16}/>
      </button>
    })}</div>}
  </details>
}

export function Library({ deck, close }) {
  const [current, change] = useState(deck)
  const [filter, search] = useState('')
  const [suit, choose] = useState('')
  const [selected, open] = useState(null)
  const [columns, setColumns] = useState(6)
  const [topic, setTopic] = useState('')
  const all = decks[current]
  const suits = [...new Set(all.map(c => c.suit).filter(Boolean))]
  const term = filter.trim().toLowerCase()
  const inputs = term.split(',')
  const cards = (/^\d/.test(term) || inputs.length > 1 ? inputs.map(s => byReference(all, s)).filter(Boolean)
    : all.filter(c => !term || catalogueNames(c).some(t => cardTerms(t).includes(cardTerms(term))))).filter(c => !suit || c.suit === suit)
  const combine = inputs.length >= 2 && inputs.length <= 3 && inputs.length === cards.length &&
    new Set(cards.map(c => c.number)).size === inputs.length
  const groups = combine ? combinations(cards, freeSpread(cards.length), topic) : []
  const focus = selected && cards.findIndex(c => c.number === selected.number)
  function visit(next, ids) {
    const term = ids.map(n => Math.abs(n) + (n < 0 ? 'i' : '')).join(', ')
    change(next)
    choose('')
    setTopic('')
    search(term)
    if (ids.length === 1) open(byReference(decks[next], term))
  }
  function flipPreview() {
    const flipped = { ...selected, inverted: !selected.inverted }
    open(flipped)
    if (combine) {
      // Update only the library query. The real draw is never mutated.
      search(inputs.map((s, i) => i === focus ? flipped.number + (flipped.inverted ? 'i' : '') : s.trim()).join(', '))
    }
  }
  const samples = all[0].tradition === 'waite' ? ['22i, 45', '4, 3, 1', '34, 61, 37']
    : current === 'egipcio' ? ['1, 23, 70', '28i, 47, 58'] : current === 'symbolon' ? ['1, 4, 13', '5, 11, 32']
    : current === 'baraja-espanola' ? ['9, 28, 11', '1, 11, 7'] : current === 'oraculo' ? ['8, 26, 10', '47, 66, 49'] : ['1, 2, 3']
  return <>
    <Dialog title="Biblioteca de cartas" wide close={close}>
      <h2>Biblioteca de cartas</h2>
      <div className="filters">
        <DeckSelect deck={current} change={v => { change(v); choose(''); search('') }}/>
        <input type="search" value={filter} onChange={e => search(e.target.value)}
          placeholder={current === 'symbolon' ? 'Carta, signo, planeta o número' : 'Nombre o número (1, 2i, 3)'} aria-label="Buscar cartas"/>
        {suits.length > 0 && <select aria-label="Palo" value={suit} onChange={e => choose(e.target.value)}>
          <option value="">Todos los palos</option>
          {suits.map(s => <option key={s} value={s}>{s}</option>)}
        </select>}
        {!combine && <input aria-label="Cartas por fila" type="range" min="3" max="8" value={columns} onChange={e => setColumns(e.target.value)}/>}
      </div>
      <MyMeanings visit={visit}/>
      <p className="connection-hint">{combine ? <>
        {cards.some(c => c.reversed) ? 'Toca una carta para ampliarla o girarla.' : 'Toca una carta para ampliarla.'}
        <button onClick={() => search(inputs.map(s => s.trim()).reverse().join(', '))}>Intercambiar extremos</button>
        <button onClick={() => { search(''); choose('') }}>Ver todo el mazo</button>
      </> : <>
        Combina dos o tres cartas por nombre o número, separadas por comas.
        {samples.map(s => <button key={s} onClick={() => { choose(''); search(s) }}>Probar {s}</button>)}
      </>}
      </p>
      {combine && <input className="library-topic" value={topic} onChange={e => setTopic(e.target.value)} maxLength={400}
        placeholder="Probar con una pregunta (opcional)" aria-label="Pregunta para esta combinación"/>}
      {combine ? <Connections key={current + term} cards={cards} library={current} groups={groups} question={topic}
        inspect={i => open(cards[i])}/> : <div className="catalog" style={{ '--columns': columns }}>
        {cards.map((c, i) => <button key={i} onClick={() => open(c)}>
          <img loading="lazy" decoding="async" className={c.inverted ? 'inverse' : ''} src={preview(c.image)}
            srcSet={isScan(c.image) ? preview(c.image) + ' 280w, ' + c.image + ' 816w' : undefined}
            sizes="auto, 140px" alt=""/>{c.number} · {c.guide?.title || c.title}
        </button>)}
      </div>}
      {!cards.length && <p>No se encontraron cartas.</p>}
    </Dialog>
    {selected && <Dialog title={selected.title} close={() => open(null)}>
      <Detail card={selected} cards={[selected]} index={0} library={current} question={combine ? topic : ''}
        flip={selected.reversed ? flipPreview : undefined}
        context={selected.guide && combine && <Connections key={term} cards={cards} focus={focus} groups={groups} library={current} question={topic}/>}/>
      {!selected.guide && selected.reversed && <button className="subtle" onClick={flipPreview}><RotateCw size={16}/>Ver {selected.inverted ? 'al derecho' : 'invertida'}</button>}
      {!selected.guide && combine && <Connections key={term} cards={cards} focus={focus} groups={groups} library={current} question={topic}/>}
    </Dialog>}
  </>
}

function MessageCard({ card, deckName, groups, cards, spread, focus, question }) {
  const [expanded, setExpanded] = useState(false)
  const [study, inspect] = useState(false)
  return <details className="message-card" onToggle={e => setExpanded(e.currentTarget.open)}>
    <summary>
      <img loading="lazy" src={preview(card.image)} alt="" className={card.inverted ? 'inverse' : ''}/>
      <span><strong>{card.title}</strong>{deckName}{card.reversed && (card.inverted ? ' · Invertida' : ' · Al derecho')}</span>
      <ChevronDown size={18}/>
    </summary>
    {expanded && card.guide && <button className="expand-guide" onClick={() => inspect(true)}>
      <Expand size={15}/>{card.guide.planes ? 'Explorar los tres planos' : 'Explorar los símbolos'}
    </button>}
    {study && <Dialog title={card.title} close={() => inspect(false)}>
      <DeckGuide card={card} cards={cards} index={focus}/>
    </Dialog>}
    {expanded && groups && <Connections cards={cards} groups={around(groups, focus)} {...{ focus, spread, question }}/>}
    {expanded && <Meaning card={card} cards={cards} index={focus} question={question}/>}
  </details>
}

export function Message({ question, result, deckName, spread, picked, close, restart, retry, revise, settings, thread, discuss, history, saveCurrent, viewHistory }) {
  const [copied, setCopied] = useState(false)
  const single = picked.length === 1
  const groups = result.reading?.relaciones
  const answers = result.reading?.contexto || []
  const subject = withContext(question, answers)
  const saved = history.savedId && !history.error
  const list = picked.map((c, i) => (single ? '' : spread.positions[i] + ' — ') + c.title +
    (c.reversed ? (c.inverted ? ' (invertida)' : ' (al derecho)') : ''))
  async function copy() {
    try {
      const dialogue = thread.turns.flatMap(turn => [
        '', turn.focus == null ? 'Tu duda' : 'Tu duda sobre ' + list[turn.focus], turn.question, turn.by, turn.answer,
      ])
      const notes = personalText(result.reading?.notas, picked)
      await navigator.clipboard.writeText([question, ...answers.flatMap(r => [r.prompt, r.answer]), deckName + ' · ' + spread.name, ...list, '', result.text,
        ...(notes.length ? ['', 'Mis interpretaciones', ...notes] : []), ...dialogue].join('\n'))
      setCopied(true)
    } catch { setCopied('error') }
  }
  return <Dialog title="Mensaje final" close={close}>
    <div className="message-bookmark" aria-live="polite">
      {!result.loading && <button className="save-reading" onClick={saved ? viewHistory : saveCurrent}>
        {saved ? <><BookmarkCheck size={17}/>Guardada · Ver historial</> : <><Bookmark size={17}/>Guardar en historial</>}
      </button>}
    </div>
    {history.error && <p role="alert">{history.error}</p>}
    <small>{!single && deckName + ' · '}{spread.name} · {picked.length} {single ? 'carta' : 'cartas'}</small>
    <h2>Mensaje final</h2>
    <blockquote>{question}</blockquote>
    {!!answers.length && <details className="reading-context">
      <summary>Contexto de tu consulta</summary>
      {answers.map(({ prompt, answer }, i) => <p key={i}><b>{prompt}</b>{answer}</p>)}
    </details>}
    {single && <MessageCard card={picked[0]} deckName={deckName} cards={picked} focus={0} question={subject}/>}
    {result.loading ? <div><p className="answer streaming">{result.text}</p>
      <p role="status">{result.searching ? 'Buscando combinaciones en esta tirada…' : result.by + ' está interpretando la tirada…'}</p>
    </div> :
      <>
        {result.error && (retry || result.notesChanged) && <div role="alert">{result.error}
          <div className="message-recovery">
            <button className="subtle" onClick={settings}>Revisar ajustes</button>
            {retry && !result.notesChanged && <button className="subtle" onClick={retry}>Reintentar con IA</button>}
          </div>
        </div>}
        <p className="answer">{result.text}</p>
        {result.notesChanged && <div className="note-revision" role="status">
          Cambiaste tus interpretaciones después de recibir este mensaje. La conversación ya las tiene en cuenta.
          <button disabled={!!thread.pending} onClick={revise}>Actualizar mensaje con mis notas</button>
        </div>}
        {result.memory && <p className="memory-status">{result.memory}</p>}
        {!!groups?.length && <details>
          <summary>Cómo se relacionan las cartas</summary>
          <Connections cards={picked} spread={spread} question={subject} groups={highlights(result.reading, { hits: result.hits })}/>
        </details>}
        {!single && <details><summary>Las {picked.length} cartas de tu tirada</summary>
          {result.reading?.patrones && <p>{result.reading.patrones}</p>}
          {picked.map((card, i) => <MessageCard key={card.number} card={card} deckName={(i + 1) + ' · ' + spread.positions[i]}
            groups={groups} cards={picked} focus={i} spread={spread} question={subject}/>)}
        </details>}
        <p className="caption">{result.by} · Lectura simbólica para reflexionar</p>
        <div className="actions"><button className="icon" onClick={copy} aria-label="Copiar lectura">{copied === true ? <Check/> : <Copy/>}</button>
          <button className="primary" onClick={discuss}><MessagesSquare size={17}/>
            {thread.turns.length || thread.pending || thread.draft ? 'Continuar conversación' : 'Preguntar sobre la tirada'}
          </button></div>
        {copied === 'error' && <p>Selecciona el texto para copiarlo manualmente.</p>}
      </>}
    <div className="message-links">
      <button className="subtle" onClick={close}>Volver a la mesa</button>
      {!result.loading && <><span aria-hidden="true">✦</span><button className="subtle" onClick={restart}>Nueva tirada</button></>}
    </div>
  </Dialog>
}
