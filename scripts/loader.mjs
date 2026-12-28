import { backs } from '../src/reading/backs.js'
import { preview } from '../src/reading/artwork.js'
import { cover } from '../src/reading/covers.js'
import { decks } from '../src/reading/decks.js'

// The first thing the front page paints, before any style sheet or script has
// arrived: the cards of the logo, opening and closing over the red cloth. It
// is as tall as the table, so the page below can already be read, and leaves
// when the table is laid (src/shell/loader.js). If it takes long it says so, and
// if the table never arrives it offers to load it again: nobody is left looking
// at a drawing. All of it is timed by the style sheet, which needs no script.
// Without scripts it is not shown at all.
const style = `html{background:#14080b}body{margin:0}
.loader{position:absolute;inset:0 0 auto;z-index:30;height:100vh;height:100svh;min-height:420px;display:grid;place-content:center;justify-items:center;gap:26px;color:#f8f2ed;background:radial-gradient(ellipse 80% 70% at 50% 58%,#7d0c18,#40070f 58%,#14080b);font:600 1.0625rem/1.4 "Plus Jakarta Sans Variable",system-ui,sans-serif;transition:opacity .4s}
.loader[data-done]{opacity:0;pointer-events:none}
.loader div{display:grid}
.loader p{grid-area:1/1;margin:0;max-width:32ch;text-align:center;text-wrap:balance;animation:loader-out 0s 8s forwards}
.loader p+p{visibility:hidden;animation:loader-in 0s 8s forwards,loader-out 0s 25s forwards}
.loader p+p+p{animation:loader-in 0s 25s forwards}
.loader a{display:inline-block;margin-top:14px;padding:11px 24px;border-radius:24px;background:#f0cd8f;color:#2a1708;text-decoration:none}
.loader svg{grid-area:1/1;width:72px;height:auto;transform-origin:50% 104%;animation:loader-left 1.9s cubic-bezier(.45,0,.25,1) infinite alternate}
.loader svg+svg{animation-name:loader-right}
.loader svg+svg+svg{z-index:1;animation:none}
@keyframes loader-left{0%,12%{transform:rotate(0)}88%,to{transform:rotate(-24deg)}}
@keyframes loader-right{0%,12%{transform:rotate(0)}88%,to{transform:rotate(24deg)}}
@keyframes loader-in{to{visibility:visible}}
@keyframes loader-out{to{visibility:hidden}}
@media (prefers-reduced-motion:reduce){.loader svg{animation:none;transform:rotate(-20deg)}.loader svg+svg{transform:rotate(20deg)}.loader svg+svg+svg{transform:none}}
@media (scripting:none){.loader{display:none}}`

// Three separate drawings: the browser can keep them moving by itself while
// the page is busy with the scene.
const card = (moon = '') => `<svg viewBox="0 0 69 111" aria-hidden="true"><rect x="1.5" y="1.5" width="66" height="108" rx="8" fill="#5c0817" stroke="#e8b566" stroke-width="3"/><rect x="8.5" y="8.5" width="52" height="94" rx="4" fill="none" stroke="#e8b566" stroke-opacity=".45"/>${moon}</svg>`
const moon = '<path fill="#ffdb87" d="M36 38a18 18 0 1 0 14 28A16 16 0 0 1 36 38Z"/><path fill="#fff1bf" d="M44 39q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10Z"/>'

export const loader = `<div class="loader" id="loader" role="status" data-nosnippet>
    <div>${card()}${card()}${card(moon)}</div>
    <div><p>Preparando la mesa…</p><p>Está tardando más de lo normal. Puede ser su conexión; sigo intentando.</p><p>La mesa no terminó de cargar. Revise su conexión.<br><a href="/">Volver a cargar</a></p></div>
  </div>`

// What the first table draws. Asked for from the start, instead of after the
// application, the 3D engine and its materials. A dense desktop screen takes
// the full covers, so the small ones would be wasted there.
const image = (href, media) => `<link rel="preload" as="image" href="${href}"${media ? ` media="${media}"` : ''}>`
export const head = [`<style>${style}</style>`,
  ...[...new Set(Object.values(backs))].map(url => image(url)),
  ...Object.keys(decks).map(key => image(preview(cover(key)), '(max-width: 480px), (max-resolution: 1.4dppx)')),
].join('\n    ')
