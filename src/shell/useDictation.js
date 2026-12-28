import { useEffect, useRef, useState } from 'react'

// Dictation belongs to the browser. One recognizer at a time, whatever field
// it is writing to.
export function useDictation(online) {
  const voice = useRef(null)
  const [listening, listen] = useState(false)
  useEffect(() => () => voice.current?.abort(), [])
  function stop() {
    voice.current?.abort()
    voice.current = null
    listen(false)
  }
  function dictate({ value, write, limit, warn }) {
    if (listening) return voice.current?.stop()
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) return warn('Este navegador no admite dictado. Escriba su pregunta o use el micrófono del teclado.')
    const recognizer = new Speech()
    voice.current = recognizer
    recognizer.lang = 'es-CO'
    recognizer.interimResults = true
    recognizer.onresult = e => {
      if (voice.current === recognizer) write((value.trim() + ' ' + e.results[0][0].transcript).trim().slice(0, limit))
    }
    recognizer.onerror = e => {
      if (voice.current === recognizer && e.error !== 'aborted') warn(e.error === 'not-allowed' ? 'Active el permiso del micrófono o escriba el texto.' :
        e.error === 'network' || !online ? 'Este navegador necesita conexión para dictar. Puede escribir el texto.' :
        'No pude escucharle. Pruebe de nuevo o escriba el texto.')
    }
    recognizer.onend = () => { if (voice.current === recognizer) listen(false) }
    warn('')
    try { recognizer.start(); listen(true) }
    catch { warn('No se pudo iniciar el dictado. Escriba su pregunta.') }
  }
  return { listening, dictate, stop }
}
