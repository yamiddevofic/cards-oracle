import assert from 'node:assert/strict'
import test from 'node:test'
import { suggested } from '../src/jess/knowledge.js'
import { isPrivate } from '../src/privacy/vault.js'
import { allows, effectiveRole, onRole, pickedRole, pickRole, roleKey } from '../src/shell/role.js'

function memory(value) {
  const values = new Map(value === undefined ? [] : [[roleKey, value]])
  return { getItem: name => values.get(name) ?? null, setItem: (name, given) => values.set(name, given) }
}

test('Recuerda si es tarotista o curioso y descarta lo que no reconoce', () => {
  assert.equal(pickedRole(memory()), '')
  assert.equal(pickedRole(memory('admin')), '')
  assert.equal(pickedRole(memory('constructor')), '')
  const storage = memory()
  let told = 0
  const stop = onRole(() => told++)
  pickRole('otro', storage)
  assert.equal(told, 0)
  pickRole('tarotista', storage)
  assert.equal(pickedRole(storage), 'tarotista')
  pickRole('curioso', storage)
  stop()
  assert.equal(pickedRole(storage), 'curioso')
  assert.equal(told, 2)
  // With a code, it is encrypted like everything else.
  assert.ok(isPrivate(roleKey))
})

test('Con la cuenta abierta es tarotista, y una visita no hereda nada', () => {
  assert.equal(effectiveRole({ picked: '', user: { id: 1 } }), 'tarotista')
  assert.equal(effectiveRole({ picked: 'curioso', user: { id: 1 } }), 'tarotista')
  assert.equal(effectiveRole({ picked: 'curioso', user: null }), 'curioso')
  assert.equal(effectiveRole({ picked: '', user: null }), '')
  assert.equal(effectiveRole({ picked: 'tarotista', user: null, visitor: true }), 'curioso')
})

test('Personas y registrar son del tarotista; el historial es de ambos', () => {
  for (const name of ['people', 'register']) assert.deepEqual([allows('tarotista', name), allows('curioso', name), allows('', name)], [true, false, false])
  assert.deepEqual([allows('tarotista', 'me'), allows('curioso', 'me')], [false, true])
  for (const name of ['history', 'saved', 'account', 'settings', 'library']) assert.ok(allows('tarotista', name) && allows('curioso', name))
  assert.ok(suggested('history', 'tarotista').some(({ id }) => id === 'registrar'))
  assert.ok(suggested('history', 'curioso').every(({ id }) => id !== 'registrar'))
})
