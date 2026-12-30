import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { preview } from './artwork'
import { combinedText } from './readingContext'
import Insight from './Insight'
import PersonalNote from './PersonalNote'
import { traditionalMeaning } from './heritage'
import { kierSources, symbolonSources } from './guides'
import { oracleTreatiseHref, oracleTreatiseSource } from './oracleTreatise'

function Sources({ group, cards, spread }) {
  const originals = group.indices.map(i => [cards[i], traditionalMeaning(cards[i])]).filter(([, entry]) => entry)
  const { guide, oracle } = cards[group.indices[0]]
  const oracleGroup = group.indices.some(i => cards[i]?.oracle)
  if (!group.rules.length && !originals.length && !guide && !oracleGroup) return null
  const text = combinedText(group)
  const compare = group.rules.some(r => r.kind === 'Trío de un mismo rango') && group.rules[0].kind === 'Rango repetido'
  return <details className="connection-sources" data-quote="" key={group.key}>
    <summary>Método y fuentes</summary>
    {guide && <div>
      <span>{guide.planes ? 'Tarot Egipcio de Kier' : 'El juego del recuerdo'}</span>
      <p>{guide.planes ? 'Seguimos el principio y la orientación de cada lámina. Los planos espiritual, mental y físico aportan distintas facetas de la misma situación.' :
        'Comparamos los personajes que protagonizan las escenas y cómo cambia su papel al encontrarse. Cada escena admite una lectura como problema, camino o resultado.'}</p>
      {(guide.planes ? kierSources : symbolonSources).slice(0, 2).map(([label, href]) =>
        <a key={href} href={href} target="_blank" rel="noreferrer">{label} ↗</a>)}
    </div>}
    {group.rules.map((rule, i) => <div key={i}>
      <span>{compare && i < 2 ? (i === 0 ? 'Primera lectura del trío' : 'Segunda lectura del trío') : rule.kind}
        {rule.pair && ' · ' + rule.pair}</span>
      {!text.includes(rule.note) && <p>{rule.note}</p>}
      <a href={rule.href} target="_blank" rel="noreferrer">{rule.source} ↗</a>
    </div>)}
    {originals.map(([c, entry]) => <div key={c.number}>
      <span>{c.title}{c.inverted ? ' · Invertida' : ''}</span>
      <p>{entry.note}</p>
      <a href={entry.href} target="_blank" rel="noreferrer">{entry.author} · {entry.location} ↗</a>
    </div>)}
    {oracleGroup && <div>
      <span>Tratado de 1870 · clave original por orientación</span>
      <p>Este eje sigue la lectura de líneas y paralelas descrita en esta edición histórica. Hay otras tiradas de baraja española; sus reglas no son universales.</p>
      {group.indices.map(i => {
        const card = cards[i]
        const entry = card.treatise
        const orientation = card.inverted ? 'reversed' : 'upright'
        return <div key={i}>
          <span>{spread?.positions?.[i] || 'Carta ' + (i + 1)} · n.º {card.number} · {card.title} · {card.inverted ? 'invertida' : 'al derecho'}</span>
          {entry?.[orientation] && <p><strong>Clave:</strong> {entry[orientation]}.</p>}
          {entry?.detail && <p>{entry.detail}</p>}
        </div>
      })}
      <p>Lectura simbólica y recreativa: el tratado conserva asociaciones antiguas, no hechos ni pronósticos.</p>
      <a href={oracleTreatiseHref} target="_blank" rel="noreferrer">{oracleTreatiseSource} ↗</a>
      <a href="https://prestejuan.com/guias/cartomancia-baraja-espanola/" target="_blank" rel="noreferrer">Comparación de otras tiradas documentadas ↗</a>
    </div>}
    <p>{oracle ? 'La Mesa Roja aplica la relación entre palos a las claves propias de las dos barajas.' :
      'La interpretación aplica estas referencias a las cartas visibles. El texto es una síntesis de La Mesa Roja.'}</p>
  </details>
}

function label(group) {
  const numbers = group.indices.map(i => i + 1).join(' → ')
  return group.axis === 'Orden de lectura' || group.indices.length === 2 ? numbers : group.axis + ' · ' + numbers
}

// `brief` is for the moment in which a card is turned over: how it reads with
// the others, without the notes, the method and the sources.
export default function Connections({ groups, cards, focus, inspect, spread, library, question, brief }) {
  const [key, select] = useState('')
  const group = groups.find(g => g.key === key) || groups[0]
  if (!group) return cards.length > 1
    ? <p className="connection-hint">{brief ? 'Al revelar otra carta verá aquí cómo se relacionan.' : 'Cuando revele otra carta relacionada, podrá leerlas juntas aquí.'}</p> : null
  return <div className={'connections' + (brief ? ' brief' : '')}>
    <div className="connection-heading">
      <h3>{library ? 'Lectura conjunta' : focus == null ? 'En conjunto' : brief ? 'Con las otras cartas' : 'Con sus vecinas'}</h3>
      {groups.length > 1 && <label>
        <span>{label(group)}</span><ChevronDown size={14}/>
        <select aria-label="Combinación de cartas" value={group.key} onChange={e => select(e.target.value)}>
          {groups.map(g => <option key={g.key} value={g.key}>{label(g)}</option>)}
        </select>
      </label>}
    </div>
    <div aria-live="polite">
      <div className={'relation-row' + (group.indices.length > 3 && group.sequence ? ' oracle-line' : '') + (group.indices.length > 3 && !group.sequence ? ' oracle-column' : '')}>
        {group.indices.map(i => {
          const c = cards[i]
          const Tag = inspect && i !== focus ? 'button' : 'div'
          return <Tag className="connection-card" key={i} aria-current={focus === i || undefined}
            onClick={Tag === 'button' ? () => inspect(i) : undefined}>
            <img src={preview(c.image)} alt="" className={c.inverted ? 'inverse' : ''} loading="eager"/>
            <span className="connection-number">n.º {c.number}</span>
            <span>{c.title}{c.inverted && <em>Invertida</em>}</span>
            {!brief && (spread?.source || spread?.oracleMethod) && <span className="connection-position">{spread.positions[i]}</span>}
          </Tag>
        })}
      </div>
      <p className="connection-text" data-quote="">{combinedText(group)}</p>
    </div>
    {!brief && <PersonalNote key={group.key} cards={cards} indices={group.indices} library={library}/>}
    <Insight {...{ cards, group, spread, library, question }}/>
    {!brief && <Sources group={group} cards={cards} spread={spread}/>}
  </div>
}
