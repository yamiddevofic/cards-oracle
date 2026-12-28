import { useId, useRef, useState } from 'react'
import { earliestBirth, longDate, validBirthDate } from '../reading/profile'
import './birth.css'

const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const digits = (text, most) => text.replace(/\D/g, '').slice(0, most)

function split(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '')
  return match ? { day: String(Number(match[3])), month: String(Number(match[2])), year: match[1] } : { day: '', month: '', year: '' }
}
const join = ({ day, month, year }) => day && month && year.length === 4 ? year + '-' + month.padStart(2, '0') + '-' + day.padStart(2, '0') : ''

function problem(parts) {
  if (Number(parts.day) > 31) return 'El día va del 1 al 31.'
  const iso = join(parts)
  if (!iso) return ''
  const year = Number(parts.year)
  if (year < earliestBirth) return 'Escriba un año desde ' + earliestBirth + '.'
  if (validBirthDate(iso)) return ''
  return year > new Date().getFullYear() ? 'Ese año todavía no llega.' : validBirthDate(iso, new Date(9999, 0)) ? 'Esa fecha todavía no llega.' : 'Esa fecha no existe. Revise el día y el mes.'
}

// Day, month and year, in the order they are said. Each part moves on to the
// next one when it is complete, and the date is read back in words. `change`
// receives a valid date, or an empty text.
export default function BirthDate({ value, change, label = 'Fecha de nacimiento', done }) {
  const [parts, write] = useState(() => split(value))
  const id = useId()
  const month = useRef(null), year = useRef(null)
  function commit(next, focus) {
    write(next)
    const iso = join(next)
    change(validBirthDate(iso) && Number(next.year) >= earliestBirth ? iso : '')
    focus?.current?.focus()
  }
  function paste(event) {
    const match = /^\s*(\d{1,2})[\s/.-]+(\d{1,2})[\s/.-]+(\d{4})\s*$/.exec(event.clipboardData.getData('text'))
    if (!match) return
    event.preventDefault()
    commit({ day: String(Number(match[1])), month: String(Number(match[2])), year: match[3] })
  }
  const enter = event => { if (event.key === 'Enter' && done) { event.preventDefault(); done() } }
  const warning = problem(parts)
  const iso = join(parts)
  return <div className="birth-date" role="group" aria-label={label} onPaste={paste}>
    <div className="birth-parts">
      <label><span>Día</span><input type="text" inputMode="numeric" autoComplete="bday-day" placeholder="18" value={parts.day} aria-describedby={id}
        onKeyDown={enter} onChange={e => { const day = digits(e.target.value, 2); commit({ ...parts, day }, day.length === 2 || Number(day) > 3 ? month : undefined) }}/></label>
      <label><span>Mes</span><select ref={month} autoComplete="bday-month" value={parts.month} data-empty={!parts.month || undefined} aria-describedby={id}
        onChange={e => commit({ ...parts, month: e.target.value }, parts.year ? undefined : year)}>
        <option value="" disabled>Elija</option>
        {months.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
      </select></label>
      <label><span>Año</span><input ref={year} type="text" inputMode="numeric" autoComplete="bday-year" placeholder="1990" value={parts.year} aria-describedby={id}
        onKeyDown={enter} onChange={e => commit({ ...parts, year: digits(e.target.value, 4) })}/></label>
    </div>
    <p id={id} className="birth-said" role="status" data-warn={warning ? '' : undefined}>{warning || (iso && longDate(iso))}</p>
  </div>
}
