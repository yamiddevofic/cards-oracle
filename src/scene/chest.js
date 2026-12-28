import { BackSide, BoxGeometry, CanvasTexture, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, RepeatWrapping, SphereGeometry, SRGBColorSpace, TorusGeometry } from 'three'
import { inner, rim, wall } from '../reading/deckPlaces'

// The chest where the decks wait. Lengths are in units of a deck's width
// inside it: two piles side by side, lying flat, with a finger of air around
// them. The origin is the middle of its foot, with +y toward the back.
const wide = inner.wide + wall * 2, deep = inner.deep + wall * 2, high = rim
const arch = 0.62

function picture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'))
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 4
  return texture
}

const planks = () => picture(1024, 256, ctx => {
  // Four boards, each one with its own tone and its own grain.
  for (let board = 0; board < 4; board++) {
    const top = board * 64
    ctx.fillStyle = ['#8a4e2b', '#7a4324', '#93552f', '#74401f'][board]
    ctx.fillRect(0, top, 1024, 64)
    for (let i = 0; i < 30; i++) {
      const y = top + 3 + 57 * Math.abs(Math.sin(i * 12.9 + board * 4.1))
      ctx.strokeStyle = i % 3 ? '#3d1d0e44' : '#c07d4d3d'
      ctx.lineWidth = 0.6 + Math.abs(Math.sin(i * 7.7)) * 1.4
      ctx.beginPath()
      ctx.moveTo(0, y)
      for (let x = 0; x <= 1024; x += 32) ctx.lineTo(x, y + 2.4 * Math.sin(x / 512 * Math.PI * 3 + i + board))
      ctx.stroke()
    }
    // The light catches the edge of a board just under the gap.
    ctx.fillStyle = '#1c0b05cc'
    ctx.fillRect(0, top + 61, 1024, 3)
    ctx.fillStyle = '#d9945a40'
    ctx.fillRect(0, top, 1024, 2)
  }
})

// Buttoned velvet. Its shading is painted, as the padding is too fine for the
// lamp: each cushion is lit from above and sinks toward its seams.
const padding = () => picture(256, 256, ctx => {
  const pixels = ctx.createImageData(256, 256)
  const cushion = (x, y) => Math.abs(Math.sin(Math.PI * (x + y)) * Math.sin(Math.PI * (x - y))) ** 0.42
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = x / 128, v = y / 128, i = (y * 256 + x) * 4
    const height = cushion(u, v)
    const light = 0.5 + 0.34 * height + 0.9 * (cushion(u, v + 0.02) - height)
    const button = Math.hypot((u + v) % 1 < 0.5 ? (u + v) % 1 : 1 - (u + v) % 1, (u - v + 4) % 1 < 0.5 ? (u - v + 4) % 1 : 1 - (u - v + 4) % 1)
    const tone = button < 0.075 ? 1.15 - button * 6 : light
    pixels.data[i] = 214 * tone
    pixels.data[i + 1] = 44 * tone
    pixels.data[i + 2] = 58 * tone
    pixels.data[i + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
})

// Every board has the size of its piece: the grain is never stretched.
function board(size) {
  const geometry = new BoxGeometry(...size)
  const { position, normal, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const p = [position.getX(i), position.getY(i), position.getZ(i)]
    const facing = [normal.getX(i), normal.getY(i), normal.getZ(i)].findIndex(n => Math.abs(n) > 0.5)
    const [a, b] = facing === 0 ? [p[1], p[2]] : facing === 1 ? [p[0], p[2]] : [p[0], p[1]]
    uv.setXY(i, a / 2.6 + 0.5, b / 1.5 + 0.02)
  }
  return geometry
}

export function createChest() {
  const root = new Group()
  const lid = new Group()
  const disposable = []
  const keep = item => { disposable.push(item); return item }
  const grain = keep(planks())
  const quilt = keep(padding())
  const wood = keep(new MeshStandardMaterial({ map: grain, roughness: 0.55, envMapIntensity: 0.7, side: DoubleSide }))
  const brass = keep(new MeshStandardMaterial({ color: 0xdba552, metalness: 0.78, roughness: 0.34, envMapIntensity: 1.5, emissive: 0x2e1b06 }))
  // The candles reach into the open chest, so the lining is never a black hole.
  const lining = (repeat, glow) => {
    const map = keep(quilt.clone())
    map.repeat.set(...repeat)
    return keep(new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.85, envMapIntensity: 0.3, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow }))
  }
  const seat = lining([3.6, 1.2], 0.06), sides = lining([3.6, 1.1], 0.05), ends = lining([1.2, 1.1], 0.05), roof = lining([1.6, 3.6], 0.07)
  roof.side = BackSide
  const add = (group, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(keep(geometry), material)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  const box = (group, material, size, x, y, z) => add(group, material === wood ? board(size) : new BoxGeometry(...size), material, x, y, z)
  // Its shade is already in the picture. The lid would leave it all in the dark.
  // The deeper inside, the less light gets there.
  const lined = (mesh, light) => {
    mesh.castShadow = mesh.receiveShadow = false
    const { position } = mesh.geometry.attributes
    const shade = Array.from({ length: position.count }, (_, i) => light(position.getY(i), position.getZ(i))).flatMap(tone => [tone, tone * 0.96, tone * 0.94])
    mesh.geometry.setAttribute('color', new Float32BufferAttribute(shade, 3))
  }
  const depth = (_, z) => 0.62 + 0.7 * z / high

  for (const side of [-1, 1]) {
    box(root, wood, [wide, wall, high], 0, side * (deep - wall) / 2, high / 2)
    box(root, wood, [wall, deep - wall * 2, high], side * (wide - wall) / 2, 0, high / 2)
    lined(box(root, sides, [inner.wide, 0.02, high - 0.05], 0, side * (inner.deep / 2 - 0.01), high / 2), depth)
    lined(box(root, ends, [0.02, inner.deep, high - 0.05], side * (inner.wide / 2 - 0.01), 0, high / 2), depth)
    // A brass lip runs along the mouth.
    box(root, brass, [wide + 0.02, 0.035, 0.035], 0, side * (deep / 2 - 0.012), high)
    box(root, brass, [0.035, deep + 0.02, 0.035], side * (wide / 2 - 0.012), 0, high)
  }
  lined(box(root, seat, [inner.wide, inner.deep, inner.floor], 0, 0, inner.floor / 2 + 0.005), y => y > 0 ? 0.5 : 0.7)
  // A low partition keeps the two piles apart.
  box(root, wood, [0.05, inner.deep, high * 0.62], 0, 0, high * 0.31)
  box(root, brass, [0.055, inner.deep, 0.02], 0, 0, high * 0.62)

  // Straps, corners with their rivets, a plinth and four feet.
  const straps = [-0.3, 0.3].map(x => x * wide)
  const rivet = keep(new SphereGeometry(0.022, 10, 6))
  const nail = (x, y, z) => { const mesh = new Mesh(rivet, brass); mesh.position.set(x, y, z); root.add(mesh) }
  for (const side of [-1, 1]) {
    for (const x of straps) {
      box(root, brass, [0.13, 0.03, high], x, side * (deep / 2 + 0.005), high / 2)
      for (const z of [0.26, high / 2 + 0.06, high - 0.14]) nail(x, side * (deep / 2 + 0.022), z)
    }
    for (const end of [-1, 1]) {
      box(root, brass, [0.17, 0.03, high], end * (wide / 2 - 0.07), side * (deep / 2 + 0.005), high / 2)
      box(root, brass, [0.03, 0.17, high], end * (wide / 2 + 0.005), side * (deep / 2 - 0.07), high / 2)
      for (const z of [0.26, high - 0.14]) nail(end * (wide / 2 - 0.07), side * (deep / 2 + 0.022), z)
      add(root, new SphereGeometry(0.1, 14, 10), brass, end * (wide / 2 - 0.1), side * (deep / 2 - 0.1), 0.05)
    }
    // A ring at each end, to carry it.
    add(root, new TorusGeometry(0.17, 0.025, 8, 24), brass, side * (wide / 2 + 0.05), 0, high * 0.5).rotation.y = Math.PI / 2
  }
  box(root, wood, [wide + 0.12, deep + 0.12, 0.13], 0, 0, 0.115)

  // A barrel lid. It turns on the edge of the back.
  const barrel = (radius, length, open) => new CylinderGeometry(radius, radius, length, 32, 1, open, 0, Math.PI).rotateZ(-Math.PI / 2).rotateX(-Math.PI / 2)
  const shell = (radius, length, material, x = 0, open = false) => {
    const mesh = add(lid, barrel(radius, length, open), material, x, -deep / 2, 0)
    mesh.scale.z = arch
    return mesh
  }
  const staves = shell(deep / 2, wide, wood, 0, true)
  // Its boards go from end to end, following the arch.
  const { uv } = staves.geometry.attributes
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * wide / 2.6, uv.getX(i) * 1.25)
  lined(shell(deep / 2 - wall, inner.wide, roof, 0, true), y => 0.62 - 0.34 * y / deep)
  for (const end of [-1, 1]) {
    shell(deep / 2, wall, wood, end * (wide - wall) / 2)
    shell(deep / 2 + 0.014, 0.1, brass, end * (wide / 2 - 0.04), true)
    box(lid, brass, [0.05, deep, 0.05], end * (wide / 2 - 0.02), -deep / 2, 0.012)
  }
  for (const x of straps) shell(deep / 2 + 0.018, 0.13, brass, x, true)
  box(lid, wood, [wide, wall, 0.07], 0, -deep + wall / 2, 0.035)
  box(lid, wood, [wide, wall, 0.07], 0, -wall / 2, 0.035)
  box(lid, brass, [wide + 0.02, 0.035, 0.05], 0, -deep, 0.012)

  // The hasp comes down from the lid over the lock.
  box(lid, brass, [0.22, 0.05, 0.24], 0, -deep - 0.02, 0)
  box(root, brass, [0.42, 0.05, 0.4], 0, -deep / 2 - 0.02, high - 0.24)
  const dark = keep(new MeshStandardMaterial({ color: 0x1a0a05, roughness: 1, envMapIntensity: 0 }))
  add(root, new CylinderGeometry(0.05, 0.05, 0.03, 16), dark, 0, -deep / 2 - 0.045, high - 0.27)
  box(root, dark, [0.035, 0.03, 0.12], 0, -deep / 2 - 0.045, high - 0.34)
  lid.position.set(0, deep / 2, high + 0.018)
  root.add(lid)
  root.visible = false

  return {
    root,
    // `open` goes from closed to leaning back on its hinges.
    pose(x, y, unit, open, h = 0) {
      root.visible = true
      root.position.set(x, y, h)
      root.scale.setScalar(unit)
      lid.rotation.x = -open * 1.78
    },
    dispose() { disposable.forEach(item => item.dispose()) },
  }
}
