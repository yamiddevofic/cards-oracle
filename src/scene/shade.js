import { ShaderChunk, Vector3 } from 'three'

// The shadows of a lamp that has a size. Where a card touches the cloth its
// shadow is sharp; the higher it is held, the softer and wider the edge.

// Low enough for every packet to throw a shadow as long as it is thick.
export const lampAt = new Vector3(-0.56, 0.66, 1.12)
// Radius of the lamp for each unit of distance to what it lights.
const size = 0.12

// Seen from the lamp the table is a slope. Knowing it, the samples taken around
// a point follow the cloth instead of mistaking it for something above it.
export function tableSlope(lamp = lampAt) {
  const z = lamp.clone().normalize()
  const x = new Vector3(0, 1, 0).cross(z).normalize()
  const y = z.clone().cross(x)
  return [x.z / z.z, y.z / z.z]
}

const glsl = n => n.toFixed(5)
const softer = `
// How much of the light of the room gets under whatever covers the lamp: almost
// none next to the cloth, more the higher it is.
float roomLight = 1.;
#ifdef USE_SHADOWMAP
  vec2 lampPoint(int i, float count, float turn) {
    float a = float(i) * 2.39996323 + turn;
    return vec2(cos(a), sin(a)) * sqrt((float(i) + .5) / count);
  }
  // "shadowRadius" is how many texels the edge widens per unit of depth.
  float getShadow(sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord) {
    vec3 at = shadowCoord.xyz / shadowCoord.w;
    if (at.x < 0. || at.x > 1. || at.y < 0. || at.y > 1. || at.z > 1.) return 1.;
    at.z += shadowBias;
    vec2 slope = vec2(${tableSlope().map(glsl).join(', ')}) * ${glsl(size)} / shadowRadius;
    float turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    // How far above this point is whatever covers the lamp?
    float gap = 0., found = 0.;
    for (int i = 0; i < 8; i++) {
      vec2 off = lampPoint(i, 8., turn) * shadowRadius * .07;
      float above = at.z + dot(off, slope) - textureLod(shadowMap, at.xy + off / shadowMapSize, 0.).r;
      if (above > 0.) { gap += above; found++; }
    }
    if (found < .5) return 1.;
    gap /= found;
    float wide = max(1.6, gap * shadowRadius);
    float light = 0.;
    for (int i = 0; i < 16; i++) {
      vec2 off = lampPoint(i, 16., turn) * wide;
      light += step(at.z + dot(off, slope), textureLod(shadowMap, at.xy + off / shadowMapSize, 0.).r);
    }
    light /= 16.;
    roomLight = 1. - (1. - light) * mix(.62, .36, min(1., gap / .07));
    return mix(1., light, shadowIntensity);
  }
#endif
`

let ready = false
export function softShadows() {
  if (ready) return
  ready = true
  // Three's own version stays under another name, and this one is called.
  ShaderChunk.shadowmap_pars_fragment = '#define getShadow plainShadow\n' + ShaderChunk.shadowmap_pars_fragment + '\n#undef getShadow\n' + softer
}

// What the lamp sees of the table. The map has the shape of the table, so that
// one texel is a square of cloth and the edges soften the same in all directions.
export function fitShadow(shadow, w, h, detail) {
  const { camera, mapSize } = shadow
  const wide = w * 1.24, tall = h * 1.32
  const texel = Math.sqrt(wide * tall) / detail
  mapSize.set(Math.round(wide / texel), Math.round(tall / texel))
  camera.left = -wide / 2
  camera.right = wide / 2
  camera.top = tall / 2
  camera.bottom = -tall / 2
  camera.near = 10
  camera.far = h * 3
  camera.updateProjectionMatrix()
  const depth = camera.far - camera.near
  shadow.radius = size * depth / texel
  shadow.bias = -0.6 / depth
}
