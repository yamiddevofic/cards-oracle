import { useSyncExternalStore } from 'react'

// Who answers about a fragment of the text: the table while it is open, or
// Jess in the pages of the guide. Without anybody it can only be shared.
let answers = null
const listeners = new Set()

function set(next) {
  answers = next
  for (const listener of listeners) listener()
}

export function answerFragments(ask) {
  set(ask)
  return () => { if (answers === ask) set(null) }
}

const subscribe = listener => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useFragmentAnswers = () => useSyncExternalStore(subscribe, () => answers)
