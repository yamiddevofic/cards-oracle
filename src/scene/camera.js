// One pinhole camera for WebGL and for the DOM. `perspective()` in CSS is the
// same projection, so the buttons stay exactly over the cards they control
// however far the table leans back.
export const degrees = Math.PI / 180
// The field of view is that of somebody looking at a table, about 42 degrees:
// a wider one would twist whatever is near the sides.
export const lensDistance = (width, height) => Math.max(height * 1.85, width * 1.3)

// The reader sits closer to the horizon while choosing and leans over the
// table to read. A tall screen has less room at the sides for perspective.
export const views = {
  setup: { tilt: 36, dolly: 0 },
  mix: { tilt: 34, dolly: 0 },
  ready: { tilt: 34, dolly: 0 },
  cut: { tilt: 32, dolly: 0 },
  pick: { tilt: 26, dolly: 0 },
  deal: { tilt: 15, dolly: 0 },
  read: { tilt: 13, dolly: 0 },
}

// The table stays where it is when a panel opens beside it. Only a new step
// of the reading changes the point of view.
export function viewFor(stage, width, height) {
  const { tilt, dolly } = views[stage] || views.read
  return { tilt: tilt * (width / height < 0.9 ? 0.72 : 1) * degrees, dolly }
}

// The page below the table is the same cloth. This is how the table looks at
// its lower edge, so that the page can go on from there: which point of the
// cloth is under the edge, how many units of cloth fit in one pixel across and
// down, and where they settle once the page is seen from straight above.
export const settle = 420
export function hemline(width, height) {
  const { tilt } = viewFor('setup', width, height)
  const distance = lensDistance(width, height)
  const across = distance * Math.cos(tilt) / (distance * Math.cos(tilt) + height / 2 * Math.sin(tilt))
  return {
    y: -height / 2 * across / Math.cos(tilt), across, down: across ** 2 / Math.cos(tilt),
    end: Math.max(0.5, across - settle * across ** 2 * Math.tan(tilt) / distance),
    eye: [0, -distance * Math.sin(tilt), distance * Math.cos(tilt)],
  }
}

export function boardTransform({ tilt, yaw = 0, dolly = 0 }, distance) {
  return `perspective(${distance.toFixed(2)}px) translateZ(${dolly.toFixed(2)}px) rotateX(${tilt.toFixed(5)}rad) rotateY(${yaw.toFixed(5)}rad)`
}

// The other way round: which point of the table, `h` above the cloth, is seen at
// a point of the screen. It solves the two equations of `project` for x and y.
export function unproject({ x, y }, h, { tilt, yaw = 0, dolly = 0 }, width, height) {
  const distance = lensDistance(width, height)
  const sx = x - width / 2, sy = y - height / 2
  const c = Math.cos(yaw), s = Math.sin(yaw), C = Math.cos(tilt), S = Math.sin(tilt)
  const depth = distance - dolly - h * c * C
  const a = distance * c - sx * s * C, b = sx * S, e = sx * depth - distance * h * s
  const d = distance * s * S - sy * s * C, f = distance * C + sy * S, g = sy * depth + distance * h * c * S
  const area = a * f - b * d
  return { x: width / 2 + (e * f - b * g) / area, y: height / 2 + (a * g - e * d) / area }
}

// Where a point of the table (in layout pixels, `h` above the cloth) lands
// on the screen. Follows the same order as the CSS transform above.
export function project({ x, y, h = 0 }, { tilt, yaw = 0, dolly = 0 }, width, height) {
  const distance = lensDistance(width, height)
  const px = x - width / 2, py = y - height / 2
  const qx = px * Math.cos(yaw) + h * Math.sin(yaw)
  const qz = -px * Math.sin(yaw) + h * Math.cos(yaw)
  const sy = py * Math.cos(tilt) - qz * Math.sin(tilt)
  const sz = py * Math.sin(tilt) + qz * Math.cos(tilt) + dolly
  const scale = distance / (distance - sz)
  return { x: width / 2 + qx * scale, y: height / 2 + sy * scale, scale }
}
