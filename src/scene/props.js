import {
  AdditiveBlending, BufferGeometry, Color, DodecahedronGeometry, DoubleSide, BackSide, Float32BufferAttribute, FrontSide,
  Group, IcosahedronGeometry, LatheGeometry, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, PointLight, ShaderMaterial, Vector2,
} from 'three'
import { candles, places } from './places'

// Candles, quartz and amethyst around the reading. Lengths are in units of a
// candle's radius; every piece stands on the cloth with +z up.

const turn = points => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 40).rotateX(Math.PI / 2)

// Wax that has been burning for a while: a hollow top and a few long drips.
function wax(height) {
  const geometry = turn([[0, height - 0.34], [0.45, height - 0.3], [0.78, height - 0.1], [0.9, height], [0.99, height - 0.05],
    ...Array.from({ length: 9 }, (_, i) => [1, height - 0.18 - (height - 0.2) * i / 8]), [1.06, 0.02], [1.06, 0]].reverse())
  const at = geometry.attributes.position
  const drips = [[0.4, 1.3, 0.13], [1.5, 0.7, 0.1], [2.5, 1.75, 0.15], [3.6, 0.9, 0.11], [4.5, 1.45, 0.14], [5.6, 0.6, 0.1]]
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i)
    const radius = Math.hypot(x, y)
    if (radius < 0.85) continue
    const angle = Math.atan2(y, x) + Math.PI
    let more = 0
    for (const [around, length, width] of drips) {
      const away = Math.atan2(Math.sin(angle - around), Math.cos(angle - around)) / width
      const down = height - z
      more += Math.exp(-away * away) * (down < length ? 0.07 + 0.07 * (down / length) ** 3 : 0)
    }
    at.setXY(i, x * (1 + more / radius), y * (1 + more / radius))
  }
  geometry.computeVertexNormals()
  return geometry
}

// A brass dish with a scalloped rim.
function dish() {
  const geometry = turn([[0, 0.1], [1.2, 0.1], [1.46, 0.16], [1.7, 0.34], [1.86, 0.5], [1.98, 0.55], [2.03, 0.5], [1.98, 0.4], [1.75, 0.12], [1.3, 0], [0, 0]].reverse())
  const at = geometry.attributes.position
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), radius = Math.hypot(x, y)
    const wave = 1 + 0.032 * Math.max(0, radius - 1.3) * Math.cos(14 * Math.atan2(y, x))
    at.setXY(i, x * wave, y * wave)
  }
  geometry.computeVertexNormals()
  return geometry
}

// A six-sided point, faceted, with its tip slightly off its axis.
function point(radius, length, tip, seed = 0) {
  const ring = (r, z, dx = 0) => Array.from({ length: 6 }, (_, i) => {
    const a = i / 6 * Math.PI * 2 + seed
    const uneven = 1 + 0.14 * Math.sin(i * 2.7 + seed * 5)
    return [Math.cos(a) * r * uneven + dx, Math.sin(a) * r * uneven, z]
  })
  const low = ring(radius * 0.82, 0), high = ring(radius, length - tip), top = [radius * 0.16, radius * 0.1, length]
  const vertices = []
  for (let i = 0; i < 6; i++) {
    const n = (i + 1) % 6
    vertices.push(...low[i], ...low[n], ...high[n], ...low[i], ...high[n], ...high[i], ...high[i], ...high[n], ...top)
    vertices.push(...low[n], ...low[i], 0, 0, 0)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.computeVertexNormals()
  return geometry
}

// Translucent stone without a second render of the scene: the far facets are
// drawn first, the light gathers at the edges and the colour deepens inside.
function stone(low, high, reach, side) {
  const material = new MeshStandardMaterial({
    color: 0xffffff, roughness: 0.09, metalness: 0, envMapIntensity: side === BackSide ? 0.7 : 1.7,
    transparent: true, opacity: side === BackSide ? 0.95 : 0.58, side, depthWrite: side !== BackSide,
  })
  const tints = { uLow: { value: new Color(low) }, uHigh: { value: new Color(high) }, uReach: { value: reach } }
  material.customProgramCacheKey = () => 'cuarzo'
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, tints)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStone;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStone = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vStone;
        uniform vec3 uLow, uHigh;
        uniform float uReach;`)
      .replace('#include <map_fragment>', `
        float along = clamp(vStone.z / uReach, 0., 1.);
        float cloud = .5 + .5 * sin(vStone.x * 7. + 2. * sin(vStone.z * 3.1 + vStone.y * 4.));
        vec3 body = mix(uLow, uHigh, smoothstep(.05, .85, along + .22 * (cloud - .5)));
        diffuseColor.rgb = body;`)
      .replace('#include <emissivemap_fragment>', `
        float open = 1. - abs(dot(normalize(normal), normalize(vViewPosition)));
        totalEmissiveRadiance += body * (.07 + .34 * open * open) + vec3(.30, .20, .24) * pow(open, 5.);`)
  }
  return material
}

const flameShader = {
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `
    varying vec2 vUv;
    uniform float uTime, uPower;
    void main() {
      // The lower part of the sprite is the flame; the rest is its halo.
      vec2 p = (vUv - vec2(.5, .36)) * vec2(9., 9.);
      float t = uTime;
      float rise = clamp(p.y / 2.7, 0., 1.);
      p.x -= rise * rise * (.20 * sin(t * 2.3) + .11 * sin(t * 5.7 + 1.) + .05 * sin(t * 13.));
      float tall = 1. + .06 * sin(t * 7.1) + .05 * sin(t * 3.3 + 2.);
      float y = p.y / (2.7 * tall);
      float width = y > 0. && y < 1. ? 1.02 * pow(y, .42) * pow(1. - y, .80) : 0.;
      float inside = width > 0. ? smoothstep(1., .35, abs(p.x) / width) : 0.;
      float core = width > 0. ? smoothstep(.75, .0, abs(p.x) / width) * smoothstep(0., .16, y) * smoothstep(1., .55, y) : 0.;
      vec3 color = mix(vec3(1., .42, .06), vec3(1., .80, .38), core) * inside * 1.05 + vec3(.55, .50, .34) * core;
      color += vec3(.05, .12, .45) * inside * smoothstep(.2, .0, y);
      float d = length((vUv - vec2(.5, .47)) * 2.);
      float halo = pow(max(0., 1. - d), 2.6);
      gl_FragColor = vec4((color + vec3(1., .40, .10) * halo * .42) * uPower, 1.);
    }`,
}

// The two flames of the table: where they are and how strong they burn.
const burning = unit => 3300 * (unit / 33) ** 1.5
export function candlelight(w, h) {
  const { unit: measure, seats } = places.table
  const unit = measure(w, h)
  const { candle } = seats(w, h, unit)
  return candles.map(([side, height]) => [side * candle.x, candle.y, (height + 1.2) * unit, burning(unit)])
}

export function createProps(where = 'table') {
  const { lean, unit: measure, seats } = places[where]
  const root = new Group()
  const disposable = []
  const keep = item => { disposable.push(item); return item }
  const plane = keep(new PlaneGeometry(1, 1).translate(0, 0.14, 0))
  const brass = keep(new MeshStandardMaterial({ color: 0xc08a3e, metalness: 1, roughness: 0.33, envMapIntensity: 1.5, side: DoubleSide }))
  const paraffin = keep(new MeshStandardMaterial({ color: 0xffdca6, roughness: 0.55, envMapIntensity: 0.4 }))
  const heat = { value: 1 }
  paraffin.onBeforeCompile = shader => {
    shader.uniforms.uHeat = heat
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHigh;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHigh = position.z;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHigh;\nuniform float uHeat;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(1., .46, .13) * (.10 + .80 * pow(clamp(vHigh / 2.5, 0., 1.), 2.2)) * uHeat;')
  }
  const wick = keep(new MeshStandardMaterial({ color: 0x1a0d08, roughness: 1 }))
  const rock = keep(new MeshStandardMaterial({ color: 0x9b8b98, roughness: 0.8, flatShading: true, envMapIntensity: 0.5 }))
  const pieces = []

  function piece(kind, side, radius, build) {
    const group = new Group()
    build(group)
    root.add(group)
    group.rotation.x = -lean
    const item = { group, kind, side, radius }
    pieces.push(item)
    return item
  }
  function add(group, geometry, material, place) {
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = !material.transparent
    mesh.receiveShadow = true
    place?.(mesh)
    group.add(mesh)
    return mesh
  }

  const lights = candles.map(([side, height, turned], i) => {
    const flame = keep(new ShaderMaterial({
      ...flameShader, uniforms: { uTime: { value: i * 7 }, uPower: { value: 1 } },
      transparent: true, depthWrite: false, blending: AdditiveBlending,
    }))
    // On a page the glow is painted on the cloth and no card is near enough to
    // be lit by it, so a real light would only make every pixel dearer.
    const light = lean ? new Object3D() : new PointLight(0xff9d4a, 1, 0, 1.5)
    let sprite
    const item = piece('candle', side, 2.1, group => {
      add(group, keep(dish()), brass)
      add(group, keep(wax(height)), paraffin, mesh => { mesh.position.z = 0.1; mesh.rotation.z = turned })
      add(group, keep(turn([[0, 0.42], [0.05, 0.4], [0.06, 0], [0, 0]].reverse())), wick, mesh => { mesh.position.z = height - 0.26 })
      sprite = add(group, plane, flame, mesh => {
        mesh.position.z = height + 0.1
        mesh.scale.setScalar(6.2)
        mesh.castShadow = mesh.receiveShadow = false
        mesh.renderOrder = 6
      })
      light.position.z = height + 1.2
      group.add(light)
    })
    return Object.assign(item, { flame, light, sprite, height, phase: i * 2.4 })
  })

  const amethyst = [stone(0xe9ddf0, 0x7a3fc0, 3, BackSide), stone(0xf3e9f6, 0x9a5fe0, 3, FrontSide)].map(keep)
  const quartz = [stone(0xe7d9dc, 0xf6eef2, 3, BackSide), stone(0xfdf5f6, 0xffffff, 3, FrontSide)].map(keep)
  // A tumbled stone is low and round: its colour gathers near the cloth.
  const violet = [stone(0x5a2a96, 0xc6a2ea, 0.8, BackSide), stone(0x6d38b0, 0xd9bdf2, 0.8, FrontSide)].map(keep)
  const both = (group, geometry, materials, place) => {
    keep(geometry)
    materials.forEach((material, i) => {
      const mesh = add(group, geometry, material, place)
      mesh.renderOrder = 2 + i
      // One of the two passes throws the shadow.
      mesh.castShadow = i === 1
    })
  }
  const cluster = (group, materials, spikes, size) => {
    const base = keep(new DodecahedronGeometry(1.05, 1).scale(1.25, 0.95, 0.42))
    add(group, base, rock, mesh => { mesh.position.z = 0.16; mesh.scale.setScalar(size) })
    spikes.forEach(([x, y, radius, length, leanX, leanY], i) => both(group, point(radius, length, radius * 1.5, i * 1.3), materials, mesh => {
      mesh.position.set(x * size, y * size, 0.2 * size)
      mesh.rotation.set(leanX, leanY, 0)
      mesh.scale.setScalar(size)
    }))
  }

  // Two groups, one on each side: a cluster with a small stone at its foot.
  piece('crystal', -1, 1.6, group => {
    cluster(group, amethyst, [[-0.1, 0.15, 0.42, 2.7, 0.12, 0.16], [0.62, -0.02, 0.33, 1.95, 0.2, 0.55], [-0.72, -0.05, 0.3, 1.75, 0.18, -0.5],
      [0.2, -0.45, 0.26, 1.35, 0.72, 0.2], [-0.35, -0.42, 0.2, 1.05, 0.8, -0.3], [0.3, 0.45, 0.25, 1.9, -0.25, 0.28]], 0.98)
    both(group, new IcosahedronGeometry(1, 4).scale(0.6, 0.42, 0.32), violet, mesh => {
      mesh.position.set(1, -1.05, 0.31)
      mesh.rotation.z = 0.5
    })
  })
  piece('crystal', 1, 1.6, group => {
    cluster(group, quartz, [[0, 0.1, 0.36, 2.2, 0.14, -0.12], [0.55, -0.08, 0.26, 1.5, 0.24, 0.5], [-0.55, -0.1, 0.26, 1.6, 0.26, -0.5], [0.05, -0.5, 0.2, 1.05, 0.75, 0.05]], 1)
    both(group, point(0.27, 1.5, 0.46, 0.4), quartz, mesh => {
      // Lying on one of its faces, pointing away from the cluster.
      mesh.rotation.set(0, Math.PI / 2, -0.5, 'ZYX')
      mesh.position.set(-1.35, -0.95, 0.24)
    })
  })

  let width = 0, height = 0, unit = 1
  return {
    root, candles: lights,
    fit(w, h) {
      if (w === width && h === height) return
      width = w
      height = h
      unit = measure(w, h)
      const at = seats(w, h, unit)
      for (const { group, kind, side, radius } of pieces) {
        group.position.set(side * at[kind].x, at[kind].y, unit * radius * Math.sin(lean))
        group.scale.setScalar(unit)
      }
    },
    burn(time, flicker, camera) {
      heat.value = flicker
      for (const { sprite, flame, light, phase } of lights) {
        flame.uniforms.uTime.value = time + phase * 3
        flame.uniforms.uPower.value = flicker
        sprite.quaternion.copy(camera.quaternion)
        light.intensity = burning(unit) * (flicker + 0.05 * Math.sin(time * 6.1 + phase))
      }
    },
    dispose() { disposable.forEach(item => item.dispose()) },
  }
}
