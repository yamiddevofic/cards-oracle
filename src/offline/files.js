import { decks } from '../reading/decks.js'
import { preview } from '../reading/artwork.js'
import { backs } from '../reading/backs.js'
import { storyPictures } from '../lore/deckStories.js'

// Only static assets from this origin. No settings, questions, history,
// voice input, credentials, provider traffic or external references.
export function tableFiles() {
  const images = Object.values(decks).flat().flatMap(card => [card.image, preview(card.image)])
  return [...new Set(['/index.html', '/favicon.svg', '/favicon-96.png', '/apple-touch-icon.png',
    '/icon-192.png', '/icon-512.png', '/site.webmanifest', '/mesa-roja.webp', '/mesa-roja-vertical.webp',
    '/images/historia/tarocchi-appropriati.webp',
    ...Object.values(backs), ...storyPictures.map(({ src }) => src), ...images])]
}

export function builtFiles(manifest) {
  const files = Object.values(manifest).flatMap(({ file, css = [], assets = [] }) => [file, ...css, ...assets])
  const paths = [...new Set(files.filter(f => /^assets\/[\w.-]+\.(?:js|css|woff2?)$/.test(f)))]
  if (!paths.some(f => f.endsWith('.js')) || !paths.some(f => f.endsWith('.css'))) throw new Error('Falta la aplicación')
  return paths.map(f => '/' + f)
}
