import { useState } from 'react'

// Back always returns to where the reader came from: to what they were reading
// here or, from the first thing, to the card, the letter or the profile that
// opened it. `turn` goes to the next one of the same kind, like a page.
export function useTrail(start, leave) {
  const [trail, walk] = useState([start])
  const back = trail.length > 1 ? () => walk(old => old.slice(0, -1)) : start ? leave : null
  return {
    current: trail.at(-1), back,
    open: id => walk(old => [...old, id]),
    turn: id => walk(old => [...old.slice(0, -1), id]),
  }
}
