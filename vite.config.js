import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Dev: forward /api to the Express server (see /server). Set VITE_API_URL to bypass in prod.
    proxy: { '/api': 'http://localhost:5000' },
  },
})
