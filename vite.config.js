import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Alamat backend untuk dev server. Dibaca dari .env tanpa awalan VITE_,
  // jadi tidak ikut masuk ke kode browser.
  const target = loadEnv(mode, process.cwd(), '').API_PROXY_TARGET?.trim() || 'http://localhost:8080'
  const backend = { target, changeOrigin: true }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // Path backend dipakai apa adanya: /api/v1/..., /health/..., /uploads/...,
      // /sitemap.xml, dan /feed.xml
      proxy: {
        '/api': backend,
        '/health': backend,
        '/uploads': backend,
        // Di Vercel, keduanya diteruskan oleh middleware.js.
        '/sitemap.xml': backend,
        '/feed.xml': backend,
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.js',
      css: true,
    },
  }
})
