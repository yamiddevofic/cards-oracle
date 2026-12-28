import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import { brand } from '../src/sharing/links.js'

// The same variable font as the site. Its weight is chosen in ctx.font.
GlobalFonts.registerFromPath('node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2', 'Mesa')

const gold = '#ffda96'
const ivory = '#fff4db'
let background, logo
function lines(ctx, text, maxWidth) {
  const result = []
  for (const word of text.split(' ')) {
    const next = result.length ? result.at(-1) + ' ' + word : word
    if (!result.length || ctx.measureText(next).width > maxWidth) result.push(word)
    else result[result.length - 1] = next
  }
  return result
}

function caption(ctx, text, x, y, size, maxWidth) {
  ctx.font = '500 ' + size + 'px Mesa'
  ctx.fillStyle = gold
  ctx.fillText(text, x, y, maxWidth)
}

function title(ctx, text, x, y, size, maxWidth) {
  ctx.font = '700 ' + size + 'px Mesa'
  let rows = lines(ctx, text, maxWidth)
  while (rows.length > 2 && size > 42) {
    size -= 3
    ctx.font = '700 ' + size + 'px Mesa'
    rows = lines(ctx, text, maxWidth)
  }
  ctx.fillStyle = ivory
  rows.forEach((s, i) => ctx.fillText(s, x, y + (i - (rows.length - 1) / 2) * size, maxWidth))
}

function ornament(ctx, x, y) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = gold
  ctx.fillRect(-105, 0, 85, 1)
  ctx.fillRect(20, 0, 85, 1)
  ctx.rotate(Math.PI / 4)
  ctx.fillRect(-5, -5, 10, 10)
  ctx.restore()
}

// These canvases run only at build time (or on demand in the dev server).
// The social crawler gets a regular JPEG without scripts, fonts or user data.
export async function socialImage(page) {
  background ??= await loadImage('scripts/mesa-social.webp')
  logo ??= await loadImage('public/icon-192.png')
  const canvas = createCanvas(1200, 630)
  const ctx = canvas.getContext('2d')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const art = page.card?.image || page.image
  if (art) {
    ctx.drawImage(background, 0, 0, 551, 630, 0, 0, 1200, 630)
    const card = await loadImage('public' + art)
    const scale = Math.min(339 / card.width, 508 / card.height)
    const w = card.width * scale, h = card.height * scale
    ctx.save()
    ctx.translate(914, 315)
    ctx.rotate(.055)
    ctx.shadowColor = '#1e0009'
    ctx.shadowBlur = 36
    ctx.shadowOffsetY = 15
    ctx.fillStyle = gold
    ctx.beginPath()
    ctx.roundRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 16)
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.beginPath()
    ctx.roundRect(-w / 2, -h / 2, w, h, 12)
    ctx.clip()
    ctx.drawImage(card, -w / 2, -h / 2, w, h)
    ctx.restore()
  } else ctx.drawImage(background, 0, 0)
  const x = art ? 375 : 316
  const width = art ? 636 : 514
  ctx.drawImage(logo, x - 49, 91, 98, 98)
  if (page.path === '/') {
    title(ctx, brand, x, 296, 82, width)
    ornament(ctx, x, 381)
    caption(ctx, 'Tarot online gratis', x, 444, 29, width)
  } else {
    caption(ctx, page.label, x, 237, 27, width)
    title(ctx, page.name, x, 348, 62, width)
    ornament(ctx, x, 460)
    title(ctx, brand, x, 513, 34, width)
  }
  return canvas.encode('jpeg', 81)
}
