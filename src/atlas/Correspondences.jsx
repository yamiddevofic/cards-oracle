import { useContext } from 'react'
import { ReadingTools } from '../reading/readingTools'
import { correspondencesOf } from '../lore/correspondences'
import { planetNamed } from '../lore/planets'
import Glyph from './Glyph'
import './atlas.css'

// The signs, the planets and the letter of a card, each one the door to its detail.
export default function Correspondences({ card }) {
  const { openLore } = useContext(ReadingTools)
  const found = correspondencesOf(card)
  if (!found) return null
  const { signs, letter, element, degrees, source } = found
  const ruling = [...new Set(found.planets)]
  if (!signs.length && !letter && !ruling.length && !element) return null
  return <section className="card-lore" aria-label="Asociaciones de la carta">
    <h3>Asociaciones</h3>
    <div className="card-lore-list">
      {signs.map(sign => <button key={sign.id} type="button" className="chip" onClick={() => openLore('astrologia', sign.id)}>
        <Glyph sign={sign} size={26}/>{sign.name}{degrees && <small>{degrees}</small>}</button>)}
      {ruling.map(planetNamed).filter(Boolean).map(planet => <button key={planet.id} type="button" className="chip" onClick={() => openLore('astrologia', planet.id)}>
        <Glyph sign={planet} size={26}/>{planet.name}</button>)}
      {letter && <button type="button" className="chip" onClick={() => openLore('khabala', letter.id)}><bdi lang="he">{letter.glyph}</bdi>{letter.name}</button>}
      {element && !signs.length && <span className="tag">{element}</span>}
    </div>
    <p className="meta">Según {source === 'Golden Dawn' ? 'la Golden Dawn' : source}.</p>
  </section>
}
