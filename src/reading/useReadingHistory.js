import { useEffect, useRef, useState } from 'react'
import { automaticKey, clearHistory, deleteReading, importBackup, isHistoryKey, listReadings, saveReading } from './history.js'

function enabled() {
  try { return window.localStorage.getItem(automaticKey) === 'true' } catch { return false }
}

const unable = 'Este navegador no permite guardar la lectura. Puedes copiarla desde el mensaje final.'

export function useReadingHistory() {
  // The pointer is read at completion, even if a request was already in flight
  // when the user saved or deleted the current reading.
  const active = useRef(null)
  const [savedId, setSavedId] = useState(null)
  const [automatic, setAutomatic] = useState(enabled)
  const [error, setError] = useState('')
  const [, refresh] = useState(0)

  function attach(record = null) {
    active.current = record ? { id: record.id, created: record.created, revision: record.revision } : null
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
        setError('Esta lectura cambió en otra pestaña. Puedes guardar la versión de esta mesa por separado.')
      }
    }
    window.addEventListener('storage', changed)
    return () => window.removeEventListener('storage', changed)
  }, [])

  function save(data, reason = 'manual') {
    if (!active.current && reason !== 'manual' && !(reason === 'final' && enabled())) return
    try {
      attach(saveReading(window.localStorage, data, active.current))
      refresh(v => v + 1)
      return true
    } catch (err) {
      if (err.name === 'QuotaExceededError') setError('No hay espacio para guardar. Libera espacio en el historial o copia la lectura.')
      else setError(unable)
      return false
    }
  }

  function remove(id) {
    if (id) deleteReading(window.localStorage, id)
    else clearHistory(window.localStorage)
    if (!id || id === active.current?.id) attach()
    refresh(v => v + 1)
  }

  function changeAutomatic(value) {
    window.localStorage.setItem(automaticKey, String(value))
    setAutomatic(value)
  }

  function list() {
    try { return listReadings(window.localStorage) }
    catch { return { records: [], invalid: [], failed: true } }
  }

  function importFile(text) {
    const report = importBackup(window.localStorage, text)
    refresh(v => v + 1)
    return report
  }

  return { automatic, changeAutomatic, savedId, error, attach, save, remove, list, importFile }
}
