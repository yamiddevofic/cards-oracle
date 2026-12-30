import { useState } from 'react'
import { ChevronRight, LayoutGrid, Lightbulb } from 'lucide-react'
import { Dialog, Tabs } from '../shell/Dialog'
import { DECK_OPTIONS } from '../constants/decks'
import { deckStories, storyPath } from '../lore/deckStories'
import { deckLessons } from '../lore/deckLessons'
import { decks } from '../reading/decks'
import { cardName } from '../sharing/links'
import { cover } from '../reading/covers'
import { preview } from '../reading/artwork'
import { ShareIcon } from '../sharing/ShareIcon'
import { AskJess, Sources } from './shared'
import { useTrail } from './useTrail'
import './atlas.css'
import './decks.css'

const labelOf = key => DECK_OPTIONS.find(d => d.value === key)?.label

function Shelf({ open }) {
  return <>
    <p className="lead">Cada mazo tiene su historia: quién lo hizo, de dónde salieron sus dibujos y cómo llegó hasta esta mesa. Toque uno para conocerlo.</p>
    <div className="story-shelf">{DECK_OPTIONS.filter(d => !d.hidden).map(({ value, label }) => <button key={value} type="button" onClick={() => open(value)}>
      <img src={preview(cover(value))} alt="" loading="lazy"/>
      <span><small>{deckStories[value].when}</small><strong>{label}</strong><span>{deckStories[value].lead}</span></span>
    </button>)}</div>
  </>
}

const Picture = ({ picture }) => <figure>
  <img src={picture.src} width={picture.width} height={picture.height} alt={picture.alt}/>
  <figcaption>{picture.caption}<a href={picture.href} target="_blank" rel="noreferrer">{picture.credit}</a></figcaption>
</figure>

// First what it is, how it is put together and one card taken as an example.
function Basics({ deck, seeCards, words }) {
  const { when, lead, facts } = deckStories[deck]
  const { points, groups, tip, example } = deckLessons[deck]
  const all = decks[deck]
  // The card of the box with one at each side, from other parts of the deck.
  const front = cover(deck)
  const [left, right] = [0.3, 0.75].map(at => all[Math.floor(all.length * at)].image)
  return <>
    <header className="story-hero">
      <div className="story-fan" aria-hidden="true">{[left, front, right].map(image => <span key={image}><img src={preview(image)} alt=""/></span>)}</div>
      <div>
        <small>{when}</small>
        <p className="story-lead">{lead}</p>
        <div className="chips">
          <button type="button" className="chip" onClick={() => seeCards(deck)}><LayoutGrid size={15}/>Ver sus {all.length} cartas</button>
          <AskJess title={'Historia de ' + labelOf(deck)} text={words}/>
        </div>
      </div>
    </header>
    <dl className="story-points">{points.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
    <section>
      <h3>Cómo está armado</h3>
      <ul className="story-groups">{groups.map(({ name, count, card, text }) => <li key={name}>
        <img src={preview(all[card].image)} alt=""/>
        <div><strong>{name}</strong><small>{count} cartas</small><p>{text}</p></div>
      </li>)}</ul>
      {tip && <p className="story-tip"><Lightbulb size={18}/>{tip}</p>}
    </section>
    <section className="story-example">
      <div className="story-cards">{example.cards.map(at => <img key={at} src={preview(all[at].image)} alt={'Carta ' + cardName(all[at])}/>)}</div>
      <div className="story-steps">
        <h3>Aprenda a leer una carta</h3>
        <small>{example.title}</small>
        <ol>{example.steps.map(([name, text]) => <li key={name}><strong>{name}</strong><p>{text}</p></li>)}</ol>
      </div>
    </section>
    <dl className="story-facts">{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
  </>
}

const extraPictures = {
  marsella: {
    'Tarocchi Appropriati: jugar con versos': {
      src: '/images/historia/tarocchi-appropriati.webp',
      width: 1280,
      height: 720,
      alt: 'Un joven noble sostiene tres cartas de tarot frente a dos damas en un salón renacentista italiano con mesa cubierta de terciopelo rojo',
      caption: 'Recreación ilustrativa del juego de salón en la Italia del Renacimiento.',
    },
  },
}

// Then what happened, in order, with each picture next to what it shows.
function Past({ deck }) {
  const { chapters, gallery, unknown, sources } = deckStories[deck]
  const { beside } = deckLessons[deck]
  return <>
    <ol className="story-path">{chapters.map(([title, ...text], i) => {
      const pictures = (beside[i] || []).map(at => gallery[at])
      const extra = extraPictures[deck]?.[title]
      return <li key={title} data-pictures={(pictures.length || (extra ? 1 : 0)) || undefined}>
        <div><h3>{title}</h3>{text.map(part => <p key={part}>{part}</p>)}</div>
        {(!!pictures.length || extra) && <div className="story-pictures">
          {pictures.map(picture => <Picture key={picture.src} picture={picture}/>)}
          {extra && <figure className="story-illustration">
            <img src={extra.src} width={extra.width} height={extra.height} alt={extra.alt}/>
            <figcaption>{extra.caption}</figcaption>
          </figure>}
        </div>}
      </li>
    })}</ol>
    {unknown && <p className="note"><strong>Lo que no se sabe. </strong>{unknown}</p>}
    <Sources list={sources}/>
  </>
}

const People = ({ people, deck }) => <div className={deck === 'marsella' ? 'story-people story-people-marsella' : 'story-people'}>{people.map(({ name, life, role, text, picture }) => <article key={name} className={picture ? '' : 'story-person-no-picture'}>
  {picture && <Picture picture={picture}/>}
  <div><h3>{name}</h3><small>{role} · {life}</small><p>{text}</p></div>
</article>)}</div>

// The history of the seven decks, and a page for each one.
export default function Decks({ start = '', close, leave, seeCards }) {
  const { current, back, ...trail } = useTrail(deckStories[start] ? start : '', leave)
  const [part, setPart] = useState('basics')
  const open = key => { trail.open(key); setPart('basics') }
  const turn = key => { trail.turn(key); setPart('basics') }
  const story = deckStories[current]
  const parts = [['basics', 'Lo básico'], ['past', 'Su historia'], ...(story?.people.length ? [['people', 'Las personas']] : [])]
  const after = parts[parts.findIndex(([id]) => id === part) + 1]
  const order = DECK_OPTIONS.filter(d => !d.hidden).map(d => d.value)
  const next = current && order[(order.indexOf(current) + 1) % order.length]
  const share = current && {
    label: 'Compartir esta historia', title: 'Historia de ' + labelOf(current), path: storyPath(current), text: deckStories[current].lead, image: cover(current),
  }
  return <Dialog title={current ? labelOf(current) : 'Historia de los mazos'} status={current ? 'Historia del mazo' : 'De dónde vienen y quién los hizo'} kind="wide" name="atlas" close={close} view={current + part}
    back={back}
    tools={share && <ShareIcon item={share}/>} quote={share || undefined}>
    {current ? <>
      <Tabs label="Partes de la historia" options={parts} value={part} change={setPart}/>
      <div key={current + part} className="deck-story">
        {part === 'basics' && <Basics deck={current} seeCards={seeCards} words={[story.lead, ...story.chapters.flatMap(([, ...text]) => text)].join(' ')}/>}
        {part === 'past' && <Past deck={current}/>}
        {part === 'people' && <People people={story.people} deck={current}/>}
      </div>
      <div className="pager"><span/><button type="button" className="text-button" onClick={() => after ? setPart(after[0]) : turn(next)}>{after ? 'Siguiente: ' + after[1] : 'Otro mazo: ' + labelOf(next)}<ChevronRight size={17}/></button></div>
    </> : <Shelf open={open}/>}
  </Dialog>
}
