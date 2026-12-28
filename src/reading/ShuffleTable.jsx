import { useEffect, useRef } from 'react'
import { sound as make } from './sound'
import { lasts, passTime, poses, releaseAfter, releaseSpan } from './shuffleMotion'
import { useLayer, useSceneStatus, useStage } from '../scene/useStage'
import { useReducedMotion } from '../scene/measure'
import Flat from '../scene/Flat'

export default function ShuffleTable({ passes, back, sound, done, onPass, manual }) {
  const holder = useRef(null)
  const flat = useRef(null)
  const run = useRef({ start: null, pass: -1, finished: false })
  const soundOn = useRef(sound)
  const scene = useStage()
  const status = useSceneStatus(scene)
  const reduced = useReducedMotion()
  useEffect(() => { soundOn.current = sound }, [sound])
  useEffect(() => { if (reduced) done() }, [reduced, done])

  useLayer('cards', holder, now => {
    const state = run.current
    const { clientWidth: w, clientHeight: h } = holder.current
    // The clock starts with the first frame that can actually be seen.
    if (status === 'loading' || !w) return { items: [], moving: true }
    state.start ??= now
    let elapsed = now - state.start, index = 0
    while (index < passes.length - 1 && elapsed >= lasts(passes[index])) elapsed -= lasts(passes[index++])
    elapsed = Math.min(elapsed, lasts(passes[index]))
    if (index !== state.pass) {
      state.pass = index
      onPass(index + 1)
      if (soundOn.current) {
        // The clicks are the cards that are seen falling.
        const first = (releaseAfter(passes[index]) - elapsed) / 1000
        make('riffle', { count: Math.min(44, passes[index].length), start: first, lasts: passTime * (releaseSpan + 0.06) / 1000 })
      }
    }
    const items = poses(passes[index], elapsed, w, h, back)
    if (status === 'off') flat.current?.(items)
    const moving = index < passes.length - 1 || elapsed < lasts(passes[index])
    if (!moving && !state.finished) {
      state.finished = true
      done()
    }
    return { items, moving }
  }, [passes, back, done, onPass, status])

  return <div ref={holder} className="board mixing-board" role="img" aria-label={manual ? 'Mezcla manual' : 'Mezcla automática'}>
    {status === 'off' && <Flat count={passes[0].length} drawing={flat}/>}
  </div>
}
