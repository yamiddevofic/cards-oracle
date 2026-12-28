import { useMemo, useRef, useState } from 'react'
import { Bookmark, ChevronRight, Download, NotebookPen, Search, Trash2, Upload } from 'lucide-react'
import { Dialog } from '../shell/Dialog'
import { backup, matchesReading } from './history.js'
import { foldedName, recipientLimit, rememberedRecipients, rememberRecipient } from './people.js'
import { preview } from './artwork'
import { cloud, useCloud } from '../cloud/account'
import { hasCode } from '../privacy/shelf'

const date = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const unavailable = 'El navegador no permite acceder al historial de este sitio. Revise los permisos de almacenamiento.'

function download(records) {
  const file = new Blob([backup(records)], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.download = 'oraculo-lecturas-' + new Date().toISOString().slice(0, 10) + '.json'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function Entry({ record, active, open, discard, rename, recipients }) {
  const { question, person, spread, deckName, picked, turns, created, real } = record
  const [editing, setEditing] = useState(false)
  const [draft, edit] = useState(person || '')
  const [error, fail] = useState('')
  function saveName(event) {
    event.preventDefault()
    try {
      rename(record.id, draft)
      setEditing(false)
      fail('')
    } catch {
      fail('No se pudo guardar el nombre en este navegador.')
    }
  }
  return <li className={active ? 'active-reading' : ''}>
    <button type="button" className="history-entry" aria-label={'Abrir lectura' + (person ? ' para ' + person : '') + ' de ' + date.format(created) + ' · ' + question} onClick={open}>
      <span className="entry-cards" aria-hidden="true">
        {picked.slice(0, 3).map(c => <img key={c.number} className={c.inverted ? 'inverse' : ''}
          src={preview(c.image)} alt="" loading="lazy" decoding="async"/>)}
      </span>
      <span className="entry-info">
        <span>{date.format(created)}{real && ' · Tirada presencial'}{active && ' · En mesa'}</span>
        <strong>{question}</strong>
        <span>{deckName} · {spread.name} · {picked.length} {picked.length === 1 ? 'carta' : 'cartas'}
          {turns.length > 0 && ' · ' + turns.length + (turns.length === 1 ? ' respuesta' : ' respuestas')}</span>
      </span>
      <ChevronRight size={18}/>
    </button>
    <button type="button" className="icon" title="Eliminar lectura" aria-label={'Eliminar lectura · ' + question} onClick={discard}><Trash2 size={17}/></button>
    {editing ? <form className="history-person-editor" onSubmit={saveName}>
      <label>
        <span>Nombre de quien consulta</span>
        <input type="text" list={'history-recipients-' + record.id} maxLength={recipientLimit} autoComplete="off" value={draft} onChange={event => edit(event.target.value)}/>
        <datalist id={'history-recipients-' + record.id}>{recipients.map(name => <option key={name} value={name}/>)}</datalist>
      </label>
      <button type="submit" className="secondary">Guardar</button>
      <button type="button" className="text-button" onClick={() => { edit(person || ''); fail(''); setEditing(false) }}>Cancelar</button>
      {error && <p role="alert">{error}</p>}
    </form> : <div className="history-person-line">
      <span>{Object.hasOwn(record, 'person') ? 'Para: ' + (person || 'Sin nombre') : 'Sin identificar'}</span>
      <button type="button" className="text-button" onClick={() => { edit(person || ''); fail(''); setEditing(true) }}>
        {Object.hasOwn(record, 'person') ? 'Cambiar' : 'Completar'}
      </button>
    </div>}
  </li>
}

export default function HistoryDialog({ history, close, resume, saveCurrent, onPersonChange, consultants = [], canSave, unsaved, protect, register, role }) {
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [failure, fail] = useState('')
  const [confirm, setConfirm] = useState(null)
  const [recipients, setRecipients] = useState(rememberedRecipients)
  const input = useRef(null)
  const { user } = useCloud()
  const reader = role === 'tarotista'
  const { records, invalid, failed } = useMemo(() => history.list(), [history])
  // By the day it happened, also for those that were written down later.
  const visible = records.filter(r => matchesReading(r, query)).sort((a, b) => b.created - a.created)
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
        : 'No se pudo restaurar el archivo. Elija una copia JSON creada por La Mesa Roja.')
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
  function rename(id, value) {
    const wanted = foldedName(value)
    const consultant = consultants.find(item => foldedName(item.name) === wanted)
    const saved = history.name(id, value, consultant?.id || null)
    setRecipients(rememberRecipient(saved.person).recipients)
    onPersonChange?.(id, saved.person, saved.consultantId)
  }
  return <Dialog title="Historial" name="history" close={confirm ? () => setConfirm(null) : close} footer={confirm && <>
    <button type="button" className="text-button" onClick={() => { setConfirm(null); fail('') }}>Cancelar</button>
    <button type="button" className="primary" onClick={accept}>{confirm.open ? 'Abrir sin guardar' : confirm.discard ? 'Eliminar lectura' : 'Borrar todo'}</button>
  </>}>
    {confirm ? <div className="archive-confirm">
      <p>{confirm.open ? 'Abrir otra lectura cerrará la mesa actual. Se perderá lo que no haya guardado.' :
        confirm.discard ? '¿Eliminar esta lectura y su conversación del historial' + (user ? ' y de su cuenta?' : '?') : '¿Borrar todas las lecturas y conversaciones de este navegador' + (user ? ' y de su cuenta' : '') + '? Esta acción no se puede deshacer.'}</p>
      {(confirm.open || confirm.discard) && <blockquote>{(confirm.open || confirm.discard).question}</blockquote>}
      {confirm.open && canSave && <button className="secondary" onClick={() => { if (saveCurrent()) resume(confirm.open) }}>Guardar la actual y abrir</button>}
      {(failure || history.error) && <p role="alert">{failure || history.error}</p>}
    </div> : failed ? <p role="alert">{unavailable}</p> : <>
      <div className="chips">
        {canSave && <button type="button" className="chip" onClick={saveCurrent}><Bookmark size={16}/>Guardar la lectura actual</button>}
        {reader && <button type="button" className="chip" onClick={register}><NotebookPen size={16}/>Registrar una lectura presencial</button>}
      </div>
      {records.length > 0 && <label className="search"><Search size={17}/>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Buscar lecturas" placeholder="Persona, pregunta, carta o tirada"/>
      </label>}
      {invalid.length > 0 && <p role="alert">Hay entradas que no se pudieron recuperar.</p>}
      {(failure || history.error) && <p role="alert">{failure || history.error}</p>}
      {notice && <p role="status">{notice}</p>}
      {visible.length > 0 ? <ul className="history-list">
        {visible.map(record => <Entry key={record.id} record={record} active={record.id === history.savedId}
          open={() => request(record)} discard={() => setConfirm({ discard: record })} {...{ rename, recipients }}/>) }
      </ul> : <div className="empty">
        {records.length ? <p>No hay lecturas que coincidan con la búsqueda.</p> :
          <p>Aún no hay lecturas guardadas.<br/>{history.automatic ? 'La próxima quedará aquí al revelar la última carta.' : 'En «Su mensaje», toque «Guardar».'}</p>}
      </div>}
      <label className="toggle"><input type="checkbox" checked={history.automatic}
        onChange={e => perform(() => history.changeAutomatic(e.target.checked))}/>Guardar mis lecturas automáticamente</label>
      <div className="note">{user ? 'Se copian en su cuenta.' : 'Están solo en este navegador.' + (reader && cloud ? ' Entre a su cuenta para tenerlas en cualquier dispositivo.' : '')}{hasCode() ? ' Protegidas con su código.' : ' Puede protegerlas con un código para que nadie más las vea aquí.'}
        <div className="note-actions"><button type="button" className="text-button" onClick={protect}>{reader && cloud ? 'Cuenta y privacidad' : 'Privacidad'}</button></div>
      </div>
      <details><summary>Copias y borrado</summary>
      <div className="chips">
        {records.length > 0 && <button type="button" className="chip" onClick={() => perform(() => download(records))}><Download size={16}/>Descargar copia</button>}
        <button type="button" className="chip" onClick={() => input.current.click()}><Upload size={16}/>Restaurar copia</button>
        <input type="file" accept=".json,application/json" aria-label="Copia del historial" hidden ref={input} onChange={upload}/>
        {any && <button type="button" className="chip" onClick={() => setConfirm({ all: true })}><Trash2 size={15}/>Borrar historial</button>}
      </div>
      {records.length > 0 && <p className="meta">La copia JSON contiene sus consultas y respuestas en texto legible. Al restaurarla, se conservan las lecturas existentes.</p>}
      </details>
    </>}
  </Dialog>
}
