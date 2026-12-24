import { useEffect, useState } from 'react'
import { CheckCircle2, ChevronDown, CircleAlert, Eye, EyeOff, KeyRound, LoaderCircle, Plug, RotateCw } from 'lucide-react'
import { decks } from './decks'
import { Dialog } from './Dialogs'
import OfflineCopy from '../offline/OfflineCopy'
import { listModels } from './providers'
import { defaultEmbedding } from './memory'
import { activeConfig, defaults, savePreferences, sessionPreferences } from './preferences'

function ModelField({ provider, model, change, catalog, refresh }) {
  const models = catalog?.models || []
  const local = provider === 'ollama'
  const listed = models.some(m => m.id === model)
  const hint = !catalog ? 'Buscando…' : catalog.error ? 'Reintentar' :
    models.length + (local ? (models.length === 1 ? ' instalado' : ' instalados') : ' en catálogo')
  return <div className="model-group">
    <div className="model-heading">
      <label htmlFor="ai-model">Modelo</label>
      <button type="button" onClick={refresh} disabled={!catalog} aria-label="Actualizar modelos">
        {hint}<RotateCw size={14} className={catalog ? '' : 'spin'}/>
      </button>
    </div>
    <div className="model-field">
      <input id="ai-model" required pattern=".*\S.*" value={model} onChange={e => change(e.target.value)}
        list="model-suggestions" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={defaults[provider]}/>
      <datalist id="model-suggestions">
        {models.map(m => <option key={m.id} value={m.id}/>)}
      </datalist>
      {models.length > 0 && <span className="model-menu">
        <ChevronDown size={20}/>
        <select aria-label="Elegir modelo de la lista" value={listed ? model : ''} onChange={e => change(e.target.value)}>
          <option value="" disabled>Selecciona un modelo</option>
          {models.map(m => <option key={m.id} value={m.id}>{m.id}</option>)}
        </select>
      </span>}
    </div>
    {catalog?.error && <p className="catalog-notice">No se pudo cargar la lista. Puedes escribir el identificador y probar la conexión.</p>}
    {local && catalog && !catalog.error && !models.length && <p className="catalog-notice">No se encontraron modelos de chat en Ollama.</p>}
  </div>
}

function RouterCredential({ value, change, verified, pending, missingKey, chatTest, remembered, offline }) {
  const [visible, showKey] = useState(false)
  return <>
    <div className="model-heading">
      <label htmlFor="router-key">Clave de OpenRouter</label>
      {offline ? null : verified ? <span className="key-verified"><CheckCircle2 size={14}/>Clave válida</span> :
        <button type="button" disabled={pending || missingKey} onClick={() => chatTest.run('key')}>
          Validar clave<KeyRound size={14}/>
        </button>}
    </div>
    <div className="model-field">
      <input id="router-key" type={visible ? 'text' : 'password'} required={value.rememberKey} pattern=".*\S.*" autoComplete="off" autoCapitalize="none"
        spellCheck={false} placeholder="sk-or-…" value={value.key} onChange={e => change({ key: e.target.value })}/>
      <button type="button" aria-label={visible ? 'Ocultar clave' : 'Mostrar clave'} onClick={() => showKey(!visible)}>
        {visible ? <EyeOff size={18}/> : <Eye size={18}/>}
      </button>
    </div>
    <label className="toggle">
      <input type="checkbox" checked={value.rememberKey}
        onChange={e => change({ rememberKey: e.target.checked })}/>
      Recordar la clave en este navegador
    </label>
    <p className="key-note">{value.rememberKey
      ? 'Quien use este perfil podrá ver y usar la clave. Para borrarla, desmarca esta opción y guarda.'
      : remembered ? 'Al guardar se borrará la copia de la clave en este navegador.'
        : 'La clave se olvida al recargar. El proveedor y el modelo se conservan.'}</p>
  </>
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
      <p>Ollama busca las combinaciones más relacionadas con tu pregunta y recupera dudas anteriores de esta tirada. La memoria se vacía al iniciar otra.</p>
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

export default function Settings({ preferences, value, set, checks, save, setup, close, deck }) {
  const { connection: status, offline, chatTest, memory, memoryTest } = checks
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState('')
  const [catalog, setCatalog] = useState(null)
  const [version, reload] = useState(0)
  const { provider } = value
  const reversible = decks[deck].filter(card => card.reversed).length
  const settings = activeConfig(value)
  const pending = status?.state === 'checking'
  const missingKey = provider === 'openrouter' && !settings.key
  const verified = status?.verified || status?.state === 'verified' || status?.state === 'success'

  useEffect(() => {
    if (provider === 'basic' || (offline && provider === 'openrouter')) return
    const controller = new AbortController()
    listModels(provider, controller.signal).then(models => {
      if (controller.signal.aborted) return
      setCatalog({ models })
      if (provider === 'openrouter') set(old => {
        const listed = models.find(m => m.id === old?.openrouter.trim())
        return listed ? { ...old, reasoning: listed.reasoning } : old
      })
    }).catch(() => {
      if (!controller.signal.aborted) setCatalog({ models: [], error: true })
    })
    return () => controller.abort()
  }, [provider, version, set, offline])

  function change(patch) {
    setFailure('')
    if (patch.provider) setCatalog(null)
    set(old => ({ ...old, ...patch }))
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    try {
      const saved = await savePreferences(value)
      save(saved)
      close()
    } catch (error) {
      setSaving(false)
      setFailure(error?.name === 'QuotaExceededError' ? 'No hay espacio para guardar los ajustes en este navegador.'
        : value.rememberKey ? 'No se pudieron guardar los ajustes con la clave. Desmarca «Recordar la clave» o revisa los permisos de almacenamiento.'
          : 'No se pudieron guardar los ajustes. Revisa los permisos de almacenamiento de este sitio.')
    }
  }

  return <Dialog title="Ajustes" close={() => { if (!saving) close() }}>
    <h2>Ajustes de lectura</h2>
    <form className="settings" onSubmit={submit}>
      <div className="settings-fields" inert={saving}>
        {preferences.warning && <p role="alert">{preferences.warning}</p>}
        <div className="provider-fields">
          <label>Mensaje final
            <select value={provider} onChange={e => change({ provider: e.target.value })}>
              <option value="basic">Sin IA · En el navegador</option>
              <option value="ollama">Ollama · IA local</option>
              <option value="openrouter">OpenRouter · Nube</option>
            </select>
          </label>
          {provider !== 'basic' && !(offline && provider === 'openrouter') && <ModelField {...{ provider, catalog }} model={value[provider]}
            change={name => change({ [provider]: name, reasoning: provider === 'openrouter'
              ? catalog?.models.find(m => m.id === name.trim())?.reasoning : value.reasoning })}
            refresh={() => { setCatalog(null); reload(n => n + 1) }}/>}
        </div>
        <div className={provider === 'openrouter' ? 'cloud-fields' : undefined}>
          <div>
            {provider === 'openrouter' && <RouterCredential
              {...{ value, change, verified, pending, missingKey, chatTest, offline }} remembered={preferences.rememberKey}/>}
            {offline ? <p role="status">Sin internet. Puedes elegir un modelo de Ollama instalado en tu equipo o continuar con la lectura sin IA.</p> :
              provider === 'basic' ? <p>Combina las claves de las cartas con temas de tu pregunta. El texto se procesa en este dispositivo.</p> :
              <Connection {...{ status, pending, missingKey }} run={chatTest.run} cancel={chatTest.cancel}/>}
          </div>
          <div>
            {provider !== 'basic' && <>
              <label className="toggle">
                <input type="checkbox" checked={value.autoTest} onChange={e => change({ autoTest: e.target.checked })}/>
                Probar conexión y memoria automáticamente
              </label>
              <p className="provider-note">{provider === 'openrouter'
                ? 'La prueba pide «OK» y puede consumir saldo. Al consultar, OpenRouter y el proveedor reciben la tirada y tus preguntas.'
                : 'La prueba pide «OK» a Ollama en localhost:11434. Al consultar, el modelo recibe la tirada y tus preguntas.'}</p>
              <MemoryField model={value.embeddingModel} change={embeddingModel => change({ embeddingModel })}
                status={memory} test={memoryTest}/>
            </>}
            {reversible > 0 && <>
              <label className="toggle">
                <input type="checkbox" checked={value.reverse} disabled={!setup} onChange={e => change({ reverse: e.target.checked })}/>
                Incluir cartas invertidas
              </label>
              {!setup && <p>Para cambiar las orientaciones, inicia otra tirada.</p>}
              {setup && value.reverse && reversible < decks[deck].length && <p>Pueden girar {reversible} de las {decks[deck].length} cartas de este mazo.</p>}
            </>}
            <p>El navegador puede procesar el dictado de voz en línea.</p>
            <OfflineCopy/>
          </div>
        </div>
      </div>
      {failure && <div className="settings-error" role="alert">{failure} Los ajustes guardados antes se conservan.
        <button type="button" className="subtle" onClick={() => {
          save({ ...sessionPreferences(value), warning: 'Estos cambios solo duran hasta recargar la página.' })
          close()
        }}>Usar solo esta vez</button>
      </div>}
      <button className="primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar ajustes'}</button>
    </form>
  </Dialog>
}
