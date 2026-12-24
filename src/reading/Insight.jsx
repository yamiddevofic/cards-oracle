import { useContext, useEffect, useRef, useState } from 'react'
import { LoaderCircle, Sparkles } from 'lucide-react'
import { DECK_OPTIONS } from '../constants/decks'
import { ReadingTools } from './readingTools'
import { reference } from './personal'
import { studyData, deepen } from './deepen'
import { connectionError, providerName } from './providers'
import { ReadingMismatch } from './checkReading'

export default function Insight({ cards, group, spread, question, library }) {
  const { deck, notes, book, config, question: original, clarifications } = useContext(ReadingTools)
  const which = library || deck
  const deckName = DECK_OPTIONS.find(d => d.value === which).label
  const local = {}
  if (library) {
    for (const indices of [group.indices, ...group.indices.map(i => [i])]) {
      local[indices.join('-')] = book[reference(library, cards, indices)]
    }
  }
  const data = studyData({ cards, deckName, group, spread, question: library ? question : original,
    notes: library ? local : notes, clarifications: library ? [] : clarifications })
  // A change of face, query, note, axis or model unmounts the old request.
  // The cache is local to this table and contains no credentials.
  const id = JSON.stringify([config.provider, config.model, !!library, group.key, data])
  return <Response key={id} id={id} data={data} group={group}/>
}

function Response({ id, data, group }) {
  const { config, settings, setConnection, insights, busy } = useContext(ReadingTools)
  const [text, show] = useState(() => insights.get(id) || '')
  const [error, warn] = useState('')
  const [pending, wait] = useState(false)
  const [hidden, hide] = useState(false)
  const request = useRef()
  useEffect(() => () => request.current?.abort(), [])
  function stop() {
    request.current?.abort()
    request.current = null
    show('')
    wait(false)
  }
  const { provider, model } = config
  const by = providerName[provider]
  if (config.offline || provider === 'basic' || (provider === 'openrouter' && !config.key)) return <div className="connection-tools">
    <button onClick={settings}><Sparkles size={15}/>{config.offline ? 'Sin internet · Elegir IA local' : provider === 'basic' ? 'Configurar IA' : 'Añadir clave de OpenRouter'}</button>
  </div>
  async function requestReading() {
    if (request.current || busy) return
    const cached = insights.get(id)
    if (cached) { show(cached); hide(false); return }
    const controller = new AbortController()
    request.current = controller
    const { signal } = controller
    warn('')
    wait(true)
    try {
      const answer = await deepen(config, data, group, signal, partial => {
        if (!signal.aborted) show(partial)
      })
      if (signal.aborted) return
      if (insights.size >= 64) insights.delete(insights.keys().next().value)
      insights.set(id, answer)
      show(answer)
      setConnection({ state: 'success' })
    } catch (e) {
      if (signal.aborted) return
      show('')
      const invalid = e instanceof ReadingMismatch
      const detail = invalid ? 'La respuesta no respetó las cartas o sus orientaciones.' : connectionError(e, provider)
      warn(detail)
      setConnection(invalid ? { state: 'success' } : { state: 'error', detail })
    } finally {
      if (request.current === controller) {
        request.current = null
        wait(false)
      }
    }
  }
  return <>
    {text && !hidden && <div className="ai-response">
      <span><Sparkles size={14}/> {by} · {model}</span><p>{text}</p>
    </div>}
    <div className="connection-tools">
      {pending ? <>
        <span role="status"><LoaderCircle className="spin" size={15}/>{by} está leyendo las cartas…</span>
        <button onClick={stop}>Cancelar</button>
      </> : text ? <button onClick={() => hide(!hidden)}>{hidden ? 'Ver interpretación con IA' : 'Ocultar interpretación con IA'}</button> :
        <button onClick={requestReading} disabled={busy} title={by + ' · ' + model}>
          <Sparkles size={15}/>{error ? 'Reintentar' : 'Profundizar con IA'} · {by}
        </button>}
      {error && <><button onClick={settings}>Ajustes</button><span role="alert">{error}</span></>}
    </div>
  </>
}
