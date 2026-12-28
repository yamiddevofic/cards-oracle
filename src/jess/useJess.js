import { createContext, useContext, useEffect } from 'react'

export const assistant = 'Jess'
export const JessContext = createContext(null)
export const useJess = () => useContext(JessContext)

// Whatever is waiting for the AI keeps Jess thinking while it is mounted.
export function useThinking(active) {
  const think = useJess()?.think
  useEffect(() => active && think ? think() : undefined, [active, think])
}

// She does not fall asleep while somebody is in the middle of something.
export function useAwake(active) {
  const watch = useJess()?.watch
  useEffect(() => active && watch ? watch() : undefined, [active, watch])
}

export const moods = {
  asleep: 'duerme', awake: 'despierta', thinking: 'pensando', bright: 'tiene una respuesta',
}
