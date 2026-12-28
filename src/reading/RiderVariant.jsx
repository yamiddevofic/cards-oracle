import { Dialog } from '../shell/Dialog'
import { decks } from './decks'
import './riderVariant.css'

export default function RiderVariant({ close, choose }) {
  return <Dialog title="Elija su Rider-Waite-Smith" status="Dos ilustraciones, los mismos significados" close={close}>
    <div className="rider-variants">
      {[['rider-waite', 'Tradicional', 'Ilustraciones de Pamela Colman Smith, 1909.'], ['fenestra', 'Fenestra', 'La misma tradición con las ventanas de Chatriya Hemharnvibul.']].map(([id, title, note]) =>
        <button key={id} type="button" onClick={() => choose(id)}>
          <span className="variant-fan" aria-hidden="true">{[0, 5, 17].map(i => <img key={i} src={decks[id][i].image} alt=""/>)}</span>
          <strong>{title}</strong><span>{note}</span>
        </button>)}
    </div>
  </Dialog>
}
