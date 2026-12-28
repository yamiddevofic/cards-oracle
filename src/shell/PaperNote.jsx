import { useLayoutEffect, useRef, useState } from 'react'
import { useLayer } from '../scene/useStage'

const still = () => ({ items: [], moving: false })

// The question and what the reader told about it, on a strip of paper beside
// the cards. It lies on the cloth: it follows the same camera as the table.
export default function PaperNote({ question, person, context }) {
  const holder = useRef(null)
  const sheet = useRef(null)
  const [open, unfold] = useState(false)
  const [folded, measure] = useState(false)
  useLayer('note', holder, still, [])
  useLayoutEffect(() => {
    if (open) return
    const node = sheet.current
    const check = () => measure([node, ...node.querySelectorAll('p, dd')].some(el => el.scrollHeight > el.clientHeight + 2))
    const size = new ResizeObserver(check)
    size.observe(node)
    check()
    return () => size.disconnect()
  }, [open, question, context])
  const more = folded || open
  return <aside className="paper-note" ref={holder} aria-label={person ? 'Consulta para ' + person : 'Su consulta'} data-open={open || undefined}>
    <div className="paper-strip">
      <div className="paper-sheet" ref={sheet}>
        <small className="paper-person">Para: {person || 'Sin nombre'}</small>
        <p>{question}</p>
        {context.length > 0 && <dl>{context.map(({ prompt, answer }, i) => <div key={i}><dt>{prompt}</dt><dd>{answer}</dd></div>)}</dl>}
      </div>
      {more && <button type="button" aria-expanded={open} aria-label={open ? 'Plegar su consulta' : 'Leer su consulta completa'} onClick={() => unfold(!open)}/>}
    </div>
  </aside>
}
