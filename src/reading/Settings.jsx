import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ChevronDown, CircleAlert, Eye, EyeOff, KeyRound, LoaderCircle, Plug, RotateCw } from 'lucide-react'
import { decks } from './decks'
import { Dialog, Tabs } from '../shell/Dialog'
import OfflineCopy from '../offline/OfflineCopy'
import { cloudIds, clouds, isCloud } from './clouds'
import { isFree, listModels } from './providers'
import { defaultEmbedding } from './memory'
import { activeConfig, defaults, savePreferences, sessionPreferences } from './preferences'

// One field and its own list below it. Any identifier can be written, also one
// that is not in the list.
function ModelField({ provider, model, change, catalog, refresh, waiting }) {
  const [open, show] = useState(false)
  const [typed, type] = useState(false)
  const list = useRef(null)
  useEffect(() => { if (open) list.current?.scrollIntoView({ block: 'nearest' }) }, [open])
  const local = provider === 'ollama'
  const suggested = (clouds[provider]?.suggested || []).map(id => ({ id }))
  const models = catalog?.models.length ? catalog.models : suggested
  const search = typed ? model.trim().toLowerCase() : ''
  const found = models.filter(m => m.id.toLowerCase().includes(search))
  const hint = waiting ? '' : !catalog ? 'Buscando…' : catalog.error ? 'Reintentar' :
    catalog.models.length + (local ? (catalog.models.length === 1 ? ' instalado' : ' instalados') : ' en catálogo')
  function choose(id) {
    change(id)
    type(false)
    show(false)
  }
  return <div className="model-group" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { show(false); type(false) } }}
    onKeyDown={e => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); show(false) } }}>
    <div className="model-heading">
      <label htmlFor="ai-model">Modelo</label>
      {hint && <button type="button" onClick={refresh} disabled={!catalog} aria-label="Actualizar modelos">
        {hint}<RotateCw size={14} className={catalog ? '' : 'spin'}/>
      </button>}
    </div>
    <div className="model-field">
      <input id="ai-model" required pattern=".*\S.*" value={model} onChange={e => { change(e.target.value); type(true); show(true) }}
        autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={defaults[provider]}/>
      {isFree(provider, model.trim()) && <span className="free-tag">Gratis</span>}
      {models.length > 0 && <button type="button" aria-label="Ver la lista de modelos" aria-expanded={open} aria-controls="model-list"
        onClick={() => { type(false); show(!open) }}><ChevronDown size={20}/></button>}
    </div>
    {open && found.length > 0 && <ul id="model-list" ref={list} className="model-list">
      {found.map(({ id }) => <li key={id}><button type="button" aria-current={id === model.trim() || undefined} onClick={() => choose(id)}>
        <span>{id}</span>{isFree(provider, id) && <span className="free-tag">Gratis</span>}
      </button></li>)}
    </ul>}
    {catalog?.error && <p className="catalog-notice">No se pudo cargar la lista. Puede escribir el identificador y probar la conexión.</p>}
    {local && catalog && !catalog.error && !models.length && <p className="catalog-notice">No se encontraron modelos de chat en Ollama.</p>}
  </div>
}

function CloudChoice({ provider, choose }) {
  const option = id => <label key={id}>
    <input type="radio" name="cloud" value={id} checked={provider === id} onChange={() => choose(id)}/>
    <strong>{clouds[id].name}</strong>{clouds[id].free && <span>{clouds[id].free}</span>}
  </label>
  const { terms, note, limits, keys } = clouds[provider]
  return <>
    <fieldset className="providers clouds">
      <legend>Con uso gratis</legend>
      {cloudIds.filter(id => clouds[id].free).map(option)}
    </fieldset>
    <fieldset className="providers clouds paid">
      <legend>De pago</legend>
      {cloudIds.filter(id => !clouds[id].free).map(option)}
    </fieldset>
    <div className="cloud-terms">
      <p>{terms || note || 'Se paga por uso, con el saldo de su cuenta en ' + clouds[provider].name + '.'}</p>
      <p className="cloud-links">
        <a href={keys} target="_blank" rel="noreferrer">Crear una clave</a>
        {limits && <a href={limits} target="_blank" rel="noreferrer">Ver los límites vigentes</a>}
      </p>
    </div>
  </>
}

function CloudCredential({ provider, value, change, verified, pending, missingKey, chatTest, remembered, offline }) {
  const [visible, showKey] = useState(false)
  const { name, sample } = clouds[provider]
  return <div>
    <div className="model-heading">
      <label htmlFor="cloud-key">Clave de {name}</label>
      {offline ? null : verified ? <span className="key-verified"><CheckCircle2 size={14}/>Clave válida</span> :
        <button type="button" disabled={pending || missingKey} onClick={() => chatTest.run('key')}>
          Validar<KeyRound size={14}/>
        </button>}
    </div>
    <div className="model-field">
      <input id="cloud-key" type={visible ? 'text' : 'password'} autoComplete="off" autoCapitalize="none"
        spellCheck={false} placeholder={sample} value={value.keys[provider] || ''} onChange={e => change({ keys: { ...value.keys, [provider]: e.target.value } })}/>
      <button type="button" aria-label={visible ? 'Ocultar clave' : 'Mostrar clave'} onClick={() => showKey(!visible)}>
        {visible ? <EyeOff size={18}/> : <Eye size={18}/>}
      </button>
    </div>
    <label className="toggle">
      <input type="checkbox" checked={value.rememberKey}
        onChange={e => change({ rememberKey: e.target.checked })}/>
      Recordar mis claves en este navegador
    </label>
    <p className="meta">{value.rememberKey
      ? 'Quien use este perfil podrá ver y usar las claves. Para borrarlas, desmarque esta opción y guarde.'
      : remembered ? 'Al guardar se borrarán las claves de este navegador.'
        : 'La clave se olvida al recargar. El proveedor y el modelo se conservan.'}</p>
  </div>
}

function Connection({ status, pending, run, cancel, missingKey }) {
  const state = status?.state || 'idle'
  const Icon = { idle: Plug, checking: LoaderCircle, success: CheckCircle2, verified: KeyRound, error: CircleAlert }[state]
  const title = { idle: 'Sin comprobar', checking: 'Comprobando…', success: 'Conectado', verified: 'Clave válida', error: 'No se pudo conectar' }[state]
  const checking = status?.stage === 'key' ? 'Validando clave…' : status?.stage === 'model' ? 'Probando modelo…' : 'Comprobando…'
  return <div className={'connection ' + state}>
    <div className="connection-row">
      <span role="status" aria-live="polite">
        <Icon size={18} className={pending ? 'spin' : ''}/>{missingKey ? 'Falta la clave' : pending ? checking : title}
        {status?.seconds != null && <span className="latency">{status.seconds < 0.1 ? '< 0,1' : status.seconds.toLocaleString('es-CO', { maximumFractionDigits: 1 })} s</span>}
      </span>
      <button type="button" disabled={missingKey} onClick={pending ? cancel : () => run('chat')}>{pending ? 'Cancelar' : 'Probar conexión'}</button>
    </div>
    {status?.detail && <div role={state === 'error' ? 'alert' : undefined} className="connection-detail">{status.detail}</div>}
  </div>
}

function MemoryField({ model, change, status, test }) {
  const enabled = model != null
  const pending = status?.state === 'checking'
  return <>
    <label className="toggle">
      <input type="checkbox" checked={enabled} onChange={() => change(enabled ? undefined : defaultEmbedding)}/>
      Recordar temas con embeddings locales
    </label>
    {enabled && <div className="memory-field">
      <p>Ollama busca las combinaciones más relacionadas con su pregunta y recupera dudas anteriores de esta tirada. La memoria se vacía al iniciar otra.</p>
      <div className="model-heading">
        <label htmlFor="embedding-model">Modelo local de embeddings</label>
        <button type="button" disabled={!model.trim()} onClick={pending ? test.cancel : () => test.run()}>
          {pending ? 'Cancelar prueba' : 'Probar memoria'}
        </button>
      </div>
      <input id="embedding-model" required pattern=".*\S.*" value={model} onChange={e => change(e.target.value)}
        autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={defaultEmbedding}/>
      {(pending || status?.detail) && <p role="status" className={status.state}>{pending ? 'Comprobando memoria…' : status.detail}</p>}
    </div>}
  </>
}

export default function Settings({ preferences, value, set, checks, save, setup, close, deck, sound, toggleSound, soundError }) {
  const [audible, hear] = useState(sound)
  const { connection: status, offline, chatTest, memory, memoryTest } = checks
  const [tab, go] = useState('reading')
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState('')
  const [catalog, setCatalog] = useState(null)
  const [version, reload] = useState(0)
  const { provider } = value
  const reversible = decks[deck].filter(card => card.reversed).length
  const settings = activeConfig(value)
  const pending = status?.state === 'checking'
  const cloud = isCloud(provider)
  const { key } = settings
  const missingKey = cloud && !key
  // Only OpenRouter shows its models without a key.
  const waiting = missingKey && !clouds[provider].open
  const verified = status?.verified || status?.state === 'verified' || status?.state === 'success'

  useEffect(() => {
    if (provider === 'basic' || waiting || (offline && cloud)) return
    const controller = new AbortController()
    // A key is usually pasted, but it may also be typed.
    const timer = setTimeout(() => listModels(provider, controller.signal, key).then(models => {
      if (controller.signal.aborted) return
      setCatalog({ models })
      if (provider === 'openrouter') set(old => {
        const listed = models.find(m => m.id === old?.openrouter.trim())
        return listed ? { ...old, reasoning: listed.reasoning } : old
      })
    }).catch(() => {
      if (!controller.signal.aborted) setCatalog({ models: [], error: true })
    }), cloud && !clouds[provider].open ? 700 : 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [provider, version, set, offline, cloud, key, waiting])

  function change(patch) {
    setFailure('')
    if (patch.provider || patch.keys) setCatalog(null)
    set(old => ({ ...old, ...patch }))
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    try {
      const saved = await savePreferences(value)
      save(saved)
      if (audible !== sound) toggleSound()
      close()
    } catch (error) {
      setSaving(false)
      setFailure(error?.name === 'QuotaExceededError' ? 'No hay espacio para guardar los ajustes en este navegador.'
        : value.rememberKey ? 'No se pudieron guardar los ajustes con las claves. Desmarque «Recordar mis claves» o revise los permisos de almacenamiento.'
          : 'No se pudieron guardar los ajustes. Revise los permisos de almacenamiento de este sitio.')
    }
  }

  const ai = provider !== 'basic'
  return <Dialog title="Ajustes" name="settings" close={() => { if (!saving) close() }} footer={<>
    <button type="button" className="text-button" disabled={saving} onClick={close}>Cancelar</button>
    <button className="primary" form="settings-form" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
  </>}>
    <Tabs label="Ajustes" value={tab} change={go} options={[['reading', 'Interpretación'], ['table', 'Tirada'], ['device', 'Sin conexión']]}/>
    <form id="settings-form" className="settings" onSubmit={submit} onInvalidCapture={e => go(e.target.closest('[data-tab]').dataset.tab)}>
      {preferences.warning && <p role="alert">{preferences.warning}</p>}
      <div data-tab="reading" hidden={tab !== 'reading'} inert={saving}>
        <fieldset className="providers">
          <legend>¿Con qué escribe Jess su mensaje?</legend>
          {[['basic', 'Sin IA', 'En su navegador'], ['ollama', 'Ollama', 'IA en su computador'], ['cloud', 'En la nube', 'Gratis o de pago']].map(([id, name, place]) =>
            <label key={id}><input type="radio" name="provider" value={id} checked={(cloud ? 'cloud' : provider) === id} onChange={() => change({ provider: id === 'cloud' ? value.cloud : id })}/>
              <strong>{name}</strong><span>{place}</span></label>)}
        </fieldset>
        {!ai && <p>Combina las claves de las cartas con los temas de su pregunta. El texto se procesa en este dispositivo.</p>}
        {cloud && <CloudChoice provider={provider} choose={id => change({ provider: id, cloud: id })}/>}
        {cloud && <CloudCredential key={provider}
          {...{ provider, value, change, verified, pending, missingKey, chatTest, offline }} remembered={preferences.rememberKey}/>}
        {ai && !(offline && cloud) && <ModelField key={provider + ' modelo'} {...{ provider, catalog, waiting }} model={value[provider]}
          change={name => change({ [provider]: name, reasoning: provider === 'openrouter'
            ? catalog?.models.find(m => m.id === name.trim())?.reasoning : value.reasoning })}
          refresh={() => { setCatalog(null); reload(n => n + 1) }}/>}
        {offline && <p role="status">Sin internet. Puede elegir un modelo de Ollama instalado en su computador o continuar con la lectura sin IA.</p>}
        {ai && !offline && <Connection {...{ status, pending, missingKey }} run={chatTest.run} cancel={chatTest.cancel}/>}
        {ai && <>
          <p className="meta">{cloud
            ? 'La prueba pide «OK» y gasta una solicitud. Al consultar, ' + clouds[provider].name + (provider === 'openrouter' ? ' y el proveedor del modelo reciben' : ' recibe') + ' la tirada, sus preguntas y el resumen del perfil de la persona.'
            : 'La prueba pide «OK» a Ollama en localhost:11434. Al consultar, el modelo recibe la tirada, sus preguntas y el resumen del perfil de la persona.'}</p>
          <details open={value.embeddingModel != null || undefined}><summary>Conexión y memoria</summary>
            <label className="toggle">
              <input type="checkbox" checked={value.autoTest} onChange={e => change({ autoTest: e.target.checked })}/>
              Probar conexión y memoria automáticamente
            </label>
            <MemoryField model={value.embeddingModel} change={embeddingModel => change({ embeddingModel })}
              status={memory} test={memoryTest}/>
          </details>
        </>}
      </div>
      <div data-tab="table" hidden={tab !== 'table'} inert={saving}>
        {reversible > 0 ? <>
          <label className="toggle">
            <input type="checkbox" checked={value.reverse} disabled={!setup} onChange={e => change({ reverse: e.target.checked })}/>
            Incluir cartas invertidas
          </label>
          <p className="meta">{!setup ? 'Para cambiar las orientaciones, inicia otra tirada.' :
            reversible < decks[deck].length ? 'Pueden girar ' + reversible + ' de las ' + decks[deck].length + ' cartas de este mazo.' :
              'Una carta invertida sale cabeza abajo y matiza su significado. «Sí o no» las necesita para el recuento.'}</p>
        </> : <p>Las cartas de este mazo se leen siempre al derecho.</p>}
        <label className="toggle">
          <input type="checkbox" checked={value.clarify} onChange={e => change({ clarify: e.target.checked })}/>
          Preguntarme si falta contexto
        </label>
        <p className="meta">Jess solo pide una aclaración cuando su pregunta se puede entender de varias formas.</p>
        <label className="toggle">
          <input type="checkbox" checked={audible} onChange={e => hear(e.target.checked)}/>
          Sonido de las cartas
        </label>
        {soundError && <p className="meta" role="status">El navegador no pudo recordar el sonido. El cambio durará hasta recargar.</p>}
      </div>
      <div data-tab="device" hidden={tab !== 'device'} inert={saving}>
        <OfflineCopy/>
        <p className="meta">El dictado por voz depende del navegador, que puede procesarlo en línea.</p>
      </div>
      {failure && <div className="note" role="alert">{failure} Los ajustes guardados antes se conservan.
        <div className="note-actions"><button type="button" className="text-button" onClick={() => {
          save({ ...sessionPreferences(value), warning: 'Estos cambios solo duran hasta recargar la página.' })
          if (audible !== sound) toggleSound()
          close()
        }}>Usar solo esta vez</button></div>
      </div>}
    </form>
  </Dialog>
}
