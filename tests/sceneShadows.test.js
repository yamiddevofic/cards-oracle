import test from 'node:test'
import assert from 'node:assert/strict'
import { DirectionalLight, ShaderChunk } from 'three'
import { fitShadow, softShadows, tableSlope } from '../src/scene/shade.js'

test('El mapa de sombras mantiene texeles casi cuadrados al cambiar la mesa', () => {
  for (const [width, height] of [[1000, 420], [390, 499], [1920, 1080]]) {
    const { shadow } = new DirectionalLight()
    fitShadow(shadow, width, height, 2048)
    const { camera, mapSize } = shadow
    const x = (camera.right - camera.left) / mapSize.x
    const y = (camera.top - camera.bottom) / mapSize.y
    assert.ok(Math.abs(x - y) / x < 0.002)
    assert.ok(camera.far > camera.near)
    assert.ok(shadow.radius > 0 && shadow.bias < 0)
  }
  assert.ok(tableSlope().every(Number.isFinite))
})

test('La sombra usa el plano del receptor y el centro del texel de forma estable', () => {
  softShadows()
  const shader = ShaderChunk.shadowmap_pars_fragment
  softShadows()
  assert.equal(ShaderChunk.shadowmap_pars_fragment, shader)
  assert.match(shader, /dFdx\(at\)/)
  assert.match(shader, /dFdy\(at\)/)
  assert.match(shader, /texelFetch\(shadowMap, texel, 0\)/)
  assert.match(shader, /float turn = \.37;/)
})
