import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

/** Dev UI port — keep distinct from other local Vite apps (e.g. Bookmite on 5173). */
const DEFAULT_VITE_PORT = 48692
/** Express API / working-files port — proxied as /api from Vite. */
const DEFAULT_API_PORT = 48693

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiPort = env.WORKING_FILES_PORT || String(DEFAULT_API_PORT)
  const vitePort = Number(env.VITE_DEV_PORT || DEFAULT_VITE_PORT)

  return {
    plugins: [react()],
    server: {
      port: vitePort,
      strictPort: true,
      proxy: {
        '/api': `http://localhost:${apiPort}`,
      },
    },
  }
})