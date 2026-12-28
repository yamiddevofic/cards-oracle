import './birth.css'

export function Five({ chart, active, choose }) {
  return <div className="five" role="group" aria-label="Los cinco números">
    {chart.map(({ id, name, value }) => <button key={id} type="button" aria-pressed={active === id} onClick={() => choose(id)}><b>{value || '—'}</b><span>{name}</span></button>)}
  </div>
}
