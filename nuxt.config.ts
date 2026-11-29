// Arquitectura Nuxt 4 inspirada en Sierra Huacha.
// Renderizado del lado del servidor (SSR) con Node/Nitro, sin API ni base de datos.
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  devtools: { enabled: false },
  // Detectar cambios de VS Code sobre volúmenes Docker Desktop (macOS).
  vite: {
    server: {
      watch: { usePolling: true, interval: 400 },
      hmr: { host: 'localhost', clientPort: 3000 },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es-CL' },
      meta: [{ name: 'theme-color', content: '#efe3af' }],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;600;800&display=swap' },
      ],
    },
  },
  // SSR por Node: evita los conflictos de rutas .html en el prerenderizador
  // de Nitro/unstorage. Las páginas mantienen las URLs .html originales.
  nitro: { preset: 'node-server' },
})
