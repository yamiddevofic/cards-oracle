import { createCanvas, loadImage } from '@napi-rs/canvas'
import { mkdir, writeFile } from 'node:fs/promises'

// The first table shows seven backs and seven open cards at once. The scans
// are far larger than anything drawn there, so it uses these light copies:
// backs already cut to the card, at the largest size the scene ever prints.
const back = 560, cover = 280
const dorsos = 'public/images/dorsos/'
const jobs = [
  [dorsos + 'rider-waite.jpg', dorsos + 'rider-waite.webp', back],
  [dorsos + 'angeles.jpg', dorsos + 'angeles.webp', back, [443, 14, 413, 768]],
  [dorsos + 'fuentes-y-jimenez.jpg', dorsos + 'fuentes-y-jimenez.webp', back, [805, 8, 388, 602]],
  ['public/images/arcana_egipcio_kier/2.jpg', 'public/images/mazos/egipcio.webp', cover],
  ['public/images/cartas_angeles/4.jpg', 'public/images/mazos/angeles.webp', cover],
  ['public/images/tarot_fenetra/18.webp', 'public/images/mazos/fenestra.webp', cover],
  ['public/images/symbolon/2.jpg', 'public/images/mazos/symbolon.webp', cover],
]

await mkdir('public/images/mazos', { recursive: true })
for (const [from, to, limit, region] of jobs) {
  let source = await loadImage(from)
  let [x, y, w, h] = region || [0, 0, source.width, source.height]
  const width = Math.min(limit, w), height = Math.round(h * width / w)
  // Halving first keeps the fine lines of the engraving.
  while (true) {
    const last = w < width * 2
    const [tw, th] = last ? [width, height] : [Math.round(w / 2), Math.round(h / 2)]
    const canvas = createCanvas(tw, th)
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(source, x, y, w, h, 0, 0, tw, th)
    source = canvas
    ;[x, y, w, h] = [0, 0, tw, th]
    if (last) break
  }
  const data = await source.encode('webp', 78)
  await writeFile(to, data)
  console.log(to, width + '×' + height, Math.round(data.length / 1024) + ' KB')
}
