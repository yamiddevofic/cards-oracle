import { useEffect, useRef } from 'react'
import { rustle } from './sound'
import { ratio } from './layout'
import { poses, passTime, releaseStart, releaseSpan } from './shuffleMotion'
import { backStyle } from './backs'

export default function ShuffleTable({ passes, back, sound, done, onPass, manual, paused }) {
  const canvas = useRef()
  const holder = useRef()
  const soundOn = useRef(sound)
  useEffect(() => { soundOn.current = sound }, [sound])
  useEffect(() => {
    if (paused) return
    const table = holder.current
    const surface = canvas.current
    let engine, frame, start, last = -1, disposed = false
    const pieces = table.querySelectorAll('i')
    const fallback = () => {
      surface.classList.remove('ready')
      engine?.dispose()
      engine = null
    }
    import('./renderer').then(({ createTable }) => {
      if (!disposed) engine = createTable(surface, fallback, 48)
    }).catch(fallback)

    function draw(now) {
      const w = table.clientWidth, h = table.clientHeight
      start ??= now
      const elapsed = Math.min(now - start, passTime * passes.length)
      const index = Math.min(passes.length - 1, Math.floor(elapsed / passTime))
      if (index !== last) {
        last = index
        onPass(index + 1)
        if (soundOn.current) {
          const first = (index + releaseStart) * passTime - elapsed
          const gap = passTime * (releaseSpan + 0.06) / 8
          const skip = Math.max(0, Math.ceil(-first / gap))
          if (skip < 9) rustle(9 - skip, (first + skip * gap) / 1000, gap / 1000)
        }
      }
      const items = poses(passes[index], elapsed / passTime - index, w, h, back)
      if (!surface.classList.contains('ready')) {
        pieces.forEach((piece, i) => {
          const item = items[i]
          piece.hidden = !item
          if (!item) return
          const { x, y, size, a, tilt, z } = item
          piece.style.cssText = `width:${size}px;height:${size * ratio}px;z-index:${z};transform:translate(${x}px,${y}px) translate(-50%,-50%) perspective(700px) rotateZ(${a}rad) rotateY(${tilt}rad)`
        })
      }
      engine?.draw(items, w, h)
      if (elapsed < passTime * passes.length) frame = requestAnimationFrame(draw)
      else done()
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const skip = () => { if (motion.matches) done() }
    motion.addEventListener('change', skip)
    if (motion.matches) done()
    else frame = requestAnimationFrame(draw)
    return () => {
      disposed = true
      motion.removeEventListener('change', skip)
      cancelAnimationFrame(frame)
      engine?.dispose()
    }
  }, [passes, back, done, onPass, paused])
  return <div ref={holder} className={'mix-space' + (paused ? ' paused' : '')} aria-label={manual ? 'Mezcla manual' : 'Mezcla automática'}
    style={{ '--back': backStyle(back) }}>
    <canvas ref={canvas}/>
    {passes[0].map(({ card }) => <i key={card.number} hidden/>)}
  </div>
}
