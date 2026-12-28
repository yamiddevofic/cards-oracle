import {
  BasicShadowMap, CanvasTexture, Color, DirectionalLight, Euler, HemisphereLight, Mesh, MeshBasicMaterial, NeutralToneMapping, Object3D,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { ratio } from '../reading/layout'
import { isBack, shapeOf } from '../reading/backs'
import { preview, printSize } from '../reading/artwork'
import { lensDistance } from './camera'
import { contactTexture, createCloth, createDust, createRoom } from './cloth'
import { createChest } from './chest'
import { createProps } from './props'
import { paperMaterial, paperUniforms, print, shadowMaterial, sheet } from './paper'
import { clamp, flex, mix, thickness } from './physics'
import { fitShadow, lampAt, softShadows } from './shade'

// The room around the table, for reflections only: one warm lamp above the
// reader, a cooler window behind and darkness everywhere else.
function room(renderer) {
  const scene = new Scene()
  scene.background = new Color(0x120709)
  const plane = new PlaneGeometry(1, 1)
  const panels = [
    [0xffdfb4, 7, [0, 1.6, 5], [5, 2.4]],
    [0xffb066, 3.2, [-5, 1, 1.4], [2, 3]],
    [0x9fb4ff, 1.1, [4.4, 4, 2], [2.6, 2.6]],
  ].map(([color, power, at, size]) => {
    const panel = new Mesh(plane, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }))
    panel.position.set(...at)
    panel.scale.set(...size, 1)
    panel.lookAt(0, 0, 0)
    scene.add(panel)
    return panel
  })
  const generator = new PMREMGenerator(renderer)
  const target = generator.fromScene(scene, 0.05)
  generator.dispose()
  panels.forEach(panel => panel.material.dispose())
  plane.dispose()
  return target
}

// `endless` is the same table without its edge or its objects, for a page.
export function createEngine(canvas, { onLost, onReady, endless }) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })
  if (!context) return null
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  // Asking each program for its errors stops the page until the driver has
  // finished with it. They are of use only while a shader is being written.
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  // Opaque, so that nothing additive can punch a dark hole in the page.
  renderer.setClearColor(0x14080b, 1)
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  // Plain depths: the shader needs to know how far away each shadow comes from.
  softShadows()
  renderer.shadowMap.type = BasicShadowMap
  renderer.shadowMap.autoUpdate = false
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 10, 9000)
  const reflections = room(renderer)
  scene.environment = reflections.texture
  scene.environmentIntensity = 0.5

  // Intensities add up to slightly under 1 for white paper facing the lamp,
  // so the lightest scans keep their detail and never clip.
  const lamp = new DirectionalLight(0xfff6ea, 2.16)
  lamp.castShadow = true
  lamp.shadow.normalBias = 0.4
  lamp.shadow.intensity = 0.82
  // The table faces +z. The room is above it, and a little toward the reader,
  // so the cut edges of the packets are not left in the dark.
  const ambient = new HemisphereLight(0xfff6ee, 0x5b1d22, 0.8)
  ambient.position.set(0, -0.55, 1)
  const bounce = new DirectionalLight(0xfff0de, 0.6)
  bounce.position.set(0.1, -1, 0.5)
  scene.add(lamp, lamp.target, ambient, bounce, bounce.target)

  const cloth = createCloth(endless)
  const dust = createDust()
  scene.add(cloth.mesh)
  if (!endless) scene.add(dust.mesh)
  const backdrop = endless ? null : createRoom()
  const props = createProps(endless ? 'altar' : 'table')
  if (backdrop) scene.add(backdrop.mesh)
  scene.add(props.root)
  const chest = endless ? null : createChest()
  if (chest) scene.add(chest.root)

  const geometry = sheet()
  const plane = new PlaneGeometry(1, 1)
  const contactMap = contactTexture()
  const veil = new Mesh(plane, new MeshBasicMaterial({ color: 0x0b0304, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))
  veil.renderOrder = 8
  scene.add(veil)

  const textures = new Map()
  const objects = new Map()
  const unrotate = new Quaternion(), turn = new Quaternion(), place = new Vector3(), euler = new Euler()
  let samples = []
  let active = true, seam, width = 0, height = 0, distance = 1, resolution = 0, slow = 0, smooth = 0, tired = false, owed = false, quality = 1, still = 0, ready = false
  canvas.addEventListener('webglcontextlost', onLost)

  // One drawn pixel for each one of the screen, at the very least: anything
  // below that looks out of focus. The budget only limits the extra ones.
  function full(w, h) {
    const dense = window.devicePixelRatio || 1
    return Math.min(dense, 2, Math.max(Math.min(dense, 1), Math.sqrt(3.4e6 / (w * h))))
  }

  function resize(w, h, table) {
    const pixels = full(w, h) * (still > 0.35 ? 1 : quality)
    if (w === width && h === height && pixels === resolution && table?.height === seam) return false
    seam = table?.height
    width = w
    height = h
    resolution = pixels
    distance = lensDistance(w, h)
    renderer.setPixelRatio(pixels)
    renderer.setSize(w, h, false)
    camera.fov = 2 * Math.atan(h / 2 / distance) * 180 / Math.PI
    camera.aspect = w / h
    camera.near = distance * 0.12
    camera.far = distance * 4
    camera.updateProjectionMatrix()
    cloth.fit(w, h, table)
    if (!endless) props.fit(w, h)
    backdrop?.uniforms.uSize.value.set(w, h)
    dust.uniforms.uSize.value.set(w, h)
    dust.uniforms.uScale.value = pixels * Math.min(1.5, h / 640)
    fitShadow(lamp.shadow, w, h, endless ? 1024 : 2048)
    lamp.position.copy(lampAt).multiplyScalar(h)
    return true
  }

  function map(url, size) {
    const pixels = isBack(url) ? 560 : printSize(size * Math.max(1, Math.min(window.devicePixelRatio || 1, 2) / 1.4))
    const cached = textures.get(url)
    if (!cached || pixels > cached.pixels) {
      const entry = { map: cached?.map, pixels, used: true }
      textures.set(url, entry)
      const image = new Image()
      image.decoding = 'async'
      image.onload = () => {
        if (!active || textures.get(url) !== entry) return
        const old = entry.map
        entry.map = print(image, url, Math.min(image.naturalWidth, pixels), anisotropy)
        for (const obj of objects.values()) {
          for (const part of [obj.back, obj.front]) {
            if (part?.url === url) {
              if (!part.material.map) part.material.needsUpdate = true
              part.material.map = entry.map
            }
          }
        }
        old?.dispose()
        onReady()
      }
      image.onerror = () => { if (active && textures.get(url) === entry) onLost() }
      image.src = pixels <= 280 ? preview(url) : url
    }
    const entry = textures.get(url)
    entry.used = true
    return entry.map
  }

  // Each card is two printed sheets back to back. Only the one facing the
  // room is drawn while the card lies still.
  function face(obj, side) {
    const material = paperMaterial(obj.uniforms[side])
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.customDepthMaterial = shadowMaterial(obj.uniforms[side])
    if (side === 'front') mesh.rotation.y = Math.PI
    obj.body.add(mesh)
    return obj[side] = { mesh, material, url: null }
  }

  function dress(obj, side, url, size) {
    const part = obj[side] || face(obj, side)
    const texture = map(url, size)
    if (part.url !== url || (texture && part.material.map !== texture)) {
      part.url = url
      if (Boolean(part.material.map) !== Boolean(texture)) part.material.needsUpdate = true
      part.material.map = texture || null
    }
    return part
  }

  function create(id) {
    const body = new Object3D()
    body.visible = false
    const contact = new Mesh(plane, new MeshBasicMaterial({ map: contactMap, transparent: true, depthWrite: false }))
    contact.renderOrder = 1
    const obj = {
      body, contact, flex: { bend: 0, speed: 0 }, h: null, v: 0,
      uniforms: { back: paperUniforms(), front: paperUniforms() },
    }
    objects.set(id, obj)
    scene.add(body, contact)
    return obj
  }

  // Everything the hand does is in the pose. What the paper does by itself,
  // trembling after a landing, follows from the change in its speed.
  function tremble(obj, h, size, dt, pose) {
    if (obj.h === null || !dt || pose.still) {
      obj.h = h
      obj.v = 0
      return flex(obj.flex, 0, dt || 0.016)
    }
    const v = (h - obj.h) / size / dt
    const push = clamp((obj.v - v) / dt * 0.42, -90, 90)
    obj.h = h
    obj.v = v
    return flex(obj.flex, Math.abs(push) < 2 ? 0 : push, dt)
  }

  function lay(obj, pose, frame) {
    const { x, y, a, size, h, tilt = 0, pitch = 0, bend = 0, curl = 0, side = 1, flip = 0, count = 1, glow = 0, cover, skew } = pose
    const { body, contact, uniforms } = obj
    const depth = Math.max(0.7, size * thickness * count)
    const [wide, tall] = shapeOf(pose.back)
    const paper = tremble(obj, h, size, frame.dt, pose)
    const arch = count > 1 ? 0 : bend + clamp(paper.bend, -0.09, 0.09)
    body.position.set(x - width / 2 + pose.left, height / 2 - y - pose.top, h + 0.35)
    body.rotation.set(pitch, tilt + flip * Math.PI, -a, 'ZXY')
    let scale = size
    if (pose.face > 0) {
      // Held up to the reader: the card leaves the table's perspective and
      // turns toward the eye, still leaning a little with the pointer.
      const { focus } = pose
      const near = distance * 0.74
      place.set((focus.x - width / 2) * near / distance, (height / 2 - focus.y) * near / distance, -near)
        .applyMatrix4(camera.matrixWorld)
      // The closer it is, the steadier it has to be.
      const calm = 1 / (focus.zoom || 1) ** 2
      const sway = frame.pointer.active ? calm : 0
      const drift = frame.alive ? Math.sin(frame.now / 1700) * 0.05 * calm : 0
      euler.set(sway * -frame.pointer.y * 0.1 + drift * 0.5, Math.PI * flip + sway * frame.pointer.x * 0.2 + drift, 0)
      turn.copy(camera.quaternion).multiply(unrotate.setFromEuler(euler))
      body.position.lerp(place, pose.face)
      body.quaternion.slerp(turn, pose.face)
      scale = mix(size, focus.size * near / distance, pose.face)
    }
    body.scale.set(scale * wide, scale * tall, depth * scale / size)
    const flat = size * wide / depth
    for (const part of Object.values(uniforms)) {
      part.uFlat.value = flat
      part.uCurl.value[0] = curl
      part.uCurl.value[1] = side
      part.uSheets.value = count
      // The top of the packet, whichever side of the sheet is up.
      const up = flip > 0.5 ? -1 : 1
      part.uSkew.value = skew ? [skew[0] * up, -skew[1], up] : [0, 0, 1]
      part.uGlow.value = glow
    }
    uniforms.back.uBend.value = arch
    uniforms.front.uBend.value = -arch
    uniforms.front.uTurned.value = pose.turned ? 1 : 0
    if (cover) {
      // The next card's left edge, in this card's own coordinates.
      const cos = Math.cos(a), sin = Math.sin(a)
      const ex = cover.x - Math.cos(cover.a) * cover.size * wide / 2 - x
      const ey = -(cover.y - Math.sin(cover.a) * cover.size * wide / 2 - y)
      uniforms.back.uCover.value = [(ex * cos - ey * sin) / size / wide, (ex * sin + ey * cos) / size / tall, Math.tan(cover.a - a) * tall / wide, clamp(1 - Math.abs(cover.h - h) / size * 9)]
    } else uniforms.back.uCover.value[3] = 0

    const detail = pose.detail || Math.max(size, pose.focus?.detail || 0)
    const shown = flip % 1 !== 0
    const opened = flip > 0.5
    const back = !opened || shown ? dress(obj, 'back', pose.back, detail) : null
    const front = pose.print && (opened || shown) ? dress(obj, 'front', pose.print, detail) : null
    if (pose.print && !front) map(pose.print, detail)
    // In a ribbon the upper cards go first: what they hide is never painted.
    for (const part of [back, front]) if (part) part.mesh.renderOrder = pose.order || 0
    if (obj.back) obj.back.mesh.visible = !!back?.material.map
    if (obj.front) obj.front.mesh.visible = !!front?.material.map
    body.visible = !pose.wait
    // Only what touches the cloth darkens it. In a pile of loose cards that is
    // the one at the bottom; the lamp's shadow takes care of the others.
    const near = clamp(1 - (h - depth / 2) / size * 90) ** 2
    contact.visible = near > 0.02 && !pose.wait && pose.ground !== false && !pose.face && !shown
    if (contact.visible) {
      contact.position.set(body.position.x + 1, body.position.y - 1.5, 0.4)
      contact.rotation.z = -a
      contact.scale.set(size * wide * (1.846 + 0.2 * (1 - near)), size * tall * ratio * 1.44, 1)
      contact.material.opacity = 0.52 * near
    }
    return paper.bend !== 0 || paper.speed !== 0
  }

  // A device that cannot keep up gets less work, never a blurred picture: the
  // shadows follow at half the pace, and only a dense screen, where it cannot
  // be told, gives away a few of its extra pixels while the cards are moving.
  // One that was busy for a moment gets everything back.
  function pace(dt, busy) {
    still = busy ? 0 : still + dt
    if (!busy || !ready) return
    slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 0.35)
    smooth = dt < 0.02 ? smooth + 1 : 0
    if (slow >= 22) tired = true
    else if (smooth > 150) tired = false
    if (slow >= 22 || smooth > 150) slow = smooth = 0
    quality = tired && window.devicePixelRatio >= 1.5 ? 0.85 : 1
  }

  // The panels of a page and the candles at the end of it, in screen pixels.
  function decorate({ scroll, page, trays, altar }) {
    const { uScroll, uPage, uTrays, uCandles } = cloth.uniforms
    uScroll.value = scroll
    uPage.value.set(page, height / 2)
    uTrays.value.forEach((box, i) => {
      const tray = trays[i]
      if (tray) box.set(tray.x + tray.width / 2 - width / 2, height / 2 - tray.y - tray.height / 2, tray.width / 2, tray.height / 2)
      else box.set(0, 0, 0, 0)
    })
    props.root.visible = !!altar
    if (!altar) return uCandles.value.forEach(candle => { candle.w = 0 })
    props.fit(altar.width, altar.height)
    props.root.position.set(altar.x + altar.width / 2 - width / 2, height / 2 - altar.y - altar.height / 2, 0)
    props.root.updateMatrixWorld()
  }

  function draw(layers, frame) {
    if (!active) return false
    pace(frame.dt, frame.changed)
    const resized = resize(frame.width, frame.height, frame.table)
    const { tilt, yaw, dolly } = frame.view
    // The table never moves: the inverse of the CSS transform is the camera.
    euler.set(-tilt, yaw, 0, 'XYZ')
    unrotate.setFromEuler(euler).invert()
    camera.quaternion.copy(unrotate)
    camera.position.set(0, 0, distance - dolly).applyQuaternion(unrotate)
    camera.updateMatrixWorld()

    let settling = false
    if (endless) decorate(frame)
    if (frame.changed || resized || frame.focus > 0) {
      for (const obj of objects.values()) obj.used = false
      for (const entry of textures.values()) entry.used = false
      if (chest) chest.root.visible = false
      for (const layer of layers) {
        for (const pose of layer.items) {
          if (pose.chest) {
            const { left, top } = layer.place
            chest?.pose(pose.x - width / 2 + left, height / 2 - pose.y - top, pose.unit, pose.open)
            continue
          }
          if (!pose.opacity) {
            // Kept in the scene, but out of sight, for a movement to come.
            const waiting = pose.parked && objects.get(layer.key + '/' + pose.id)
            if (waiting) waiting.used = !(waiting.body.visible = waiting.contact.visible = false)
            continue
          }
          const id = layer.key + '/' + pose.id
          const obj = objects.get(id) || create(id)
          obj.used = true
          pose.left = layer.place.left
          pose.top = layer.place.top
          if (lay(obj, pose, frame)) settling = true
        }
      }
      for (const [id, obj] of objects) {
        if (obj.used) continue
        // On a page the same cards are back as soon as the reader scrolls up:
        // throwing them away would make them blink while they load again.
        if (endless) {
          obj.body.visible = obj.contact.visible = false
          obj.h = null
          continue
        }
        scene.remove(obj.body, obj.contact)
        obj.contact.material.dispose()
        for (const part of [obj.back, obj.front]) {
          part?.material.dispose()
          part?.mesh.customDepthMaterial.dispose()
        }
        objects.delete(id)
      }
      for (const [url, entry] of textures) {
        if (entry.used || endless) continue
        entry.map?.dispose()
        textures.delete(url)
      }
      // Shadows may lag behind a card, but not behind the whole canvas.
      owed = tired && !owed && !resized && !frame.moved
      renderer.shadowMap.needsUpdate = !owed
    } else if (owed) {
      renderer.shadowMap.needsUpdate = true
      owed = false
    }

    const { alive, now } = frame
    const flame = alive ? 1 + 0.022 * Math.sin(now / 173) * Math.sin(now / 97) + 0.018 * Math.sin(now / 411) : 1
    cloth.uniforms.uFlame.value = flame
    dust.mesh.visible = alive
    dust.uniforms.uTime.value = now / 1000
    if (!endless || frame.altar) {
      props.burn(alive ? now / 1000 : 0, flame, camera)
      props.candles.forEach(({ light }, i) => {
        light.getWorldPosition(place)
        cloth.uniforms.uCandles.value[i].set(place.x, place.y, place.z, 1)
        if (backdrop) backdrop.uniforms.uGlow.value[i].set(place.project(camera).x, place.y)
      })
    }
    if (backdrop) {
      backdrop.uniforms.uTime.value = alive ? now / 1000 : 0
      backdrop.uniforms.uFlame.value = flame
      backdrop.uniforms.uLook.value.set(yaw * 2.2, -tilt * 0.55)
    }

    veil.visible = frame.focus > 0.002
    if (veil.visible) {
      const near = distance * 0.8
      place.set(0, 0, -near).applyMatrix4(camera.matrixWorld)
      veil.position.copy(place)
      veil.quaternion.copy(camera.quaternion)
      veil.scale.set(width * 2.4, height * 2.4, 1)
      veil.material.opacity = 0.62 * frame.focus
    }
    renderer.render(scene, camera)
    // With the chest closed there may be no card to wait for.
    if (!ready && [...textures.values()].every(entry => entry.map)) {
      ready = true
      onReady(true)
    }
    return settling
  }

  // Compile every material in the background before the first frame. Doing it
  // while drawing would freeze the page for seconds on a modest device.
  async function prepare() {
    const blank = document.createElement('canvas')
    blank.width = blank.height = 4
    const map = new CanvasTexture(blank)
    map.colorSpace = SRGBColorSpace
    const material = paperMaterial(paperUniforms())
    material.map = map
    const sample = new Mesh(geometry, material)
    sample.receiveShadow = sample.castShadow = true
    const shade = new Mesh(plane, new MeshBasicMaterial({ map: contactMap, transparent: true, depthWrite: false }))
    scene.add(sample, shade)
    veil.visible = props.root.visible = true
    if (chest) chest.root.visible = true
    try { await renderer.compileAsync(scene, camera) } catch { /* It will be compiled when drawn. */ }
    scene.remove(sample, shade)
    // Kept until the end: disposing the last user of a program deletes it.
    samples = [material, shade.material, map]
    return active
  }

  return {
    draw, prepare,
    loaded: urls => urls.every(url => textures.get(url)?.map),
    get slow() { return tired },
    // The last frame still lacks some pixels or its own shadows.
    get soft() { return !!width && (owed || resolution < full(width, height) - 0.001) },
    sharpen() { still = 1 },
    dispose() {
      active = false
      canvas.removeEventListener('webglcontextlost', onLost)
      for (const obj of objects.values()) {
        obj.contact.material.dispose()
        for (const part of [obj.back, obj.front]) {
          part?.material.dispose()
          part?.mesh.customDepthMaterial.dispose()
        }
      }
      textures.forEach(({ map }) => map?.dispose())
      ;[geometry, plane, contactMap, veil.material, cloth, dust, reflections, backdrop, props, chest, ...samples].forEach(item => item?.dispose())
      lamp.dispose()
      renderer.dispose()
    },
  }
}
