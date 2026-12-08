import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Auth service
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
      // Product service (rewritten so browser uses /product-api/v1 → :8082/api/v1)
      '/product-api': {
        target: 'http://localhost:8082',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/product-api/, '/api'),
      },
    },
  },
})
