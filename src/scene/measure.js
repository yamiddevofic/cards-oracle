import { useEffect, useLayoutEffect, useState } from 'react'

const preference = '(prefers-reduced-motion: reduce)'
export const reducedMotion = () => matchMedia(preference).matches

export function useReducedMotion() {
  const [reduced, set] = useState(reducedMotion)
  useEffect(() => {
    const media = matchMedia(preference)
    const update = () => set(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

// Layout size, unaffected by the perspective applied to the board.
export function useSize(ref) {
  const [size, resize] = useState([0, 0])
  useLayoutEffect(() => {
    const node = ref.current
    const measure = () => resize(old =>
      old[0] === node.clientWidth && old[1] === node.clientHeight ? old : [node.clientWidth, node.clientHeight])
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return size
}
