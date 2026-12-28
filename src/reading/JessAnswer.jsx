import { useContext, useState } from 'react'
import { Bookmark, BookmarkCheck, Sparkles } from 'lucide-react'
import { ReadingTools } from './readingTools'
import { useJessAnswer } from './useJessAnswer'
import Trouble from '../shell/Trouble'

export function KeepButton({ saved, save }) {
  return <button type="button" className="chip" disabled={saved} onClick={save}>{saved ? <BookmarkCheck size={15}/> : <Bookmark size={15}/>}{saved ? 'Guardado' : 'Guardar'}</button>
}

// What Jess writes on request, whether it sums up a card or relates several.
// It can be kept right here.
export default function JessAnswer({ id, ask, label, waiting, need, entry }) {
  const { config, settings } = useContext(ReadingTools)
  const { text, error, pending, waiting: reason, available, busy, write, stop, save, saved } = useJessAnswer({ id, ask, entry })
  const [hidden, hide] = useState(false)
  if (!available) return <div className="connection-tools">
    <button type="button" className="chip" onClick={settings}><Sparkles size={15}/>{config.offline ? 'Sin internet · Elegir IA local' : config.provider === 'basic' ? need : 'Agregar la clave de la IA'}</button>
  </div>
  return <div className="jess-answer">
    {text && !hidden && <div className="ai-response"><p data-quote={pending ? undefined : ''}>{text}</p></div>}
    <div className="connection-tools">
      {pending ? <>
        <p role="status" className="meta">{reason || waiting}</p>
        <button type="button" className="chip" onClick={stop}>Detener</button>
      </> : text ? <>
        <KeepButton {...{ saved, save }}/>
        <button type="button" className="chip" onClick={() => hide(!hidden)}>{hidden ? 'Ver lo que dijo Jess' : 'Ocultar'}</button>
      </> : !error && <button type="button" className="chip" onClick={write} disabled={busy}><Sparkles size={15}/>{label}</button>}
    </div>
    {error && !pending && <Trouble issue={error} {...(error.kind !== 'storage' && { retry: write, settings })}/>}
  </div>
}
