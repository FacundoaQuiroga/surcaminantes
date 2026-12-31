// Arquitectura Nuxt 4 inspirada en Sierra Huacha.
// SSR con Node/Nitro; los scripts originales se conservan para las animaciones.
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  runtimeConfig: {
    public: {
      bookingApiBase: '',
      bookingCompanySlug: '',
      bookingEnabled: 'false',
      bookingWebpayEnabled: 'false',
      bookingExperienceLinks: '{}',
      webContentEnabled: 'false',
    },
  },
  devtools: { enabled: false },
  vite: {
    server: {
      // Docker Desktop para macOS: detectar modificaciones en carpetas montadas.
      watch: { usePolling: true, interval: 400 },
      hmr: { host: 'localhost', clientPort: 3000 },
    },
    plugins: [
      {
        name: 'sur-caminantes-legacy-live-reload',
        apply: 'serve',
        configureServer(server) {
          // CSS y JS que viven en public/ no forman parte del grafo de módulos Vue.
          // Vigilarlos explícitamente y recargar la página completa cuando cambien.
          server.watcher.add(['public/styles', 'public/legacy', 'public/assets/js'])
          server.watcher.on('change', (file) => {
            const path = file.replace(/\\/g, '/')
            if (/\/public\/(?:styles|legacy|assets\/js)\//.test(path)) {
              server.ws.send({ type: 'full-reload' })
            }
          })
        },
        handleHotUpdate(ctx) {
          // Los scripts originales de GSAP enlazan listeners al DOM al montar.
          // El HMR parcial de Vue reemplaza nodos sin reinicializar esos listeners.
          // Recargar por completo evita referencias obsoletas durante el desarrollo.
          if (ctx.file.endsWith('.vue')) {
            ctx.server.ws.send({ type: 'full-reload' })
            return []
          }
        },
      },
    ],
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es-CL' },
      meta: [{ name: 'theme-color', content: '#efe3af' }],
      link: [
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/favicon.png' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', sizes: '192x192', href: '/favicon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;600;800&display=swap' },
      ],
    },
  },
  nitro: { preset: 'node-server' },
})
