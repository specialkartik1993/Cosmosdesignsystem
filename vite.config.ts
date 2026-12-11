import { defineConfig, type Plugin } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// Absolute origin of the deployed site (e.g. https://docs.example.com), used for
// og:image / twitter:image so link previews work. Empty = same-origin relative URL.
const siteUrl = (process.env.SITE_URL ?? '').replace(/\/$/, '')

const siteMeta = (): Plugin => ({
  name: 'site-meta',
  transformIndexHtml: (html) => html.split('%SITE_URL%').join(siteUrl),
  generateBundle() {
    // The site is not indexed by default; flip this together with the robots meta in index.html.
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nDisallow: /\n' })
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), siteMeta()],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: parseInt(process.env.PORT || '5173'),
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
