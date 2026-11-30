import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const backend = process.env.VITE_BACKEND_URL || 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': backend, '/oauth2': backend, '/login/oauth2': backend },
  },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.js', globals: true },
})
