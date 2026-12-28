import { shelf } from '../privacy/shelf.js'
import { useEffect, useRef, useState } from 'react'
import { cloud, useCloud } from '../cloud/account.js'
import { automaticKey, clearHistory, keepsReadings, deleteReading, importBackup, isHistoryKey, listReadings, saveReading, setReadingConsultant, setReadingPerson } from './history.js'

function enabled() {
  try { return keepsReadings(shelf) } catch { return false }
}

const unable = 'Este navegador no permite guardar la lectura. Puede copiarla desde el mensaje final.'

export function useReadingHistory() {
  // The pointer is read at completion, even if a request was already in flight
  // when the user saved or deleted the current reading.
  const active = useRef(null)
  // Somebody deleted the reading on the table, here or in another tab. It only
  // comes back to the history if they ask for it.
  const declined = useRef(false)
  const [savedId, setSavedId] = useState(null)
  const [automatic, setAutomatic] = useState(enabled)
  const [error, setError] = useState('')
  const [, refresh] = useState(0)
  // What comes from the account also appears here.
  useCloud()
  useEffect(() => cloud?.hold(() => active.current?.id), [])

  function attach(record = null) {
    active.current = record ? { id: record.id, created: record.created, revision: record.revision, real: record.real } : null
    declined.current = false
    setSavedId(record?.id ?? null)
    setError('')
  }

  useEffect(() => {
    function changed(event) {
      if (!event.key || event.key === automaticKey) setAutomatic(enabled())
      if (!isHistoryKey(event.key)) return
      refresh(v => v + 1)
      if (active.current && (!event.key || event.key.endsWith('.' + active.current.id))) {
        attach()
        declined.current = true
        setError('Esta lectura cambió en otra pestaña. Puede guardar la versión de esta mesa por separado.')
      }
    }
    window.addEventListener('storage', changed)
    return () => window.removeEventListener('storage', changed)
  }, [])

  function save(data, reason = 'manual') {
    if (!active.current && reason !== 'manual' && (declined.current || reason !== 'final' || !enabled())) return
    try {
      attach(saveReading(shelf, data, active.current))
      refresh(v => v + 1)
      cloud?.later()
      return true
    } catch (err) {
      if (err.name === 'QuotaExceededError') setError('No hay espacio para guardar. Libere espacio en el historial o copie la lectura desde el mensaje final.')
      else setError(unable)
      return false
    }
  }

  // One that happened away from the site. It never touches the reading that is
  // on the table.
  function register(data) {
    const saved = saveReading(shelf, { ...data, real: true })
    refresh(v => v + 1)
    cloud?.later()
    return saved
  }

  function remove(id) {
    cloud?.erased(id ? [id] : list().records.map(record => record.id))
    if (id) deleteReading(shelf, id)
    else clearHistory(shelf)
    if (!id || id === active.current?.id) {
      attach()
      declined.current = true
    }
    refresh(v => v + 1)
  }

  function changeAutomatic(value) {
    shelf.setItem(automaticKey, String(value))
    setAutomatic(value)
  }

  function name(id, value, consultantId) {
    const record = setReadingPerson(shelf, id, value, consultantId)
    if (active.current?.id === id) active.current = { id, created: record.created, revision: record.revision, real: record.real }
    refresh(v => v + 1)
    cloud?.later()
    return record
  }

  function associate(id, consultantId) {
    const record = setReadingConsultant(shelf, id, consultantId)
    if (active.current?.id === id) active.current = { id, created: record.created, revision: record.revision, real: record.real }
    refresh(v => v + 1)
    cloud?.later()
    return record
  }

  function list() {
    try { return listReadings(shelf) }
    catch { return { records: [], invalid: [], failed: true } }
  }

  function importFile(text) {
    const report = importBackup(shelf, text)
    refresh(v => v + 1)
    cloud?.later()
    return report
  }

  return { automatic, changeAutomatic, savedId, error, attach, save, register, remove, name, associate, list, importFile }
}
