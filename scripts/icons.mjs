import { createCanvas, loadImage } from '@napi-rs/canvas'
import { readFile, writeFile } from 'node:fs/promises'

const svg = await readFile('public/favicon.svg', 'utf8')
for (const [name, size] of [['favicon-96', 96], ['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]]) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')
  if (name === 'apple-touch-icon') {
    ctx.fillStyle = '#510714'
    ctx.fillRect(0, 0, size, size)
  }
  const source = svg.replace('width="96" height="96"', `width="${size}" height="${size}"`)
  ctx.drawImage(await loadImage(Buffer.from(source)), 0, 0, size, size)
  await writeFile('public/' + name + '.png', await canvas.encode('png'))
}
