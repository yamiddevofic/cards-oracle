import { useEffect, useRef, useState } from 'react'
import { ReadingMismatch } from './checkReading.js'
import { asksForNewDraw, clarify } from './conversation.js'
import { connectionError, providerName } from './providers.js'

// Lives with the reading, independently of which dialog is visible.
export function useConversation(config, result, setConnection, cards, onAnswered) {
  const [turns, setTurns] = useState([])
  const [draft, setDraft] = useState('')
  const [focus, setFocus] = useState(null)
  const [pending, setPending] = useState(null)
  const [error, setError] = useState('')
  const active = useRef(null)
  const vectors = useRef(new Map())

  useEffect(() => () => active.current?.abort(), [])
  useEffect(() => { vectors.current.clear() }, [config.embeddingModel])

  function cancel() {
    active.current?.abort()
    active.current = null
    setPending(null)
    setError('')
  }

  function reset(saved = []) {
    cancel()
    vectors.current.clear()
    setTurns(saved)
    setDraft('')
    setFocus(null)
  }

  function edit(text) {
    setError('')
    setDraft(text)
  }

  async function send() {
    const question = draft.trim()
    if (!question || !result?.text || result.loading || active.current || config.provider === 'basic') return
    if (asksForNewDraw(question)) {
      setError('Seguimos con las cartas que ya salieron. Puedes preguntar por una carta, su posición o el consejo que recibiste.')
      return
    }
    let turn = { question, focus, by: providerName[config.provider] + ' · ' + config.model }
    const controller = new AbortController()
    active.current = controller
    setPending(turn)
    setError('')
    function report(memory) {
      turn = { ...turn, memory }
      if (!controller.signal.aborted) setPending(turn)
    }
    try {
      const answer = await clarify(config, result, turns, turn, controller.signal, partial => {
        if (!controller.signal.aborted) setPending({ ...turn, answer: partial })
      }, { cards, cache: vectors.current, report })
      if (controller.signal.aborted) return
      const completed = [...turns, { ...turn, answer }]
      setTurns(completed)
      onAnswered(completed)
      setDraft('')
      setConnection({ state: 'success' })
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof ReadingMismatch) {
        setConnection({ state: 'success' })
        setError('La respuesta no respetó las cartas de tu tirada. Puedes volver a enviar tu duda.')
      } else {
        const detail = connectionError(error, config.provider)
        setConnection({ state: 'error', detail })
        setError(detail)
      }
    } finally {
      if (active.current === controller) {
        active.current = null
        setPending(null)
      }
    }
  }

  return { turns, draft, edit, pending, error, setError, focus, setFocus, send, cancel, reset,
    contextCache: () => vectors.current }
}
