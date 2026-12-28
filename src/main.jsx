import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './sharing/pages.css'
import { SelectionShare } from './sharing/Share'
import { PageSharing } from './sharing/PageSharing'
import { brand } from './sharing/links'
import { liftLoader } from './shell/loader'
import { Closed, Guarded } from './shell/Closed'
import { needsCode, watchTabs } from './privacy/shelf'

const root = document.getElementById('root')
if (root) {
  // Static guides and shared links never need the reader's local settings.
  const table = createRoot(root)
  // The scene asks for its engine once it is on the page. By then it is here,
  // and its cloth was drawn while there was nothing to do but wait.
  import('./scene/patterns').then(({ prepare }) => prepare()).catch(() => {})
  import('./scene/engine').catch(() => {})
  const lay = () => Promise.all([import('./App.jsx'), import('./reading/preferences').then(m => m.loadPreferences()),
    import('./reading/consultants').then(m => m.loadConsultants())])
    .then(([module, initialPreferences, initialConsultants]) => {
      const App = module.default
      table.render(<StrictMode><Guarded><App {...{ initialPreferences, initialConsultants }}/></Guarded></StrictMode>)
    })
    .catch(error => {
      console.error('No se pudo abrir la mesa', error)
      liftLoader()
      const offline = navigator.onLine === false
      if (offline) window.addEventListener('online', () => location.reload(), { once: true })
      table.render(<Closed title={offline ? 'No hay internet' : 'La mesa no terminó de cargar'} text={offline
        ? brand + ' se abrirá sola cuando vuelva la conexión.'
        : 'La conexión se cortó o el sitio se acaba de actualizar. Vuelva a cargar la página.'}/>)
    })
  // Nothing of the reader is read before the code is right.
  watchTabs()
  if (needsCode()) import('./privacy/Door').then(module => {
    const Door = module.default
    liftLoader()
    table.render(<Door open={lay}/>)
  })
  else lay()
}

const mount = document.getElementById('sharing')
const shared = createRoot(mount)
const always = <>
  <SelectionShare/>
  {!root && <PageSharing/>}
</>
shared.render(<StrictMode>{always}</StrictMode>)
const glide = () => import('./landing/smooth').then(({ startSmooth }) => startSmooth()).catch(() => {})
if (!root) {
  glide()
  // Jess also keeps company in the guide. The page is readable before that.
  import('./jess/GuideCompanion').then(module => {
    const Companion = module.default
    shared.render(<StrictMode>{always}<Companion/></StrictMode>)
  }).catch(() => {})
}

// The rest of the front page is part of the same cloth. It waits for the table
// to be laid and for a quiet moment, or for the first sign of scrolling.
const guide = document.getElementById('guia')
if (guide) {
  const signs = new AbortController()
  let timer = 0
  const begin = () => {
    if (signs.signal.aborted) return
    signs.abort()
    clearTimeout(timer)
    import('./landing/landing').then(({ startLanding }) => startLanding(guide)).catch(() => {})
    glide()
    import('./jess/Avatar').then(module => {
      const Avatar = module.default
      const spot = guide.querySelector('[data-jess]')
      createRoot(spot).render(<button type="button" className="jess-button" aria-label="Preguntar a Jess"
        onClick={() => document.querySelector('.jess-corner button')?.click()}><Avatar mood="bright" size={76}/></button>)
      // There is only one Jess: while she is here, her corner is empty.
      new IntersectionObserver(([entry]) => document.documentElement.toggleAttribute('data-jess-away', entry.isIntersecting)).observe(spot)
    }).catch(() => {})
  }
  // Somebody who starts a reading never pays for a page they do not see.
  const calm = () => {
    if (!document.querySelector('.oracle.at-setup.scene-on')) timer = setTimeout(calm, 1500)
    else if (window.requestIdleCallback) requestIdleCallback(begin, { timeout: 4000 })
    else begin()
  }
  timer = setTimeout(calm, 2500)
  for (const sign of ['scroll', 'wheel', 'touchmove']) window.addEventListener(sign, begin, { passive: true, signal: signs.signal })
  if (location.hash === '#guia') begin()
}
