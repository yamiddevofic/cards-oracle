import { Dialog } from './Dialog'
import Diagram from './Diagram'
import { oracleFigures } from '../reading/decks'
import { doubleDeckSteps } from '../reading/oracleTreatise'

export function FigureDialog({ choose, close }) {
  return <Dialog title="Elija su figura" name="figure" close={close}>
    <p className="lead">En este oráculo una carta le representa y queda aparte en la mesa.</p>
    <div className="tiles two">
      {oracleFigures.map(({ label, name, number }) => <button key={name} type="button" className="tile" onClick={() => choose({ name, number })}>
        <span className="tile-art"><img src={'/images/baraja_span/' + number + '.jpg'} alt=""/></span>
        <strong>{name}</strong><span>{label}</span>
      </button>)}
    </div>
    <details><summary>Cómo se forma este oráculo</summary>
      <p>De dos barajas de 40 se apartan estas dos figuras de la primera. Las 78 cartas restantes forman el oráculo. Llevan la marca I las de la primera baraja y II las de la segunda, porque un mismo naipe cambia de clave según de dónde venga.</p>
    </details>
  </Dialog>
}

export function RestartDialog({ history, savable, saveCurrent, restart, close }) {
  const kept = history.savedId && !history.error
  return <Dialog title="¿Empezar de nuevo?" name="restart" close={close} footer={<>
    <button className="text-button" onClick={close}>Seguir aquí</button>
    <button className={savable && !kept ? 'secondary' : 'primary'} onClick={restart}>{savable && !kept ? 'Salir sin guardar' : 'Empezar de nuevo'}</button>
    {savable && !kept && <button className="primary" onClick={() => { if (saveCurrent()) restart() }}>Guardar y empezar</button>}
  </>}>
    <p className="lead">{kept ? 'Esta lectura y sus respuestas seguirán en el historial.' : 'Se cerrará la mesa actual y se perderá lo que no haya guardado.'}</p>
    {history.error && <p role="alert">{history.error}</p>}
  </Dialog>
}

export function PositionsDialog({ spread, close }) {
  return <Dialog title={spread.name} name="positions-dialog" close={close}>
    <p className="lead">{spread.about}</p>
    {spread.oracleMethod && <details className="oracle-method-guide" open>
      <summary>El método, paso a paso</summary>
      <ol>{doubleDeckSteps.map((step, i) => <li key={i}>{step}</li>)}</ol>
    </details>}
    <Diagram points={spread.points} labels width={300} height={170}/>
    <ol className="positions">{spread.positions.map((name, i) => <li key={name}><strong>{spread.positions.length === 1 ? 'Su carta' : name}</strong>{spread.meanings[i]}</li>)}</ol>
    {spread.source && <a href={spread.source} target="_blank" rel="noreferrer">Fuente de la tirada ↗</a>}
  </Dialog>
}
