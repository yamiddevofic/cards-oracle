// Light copies made by scripts/table-images.mjs, already cut to the card where
// the scan had more than one. The originals are kept next to them.
const spanishBack = '/images/dorsos/fuentes-y-jimenez.webp'

export const backs = {
  'rider-waite': '/images/dorsos/rider-waite.webp',
  oraculo: spanishBack,
  egipcio: '/images/dorsos/kier.jpg',
  'baraja-espanola': spanishBack,
  angel: '/images/dorsos/angeles.webp',
  marsella: '/images/dorsos/marsella.svg',
  fenestra: '/images/dorsos/fenestra.jpg',
  symbolon: '/images/dorsos/symbolon.gif',
}

const backUrls = new Set(Object.values(backs))
export const isBack = url => backUrls.has(url)

// Some originals have a margin around the card. The DOM and WebGL use the same
// rectangle from the sheet: x, y, width, height, sheet width, sheet height.
const regions = {
  // Show the gold frame on the table. The library links to the full scan with credits.
  [backs.fenestra]: [10, 6, 163, 305, 184, 320],
  [backs.symbolon]: [1, 1, 93, 146, 97, 150],
  [backs.egipcio]: [2, 2, 107, 214, 111, 218],
}

// A Spanish card is smaller and wider than a tarot one: 61.5 by 95 mm against
// 70 by 120. These are the parts of the common size that it takes on the table.
const spanish = [0.88, 0.8]
const whole = [1, 1]
export const shapeOf = url => url === spanishBack ? spanish : whole

export function backRegion(url) {
  return regions[url]
}

export function backStyle(url) {
  const region = backRegion(url)
  const image = 'url("' + url + '")'
  if (!region) return image + ' center / 100% 100% no-repeat'
  const [x, y, w, h, width, height] = region
  // CSS percentages position the image within the space left after scaling.
  const left = width === w ? 0 : 100 * x / (width - w)
  const top = height === h ? 0 : 100 * y / (height - h)
  return image + ' ' + left + '% ' + top + '% / ' + 100 * width / w + '% ' + 100 * height / h + '% no-repeat'
}
