import { shelf } from '../privacy/shelf.js'

export const recipientLimit = 80
export const recipientsKey = 'oraculo.nombres.v1'

export function cleanRecipient(value) {
  return typeof value === 'string' ? value.replace(/\p{Cc}/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, recipientLimit) : ''
}

export const foldedName = value => cleanRecipient(value).normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es')
const local = () => shelf

export function rememberedRecipients(storage = local()) {
  let stored = []
  try { stored = JSON.parse(storage?.getItem(recipientsKey) || '[]') } catch { /* Start without names. */ }
  const readings = []
  if (storage) try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (!key?.startsWith('oraculo.lectura.v1.')) continue
      const person = JSON.parse(storage.getItem(key))?.person
      if (typeof person === 'string') readings.push(person)
    }
  } catch { /* A damaged history entry does not hide saved names. */ }
  const names = [...(Array.isArray(stored) ? stored : []), ...readings].map(cleanRecipient).filter(Boolean)
  return names.filter((name, i) => names.findIndex(other => foldedName(other) === foldedName(name)) === i).slice(0, 40)
}

export function rememberRecipient(value, storage = local()) {
  const name = cleanRecipient(value)
  const names = rememberedRecipients(storage)
  const recipients = name
    ? [name, ...names.filter(other => foldedName(other) !== foldedName(name))].slice(0, 40)
    : names
  try { storage?.setItem(recipientsKey, JSON.stringify(recipients)) } catch { /* The reading still works without saved suggestions. */ }
  return { name, recipients }
}
