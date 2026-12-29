import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Dialog, Tabs } from '../shell/Dialog'
import { axisOf, decansOf, elements, modes, signOf, signs, solarSign, zodiacSources } from '../lore/zodiac'
import { planetList, planetNamed, planetOf, planetSources, ruledBy } from '../lore/planets'
import { astrologyHouseSources } from '../lore/houses'
import { cardsWith, correspondencesOf } from '../lore/correspondences'
import { letterOfPlanet, letterOfSign } from '../lore/letters'
import { drawSky } from '../lore/sky'
import { decks } from '../reading/decks'
import { preview } from '../reading/artwork'
import BirthDate from './BirthDate'
import { Change } from './BirthSheet'
import Glyph from './Glyph'
import { AskJess, Sources, Traits } from './shared'
import { useTrail } from './useTrail'
import './atlas.css'

const plain = glyph => glyph + '\uFE0E'

export function Constellation({ sign, width = 320, height = 210 }) {
  const { points, paths } = drawSky(sign.id, width, height, 26)
  return <svg className="constellation" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={'Constelación de ' + sign.name}>
    {paths.map(line => <polyline key={line} points={line}/>)}
    {points.map(({ x, y, size }, i) => <g key={i} style={{ '--turn': i % 5 }}>
      <circle className="halo" cx={x} cy={y} r={size * 2.6 + 2}/><circle cx={x} cy={y} r={size * 0.8 + 0.9}/>
    </g>)}
  </svg>
}

function Wheel({ open }) {
  return <>
    <p className="lead">El zodiaco divide en doce partes el recorrido del Sol durante el año. Toque un signo para conocerlo.</p>
    <div className="zodiac">{signs.map(sign => <button key={sign.id} type="button" data-element={sign.element} onClick={() => open(sign.id)}>
      <Constellation sign={sign} width={180} height={92}/>
      <span className="zodiac-name"><Glyph sign={sign} size={38}/><span><strong>{sign.name}</strong><small>{elements[sign.element].name}</small></span></span>
      <small>{sign.dates}</small>
    </button>)}</div>
    <Sources list={[...zodiacSources, ...astrologyHouseSources]}/>
  </>
}

function MySign({ open }) {
  const [date, write] = useState('')
  const found = date && solarSign(date)
  return <div className="my-sign">
    <p className="lead">Escriba una fecha y le digo en qué signo estaba el Sol. No se guarda ni se envía.</p>
    <BirthDate value="" change={write}/>
    {found && <div className="my-sign-result" key={found.sign.id} data-element={found.sign.element}>
      <Constellation sign={found.sign}/>
      <Glyph sign={found.sign} size={64}/>
      <h3>{found.sign.name}</h3>
      <p>{found.sign.words.join(' · ')}</p>
      <Change change={found.change}/>
      <div className="chips">
        {(found.change ? [found.change.before, found.change.after] : [found.sign]).map(sign =>
          <button key={sign.id} type="button" className="primary" onClick={() => open(sign.id)}>Conocer {sign.name}<ChevronRight size={17}/></button>)}
      </div>
    </div>}
  </div>
}

const Ruler = ({ planet, kind, open }) => <div><b>{plain(planet.glyph)} {planet.name}</b><small>{kind}</small><p>{planet.about}</p>
  <button type="button" className="text-button" onClick={() => open(planet.id)}>Ver {planet.name}<ChevronRight size={16}/></button></div>

function Planets({ open }) {
  return <>
    <p className="lead">Cada planeta es una parte de la vida: lo que siente, lo que piensa, lo que quiere. El signo dice cómo lo hace. Toque uno para ver qué significa cuando aparece en sus cartas.</p>
    <div className="zodiac planets">{planetList.map(planet => <button key={planet.id} type="button" data-element={planet.element} onClick={() => open(planet.id)}>
      <span className="zodiac-name"><Glyph sign={planet} size={50}/><span><strong>{planet.name}</strong><small>{planet.words.join(' · ')}</small></span></span>
      <span>{planet.about}</span>
    </button>)}</div>
    <p className="meta">La astrología llama planetas también al Sol y a la Luna, porque los vio moverse entre las estrellas.</p>
  </>
}

function Planet({ planet, open, openLore }) {
  const { name, words, essence, light, shadow, card, exalted, day, orbit } = planet
  const ruled = ruledBy(planet)
  const letter = letterOfPlanet(name)
  const carries = found => found.planets.includes(name)
  const waite = cardsWith(decks['rider-waite'], carries)
  const symbolon = cardsWith(decks.symbolon.filter(({ guide }) => guide.actors.length === 1), carries)
  return <div className="lore-page" data-element={planet.element}>
    <header className="planet-hero">
      <Glyph sign={planet} size={104}/>
      <div><h3>{name}</h3><p>{words.join(' · ')}</p></div>
    </header>
    <div className="lore-columns">
      <div>
        <p className="lead">{essence}</p>
        <Traits rows={[['Si aparece en una carta', card], ['Lo bueno', light], ['Lo que puede pesar', shadow]]}/>
        <AskJess title={name} text={name + '. ' + essence}/>
      </div>
      <div className="facts">
        <div><b>Rige a {ruled.map(({ sign }) => sign.name).join(' y ')}</b>
          <p>{ruled.some(({ modern }) => modern) ? 'Es su regente moderno.' : 'Ahí se siente en casa.'}{exalted && ' También está a gusto en ' + exalted.name + ', donde la tradición lo exalta.'}</p>
          <div className="chips">{ruled.map(({ sign }) => <button key={sign.id} type="button" className="chip" onClick={() => open(sign.id)}><Glyph sign={sign} size={26}/>{sign.name}</button>)}</div></div>
        <div><b>Su recorrido</b><p>{orbit}</p></div>
        {day && <div><b>{day}</b><small>Su día de la semana</small></div>}
        {letter && <div><b><bdi lang="he">{letter.glyph}</bdi> {letter.name}</b><small>Letra hebrea en la Golden Dawn</small>
          <button type="button" className="text-button" onClick={() => openLore('khabala', letter.id)}>Conocer la letra<ChevronRight size={16}/></button></div>}
      </div>
    </div>
    <section>
      <h3>En las cartas</h3>
      <p className="meta">{waite.length ? 'En Rider-Waite, según la Golden Dawn, y en Symbolon.' : 'En Symbolon. La Golden Dawn no usó este planeta en Rider-Waite.'}</p>
      <div className="lore-cards">
        {symbolon.map(one => <figure key={'s' + one.number}><img src={preview(one.image)} alt="" loading="lazy"/><figcaption><strong>{one.guide.title}</strong><small>Symbolon</small></figcaption></figure>)}
        {waite.map(one => {
          const { signs: [sign], degrees } = correspondencesOf(one)
          return <figure key={one.number}><img src={preview(one.image)} alt="" loading="lazy"/><figcaption><strong>{one.title}</strong>
            <small>{degrees ? 'En ' + sign.name : 'Arcano mayor'}</small></figcaption></figure>
        })}
      </div>
    </section>
    <Sources list={[...planetSources, ...astrologyHouseSources]}/>
  </div>
}

function Sign({ sign, open, openLore }) {
  const element = elements[sign.element], mode = modes[sign.mode]
  const opposite = signOf(sign.opposite)
  const letter = letterOfSign(sign.id)
  const cards = cardsWith(decks['rider-waite'], found => found.signs.some(one => one.id === sign.id))
  return <div className="lore-page" data-element={sign.element}>
    <header className="sign-hero">
      <Constellation sign={sign}/>
      <div><Glyph sign={sign} size={70}/><h3>{sign.name}</h3><p>{sign.image}</p><span>{sign.dates}</span></div>
    </header>
    <div className="lore-columns">
      <div>
        <p className="keywords">{sign.words.join(' · ')}</p>
        <p className="lead">{sign.essence}</p>
        <Traits rows={[['Lo que aporta', sign.gifts], ['Lo que le cuesta', sign.shadow], ['En los afectos', sign.love], ['En el trabajo', sign.work]]}/>
        <p className="note"><strong>Para equilibrarse. </strong>{sign.balance}</p>
        <AskJess title={sign.name} text={sign.name + '. ' + sign.essence}/>
      </div>
      <div className="facts">
        <div><b>{element.name}</b><p>{element.about} Necesita {element.need}.</p></div>
        <div><b>{mode.name}</b><p>{mode.about}</p></div>
        <Ruler planet={planetNamed(sign.ruler)} kind={sign.modern ? 'Regente tradicional' : 'Regente'} open={open}/>
        {sign.modern && <Ruler planet={planetNamed(sign.modern)} kind="Regente moderno" open={open}/>}
        <div><b>{sign.body}</b><small>En el cuerpo</small><p>Según la medicina antigua. Es un símbolo, no un diagnóstico.</p></div>
        <div><b>Eje con {opposite.name}</b><p>{axisOf(sign)}</p>
          <button type="button" className="text-button" onClick={() => open(opposite.id)}>Ver {opposite.name}<ChevronRight size={16}/></button></div>
        <div><b><bdi lang="he">{letter.glyph}</bdi> {letter.name}</b><small>Letra hebrea</small>
          <button type="button" className="text-button" onClick={() => openLore('khabala', letter.id)}>Conocer la letra<ChevronRight size={16}/></button></div>
      </div>
    </div>
    <section>
      <h3>En las cartas de Rider-Waite</h3>
      <p className="meta">El arcano mayor del signo y las tres cartas de sus decanatos, de diez grados cada uno, según la Golden Dawn.</p>
      <div className="lore-cards">{cards.map(card => {
        const decan = decansOf(sign).find(one => one.card === card.title)
        return <figure key={card.number}><img src={preview(card.image)} alt="" loading="lazy"/><figcaption><strong>{card.title}</strong>
          {decan ? <small>{decan.degrees} · {decan.planet}</small> : <small>Arcano mayor</small>}</figcaption></figure>
      })}</div>
    </section>
    <Sources list={[...zodiacSources, ...astrologyHouseSources]}/>
  </div>
}

export default function Astrology({ start = '', close, leave, openLore }) {
  const { current, open, back } = useTrail(start, leave)
  const sign = signOf(current), planet = planetOf(current)
  const [tab, go] = useState('signs')
  const found = sign || planet
  return <Dialog title={found ? found.name : 'Astrología'} status={sign ? 'Signo del zodiaco' : planet ? 'Planeta' : 'Los signos y los planetas'} kind="wide" name="atlas" close={close} view={current + tab}
    back={back}>
    {sign ? <Sign key={sign.id} {...{ sign, open, openLore }}/> : planet ? <Planet key={planet.id} {...{ planet, open, openLore }}/> : <>
      <Tabs label="Astrología" value={tab} change={go} options={[['signs', 'Los signos'], ['planets', 'Los planetas'], ['mine', 'Conocer mi signo']]}/>
      {tab === 'signs' ? <Wheel open={open}/> : tab === 'planets' ? <Planets open={open}/> : <MySign open={open}/>}
    </>}
  </Dialog>
}
