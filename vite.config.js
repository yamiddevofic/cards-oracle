import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import sitePlugin from './scripts/site-plugin.mjs'
import { isSecretKey } from './src/cloud/project.js'

// Whatever starts with VITE_ is published inside the page. The secret key of the
// database opens everything to everybody, so nothing is built with it.
const guard = { name: 'clave-publica', configResolved({ env }) {
  if (isSecretKey(env.VITE_SUPABASE_KEY)) throw new Error('VITE_SUPABASE_KEY es la clave secreta. Use la pública (sb_publishable_… o «anon») y cambie la secreta si ya la publicó.')
} }

// https://vite.dev/config/
export default defineConfig({
  appType: 'mpa',
  plugins: [guard, react(), tailwindcss(), sitePlugin()],
  // Without a build every module travels on its own. Having the first ones ready
  // shortens the wait while developing.
  server: { warmup: { clientFiles: ['./src/main.jsx', './src/App.jsx', './src/scene/engine.js', './src/jess/JessPanel.jsx'] } },
  build: {
    manifest: 'oraculo-assets.json',
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Keep deck data cacheable independently of UI and Three.js changes.
          if (id.includes('/src/') && id.endsWith('.json')) return 'decks'
          if (id.endsWith('/kierPlates.js') || id.endsWith('/symbolonPlates.js')) return 'guides'
          if (id.includes('/src/reading/links/') || id.endsWith('/reading/oracle.js')) return 'interpretations'
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
        },
      },
    },
  },
})
