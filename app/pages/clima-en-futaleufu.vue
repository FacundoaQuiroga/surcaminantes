<script setup lang="ts">
import { useLegacyScripts } from '~/composables/useLegacyScripts'
import GuideHeader from '~/components/guide/GuideHeader.vue'
import WeatherHero from '~/components/guide/weather/WeatherHero.vue'
import WeatherContent from '~/components/guide/weather/WeatherContent.vue'
import GuideFooter from '~/components/guide/GuideFooter.vue'
import GuideFloatingTools from '~/components/guide/GuideFloatingTools.vue'
definePageMeta({ path: "/clima-en-futaleufu.html" })
useHead({
  "title": "Clima en Futaleufú: qué ropa llevar y cómo vestirse por capas | Sur Caminantes",
  "meta": [
    {
      "name": "theme-color",
      "content": "#0a0f0e"
    },
    {
      "name": "description",
      "content": "Clima en Futaleufú y qué ropa llevar: primera capa, polar, tercera capa impermeable, calzado, mochila y equipo para caminatas de verano y días fríos."
    },
    {
      "property": "og:title",
      "content": "Clima en Futaleufú: qué ropa llevar y cómo vestirse por capas | Sur Caminantes"
    },
    {
      "property": "og:description",
      "content": "Clima en Futaleufú y qué ropa llevar: primera capa, polar, tercera capa impermeable, calzado, mochila y equipo para caminatas de verano y días fríos."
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
      "innerHTML": "{\"@context\": \"https://schema.org\", \"@type\": \"WebPage\", \"name\": \"Clima en Futaleufú y qué ropa llevar\", \"inLanguage\": \"es-CL\", \"about\": {\"@type\": \"Place\", \"name\": \"Futaleufú, Región de Los Lagos, Chile\"}, \"publisher\": {\"@type\": \"Organization\", \"name\": \"Sur Caminantes\"}}"
    }
  ],
  "link": [
    {
      "rel": "stylesheet",
      "href": "/styles/clima-en-futaleufu.css"
    }
  ]
})
useLegacyScripts([
  "/assets/js/site-config.js",
  "/legacy/clima-en-futaleufu-01.js",
  "/legacy/clima-en-futaleufu-02.js",
  "/assets/js/guide-story.js",
  "/assets/js/weather-week.js"
])
</script>
<template>
  <GuideHeader />
  <main>
    <WeatherHero />
    <WeatherContent />
  </main>
  <GuideFooter />
  <GuideFloatingTools />
</template>
