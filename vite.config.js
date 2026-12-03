import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.js'),
      name: 'LithaCoffeeLoading',
      fileName: 'litha-coffee-loading',
      formats: ['es', 'umd'],
    },
    target: 'es2020',
    minify: true,
    rollupOptions: { output: { exports: 'named', minify: true } },
    emptyOutDir: true,
  },
  test: {
    environment: 'jsdom',
  },
})
