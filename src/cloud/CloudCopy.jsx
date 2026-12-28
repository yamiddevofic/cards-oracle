import { useEffect, useState } from 'react'
import { CloudCheck, LoaderCircle, LogOut, Mail, RefreshCw, Trash2 } from 'lucide-react'
import Trouble from '../shell/Trouble'
import { cloud, home, useCloud } from './account'
import { linksPerHour } from './cloud'

const hour = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' })

function GoogleMark() {
  return <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M47 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z"/>
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-7.9-6.2C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.9-6.2z"/>
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.700-6c-2.200 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z"/>
  </svg>
}

function Enter({ sent, issue }) {
  const [email, write] = useState('')
  const [busy, wait] = useState(false)
  const [ways, offer] = useState({ email: true, google: true })
  useEffect(() => {
    let here = true
    cloud.providers().then(found => { if (here) offer(found) }).catch(() => {})
    return () => { here = false }
  }, [])
  async function submit(event) {
    event.preventDefault()
    wait(true)
    await cloud.sendLink(email.trim(), home())
    wait(false)
  }
  if (sent) return <>
    <p role="status"><Mail size={17}/> Le envié un enlace a <strong>{sent}</strong>. Ábralo en este mismo navegador para entrar.</p>
    <p className="meta">Si su aplicación de correo lo abre en una ventana propia, mantenga pulsado el enlace, cópielo y péguelo aquí, en la barra de direcciones.</p>
    <div className="chips"><button type="button" className="chip" onClick={() => cloud.forgetLink()}>Usar otro correo</button></div>
  </>
  return <>
    <p>Entre para guardar sus consultas y encontrar a sus clientes y sus lecturas en cualquier dispositivo.</p>
    {ways.google && <button type="button" className="google" onClick={async () => { location.href = await cloud.googleAddress(home()) }}><GoogleMark/>Continuar con Google</button>}
    {ways.email && <form className="cloud-enter" onSubmit={submit}>
      <input type="email" required autoComplete="email" aria-label="Su correo" placeholder={ways.google ? 'O con su correo' : 'Su correo'} value={email} onChange={e => write(e.target.value)}/>
      <button className="secondary" disabled={busy}>{busy ? 'Enviando…' : 'Enviarme el enlace'}</button>
    </form>}
    {ways.email && !issue && <p className="meta">Por correo se envían hasta {linksPerHour} enlaces por hora en todo el sitio, y uno por minuto a cada persona.{ways.google && ' Con Google no hay que esperar.'}</p>}
    {issue && <Trouble issue={issue}/>}
    <p className="meta">Se copian las preguntas, cartas, mensajes, notas y conversaciones, y el perfil de cada persona con su fecha de nacimiento, a la base de datos del sitio, en Supabase. Solo se leen desde su cuenta, aunque quien administra el sitio podría acceder a ellos.</p>
  </>
}

// The account that keeps the history besides this browser. It is optional, and
// it does not exist where the site has no database of its own.
export default function CloudCopy() {
  const { user, sent, working, at, issue, foreign } = useCloud()
  const [asking, confirm] = useState('')
  if (!cloud) return null
  if (!user) return <div className="cloud"><Enter {...{ sent, issue }}/></div>
  if (foreign) return <div className="note">Este navegador tiene lecturas de otra cuenta. ¿Qué hago con ellas?
    <div className="note-actions">
      <button type="button" className="text-button" onClick={() => cloud.adopt()}>Copiarlas a la mía</button>
      <button type="button" className="text-button" onClick={() => cloud.sweep()}>Borrarlas de este navegador</button>
    </div>
  </div>
  if (asking) return <div className="note" role="alertdialog" aria-label={asking === 'leave' ? 'Salir de la cuenta' : 'Borrar la copia'}>
    {asking === 'leave' ? 'Al salir, las lecturas ya copiadas se quitan de este navegador y quedan en su cuenta. Vuelva a entrar para verlas.'
      : '¿Borrar de la nube todas sus lecturas y salir? No se puede deshacer. Las de este navegador se conservan.'}
    <div className="note-actions">
      <button type="button" className="text-button" onClick={() => confirm('')}>Cancelar</button>
      <button type="button" className="text-button" disabled={working} onClick={async () => { await (asking === 'leave' ? cloud.leave() : cloud.eraseCopy()); confirm('') }}>{asking === 'leave' ? 'Salir' : 'Borrar la copia'}</button>
    </div>
  </div>
  return <div className="cloud">
    <p role="status">{working ? <LoaderCircle size={17} className="spin"/> : <CloudCheck size={17}/>} {working ? 'Copiando a su cuenta…' : at && !issue ? 'Copiadas en su cuenta a las ' + hour.format(at) : 'En su cuenta'} · {user.email}</p>
    {issue && !working && <Trouble issue={issue} retry={() => cloud.sync()}/>}
    <div className="chips">
      <button type="button" className="chip" disabled={working} onClick={() => cloud.sync()}><RefreshCw size={15}/>Copiar ahora</button>
      <button type="button" className="chip" onClick={() => confirm('leave')}><LogOut size={15}/>Salir</button>
      <button type="button" className="chip" onClick={() => confirm('erase')}><Trash2 size={15}/>Borrar la copia</button>
    </div>
  </div>
}
