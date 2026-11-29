<script setup lang="ts">
import { useLegacyScripts } from '~/composables/useLegacyScripts'
import GuideHeader from '~/components/guide/GuideHeader.vue'
import ArrivalHero from '~/components/guide/arrival/ArrivalHero.vue'
import ArrivalContent from '~/components/guide/arrival/ArrivalContent.vue'
import GuideFooter from '~/components/guide/GuideFooter.vue'
import GuideFloatingTools from '~/components/guide/GuideFloatingTools.vue'
definePageMeta({ path: "/como-llegar-a-futaleufu.html" })
useHead({
  "title": "Cómo llegar a Futaleufú: Puerto Montt, Chaitén y Coyhaique | Sur Caminantes",
  "meta": [
    {
      "name": "theme-color",
      "content": "#0a0f0e"
    },
    {
      "name": "description",
      "content": "Cómo llegar a Futaleufú desde Puerto Montt, Chaitén, Coyhaique o Argentina: rutas, barcazas, buses, vuelos y consejos para planificar tu viaje a Patagonia."
    },
    {
      "property": "og:title",
      "content": "Cómo llegar a Futaleufú desde Puerto Montt, Chaitén o Argentina | Sur Caminantes"
    },
    {
      "property": "og:description",
      "content": "Cómo llegar a Futaleufú desde Puerto Montt, Chaitén, la Carretera Austral o Argentina. Revisa rutas, conexiones, fronteras y planifica tus caminatas."
    },
    {
      "property": "og:type",
      "content": "article"
    },
    {
      "property": "og:locale",
      "content": "es_CL"
    },
    {
      "property": "og:site_name",
      "content": "Sur Caminantes"
    },
    {
      "name": "twitter:card",
      "content": "summary_large_image"
    }
  ],
  "script": [
    {
      "type": "application/ld+json",
      "innerHTML": "{\"@context\": \"https://schema.org\", \"@graph\": [{\"@type\": \"WebPage\", \"name\": \"Cómo llegar a Futaleufú desde Puerto Montt, Chaitén, Coyhaique y Argentina\", \"inLanguage\": \"es-CL\", \"description\": \"Cómo llegar a Futaleufú desde Puerto Montt, Chaitén, Coyhaique o Argentina: rutas, barcazas, buses, vuelos y consejos para planificar tu viaje a Patagonia.\", \"about\": {\"@type\": \"Place\", \"name\": \"Futaleufú\", \"address\": {\"@type\": \"PostalAddress\", \"addressLocality\": \"Futaleufú\", \"addressRegion\": \"Los Lagos\", \"addressCountry\": \"CL\"}}}, {\"@type\": \"Organization\", \"name\": \"Sur Caminantes\", \"description\": \"Caminatas y experiencias con guías locales en Futaleufú, Chile\"}]}"
    }
  ],
  "link": [
    {
      "rel": "stylesheet",
      "href": "/styles/como-llegar-a-futaleufu.css"
    }
  ]
})
useLegacyScripts([
  "/assets/js/site-config.js",
  "/legacy/como-llegar-a-futaleufu-01.js",
  "/legacy/como-llegar-a-futaleufu-02.js"
])
</script>
<template>
  <GuideHeader />
  <main>
    <ArrivalHero />
    <ArrivalContent />
  </main>
  <GuideFooter />
  <GuideFloatingTools />
</template>
