import { useMemo, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Minus, Plus, BookOpen, History, Settings2, Sparkles, Undo2, Volume2, VolumeX } from 'lucide-react'
import { cut, decks, shuffle, oracleFigures } from './reading/decks'
import { freeSpread, spreads, howMany } from './reading/spreads'
import { DECK_OPTIONS } from './constants/decks'
import { interpret, localReading, payload } from './reading/interpret'
import { ReadingMismatch } from './reading/checkReading'
import { connectionError, needsInternet, providerName, sameConnection } from './reading/providers'
import { activeConfig, soundEnabled, soundKey } from './reading/preferences'
import { rustle, silence } from './reading/sound'
import { dealInterval } from './reading/tableMotion'
import Piles from './reading/Piles'
import Table from './reading/Table'
import ShuffleTable from './reading/ShuffleTable'
import DeckTable from './reading/DeckTable'
import { backs, backStyle } from './reading/backs'
import { Dialog, Library, Message, Study } from './reading/Dialogs'
import Settings from './reading/Settings'
import Conversation from './reading/Conversation'
import Consult from './reading/Consult'
import { dailyCard, withContext } from './reading/intake'
import HistoryDialog from './reading/HistoryDialog'
import { useReadingHistory } from './reading/useReadingHistory'
import { useConversation } from './reading/useConversation'
import { useConnectionChecks, useOnline } from './reading/useConnectionChecks'
import { ReadingTools } from './reading/readingTools'
import { bookKey, loadBook, meaningsFor, writeBook } from './reading/personal'

function Phases() {
  return <div className="phases" aria-hidden="true">
    <svg viewBox="0 0 226 30" width="226" height="30" fill="currentColor">
      <g id="half">
        <path d="M0 15h48M48 15l4-2 4 2-4 2Z" stroke="currentColor" strokeWidth=".7"/>
        <path d="M72 8a7.5 7.5 0 1 0 0 14q-7-7 0-14"/>
        <path d="M95 7a8.5 8.5 0 1 0 0 16q-4-8 0-16" transform="translate(-3)"/>
      </g>
      <use href="#half" transform="translate(226) scale(-1 1)"/>
      <circle cx="113" cy="15" r="9"/><circle cx="113" cy="15" r="12" fill="none" stroke="currentColor" strokeWidth=".7"/>
    </svg>
  </div>
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const announcements = {
  welcome: 'Elige tu mazo', mix: 'Barajando las cartas', ready: 'Tu mazo está listo', cut: 'Elige un montón',
  read: 'Tu lectura',
}

function Announcement({ name, again, dismiss, spread, total, question }) {
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    media.addEventListener('change', dismiss)
    return () => media.removeEventListener('change', dismiss)
  }, [dismiss])
  return <div className={'arrival arrival-' + name} aria-hidden="true" onAnimationEnd={e => {
    if (e.target === e.currentTarget) dismiss()
  }}>
    <div className="salutation">
      <Phases/>
      {name === 'welcome' && <span>Bienvenido</span>}
      {name === 'pick' ? <>
        <small className="pick-spread">{spread}</small>
        <span>Elige {howMany(total)}</span>
        <p className="pick-question" title={question}>{question}</p>
      </> : <>
        <span>{name === 'cut' && again ? 'Elige otro montón' : announcements[name]}</span>
        {name === 'ready' && <p>Toca el mazo para volver a barajar</p>}
      </>}
    </div>
  </div>
}

function Diagram({ points }) {
  const rows = Math.max(...points.map(([, y]) => y)) * 2 + 1
  const h = rows === 1 ? 17 : 33 / rows
  return <svg width="46" height="40" viewBox="-23 -20 46 40" aria-hidden="true">
    {points.map(([x, y], i) => <rect key={i} x={x * h * 0.8 - h * 0.29} y={y * h - h * 0.44}
      width={h * 0.58} height={h * 0.88} rx="1" fill="currentColor" fillOpacity=".13" stroke="currentColor" strokeWidth="1.1"/>)}
  </svg>
}

function App({ initialPreferences }) {
  const [announcement, announce] = useState(() => reduced() ? '' : 'welcome')
  const dismiss = useCallback(() => announce(''), [])
  const [figure, setFigure] = useState(null)
  const [switching, switchTo] = useState('')
  const [amount, setAmount] = useState('5')
  const [deck, setDeck] = useState('rider-waite')
  const [preset, setSpread] = useState(spreads[0])
  const regularSpread = useRef({ preset, amount })
  const maximum = decks[deck].length
  const valid = Number.isInteger(Number(amount)) && amount >= 1 && amount <= maximum
  const spread = useMemo(() => preset || freeSpread(valid ? Number(amount) : 1), [amount, valid, preset])
  const [passes, setPasses] = useState([])
  const [pass, setPass] = useState(1)
  const [extra, setExtra] = useState(0)
  const deckName = DECK_OPTIONS.find(d => d.value === deck).label
  const [question, ask] = useState('')
  const daily = dailyCard(question)
  const [clarifications, setClarifications] = useState([])
  const subject = withContext(question, clarifications)
  const [preferences, configure] = useState(initialPreferences)
  const [draft, editPreferences] = useState(null)
  const online = useOnline()
  const config = useMemo(() => {
    const active = activeConfig(preferences)
    return { ...active, online, offline: !online && needsInternet(active) }
  }, [preferences, online])
  const checks = useConnectionChecks(config, draft)
  const { connection, report: setConnection } = checks
  const missingKey = config.provider === 'openrouter' && !config.key
  const connectionState = { success: 'Conectado', checking: 'Comprobando…', verified: 'Clave válida · Modelo sin probar' }
  const connectionTitle = config.provider === 'basic' ? 'Ajustes de lectura e IA' :
    providerName[config.provider] + ' · ' + config.model + ' · ' +
    (missingKey ? 'Falta la clave' : connectionState[connection?.state] || connection?.detail || 'Sin comprobar')
  const [sound, setSound] = useState(soundEnabled)
  const [soundError, setSoundError] = useState(false)
  const [notice, notify] = useState('')
  const [listening, listen] = useState(false)
  const [stage, setStage] = useState('setup')
  const change = useCallback((step, quick = false) => {
    setStage(step)
    announce(!quick && !reduced() && (announcements[step] || step === 'pick') ? step : '')
  }, [])
  const onShuffled = useCallback(() => change('ready', !!extra), [change, extra])
  const [pack, deal] = useState([])
  const [picked, pick] = useState([])
  const [pile, setPile] = useState(0)
  const piles = useMemo(() => cut(pack), [pack])
  const [revealed, reveal] = useState([])
  const [turning, setTurning] = useState(false)
  const [modal, show] = useState('')
  const [index, focus] = useState(0)
  const [result, setResult] = useState(null)
  const [book, setBook] = useState(loadBook)
  const [edits, setEdits] = useState({})
  const [insights] = useState(() => new Map())
  const notes = useMemo(() => result?.reading ? result.reading.notas || {} :
    meaningsFor(deck, picked, spread, book, edits), [result?.reading, deck, picked, spread, book, edits])
  const history = useReadingHistory()
  const thread = useConversation(config, result, setConnection, picked, turns => persist(result, turns, 'reply'))
  const voice = useRef()
  const request = useRef()
  const timer = useRef()
  const switchTimer = useRef()
  const spreadBeforeEdit = useRef()
  const setup = stage === 'setup'
  const mixing = stage === 'mix'
  const waiting = stage === 'ready'
  const laying = stage === 'deal'
  const reading = stage === 'read' || laying
  const total = spread.positions.length
  const singleDaily = daily && !preset && valid && total === 1
  const gathered = stage === 'pick' && (picked.length === total || piles[pile].every(c => picked.includes(c)))
  const remainingText = stage !== 'pick' ? '' : gathered ? 'Reuniendo las cartas…' :
    (total - picked.length === 1 ? 'Queda 1 por elegir' : 'Quedan ' + (total - picked.length) + ' por elegir') +
    ' · ' + piles[pile].filter(c => !picked.includes(c)).length + ' en el montón'
  const afterMotion = useCallback(() => {
    if (turning) {
      setTurning(false)
      show('study')
    } else if (laying) change('read')
    else if (picked.length < total) change('cut')
    else {
      if (sound && !reduced()) {
        const strokes = Math.min(total, 11)
        rustle(strokes, 0.21, dealInterval(total) * (total - 1) / Math.max(1, strokes - 1) / 1000)
      }
      change('deal')
    }
  }, [turning, laying, picked.length, total, sound, change])
  const next = picked.findIndex((_, i) => !revealed.includes(i))
  function stopDictation() {
    voice.current?.abort()
    voice.current = null
    listen(false)
  }
  const close = () => {
    stopDictation()
    show('')
  }
  const play = count => { if (sound) rustle(count) }

  function toggleSound() {
    if (sound) silence()
    else rustle()
    setSound(!sound)
    try {
      localStorage.setItem(soundKey, String(!sound))
      setSoundError(false)
    } catch { setSoundError(true) }
  }

  useEffect(() => () => {
    silence()
    clearTimeout(timer.current)
    clearTimeout(switchTimer.current)
    request.current?.abort()
    voice.current?.abort()
  }, [])

  useEffect(() => {
    const refresh = event => { if (!event.key || event.key === bookKey) setBook(loadBook()) }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])

  function dictate(answer) {
    if (listening) return voice.current?.stop()
    const followUp = modal === 'conversation'
    const previous = followUp ? thread.draft : answer?.value ?? question
    const update = followUp ? thread.edit : answer?.write ?? ask
    const message = followUp ? thread.setError : notify
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) return message('Este navegador no admite dictado. Escribe tu pregunta o usa el micrófono del teclado.')
    const recognizer = new Speech()
    voice.current = recognizer
    recognizer.lang = 'es-CO'
    recognizer.interimResults = true
    recognizer.onresult = e => {
      if (voice.current === recognizer) update((previous.trim() + ' ' + e.results[0][0].transcript).trim().slice(0, followUp ? 600 : 400))
    }
    recognizer.onerror = e => {
      if (voice.current === recognizer && e.error !== 'aborted') message(e.error === 'not-allowed' ? 'Activa el permiso del micrófono o escribe el texto.' :
        e.error === 'network' || !online ? 'Este navegador necesita conexión para dictar. Puedes escribir el texto.' :
        'No pude escucharte. Prueba de nuevo o escribe el texto.')
    }
    recognizer.onend = () => { if (voice.current === recognizer) listen(false) }
    message('')
    try { recognizer.start(); listen(true) }
    catch { message('No se pudo iniciar el dictado. Escribe tu pregunta.') }
  }

  function chooseDeck(key, chosen) {
    if (switching) return
    if (key === 'oraculo' && !chosen) return open('figure')
    close()
    setFigure(chosen || null)
    if (key === deck) return
    play(6)
    switchTo(key)
    switchTimer.current = setTimeout(() => {
      setDeck(key)
      switchTo('')
    }, reduced() ? 0 : 280)
  }

  function begin() {
    if (switching) return
    notify('')
    show('question')
  }

  function confirmSpread() {
    if (!preset && !valid) return document.getElementById('amount').focus()
    if (!daily) regularSpread.current = { preset, amount: valid ? amount : regularSpread.current.amount }
    close()
    play(3)
    change('cut')
  }

  function mix(manual = false) {
    const result = shuffle(manual ? pack : decks[deck], config.reverse, manual ? 1 : 7)
    setPasses(result.passes)
    setPass(1)
    setExtra(old => manual ? old + 1 : 0)
    deal(result.cards)
    play()
    change('mix', manual)
  }

  function start(answers) {
    if (!setup || switching) return
    // Apply this once per new consultation, never on manual shuffles,
    // changes in the spread picker or a reading reopened from history.
    setSpread(daily ? null : regularSpread.current.preset)
    setAmount(daily ? '1' : String(Math.min(maximum, Number(regularSpread.current.amount))))
    setClarifications(answers)
    close()
    mix()
  }

  function choosePile(index) {
    play(4)
    setPile(index)
    timer.current = setTimeout(() => change('pick'), reduced() ? 0 : 380)
  }

  function select(card) {
    if (gathered || picked.includes(card)) return
    play()
    pick([...picked, card])
  }

  function undo() {
    play()
    const previous = piles.findIndex(cards => cards.includes(picked.at(-1)))
    if (previous >= 0) setPile(previous)
    pick(picked.slice(0, -1))
    change('pick')
  }

  function inspect(i) {
    clearTimeout(timer.current)
    const fresh = !revealed.includes(i)
    if (fresh) {
      play()
      reveal([...revealed, i])
    }
    focus(i)
    if (!modal && fresh) setTurning(true)
    else show('study')
  }

  function persist(completed, turns, reason) {
    return history.save({ deck, question, spread, picked, figure, result: completed, turns }, reason)
  }

  function saveCurrent() {
    return persist(result, thread.turns, 'manual')
  }

  function commit({ id, ref, note, library, remember }) {
    if (remember) setBook(writeBook(window.localStorage, ref, note))
    if (library) return
    setEdits(old => ({ ...old, [id]: note }))
    if (!result?.reading) return
    // Keep a completed message and conversation intact until the reader
    // explicitly asks for a revision. A note alone never bills the provider.
    const updated = { ...notes }
    if (note) updated[id] = note
    else delete updated[id]
    const next = { ...result, reading: { ...result.reading, notas: updated }, notesChanged: true }
    setResult(next)
    persist(next, thread.turns, 'note')
  }

  function resume(record) {
    if (record.id === history.savedId && result) return show('message')
    silence()
    clearTimeout(timer.current)
    clearTimeout(switchTimer.current)
    switchTo('')
    request.current?.abort()
    request.current = null
    thread.reset(record.turns)
    setEdits(record.result.notes || {})
    insights.clear()
    history.attach(record)
    ask(record.question)
    setClarifications(record.result.clarifications || [])
    setDeck(record.deck)
    setFigure(record.figure)
    setSpread(record.spread.source ? record.spread : null)
    setAmount(String(record.picked.length))
    pick(record.picked)
    reveal(record.picked.map((_, i) => i))
    deal([])
    setPasses([])
    setTurning(false)
    const data = payload(record.question, record.deckName, record.spread, record.picked, record.result.notes, record.result.clarifications)
    setResult({ ...record.result, reading: data })
    change('read', true)
    show('message')
  }

  function restart() {
    silence()
    clearTimeout(timer.current)
    request.current?.abort()
    request.current = null
    thread.reset()
    setEdits({})
    insights.clear()
    history.attach()
    setResult(null)
    setTurning(false)
    pick([])
    reveal([])
    ask('')
    setClarifications([])
    deal([])
    setPasses([])
    change('setup')
    close()
  }

  async function finish(retry = false) {
    clearTimeout(timer.current)
    show('message')
    if (result && !retry) return
    const data = payload(question, deckName, spread, picked, notes, clarifications)
    const basic = { text: localReading(question, spread, picked, data), by: 'Lectura sin IA', reading: data }
    const previous = result?.notesChanged && result.text ? result : null
    function completed(value) {
      setResult(value)
      persist(value, thread.turns, 'final')
    }
    if (config.provider === 'basic') return completed(basic)
    if (config.offline) return completed({ ...(previous || basic), error: previous ?
      'Sin internet. Se conserva el mensaje anterior.' : 'Sin internet. Esta lectura se preparó en el dispositivo. Puedes usar Ollama local o reintentar al conectarte.' })
    if (missingKey) return completed({ ...(previous || basic), error: 'Falta la clave de OpenRouter. Puedes añadirla en Ajustes y reintentar con estas cartas.' })
    const controller = new AbortController()
    request.current = controller
    const by = providerName[config.provider] + ' · ' + config.model
    const searching = Boolean(config.embeddingModel && picked.length >= 3)
    let memory, hits
    const pending = { loading: true, by, reading: data, previous }
    setResult({ ...pending, searching })
    try {
      const text = await interpret(config, data, controller.signal, partial => {
        if (partial && request.current === controller) setResult({ ...pending, text: partial })
      }, {
        cache: thread.contextCache(),
        report: status => { memory = status },
        onMatches(matches) {
          hits = matches
          if (searching && request.current === controller) setResult({ ...pending, memory })
        },
      })
      if (request.current === controller) {
        setConnection({ state: 'success' })
        completed({ text, by, reading: data, memory, hits })
      }
    } catch (error) {
      if (request.current !== controller) return
      const mismatch = error instanceof ReadingMismatch
      const detail = mismatch ? 'La respuesta de ' + providerName[config.provider] + ' no coincide con tu tirada.' : connectionError(error, config.provider)
      setConnection(mismatch ? { state: 'success' } : { state: 'error', detail })
      if (previous) setResult({ ...previous, error: detail + ' Se conserva el mensaje anterior.' })
      else completed({ ...basic, error: detail + ' Te mostramos la lectura sin IA.' })
    } finally {
      if (request.current === controller) request.current = null
    }
  }

  function cancelSpread() {
    setAmount(spreadBeforeEdit.current.amount)
    setSpread(spreadBeforeEdit.current.preset)
    close()
  }

  function open(name) {
    setTurning(false)
    if (name === 'settings' || name === 'chat-settings') editPreferences(preferences)
    if (name === 'spreads') spreadBeforeEdit.current = { preset, amount }
    if (stage !== 'cut') clearTimeout(timer.current)
    if (listening) stopDictation()
    show(name)
  }

  function applyPreferences(next) {
    const selected = activeConfig(next)
    if (!sameConnection(selected, config) || selected.embeddingModel !== config.embeddingModel) {
      insights.clear()
      request.current?.abort()
      request.current = null
      thread.cancel()
      if (result?.loading) setResult(result.previous || null)
    }
    configure(next)
  }

  const skip = announcement ? dismiss : undefined
  const tools = {
    deck, book, notes, commit, config, insights, setConnection, question, clarifications,
    busy: Boolean(result?.loading || thread.pending),
    settings: () => editPreferences(preferences),
  }
  return <ReadingTools.Provider value={tools}><div className="oracle" onPointerDownCapture={skip} onKeyDownCapture={skip}>
    {announcement && <Announcement key={announcement} name={announcement} again={picked.length > 0} dismiss={dismiss}
      spread={spread.name} total={total - picked.length} question={question}/>}
    <div className="embers" aria-hidden="true">{Array.from({ length: 52 }, (_, i) =>
      <i key={i} style={{ left: (i * 41.177 % 100) + '%', top: (i * 17.37 % 100) + '%', animationDelay: -(i % 11) + 's' }}/>)}</div>
    <header>
      <div className="brand"><img src="/favicon.svg" alt=""/>La Mesa Roja</div>
      <nav>
        {reading && <button className="library" aria-label="Nueva tirada" title="Nueva tirada" onClick={() => open('restart')}><ArrowLeft size={18}/><span>Nueva tirada</span></button>}
        <button className="library" aria-label="Historial de lecturas" title="Historial de lecturas" onClick={() => open('history')}><History size={19}/><span>Historial</span></button>
        <button className="library" aria-label="Biblioteca de cartas" onClick={() => open('library')}><BookOpen size={19}/><span>Biblioteca</span></button>
        <button className="icon" aria-label={sound ? 'Silenciar' : 'Activar sonido'} onClick={toggleSound}>{sound ? <Volume2/> : <VolumeX/>}</button>
        <button className="icon settings-button" title={connectionTitle} aria-label="Ajustes" aria-description={connectionTitle} onClick={() => open('settings')}>
          <Settings2/>{config.provider !== 'basic' && <i className={missingKey ? 'error' : connection?.state || 'idle'}/>}
        </button>
      </nav>
    </header>
    {soundError && <div className="sound-notice" role="status">El cambio de sonido solo durará hasta recargar.</div>}
    {deck === 'oraculo' && figure && (setup || reading) && <button className="reference" disabled={!setup || !!switching}
      onClick={() => open('figure')} aria-label={'Tu figura: ' + figure.name + (setup ? '. Cambiar' : '')}>
      <img src={'/images/baraja_span/' + figure.number + '.jpg'} alt=""/>
      <span>Tu figura<strong>{figure.name}</strong></span>
    </button>}
    {(stage === 'cut' || stage === 'pick' || waiting) && <button className="subtle exit-step" onClick={() => open('restart')}><ArrowLeft size={15}/>Nueva tirada</button>}
    {stage === 'cut' ? <Piles piles={piles} picked={picked} back={backs[deck]} choose={choosePile}
      total={total} changeSpread={() => open('spreads')} undo={undo}/> : mixing || waiting ? <main className="mixing">
      <h1 className="screen-reader">{announcements[stage]}</h1>
      <p className="mix-caption screen-reader" aria-live="polite">{mixing ?
        extra ? 'Mezcla adicional ' + extra : 'Mezcla ' + pass + ' de 7'
        : 'Toca el mazo para volver a barajar'}</p>
      {mixing ?
        <ShuffleTable passes={passes} back={backs[deck]} sound={sound} done={onShuffled} onPass={setPass} manual={!!extra} paused={announcement === 'mix'}/> :
        <div className="mix-space">
          <button className="hand-stack" aria-label="Volver a barajar" title="Toca el mazo para volver a barajar" onClick={() => mix(true)}>
            <span className="edges"/><span className="sleeve" style={{ background: backStyle(backs[deck]) }}/>
          </button>
        </div>}
      <button className="primary shuffle" disabled={mixing} onClick={() => open('spreads')}>
        <Sparkles size={18}/>Elegir cartas
      </button>
    </main> : <main className={setup ? 'welcome' : 'session'}>
      {setup ?
        <div className="intro">
          <h1 className="screen-reader">Elige tu mazo</h1>
          <DeckTable deck={deck} choose={chooseDeck} disabled={!!switching}/>
        </div> : reading ?
        <h1 className="screen-reader" aria-live="polite">{laying ? 'Repartiendo las cartas' : 'Tu lectura'} · {spread.name} · {revealed.length} de {total} · {question}</h1> :
        <>
          <h1 className="screen-reader" aria-live="polite">{spread.name} · {picked.length} / {total} · Elige {total}{total === 1 ? ' carta' : ' cartas'} · {question}</h1>
          <p className="screen-reader" aria-live="polite">{remainingText}</p>
        </>}
      <Table key={deck} gathering={!!switching} back={backs[deck]} stage={reading ? 'read' : stage} deck={setup ? decks[deck] : piles[pile]} spread={spread} picked={picked} revealed={revealed}
        select={select} inspect={inspect} onSettled={gathered || laying || turning ? afterMotion : null}/>
      <footer>
        {setup ? <>
          <div className="active-name" aria-live="polite">{deckName}</div>
          <button className="primary shuffle" disabled={!!switching} onClick={begin}><Sparkles size={19}/>Empezar</button>
        </> : reading ?
          <button className="primary" disabled={laying || turning} onClick={() => next < 0 ? finish() : inspect(next)}>
            <Sparkles size={19}/>{next < 0 ? 'Mensaje final' : <>Revelar carta<span className="screen-reader"> {next + 1}</span></>}
          </button> :
          <>
            {!piles[pile].some(c => picked.includes(c)) && <button className="subtle" onClick={() => change('cut')}>Cambiar montón</button>}
            {picked.length > 0 && <button className="subtle" disabled={gathered} onClick={undo}><Undo2 size={15}/>Deshacer</button>}
          </>}
      </footer>
    </main>}
    {modal === 'question' && <Dialog title="Tu consulta" close={close}>
      <Consult {...{ deckName, question, ask, start, config, listening, dictate, stopDictation, notice, notify }}>
        <Phases/>
      </Consult>
    </Dialog>}
    {modal === 'figure' && <Dialog title="Oráculo con baraja española" close={close}>
      <small>Oráculo con baraja española</small>
      <h2>¿Eres hombre o mujer?</h2>
      <p>Tu figura queda aparte en la mesa. De dos barajas de 40 se apartan estas dos cartas de la primera. Las 78 restantes forman el oráculo.</p>
      <div className="figures">
        {oracleFigures.map(({ label, name, number }) =>
          <button key={name} onClick={() => chooseDeck('oraculo', { name, number })}>
            <img src={'/images/baraja_span/' + number + '.jpg'} alt=""/>
            <strong>{label}</strong>{name}
          </button>)}
      </div>
      <p>Las cartas de la primera baraja llevan la marca I y las de la segunda, II. Aunque se repita un naipe, su clave cambia. Tu elección queda en este dispositivo.</p>
    </Dialog>}
    {draft && <Settings {...{ deck, preferences, setup, checks }} value={draft} set={editPreferences} save={applyPreferences}
      close={() => {
        editPreferences(null)
        if (modal === 'chat-settings') show('conversation')
        else if (modal === 'settings') close()
      }}/>}
    {modal === 'library' && <Library deck={deck} close={close}/>}
    {modal === 'history' && <HistoryDialog {...{ history, close, resume, saveCurrent }}
      canSave={!!result?.text && !result.loading && !history.savedId}
      unsaved={!!(thread.draft || thread.pending || result?.loading || (!setup && (!history.savedId || history.error)))}/>}
    {modal === 'spreads' && <Dialog title="Elige tu tirada" close={cancelSpread}>
      <Phases/>
      <h2>Elige tu tirada</h2>
          <div className="spreads">
            {spreads.map(s => <button key={s.name} aria-pressed={spread === s} onClick={() => { play(); notify(''); setSpread(s) }}>
              <Diagram points={s.points}/>
              <span><strong>{s.points.length} cartas</strong>{s.name}</span>
            </button>)}
            <button className="free" aria-pressed={!preset} onClick={() => {
              play()
              setSpread(null)
              notify('')
            }}>
              <Plus size={24}/><span className={singleDaily ? 'daily' : undefined}>
                <strong>Tirada libre</strong>{singleDaily ? 'Carta del día' : 'Elige la cantidad'}
              </span>
            </button>
          </div>
          {!preset && <div className="amount">
            <button className="icon" aria-label="Quitar una carta" disabled={amount <= 1} onClick={() => setAmount(String(Math.max(1, total - 1)))}><Minus/></button>
            <input id="amount" type="number" inputMode="numeric" min={1} max={maximum} step="1" required disabled={mixing}
              aria-label="Número de cartas" aria-invalid={!valid} value={amount} onChange={e => { setAmount(e.target.value); notify('') }}
              onKeyDown={e => { if (e.key === 'Enter') confirmSpread() }} onFocus={e => e.target.select()}/>
            <button className="icon" aria-label="Añadir una carta" disabled={amount >= maximum} onClick={() => setAmount(String(Math.min(maximum, total + 1)))}><Plus/></button>
            <span>{valid ? 'de ' + maximum + ' cartas' : 'Elige de 1 a ' + maximum}</span>
          </div>}
      {!preset && valid && total > Math.floor(maximum / 3) && <p>Cuando se agote un montón podrás abrir otro.</p>}
      {preset && <div className="position-info">
        <p>{spread.positions.join(' · ')}</p>
        <a href={spread.source} target="_blank" rel="noreferrer">Fuente de la tirada ↗</a>
      </div>}
      <button className="primary" disabled={!preset && !valid} onClick={confirmSpread}>Confirmar tirada</button>
    </Dialog>}
    {modal === 'restart' && <Dialog title="Nueva tirada" close={close}>
      <h2>¿Empezar de nuevo?</h2>
      <p>{history.savedId && !history.error ? 'Esta lectura y las respuestas guardadas seguirán en el historial.' :
        'Se cerrará la mesa actual. La consulta y las respuestas que no hayas guardado se perderán.'}</p>
      {result?.text && !result.loading && (!history.savedId || history.error) &&
        <button className="subtle" onClick={() => { if (saveCurrent()) restart() }}>Guardar y empezar de nuevo</button>}
      {history.error && <p role="alert">{history.error}</p>}
      <button className="primary" onClick={restart}>Nueva tirada</button><button className="subtle" onClick={close}>Seguir leyendo</button>
    </Dialog>}
    {modal === 'study' && <Study {...{ index, spread, picked, revealed, question: subject, inspect, close }} finish={() => finish()}/>}
    {modal === 'message' && result && <Message {...{ question, result, deckName, spread, picked, close, thread, history, saveCurrent }}
      revise={() => finish(true)}
      viewHistory={() => open('history')}
      restart={() => open('restart')} discuss={() => show('conversation')}
      retry={config.provider !== 'basic' && !thread.turns.length && !thread.pending ? () => finish(true) : null}
      settings={() => open('settings')}/>}
    {modal === 'conversation' && result && <Conversation {...{ question, result, deckName, spread, picked, close, thread, config, listening, dictate, history, saveCurrent }}
      back={() => open('message')} settings={() => open('chat-settings')}/>}
  </div></ReadingTools.Provider>
}

export default App

