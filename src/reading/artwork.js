const scans = '/images/rws-1909/'

export const isScan = url => url.startsWith(scans)
// The open card of each deck on the table, small (scripts/table-images.mjs).
const small = {
  '/images/marsella/1.jpg': '/images/mazos/marsella.webp',
  '/images/arcana_egipcio_kier/2.jpg': '/images/mazos/egipcio.webp',
  '/images/cartas_angeles/4.jpg': '/images/mazos/angeles.webp',
  '/images/tarot_fenetra/18.webp': '/images/mazos/fenestra.webp',
  '/images/symbolon/2.jpg': '/images/mazos/symbolon.webp',
}
export const preview = url => isScan(url) ? url.replace(scans, scans + 'mini/').replace('.jpeg', '.webp') : small[url] || url

// Commons uses printed titles for the majors and a suit + rank for the minors.
// Local IDs follow the catalogue, where the Fool comes after the World.
const originalNames = [
  '01_Magician', '02_High_Priestess', '03_Empress', '04_Emperor', '05_Hierophant',
  '06_Lovers', '07_Chariot', '08_Strength', '09_Hermit', '10_Wheel_of_Fortune',
  '11_Justice', '12_Hanged_Man', '13_Death', '14_Temperance', '15_Devil', '16_Tower',
  '17_Star', '18_Moon', '19_Sun', '20_Judgement', '21_World', '00_Fool',
  ...['Pentacles', 'Cups', 'Swords', 'Wands'].flatMap(suit =>
    Array.from({ length: 14 }, (_, i) => suit + '_' + String(i + 1).padStart(2, '0'))),
]

export function originalScan(card) {
  if (!isScan(card.image)) return null
  return 'https://commons.wikimedia.org/wiki/File:RWS1909_-_' + originalNames[card.number - 1] + '.jpeg'
}

// Pick one texture per face at rest. Leave headroom for the lift/flip so that
// the animation itself never has to request a series of larger textures.
export function printSize(width) {
  const target = Math.ceil(width * 2)
  return target <= 280 ? Math.max(144, Math.min(280, Math.ceil(target / 32) * 32)) :
    Math.min(812, Math.ceil(target / 64) * 64)
}
