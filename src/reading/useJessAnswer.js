import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useThinking } from '../jess/useJess'
import { ReadingTools } from './readingTools'
import { attend } from './attend'
import { canAsk } from './clouds'
import { afterFailure, trouble, waitText } from './trouble'
import { isKept } from './kept'

// Something Jess writes about the cards in front. `ask` receives the signal
// and a function for the text that is being written; `id` is the question, and
// what she has already answered to it is not asked again.
export function useJessAnswer({ id, ask, entry }) {
  const { config, setConnection, insights, busy, kept, keep } = useContext(ReadingTools)
  const [text, show] = useState(() => insights.get(id) || '')
  // A problem from trouble.js, or null.
  const [error, warn] = useState(null)
  const [stage, tell] = useState('')
  const [pending, wait] = useState(false)
  const request = useRef()
  useThinking(pending)
  useEffect(() => () => {
    request.current?.abort()
    request.current = null
  }, [])
  const { provider } = config
  const available = canAsk(config)

  const write = useCallback(async () => {
    if (request.current || busy || !available) return
    const cached = insights.get(id)
    if (cached) return show(cached)
    const controller = new AbortController()
    request.current = controller
    const { signal } = controller
    warn(null)
    tell('')
    wait(true)
    try {
      const answer = await attend(config, watched => ask(watched, partial => { if (!signal.aborted) show(partial) }), { signal, tell, brief: true })
      if (signal.aborted) return
      if (insights.size >= 64) insights.delete(insights.keys().next().value)
      insights.set(id, answer)
      show(answer)
      setConnection({ state: 'success' })
    } catch (e) {
      if (signal.aborted) return
      show('')
      const problem = trouble(e, provider)
      warn(problem)
      setConnection(afterFailure(problem))
    } finally {
      if (request.current === controller) {
        request.current = null
        wait(false)
      }
    }
  }, [id, ask, available, busy, insights, config, provider, setConnection])

  function stop() {
    request.current?.abort()
    request.current = null
    show('')
    wait(false)
  }
  function save() {
    try { keep({ ...entry, text }) } catch { warn({ kind: 'storage', title: 'No se pudo guardar', text: 'El navegador no tiene espacio o no permite guardar en este sitio.' }) }
  }
  return { text, error, pending, waiting: pending ? waitText(stage) : '', available, busy, write, stop, save, saved: !!text && isKept(kept, entry.ref, text) }
}
