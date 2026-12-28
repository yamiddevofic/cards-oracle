// The loader is plain HTML, written by scripts/loader.mjs, so that it is there
// before this file. It covers the table until the table has something to show.
export function liftLoader() {
  const loader = document.getElementById('loader')
  if (!loader || 'done' in loader.dataset) return
  loader.dataset.done = ''
  setTimeout(() => loader.remove(), 500)
}
