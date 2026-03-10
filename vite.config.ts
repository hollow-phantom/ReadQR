import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'QR コードリーダー',
        short_name: 'ReadQR',
        description: 'カメラでQRコードを読み取るアプリ',
        theme_color: '#1a73e8',
        background_color: '#f0f0f0',
        display: 'standalone',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: ['unamatively-unmedalled-chanelle.ngrok-free.dev'],
  },
})
