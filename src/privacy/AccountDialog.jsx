import { useState } from 'react'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { Dialog } from '../shell/Dialog'
import CloudCopy from '../cloud/CloudCopy'
import { cloud, useCloud } from '../cloud/account'
import { useRole } from '../shell/useRole'
import { codeLength } from './vault'
import { dropCode, hasCode, isVisitor, setCode, settled } from './shelf'

// Setting the code, changing it and closing the site again.
// The form opens below the fold: bring it in and start in its first field.
const reach = node => { node?.querySelector('input').focus({ preventScroll: true }); node?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }

function Code() {
  const [on, turn] = useState(hasCode)
  const [editing, edit] = useState(false)
  const [code, write] = useState('')
  const [again, repeat] = useState('')
  const [busy, wait] = useState(false)
  const [notice, tell] = useState('')
  const [error, warn] = useState('')
  async function save(event) {
    event.preventDefault()
    if (code.length < codeLength.least) return warn('Use al menos ' + codeLength.least + ' caracteres.')
    if (code !== again) return warn('Los dos códigos no coinciden.')
    wait(true)
    warn('')
    try {
      await setCode(code)
      tell(on ? 'Código cambiado.' : 'Listo. Se le pedirá al abrir el sitio en este navegador.')
      turn(true)
      edit(false)
    } catch { warn('No se pudo guardar el código en este navegador.') }
    write('')
    repeat('')
    wait(false)
  }
  async function remove() {
    wait(true)
    try { await dropCode(); turn(false); tell('El código se quitó.') } catch { warn('No se pudo quitar el código.') }
    wait(false)
  }
  const field = (value, set, label) => <label><span>{label}</span><input type="password" autoComplete="new-password" maxLength={codeLength.most} value={value} onChange={e => { set(e.target.value); warn('') }}/></label>
  return <section>
    <h3>Código para abrir el sitio</h3>
    <p>{on ? 'Sus lecturas, perfiles y notas están cifrados en este navegador.' : 'Con un código, sus lecturas y los datos de las personas quedan cifrados y nadie más los ve al usar este computador.'}</p>
    {editing ? <form className="code-form" ref={reach} onSubmit={save}>
      {field(code, write, on ? 'Código nuevo' : 'Código')}{field(again, repeat, 'Repítalo')}
      <p className="meta">Guárdelo bien: si lo olvida, no hay manera de recuperarlo.</p>
      <div className="chips"><button className="primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar código'}</button>
        <button type="button" className="text-button" onClick={() => { edit(false); warn('') }}>Cancelar</button></div>
    </form> : <div className="chips">
      <button type="button" className="chip" onClick={() => { edit(true); tell('') }}><ShieldCheck size={16}/>{on ? 'Cambiar código' : 'Poner un código'}</button>
      {on && <button type="button" className="chip" disabled={busy} onClick={async () => { await settled(); location.reload() }}><LockKeyhole size={16}/>Cerrar ahora</button>}
      {on && <button type="button" className="chip" disabled={busy} onClick={remove}>Quitar código</button>}
    </div>}
    {error && <p role="alert">{error}</p>}
    {notice && <p role="status" className="meta">{notice}</p>}
  </section>
}

export default function AccountDialog({ close }) {
  const { user } = useCloud()
  const role = useRole()
  const account = cloud && role === 'tarotista'
  if (isVisitor()) return <Dialog title="Privacidad" name="account" close={close}>
    <p className="lead">Está usando la mesa como visita. Lo que haga se borra al cerrar la página y no toca lo que hay guardado en este navegador.</p>
    <button type="button" className="secondary" onClick={() => location.reload()}>Entrar con el código</button>
  </Dialog>
  return <Dialog title={account ? 'Cuenta y privacidad' : 'Privacidad'} status={user ? user.name || user.email : 'Usted decide qué se guarda y dónde'} name="account" close={close}>
    {account && <section><h3>Su cuenta de tarotista</h3><CloudCopy/></section>}
    <Code/>
    <section>
      <h3>Qué se guarda</h3>
      <p>Las lecturas, los perfiles y las notas quedan en este navegador{user ? ' y en su cuenta' : ''}. La fecha de nacimiento está siempre cifrada aquí{user ? ' y viaja protegida a su cuenta, que solo se abre con su sesión' : ''}. La IA nunca recibe la fecha exacta.</p>
    </section>
  </Dialog>
}
