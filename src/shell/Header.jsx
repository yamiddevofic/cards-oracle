import { useEffect, useId, useRef, useState } from 'react'
import { cloud, useCloud } from '../cloud/account'
import { allows } from './role'
import { BookmarkCheck, BookOpen, Compass, Feather, Hash, History, Layers, Menu, MoonStar, NotebookPen, Settings2, Share2, ShieldCheck, Sparkles, UserRound, UsersRound } from 'lucide-react'
import { appShare, brand } from '../sharing/links'
import { ShareButton } from '../sharing/Share'

const Alef = ({ size }) => <bdi lang="he" className="alef" aria-hidden="true" style={{ width: size }}>א</bdi>

// Every module that is not the reading itself, once each and by its name:
// what can be consulted, what has been read, who it is for, and the site. A
// tarot reader finds their clients and their readings first.
const learn = ['Consultar', [['library', BookOpen, 'Biblioteca de cartas'], ['mazos', Layers, 'Historia de los mazos'], ['appropriati', Feather, 'Tarocchi Appropriati'], ['astrologia', MoonStar, 'Astrología'], ['numerologia', Hash, 'Numerología'], ['khabala', Alef, 'Khábala']]]
const readings = [['people', UsersRound, 'Personas'], ['history', History, 'Historial'], ['register', NotebookPen, 'Registrar una lectura'], ['saved', BookmarkCheck, 'Significados guardados']]
const yours = [['me', UserRound, 'Mi perfil'], ['account', ShieldCheck, 'Privacidad'], ['role', Sparkles, 'Cómo usa la mesa'], ['settings', Settings2, 'Ajustes']]
function groupsFor(role) {
  const reader = role === 'tarotista'
  const mine = [reader ? 'Mis consultas' : 'Mis lecturas', readings]
  return [...(reader ? [mine, learn] : [learn, mine]), ['Usted', yours]].map(([title, items]) => [title, items.filter(([name]) => allows(role, name))])
}

function Options({ open, setup, connection, role }) {
  const { user } = useCloud()
  const reader = role === 'tarotista'
  const notes = { settings: connection, account: reader && cloud && !user && 'Sin iniciar sesión' }
  const [shown, show] = useState(false)
  const root = useRef(null)
  const id = useId()
  useEffect(() => {
    if (!shown) return
    const outside = e => { if (!root.current.contains(e.target) && !e.target.closest?.('dialog')) show(false) }
    const escape = e => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return
      show(false)
      root.current.querySelector('button').focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [shown])
  return <div className="options" ref={root}>
    <button type="button" className="tool" aria-expanded={shown} aria-controls={id} aria-label={'Menú' + (connection ? '. ' + connection : '')} onClick={() => show(!shown)}>
      <Menu size={20}/><span>Menú</span>{connection && <i className="alert-dot"/>}
    </button>
    <div className="options-menu" id={id} hidden={!shown}>
      {groupsFor(role).map(([title, items]) => <section key={title} aria-label={title}><h2>{title}</h2>{items.map(([name, icon, text]) => {
        const Icon = icon
        const note = notes[name]
        return <button key={name} type="button" onClick={() => { show(false); open(name) }}>
          <Icon size={18}/><span>{name === 'account' && reader && cloud ? 'Cuenta y privacidad' : text}{note && <small>{note}</small>}</span>{name === 'settings' && note && <i className="alert-dot"/>}
        </button>
      })}</section>)}
      <section aria-label="El sitio">
        {setup && <a href="#guia" onClick={() => show(false)}><Compass size={18}/><span>Guía de tarot</span></a>}
        <ShareButton item={appShare} className="menu-share"><Share2 size={18}/><span>Compartir el sitio</span></ShareButton>
      </section>
    </div>
  </div>
}

// The name of the place and one door to everything else.
export default function Header({ setup, ...options }) {
  const Brand = setup ? 'h1' : 'div'
  return <header>
    <Brand className="brand"><img src="/favicon.svg" alt="" width="32" height="32"/><span>{brand}</span></Brand>
    <nav aria-label="Menú de la mesa"><Options setup={setup} {...options}/></nav>
  </header>
}
