import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icon.svg'],
      manifest: {
        name: 'Kamay Aral',
        short_name: 'Kamay Aral',
        description: 'Interactive Filipino Sign Language Learning App',
        theme_color: '#0038A8',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Serve index.html for all navigation requests (React Router handles routing)
        navigateFallback: '/index.html',
        // Don't intercept Supabase API/Function calls for navigation fallback
        navigateFallbackDenylist: [/\/rest\//, /\/functions\//, /\/auth\//],
        runtimeCaching: [
          // Supabase REST API — network-first so data stays fresh; falls back to cache when offline
          {
            urlPattern: ({ url }) =>
              url.hostname.includes('supabase.co') && url.pathname.startsWith('/rest'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'supabase-api',
              expiration: { maxEntries: 60, maxAgeSeconds: 86400 }, // 24 h
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // Supabase Storage (videos, images) — cache-first; media changes rarely
          {
            urlPattern: ({ url }) =>
              url.hostname.includes('supabase.co') && url.pathname.startsWith('/storage'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'supabase-storage',
              expiration: { maxEntries: 200, maxAgeSeconds: 604800 }, // 7 days
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
