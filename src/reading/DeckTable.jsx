import { DECK_OPTIONS } from '../constants/decks'
import { decks } from './decks'
import { backs, backStyle } from './backs'
import { preview } from './artwork'

const covers = { 'rider-waite': 1, oraculo: 1, egipcio: 2, 'baraja-espanola': 9, angel: 4, fenestra: 18, symbolon: 2 }

export default function DeckTable({ deck, choose, disabled }) {
  return <div className="packs" role="group" aria-label="Cambiar mazo">
    {Object.keys(covers).filter(key => key !== deck).map((key, i) => {
      const label = DECK_OPTIONS.find(d => d.value === key).label
      const cover = decks[key][covers[key] - 1]
      return <button key={i} disabled={disabled} onClick={() => choose(key)}
        aria-label={'Cambiar a ' + label} aria-description={decks[key].length + ' cartas'}
        style={{ '--angle': [-6, 3, -2, -4, 6, -3][i] + 'deg' }}>
        <span className="stack" key={key}>
          <span className="edges"/>
          <span className="sleeve" style={{ background: backStyle(backs[key]) }}/>
          <img className="cover" src={preview(cover.image)} alt=""/>
        </span>
        <strong>{key === 'oraculo' ? 'Oráculo español' : label}</strong>
      </button>
    })}
  </div>
}
