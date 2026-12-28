import { brand, origin } from './links.js'
import { preview } from '../reading/artwork.js'

async function load(src) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

function place(ctx, image, x, y, maxWidth, maxHeight, inverted) {
  const scale = Math.min(maxWidth / image.naturalWidth, maxHeight / image.naturalHeight)
  const w = image.naturalWidth * scale
  const h = image.naturalHeight * scale
  ctx.save()
  ctx.translate(x, y)
  if (inverted) ctx.rotate(Math.PI)
  ctx.drawImage(image, -w / 2, -h / 2, w, h)
  ctx.restore()
}

async function drawCards(ctx, cards) {
  const detail = cards.length <= 11
  const images = await Promise.all(cards.map(({ image }) => load(detail ? image : preview(image))))
  const columns = 1 + 2 * Math.max(...cards.map(c => Math.abs(c.point[0])))
  const rows = 1 + 2 * Math.max(...cards.map(c => Math.abs(c.point[1])))
  const width = 910 / columns
  const height = 750 / rows
  const label = detail ? Math.min(36, Math.round(width / 7)) : 0
  const art = Math.min(height * .94 - label * 1.7, width * 1.53)
  ctx.font = '500 ' + label + 'px "Plus Jakarta Sans Variable", sans-serif'
  for (const [i, { point, position, inverted }] of cards.entries()) {
    const x = 540 + width * point[0]
    const y = 709 + height * point[1] - label * .8
    place(ctx, images[i], x, y, width * .91, art, inverted)
    if (detail) ctx.fillText(position, x, y + art / 2 + label, width * .94)
  }
}

function wrap(ctx, text, width) {
  const lines = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      if (line && ctx.measureText(line + ' ' + word).width > width) {
        lines.push(line)
        line = ''
      }
      line += (line ? ' ' : '') + word
    }
    lines.push(line)
  }
  return lines
}

function drawText(ctx, text, start) {
  let size = 68
  let lines
  do {
    ctx.font = '700 ' + size + 'px "Plus Jakarta Sans Variable", sans-serif'
    lines = wrap(ctx, text, 850)
    if (lines.length * size * 1.17 <= 1090 - start) break
    size -= 2
  } while (size >= 32)
  if (size < 32) throw new Error('Fragmento demasiado largo')
  const middle = (start + 1090) / 2
  lines.forEach((line, i) => ctx.fillText(line, 540, middle + (i - (lines.length - 1) / 2) * size * 1.17, 850))
}

// Render locally, even offline. Never send selected text to an image service.
export async function downloadQuote(text, item) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  const [mark] = await Promise.all([load(item.image || '/icon-192.png'),
    document.fonts.load('700 64px "Plus Jakarta Sans Variable"')])
  const bg = ctx.createRadialGradient(500, 420, 0, 540, 620, 880)
  bg.addColorStop(0, '#5d1420')
  bg.addColorStop(1, '#16090c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#d7ab68'
  ctx.lineWidth = 2
  ctx.strokeRect(46, 46, 988, 1258)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const h = item.image ? 230 : 124
  place(ctx, mark, 540, 104 + h / 2, 270, h, item.inverted)
  const start = 195 + h
  ctx.fillStyle = '#ffdc97'
  ctx.font = '500 32px "Plus Jakarta Sans Variable", sans-serif'
  ctx.fillText(item.title, 540, start - 33, 860)
  ctx.fillStyle = '#fff5df'
  if (item.draw) await drawCards(ctx, item.draw)
  else drawText(ctx, text, start)
  ctx.font = '700 46px "Plus Jakarta Sans Variable", sans-serif'
  ctx.fillText(brand, 540, 1174)
  ctx.fillStyle = '#ffdc97'
  ctx.font = '500 26px "Plus Jakarta Sans Variable", sans-serif'
  ctx.fillText(new URL(origin).hostname, 540, 1233)
  const link = document.createElement('a')
  link.download = 'la-mesa-roja.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}
