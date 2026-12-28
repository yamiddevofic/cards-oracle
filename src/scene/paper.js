import {
  BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, MeshDepthMaterial, MeshStandardMaterial, SRGBColorSpace,
} from 'three'
import { ratio } from '../reading/layout'
import { backRegion } from '../reading/backs'

// Bake a very faint tooth into the shared texture once. The scans keep their
// own colours: exposure belongs to the light, never to the artwork.
let grain
function tooth(ctx, width, height) {
  if (!grain) {
    grain = document.createElement('canvas')
    grain.width = grain.height = 96
    const paper = grain.getContext('2d')
    const pixels = paper.createImageData(96, 96)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const value = 128 + 127 * Math.sin(i * 17 + Math.sin(i * 7.18) * 49)
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value
      pixels.data[i + 3] = 10
    }
    paper.putImageData(pixels, 0, 0)
  }
  ctx.globalCompositeOperation = 'soft-light'
  ctx.fillStyle = ctx.createPattern(grain, 'repeat')
  ctx.fillRect(0, 0, width, height)
  ctx.globalCompositeOperation = 'source-over'
}

export function print(image, url, resolution, anisotropy) {
  const canvas = document.createElement('canvas')
  const width = canvas.width = resolution
  const height = canvas.height = Math.round(resolution * ratio)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  const region = backRegion(url)
  if (region) ctx.drawImage(image, ...region.slice(0, 4), 0, 0, width, height)
  else ctx.drawImage(image, 0, 0, width, height)
  tooth(ctx, width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = anisotropy
  return texture
}

const radius = 0.052
const half = ratio / 2

// One face and the cut edge of a card, in units of its width. Vertical strips
// let it bend across the grain; z runs from -0.5 to 0.5 of its thickness.
export function sheet() {
  const columns = []
  for (let i = 0; i <= 5; i++) {
    const a = i / 5 * Math.PI / 2
    columns.push([-0.5 + radius * (1 - Math.cos(a)), half - radius + radius * Math.sin(a)])
  }
  for (let i = 1; i < 14; i++) columns.push([(-0.5 + radius) + (1 - 2 * radius) * i / 14, half])
  for (const [x, y] of columns.slice(0, 6).reverse()) columns.push([-x, y])

  const position = [], normal = [], uv = [], side = [], index = []
  const vertex = (x, y, z, nx, ny, nz, edge) => {
    position.push(x, y, z)
    normal.push(nx, ny, nz)
    uv.push(x + 0.5, y / ratio + 0.5)
    side.push(edge)
    return position.length / 3 - 1
  }
  columns.forEach(([x, y], i) => {
    vertex(x, y, 0.5, 0, 0, 1, 0)
    vertex(x, -y, 0.5, 0, 0, 1, 0)
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1)
  })
  const outline = [...columns.map(([x, y]) => [x, -y]), ...columns.map(([x, y]) => [x, y]).reverse()]
  outline.forEach(([x, y], i) => {
    const [px, py] = outline[(i + outline.length - 1) % outline.length]
    const [qx, qy] = outline[(i + 1) % outline.length]
    const length = Math.hypot(qx - px, qy - py) || 1
    const nx = (qy - py) / length, ny = (px - qx) / length
    const top = vertex(x, y, 0.5, nx, ny, 0, 1)
    vertex(x, y, -0.5, nx, ny, 0, 1)
    const next = i + 1 < outline.length ? top + 2 : top - 2 * i
    index.push(top, top + 1, next, next, top + 1, next + 1)
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setAttribute('side', new Float32BufferAttribute(side, 1))
  geometry.setIndex(index)
  return geometry
}

// `bend` arches the card with both long edges down. `curl` is a cantilever:
// one long edge held flat while a thumb raises the other. Lengths are card
// widths; `uFlat` converts them to the squashed z axis of the mesh.
const deform = `
  uniform float uBend, uFlat;
  uniform vec2 uCurl;
  uniform vec3 uSkew;
  float cardHeight(float x) {
    float s = uCurl.y > 0. ? .5 - x : x + .5;
    return (uBend * (1. - 4. * x * x) + max(0., -uBend) + uCurl.x * s * s * (1.5 - .5 * s)) * uFlat;
  }
  float cardSlope(float x) {
    float s = uCurl.y > 0. ? .5 - x : x + .5;
    return (-8. * uBend * x - sign(uCurl.y) * uCurl.x * s * (3. - 1.5 * s)) * uFlat;
  }
`
const shape = shader => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\n' + deform)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += cardHeight(position.x);\ntransformed.xy += uSkew.xy * (position.z * uSkew.z + .5);')
}

export function paperUniforms() {
  return {
    uBend: { value: 0 }, uFlat: { value: 1 }, uCurl: { value: [0, 1] }, uSkew: { value: [0, 0, 1] }, uSheets: { value: 1 },
    uCover: { value: [2, 0, 0, 0] }, uGlow: { value: 0 }, uTurned: { value: 0 },
  }
}

export function paperMaterial(uniforms) {
  // Only the printed side and the cut edges exist, so the lamp has to see both
  // sides of them: otherwise a lifted card throws the shadow of its outline.
  const material = new MeshStandardMaterial({ roughness: 0.58, metalness: 0, envMapIntensity: 0.55, shadowSide: DoubleSide })
  material.customProgramCacheKey = () => 'naipe'
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shape(shader)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float side;
        uniform float uSheets, uTurned;
        varying float vSide, vLayer;
        varying vec2 vCard;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        objectNormal = normalize(objectNormal + vec3(-cardSlope(position.x) * objectNormal.z, 0., 0.));
        vSide = side;
        vLayer = (position.z + .5) * uSheets;
        vCard = position.xy;`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        #ifdef USE_MAP
          if (uTurned > .5) vMapUv = 1. - vMapUv;
        #endif`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec4 uCover;
        uniform float uGlow, uSheets;
        varying float vSide, vLayer;
        varying vec2 vCard;`)
      .replace('#include <map_fragment>', `
        #ifdef USE_MAP
          // A small card is drawn from a reduced copy of its print, which comes
          // out soft. Ask for a finer one and give the lines their edge back.
          // Seen from close there is nothing finer, and the print stays as is.
          vec3 ink = texture2D(map, vMapUv, -.55).rgb;
          vec3 soft = texture2D(map, vMapUv, .8).rgb;
          diffuseColor.rgb *= clamp(ink + (ink - soft) * .45, 0., 1.);
        #endif
        if (vSide > .5) {
          // The cut edges of the cards inside a packet, faded before they
          // become finer than a pixel.
          float sheet = floor(vLayer);
          float tone = fract(sin(sheet * 12.9898 + 4.1) * 43758.5453);
          float gap = smoothstep(.26, .5, abs(fract(vLayer) - .5));
          float fine = smoothstep(.3, 1.2, fwidth(vLayer));
          float bundle = fract(sin(floor(vLayer / 4.3) * 78.233) * 43758.5453);
          diffuseColor.rgb = vec3(.86, .76, .58) * mix((.74 + .32 * tone) * (1. - .55 * gap), .68 + .22 * bundle, fine);
        } else {
          // Light cannot reach the corner where the next card lies on top.
          float edge = uCover.x + (vCard.y - uCover.y) * uCover.z - vCard.x;
          diffuseColor.rgb *= 1. - .5 * uCover.w * exp(-max(edge, 0.) * 24.);
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= roomLight;
        reflectedLight.indirectSpecular *= roomLight;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uGlow * vec3(.20, .15, .08);
        // A packet under the hand has a gilded edge, drawn on the card itself.
        if (uSheets > 1.5 && uGlow > 0.) {
          vec2 corner = abs(vCard) - vec2(.448, .798);
          float inside = .052 - length(max(corner, 0.)) - min(max(corner.x, corner.y), 0.);
          float gilt = vSide > .5 ? .22 : 1. - smoothstep(.034, .034 + fwidth(inside) * 1.5, inside);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .52, .10), gilt * uGlow);
          totalEmissiveRadiance += vec3(.26, .15, .02) * gilt * uGlow;
        }`)
  }
  return material
}

export function shadowMaterial(uniforms) {
  const material = new MeshDepthMaterial()
  material.customProgramCacheKey = () => 'sombra-naipe'
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shape(shader)
  }
  return material
}
