import { useEffect, useRef } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Dialog } from './Dialog'

// One question per screen, asked by Jess like at a real table. The dialog
// stays where it is and only the question changes.
export function StepDialog({ step, total, title, why, close, back, next, children }) {
  const body = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    // Read the new question aloud, but leave the first focus to the dialog.
    // Where there is a keyboard, what has to be written can be typed at once.
    const field = matchMedia('(hover: hover)').matches && body.current.querySelector('input, textarea')
    if (!first.current) (field || body.current).focus()
    first.current = false
  }, [title])
  return <Dialog title={title} name="ask" close={close} footer={<>
    {back && <button type="button" className="text-button" onClick={back.go}>{!back.label && <ArrowLeft size={16}/>}{back.label || 'Atrás'}</button>}
    {next}
  </>}>
    <div className="step" key={title} ref={body} tabIndex={-1} role="group"
      aria-label={(total > 1 && step < total ? 'Pregunta ' + (step + 1) + ' de ' + total + '. ' : '') + title}>
      {why && <p className="lead">{why}</p>}
      {children}
    </div>
  </Dialog>
}

export function Choices({ label, options, value, choose }) {
  return <div className="choices" role="group" aria-label={label}>
    {options.map(([id, name]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => choose(id)}>
      {name}<Check size={17}/>
    </button>)}
  </div>
}
