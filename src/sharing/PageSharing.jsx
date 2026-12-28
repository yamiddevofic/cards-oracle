import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { cardName, cardPath, deckName, fragmentShare, readSpread, readText, spreadShare } from './links'
import { ShareButton } from './Share'
import { preview } from '../reading/artwork'

function SharedSpread({ path, hash }) {
  const [result, show] = useState()
  useEffect(() => {
    let active = true
    import('../reading/decks').then(({ decks }) => {
      if (active) show(readSpread(path, hash, decks))
    }).catch(() => { if (active) show(null) })
    return () => { active = false }
  }, [path, hash])
  if (result === undefined) return <p role="status">Abriendo la tirada…</p>
  if (!result) return <p role="alert">No se pudo abrir esta tirada. Revise que el enlace esté completo.</p>
  const { deck, spread, cards } = result
  return <div className="shared-block">
    <h2>Tirada compartida · {deckName(deck)}</h2>
    <ol className="card-list">
      {cards.map((card, i) => <li key={card.number}>
        <a href={cardPath(deck, card) + (card.inverted ? '#invertida' : '')}>
          <em>{spread.positions[i]}</em>
          <img src={preview(card.image)} alt="" loading="lazy" className={card.inverted ? 'inverse' : ''}/>
          {cardName(card)}{card.inverted && ' · Invertida'}
        </a>
      </li>)}
    </ol>
    <ShareButton item={spreadShare(deck, spread, cards)}/>
  </div>
}

export function PageSharing() {
  const path = new URL(document.querySelector('link[rel="canonical"]').href).pathname
  const [hash, change] = useState(location.hash)
  useEffect(() => {
    const update = () => change(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const text = readText(hash)
  const draw = path.startsWith('/tiradas/') && hash.startsWith('#mazo=')
  const image = document.querySelector('.card-print img')?.getAttribute('src')
  const inverted = Boolean(image && document.getElementById('invertida') &&
    (hash === '#invertida' || (text && new URLSearchParams(hash.slice(1)).get('cara') === 'invertida')))
  const meaning = document.querySelector((inverted ? '#invertida' : '#derecho') + ' .face-meaning')
  const item = {
    title: document.querySelector('h1').textContent + (inverted ? ' · Invertida' : ''),
    text: meaning?.textContent || document.querySelector('meta[name="description"]').content,
    path: path + (inverted ? '#invertida' : ''), image, inverted,
    label: image ? 'Compartir carta' : 'Compartir guía',
  }
  return <>
    {!path.startsWith('/compartir/') && createPortal(<ShareButton item={item} hint={!!image && !text}/>, document.getElementById('page-actions'))}
    {createPortal(<>
      {text && <div className="shared-block" data-inverted={inverted || undefined}>
        <small>Texto compartido por un lector</small>
        <blockquote data-quote={item.path} data-quote-title={item.title} data-quote-image={image}>{text}</blockquote>
        <ShareButton item={fragmentShare(text, item.path, item.title, image)}/>
      </div>}
      {draw && <SharedSpread key={hash} path={path} hash={hash}/>}
    </>, document.getElementById('shared-content'))}
  </>
}
