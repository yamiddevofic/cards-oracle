import { forgetEverything, isLocked, isPrivate, lockKey, protect, unlock, visitorStorage } from './vault.js'

// Where the site keeps what belongs to the reader. It is the storage of the
// browser and, when there is a code, the encrypted one in front of it.
let vault = null, visitor = null
const browser = () => globalThis.localStorage
const place = () => vault || visitor || browser()

export const shelf = {
  get length() { return place().length },
  key: i => place().key(i),
  getItem: name => place().getItem(name),
  setItem: (name, value) => place().setItem(name, value),
  removeItem: name => place().removeItem(name),
}

export const fullEvent = 'oraculo:sin-espacio'
const full = () => globalThis.dispatchEvent?.(new Event(fullEvent))

export const needsCode = () => { try { return !vault && isLocked(browser()) } catch { return false } }
export const isVisitor = () => !!visitor
export const hasCode = () => !!vault
export async function enter(code) { vault = await unlock(browser(), code, { full }) }
export async function setCode(code) {
  if (vault) await vault.recode(code)
  else vault = await protect(browser(), code, { full })
}
export async function dropCode() {
  await vault?.unprotect()
  vault = null
}
export function visit() { visitor = visitorStorage(browser()) }
export const forget = () => forgetEverything(browser())
export const settled = () => vault?.settled()

// Another tab writes encrypted values. This one opens them before telling the
// rest of the page, which listens to the same event as always.
export function watchTabs() {
  window.addEventListener('storage', event => {
    if (event.storageArea && event.storageArea !== browser()) return
    // The code appeared or went away: what this tab has open is out of date.
    if (event.key === lockKey) {
      const was = event.oldValue !== null, is = event.newValue !== null
      if (was !== is) location.reload()
      return event.stopImmediatePropagation()
    }
    if (visitor) return event.stopImmediatePropagation()
    if (!vault || !isPrivate(event.key) || !event.isTrusted) return
    event.stopImmediatePropagation()
    vault.take(event.key).catch(() => {}).then(() => window.dispatchEvent(new StorageEvent('storage', { key: event.key })))
  })
}
