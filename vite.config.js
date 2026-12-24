import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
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
