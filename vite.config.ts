import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base and hash routes let the same build work on GitHub Pages under any repository name.
export default defineConfig({ base: './', plugins: [react()] })
