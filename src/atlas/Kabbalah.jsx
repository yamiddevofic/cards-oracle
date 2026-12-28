import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Dialog } from '../shell/Dialog'
import { groups, letterOf, letters, letterSources } from '../lore/letters'
import { planets, signOf } from '../lore/zodiac'
import { planetNamed } from '../lore/planets'
import { decks } from '../reading/decks'
import { preview } from '../reading/artwork'
import { AskJess, Sources, Traits } from './shared'
import { useTrail } from './useTrail'
import './atlas.css'

const plain = glyph => glyph + '\uFE0E'
const about = letter => letter.element || (letter.sign ? signOf(letter.sign).name : letter.planet)

function Alphabet({ open }) {
  return <>
    <p className="lead">El Séfer Yetzirá, uno de los textos más antiguos de esta tradición, cuenta la creación con las veintidós letras del alfabeto hebreo. Las ordena en tres grupos.</p>
    {Object.entries(groups).map(([id, group]) => <section key={id} className="letter-group">
      <h3>{group.name}</h3><p className="meta">{group.about}</p>
      <div className="alphabet">{letters.filter(one => one.group === id).map(letter => <button key={letter.id} type="button" onClick={() => open(letter.id)}>
        <bdi lang="he">{letter.glyph}</bdi><strong>{letter.name}</strong><small>{letter.sense} · {about(letter)}</small>
      </button>)}</div>
    </section>)}
  </>
}

function Card({ deck, number, note }) {
  const card = decks[deck][number - 1]
  return <figure><img src={preview(card.image)} alt="" loading="lazy"/><figcaption><strong>{card.guide?.title || card.title}</strong><small>{note}</small></figcaption></figure>
}

function Letter({ letter, turn, openLore }) {
  const { glyph, final, name, value, sense, group, element, pair, planet, yetzira, sign, faculty, month, card, meaning, question, place } = letter
  const zodiac = sign && signOf(sign)
  return <div className="lore-page">
    <header className="letter-hero">
      <bdi lang="he">{glyph}</bdi>
      <div><h3>{name}</h3><p>{sense}</p><span>Letra {place} de 22 · valor {value}</span>{final && <span>Al final de una palabra se escribe <bdi lang="he">{final}</bdi></span>}</div>
    </header>
    <div className="lore-columns even">
      <div>
        <p className="lead">{meaning}</p>
        <p className="note"><strong>Para pensar. </strong>{question}</p>
        <AskJess title={'Letra ' + name} text={name + ', ' + sense.toLowerCase() + '. ' + meaning}/>
      </div>
      <div>
        <h3>{groups[group].one}</h3>
        <Traits rows={[
          ['Elemento', element],
          ['Signo', zodiac && plain(zodiac.glyph) + ' ' + zodiac.name],
          ['Facultad', faculty],
          ['Mes hebreo', month],
          ['Opuestos', pair && pair.join(' y ')],
          ['Astro en la Golden Dawn', planet && plain(planets[planet].glyph) + ' ' + planet],
          ['Astro en el Séfer Yetzirá', yetzira && plain(planets[yetzira].glyph) + ' ' + yetzira],
        ]}/>
        {planet && <p className="meta">Las dos tradiciones reparten los astros de forma distinta. Los mazos de la familia Rider-Waite siguen a la Golden Dawn.</p>}
        {(zodiac || planet) && <button type="button" className="chip" onClick={() => openLore('astrologia', sign || planetNamed(planet).id)}>Conocer {zodiac ? zodiac.name : planet}<ChevronRight size={15}/></button>}
      </div>
    </div>
    <section>
      <h3>En las cartas</h3>
      <div className="lore-cards">
        <Card deck="rider-waite" number={card} note="Rider-Waite"/>
        <Card deck="egipcio" number={place} note="Egipcio de Kier"/>
      </div>
      <p className="meta">La Golden Dawn empieza a contar las letras en El Loco. Kier empieza en El Mago. Por eso una misma letra puede llevar a cartas distintas.</p>
    </section>
    <div className="pager">
      <button type="button" className="text-button" disabled={place === 1} onClick={() => turn(letters[place - 2].id)}><ArrowLeft size={16}/>{letters[place - 2]?.name || 'Anterior'}</button>
      <button type="button" className="text-button" disabled={place === 22} onClick={() => turn(letters[place].id)}>{letters[place]?.name || 'Siguiente'}<ChevronRight size={16}/></button>
    </div>
  </div>
}

export default function Kabbalah({ start = '', close, leave, openLore }) {
  const { current, open, turn, back } = useTrail(start, leave)
  const letter = letterOf(current)
  return <Dialog title={letter ? letter.name : 'Khábala'} status={letter ? 'Letra hebrea' : 'Las veintidós letras hebreas'} kind="wide" name="atlas" close={close} view={current}
    back={back}>
    {letter ? <Letter key={letter.id} {...{ letter, turn, openLore }}/> : <Alphabet open={open}/>}
    <Sources list={letterSources}/>
  </Dialog>
}
