import { seal, unseal } from '../privacy/deviceKey.js'
import { cleanProfile, emptyProfile, loadProfile } from './profile.js'
import { shelf } from '../privacy/shelf.js'
import { cleanRecipient, foldedName } from './people.js'

export const consultantsKey = 'oraculo.usuarios.v1'
const validId = value => typeof value === 'string' && /^[a-z0-9-]{1,64}$/.test(value)
// The first version had a single profile without a name on it.
const firstProfile = 'Mi perfil'

function cleanConsultant(value) {
  const name = cleanRecipient(value?.name)
  if (!validId(value?.id) || !name) return null
  return { id: value.id, name, profile: cleanProfile(value.profile), updated: Number.isSafeInteger(value.updated) && value.updated > 0 ? value.updated : Date.now() }
}

export function findConsultant(records, name) {
  const wanted = foldedName(name)
  return (records || []).find(record => foldedName(record.name) === wanted) || null
}

export function mergeConsultants(...groups) {
  const merged = new Map()
  for (const raw of groups.flat()) {
    const record = cleanConsultant(raw)
    if (!record) continue
    const previous = merged.get(record.id)
    if (!previous || record.updated > previous.updated) merged.set(record.id, record)
  }
  return [...merged.values()].sort((a, b) => b.updated - a.updated)
}

export function upsertConsultant(records, name, profile, id = findConsultant(records, name)?.id) {
  const cleanName = cleanRecipient(name)
  if (!cleanName) throw new Error('Escriba el nombre de quien consulta.')
  const previous = (records || []).find(item => item.id === id)
  const consultant = cleanConsultant({ id: id || crypto.randomUUID(), name: cleanName, profile,
    updated: Math.max(Date.now(), (previous?.updated || 0) + 1) })
  return { consultant, records: mergeConsultants([consultant], (records || []).filter(item => item.id !== consultant.id)) }
}

export async function loadConsultants(storage = shelf) {
  let raw
  try { raw = storage?.getItem(consultantsKey) } catch { return [] }
  if (raw) {
    try {
      const record = JSON.parse(raw)
      const entries = JSON.parse(await unseal(record.sealed))
      return mergeConsultants(Array.isArray(entries) ? entries : [])
    } catch { return [] }
  }

  // Older versions kept one optional profile under the reader's name.
  try {
    const legacy = await loadProfile()
    if (!legacy.remembered || emptyProfile(legacy.profile)) return []
    const { records } = upsertConsultant([], firstProfile, legacy.profile)
    await writeConsultants(storage, records)
    return records
  } catch { return [] }
}

export async function writeConsultants(storage, records) {
  const clean = mergeConsultants(records || [])
  storage.setItem(consultantsKey, JSON.stringify({ sealed: await seal(JSON.stringify(clean)) }))
  return clean
}
