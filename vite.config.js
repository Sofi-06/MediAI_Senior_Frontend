import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Solo para desarrollo: con VITE_DEV_API_PROXY definido y VITE_API_URL=/api, Vite reenvía
  // /api al backend y el navegador no hace una petición de otro origen.
  const { VITE_DEV_API_PROXY: proxyTarget } = loadEnv(mode, '.', 'VITE_')
  return {
    plugins: [react()],
    server: proxyTarget
      ? {
          proxy: {
            '/api': {
              target: proxyTarget,
              changeOrigin: true,
              rewrite: path => path.replace(/^\/api/, '')
            }
          }
        }
      : undefined
  }
})
