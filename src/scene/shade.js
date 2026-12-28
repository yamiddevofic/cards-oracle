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
  // Compare against the receiver at the *centre* of the sampled depth texel.
  // The shadow texture uses nearest filtering, so the requested position and
  // the position stored in it are generally different.
  float depthDifference(sampler2D shadowMap, vec2 mapSize, vec3 at, vec2 offset, vec2 slope) {
    ivec2 texel = clamp(ivec2(floor(at.xy * mapSize + offset)), ivec2(0), ivec2(mapSize) - 1);
    vec2 delta = vec2(texel) + .5 - at.xy * mapSize;
    return at.z + dot(delta, slope) - texelFetch(shadowMap, texel, 0).r;
  }
  // "shadowRadius" is how many texels the edge widens per unit of depth.
  float getShadow(sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord) {
    vec3 at = shadowCoord.xyz / shadowCoord.w;
    // A moving card can be tilted or bent. Follow its own depth plane, rather
    // than the plane of the table, when comparing neighbouring texels.
    vec3 dx = dFdx(at), dy = dFdy(at);
    float det = dx.x * dy.y - dx.y * dy.x;
    vec2 slope = vec2(${tableSlope().map(glsl).join(', ')}) * ${glsl(size)} / shadowRadius;
    if (abs(det) > 1.e-12) {
      vec2 gradient = vec2(dx.z * dy.y - dy.z * dx.y, dx.x * dy.z - dy.x * dx.z) / det;
      // At a silhouette the projection can become almost singular.
      float limit = 8. * ${glsl(size)} / shadowRadius;
      slope = clamp(gradient / shadowMapSize, vec2(-limit), vec2(limit));
    }
    if (at.x < 0. || at.x > 1. || at.y < 0. || at.y > 1. || at.z > 1.) return 1.;
    at.z += shadowBias - .35 * ${glsl(size)} / shadowRadius;
    // A fixed kernel stays stable as the cards and camera move.
    float turn = .37;
    // How far above this point is whatever covers the lamp?
    float gap = 0., found = 0.;
    for (int i = 0; i < 8; i++) {
      vec2 off = lampPoint(i, 8., turn) * shadowRadius * .07;
      float above = depthDifference(shadowMap, shadowMapSize, at, off, slope);
      if (above > 0.) { gap += above; found++; }
    }
    if (found < .5) return 1.;
    gap /= found;
    float wide = max(1.6, gap * shadowRadius);
    float light = 0.;
    for (int i = 0; i < 16; i++) {
      vec2 off = lampPoint(i, 16., turn) * wide;
      light += 1. - step(0., depthDifference(shadowMap, shadowMapSize, at, off, slope));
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
