import { useRef, useState } from 'react'
import { Check, Copy, Share2, Shuffle, Sparkles, Square } from 'lucide-react'
import { Dialog } from '../shell/Dialog'
import Trouble from '../shell/Trouble'
import { canAsk } from './clouds'
import { attend } from './attend'
import { trouble } from './trouble'
import { preview } from './artwork'
import { fragmentShare } from '../sharing/links'
import { ShareButton } from '../sharing/Share'
import { appropriatiDecks, appropriatiTones, composeVerse, localVerse, majorArcana, randomArcanum } from './appropriati'
import './appropriati.css'

// Playful Renaissance salon pastime: adapt a trump card to a person in short verse.
export default function AppropriatiDialog({ config, profile, close, settings, play }) {
  const [deckId, setDeckId] = useState('marsella')
  const cards = majorArcana(deckId)
  const [cardNumber, setCardNumber] = useState(() => randomArcanum('marsella').number)
  const [name, setName] = useState('')
  const [trait, setTrait] = useState('')
  const [tone, setTone] = useState('cortesano')
  const [aiText, setAiText] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const request = useRef(null)

  const card = cards.find(item => item.number === cardNumber) || cards[0]
  const local = localVerse(card, { name, trait, tone })
  const available = canAsk(config)
  const poemText = aiText || [...local.lines, ...(local.note ? ['', local.note] : [])].join('\n')
  const fullText = (name.trim() ? `A ${name.trim()} · ` : '') + card.title + '\n\n' + poemText

  function resetAi() {
    request.current?.abort()
    request.current = null
    setPending(false)
    setAiText('')
    setError(null)
  }

  function shuffleCard() {
    play?.('turn')
    resetAi()
    setCardNumber(randomArcanum(deckId, card.number).number)
  }

  async function askJess() {
    if (!available || pending) return
    play?.('leaf')
    resetAi()
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    try {
      const result = await attend(
        config,
        signal => composeVerse(config, card, { name, trait, tone }, signal, partial => {
          if (!controller.signal.aborted && partial) setAiText(partial)
        }, profile),
        { signal: controller.signal, brief: true }
      )
      if (!controller.signal.aborted) setAiText(result)
    } catch (e) {
      if (!controller.signal.aborted) setError(trouble(e, config.provider))
    } finally {
      if (request.current === controller) {
        request.current = null
        setPending(false)
      }
    }
  }

  function stop() {
    request.current?.abort()
    request.current = null
    setPending(false)
  }

  async function copyPoem() {
    try {
      await navigator.clipboard.writeText(fullText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch { /* Clipboard may be unavailable. */ }
  }

  return <Dialog title="Tarocchi Appropriati" kind="wide" name="appropriati" close={() => { stop(); close() }}
    status="Juego de salón · siglos XVI y XVII">
    <div className="appropriati">
      <figure className="appropriati-banner">
        <img src="/images/historia/tarocchi-appropriati.webp" width="1280" height="720"
          alt="Un joven noble sostiene tres cartas de tarot frente a dos damas en un salón renacentista italiano con mesa cubierta de terciopelo rojo"/>
        <figcaption>Recreación ilustrativa del juego de salón en la Italia del Renacimiento.</figcaption>
      </figure>
      <p className="appropriati-intro">
        En la Italia renacentista, los triunfos del tarot se adaptaban a personas reales con versos breves, entre el halago, el humor y la sátira amable. Esto es solo literatura y juego, sin predicción alguna.
      </p>

      <div className="appropriati-form">
        <div className="appropriati-fields">
          <label>
            ¿A quién se lo dedica?
            <input type="text" maxLength={80} value={name} placeholder="Ej.: Doña Clara, un amigo, usted…"
              onChange={e => { resetAi(); setName(e.target.value) }}/>
          </label>
          <label>
            Un rasgo o detalle (opcional)
            <input type="text" maxLength={80} value={trait} placeholder="Ej.: siempre llega con buen café"
              onChange={e => { resetAi(); setTrait(e.target.value) }}/>
          </label>
        </div>

        <div className="appropriati-bar">
          <div className="appropriati-tones" role="group" aria-label="Tono del verso">
            {appropriatiTones.map(item => <button key={item.id} type="button" className="chip"
              aria-pressed={tone === item.id} title={item.about}
              onClick={() => { resetAi(); setTone(item.id) }}>{item.label}</button>)}
          </div>

          <div className="appropriati-card-select">
            <select aria-label="Mazo" value={deckId} onChange={e => { resetAi(); setDeckId(e.target.value) }}>
              {appropriatiDecks.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
            <select aria-label="Triunfo" value={card.number} onChange={e => { resetAi(); setCardNumber(Number(e.target.value)) }}>
              {cards.map(item => <option key={item.number} value={item.number}>{item.number}. {item.title}</option>)}
            </select>
            <button type="button" className="secondary" onClick={shuffleCard}><Shuffle size={15}/>Al azar</button>
          </div>
        </div>
      </div>

      <div className="appropriati-stage">
        <div className="appropriati-art">
          <img src={preview(card.image)} alt={card.title}/>
          <span>{card.title}</span>
        </div>
        <div className="appropriati-verse" aria-live="polite">
          <h3>{local.title}</h3>
          <blockquote className="appropriati-poem">{poemText}</blockquote>
          <p className="appropriati-meta">
            {pending ? 'Jess está rimando su verso…' : aiText ? 'Compuesto por Jess con IA' : 'Verso de salón compuesto en este dispositivo, sin IA'}
          </p>
          <div className="appropriati-actions">
            {pending
              ? <button type="button" className="chip" onClick={stop}><Square size={13} fill="currentColor"/>Detener</button>
              : available
                ? <button type="button" className="primary" onClick={askJess}><Sparkles size={15}/>{aiText ? 'Componer otro con Jess' : 'Componer con Jess'}</button>
                : <button type="button" className="chip" onClick={settings}><Sparkles size={15}/>Conectar IA para versos a medida</button>}
            <button type="button" className="chip" onClick={copyPoem}>{copied ? <Check size={15}/> : <Copy size={15}/>}{copied ? 'Copiado' : 'Copiar verso'}</button>
            <ShareButton item={fragmentShare(fullText)} className="chip"><Share2 size={15}/>Compartir</ShareButton>
          </div>
          {error && !pending && <Trouble issue={error} retry={askJess} settings={settings}/>}
        </div>
      </div>
    </div>
  </Dialog>
}
