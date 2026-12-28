import { isVisitor, shelf } from '../privacy/shelf.js'
import { useSyncExternalStore } from 'react'
import { createCloud } from './cloud.js'
import { cloudProject } from './project.js'

// Only a site with a Supabase project of its own offers an account. A visitor
// uses nobody's.
function open() {
  const project = isVisitor() ? null : cloudProject(import.meta.env)
  try { return project ? createCloud(project, { storage: shelf }) : null } catch { return null }
}
export const cloud = open()
export const home = () => location.origin + '/'

// The link of the e-mail ends here, once. Its code is taken off the address.
export const arrival = cloud ? cloud.arrive(location.href).then(result => {
  if (result) window.history.replaceState(window.history.state, '', location.pathname)
  else cloud.later(1200)
  return result
}) : Promise.resolve(false)

if (cloud) {
  window.addEventListener('online', () => cloud.later(800))
  // The link opens in another tab. This one finds out that somebody came in.
  window.addEventListener('storage', event => { if (!event.key || event.key === cloud.sessionKey) cloud.look() })
}

const none = { user: null }
const quiet = () => () => {}
export const useCloud = () => useSyncExternalStore(cloud?.subscribe || quiet, cloud?.get || (() => none))
