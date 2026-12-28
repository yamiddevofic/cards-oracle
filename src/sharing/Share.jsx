import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Copy, Download, FileText, Link2, MessageCircle, MessagesSquare, Share2, X } from 'lucide-react'
import { absolute, brand, fragmentShare, textLink } from './links'
import { downloadQuote } from './quoteImage'
import { listenForLongPress } from './longPress'
import { useFragmentAnswers } from './asking'
import './share.css'

function ShareDialog({ item, close }) {
  const dialog = useRef(null)
  const [drafts, edit] = useState({ original: item.text, phrase: '' })
  const [status, report] = useState('')
  const [manual, showManual] = useState('')
  const [phrase, setPhrase] = useState(false)
  const draft = phrase ? drafts.phrase : drafts.original
  const text = draft.trim()
  const title = phrase ? 'Una frase para reflexionar' : item.title
  const includeText = phrase || item.personal || draft !== item.text
  const url = includeText ? textLink(item.path, text) : absolute(item.path)
  const native = typeof navigator.share === 'function'
  // A message travels as plain text alongside a short public link. Putting
  // a personal message in the URL is only necessary for "Copiar enlace".
  const source = absolute(item.path.startsWith('/compartir/') ? '/' : item.path)
  const body = item.personal || phrase ? text : item.title + '\n' + text

  function resetStatus() {
    report('')
    showManual('')
  }

  function changeMode(next) {
    setPhrase(next)
    resetStatus()
  }

  function update(value) {
    edit({ ...drafts, [phrase ? 'phrase' : 'original']: value })
    resetStatus()
  }

  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])

  async function copy(value, label) {
    try {
      await navigator.clipboard.writeText(value)
      showManual('')
      report(label)
    } catch {
      showManual(value)
      report('Seleccione y copie el contenido de abajo.')
    }
  }
  async function send() {
    try {
      await navigator.share({ title, text: body, url: source })
      report('Se abrió el menú para compartir.')
    } catch (error) {
      if (error.name !== 'AbortError') report('No se pudo compartir. Puede copiar el texto o el enlace.')
    }
  }
  async function download() {
    try {
      await downloadQuote(text, { ...item, title })
      report('Imagen lista para guardar.')
    } catch { report(item.draw ? 'No se pudieron cargar las cartas para la imagen.' :
      'No se pudo crear la imagen. Pruebe con un fragmento más corto.') }
  }

  return createPortal(<dialog ref={dialog} className="share-dialog" aria-label={item.label}
    onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === dialog.current) close() }}>
    <section>
      <button className="icon close" aria-label="Cerrar opciones de compartir" onClick={close}><X size={19}/></button>
      <h2>{item.path === '/' ? brand : item.label}</h2>
      {item.path === '/' ? <div className="share-modes">
        <button aria-pressed={!phrase} onClick={() => changeMode(false)}>Compartir app</button>
        <button aria-pressed={phrase} onClick={() => changeMode(true)}>Escribir una frase</button>
      </div> : (item.image || item.draw) && <div className="share-source">
        <img src={item.image || '/favicon.svg'} alt="" className={item.inverted ? 'inverse' : ''}/>
        <strong>{item.title}</strong>
      </div>}
      <label className="share-editor">{item.draw ? 'Cartas y posiciones' : 'Texto para compartir'}
        <textarea value={draft} rows={Math.max(3, Math.min(8, Math.ceil(draft.length / 47)))} readOnly={!!item.draw}
          placeholder="Escriba una frase…" onChange={e => update(e.target.value)}/>
      </label>
      <p className="share-help">{item.draw ? 'Solo se incluyen el mazo, las posiciones y las cartas con su orientación.' :
        includeText ? 'Revise el texto antes de enviarlo. Si copia el enlace, cualquiera que lo reciba podrá leer este texto.' :
        'El enlace abre la página pública. Puede editar el texto antes de compartirlo.'}</p>
      <div className="share-options">
        {native && <button className="primary" disabled={!text} onClick={send}><Share2 size={17}/>Compartir</button>}
        <button disabled={!text} onClick={() => copy(text, 'Texto copiado.')}><Copy size={17}/>Copiar texto</button>
        {item.complete && <button onClick={() => copy(item.complete(), 'Lectura completa copiada.')}><FileText size={17}/>Copiar la lectura completa</button>}
        <button disabled={!url} onClick={() => copy(url, 'Enlace copiado.')}><Link2 size={18}/>Copiar enlace</button>
        <button disabled={!text} onClick={() => window.open('https://wa.me/?text=' + encodeURIComponent(body + '\n\n' + source), '_blank', 'noopener,noreferrer')}>
          <MessageCircle size={18}/>WhatsApp
        </button>
        {(item.draw || text.length <= 600) && <button disabled={!text} onClick={download}><Download size={17}/>Guardar imagen</button>}
      </div>
      {!item.draw && text.length > 600 && <p className="share-help">Para guardar una imagen, elija un fragmento de hasta 600 caracteres.</p>}
      {!url && text && <p className="share-help">El texto es demasiado largo para un enlace. Puede copiarlo completo o elegir un fragmento.</p>}
      <div role="status">{status}</div>
      {manual && <textarea className="manual-copy" readOnly aria-label="Contenido para copiar" value={manual} onFocus={e => e.target.select()}/>}
    </section>
  </dialog>, document.body)
}

export function ShareButton({ item, className = 'share-button', children, hint }) {
  const [show, setShow] = useState(false)
  return <>
    <button type="button" className={className} aria-label={item.label} title={item.label} onClick={() => setShow(true)}>
      {children || <><Share2 size={15}/>{item.label}</>}
    </button>
    {hint && <p className="share-hint" data-no-quote="">Seleccione una frase para preguntarle a Jess o compartirla.</p>}
    {show && <ShareDialog item={item} close={() => setShow(false)}/>}
  </>
}

function selectedQuote() {
  const selection = window.getSelection()
  if (!selection?.rangeCount || selection.isCollapsed) return null
  const range = selection.getRangeAt(0)
  // A selection across both faces of a card belongs to their common guide.
  const node = range.commonAncestorContainer
  const source = (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest('[data-quote]')
  if (!source) return null
  // Never turn a drag across a private note, a form control or another dialog
  // into a fragment. A range within a single eligible paragraph stays exact.
  for (const el of source.querySelectorAll('input, textarea, select, button, dialog, .personal, [data-no-quote]')) {
    if (range.intersectsNode(el)) return null
  }
  const text = selection.toString().trim()
  if (!text) return null
  const rect = range.getBoundingClientRect()
  if (rect.bottom < 0 || rect.top > innerHeight) return null
  const middle = rect.left + rect.width / 2
  const below = rect.top < 74 || (matchMedia('(pointer: coarse)').matches && rect.bottom < innerHeight - 120)
  const top = below ? Math.min(innerHeight - 58, rect.bottom + 36) : rect.top - 55
  const { quote, quoteTitle, quoteImage } = source.dataset
  return { item: fragmentShare(text, quote || undefined, quoteTitle, quoteImage), title: quoteTitle, middle, top,
    host: source.closest('dialog') || document.body }
}

// What can be done with a selected fragment: ask Jess about it or share it.
export function SelectionShare() {
  const answers = useFragmentAnswers()
  const [quote, select] = useState(null)
  const [item, open] = useState(null)
  useEffect(() => {
    if (item) return
    const update = () => select(selectedQuote())
    const stopListening = listenForLongPress()
    document.addEventListener('selectionchange', update)
    window.addEventListener('resize', update)
    document.addEventListener('scroll', update, true)
    return () => {
      stopListening()
      document.removeEventListener('selectionchange', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('scroll', update, true)
    }
  }, [item])
  if (item) return <ShareDialog item={item} close={() => open(null)}/>
  if (!quote) return null
  const room = (answers ? 330 : 150) / 2 + 8
  function done() {
    select(null)
    window.getSelection()?.removeAllRanges()
  }
  return createPortal(<div className="quote-actions" role="toolbar" aria-label="Fragmento seleccionado"
    style={{ left: Math.max(room, Math.min(innerWidth - room, quote.middle)), top: quote.top }} onPointerDown={e => e.preventDefault()}>
    {answers && <button type="button" onClick={() => {
      answers(quote.item.text, quote.title)
      done()
    }}><MessagesSquare size={16}/>Preguntar a Jess</button>}
    <button type="button" onClick={() => {
      open(quote.item)
      done()
    }}><Share2 size={16}/>Compartir</button>
  </div>, quote.host)
}
