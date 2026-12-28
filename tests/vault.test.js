import { test } from 'node:test'
import assert from 'node:assert/strict'
import { forgetEverything, isLocked, isPrivate, lockKey, protect, unlock, visitorStorage, WrongCode } from '../src/privacy/vault.js'

function memory(entries = {}) {
  const values = new Map(Object.entries(entries))
  return {
    values, get length() { return values.size }, key: i => [...values.keys()][i] ?? null, getItem: name => values.get(name) ?? null,
    setItem: (name, value) => values.set(name, value), removeItem: name => values.delete(name),
  }
}
const device = { seal: async text => ({ text }), unseal: async ({ text }) => text }
const private1 = { 'oraculo.lectura.v1.a': '{"question":"¿Vuelvo con Marta?"}', 'oraculo.nombres.v1': '["Ana"]' }

test('Con un código, nada de lo privado queda legible en el navegador y vuelve al escribirlo', async () => {
  const storage = memory({ ...private1, 'oraculo.sonido': 'false', ajeno: 'x' })
  const vault = await protect(storage, 'luna llena', { device, times: 1000 })
  assert.ok(isLocked(storage))
  const raw = JSON.stringify([...storage.values])
  assert.doesNotMatch(raw, /Marta|Ana|luna/)
  assert.equal(storage.getItem('oraculo.sonido'), 'false')
  assert.equal(vault.getItem('oraculo.nombres.v1'), '["Ana"]')
  vault.setItem('oraculo.lectura.v1.b', 'secreta')
  vault.setItem('oraculo.lectura.v1.b', 'más secreta')
  vault.removeItem('oraculo.lectura.v1.a')
  await vault.settled()
  assert.equal(storage.getItem('oraculo.lectura.v1.a'), null)
  assert.doesNotMatch(storage.getItem('oraculo.lectura.v1.b'), /secreta/)
  const again = await unlock(storage, 'luna llena', { device })
  assert.equal(again.getItem('oraculo.lectura.v1.b'), 'más secreta')
  assert.deepEqual(Array.from({ length: again.length }, (_, i) => again.key(i)).filter(isPrivate).sort(), ['oraculo.lectura.v1.b', 'oraculo.nombres.v1'])
  // Lo que otra pestaña dejó sin cifrar se acepta y se cierra.
  storage.setItem('oraculo.lectura.v1.c', 'a medias')
  const third = await unlock(storage, 'luna llena', { device })
  await third.settled()
  assert.equal(third.getItem('oraculo.lectura.v1.c'), 'a medias')
  assert.doesNotMatch(storage.getItem('oraculo.lectura.v1.c'), /medias/)
  await third.unprotect()
  assert.equal(isLocked(storage), false)
  assert.equal(storage.getItem('oraculo.lectura.v1.b'), 'más secreta')
})

test('Un código equivocado no abre, y tras varios intentos hay que esperar', async () => {
  const storage = memory(private1)
  await protect(storage, '123456', { device, times: 1000 })
  let time = 1000
  const attempt = code => unlock(storage, code, { device, now: () => time })
  for (let i = 0; i < 4; i++) await assert.rejects(attempt('654321'), error => error instanceof WrongCode && !error.wait)
  await assert.rejects(attempt('654321'), error => error.wait === 30000)
  await assert.rejects(attempt('123456'), /Espere/)
  time += 30001
  assert.equal((await attempt('123456')).getItem('oraculo.nombres.v1'), '["Ana"]')
  assert.equal(JSON.parse(storage.getItem(lockKey)).failed, 0)
})

test('Una entrada no puede ponerse en el lugar de otra, y el código se puede cambiar', async () => {
  const storage = memory(private1)
  const vault = await protect(storage, 'primero', { device, times: 1000 })
  await vault.recode('segundo')
  await assert.rejects(unlock(storage, 'primero', { device }), WrongCode)
  storage.setItem('oraculo.lectura.v1.x', storage.getItem('oraculo.lectura.v1.a'))
  const open = await unlock(storage, 'segundo', { device })
  assert.equal(open.getItem('oraculo.lectura.v1.x'), null)
  assert.equal(open.getItem('oraculo.lectura.v1.a'), private1['oraculo.lectura.v1.a'])
})

test('Quien entra de visita no ve ni deja nada, y olvidar el código borra solo lo privado', async () => {
  const storage = memory({ ...private1, 'oraculo.sonido': 'false', ajeno: 'x' })
  const visitor = visitorStorage(storage)
  assert.equal(visitor.getItem('oraculo.nombres.v1'), null)
  assert.equal(visitor.getItem('oraculo.sonido'), 'false')
  visitor.setItem('oraculo.lectura.v1.z', 'de paso')
  assert.equal(visitor.getItem('oraculo.lectura.v1.z'), 'de paso')
  assert.equal(storage.getItem('oraculo.lectura.v1.z'), null)
  forgetEverything(storage)
  assert.deepEqual([...storage.values.keys()].sort(), ['ajeno', 'oraculo.sonido'])
})
