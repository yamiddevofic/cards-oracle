import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createStage } from './stage'
import { StageContext, useSceneStatus } from './useStage'
import { liftLoader } from '../shell/loader'

export function Scene({ children, stage: view, calm, focused, onFlat, className, ...rest }) {
  const [stage] = useState(createStage)
  const root = useRef(null)
  const canvas = useRef(null)
  const status = useSceneStatus(stage)
  const failed = useRef(onFlat)
  useEffect(() => { failed.current = onFlat })
  useEffect(() => { if (status !== 'loading') liftLoader() }, [status])
  useLayoutEffect(() => stage.attach(root.current), [stage])
  useLayoutEffect(() => stage.look(view), [stage, view])
  useEffect(() => stage.rest(!!calm), [stage, calm])
  useEffect(() => stage.hold(!!focused), [stage, focused])
  useEffect(() => {
    let active = true, engine
    const surface = canvas.current
    function flat() {
      if (!active) return
      engine?.dispose()
      engine = null
      stage.connect(null)
      stage.report('off')
      failed.current?.()
    }
    // Do not leave an empty table while a slow connection brings the scene.
    const patience = setTimeout(() => { if (stage.status === 'loading') stage.report('off') }, 6000)
    import('./engine').then(({ createEngine }) => {
      if (!active) return
      engine = createEngine(surface, {
        onLost: flat,
        onReady(first) {
          if (first) stage.report('on')
          stage.wake()
        },
      })
      if (!engine) return flat()
      return engine.prepare().then(ready => { if (ready && active) stage.connect(engine) })
    }).catch(flat)
    return () => {
      active = false
      clearTimeout(patience)
      stage.connect(null)
      engine?.dispose()
    }
  }, [stage])
  return <StageContext.Provider value={stage}>
    <div ref={root} className={className + ' scene-' + status} {...rest}>
      <canvas ref={canvas} className="scene" aria-hidden="true"/>
      {children}
    </div>
  </StageContext.Provider>
}
