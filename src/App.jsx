import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Archive, Info, LayoutGrid, Repeat, RotateCcw, Undo2 } from 'lucide-react'
import { DECK_OPTIONS } from './constants/decks'
import { cut, decks, shuffle } from './reading/decks'
import { freeSpread, spreads, howMany } from './reading/spreads'
import { interpret, localReading, payload, readingSoFar } from './reading/interpret'
import { attend } from './reading/attend'
import { afterFailure, isStubborn, trouble, troubleOf, waitText } from './reading/trouble'
import { isCloud } from './reading/clouds'
import { needsInternet, providerName, sameConnection } from './reading/providers'
import { activeConfig, soundEnabled, soundKey } from './reading/preferences'
import { markAsked, usePeople } from './reading/usePeople'
import { silence, sound as make } from './reading/sound'
import { fullEvent, shelf } from './privacy/shelf'
import AccountDialog from './privacy/AccountDialog'
import Atlas from './atlas/Atlas'
import { dealInterval } from './reading/tableMotion'
import { cutLayout, deckSeat } from './reading/packetLayouts'
import { dailyCard, withContext } from './reading/intake'
import { cleanRecipient, rememberRecipient } from './reading/people'
import ManualReading from './reading/ManualReading'
import { useReadingHistory } from './reading/useReadingHistory'
import { useConversation } from './reading/useConversation'
import { opening } from './reading/fragment'
import { useConnectionChecks, useOnline } from './reading/useConnectionChecks'
import { ReadingTools } from './reading/readingTools'
import { bookKey, loadBook, meaningsFor, writeBook } from './reading/personal'
import { dropKept, editKept, keepAnswer, keptKey, loadKept } from './reading/kept'
import { backs } from './reading/backs'
import Packets from './reading/Packets'
import Table from './reading/Table'
import ShuffleTable from './reading/ShuffleTable'
import DeckTable from './reading/DeckTable'
import RiderVariant from './reading/RiderVariant'
import { Message, Study } from './reading/Dialogs'
import Library from './reading/Library'
import AppropriatiDialog from './reading/AppropriatiDialog'
import RoleDialog from './shell/RoleDialog'
import { useRole } from './shell/useRole'
import SavedMeanings from './reading/SavedMeanings'
import Settings from './reading/Settings'
import Conversation from './reading/Conversation'
import Consult from './reading/Consult'
import HistoryDialog from './reading/HistoryDialog'
import ProfileDialog, { MeDialog, PeopleDialog } from './reading/ProfileDialog'
import { Scene } from './scene/Scene'
import { reducedMotion } from './scene/measure'
import Header from './shell/Header'
import Caption, { Picks } from './shell/Caption'
import PaperNote from './shell/PaperNote'
import Dock from './shell/Dock'
import Toast from './shell/Toast'
import { arrival, useCloud } from './cloud/account'
import Welcome from './shell/Welcome'
import SpreadPicker from './shell/SpreadPicker'
import { FigureDialog, PositionsDialog, RestartDialog } from './shell/smallDialogs'
import { useDictation } from './shell/useDictation'
import { JessCorner, JessProvider } from './jess/Jess'
import JessPanel from './jess/JessPanel'
import { answerFragments } from './sharing/asking'
import { useAwake, useJess, useThinking } from './jess/useJess'

const steps = { setup: 0, mix: 2, ready: 2, cut: 3, pick: 4, deal: 5, read: 5 }
const basic = 'Lectura sin IA'
const onTable = ['study', 'detail', 'message', 'conversation']

function Mesa({ initialPreferences, initialConsultants = [] }) {
  const jess = useJess()
  const [stage, setStage] = useState('setup')
  const [modal, show] = useState('')
  // First Jess says hello, then the reader opens the chest, the decks come out,
  // and one of them is opened.
  const [greeted, greet] = useState(() => location.hash === '#guia')
  const [chestOpen, openChest] = useState(false)
  const [unpacked, unpack] = useState(false)
  // A sign, a number or a letter, over whatever is open: { section, start }.
  // What is being explained, one thing over another.
  const [lore, consult] = useState([])
  const [deck, setDeck] = useState('rider-waite')
  const [figure, setFigure] = useState(null)
  const [{ preset, amount }, setLayout] = useState({ preset: spreads.find(item => !item.deck), amount: '5' })
  const regular = useRef({ preset: spreads.find(item => !item.deck), amount: '5' })
  const maximum = decks[deck].length
  const spread = useMemo(() => preset || freeSpread(Math.min(maximum, Math.max(1, Number(amount) || 1))), [amount, maximum, preset])
  const [passes, setPasses] = useState([])
  const [pass, setPass] = useState(1)
  const [extra, setExtra] = useState(0)
  const [question, ask] = useState('')
  const history = useReadingHistory()
  const people = usePeople(initialConsultants, history)
  const role = useRole()
  const { user } = useCloud()
  const { seat, sit, profile } = people
  // Whose answers are being filled in: { id, name, profile, first }.
  const [filling, fill] = useState(null)
  const pendingConsultation = useRef(null)
  const daily = dailyCard(question)
  const [clarifications, setClarifications] = useState([])
  const [preferences, configure] = useState(initialPreferences)
  const [draft, editPreferences] = useState(null)
  const online = useOnline()
  // What happens to the table itself: the connection or the 3D scene.
  const [news, announce] = useState(null)
  const quiet = useCallback(() => announce(null), [])
  const onFlat = useCallback(() => announce({ title: 'No se pudo mostrar la mesa en 3D', text: 'Seguimos con cartas sencillas y la lectura funciona igual. Para volver a intentarlo, recargue la página.' }), [])
  const config = useMemo(() => {
    const active = activeConfig(preferences)
    return { ...active, online, offline: !online && needsInternet(active) }
  }, [preferences, online])
  // Back from the link of the e-mail, with an account or without it.
  useEffect(() => {
    let here = true
    arrival.then(result => {
      if (here && result) announce(result === 'in' ? { icon: 'account', title: 'Entró a su cuenta', text: 'Sus clientes y sus lecturas se están copiando.' }
        : { title: 'Ese enlace ya no sirve', text: 'Pida uno nuevo en Menú › Cuenta y privacidad y ábralo en este mismo navegador.' })
    })
    return () => { here = false }
  }, [])
  const checks = useConnectionChecks(config, draft)
  const usesCloudProvider = needsInternet(config)
  const wasOnline = useRef(true)
  useEffect(() => {
    if (wasOnline.current === online) return
    wasOnline.current = online
    announce(online ? { icon: 'online', title: 'Volvió internet', text: usesCloudProvider ? 'Jess ya puede responder otra vez.' : 'Todo sigue como antes.' }
      : { icon: 'offline', title: 'Se fue internet', text: usesCloudProvider ? 'Jess usa una IA en la nube y no podrá responder hasta que vuelva. La mesa y su lectura sin IA siguen funcionando.' : 'La mesa sigue funcionando. Puede que alguna imagen no cargue.' })
  }, [online, usesCloudProvider])
  const { connection, report: setConnection } = checks
  const missingKey = isCloud(config.provider) && !config.key
  const [sound, setSound] = useState(soundEnabled)
  const [soundError, setSoundError] = useState(false)
  const [notice, notify] = useState('')
  const { listening, dictate, stop: stopDictation } = useDictation(online)
  const [pack, deal] = useState([])
  const [picked, pick] = useState([])
  const [pile, setPile] = useState(0)
  const [decided, decide] = useState(null)
  const piles = useMemo(() => cut(pack), [pack])
  const [revealed, reveal] = useState([])
  const [turning, setTurning] = useState(false)
  const [pointed, point] = useState(null)
  const [index, focus] = useState(0)
  // Where the library opens when a saved meaning sends the reader there.
  const [shelved, look] = useState(null)
  // A card opened from the message goes back to it when it is closed.
  const [visiting, visit] = useState(false)
  // Where the conversation was opened from, to go back to it.
  const [origin, comeFrom] = useState('message')
  const [result, setResult] = useState(null)
  const [book, setBook] = useState(loadBook)
  const [kept, setKept] = useState(loadKept)
  const [edits, setEdits] = useState({})
  const [insights] = useState(() => new Map())
  // A single card is the whole reading: what it answers is what is kept, and
  // there is no message after it. { text, by }, once somebody has written it.
  const [reply, setReply] = useState(null)
  const notes = useMemo(() => result?.reading ? result.reading.notas || {} :
    meaningsFor(deck, picked, spread, book, edits), [result?.reading, deck, picked, spread, book, edits])
  useEffect(() => {
    const warn = () => announce({ title: 'No queda espacio', text: 'El navegador no pudo guardar el último cambio. Borre lecturas que no necesite en Menú › Historial.' })
    window.addEventListener(fullEvent, warn)
    return () => window.removeEventListener(fullEvent, warn)
  }, [])
  // Readings are kept on their own, so a failure cannot wait for the message.
  useEffect(() => { if (history.error) announce({ title: 'La lectura no quedó en el historial', text: history.error }) }, [history.error])
  // What can be talked about: the message, or the cards that are face up.
  const subject = useMemo(() => {
    if (result?.text && !result.loading) {
      const cards = picked.slice(0, result.reading?.cartas?.length || picked.length)
      return { reading: result.reading, text: result.text, cards, at: i => i }
    }
    if (!revealed.length || result?.loading) return null
    return { text: '', ...readingSoFar({ question, deckName: DECK_OPTIONS.find(d => d.value === deck).label, spread, picked, revealed, notes, clarifications, reverse: config.reverse, figure }) }
  }, [result, deck, question, spread, picked, revealed, notes, clarifications, config.reverse, figure])
  const thread = useConversation(config, subject, setConnection, (turns, stopped) => {
    if (result?.text && !result.loading) persist(result, turns, 'reply')
    if (!stopped) jess.shine()
  }, profile)
  const request = useRef()
  const timer = useRef()

  const setup = stage === 'setup'
  const laying = stage === 'deal'
  const reading = stage === 'read' || laying
  const total = spread.positions.length
  const alone = total === 1
  const { label: deckName, note: deckNote } = DECK_OPTIONS.find(d => d.value === deck)
  const missing = total - picked.length
  const gathered = stage === 'pick' && (!missing || piles[pile].every(c => picked.includes(c)))
  const next = picked.findIndex((_, i) => !revealed.includes(i))
  const change = useCallback(step => { setStage(step); point(null); decide(null) }, [])
  const onShuffled = useCallback(() => setStage('ready'), [])
  useThinking(!!(result?.loading || thread.pending))
  // Only an idle table at the start lets her fall asleep.
  useAwake(!setup || !!modal || !!draft || !!lore.length)

  const play = useCallback((name, options) => { if (sound) make(name, options) }, [sound])

  const afterMotion = useCallback(() => {
    if (turning) {
      setTurning(false)
      show('study')
    } else if (laying) change('read')
    else if (missing) change('cut')
    else {
      if (!reducedMotion()) play('deal', { count: total, every: dealInterval(total) / 1000, delay: 0.21 })
      change('deal')
    }
  }, [turning, laying, missing, total, play, change])
  const close = () => {
    if (modal === 'profile') pendingConsultation.current = null
    stopDictation()
    visit(false)
    look(null)
    show('')
  }

  function toggleSound() {
    if (sound) silence()
    else make('leaf')
    setSound(!sound)
    try {
      shelf.setItem(soundKey, String(!sound))
      setSoundError(false)
    } catch { setSoundError(true) }
  }

  useEffect(() => () => {
    silence()
    clearTimeout(timer.current)
    request.current?.abort()
  }, [])

  useEffect(() => {
    const refresh = event => {
      if (!event.key || event.key === bookKey) setBook(loadBook())
      if (!event.key || event.key === keptKey) setKept(loadKept())
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])

  function chooseDeck(key) {
    if (key === 'rider-waite') return show('rider-variant')
    selectDeck(key)
  }

  function selectDeck(key) {
    show('')
    jess.touch()
    if (key !== deck && key === 'oraculo') {
      const classic = spreads.find(item => item.oracleMethod)
      const chosen = { preset: classic, amount: '42' }
      regular.current = chosen
      setLayout(chosen)
    } else if (key !== deck && deck === 'oraculo') {
      const chosen = { preset: spreads.find(item => !item.deck), amount: '5' }
      regular.current = chosen
      setLayout(chosen)
    }
    setDeck(key)
    openChest(true)
    unpack(true)
  }

  // One question at a time, and only those that have not been answered yet.
  function begin({ figure: chosen = figure } = {}) {
    notify('')
    jess.touch()
    show(deck === 'oraculo' && !chosen ? 'figure' : 'question')
  }

  // `durable` is false for what somebody only wants to tell for today.
  async function remember(value, durable) {
    const pending = pendingConsultation.current
    const saved = await people.save(filling, value, durable)
    insights.clear()
    if (pending) {
      pendingConsultation.current = null
      beginReading(pending)
    } else if (role === 'tarotista') open('people')
    else close()
    return saved
  }

  // Not today: the reading goes on, and the question is not repeated.
  async function decline() {
    try { markAsked((await people.save(filling, filling.profile, !people.isForToday(filling.id))).id) } catch { /* They will be asked again. */ }
    const pending = pendingConsultation.current
    pendingConsultation.current = null
    if (pending) beginReading(pending)
    else close()
  }

  function mix(manual = false) {
    const mixed = shuffle(manual ? pack : decks[deck], config.reverse, manual ? 1 : 7)
    setPasses(mixed.passes)
    setPass(1)
    setExtra(old => manual ? old + 1 : 0)
    deal(mixed.cards)
    change('mix')
  }

  function beginReading(answers) {
    if (!setup) return
    // Apply this once per new consultation, never on manual shuffles,
    // changes in the spread picker or a reading reopened from history.
    setLayout(daily ? { preset: null, amount: '1' } : { ...regular.current, amount: String(Math.min(maximum, Number(regular.current.amount))) })
    setClarifications(answers)
    close()
    mix()
  }

  // What each person told once is not asked again.
  function start(answers, recipient) {
    if (!setup) return
    const { known, ask: missing } = people.receive(recipient)
    if (!missing) return beginReading(answers)
    pendingConsultation.current = answers
    fill({ id: known?.id, name: recipient, profile: known ? people.profileOf(known.id) : {}, first: true })
    show('profile')
  }

  function confirmSpread(chosen) {
    if (!daily) regular.current = chosen
    setLayout(chosen)
    close()
    if (chosen.preset?.oracleMethod) {
      const top = pack.slice(0, chosen.preset.positions.length)
      pick(top)
      reveal([])
      if (!reducedMotion()) play('deal', { count: top.length, every: dealInterval(top.length) / 1000, delay: 0.08 })
      else play('leaf')
      return change('deal')
    }
    play('leaf')
    if (stage !== 'cut') change('cut')
  }

  function choosePile(i) {
    if (decided !== null) return
    play('cut')
    setPile(i)
    decide(i)
    timer.current = setTimeout(() => change('pick'), reducedMotion() ? 0 : 720)
  }

  function select(card) {
    if (gathered || picked.includes(card)) return
    play('pick')
    pick([...picked, card])
  }

  function undo() {
    play('back')
    const previous = piles.findIndex(cards => cards.includes(picked.at(-1)))
    if (previous >= 0) setPile(previous)
    pick(picked.slice(0, -1))
    change('pick')
  }

  function inspect(i) {
    clearTimeout(timer.current)
    const fresh = !revealed.includes(i)
    if (fresh && spread.oracleMethod && i !== revealed.length) return
    if (fresh) {
      if (spread.oracleMethod && result) {
        request.current?.abort()
        request.current = null
        setResult(null)
      }
      play('turn')
      reveal([...revealed, i])
    }
    focus(i)
    if (!modal && fresh) setTurning(true)
    else show('study')
  }

  function visitCard(i) {
    visit(true)
    inspect(i)
  }

  // Every reading has one talk, whoever opens it. From an answer, once there is
  // something said, it goes on quoting that answer as if it had been selected.
  function discuss(from, card = null, said = '') {
    if (listening) stopDictation()
    comeFrom(from)
    // A fragment that was left without asking does not come back on its own.
    thread.cite(thread.turns.length || thread.pending ? opening(said) : '', card)
    show('conversation')
  }

  // Jess herself brings it as it was left, from the table or over a card.
  function openTalk() {
    jess.close()
    consult([])
    if (modal === 'conversation') return
    if (listening) stopDictation()
    comeFrom(onTable.includes(modal) ? modal : '')
    show('conversation')
  }
  function leaveTalk() {
    if (listening) stopDictation()
    if (origin) show(origin)
    else close()
  }
  const talk = useRef()
  useEffect(() => { talk.current = { openTalk, leaveTalk } })
  const { setDesk } = jess
  const replies = thread.turns.length
  const desk = !subject || draft || lore.length || (modal && !onTable.includes(modal)) ? '' : modal === 'conversation' ? 'leave' : 'open'
  useEffect(() => {
    setDesk(desk === 'open' ? { replies, open: () => talk.current.openTalk() } : desk ? { leave: true, open: () => talk.current.leaveTalk() } : null)
  }, [setDesk, desk, replies])

  // A doubt that Jess was told in passing and that is about the cards.
  function askReading(text) {
    const studying = modal === 'study' || modal === 'detail'
    const card = studying ? index : thread.focus
    jess.close()
    discuss(onTable.includes(modal) ? modal === 'conversation' ? origin : modal : '', card)
    thread.send(text, card)
  }

  // A fragment of the reading joins the conversation about it. From any other
  // place, or while Jess is explaining the site, she answers in her own panel.
  function askFragment(text, title) {
    if (!subject || jess.shown || draft || !onTable.includes(modal)) return jess.open({ text, title })
    if (modal === 'conversation') return thread.cite(text, thread.focus)
    const card = modal === 'message' ? null : index
    discuss(modal, card)
    thread.cite(text, card)
  }
  const fragment = useRef(askFragment)
  useEffect(() => { fragment.current = askFragment })
  useEffect(() => answerFragments((...about) => fragment.current(...about)), [])

  function persist(completed, turns, reason) {
    return history.save({ deck, question, spread, picked, figure, person: seat.name, consultantId: seat.id, result: completed, turns }, reason)
  }

  function tableResult() {
    const plain = withoutAI(payload(question, deckName, spread, picked, notes, clarifications, config.reverse, figure))
    return alone && reply ? { ...plain, ...reply } : plain
  }
  const saveCurrent = () => persist(result || tableResult(), thread.turns, 'manual')

  // Each card is answered as it is turned over, so many readings end without
  // opening the message. With the last card they are already in the history,
  // and the message, if it comes, completes the same entry.
  const complete = stage === 'read' && !result && picked.length === total && revealed.length === total
  const savable = (!!result?.text && !result.loading) || (alone && complete)
  const keepTable = useRef()
  useEffect(() => {
    keepTable.current = () => {
      const turns = thread.said(), now = tableResult()
      // Opening one from the history is not a change in it.
      const kept = history.savedId && history.list().records.find(record => record.id === history.savedId)
      if (kept && kept.result.text === now.text && kept.turns.length === turns.length && JSON.stringify(kept.result.notes || {}) === JSON.stringify(notes)) return
      persist(now, turns, 'final')
    }
  })
  useEffect(() => { if (complete) keepTable.current() }, [complete, notes, thread.turns, reply])

  function commit({ id, ref, note, library, remember: durable }) {
    if (durable) setBook(writeBook(shelf, ref, note))
    if (library) return
    setEdits(old => ({ ...old, [id]: note }))
    if (!result?.reading) return
    // Keep a completed message and conversation intact until the reader
    // explicitly asks for a revision. A note alone never bills the provider.
    const updated = { ...notes }
    if (note) updated[id] = note
    else delete updated[id]
    const revised = { ...result, reading: { ...result.reading, notas: updated }, notesChanged: true }
    setResult(revised)
    persist(revised, thread.turns, 'note')
  }

  function clearTable() {
    silence()
    clearTimeout(timer.current)
    request.current?.abort()
    request.current = null
    insights.clear()
    deal([])
    setPasses([])
    setTurning(false)
    setReply(null)
  }

  function sitPerson(name, id) {
    const known = people.records.find(item => item.id === id) || people.records.find(item => item.name === name)
    sit({ id: known?.id || null, name })
  }

  function resume(record) {
    if (record.id === history.savedId && result) return show('message')
    if (record.id === history.savedId && record.picked.length === 1) return inspect(0)
    clearTable()
    jess.say([])
    thread.reset(record.turns)
    setEdits(record.result.notes || {})
    history.attach(record)
    sitPerson(record.person ?? '', record.consultantId)
    ask(record.question)
    setClarifications(record.result.clarifications || [])
    setDeck(record.deck)
    setFigure(record.figure)
    const restoredLayout = { preset: record.spread.source || record.spread.oracleMethod ? record.spread : null, amount: String(record.picked.length) }
    regular.current = restoredLayout
    setLayout(restoredLayout)
    pick(record.picked)
    const revealedCount = record.spread.oracleMethod ? record.result.revealed || record.picked.length : record.picked.length
    const restoredCards = Array.from({ length: revealedCount }, (_, i) => i)
    reveal(restoredCards)
    if (record.picked.length === 1) {
      setResult(null)
      if (record.result.by !== basic) setReply({ text: record.result.text, by: record.result.by })
      change('read')
      focus(0)
      return show('study')
    }
    const data = record.spread.oracleMethod && revealedCount < record.picked.length
      ? readingSoFar({ question: record.question, deckName: record.deckName, spread: record.spread, picked: record.picked,
        revealed: restoredCards, notes: record.result.notes, clarifications: record.result.clarifications, figure: record.figure }).reading
      : payload(record.question, record.deckName, record.spread, record.picked, record.result.notes, record.result.clarifications, undefined, record.figure)
    setResult({ ...record.result, reading: data })
    change('read')
    show('message')
  }

  function restart() {
    clearTable()
    jess.say([])
    thread.reset()
    setEdits({})
    history.attach()
    setResult(null)
    pick([])
    reveal([])
    ask('')
    setClarifications([])
    openChest(false)
    unpack(false)
    change('setup')
    close()
  }

  const withoutAI = data => {
    const cards = picked.slice(0, data.cartas?.length || picked.length)
    return { text: localReading(question, spread, cards, data), by: basic, reading: data,
      ...(spread.oracleMethod && cards.length < picked.length && { revealed: cards.length }) }
  }

  // Whoever does not want to wait reads what the table already knows.
  function settle() {
    request.current?.abort()
    request.current = null
    const value = result.previous || { ...withoutAI(result.reading), settled: true }
    setResult(value)
    persist(value, thread.said(), 'final')
  }

  async function finish(retry = false) {
    clearTimeout(timer.current)
    visit(false)
    if (alone) return inspect(0)
    show('message')
    const data = spread.oracleMethod && revealed.length < picked.length
      ? readingSoFar({ question, deckName, spread, picked, revealed, notes, clarifications, reverse: config.reverse, figure }).reading
      : payload(question, deckName, spread, picked, notes, clarifications, config.reverse, figure)
    if (result && !retry && result.reading?.cartas?.length === data.cartas.length) return
    const plain = withoutAI(data)
    const expanding = spread.oracleMethod && result?.text && result.by !== basic && result.reading?.cartas?.length < data.cartas.length
    const previous = result?.text && (result.notesChanged || expanding) ? result : null
    function completed(value) {
      const completedValue = spread.oracleMethod && data.cartas.length < picked.length
        ? { ...value, revealed: data.cartas.length } : value
      setResult(completedValue)
      persist(completedValue, thread.said(), 'final')
      jess.shine()
    }
    if (config.provider === 'basic') return completed(plain)
    if (config.offline || missingKey) return completed({ ...(previous || plain), issue: troubleOf(config.offline ? 'offline' : 'nokey', config.provider) })
    const controller = new AbortController()
    request.current = controller
    const by = providerName[config.provider] + ' · ' + config.model
    const searching = Boolean(config.embeddingModel && data.cartas.length >= 3)
    let memory, hits
    let pending = { loading: true, by, reading: data, previous, searching,
      ...(spread.oracleMethod && data.cartas.length < picked.length && { revealed: data.cartas.length }) }
    const paint = patch => { if (request.current === controller) setResult(pending = { ...pending, ...patch }) }
    paint()
    try {
      const text = await attend(config, signal => interpret(config, data, signal, partial => {
        if (partial) paint({ text: partial })
      }, {
        profile,
        ...(expanding && { previousMessage: result.text, previousCount: result.reading.cartas.length }),
        cache: thread.contextCache(),
        report: status => { memory = status },
        onMatches(matches) {
          hits = matches
          if (searching) paint({ searching: false, memory })
        },
      }), { signal: controller.signal, tell: stage => paint({ waiting: waitText(stage) }) })
      if (request.current === controller) {
        setConnection({ state: 'success' })
        completed({ text, by, reading: data, memory, hits })
      }
    } catch (error) {
      if (request.current !== controller) return
      const problem = trouble(error, config.provider)
      setConnection(afterFailure(problem))
      if (previous) setResult({ ...previous, issue: problem })
      else completed({ ...plain, issue: problem })
    } finally {
      if (request.current === controller) request.current = null
    }
  }

  const openLore = (section, start) => consult(old => [...old, { section, start }])

  // A reading done with real cards. Its person may be somebody new.
  async function register(data, birth) {
    const known = people.records.find(item => item.name === data.person)
    const person = birth ? await people.saveBirth(data.person, birth) : known || await people.save({ name: data.person }, {}, true)
    rememberRecipient(data.person)
    history.register({ ...data, person: person.name, consultantId: person.id })
    show('history')
  }

  function openPerson(one) {
    fill({ ...one, profile: one.id ? people.profileOf(one.id) : {}, today: people.isForToday(one.id) })
    show('profile')
  }

  function open(name) {
    if (['astrologia', 'numerologia', 'khabala', 'mazos'].includes(name)) return openLore(name)
    setTurning(false)
    if (name === 'settings' || name === 'chat-settings') editPreferences(preferences)
    if (listening) stopDictation()
    // One profile for whoever reads only for themselves.
    if (name === 'me' && seat.name) return openPerson(seat)
    show(name)
  }

  function applyPreferences(value) {
    const selected = activeConfig(value)
    if (!sameConnection(selected, config) || selected.embeddingModel !== config.embeddingModel) {
      insights.clear()
      request.current?.abort()
      request.current = null
      thread.cancel()
      if (result?.loading) setResult(result.previous || null)
    }
    configure(value)
  }

  // Which AI it is and how it is doing belongs to the settings. Outside them
  // only what needs to be fixed is mentioned.
  const warning = config.provider === 'basic' ? '' : missingKey ? 'Falta la clave de la IA' : connection?.state === 'error' ? connection.title || 'La IA no responde' : ''
  const tools = {
    deck, book, notes, commit, kept, config, insights, setConnection, question, clarifications, profile, openLore,
    busy: Boolean(result?.loading || thread.pending),
    tired: connection?.state === 'error' && isStubborn(connection.kind),
    settings: () => editPreferences(preferences),
    keep: entry => setKept(keepAnswer(shelf, entry)),
    changeKept: (id, text) => setKept(editKept(shelf, id, text)),
    dropKept: id => setKept(dropKept(shelf, id)),
  }

  const packets = useMemo(() => stage === 'cut' ? piles.map((cards, i) => {
    const count = cards.filter(c => !picked.includes(c)).length
    return { id: 'pile' + i, count, enabled: count > 0 && decided === null, name: 'Montón ' + (i + 1) }
  }) : [{ id: 'deck', count: pack.length, enabled: stage === 'ready', name: 'Volver a barajar', title: 'Toque el mazo para barajar otra vez' }],
  [stage, piles, picked, decided, pack.length])
  const packetLayout = useMemo(() => stage === 'cut' ? cutLayout(decided) : deckSeat, [stage, decided])

  const place = i => <><strong>{total === 1 ? 'Su carta' : spread.positions[i]}.</strong> {spread.meanings[i]}</>
  const caption = {
    setup: unpacked ? [deckName, deckNote] : chestOpen ? ['Elija su mazo', 'Hay siete sobre la mesa.'] : ['El cofre está cerrado', 'Adentro hay siete mazos. Ábralo para verlos.'],
    mix: ['Barajando', extra ? 'Mezcla adicional ' + extra : 'Mezcla ' + pass + ' de 7'],
    ready: ['Su mazo está listo', spread.oracleMethod && !daily
      ? 'Toque el mazo si quiere barajarlo otra vez, o reparta directamente las primeras 42 cartas.'
      : 'Toque el mazo si quiere barajarlo otra vez.'],
    cut: [picked.length ? 'Elija otro montón' : 'Corte el mazo', picked.length ? 'Le falta elegir ' + howMany(missing) + '.' : 'Toque uno de los tres montones.'],
    pick: [gathered ? 'Listo' : 'Elija ' + howMany(missing), gathered ? 'Reuniendo las cartas…' : place(picked.length)],
    deal: [spread.name, 'Repartiendo las cartas…'],
    read: [total === 1 ? (daily ? 'Su carta del día' : 'Su carta') : spread.name,
      pointed !== null ? place(pointed) : next < 0 ? 'Toque una carta para volver a verla.' : place(next)],
  }[stage]
  const leave = <button className="text-button" onClick={() => open('restart')}><RotateCcw size={16}/><span>Empezar de nuevo</span></button>
  const positions = <button className="text-button" onClick={() => open('positions')}><LayoutGrid size={16}/><span>Posiciones</span></button>
  const emblem = deck === 'oraculo' && figure && <button className="figure-chip" disabled={!setup} onClick={() => open('figure')}
    aria-label={'Su figura: ' + figure.name + (setup ? '. Cambiar' : '')}>
    <img src={'/images/baraja_span/' + figure.number + '.jpg'} alt=""/><span>{figure.name}</span>
  </button>
  const oracleBoundary = spread.oracleMethod && revealed.length > 0 && revealed.length < total && revealed.length % 7 === 0
  const held = modal === 'study' || (modal === 'detail' && !picked[index].guide) ? picked[index].number : null

  return <ReadingTools.Provider value={tools}>
    <Scene stage={stage} calm={!!draft || !!lore.length || (!!modal && !onTable.includes(modal))} focused={held !== null} onFlat={onFlat} className={'oracle at-' + stage + (setup ? '' : ' with-note')}>
      <Header role={role} setup={setup} open={open} connection={warning}/>
      <main>
        <Caption step={setup && modal === 'question' ? 1 : steps[stage]} title={caption[0]} as={setup ? 'h2' : 'h1'}
          live={stage !== 'mix'}>{caption[1]}</Caption>
        {!setup && <PaperNote question={question} person={seat.name} context={clarifications}/>}
        {setup ? <DeckTable deck={deck} phase={!greeted || !chestOpen ? 'closed' : unpacked ? 'open' : 'choose'} waiting={greeted && !chestOpen} open={() => openChest(true)} choose={chooseDeck} change={() => unpack(false)} learn={key => openLore('mazos', key)} gathered={modal === 'question'} play={play}/> :
          stage === 'mix' ? <ShuffleTable key={extra} passes={passes} back={backs[deck]} sound={sound} done={onShuffled} onPass={setPass} manual={!!extra}/> :
          stage === 'ready' || stage === 'cut' ? <Packets label={stage === 'cut' ? 'Montones' : 'Mazo barajado'} layout={packetLayout} back={backs[deck]}
            packets={packets} choose={id => stage === 'cut' ? choosePile(Number(id.slice(4))) : mix(true)}/> :
          <Table back={backs[deck]} stage={reading ? 'read' : 'pick'} deck={piles[pile] || []} held={held} onPoint={point}
            {...{ spread, picked, revealed, select, inspect }} onSettled={gathered || laying || turning ? afterMotion : null}/>}
        {setup ? !unpacked ? <Dock><p className="dock-hint" data-waiting={!chestOpen || undefined} aria-hidden={!chestOpen}>Elija un mazo</p></Dock>
          : <Dock back={<button className="text-button" onClick={() => unpack(false)}><Archive size={16}/><span>Cambiar de mazo</span></button>}
            aside={<>{emblem}<button className="text-button learn" aria-label={'Ver más sobre ' + deckName} onClick={() => openLore('mazos', deck)}><Info size={16}/><span>Ver más</span></button></>}>
          <p className="deck-name" key={deck} aria-hidden="true">{deckName}<small>{decks[deck].length} cartas</small></p>
          <button className="primary begin" onClick={() => begin()}>Empezar</button>
        </Dock> : stage === 'mix' ? <Dock back={leave}>
          <button className="secondary" onClick={onShuffled}>Saltar animación</button>
        </Dock> : stage === 'ready' ? <Dock back={leave}>
          {/* The card of the day already is a spread: there is nothing to choose. */}
          {daily ? <button className="primary" onClick={() => confirmSpread({ preset, amount })}>Partir el mazo</button>
            : spread.oracleMethod ? <>
              <button className="primary" onClick={() => confirmSpread({ preset, amount })}>Repartir 42 cartas</button>
              <button className="secondary" onClick={() => open('spreads')}>Cambiar la tirada</button>
            </>
            : <button className="primary" onClick={() => open('spreads')}>Elegir tirada</button>}
        </Dock> : stage === 'cut' ? <Dock back={leave} aside={picked.length
          ? <button className="text-button" onClick={undo}><Undo2 size={16}/><span>Deshacer</span></button> : null}>
          {!picked.length && <button className="secondary" onClick={() => open('spreads')}><LayoutGrid size={16}/>Cambiar la tirada</button>}
        </Dock> : stage === 'pick' ? <Dock back={leave} aside={positions}>
          {!gathered && !piles[pile].some(c => picked.includes(c)) && <button className="secondary" onClick={() => change('cut')}><Repeat size={16}/>Cambiar montón</button>}
          <Picks total={total} done={picked.length}/>
          {picked.length > 0 && <button className="secondary" disabled={gathered} onClick={undo}><Undo2 size={16}/>Deshacer</button>}
        </Dock> : <Dock
          status={oracleBoundary && <p className="dock-hint">Línea {revealed.length / 7} completa. Puede leerla ahora o continuar.</p>}
          back={emblem || leave}
          aside={emblem ? <div className="dock-tools">{leave}{positions}</div> : positions}>
          {oracleBoundary ? <>
            <button className="primary" disabled={laying || turning} onClick={() => finish()}>Ver mensaje</button>
            <button className="secondary" disabled={laying || turning} onClick={() => inspect(next)}>Empezar línea {revealed.length / 7 + 1}</button>
          </> : <button className="primary" disabled={laying || turning} onClick={() => next < 0 ? finish() : inspect(next)}>
            {next < 0 ? alone ? 'Ver la respuesta' : 'Ver el mensaje' : spread.oracleMethod ? <>Revelar siguiente carta<span className="screen-reader"> {next + 1}</span></> : <>Revelar carta<span className="screen-reader"> {next + 1}</span></>}
          </button>}
        </Dock>}
      </main>
      <JessCorner/>
      {!greeted && <Welcome role={role} name={cleanRecipient(role === 'tarotista' ? user?.name : seat.name).split(' ')[0]} close={() => greet(true)} enter={() => open('account')}/>}
      {news && <Toast key={news.title} {...news} done={quiet}/>}

      {modal === 'rider-variant' && <RiderVariant close={close} choose={selectDeck}/>}
      {modal === 'question' && <Consult close={close} {...{ question, ask, start, config, listening, dictate, stopDictation, notice, notify }}
        names={people.names} role={role} enter={() => open('account')} automatic={preferences.clarify}/>}
      {modal === 'figure' && <FigureDialog close={close} choose={chosen => { setFigure(chosen); if (figure) close(); else begin({ figure: chosen }) }}/>}
      {modal === 'people' && <PeopleDialog people={people.records} names={people.names} seated={setup ? null : seat.id} close={close}
        open={openPerson}/>}
      {modal === 'me' && <MeDialog close={close} open={one => { sit({ id: null, ...one }); openPerson(one) }}/>}
      {modal === 'role' && <RoleDialog role={role} close={close} enter={() => open('account')}/>}
      {modal === 'profile' && filling && <ProfileDialog key={filling.id || filling.name} role={role} person={filling} first={filling.first || !filling.id} config={config} save={remember} skip={decline} close={close} openLore={openLore}/>}
      {modal === 'account' && <AccountDialog close={close}/>}
      {modal === 'register' && <ManualReading deck={deck} people={people.records} names={people.names} reverse={config.reverse} save={register} close={close}/>}
      {modal === 'library' && <Library key={shelved?.deck || ''} deck={deck} start={shelved} close={close} learn={key => openLore('mazos', key)}/>}
      {modal === 'appropriati' && <AppropriatiDialog config={config} profile={profile} close={close} settings={() => open('settings')} play={play}/>}
      {modal === 'saved' && <SavedMeanings close={close} visit={place => { look(place); show('library') }}/>}
      {modal === 'history' && <HistoryDialog {...{ role, history, close, resume, saveCurrent }} consultants={people.records}
        onPersonChange={(id, name, consultantId) => { if (id === history.savedId) sitPerson(name, consultantId) }}
        protect={() => open('account')} register={() => open('register')}
        canSave={savable && !history.savedId}
        unsaved={!!(thread.draft || thread.pending || result?.loading || (!setup && (!history.savedId || history.error)))}/>}
      {modal === 'spreads' && <SpreadPicker initial={{ preset, amount }} {...{ question, daily, maximum, play, close, deck }} confirm={confirmSpread}
        reversible={config.reverse && decks[deck].every(card => card.reversed)}/>}
      {modal === 'positions' && <PositionsDialog spread={spread} close={close}/>}
      {modal === 'restart' && <RestartDialog {...{ history, saveCurrent, restart, close }} savable={savable}/>}
      {(modal === 'study' || modal === 'detail') && <Study {...{ index, spread, picked, revealed, inspect }} reply={reply} answered={alone ? setReply : undefined} keep={{ saved: !!history.savedId && !history.error, save: saveCurrent }} close={visiting ? () => finish() : close} question={withContext(question, clarifications)} finish={() => finish()}
        detail={modal === 'detail'} explore={() => show('detail')} back={() => show('study')} replies={replies} discuss={said => discuss('study', index, said || (alone ? tableResult().text : ''))}/>}
      {modal === 'message' && result && <Message {...{ question, result, deckName, spread, close, thread, history, saveCurrent }}
        picked={picked.slice(0, result.reading?.cartas?.length || picked.length)}
        visit={visitCard} settle={settle} revise={() => finish(true)} discuss={() => discuss('message', null, result.text)}
        retry={config.provider !== 'basic' && thread.turns.every(turn => turn.early) && !thread.pending ? () => finish(true) : null} settings={() => open('settings')}/>}
      {modal === 'conversation' && subject && <Conversation {...{ question, spread, picked, revealed, close, thread, config, listening, history }} finished={!!subject.text} card={origin !== 'message'} help={() => jess.open()}
        dictate={() => dictate({ value: thread.draft, write: thread.edit, limit: 600, warn: thread.setError })}
        back={origin ? leaveTalk : null} settings={() => open('chat-settings')}/>}
      {lore.length > 0 && <Atlas trail={lore} openLore={openLore} close={() => consult([])} leave={() => consult(old => old.slice(0, -1))} seeCards={key => { consult([]); look({ deck: key, ids: [] }); show('library') }} people={people.records} active={people.seat.name} saveBirth={people.saveBirth}/>}
      {draft && <Settings {...{ deck, preferences, setup, checks, sound, toggleSound, soundError }} value={draft} set={editPreferences} save={applyPreferences}
        close={() => {
          editPreferences(null)
          if (modal === 'chat-settings') show('conversation')
          else if (modal === 'settings') close()
        }}/>}
      {jess.shown && <JessPanel role={role} place={draft ? 'settings' : lore.length ? lore.at(-1).section : modal && modal !== 'positions' ? modal : stage} spread={spread} config={config} profile={profile}
        settings={draft ? undefined : () => { jess.close(); editPreferences(preferences) }}
        askReading={subject && !draft ? askReading : undefined} openReading={subject && !draft ? openTalk : undefined} replies={replies}
        takeIdea={setup && !lore.length ? text => { ask(text); if (modal !== 'question' && unpacked) begin() } : undefined}/>}
    </Scene>
  </ReadingTools.Provider>
}

export default function App(props) {
  return <JessProvider><Mesa {...props}/></JessProvider>
}
