import { useEffect, useRef, useState } from 'react'
import { activeConfig, loadPreferences } from '../reading/preferences'
import { loadProfile } from '../reading/profile'
import { needsInternet } from '../reading/providers'
import { useOnline } from '../reading/useConnectionChecks'
import { JessCorner, JessProvider } from './Jess'
import JessPanel from './JessPanel'
import { useJess } from './useJess'
import { answerFragments } from '../sharing/asking'

// Settings are read only when somebody opens the panel.
function Panel() {
  const { shown, open } = useJess()
  const online = useOnline()
  const [saved, set] = useState(null)
  const start = useRef(open)
  useEffect(() => { start.current = open })
  useEffect(() => answerFragments((text, title) => start.current({ text, title: title || document.querySelector('h1')?.textContent })), [])
  useEffect(() => {
    if (!shown || saved) return
    let active = true
    Promise.all([loadPreferences(), loadProfile()]).then(([preferences, { profile }]) => {
      if (active) set({ config: activeConfig(preferences), profile })
    }).catch(() => { if (active) set({}) })
    return () => { active = false }
  }, [shown, saved])
  if (!shown || !saved) return null
  const config = saved.config && { ...saved.config, online, offline: !online && needsInternet(saved.config) }
  return <JessPanel place="guide" config={config} profile={saved.profile}/>
}

export default function GuideCompanion() {
  return <JessProvider><JessCorner/><Panel/></JessProvider>
}
