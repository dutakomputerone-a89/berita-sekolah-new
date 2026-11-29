import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// cPanel: output is pure static HTML/CSS/JS. Keep base '/' for a domain root.
// If deployed in a subfolder, set base to './' AND update router basename + .htaccess RewriteBase.
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
