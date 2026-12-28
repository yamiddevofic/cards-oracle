import { createContext, useContext, useLayoutEffect, useSyncExternalStore } from 'react'

export const StageContext = createContext(null)
export const useStage = () => useContext(StageContext)
export const useSceneStatus = stage => useSyncExternalStore(stage.subscribe, () => stage.status)

// Describe a group of cards to the shared table. `step` runs on its clock and
// returns whether anything is still moving. The DOM node follows the camera.
export function useLayer(name, node, step, deps) {
  const stage = useStage()
  useLayoutEffect(() => {
    const layer = stage.layer(name, node.current, step)
    return () => layer.remove()
    // The caller lists what its step depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, name, ...deps])
}
