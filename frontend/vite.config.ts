import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Ecoute sur toutes les interfaces : sans ça Vite ne bind que ::1 et
    // le site est inaccessible depuis l'IP Tailscale (100.x.x.x).
    host: true,
    // Hotes acceptes par le host check de Vite (sinon 403 "Blocked request").
    // .ts.net     : HTTPS Tailscale (tailscale serve)
    // .trycloudflare.com : tunnel temporaire, si reutilise
    allowedHosts: ['.ts.net', '.trycloudflare.com'],
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
