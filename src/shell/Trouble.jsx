import { CircleAlert, RotateCw } from 'lucide-react'

// A problem said the same way everywhere: what is happening, what can be done
// and the button that does it. `issue` comes from src/reading/trouble.js.
export default function Trouble({ issue, retry, settings, children }) {
  const { kind, title, text, door } = issue
  // Trying again changes nothing while the key or the model are the problem.
  const useless = ['nokey', 'key', 'missing', 'unfit', 'login', 'route', 'credit', 'denied'].includes(kind)
  return <div className="trouble" role="alert" data-no-quote="">
    <CircleAlert size={18}/>
    <div>
      <strong>{title}</strong>
      <p>{text}{children && <> {children}</>}</p>
      {(retry || settings) && <div className="trouble-actions">
        {retry && !useless && <button type="button" className="chip" onClick={retry}><RotateCw size={15}/>Reintentar</button>}
        {settings && <button type="button" className={useless ? 'chip' : 'text-button'} onClick={settings}>{door}</button>}
        {retry && useless && <button type="button" className="text-button" onClick={retry}>Reintentar</button>}
      </div>}
    </div>
  </div>
}
