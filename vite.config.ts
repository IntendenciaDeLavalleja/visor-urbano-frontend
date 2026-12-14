import { mkdirSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { loadEnv, type Connect } from 'vite'
import { normalizeApiBase } from './src/urls'

const verification: Connect.NextHandleFunction = (req, _res, next) => {
  if (req.url?.split('?')[0] === '/verificar')
    req.url = req.url.replace('/verificar', '/index.html')
  next()
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_API_BASE_URL')
  const api = normalizeApiBase(
    mode === 'test' ? 'https://api.visor.test/api/v1' : env.VITE_API_BASE_URL,
  )
  const origin = new URL(api).origin
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `connect-src 'self' ${origin}`,
    `img-src 'self' ${origin} blob: data:`,
    `form-action 'self' ${origin}`,
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'none'",
  ].join('; ')
  return {
    appType: 'mpa',
    define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify(api) },
    plugins: [
      react(),
      {
        name: 'visor-estatico',
        configureServer(server) {
          server.middlewares.use(verification)
        },
        configurePreviewServer(server) {
          server.middlewares.use(verification)
        },
        writeBundle() {
          mkdirSync('.build', { recursive: true })
          writeFileSync(
            '.build/visor-csp.conf',
            `add_header Content-Security-Policy "${policy}" always;\n`,
          )
        },
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('/node_modules/leaflet/')) return 'leaflet'
          },
        },
      },
    },
    test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'] },
  }
})
