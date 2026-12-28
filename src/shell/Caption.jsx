const steps = ['Mazo', 'Consulta', 'Mezcla', 'Corte', 'Elección', 'Lectura']

// The table itself has no text on it. What is happening and what to do next
// is still announced to those who cannot see the cards.
export default function Caption({ step, title, children, live, as = 'h1' }) {
  const Title = as
  return <div className="caption-bar">
    <div className="screen-reader" aria-live={live ? 'polite' : undefined}>
      <Title>{title}</Title>
      <p>{'Paso ' + (step + 1) + ' de ' + steps.length + ': ' + steps[step] + '.'} {children}</p>
    </div>
  </div>
}

// How many cards are missing, without counting aloud on the table.
export function Picks({ total, done }) {
  return <span className="picks" role="img" aria-label={done + ' de ' + total + ' cartas elegidas'}>
    {total > 14 ? done + ' / ' + total : Array.from({ length: total }, (_, i) => <i key={i} data-done={i < done || undefined}/>)}
  </span>
}
