import { useCallback, useEffect, useRef, useState } from 'react'
import { cloud, useCloud } from '../cloud/account'
import { shelf } from '../privacy/shelf'
import { findConsultant, loadConsultants, upsertConsultant, writeConsultants } from './consultants'
import { cleanRecipient, foldedName, rememberedRecipients } from './people'
import { cleanProfile, emptyProfile } from './profile'

// Who was already asked about their context and preferred not to answer. They
// are not asked again; it can always be filled in from the menu.
export const askedKey = 'oraculo.preguntados.v1'
export function wasAsked(id, storage = shelf) {
  try { return JSON.parse(storage.getItem(askedKey))?.includes(id) || false } catch { return false }
}
export function markAsked(id, storage = shelf) {
  try {
    const list = JSON.parse(storage.getItem(askedKey)) || []
    if (!list.includes(id)) storage.setItem(askedKey, JSON.stringify([...list, id].slice(-200)))
  } catch { /* They will be asked once more. */ }
}

// The people who consult: what is known about each one, and who is sitting at
// the table now. What somebody told only for today stays in `visits`.
export function usePeople(initial, history) {
  const account = useCloud()
  const [records, setRecords] = useState(initial)
  const latest = useRef(initial)
  const [seat, sit] = useState(() => {
    const known = findConsultant(initial, rememberedRecipients()[0]) || initial[0]
    return { id: known?.id || null, name: known?.name || '' }
  })
  const [visits, visit] = useState(() => new Map())
  const publish = value => { latest.current = value; setRecords(value) }

  // Readings from before each person had a profile are linked to it by name.
  const { list, associate } = history
  const helpers = useRef({ list, associate })
  useEffect(() => { helpers.current = { list, associate } })
  useEffect(() => {
    let here = true
    loadConsultants().then(async loaded => {
      let updated = loaded
      const links = []
      for (const reading of helpers.current.list().records) {
        if (!reading.person) continue
        let one = updated.find(item => item.id === reading.consultantId) || findConsultant(updated, reading.person)
        if (!one) ({ consultant: one, records: updated } = upsertConsultant(updated, reading.person, {}, reading.consultantId))
        if (reading.consultantId !== one.id) links.push([reading.id, one.id])
      }
      if (updated !== loaded) updated = await writeConsultants(shelf, updated)
      for (const [id, person] of links) helpers.current.associate(id, person)
      if (links.length || updated !== loaded) cloud?.later()
      if (here) publish(updated)
    }).catch(() => {})
    return () => { here = false }
  }, [account.version])

  const profileOf = useCallback(id => (id && (visits.get(id) || records.find(item => item.id === id)?.profile)) || {}, [visits, records])

  // The person for whom a reading is about to begin. Says whether there is
  // something to ask before.
  function receive(value) {
    const name = cleanRecipient(value)
    const known = findConsultant(latest.current, name)
    sit({ id: known?.id || null, name })
    const profile = known && (visits.get(known.id) || known.profile)
    return { known, ask: !known || (!wasAsked(known.id) && !visits.has(known.id) && (emptyProfile(profile) || !profile.nacimiento)) }
  }

  // `durable` keeps it encrypted; otherwise it lasts as long as the visit.
  async function save({ id, name }, value, durable = true) {
    const profile = cleanProfile(value)
    const known = latest.current.find(item => item.id === id) || findConsultant(latest.current, name)
    const { consultant, records: next } = upsertConsultant(latest.current, name, durable ? profile : {}, known?.id)
    publish(await writeConsultants(shelf, next))
    visit(old => {
      const updated = new Map(old)
      if (durable) updated.delete(consultant.id)
      else updated.set(consultant.id, profile)
      return updated
    })
    sit(old => old.id === consultant.id || foldedName(old.name) === foldedName(name) ? { id: consultant.id, name: consultant.name } : old)
    cloud?.later()
    return consultant
  }

  async function saveBirth(name, date) {
    const known = findConsultant(latest.current, name)
    return save({ id: known?.id, name }, { ...(known ? profileOf(known.id) : {}), nacimiento: date })
  }

  // Names to offer: the last one first. The account is of whoever reads the
  // cards, so its name is not one of them.
  const names = [...new Set([...rememberedRecipients(), ...records.map(item => item.name)])]
    .filter((name, i, all) => name && all.findIndex(other => foldedName(other) === foldedName(name)) === i)

  return { records, seat, sit, names, profile: profileOf(seat.id), profileOf, receive, save, saveBirth, isForToday: id => visits.has(id) }
}
