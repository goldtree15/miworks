import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Windows: IPv4 only (::1 EACCES 회피). Hyper-V 제외 대역(5142–5241) 밖 포트 사용
    host: '127.0.0.1',
    port: 5500,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
    },
  },
})
