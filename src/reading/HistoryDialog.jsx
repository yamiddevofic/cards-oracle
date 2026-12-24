import { useMemo, useRef, useState } from 'react'
import { Bookmark, ChevronRight, Download, Search, Trash2, Upload } from 'lucide-react'
import { Dialog } from './Dialogs'
import { backup, matchesReading } from './history.js'
import { preview } from './artwork'
import './history.css'

const date = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const unavailable = 'El navegador no permite acceder al historial de este sitio. Revisa los permisos de almacenamiento.'

function download(records) {
  const file = new Blob([backup(records)], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.download = 'oraculo-lecturas-' + new Date().toISOString().slice(0, 10) + '.json'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function Entry({ record, active, open, discard }) {
  const { question, spread, deckName, picked, turns, created } = record
  return <li className={active ? 'active-reading' : ''}>
    <button className="history-entry" aria-label={'Abrir lectura de ' + date.format(created) + ' · ' + question} onClick={open}>
      <span className="entry-cards" aria-hidden="true">
        {picked.slice(0, 3).map(c => <img key={c.number} className={c.inverted ? 'inverse' : ''}
          src={preview(c.image)} alt="" loading="lazy" decoding="async"/>)}
      </span>
      <span className="entry-info">
        <span>{date.format(created)}{active && ' · En mesa'}</span>
        <strong>{question}</strong>
        <span>{deckName} · {spread.name} · {picked.length} {picked.length === 1 ? 'carta' : 'cartas'}
          {turns.length > 0 && ' · ' + turns.length + (turns.length === 1 ? ' respuesta' : ' respuestas')}</span>
      </span>
      <ChevronRight size={18}/>
    </button>
    <button className="history-delete" title="Eliminar lectura" aria-label={'Eliminar lectura · ' + question} onClick={discard}><Trash2 size={17}/></button>
  </li>
}

export default function HistoryDialog({ history, close, resume, saveCurrent, canSave, unsaved }) {
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [failure, fail] = useState('')
  const [confirm, setConfirm] = useState(null)
  const input = useRef(null)
  const { records, invalid, failed } = useMemo(() => history.list(), [history])
  const visible = records.filter(r => matchesReading(r, query))
  const any = !!(records.length || invalid.length)
  function perform(action) {
    fail('')
    setNotice('')
    try { action() } catch { fail(unavailable) }
  }
  async function upload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    fail('')
    setNotice('')
    try {
      const { added, skipped } = history.importFile(await file.text())
      setNotice((added === 1 ? 'Se restauró una lectura.' : 'Se restauraron ' + added + ' lecturas.') +
        (skipped ? ' Ya existían ' + skipped + ' en este navegador.' : ''))
      setQuery('')
    } catch (e) {
      fail(e.name === 'QuotaExceededError' ? 'Falta espacio para la copia. El historial anterior se conserva.'
        : 'No se pudo restaurar el archivo. Elige una copia JSON creada por La Mesa Roja.')
    }
  }
  function request(record) {
    if (unsaved && record.id !== history.savedId) setConfirm({ open: record })
    else resume(record)
  }
  function accept() {
    if (confirm.open) return resume(confirm.open)
    perform(() => {
      history.remove(confirm.discard?.id)
      setQuery('')
      setConfirm(null)
      setNotice(confirm.discard ? 'Lectura eliminada del historial.' : 'Historial borrado.')
    })
  }
  return <Dialog title="Historial de lecturas" close={confirm ? () => setConfirm(null) : close}>
    <h2>Historial de lecturas</h2>
    {confirm ? <div className="archive-confirm">
      <p>{confirm.open ? 'Abrir otra lectura cerrará la mesa actual. Se perderá lo que no hayas guardado.' :
        confirm.discard ? '¿Eliminar esta lectura y su conversación del historial?' : '¿Borrar todas las lecturas y conversaciones de este navegador? Esta acción no se puede deshacer.'}</p>
      {(confirm.open || confirm.discard) && <blockquote>{(confirm.open || confirm.discard).question}</blockquote>}
      {confirm.open && canSave && <button className="subtle" onClick={() => { if (saveCurrent()) resume(confirm.open) }}>Guardar la actual y abrir</button>}
      <button className="primary" onClick={accept}>{confirm.open ? 'Abrir sin guardar' : confirm.discard ? 'Eliminar lectura' : 'Borrar todo'}</button>
      <button className="subtle" onClick={() => { setConfirm(null); fail('') }}>Cancelar</button>
      {(failure || history.error) && <p role="alert">{failure || history.error}</p>}
    </div> : failed ? <p role="alert">{unavailable}</p> : <>
      <p className="history-private">Las lecturas y sus conversaciones se guardan en este navegador. Cualquiera que use el mismo perfil puede verlas.</p>
      <label className="history-auto"><input type="checkbox" checked={history.automatic}
        onChange={e => perform(() => history.changeAutomatic(e.target.checked))}/>Guardar automáticamente las próximas lecturas</label>
      {canSave && <button className="subtle save-current" onClick={saveCurrent}><Bookmark size={16}/>Guardar la lectura actual</button>}
      {records.length > 0 && <label className="history-search"><Search size={17}/>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Buscar lecturas" placeholder="Pregunta, carta, mazo o tirada"/>
      </label>}
      {invalid.length > 0 && <p role="alert">Hay entradas que no se pudieron recuperar.</p>}
      {(failure || history.error) && <p role="alert">{failure || history.error}</p>}
      {notice && <p role="status">{notice}</p>}
      {visible.length > 0 ? <ul className="history-list">
        {visible.map(record => <Entry key={record.id} record={record} active={record.id === history.savedId}
          open={() => request(record)} discard={() => setConfirm({ discard: record })}/>)}
      </ul> : <div className="empty-history">
        <Bookmark size={26}/>
        {records.length ? <p>No hay lecturas que coincidan con la búsqueda.</p> :
          <p>Aún no hay lecturas guardadas.<br/>En el mensaje final, pulsa «Guardar en historial».</p>}
      </div>}
      <div className="history-tools">
        {records.length > 0 && <button onClick={() => perform(() => download(records))}><Download size={16}/>Descargar copia</button>}
        <button onClick={() => input.current.click()}><Upload size={16}/>Restaurar copia</button>
        <input type="file" accept=".json,application/json" aria-label="Copia del historial" hidden ref={input} onChange={upload}/>
        {any && <button onClick={() => setConfirm({ all: true })}><Trash2 size={15}/>Borrar historial</button>}
      </div>
      {records.length > 0 && <p className="backup-note">La copia JSON contiene tus consultas y respuestas en texto legible. Al restaurarla, se conservan las lecturas existentes.</p>}
    </>}
  </Dialog>
}
