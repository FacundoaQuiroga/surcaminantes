<script setup lang="ts">
import { useLegacyScripts } from '~/composables/useLegacyScripts'
import GuideHeader from '~/components/guide/GuideHeader.vue'
import ActivitiesHero from '~/components/guide/activities/ActivitiesHero.vue'
import ActivitiesContent from '~/components/guide/activities/ActivitiesContent.vue'
import GuideFooter from '~/components/guide/GuideFooter.vue'
import GuideFloatingTools from '~/components/guide/GuideFloatingTools.vue'
definePageMeta({ path: "/que-hacer-en-futaleufu.html" })
useHead({
  "title": "Qué hacer en Futaleufú: caminatas y experiencias locales | Sur Caminantes",
  "meta": [
    {
      "name": "theme-color",
      "content": "#0a0f0e"
    },
    {
      "name": "description",
      "content": "Qué hacer en Futaleufú: Cerro de la Bandera, Sendero Río Espolón, Miradores García, Quila Seca, caminatas nocturnas y naturaleza con Sur Caminantes. Explora nuestras propuestas."
    },
    {
      "property": "og:title",
      "content": "Qué hacer en Futaleufú: caminatas y experiencias locales | Sur Caminantes"
    },
    {
      "property": "og:description",
      "content": "Qué hacer en Futaleufú: Cerro de la Bandera, Sendero Río Espolón, Miradores García, Quila Seca, caminatas nocturnas y naturaleza con Sur Caminantes. Explora nuestras propuestas."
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
      "innerHTML": "{\"@context\": \"https://schema.org\", \"@type\": \"WebPage\", \"name\": \"Qué hacer en Futaleufú\", \"inLanguage\": \"es-CL\", \"about\": {\"@type\": \"Place\", \"name\": \"Futaleufú, Región de Los Lagos, Chile\"}, \"publisher\": {\"@type\": \"Organization\", \"name\": \"Sur Caminantes\"}}"
    }
  ],
  "link": [
    {
      "rel": "stylesheet",
      "href": "/styles/que-hacer-en-futaleufu.css"
    }
  ]
})
useLegacyScripts([
  "/assets/js/site-config.js",
  "/legacy/que-hacer-en-futaleufu-01.js",
  "/legacy/que-hacer-en-futaleufu-02.js",
  "/assets/js/guide-story.js"
])
</script>
<template>
  <GuideHeader />
  <main>
    <ActivitiesHero />
    <ActivitiesContent />
  </main>
  <GuideFooter />
  <GuideFloatingTools />
</template>
