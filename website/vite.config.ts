/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Pages live at /MM-DD/, so assets need absolute URLs.
export default defineConfig({
  base: '/',
  plugins: [react()],
  test: { include: ['src/**/*.test.ts'] },
})
