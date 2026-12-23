import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// In development /api calls go through Vite to the backend, so the browser sees one address.
// This matches production and lets the login cookie work without CORS.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: { '/api': 'http://127.0.0.1:5000' },
  },
})
