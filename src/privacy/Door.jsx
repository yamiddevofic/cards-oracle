import { useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { brand } from '../sharing/links'
import { codeLength } from './vault'
import { enter, forget, visit } from './shelf'
import './door.css'

// With a code, the readings of this browser are encrypted and nobody sees them
// by just opening the site. Whoever does not have it can use the table empty.
export default function Door({ open }) {
  const [code, write] = useState('')
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  const [lost, lose] = useState(false)
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    wait(true)
    warn('')
    try { await enter(code); open() } catch (problem) {
      warn(problem.message || 'No se pudo abrir.')
      write('')
      wait(false)
    }
  }
  return <main className="door">
    <div className="door-card">
      <LockKeyhole size={30}/>
      <h1>{brand}</h1>
      {lost ? <>
        <p>El código no se puede recuperar: nadie más lo tiene. Puede borrar de este navegador las lecturas, los perfiles y los ajustes, y empezar de nuevo. Lo que ya copió a su cuenta volverá cuando entre a ella.</p>
        <div className="door-actions">
          <button type="button" className="secondary" onClick={() => { forget(); location.reload() }}>Borrar lo de este navegador</button>
          <button type="button" className="text-button" onClick={() => lose(false)}>Volver</button>
        </div>
      </> : <>
        <p>Las lecturas de este navegador están protegidas con un código.</p>
        <form onSubmit={submit}>
          <input type="password" autoFocus autoComplete="current-password" aria-label="Código" placeholder="Código" maxLength={codeLength.most} value={code} onChange={e => write(e.target.value)}/>
          <button className="primary" disabled={busy || !code}>{busy ? 'Abriendo…' : 'Entrar'}</button>
          {error && <p role="alert">{error}</p>}
        </form>
        <div className="door-actions">
          <button type="button" className="text-button" onClick={() => { visit(); open() }}>Seguir como visita</button>
          <button type="button" className="text-button" onClick={() => lose(true)}>Olvidé el código</button>
        </div>
      </>}
    </div>
  </main>
}
