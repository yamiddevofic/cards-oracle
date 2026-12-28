// A message is written in parts, each with a line that names it and its cards.
// Shown as headings, so that it can be read at a glance and by a screen reader.
export default function Prose({ text, live }) {
  return <div className="answer" data-quote={live ? undefined : ''}>
    {text.trim().split(/\n{2,}/).map((part, i) => {
      const [first, ...rest] = part.split('\n')
      const titled = rest.length > 0 && first.length < 160 && !/[.!?…:]$/.test(first.trim())
      if (!titled) return <p key={i}>{part}</p>
      const [title, ...cards] = first.split(' · ')
      return <section key={i}>
        <h3>{title}</h3>
        {cards.length > 0 && <p className="meta">{cards.join(' · ')}</p>}
        <p>{rest.join('\n')}</p>
      </section>
    })}
  </div>
}
