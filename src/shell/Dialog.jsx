import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import { useStage } from '../scene/useStage'
import { JessSeat } from '../jess/Jess'
import { longest } from './words'
import './panels.css'

// `kind` decides the place: a centred card for one question, a wide sheet to
// explore, or a side panel that leaves the table in sight while reading.
// Jess sits next to the title, and `status` is what she is doing right now.
// `back` is the step before; the Back of a phone and Escape also go there.
export function Dialog({ title, status, close, children, kind = 'card', quote, name = '', tools, footer, heading = true, back, backLabel = 'Volver', seat, view }) {
  const ref = useRef(null)
  const body = useRef(null)
  const id = useId()
  const stage = useStage()
  const side = kind === 'side'
  useEffect(() => {
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [])
  // Another view of the same panel is read from its beginning.
  useLayoutEffect(() => { body.current.scrollTop = 0 }, [view])
  useLayoutEffect(() => {
    if (!side || !stage) return
    const node = ref.current
    // The camera steps aside to keep the whole spread next to the panel.
    const measure = () => {
      const { width, height } = node.getBoundingClientRect()
      const below = width > innerWidth * 0.8
      node.style.setProperty('--over-right', below ? '0px' : width + 'px')
      node.style.setProperty('--over-bottom', below ? height + 'px' : '0px')
      stage.cover(below ? { bottom: Math.min(height, innerHeight * 0.62) } : { right: width })
    }
    const size = new ResizeObserver(measure)
    size.observe(node)
    window.addEventListener('resize', measure)
    return () => {
      size.disconnect()
      window.removeEventListener('resize', measure)
      stage.cover(null)
    }
  }, [side, stage])
  return <dialog ref={ref} className={['panel-' + kind, name].filter(Boolean).join(' ')} aria-labelledby={heading ? id : undefined} aria-label={heading ? undefined : title}
    onCancel={e => { if (e.target === ref.current) { e.preventDefault(); (back || close)() } }}
    // A phone may close it without asking.
    onClose={e => { if (e.target === ref.current && !ref.current.open) close() }}
    onClick={e => { if (e.target === ref.current) close() }}>
    <section data-quote={quote?.path} data-quote-title={quote?.title} data-quote-image={quote?.image}>
      <div className="dialog-head">
        {back && <button type="button" className="icon" aria-label={backLabel} title={backLabel} onClick={back}><ArrowLeft size={19}/></button>}
        <JessSeat size={seat || (name === 'ask' ? 72 : undefined)}/>
        <div className="dialog-title">
          {heading && <h2 id={id} style={{ '--word': longest(title) }}>{title}</h2>}
          <p role="status">{status}</p>
        </div>
        {tools}
        <button type="button" className="icon close" aria-label="Cerrar" onClick={close}><X size={19}/></button>
      </div>
      <div className="dialog-body" ref={body}>{children}</div>
      {footer && <div className="dialog-foot">{footer}</div>}
    </section>
  </dialog>
}

export function Tabs({ label, options, value, change }) {
  return <div className="tabs" role="group" aria-label={label}>
    {options.map(([id, name]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => change(id)}>{name}</button>)}
  </div>
}
