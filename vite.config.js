import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Alamat backend untuk dev server. Dibaca dari .env tanpa awalan VITE_,
  // jadi tidak ikut masuk ke kode browser.
  const target = loadEnv(mode, process.cwd(), '').API_PROXY_TARGET?.trim() || 'http://localhost:8080'

  // Pesan "http proxy error" bawaan Vite tidak menyebut sebabnya. Bila backend
  // tidak bisa dihubungi, beri tahu alamat yang dicoba, paling sering sekali
  // per 10 detik supaya terminal tidak penuh.
  let warnedAt = 0
  const backend = {
    target,
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('error', () => {
        if (Date.now() - warnedAt < 10_000) return
        warnedAt = Date.now()
        console.warn(
          `\n  Backend tidak bisa dihubungi di ${target}.\n` +
          '  Pastikan backend sudah jalan (docker compose ps) dan portnya sama dengan\n' +
          '  API_PROXY_TARGET di .env frontend (kosong berarti http://localhost:8080).\n',
        )
      })
    },
  }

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
