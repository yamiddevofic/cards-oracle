import { useEffect, useState, useSyncExternalStore } from 'react'
import { chatProbe, memoryProbe } from './checks.js'
import { activeConfig } from './preferences.js'
import { needsInternet } from './providers.js'

function subscribe(update) {
  window.addEventListener('online', update)
  window.addEventListener('offline', update)
  return () => {
    window.removeEventListener('online', update)
    window.removeEventListener('offline', update)
  }
}

export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine !== false)
}

export function useConnectionChecks(config, draft) {
  const [connection, showConnection] = useState(null)
  const [memory, showMemory] = useState(null)
  const [chatTest] = useState(() => chatProbe(showConnection))
  const [memoryTest] = useState(() => memoryProbe(showMemory))
  const target = draft ? activeConfig(draft) : config
  const offline = !config.online && needsInternet(target)

  useEffect(() => {
    const target = draft ? activeConfig(draft) : config
    chatTest.select(offline ? { ...target, autoTest: false } : target, config)
    memoryTest.select(target, config)
  }, [config, draft, chatTest, memoryTest, offline])

  useEffect(() => () => {
    chatTest.stop()
    memoryTest.stop()
  }, [chatTest, memoryTest])

  return { connection: offline ? { state: 'idle', detail: 'Sin internet' } : connection, offline, chatTest, memory, memoryTest, report: status => chatTest.report(config, status) }
}
