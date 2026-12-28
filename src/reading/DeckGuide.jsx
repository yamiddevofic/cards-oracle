import { useId, useRef, useState } from 'react'
import { Expand, RotateCw, X } from 'lucide-react'
import { aspects, correspondence, domains, kierSources, levels, symbolonSources, variation } from './guides'
import { face } from './decks'
import PersonalNote from './PersonalNote'
import { planetNamed } from '../lore/planets'
import Correspondences from '../atlas/Correspondences'
import { Tabs } from '../shell/Dialog'

function Corners({ card, choose, level }) {
  const { actors } = card.guide
  // Each pair occupies one column. On the twelve single-character prints
  // the two glyphs are diagonally opposed and alternate sides.
  return actors.flatMap((actor, i) => ['sign', 'planet'].map((kind, j) => {
    const right = actors.length === 1 ? (card.number + j) % 2 : i
    return <button type="button" key={actor.sign + kind} aria-pressed={level === i}
      className={'glyph ' + (right ? 'right' : 'left') + (j ? ' bottom' : ' top')}
      aria-label={actor[kind] + ' · ' + actor.role} title={actor[kind] + ' · ' + actor.role}
      onClick={() => choose(i)}/>
  }))
}

function Illustration({ card, level, choose, flip }) {
  const zoom = useRef(null)
  const { guide, image, inverted } = card
  const [straight, straighten] = useState(false)
  // The complete overlay rotates with the art. The bottom of a reversed
  // card is still the printed upper, spiritual plane.
  const edges = [0, guide.upper, guide.lower, 640]
  return <div className="guide-art">
    <div className={'guide-print' + (inverted ? ' inverse' : '')}>
      <img src={image} alt={guide.title} draggable="false"/>
      {guide.planes ? levels.map((name, i) => <button key={name} type="button"
        aria-label={'Ver plano ' + name.toLowerCase()} aria-pressed={level === i}
        style={{ top: edges[i] / 6.4 + '%', bottom: (640 - edges[i + 1]) / 6.4 + '%' }}
        onClick={() => choose(i)}/>) :
        <>
          <button className="expand-symbolon" aria-label="Examinar la escena" onClick={() => zoom.current.showModal()}/>
          <Corners {...{ card, choose, level }}/>
        </>}
    </div>
    <div className="guide-controls">
      <button type="button" className="chip" onClick={() => zoom.current.showModal()} aria-label="Ampliar imagen"><Expand size={15}/>Ampliar</button>
      {flip && <button type="button" className="chip" onClick={flip}><RotateCw size={15}/>Ver {inverted ? 'al derecho' : 'invertida'}</button>}
    </div>
    <dialog ref={zoom} className="print-zoom" aria-label={'Ampliación de ' + guide.title}
      onClick={e => { if (e.target === e.currentTarget) zoom.current.close() }}>
      <button type="button" className="icon close" aria-label="Cerrar ampliación" onClick={() => zoom.current.close()}><X size={19}/></button>
      <button className="zoom-card" aria-label="Reducir imagen" onClick={() => zoom.current.close()}>
        <img src={image} alt={guide.title} className={inverted && !straight ? 'inverse' : ''}/>
      </button>
      {inverted && <button className="chip upright-print" onClick={() => straighten(!straight)}>
        <RotateCw size={15}/>{straight ? 'Mostrar como salió' : 'Enderezar solo la imagen'}
      </button>}
    </dialog>
  </div>
}

function Planes({ guide, inverted, level, choose }) {
  const id = useId()
  return <div className="planes">
    {inverted && <p className="meta">La lámina está invertida. Su plano superior se ve abajo.</p>}
    {guide.planes.map(({ sign, reading }, i) => <div key={sign} className="plane">
      <button type="button" aria-expanded={level === i} aria-controls={id + i} onClick={() => choose(i)}>
        <svg aria-hidden="true" viewBox="0 0 20 32" width="19" height="30">
          <rect x="1" y="1" width="18" height="30" rx="4" fill="none" stroke="currentColor"/>
          <path d="M1 9h18M1 23h18" stroke="currentColor"/>
          <rect x="3" y={[3,11,25][i]} width="14" height={i === 1 ? 10 : 4} rx="1" fill="currentColor"/>
        </svg>
        <span><b>{levels[i]}</b> · {domains[i]}<em>{sign}</em></span>
        <span aria-hidden="true">{level === i ? '−' : '+'}</span>
      </button>
      <p id={id + i} hidden={level !== i}>{reading}</p>
    </div>)}
  </div>
}

function Scene({ guide, level, choose }) {
  return <>
    <div className="characters">
      {guide.actors.map((actor, i) => <div key={actor.sign}>
        <button type="button" aria-pressed={level === i} onClick={() => choose(i)}>
          <b>{actor.role}</b><span>{actor.sign} · {actor.planet}</span>
        </button>
        <p>{actor.value}</p>
        {level === i && <p className="actor-planet"><strong>{actor.planet}. </strong>{planetNamed(actor.planet)?.about}</p>}
      </div>)}
    </div>
    <p className="meta">Toque un personaje para ver en la carta dónde están su signo y su planeta, y qué significa ese planeta.</p>
    <p>{guide.scene}</p>
    <p>{guide.symbol}</p>
  </>
}

function GuideSources({ card }) {
  const kier = card.tradition === 'kier'
  const { guide, number } = card
  const { key, letter, calculation } = kier ? correspondence(number) : {}
  return <div className="guide-references">
    {kier ? <>
      <h3>Al pie de la lámina</h3>
      <p>{guide.imprint}{letter && <> · <bdi lang="he">{letter}</bdi></>}</p>
      <p>{number <= 22 ? 'El pie asocia el signo y el planeta de la izquierda con la letra hebrea y el número de la derecha.' :
        'El ' + number + ' identifica la carta. Al otro lado, junto a la letra, el ' + guide.imprint.split(' · ').at(-1) +
        ' es la suma de sus cifras reducida a un dígito. Los arcanos menores de Kier forman una serie continua del 23 al 78.'}</p>
      {calculation && <p className="guide-sum">{calculation}</p>}
      {variation[number] && <p>{variation[number]}</p>}
      <h3>Tradición de Kier</h3>
      {key && <p>{key}.</p>}
      <p>Iglesias Janeiro estudia los planos espiritual, mental y físico. En la lectura personal de Rovira corresponden al pensamiento, al afecto y la voluntad, y a la experiencia corporal.</p>
      <p>El principio sigue la lección XII. Las imágenes son las de este mazo. El comentario de cada zona y las dos orientaciones son interpretaciones de La Mesa Roja.</p>
    </> : <>
      <h3>El juego del recuerdo</h3>
      <p>Peter Orban e Ingrid Zinnel proponen reconocer personajes de la vida interior en las ilustraciones de Thea Weller. Doce personajes se asocian a los signos del zodiaco y otras 66 cartas los reúnen en parejas.</p>
      <p>Arriba se leen los signos y abajo sus planetas. El número solo sirve para encontrar la carta en la biblioteca. El problema, el camino y el resultado son tres maneras de mirar la misma escena.</p>
      {guide.actors.some(a => a.sign === 'Escorpio') && <p>En esta edición el símbolo de Plutón, asociado a Escorpio, parece una luna doble. La Luna de Cáncer tiene una sola línea curva en el interior.</p>}
      <p>Los comentarios de las imágenes y sus aplicaciones son interpretaciones de La Mesa Roja a partir de este método.</p>
    </>}
    <div>{(kier ? kierSources : symbolonSources).map(([label, href]) =>
      <a key={href} href={href} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>
  </div>
}

// `titled` is for a panel that already has the name of the card at the top.
export default function DeckGuide({ titled, card, cards, index, library, context, summary, flip }) {
  const [tab, select] = useState('image')
  const { guide, number, inverted } = card
  const kier = card.tradition === 'kier'
  const [level, setLevel] = useState(kier ? 1 : -1)
  const options = [
    ['image', kier ? 'Los tres planos' : 'La escena'],
    ['meaning', kier ? 'Dos sentidos' : 'Tres lecturas'],
    ...(context ? [['group', 'Vecinas']] : []),
    ['sources', 'Tradición'],
  ]
  function choose(i) {
    setLevel(tab === 'image' && i === level ? -1 : i)
    select('image')
  }
  return <div className="deck-guide">
    <Illustration key={Boolean(inverted)} {...{ card, choose, flip }} level={tab === 'image' ? level : -1}/>
    <div className="guide-body">
      <div className="guide-heading">
        <small>{kier ? 'Kier · ' + (number <= 22 ? 'Mayor' : 'Menor') : 'Symbolon'} {number}
          {kier && (inverted ? ' · Invertida' : ' · Al derecho')}</small>
        {!titled && <h3>{guide.title}</h3>}
        <span>{kier ? guide.principle : guide.actors.map(a => a.sign).join(' · ')}</span>
      </div>
      <p className="lead">{kier ? face(card).meaning : guide.theme}</p>
      {summary}
      <Tabs label="Detalle de la carta" options={options} value={tab} change={select}/>
      {tab === 'image' && (kier ? <Planes {...{ guide, level, inverted, choose }}/> : <Scene {...{ guide, level, choose }}/>)}
      {tab === 'meaning' && <div className="guide-views">
        {(kier ? [guide.upright, guide.reversed] : guide.views).map((view, i) =>
          <div key={i} aria-current={kier && Boolean(i) === Boolean(inverted) || undefined}>
            <h3>{(kier ? ['Al derecho', 'Invertida'] : aspects)[i]}</h3><p>{view}</p>
          </div>)}
      </div>}
      {tab === 'sources' && <GuideSources card={card}/>}
      {context && <div hidden={tab !== 'group'}>{context}</div>}
      <Correspondences card={card}/>
      <PersonalNote key={Boolean(inverted)} cards={cards} indices={[index]} library={library}/>
    </div>
  </div>
}
