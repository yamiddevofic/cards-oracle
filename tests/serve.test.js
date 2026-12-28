import assert from 'node:assert/strict'
import test from 'node:test'
import { locate } from '../scripts/serve.mjs'

test('El servidor no entrega nada fuera de la carpeta publicada', () => {
  assert.equal(locate('/', '/sitio'), '/sitio')
  assert.equal(locate('/cartas/', '/sitio'), '/sitio/cartas')
  for (const address of ['/../secreto', '/%2e%2e/secreto', '/cartas/../../secreto', '/..%2fsecreto', '/%00', '/%', '/.env.local', '/cartas/.git/config']) {
    assert.equal(locate(address, '/sitio'), null, address)
  }
})
