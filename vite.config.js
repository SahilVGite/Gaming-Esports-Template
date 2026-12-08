import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // three.js is ~590 kB by itself; it is code-split and only fetched when a 3D scene mounts
    chunkSizeWarningLimit: 650,
  },
})
