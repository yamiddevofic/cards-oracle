import { shelf } from '../privacy/shelf.js'

// The table is made for tarot readers, who keep their clients and what they
// read to each one. Whoever is only curious has a table for themselves.
export const roleKey = 'oraculo.rol.v1'
export const roles = {
  tarotista: { name: 'Soy tarotista', about: 'Leo las cartas a otras personas y guardo sus consultas.' },
  curioso: { name: 'Soy curioso o curiosa', about: 'Quiero consultar las cartas para mí.' },
}

// What belongs to only one of them. Everything else is for both.
const only = { people: 'tarotista', register: 'tarotista', me: 'curioso' }
export const allows = (role, name) => !only[name] || only[name] === (role || 'curioso')

// An account is the reader's: whoever is in one needs no question. A visitor
// of somebody else's browser is not asked either.
export const effectiveRole = ({ picked, user, visitor }) => visitor ? 'curioso' : user ? 'tarotista' : picked

let unsaved = ''
const listeners = new Set()
export function pickedRole(storage = shelf) {
  try {
    const value = storage.getItem(roleKey)
    if (Object.hasOwn(roles, value)) return value
  } catch { /* Without storage it lasts as long as the page. */ }
  return unsaved
}
export function pickRole(value, storage = shelf) {
  if (!Object.hasOwn(roles, value)) return
  unsaved = value
  try { storage.setItem(roleKey, value) } catch { /* It will be asked again next time. */ }
  listeners.forEach(listener => listener())
}
export function onRole(listener) {
  const other = event => { if (!event.key || event.key === roleKey) listener() }
  listeners.add(listener)
  globalThis.addEventListener?.('storage', other)
  return () => {
    listeners.delete(listener)
    globalThis.removeEventListener?.('storage', other)
  }
}
