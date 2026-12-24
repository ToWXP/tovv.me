import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the /docs folder of the main branch, so the build goes there.
export default defineConfig(({ isSsrBuild }) => ({
  base: '/',
  plugins: [react()],
  build: isSsrBuild
    ? { outDir: '.ssr', copyPublicDir: false }
    : { outDir: 'docs', emptyOutDir: true },
}))
