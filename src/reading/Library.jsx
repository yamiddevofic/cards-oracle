import { useState } from 'react'
import { ChevronDown, Info, Layers, RotateCw, Search } from 'lucide-react'
import { DECK_OPTIONS } from '../constants/decks'
import { Dialog, Tabs } from '../shell/Dialog'
import { longest } from '../shell/words'
import { ShareIcon } from '../sharing/ShareIcon'
import { cardShare } from '../sharing/links'
import { byReference, catalogueNames } from './catalogue'
import { decks } from './decks'
import { isScan, preview } from './artwork'
import { cardTerms, combinations } from './combinations'
import { freeSpread } from './spreads'
import Connections from './Connections'
import DeckGuide from './DeckGuide'
import { CardSummary } from './Insight'
import Meaning, { CardTitle } from './Meaning'
import PersonalNote from './PersonalNote'
import Correspondences from '../atlas/Correspondences'

export function DeckSelect({ deck, change }) {
  return <label className="deck-picker">
    <Layers size={17}/><span>{DECK_OPTIONS.find(d => d.value === deck).label}</span><ChevronDown size={15}/>
    <select aria-label="Mazo" value={deck === 'fenestra' ? 'rider-waite' : deck} onChange={e => change(e.target.value)}>
      {DECK_OPTIONS.filter(d => !d.hidden).map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
    </select>
  </label>
}

// `start` opens it at some cards of a deck: { deck, ids }, negative if reversed.
export default function Library({ deck, start, close, learn }) {
  const refs = (start?.ids || []).map(n => Math.abs(n) + (n < 0 ? 'i' : ''))
  const [tab, go] = useState(refs.length > 1 ? 'combine' : 'explore')
  const [current, change] = useState(start?.deck || deck)
  const [filter, search] = useState('')
  const [chosen, mix] = useState(refs.length > 1 ? refs : [])
  const [suit, choose] = useState('')
  const [selected, open] = useState(() => refs.length === 1 ? byReference(decks[start.deck], refs[0]) : null)
  const [topic, setTopic] = useState('')
  const all = decks[current]
  const suits = [...new Set(all.map(c => c.suit).filter(Boolean))]
  const term = filter.trim().toLowerCase()
  const inputs = term.split(',').map(s => s.trim()).filter(Boolean)
  const combining = tab === 'combine'
  // A list of references typed in the search goes straight to the reading.
  const listed = inputs.length > 1 ? inputs.map(s => byReference(all, s)).filter(Boolean) : []
  const cards = (/^\d+[di]?$/.test(term) ? [byReference(all, term)].filter(Boolean)
    : listed.length ? listed : all.filter(c => !term || catalogueNames(c).some(t => cardTerms(t).includes(cardTerms(term)))))
    .filter(c => !suit || c.suit === suit)
  const group = chosen.map(ref => byReference(all, ref)).filter(Boolean)
  const ready = combining && group.length > 1
  const groups = ready ? combinations(group, freeSpread(group.length), topic) : []
  const share = selected && cardShare(current, selected)
  const reference = c => c.number + (c.inverted ? 'i' : '')

  function type(value) {
    search(value)
    const refs = value.split(',').map(s => s.trim()).filter(Boolean)
    const found = refs.map(s => byReference(all, s)).filter(Boolean)
    if (refs.length < 2 || refs.length > 3 || found.length !== refs.length || new Set(found.map(c => c.number)).size !== refs.length) return
    mix(found.map(reference))
    go('combine')
  }
  function toggle(c) {
    if (!combining) return open(c)
    mix(old => old.some(ref => parseInt(ref) === c.number) ? old.filter(ref => parseInt(ref) !== c.number)
      : old.length === 3 ? old : [...old, reference(c)])
  }
  function flip() {
    const flipped = { ...selected, inverted: !selected.inverted }
    open(flipped)
    // Update only the comparison. The real draw is never mutated.
    mix(old => old.map(ref => parseInt(ref) === flipped.number ? reference(flipped) : ref))
  }
  const count = combining && chosen.length
  return <>
    <Dialog title="Biblioteca de cartas" kind="wide" name="library" close={close}>
      {(current === 'rider-waite' || current === 'fenestra') && <div className="rider-library-variants" role="group" aria-label="Ilustración de Rider-Waite-Smith">
        {[['rider-waite', 'Tradicional'], ['fenestra', 'Fenestra']].map(([id, label]) => <button key={id} type="button" className="chip" aria-pressed={current === id}
          onClick={() => { change(id); choose(''); search(''); mix([]) }}><img src={preview(decks[id][0].image)} alt="" width="26" height="45"/>{label}</button>)}
      </div>}
      <div className="filters">
        <DeckSelect deck={current} change={v => { change(v); choose(''); search(''); mix([]) }}/>
        {learn && <button type="button" className="chip" aria-label="Historia del mazo" onClick={() => learn(current)}><Info size={15}/>Historia</button>}
        <label className="search"><Search size={17}/>
          <input type="search" value={filter} onChange={e => type(e.target.value)}
            placeholder={current === 'symbolon' ? 'Carta, signo o planeta' : 'Nombre o número'} aria-label="Buscar cartas"/></label>
        {suits.length > 0 && <select className="field" aria-label="Palo" value={suit} onChange={e => choose(e.target.value)}>
          <option value="">Todos los palos</option>
          {suits.map(s => <option key={s} value={s}>{s}</option>)}
        </select>}
      </div>
      <Tabs label="Biblioteca" value={tab} change={go} options={[['explore', 'Explorar'], ['combine', 'Combinar']]}/>
        {combining && <p className="lead" role="status">{count > 1 ? 'Toque una carta de la lectura para ampliarla o girarla.' :
          count ? 'Elija una o dos cartas más.' : 'Toque dos o tres cartas para leerlas juntas.'}
          {count > 0 && <button type="button" className="text-button" onClick={() => mix([])}>Empezar otra vez</button>}
          {count > 1 && <button type="button" className="text-button" onClick={() => mix(old => [...old].reverse())}>Invertir el orden</button>}</p>}
        {ready && <div className="combination">
          <input className="field" value={topic} onChange={e => setTopic(e.target.value)} maxLength={400}
            placeholder="Probar con una pregunta (opcional)" aria-label="Pregunta para esta combinación"/>
          <Connections key={current + chosen} cards={group} library={current} groups={groups} question={topic} inspect={i => open(group[i])}/>
        </div>}
        <div className="catalog">
          {cards.map(c => {
            const order = combining ? chosen.findIndex(ref => parseInt(ref) === c.number) : -1
            return <button key={c.number} type="button" onClick={() => toggle(c)} aria-pressed={combining ? order >= 0 : undefined}>
              <span className="print"><img loading="lazy" decoding="async" className={c.inverted ? 'inverse' : ''} src={preview(c.image)}
                srcSet={isScan(c.image) ? preview(c.image) + ' 280w, ' + c.image + ' 816w' : undefined} sizes="auto, 140px" alt=""/>
                {order >= 0 && <b>{order + 1}</b>}</span>
              <span className="print-name" style={{ '--word': longest(c.guide?.title || c.title) }}>{c.guide?.title || c.title}</span>
            </button>
          })}
        </div>
        {!cards.length && <p className="empty">No se encontraron cartas.</p>}
    </Dialog>
    {selected && <Dialog title={selected.guide ? 'Carta ' + selected.number : selected.title} kind={selected.guide ? 'wide' : 'card'} name="card-sheet" close={() => open(null)} quote={share}
      heading={!!selected.guide} tools={<ShareIcon item={share}/>}>
      {selected.guide ? <DeckGuide card={selected} cards={[selected]} index={0} library={current} flip={selected.reversed ? flip : undefined}
        summary={<CardSummary cards={[selected]} library={current} question={ready ? topic : ''}/>}/> : <>
        <img className={'sheet-art' + (selected.inverted ? ' inverse' : '')} src={selected.image} alt=""/>
        <CardTitle card={selected}/>
        {selected.reversed && <button type="button" className="chip" onClick={flip}><RotateCw size={15}/>Ver {selected.inverted ? 'al derecho' : 'invertida'}</button>}
        <CardSummary cards={[selected]} library={current} question={ready ? topic : ''}/>
        <Meaning card={selected} library={current} question={ready ? topic : ''}/>
        <Correspondences card={selected}/>
        <PersonalNote key={selected.title + Boolean(selected.inverted)} cards={[selected]} indices={[0]} library={current}/>
      </>}
    </Dialog>}
  </>
}
