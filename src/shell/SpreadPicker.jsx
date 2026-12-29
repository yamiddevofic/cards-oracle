import { useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { suggestSpread } from '../jess/ideas'
import { freeSpread, kinds, spreads } from '../reading/spreads'
import { doubleDeckSteps } from '../reading/oracleTreatise'
import { Dialog } from './Dialog'
import Diagram from './Diagram'

const single = freeSpread(1), open = freeSpread(5)

function Tile({ spread, name, count, pressed, tip, choose }) {
  return <button type="button" className="tile" aria-pressed={pressed} onClick={choose}>
    <span className="tile-art"><Diagram points={spread.points}/>{tip && <em>Para su pregunta</em>}</span>
    <strong>{name}</strong>
    <span>{count}</span>
  </button>
}

// First choose, then read what every position stands for before confirming.
export default function SpreadPicker({ initial, question, daily, maximum, reversible, confirm, close, play, deck }) {
  const [preset, select] = useState(initial.preset)
  const [amount, setAmount] = useState(initial.amount)
  const [kind, filter] = useState('')
  const [active, point] = useState(null)
  const valid = Number.isInteger(Number(amount)) && amount >= 1 && amount <= maximum
  const spread = useMemo(() => preset || freeSpread(valid ? Number(amount) : 1), [preset, amount, valid])
  const tip = daily ? null : suggestSpread(question)
  const only = !preset && Number(amount) === 1
  const total = spread.positions.length
  const pick = (next, size) => { play('leaf'); point(null); select(next); if (size) setAmount(size) }
  const visible = spreads.filter(s => (!s.deck || s.deck === deck) && (!kind || s.kind === kind))
    .sort((a, b) => (b.name === tip) - (a.name === tip))
  return <Dialog title="Elija su tirada" name="spread-picker" kind="wide" close={close} footer={<>
    <span className="picked-spread"><strong>{only ? 'Una carta' : spread.name}</strong>{total} {total === 1 ? 'carta' : 'cartas'}</span>
    <button className="primary" disabled={!preset && !valid} onClick={() => confirm({ preset, amount })}>Usar esta tirada</button>
  </>}>
    <div className="picker">
      <div className="picker-list">
        <div className="chips" role="group" aria-label="Tipo de tirada">
          {[['', 'Todas'], ...kinds].map(([id, name]) => <button key={id} type="button" className="chip" aria-pressed={kind === id} onClick={() => filter(id)}>{name}</button>)}
        </div>
        <div className="tiles">
          {(!kind || kind === 'inicio') && <Tile spread={single} name={daily ? 'Carta del día' : 'Una carta'} count="1 carta" pressed={only} tip={daily} choose={() => pick(null, '1')}/>}
          {visible.map(s => <Tile key={s.name} spread={s} name={s.name} count={s.points.length + ' cartas'} pressed={preset === s} tip={s.name === tip} choose={() => pick(s)}/>)}
          {!kind && <Tile spread={open} name="Tirada libre" count="Usted elige cuántas" pressed={!preset && !only} choose={() => pick(null, Number(amount) === 1 ? '5' : undefined)}/>}
        </div>
      </div>
      <div className="picker-detail" aria-live="polite">
        <h3>{only ? 'Una carta' : spread.name}</h3>
        <p>{spread.about}</p>
        {spread.oracleMethod && <details className="oracle-method-guide">
          <summary>El método, paso a paso</summary>
          <ol>{doubleDeckSteps.map((step, i) => <li key={i}>{step}</li>)}</ol>
        </details>}
        {!preset && !only && <div className="amount">
          <button type="button" className="icon" aria-label="Quitar una carta" disabled={amount <= 1} onClick={() => setAmount(String(Math.max(1, total - 1)))}><Minus size={17}/></button>
          <input id="amount" type="number" inputMode="numeric" min={1} max={maximum} step="1" required aria-label="Número de cartas" aria-invalid={!valid}
            value={amount} onChange={e => setAmount(e.target.value)} onFocus={e => e.target.select()}
            onKeyDown={e => { if (e.key === 'Enter' && valid) confirm({ preset, amount }) }}/>
          <button type="button" className="icon" aria-label="Agregar una carta" disabled={amount >= maximum} onClick={() => setAmount(String(Math.min(maximum, total + 1)))}><Plus size={17}/></button>
          <span>{valid ? 'de ' + maximum + ' cartas' : 'Elija de 1 a ' + maximum}</span>
        </div>}
        {(preset || only) && <>
          <Diagram points={spread.points} labels active={active} width={260} height={150}/>
          <ol className="positions">{spread.positions.map((name, i) => <li key={name} data-active={active === i || undefined}
            onPointerEnter={() => point(i)} onPointerLeave={() => point(null)}><strong>{only ? 'Su carta' : name}</strong>{spread.meanings[i]}</li>)}</ol>
        </>}
        {spread.balance && !reversible && <p className="note">Con este mazo y sus ajustes no salen cartas invertidas, así que no habrá recuento. Las cinco cartas servirán como argumentos.</p>}
        {!preset && valid && total > Math.floor(maximum / 3) && <p className="note">Cuando se agote un montón podrá abrir otro.</p>}
        {spread.source && <a href={spread.source} target="_blank" rel="noreferrer">Fuente de la tirada ↗</a>}
      </div>
    </div>
  </Dialog>
}
