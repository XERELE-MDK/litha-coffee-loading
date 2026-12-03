import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Builds the demo page as a static site (any host: GitHub Pages, Netlify, Vercel…).
export default defineConfig({
  root: resolve(import.meta.dirname, 'demo'),
  base: './',
  build: { outDir: resolve(import.meta.dirname, 'demo-dist'), emptyOutDir: true, target: 'es2020' },
})
