import { defineNuxtModule } from 'nuxt/kit'

export default defineNuxtModule({
  meta: {
    name: 'sur-caminantes-dev-mime'
  },

  setup(_, nuxt) {
    if (!nuxt.options.dev) return

    nuxt.hook('vite:extendConfig', (config) => {
      config.server ??= {}

      config.server.headers = {
        ...config.server.headers,
        'Cache-Control': 'no-store',
        'Vary': 'Accept, Origin, Accept-Encoding'
      }
    })

    console.info(
      '[Sur Caminantes] Cache de modulos Vite ajustada.'
    )
  }
})
