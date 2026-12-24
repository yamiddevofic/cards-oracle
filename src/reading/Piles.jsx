import { useState } from 'react'
import { backStyle } from './backs'

export default function Piles({ piles, picked, back, choose, total, changeSpread, undo }) {
  const [chosen, setChosen] = useState(null)
  return <main className="cut">
    <h1 className="screen-reader">{picked.length ? 'Elige otro montón' : 'Elige un montón'}</h1>
    <p className="screen-reader">{picked.length
      ? 'Ya elegiste ' + picked.length + ' de ' + total + ' cartas'
      : 'Toca el montón que quieras extender'}</p>
    <div className={'piles' + (chosen !== null ? ' decided' : '')} style={{ '--back': backStyle(back) }}>
      {piles.map((pile, i) => {
        const remaining = pile.filter(c => !picked.includes(c))
        const left = remaining.length
        return <button key={i} disabled={!left || chosen !== null}
          className={chosen === i ? 'chosen' : ''} style={{ '--index': i - 1 }}
          aria-label={'Montón ' + (i + 1) + ', ' + left + ' cartas'}
          onClick={() => { setChosen(i); choose(i) }}>
          {left ? <span className="packet">
            <span className="edges"/><span className="sleeve"/><span className="sleeve"/>
          </span> : <span className="packet empty"/>}
        </button>
      })}
    </div>
    <button className="subtle" disabled={chosen !== null} onClick={picked.length ? undo : changeSpread}>
      {picked.length ? 'Deshacer última elección' : 'Cambiar tirada'}
    </button>
  </main>
}
