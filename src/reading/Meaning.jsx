import { useContext, useRef } from 'react'
import { Expand, X } from 'lucide-react'
import { face } from './decks'
import { backs } from './backs'
import { originalScan } from './artwork'
import { association } from './traditions'
import { marsellaSources } from './marsella'
import { schoolMethods, schoolPairsFor, schoolStudy } from './escuelaMarsella'
import { traditionalMeaning } from './heritage'
import { ReadingTools } from './readingTools'
import { agree } from './profile'
import { oracleTreatiseHref, oracleTreatiseSource } from './oracleTreatise'

const references = {
  waite: ['A. E. Waite', 'https://www.globalgreyebooks.com/online-ebooks/arthur-edward-waite_pictorial-key-to-the-tarot_complete-text.html'],
  order: ['Book T · Golden Dawn', 'https://www.mr-kaplan.com/Library/Mathers/Book-T.html'],
  bunning: ['Joan Bunning', 'https://www.learntarot.com/less3.htm'],
  emperor: ['Joan Bunning · El Emperador', 'https://www.learntarot.com/maj04.htm'],
  spanish: ['Antonio Peralta Gil · Los palos', 'https://elreydecopas.com/wp-content/uploads/2021/11/La-baraja-espanola-su-interpretacion.pdf#page=22'],
  course: ['Curso de cartomancia', 'https://elreydecopas.com/wp-content/uploads/2021/07/curso_iniciatico_de_cartomancia_con_baraja_espanola_VF.pdf#page=70'],
}

// Over the table the card itself can be brought closer; `expand` is for the
// places where there is only a picture.
export function CardTitle({ card, children, expand = true }) {
  const zoom = useRef(null)
  return <div className="card-title">
    <div><h3>{card.title}</h3>{card.reversed && <span>{card.inverted ? 'Invertida' : 'Al derecho'}</span>}</div>
    {children}
    {expand && <button type="button" className="icon" aria-label="Ampliar imagen" title="Ampliar imagen" onClick={() => zoom.current.showModal()}><Expand size={17}/></button>}
    <dialog ref={zoom} className="print-zoom" aria-label={'Ampliación de ' + card.title}
      onClick={e => { if (e.target === e.currentTarget) zoom.current.close() }}>
      <button type="button" className="icon close" aria-label="Cerrar ampliación" onClick={() => zoom.current.close()}><X size={19}/></button>
      <button type="button" className="zoom-card" aria-label="Reducir imagen" onClick={() => zoom.current.close()}>
        <img src={card.image} alt={card.title} className={card.inverted ? 'inverse' : ''} loading="lazy"/>
      </button>
    </dialog>
  </div>
}

export default function Meaning({ card, question = '', library }) {
  const { profile } = useContext(ReadingTools)
  const info = face(card)
  const symbol = association(card, question)
  const tradition = traditionalMeaning(card)
  const meaning = agree(info.meaning, profile)
  if (card.tradition === 'marsella') {
    const study = schoolStudy(card)
    const pairs = schoolPairsFor(card)
    return <>
      <p className="keywords">{info.keys}</p><p>{meaning}</p>
      <details className="symbol-notes">
        <summary>Estudios de la escuela</summary>
        <p>{study.observation}</p><p>{study.prompt}</p>
        <p className="symbol-caption">Síntesis propia del curso aportado. Los detalles de la restauración estudiada pueden variar en este mazo.</p>
        <div className="sources">{study.links.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>)}</div>
        {pairs.length > 0 && <details><summary>Parejas del índice</summary>{pairs.map(pair =>
          <p key={pair.title}><a href={pair.href} target="_blank" rel="noreferrer">{pair.title} ↗</a><br/>{pair.note}</p>)}</details>}
        <details><summary>Métodos y parejas</summary><div className="sources">{schoolMethods.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>)}</div></details>
      </details>
      <details className="symbol-notes"><summary>Fuentes y lectura de Marsella</summary><p>Interpretación propia a partir de la tradición de Marsella. Los enlaces de estudio proceden del curso aportado.</p>
        <p>CBD Tarot de Marseille by Dr. Yoav Ben-Dov. Imágenes bajo CC BY-NC-SA 3.0 para uso no comercial, con atribución y compartir igual.</p>
        <div className="sources">{[...marsellaSources, ['Licencia CC BY-NC-SA 3.0', 'https://creativecommons.org/licenses/by-nc-sa/3.0/']].map(([label, href]) => <a key={href} href={href} target="_blank" rel="noreferrer">{label}</a>)}</div></details>
    </>
  }
  if (card.guide) return <p>{meaning}</p>
  if (card.oracle) {
    const historic = card.treatise
    const oldKey = historic?.[card.inverted ? 'reversed' : 'upright']
    return <>
      {info.keys && !info.meaning.startsWith(info.keys) && <p className="keywords">{info.keys}</p>}
      <p>{meaning}</p>
      {symbol?.kind === 'spanish' && <details className="symbol-notes">
        <summary>El palo de {symbol.name}</summary>
        <p>{symbol.note}</p>
      </details>}
      <details className="symbol-notes">
        <summary>Matices del tratado · carta {card.number}</summary>
        {oldKey && <p><strong>{card.inverted ? 'Invertida' : 'Al derecho'}:</strong> {oldKey}.</p>}
        {historic?.detail && <p>{historic.detail}</p>}
        <p className="symbol-caption">Referencia histórica y recreativa. Sus asociaciones se leen como símbolos, no como predicciones ni hechos sobre quien consulta.</p>
        <p className="symbol-caption"><a href={oracleTreatiseHref} target="_blank" rel="noreferrer">{oracleTreatiseSource} ↗</a></p>
      </details>
    </>
  }
  const original = <>
    {info.keys && !info.meaning.startsWith(info.keys) && <p className="keywords">{info.keys}</p>}
    <p>{meaning}</p>
  </>
  if (!symbol) return original
  const spanish = symbol.kind === 'spanish'
  const sources = spanish ? ['spanish', 'course'] : symbol.rank ? ['waite', 'order', 'bunning'] : ['waite']
  if (symbol.numeral === 'IV') sources.push('emperor')
  return <>
    {spanish ? <>{tradition?.action && <p>{tradition.action}</p>}{original}</> : <>
      <p className="symbol-caption">{[symbol.label, symbol.rank && symbol.rank + ' · ' + symbol.theme].filter(Boolean).join(' · ')}</p>
      <p>{symbol.image || symbol.idea[0].toUpperCase() + symbol.idea.slice(1) + '.'} {symbol.step}</p>
    </>}
    {tradition && <div className="tradition">
      <a href={tradition.href} target="_blank" rel="noreferrer">Lectura tradicional · {tradition.author} ↗</a>
      <p>{tradition.note}</p>
    </div>}
    <details className="symbol-notes">
      <summary>{spanish ? 'El palo de ' + symbol.name : 'Símbolos y fuentes'}</summary>
      {symbol.image && <p>Una lectura actual pone el acento en {symbol.idea}.</p>}
      {symbol.rank && <p>El palo de {symbol.name} se asocia con {symbol.field}. {symbol.note}</p>}
      {symbol.numeral === 'IV' && <p>El padre puede representar a quien protege y pone límites. También puede hablar de su manera de ejercer la autoridad.</p>}
      {symbol.numeral === 'III' && <p>La madre simboliza la capacidad de cuidar, nutrir y dar forma a lo que está creciendo.</p>}
      {spanish ? <p>{symbol.note}</p> : original}
      <div className="sources">{sources.map(key => {
        const [text, link] = references[key]
        return <a key={key} href={link} target="_blank" rel="noreferrer">{text}</a>
      })}
        {symbol.image && <a href={originalScan(card)} target="_blank" rel="noreferrer">Original de 1909</a>}
        {library === 'fenestra' && <a href={backs.fenestra} target="_blank" rel="noreferrer">Dorso original de Fenestra · Chatriya Hemharnvibul</a>}
      </div>
    </details>
  </>
}
