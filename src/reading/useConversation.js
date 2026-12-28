import { useEffect, useRef, useState } from 'react'
import { attend } from './attend.js'
import { asksForNewDraw, clarify } from './conversation.js'
import { cleanQuote } from './fragment.js'
import { providerName } from './providers.js'
import { afterFailure, trouble, waitText } from './trouble.js'

// Lives with the reading, independently of which dialog is visible. It opens
// with the first card: `subject` is the message once there is one, and what
// has been turned over until then.
export function useConversation(config, subject, setConnection, onAnswered, profile) {
  const [turns, setTurns] = useState([])
  const [draft, setDraft] = useState('')
  const [focus, setFocus] = useState(null)
  const [quote, setQuote] = useState('')
  const [pending, setPending] = useState(null)
  // A sentence about what was written, or a problem from trouble.js.
  const [error, setError] = useState('')
  const [stage, tell] = useState('')
  const active = useRef(null)
  const vectors = useRef(new Map())
  const answered = useRef(onAnswered)
  const log = useRef([])

  useEffect(() => { answered.current = onAnswered })
  useEffect(() => () => active.current?.abort(), [])
  useEffect(() => { vectors.current.clear() }, [config.embeddingModel])

  function cancel() {
    active.current?.abort()
    active.current = null
    setPending(null)
    setError('')
  }

  // What was already written stays in the talk, so that it can be followed up.
  // Before the first word the doubt goes back to the field.
  function stop() {
    if (!active.current) return
    const answer = pending?.answer?.trim()
    cancel()
    if (!answer) return
    const { answer: partial, ...turn } = pending
    const cut = [...turns, { ...turn, answer: partial.trim().replace(/[,;:.…]*$/, '') + '…' }]
    log.current = cut
    setTurns(cut)
    setDraft('')
    setQuote('')
    answered.current(cut, true)
  }

  function reset(saved = []) {
    cancel()
    vectors.current.clear()
    log.current = saved
    setTurns(saved)
    setDraft('')
    setQuote('')
    setFocus(null)
  }

  function edit(text) {
    setError('')
    setDraft(text)
  }

  // A fragment stays above the field until it is asked about or taken away.
  function cite(text, card = null) {
    setError('')
    setQuote(cleanQuote(text))
    setFocus(card)
  }

  async function send(text = draft, card = focus) {
    const question = text.trim()
    if (!question || !subject || active.current || config.provider === 'basic') return
    setDraft(question)
    if (asksForNewDraw(question)) {
      setError('Seguimos con las cartas que ya salieron. Puede preguntar por una carta, su posición o el consejo que recibió.')
      return
    }
    const { reading, text: message, cards, at } = subject
    let turn = { question, ...(quote && { quote }), focus: card, by: providerName[config.provider] + ' · ' + config.model, ...(!message && { early: true }) }
    const here = row => Number.isInteger(row.focus) ? { ...row, focus: at(row.focus) } : row
    const controller = new AbortController()
    active.current = controller
    setPending(turn)
    setError('')
    tell('')
    function report(memory) {
      turn = { ...turn, memory }
      if (!controller.signal.aborted) setPending(turn)
    }
    try {
      const answer = await attend(config, signal => clarify(config, { reading, text: message }, turns.map(here), here(turn), signal, partial => {
        if (!controller.signal.aborted) setPending({ ...turn, answer: partial })
      }, { cards, cache: vectors.current, report, profile }), { signal: controller.signal, tell })
      if (controller.signal.aborted) return
      const completed = [...turns, { ...turn, answer }]
      log.current = completed
      setTurns(completed)
      answered.current(completed)
      setDraft('')
      setQuote(old => old === quote ? '' : old)
      setConnection({ state: 'success' })
    } catch (error) {
      if (controller.signal.aborted) return
      const problem = trouble(error, config.provider)
      setConnection(afterFailure(problem))
      setError(problem)
    } finally {
      if (active.current === controller) {
        active.current = null
        setPending(null)
      }
    }
  }

  return { turns, draft, edit, pending, waiting: pending ? waitText(stage) : '', error, setError, focus, setFocus, quote, cite, send, stop, cancel, reset,
    said: () => log.current, contextCache: () => vectors.current }
}
