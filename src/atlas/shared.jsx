import { MessagesSquare } from 'lucide-react'
import { useFragmentAnswers } from '../sharing/asking'

export function Sources({ list }) {
  return <details className="atlas-sources"><summary>Fuentes</summary>
    <div className="sources">{list.map(([name, link]) => <a key={link} href={link} target="_blank" rel="noreferrer">{name} ↗</a>)}</div>
  </details>
}

// The same Jess as always, with the piece that is being read in her hands.
export function AskJess({ title, text }) {
  const ask = useFragmentAnswers()
  if (!ask) return null
  return <button type="button" className="chip" onClick={() => ask(text, title)}><MessagesSquare size={15}/>Preguntar a Jess</button>
}

export function Traits({ rows }) {
  return <dl className="traits">{rows.filter(([, text]) => text).map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
}
