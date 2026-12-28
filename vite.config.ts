import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'prompt',

      injectRegister: 'auto',

      includeAssets: [
        'icons/apple-touch-icon.png',
      ],

      manifest: {
        id: '/',
        name: 'IT Helpdesk Knowledge Base',
        short_name: 'Helpdesk',

        description:
          'IT troubleshooting and knowledge base',

        lang: 'vi',

        start_url: '/',
        scope: '/',

        display: 'standalone',
        orientation: 'portrait-primary',

        theme_color: '#2563eb',
        background_color: '#f1f5f9',

        categories: [
          'productivity',
          'utilities',
          'business',
        ],

        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },

      workbox: {
        cleanupOutdatedCaches: true,

        globPatterns: [
          'index.html',
          'assets/**/*.{js,css,woff,woff2,svg,png,webp,jpg}',
          'icons/*.png',
        ],

        navigateFallback: '/index.html',

        navigateFallbackDenylist: [
          /^\/api(?:[/?]|$)/,
          /^\/admin(?:[/?]|$)/,
        ],

        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin &&
              url.pathname.startsWith('/api/'),

            handler: 'NetworkOnly',

            options: {
              fetchOptions: {
                cache: 'no-store',
              },
            },
          },
        ],
      },

      devOptions: {
        enabled: false,
      },
    }),
  ],

  server: {
    host: '0.0.0.0',

    port: 5174,

    proxy: {
      '/api': {
        target: 'http://127.0.0.1:18085',
        changeOrigin: true,
      },
    },
  },
})