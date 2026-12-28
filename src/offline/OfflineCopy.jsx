import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Download, RotateCw, Trash2 } from 'lucide-react'
import { currentCopy, prepareCopy, removeCopy } from './copy'

export default function OfflineCopy() {
  const [copy, setCopy] = useState()
  const [error, warn] = useState('')
  const [progress, update] = useState(null)
  const [confirm, ask] = useState(false)
  const active = useRef(null)
  const busy = progress !== null
  const supported = window.isSecureContext && 'serviceWorker' in navigator && 'caches' in window

  useEffect(() => {
    if (!supported) return
    let mounted = true
    currentCopy().then(saved => { if (mounted) setCopy(saved) })
      .catch(() => { if (mounted) warn('Este navegador bloquea el almacenamiento sin conexión.') })
    return () => {
      mounted = false
      active.current?.abort()
    }
  }, [supported])

  async function change(remove = false) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    warn('')
    update(0)
    ask(false)
    try {
      if (remove) {
        await removeCopy()
        setCopy(null)
      } else setCopy(await prepareCopy(controller.signal, update))
    } catch (error) {
      if (!controller.signal.aborted) warn(error.name === 'QuotaExceededError' ?
        'No hay espacio suficiente para los mazos.' : 'No se pudo completar la operación. Revise el acceso al sitio y vuelva a intentarlo.')
    } finally {
      update(null)
      active.current = null
    }
  }

  return <div className="offline-copy">
    <div className="offline-line">
      <strong>Uso sin conexión</strong>
      {copy && !busy && <span role="status"><CheckCircle2 size={15}/>Copia lista · {new Date(copy.date).toLocaleDateString('es-CO')}</span>}
    </div>
    {!supported ? <p>Abra la app en localhost o HTTPS con un navegador compatible para guardar una copia.</p>
      : busy ? <>
        <progress aria-label="Preparando uso sin conexión" value={progress} max={100}/>
        <div className="offline-line">
          <span role="status">Preparando los mazos · {progress} %</span>
          <button type="button" className="chip" onClick={() => active.current?.abort()}>Cancelar</button>
        </div>
        <p>Mantenga los ajustes abiertos hasta que termine la descarga.</p>
      </> : confirm ? <>
        <p>Se eliminará la copia de la aplicación y los mazos. Sus lecturas, notas y ajustes se conservarán.</p>
        <div className="offline-line">
          <button type="button" className="chip" onClick={() => ask(false)}>Cancelar</button>
          <button type="button" className="chip" onClick={() => change(true)}>Eliminar copia</button>
        </div>
      </> : <>
        <p>{copy ? 'Puede abrir esta misma dirección sin conexión. Actualice la copia tras los cambios de la aplicación.' :
          'Guarde la mesa, los siete mazos y sus significados en este navegador (unos 60 MB).'}
          {' '}La IA sin internet requiere Ollama y un modelo local instalado.</p>
        {copy !== undefined && <div className="offline-line">
          <button type="button" className="chip" onClick={() => change()}>{copy ? <><RotateCw size={14}/>Actualizar copia</> : <><Download size={15}/>Preparar sin conexión</>}</button>
          {copy && <button type="button" className="chip" onClick={() => ask(true)}><Trash2 size={14}/>Quitar copia</button>}
        </div>}
      </>}
    {error && <p role="alert">{error}</p>}
  </div>
}
