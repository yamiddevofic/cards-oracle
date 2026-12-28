import {
  AdditiveBlending, BufferGeometry, CanvasTexture, DataTexture, Float32BufferAttribute, LatheGeometry,
  LinearFilter, LinearMipmapLinearFilter, Mesh, MeshLambertMaterial, PlaneGeometry, Points, RepeatWrapping,
  RGBAFormat, ShaderMaterial, Vector2, Vector3, Vector4,
} from 'three'
import { hemline, settle } from './camera'
import { candlelight } from './props'
import * as patterns from './patterns'

function tile({ data, size }) {
  const texture = new DataTexture(data, size, size, RGBAFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

// The tablecloth: shiny red satin. It lies flat under the cards and gathers
// into folds toward the edges, where the candles make it glow.
// `endless` is the cloth of the page below: it starts exactly where the table
// is cut by the window, with the same folds and the same light, and is slowly
// seen from straight above. The panels of the page are pressed into it.
export const trays = 6
export function createCloth(endless) {
  const nap = tile(patterns.nap), folds = tile(patterns.folds)
  // Seen from straight above there is nothing to filter along one direction.
  if (endless) nap.anisotropy = folds.anisotropy = 1
  const uniforms = {
    uNap: { value: nap }, uFolds: { value: folds }, uTable: { value: new Vector2(1, 0) }, uCalm: { value: new Vector2(1, 1) },
    uPool: { value: new Vector2(1, 1) }, uFlame: { value: 1 }, uSpan: { value: 1 }, uScroll: { value: 0 }, uGlow: { value: 1 },
    uKey: { value: new Vector3(-0.27, 0.4, 0.87) }, uPage: { value: new Vector2(1, 0) }, uSeam: { value: new Vector4() }, uEye: { value: new Vector3() },
    uHearth: { value: [new Vector4(), new Vector4()] },
    uTrays: { value: Array.from({ length: trays }, () => new Vector4(0, 0, 0, 0)) }, uCandles: { value: [new Vector4(0, 0, 1, 0), new Vector4(0, 0, 1, 0)] },
  }
  const material = new MeshLambertMaterial({ color: 0x7e0412 })
  if (endless) material.defines = { ENDLESS: '' }
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTable;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvTable = (modelMatrix * vec4(transformed, 1.)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vTable;
        uniform sampler2D uNap, uFolds;
        uniform vec2 uTable, uPool, uCalm;
        uniform float uFlame, uSpan, uGlow;
        uniform vec3 uKey;
        uniform vec4 uCandles[2];
        vec3 silk, spot;
        float deep, tray, dusk;
        #ifdef ENDLESS
        uniform vec2 uPage;
        uniform float uScroll;
        uniform vec4 uSeam;
        uniform vec3 uEye;
        uniform vec4 uHearth[2];
        float down;
        uniform vec4 uTrays[${trays}];
        #endif
        // The long highlight of satin, tinted by its own dye.
        float gloss(vec3 light, vec3 eye) {
          vec3 middle = normalize(light + eye);
          float d = max(dot(silk, middle), 0.);
          return pow(d, 34.) + .22 * pow(d, 7.);
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        spot = vTable;
        vec2 slack = vTable.xy / uCalm;
        #ifdef ENDLESS
        down = uPage.y - vTable.y + uScroll;
        float bend = exp(-down / ${settle}.);
        spot = vec3(vTable.x * mix(uSeam.w, uSeam.y, bend), uSeam.x - uSeam.w * down - (uSeam.z - uSeam.w) * ${settle}. * (1. - bend), 0.);
        slack = vec2(spot.x, uSeam.x * mix(1., .72, smoothstep(0., 900., down))) / uCalm;
        #endif
        vec4 fold = texture2D(uFolds, spot.xy / uSpan + vec2(.31, .12));
        vec4 hair = texture2D(uNap, spot.xy / 104.);
        float loose = smoothstep(.55, 1.25, length(slack));
        loose = mix(.16, 1., loose);
        deep = (fold.a - .25) * loose;
        silk = normalize(vec3((fold.xy - .5) * 1.9 * loose + (hair.xy - .5) * .085, 1.));
        tray = 0.;
        dusk = 1.;
        #ifdef ENDLESS
        dusk = mix(1., .44, smoothstep(0., 1700., down)) + .3 * smoothstep(uPage.x - 900., uPage.x - 200., down);
        float rim = 0.;
        for (int i = 0; i < ${trays}; i++) {
          vec4 box = uTrays[i];
          if (box.z <= 0.) break;
          vec2 q = abs(vTable.xy - box.xy) - box.zw + 28.;
          if (max(q.x, q.y) > 40.) continue;
          float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 28.;
          float in1 = smoothstep(.8, -.8, d);
          tray = max(tray, in1);
          if (d < -70.) break;
          // Pressed in: the upper edge is in shadow, the lower one catches light.
          rim += in1 * exp(d / 13.) * (vTable.y - box.y) / box.w;
          rim -= (1. - in1) * exp(-d / 3.) * .5 * (vTable.y - box.y) / box.w;
        }
        silk = normalize(mix(silk, vec3((hair.xy - .5) * .12, 1.), tray));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.040, .014, .021) * (1. - .75 * clamp(rim, -.8, 1.)), tray);
        diffuseColor.rgb *= 1. - .3 * (1. - tray) * clamp(rim, -1., 1.);
        #endif
        normal = normalize((viewMatrix * vec4(silk, 0.)).xyz);`)
      .replace('#include <opaque_fragment>', `
        #ifdef ENDLESS
        // The page keeps its light while it scrolls, so it need not be redrawn.
        vec3 eye = normalize(mix(normalize(uEye - spot), vec3(0., 0., 1.), smoothstep(0., 1100., down)));
        vec2 fromCentre = vec2(spot.x, uSeam.x) / uPool + vec2(0., .1);
        #else
        vec3 eye = normalize(cameraPosition - vTable);
        vec2 fromCentre = vTable.xy / uPool + vec2(0., .1);
        #endif
        float pool = exp(-dot(fromCentre, fromCentre) * 1.1);
        #ifdef ENDLESS
        // What still arrives from the candles of the table.
        vec3 ember = vec3(0.);
        if (down < 1100.) for (int i = 0; i < 2; i++) {
          vec3 way = uHearth[i].xyz - spot;
          float far = length(way);
          way /= far;
          float fade = (1. - smoothstep(300., 1100., down)) * (1. - tray);
          vec3 warm = vec3(1., .337, .069) * uHearth[i].w * max(dot(silk, way), 0.) * pow(far, -1.5) * diffuseColor.rgb / PI * fade;
          reflectedLight.directDiffuse += warm;
          outgoingLight += warm;
          ember += (vec3(1., .10, .08) * gloss(way, eye) * .85 + vec3(.17, .010, .008)) * fade / (1. + pow(far / (uSpan * .2), 2.));
        }
        #endif
        outgoingLight *= mix((.22 + .80 * pool) * (.66 + .74 * clamp(deep + .3, 0., 1.)) * (.93 + .14 * hair.a) * dusk, .95, tray);
        outgoingLight *= roomLight;
        float lit = (.35 + .65 * clamp(reflectedLight.directDiffuse.r * 3., 0., 1.)) * roomLight;
        vec3 shine = vec3(1., .13, .15) * gloss(uKey, eye) * .24 * (.35 + .65 * pool) * lit * (.35 + .65 * dusk) * (1. - tray);
        for (int i = 0; i < 2; i++) {
          if (uCandles[i].w <= 0.) break;
          vec3 way = uCandles[i].xyz - vTable;
          float far = length(way);
          float near = uCandles[i].w / (1. + pow(far / uGlow, 2.));
          shine += (vec3(1., .10, .08) * gloss(way / far, eye) * .85 + vec3(.17, .010, .008)) * near * uFlame * mix(.6, 1., roomLight);
        }
        #ifdef ENDLESS
        shine += ember;
        #endif
        outgoingLight += shine;
        #ifndef ENDLESS
        // A narrow gold braid along the hem.
        float reach = length(vTable.xy - vec2(0., uTable.y)) / uTable.x;
        float px = fwidth(reach);
        float line = smoothstep(.9742 - px, .9742, reach) * (1. - smoothstep(.9782, .9782 + px, reach));
        float thin = smoothstep(.9835 - px, .9835, reach) * (1. - smoothstep(.9846, .9846 + px, reach));
        outgoingLight = mix(outgoingLight, vec3(.86, .50, .20) * (.12 + .5 * pool + .6 * shine.r) * (.7 + .6 * hair.a), max(line, thin * .8));
        #endif
        #include <opaque_fragment>`)
  }
  // Flat top, rounded hem, then a skirt that disappears into the dark.
  const profile = [new Vector2(0, 0), new Vector2(0.35, 0), new Vector2(0.7, 0)]
  for (let i = 0; i <= 8; i++) {
    const a = i / 8 * Math.PI / 2
    profile.push(new Vector2(0.988 + 0.012 * Math.sin(a), -0.012 * (1 - Math.cos(a))))
  }
  profile.push(new Vector2(1.003, -0.3))
  const geometry = new LatheGeometry(profile.reverse(), 144)
  geometry.rotateX(Math.PI / 2)
  const mesh = new Mesh(geometry, material)
  mesh.receiveShadow = true
  // After the cards and the candles, so that nothing is painted under them.
  mesh.renderOrder = 4
  return {
    mesh, uniforms,
    // The table fills the window. The page is as long as it needs and only has
    // to know the size of the table that it continues.
    fit(width, height, table) {
      const { width: w, height: h } = table || { width, height }
      const size = table ? Math.hypot(width, height) * 4 : Math.max(h * 2.3, w * 1.5)
      const edge = table ? size * 0.5 : h * 0.5
      mesh.scale.setScalar(size)
      mesh.position.set(0, edge - size, 0)
      uniforms.uTable.value.set(size, edge - size)
      uniforms.uPool.value.set(Math.max(w * 0.62, h * 0.5), h * 0.66)
      uniforms.uCalm.value.set(w * 0.5, h * 0.46)
      uniforms.uSpan.value = Math.max(h * 1.25, Math.min(w, h * 1.6) * 0.9)
      uniforms.uGlow.value = table ? 300 : uniforms.uSpan.value * 0.2
      if (!table) return
      const { y, across, down, end, eye } = hemline(w, h)
      uniforms.uSeam.value.set(y, across, down, end)
      uniforms.uEye.value.set(...eye)
      candlelight(w, h).forEach((at, i) => uniforms.uHearth.value[i].set(...at))
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      nap.dispose()
      folds.dispose()
    },
  }
}

// The room behind the table, in the half-light: a heavy curtain, the glow of
// the candles on it and a few lamps out of focus.
export function createRoom() {
  const uniforms = {
    uSize: { value: new Vector2(1, 1) }, uLook: { value: new Vector2(0, 0) }, uTime: { value: 0 }, uFlame: { value: 1 },
    uGlow: { value: [new Vector2(0, 0), new Vector2(1, 0)] },
  }
  const geometry = new PlaneGeometry(2, 2)
  const material = new ShaderMaterial({
    uniforms, depthWrite: false,
    vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `
      varying vec2 vAt;
      uniform vec2 uSize, uLook, uGlow[2];
      uniform float uTime, uFlame;
      float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      void main() {
        float aspect = uSize.x / uSize.y;
        vec2 p = vec2(vAt.x * aspect, vAt.y) + uLook;
        // Folds of velvet: broad pleats with a narrower one riding on them.
        float bend = p.x * 7.4 + .5 * sin(p.x * 2.3 + 1.) + .10 * sin(p.y * 3. + p.x * 5.);
        float pleat = .5 + .5 * sin(bend * 2.1 + .8 * sin(bend * .9));
        float edge = cos(bend * 2.1 + .8 * sin(bend * .9));
        float cloth = .16 + .60 * pow(pleat, 1.7) + .16 * max(edge, 0.) + .06 * sin(bend * 6.3);
        vec3 color = mix(vec3(.050, .020, .034), vec3(.235, .040, .070), cloth);
        color *= .50 + .42 * smoothstep(1.15, .25, abs(vAt.x)) ;
        for (int i = 0; i < 2; i++) {
          vec2 d = (vAt - uGlow[i]) * vec2(aspect, 1.);
          float near = exp(-dot(d, d) * 3.4);
          color += vec3(.52, .17, .055) * near * (.30 + .95 * cloth) * uFlame;
        }
        // Lamps far behind, through the gap of the curtain.
        for (float i = 0.; i < 13.; i++) {
          vec2 at = vec2((hash(i) * 2. - 1.) * aspect * 1.05, .34 + .64 * hash(i + 31.)) - uLook * (.5 + hash(i + 7.));
          float size = .022 + .040 * hash(i + 57.);
          float d = length(vec2(vAt.x * aspect, vAt.y) - at) / size;
          float disc = smoothstep(1., .86, d) * (.55 + .45 * smoothstep(.45, 1., d));
          float blink = .55 + .45 * sin(uTime * (.25 + .5 * hash(i + 3.)) + i * 2.4);
          color += mix(vec3(1., .56, .22), vec3(1., .30, .34), hash(i + 90.)) * disc * blink * (.05 + .13 * hash(i + 12.));
        }
        // Warm haze that rises from the edge of the table.
        color += vec3(.16, .045, .035) * smoothstep(1., .1, vAt.y) * .55;
        gl_FragColor = vec4(color + (hash(dot(gl_FragCoord.xy, vec2(.0231, .0717))) - .5) / 200., 1.);
      }`,
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  // After everything solid, and only in the pixels that are still empty.
  mesh.renderOrder = 5
  return { mesh, uniforms, dispose() { geometry.dispose(); material.dispose() } }
}

// A soft dark print of a card. Rests on the cloth and grounds every packet.
export function contactTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 96
  canvas.height = 144
  const ctx = canvas.getContext('2d')
  ctx.shadowBlur = 17
  ctx.shadowColor = '#000'
  ctx.fillStyle = '#000'
  ctx.beginPath()
  ctx.roundRect(22, 22, 52, 100, 8)
  ctx.fill()
  return new CanvasTexture(canvas)
}

// Dust that only shows where it crosses the light. The drift is computed on
// the GPU from the clock, without touching a buffer after the first frame.
export function createDust(count = 46) {
  const seeds = []
  for (let i = 0; i < count; i++) seeds.push((i * 0.6180339) % 1, (i * 0.7548777) % 1, (i * 0.5698403) % 1)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(seeds, 3))
  const uniforms = { uTime: { value: 0 }, uSize: { value: new Vector2(1, 1) }, uScale: { value: 1 } }
  const material = new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `
      uniform float uTime, uScale;
      uniform vec2 uSize;
      varying float vGlow;
      void main() {
        vec3 seed = position;
        float t = uTime * (.012 + seed.z * .014);
        vec3 p = vec3((fract(seed.x + t * .6) - .5) * uSize.x * 1.25,
          (fract(seed.y + t * .35) - .5) * uSize.y * 1.2, 40. + seed.z * uSize.y * .42);
        p.x += sin(uTime * .31 + seed.y * 40.) * 16.;
        p.z += sin(uTime * .23 + seed.x * 40.) * 22.;
        vec2 edge = smoothstep(vec2(0.), vec2(.16), .5 - abs(vec2(fract(seed.x + t * .6), fract(seed.y + t * .35)) - .5));
        vGlow = edge.x * edge.y * (.35 + .65 * pow(.5 + .5 * sin(uTime * (.4 + seed.y) + seed.x * 60.), 2.));
        vec4 view = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = (1.6 + seed.y * 2.3) * uScale;
      }`,
    fragmentShader: `
      varying float vGlow;
      void main() {
        float d = length(gl_PointCoord - .5);
        gl_FragColor = vec4(vec3(1., .76, .44) * smoothstep(.5, .05, d) * vGlow * .5, 1.);
      }`,
  })
  const mesh = new Points(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  return { mesh, uniforms, dispose() { geometry.dispose(); material.dispose() } }
}

