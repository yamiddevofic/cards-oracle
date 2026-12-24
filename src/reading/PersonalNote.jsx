import { useContext, useState } from 'react'
import { Check, PenLine, Trash2 } from 'lucide-react'
import { ReadingTools } from './readingTools'
import { cleanNote, noteLimit, reference } from './personal'
import './personal.css'

export default function PersonalNote({ cards, indices, library }) {
  const { book, deck, notes, commit, config, busy } = useContext(ReadingTools)
  const id = indices.join('-')
  const ref = reference(library || deck, cards, indices)
  const saved = book[ref]
  const note = library ? saved : notes[id]
  const [draft, edit] = useState(null)
  const [error, warn] = useState('')
  const [confirm, ask] = useState(false)
  const single = indices.length === 1
  const subject = single ? 'esta carta' : 'esta combinación'
  const label = indices.map(i => cards[i].title + (cards[i].inverted ? ' (invertida)' : '')).join(' → ')
  const remembered = saved && saved.text === note?.text && saved.primary === note.primary
  const pending = busy && !library
  function finish(value, remember) {
    try {
      commit({ id, ref, note: cleanNote(value), library, remember })
      edit(null)
      warn('')
      ask(false)
    } catch {
      warn('No se pudo guardar en el navegador. Revisa el espacio disponible o guarda solo en esta tirada.')
    }
  }
  function start() {
    ask(false)
    warn('')
    edit({ text: note?.text || '', primary: !!note?.primary, remember: !!(library || remembered) })
  }
  return <div className={'personal' + (note || draft ? ' filled' : '')}>
    {!draft ? <>
      <button className="write-note" onClick={start} aria-label={(note ? 'Editar mi significado de ' : 'Añadir significado a ') + subject}>
        <PenLine size={14}/>{note ? (note.primary ? 'Mi significado principal' : 'Mi interpretación') :
          (single ? 'Añadir mi significado' : 'Anotar la combinación')}
      </button>
      {note && <><p>{note.text}</p><button className="note-scope" onClick={start}>
        {remembered ? 'Recordado para futuras tiradas' : 'En esta tirada'} · Editar
      </button></>}
    </> : <div className="note-body">
      <strong>{label}</strong>
      <textarea autoFocus aria-label={'Mi interpretación de ' + subject} rows={3} maxLength={noteLimit}
        value={draft.text} placeholder={single ? '¿Qué representa para ti esta carta?' : '¿Qué ves al leer estas cartas juntas?'}
        onChange={e => edit({ ...draft, text: e.target.value })}/>
      <div className="note-modes" role="group" aria-label="Uso de mi interpretación">
        <button aria-pressed={!draft.primary} onClick={() => edit({ ...draft, primary: false })}>Complementar</button>
        <button aria-pressed={draft.primary} onClick={() => edit({ ...draft, primary: true })}>Dar prioridad a la mía</button>
      </div>
      {!library && <label>
        <input type="checkbox" checked={draft.remember} onChange={e => edit({ ...draft, remember: e.target.checked })}/>
        Recordar en futuras tiradas
      </label>}
      <p className="note-help">{draft.remember ? 'Se recuerda en este navegador con el mismo mazo, orden y orientación.' :
        'Se conserva con esta lectura si la guardas en el historial.'}
        {' '}Al usar IA, {config.provider === 'openrouter' ? 'la nube' : 'el modelo'} recibirá esta nota como contexto.</p>
      {saved && draft.remember && !remembered && <p>Se actualizará el significado que ya guardaste para {subject}.</p>}
      {error && <p role="alert">{error}</p>}
      {pending && <p>Espera a que termine la respuesta para cambiar tu interpretación.</p>}
      {confirm ? <div className="note-buttons">
        <span>{draft.remember && saved ? '¿Borrarla también para futuras tiradas?' : '¿Quitar esta nota de la tirada?'}</span>
        <button onClick={() => ask(false)}>Cancelar</button>
        <button className="confirm-note" disabled={pending} onClick={() => finish(null, draft.remember && !!saved)}>Sí, quitar</button>
      </div> : <div className="note-buttons">
        {note && <button aria-label="Quitar significado" onClick={() => ask(true)}><Trash2 size={16}/></button>}
        <button onClick={() => edit(null)}>Cancelar</button>
        <button className="confirm-note" disabled={pending || !draft.text.trim()} onClick={() => finish(draft, draft.remember)}><Check size={14}/>Guardar significado</button>
      </div>}
    </div>}
  </div>
}
