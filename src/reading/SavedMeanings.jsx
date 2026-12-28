import { useContext, useState } from 'react'
import { DECK_OPTIONS } from '../constants/decks'
import { Dialog, Tabs } from '../shell/Dialog'
import { preview } from './artwork'
import { keptLimit } from './kept'
import { cardsOf, cleanNote, noteLimit } from './personal'
import { ReadingTools } from './readingTools'

const deckName = deck => DECK_OPTIONS.find(d => d.value === deck).label
const failed = 'No se pudo guardar el cambio en el navegador. Revise el espacio disponible.'

// `primary` only exists in the reader's own meanings.
function Entry({ refer, text, primary, about, limit, save, remove, visit }) {
  const { deck, cards } = cardsOf(refer)
  const own = primary !== undefined
  const [mode, go] = useState('')
  const [draft, edit] = useState({ text, primary })
  const [error, warn] = useState('')
  const title = cards.map(c => (c.guide?.title || c.title) + (c.inverted ? ' (invertida)' : '')).join(' → ')
  function perform(action) {
    try { action(); warn(''); go('') } catch { warn(failed) }
  }
  return <li>
    <div className="saved-head">
      <span className="saved-art">{cards.map(c => <img key={c.number} src={preview(c.image)} className={c.inverted ? 'inverse' : ''} loading="lazy" alt=""/>)}</span>
      <div><strong>{title}</strong><span>{deckName(deck)}{primary && ' · Tiene prioridad'}</span></div>
    </div>
    {mode === 'edit' ? <>
      <textarea autoFocus rows={5} maxLength={limit} aria-label={'Significado de ' + title} value={draft.text} onChange={e => edit({ ...draft, text: e.target.value })}/>
      {own && <label className="toggle"><input type="checkbox" checked={draft.primary} onChange={e => edit({ ...draft, primary: e.target.checked })}/>Dar prioridad a este significado</label>}
      <div className="saved-actions">
        <button type="button" className="text-button" onClick={() => { go(''); warn('') }}>Cancelar</button>
        <button type="button" className="secondary" disabled={!draft.text.trim()} onClick={() => perform(() => save(draft))}>Guardar</button>
      </div>
    </> : <>
      {about && <p className="meta">Sobre «{about}»</p>}
      <p className="saved-text">{text}</p>
      {mode === 'remove' ? <div className="saved-actions">
        <span>¿Borrarlo? No se puede deshacer.</span>
        <button type="button" className="text-button" onClick={() => go('')}>Cancelar</button>
        <button type="button" className="secondary" onClick={() => perform(remove)}>Borrar</button>
      </div> : <div className="saved-actions">
        <button type="button" className="text-button" onClick={() => { edit({ text, primary }); go('edit') }}>Editar</button>
        <button type="button" className="text-button" onClick={() => go('remove')}>Borrar</button>
        <button type="button" className="text-button" onClick={() => visit({ deck, ids: cards.map(c => c.inverted ? -c.number : c.number) })}>Ver {cards.length > 1 ? 'las cartas' : 'la carta'}</button>
      </div>}
    </>}
    {error && <p role="alert">{error}</p>}
  </li>
}

// Meanings are written and kept while reading. This is the only place where
// all of them are looked after: the reader's own and what Jess explained.
export default function SavedMeanings({ close, visit }) {
  const { book, commit, kept, changeKept, dropKept } = useContext(ReadingTools)
  const own = Object.entries(book).reverse()
  const [tab, go] = useState(!own.length && kept.length ? 'jess' : 'own')
  const mine = tab === 'own'
  const count = n => n ? ' · ' + n : ''
  return <Dialog title="Significados guardados" name="saved" close={close}>
    <Tabs label="Quién los escribió" value={tab} change={go} options={[['own', 'Suyos' + count(own.length)], ['jess', 'De Jess' + count(kept.length)]]}/>
    <p className="meta">{mine ? 'Se tienen en cuenta cuando vuelvan a salir las mismas cartas.' : 'Son para volver a leerlos. No cambian sus próximas lecturas.'}</p>
    {mine ? own.length ? <ul className="saved-list">{own.map(([ref, note]) => <Entry key={ref} refer={ref} {...note} limit={noteLimit} visit={visit}
      save={draft => commit({ ref, note: cleanNote(draft), library: true, remember: true })}
      remove={() => commit({ ref, note: null, library: true, remember: true })}/>)}</ul>
      : <p className="empty">Abra una carta, escriba en «Mi nota» lo que significa para usted y marque «Recordar en futuras tiradas».</p>
      : kept.length ? <ul className="saved-list">{kept.map(({ id, ref, text, question }) => <Entry key={id} refer={ref} text={text} about={question} limit={keptLimit} visit={visit}
        save={draft => changeKept(id, draft.text)} remove={() => dropKept(id)}/>)}</ul>
        : <p className="empty">Cuando Jess le resuma una carta o le explique una relación, toque «Guardar» y quedará aquí.</p>}
  </Dialog>
}
