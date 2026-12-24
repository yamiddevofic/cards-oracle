import {
  BufferGeometry, CanvasTexture, DirectionalLight, DoubleSide, Float32BufferAttribute,
  HemisphereLight, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three'
import { ratio } from './layout'
import { backRegion, isBack } from './backs'
import { preview, printSize } from './artwork'

// Bake a very faint tooth and the cut edge into the shared texture once.
// Never sample random numbers during drawing or change the source scans.
let grain
function finishPaper(ctx) {
  if (!grain) {
    grain = document.createElement('canvas')
    grain.width = grain.height = 96
    const paper = grain.getContext('2d')
    const pixels = paper.createImageData(96, 96)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const value = 128 + 127 * Math.sin(i * 17 + Math.sin(i * 7.18) * 49)
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value
      pixels.data[i + 3] = 11
    }
    paper.putImageData(pixels, 0, 0)
  }
  ctx.globalCompositeOperation = 'soft-light'
  ctx.fillStyle = ctx.createPattern(grain, 'repeat')
  ctx.fillRect(0, 0, 480, 816)
  ctx.globalCompositeOperation = 'source-over'
  const rim = ctx.createLinearGradient(0, 0, 240, 816)
  rim.addColorStop(0, '#fff4d4b3')
  rim.addColorStop(0.45, '#ffe7b93d')
  rim.addColorStop(1, '#57371191')
  ctx.lineWidth = 7
  ctx.strokeStyle = rim
  ctx.stroke()
}

function surface(image, resolution = 480, region, blur = 38) {
  const canvas = document.createElement('canvas')
  canvas.width = resolution
  canvas.height = Math.round(resolution * ratio)
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / 480, canvas.height / 816)
  ctx.beginPath()
  const inset = image ? 0 : 45
  ctx.roundRect(inset, inset, 480 - 2 * inset, 816 - 2 * inset, 26)
  if (image) {
    ctx.clip()
    ctx.imageSmoothingQuality = 'high'
    if (region) ctx.drawImage(image, ...region.slice(0, 4), 0, 0, 480, 816)
    else ctx.drawImage(image, 0, 0, 480, 816)
    finishPaper(ctx)
  } else {
    ctx.shadowBlur = blur * resolution / 480
    ctx.shadowColor = '#000'
    ctx.fill()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

// A thin strip around the rounded perimeter, only drawn while turning a
// card. The two flat printed faces still share the same plane.
function paperEdge() {
  const positions = [], indices = []
  const radius = 26 / 480
  for (let corner = 0; corner < 4; corner++) {
    const x = (corner === 0 || corner === 3 ? 1 : -1) * (0.5 - radius)
    const y = (corner < 2 ? 1 : -1) * (ratio / 2 - radius)
    for (let i = 0; i <= 4; i++) {
      const a = (corner + i / 4) * Math.PI / 2
      const px = x + radius * Math.cos(a), py = y + radius * Math.sin(a)
      positions.push(px, py, 0, px, py, -1)
    }
  }
  for (let i = 0; i < positions.length / 3; i += 2) {
    const j = (i + 2) % (positions.length / 3)
    indices.push(i, i + 1, j, j, i + 1, j + 1)
  }
  const edge = new BufferGeometry()
  edge.setAttribute('position', new Float32BufferAttribute(positions, 3))
  edge.setIndex(indices)
  return edge
}

// The DOM buttons remain the hit areas and keyboard controls for both renderers.
export function createTable(canvas, onLost, margin = 0) {
  // Reserve drawing space outside the layout box for raised corners and shadows.
  canvas.style.inset = -margin + 'px'
  canvas.style.width = canvas.style.height = 'calc(100% + ' + (2 * margin) + 'px)'
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 1, 5000)
  const light = new DirectionalLight(0xffecd5, 2.02)
  light.position.set(-0.66, 0.62, 1.4)
  scene.add(light, new HemisphereLight(0xfffaee, 0xdde9f4, 1.72))
  const geometry = new PlaneGeometry(1, ratio)
  const flexible = new PlaneGeometry(1, ratio, 14, 1)
  const vertices = flexible.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    vertices.setZ(i, 0.25 - x * x)
  }
  flexible.computeVertexNormals()
  const edge = paperEdge()
  const edgeMaterial = new MeshBasicMaterial({ color: 0xd6b987, transparent: true, side: DoubleSide, depthWrite: false })
  const shade = new MeshBasicMaterial({ map: surface(null, 240, null, 22), transparent: true, opacity: 0.48, depthWrite: false })
  const soft = new MeshBasicMaterial({ map: surface(null, 240, null, 46), transparent: true, opacity: 0.36, depthWrite: false })
  const textures = new Map()
  const objects = new Map()
  let width, height, distance, active = true
  canvas.addEventListener('webglcontextlost', onLost)

  // Rotate the print in its own plane, keeping the direction of the flip
  // and the lighting fixed. A slow face texture can leave the back on the
  // mesh for a few extra frames, so wait for the actual image to arrive.
  function sizePrint(obj) {
    const { card, size, bend, inverted, url } = obj
    const side = inverted && card.material.map === textures.get(url)?.map ? -size : size
    card.scale.set(side, side, size * (bend || 1))
  }

  function texture(url, size) {
    const resolution = isBack(url) ? 640 : printSize(size)
    const cached = textures.get(url)
    if (!cached || resolution > cached.resolution) {
      const image = new Image()
      const entry = { map: cached?.map, resolution }
      textures.set(url, entry)
      image.onload = () => {
        if (!active || textures.get(url) !== entry) return
        const map = surface(image, Math.min(image.naturalWidth, resolution), backRegion(url))
        entry.map?.dispose()
        entry.map = map
        let changed = false
        for (const obj of objects.values()) {
          if (obj.url === url && obj.active) {
            obj.card.material.map = map
            sizePrint(obj)
            obj.card.visible = true
            changed = true
          }
        }
        if (changed) {
          renderer.render(scene, camera)
          if ([...objects.values()].every(o => !o.active || o.card.visible)) canvas.classList.add('ready')
        }
      }
      image.onerror = () => { if (active && textures.get(url) === entry) onLost() }
      image.src = resolution <= 280 ? preview(url) : url
    }
    return textures.get(url).map
  }

  function draw(items, w, h) {
    const resized = width !== w || height !== h
    if (resized) {
      width = w
      height = h
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(w + 2 * margin, h + 2 * margin, false)
      camera.aspect = (w + 2 * margin) / (h + 2 * margin)
      camera.position.z = distance = (h / 2 + margin) / Math.tan(16 * Math.PI / 180)
      camera.updateProjectionMatrix()
    }
    const used = new Set()
    for (const obj of objects.values()) obj.active = false
    for (const { id, x, y, a, size, flip, url, z, lift, inverted, tilt = 0, bend = 0, opacity = 1, preload, castShadow } of items) {
      if (!opacity) continue
      used.add(url)
      if (preload && !used.has(preload)) {
        used.add(preload)
        texture(preload, size)
      }
      if (!objects.has(id)) {
        const card = new Mesh(geometry, new MeshStandardMaterial({
          transparent: true, depthWrite: false, roughness: 1, metalness: 0,
        }))
        const shadow = new Mesh(geometry, shade)
        objects.set(id, { card, shadow })
        scene.add(card, shadow)
      }
      const obj = objects.get(id)
      obj.active = true
      const { card, shadow } = obj
      // After a resize the first animated frame can still have the old size.
      // Upgrade once at rest, never on every interpolated frame.
      const upgrade = flip === 1 && !lift && printSize(size) > textures.get(url)?.resolution
      if (resized || upgrade || obj.url !== url || !card.visible) {
        obj.url = url
        card.material.map = texture(url, size) || card.material.map
        card.visible = !!card.material.map
      }
      card.material.opacity = opacity
      card.material.color.setScalar(1 + lift * 0.065)
      card.material.emissive.set(0xffd28e).multiplyScalar(lift * 0.008)
      shadow.visible = castShadow ?? (opacity > 0.5 && (items.length < 35 || z >= 100 || z % 5 === 0 || lift > 0.5))
      card.renderOrder = z * 3 + 2
      shadow.renderOrder = z * 3
      const depth = lift * Math.min(34, distance * 0.07)
      const scale = 1 - depth / distance
      card.position.set((x - w / 2) * scale, (h / 2 - y) * scale, depth)
      card.geometry = bend ? flexible : geometry
      // Even at the edge of the table, the face swap occurs edge-on to the camera.
      const turn = Math.sin(flip * Math.PI)
      const angle = (flip > 0.5 ? flip - 1 : flip) * Math.PI - turn * Math.atan2(x - w / 2, distance)
      card.rotation.set(lift * 0.11, tilt + angle, -a, 'ZXY')
      obj.size = size * scale
      obj.inverted = inverted
      obj.bend = bend
      sizePrint(obj)
      if (turn > 0.01) {
        if (!obj.edge) {
          obj.edge = new Mesh(edge, edgeMaterial)
          scene.add(obj.edge)
        }
        obj.edge.visible = true
        obj.edge.position.copy(card.position)
        obj.edge.rotation.copy(card.rotation)
        obj.edge.scale.set(size * scale, size * scale, Math.max(0.85, size * 0.006))
        obj.edge.renderOrder = z * 3 + 1
      } else if (obj.edge) obj.edge.visible = false
      shadow.material = lift > 0.32 ? soft : shade
      shadow.position.set(x - w / 2 + 1 + lift * 4, h / 2 - y - 2.5 - lift * 11, 0)
      shadow.rotation.z = -a
      shadow.scale.set(size * (1.23 + lift * 0.105) * (1 - 0.63 * turn), size * (1.13 + lift * 0.055), 1)
    }
    // The exposed layers of a shuffle change every frame. Reuse their meshes
    // (at most one per card) instead of allocating and disposing in the loop.
    for (const obj of objects.values()) {
      if (obj.active) continue
      obj.card.visible = obj.shadow.visible = false
      if (obj.edge) obj.edge.visible = false
    }
    for (const [url, { map }] of textures) {
      if (!used.has(url)) {
        map?.dispose()
        textures.delete(url)
      }
    }
    renderer.render(scene, camera)
  }

  return {
    draw,
    dispose() {
      active = false
      canvas.removeEventListener('webglcontextlost', onLost)
      objects.forEach(({ card }) => card.material.dispose())
      textures.forEach(({ map }) => map?.dispose())
      geometry.dispose()
      flexible.dispose()
      edge.dispose()
      edgeMaterial.dispose()
      soft.map.dispose()
      soft.dispose()
      shade.map.dispose()
      shade.dispose()
      renderer.dispose()
    },
  }
}
