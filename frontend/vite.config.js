import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

// The backend port comes from the project's root .env file (PORT), so there is one source of truth.
export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, fileURLToPath(new URL('..', import.meta.url)), '')
  const apiPort = rootEnv.PORT || '3000'
  return {
    plugins: [vue()],
    // `npm run dev:frontend` forwards /api calls to the Express server.
    // In production, Express serves the built files itself, so no proxy is needed.
    server: { proxy: { '/api': `http://localhost:${apiPort}` } },
  }
})
