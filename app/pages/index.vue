<script setup lang="ts">
import { useLegacyScripts } from '~/composables/useLegacyScripts'
import HomeProgressBar from '~/components/home/HomeProgressBar.vue'
import HomeHeader from '~/components/home/HomeHeader.vue'
import Home01Hero from '~/components/home/Home01Hero.vue'
import Home02Mq from '~/components/home/Home02Mq.vue'
import Home03Sec from '~/components/home/Home03Sec.vue'
import Home04Fotografia from '~/components/home/Home04Fotografia.vue'
import Home05Tours from '~/components/home/Home05Tours.vue'
import Home06RiverTeaser from '~/components/home/Home06RiverTeaser.vue'
import Home07Bosque from '~/components/home/Home07Bosque.vue'
import Home08Chap from '~/components/home/Home08Chap.vue'
import Home09Chap from '~/components/home/Home09Chap.vue'
import Home10Momentos from '~/components/home/Home10Momentos.vue'
import Home11Sendero from '~/components/home/Home11Sendero.vue'
import Home12Care from '~/components/home/Home12Care.vue'
import Home13Equipo from '~/components/home/Home13Equipo.vue'
import Home14Preguntas from '~/components/home/Home14Preguntas.vue'
import Home15Planifica from '~/components/home/Home15Planifica.vue'
import Home16Contacto from '~/components/home/Home16Contacto.vue'
import HomeFloatingTools from '~/components/home/HomeFloatingTools.vue'
definePageMeta({ path: "/" })
const webContentEnabled = String(useRuntimeConfig().public.webContentEnabled) === 'true'
const { data: editorial, error: editorialError } = await useAsyncData('home-web-experiences', () =>
  webContentEnabled ? $fetch<{enabled: boolean, experiences: Record<string, unknown>[]}>('/api/web-experiences')
    : Promise.resolve({ enabled: false, experiences: [] })
)
const cmsTours = computed(() => webContentEnabled ? editorial.value?.experiences || [] : null)
// Evita restauraciones de scroll incorrectas de Firefox al refrescar la portada.
// Si hay un ancla (por ejemplo #tours), se respeta esa sección.
onMounted(() => {
  if (!import.meta.client) return
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  const restore = () => {
    const hash = window.location.hash
    let target: HTMLElement | null = null
    if (hash) {
      try { target = document.getElementById(decodeURIComponent(hash.slice(1))) }
      catch { target = document.getElementById(hash.slice(1)) }
    }
    const top = target
      ? Math.max(0, target.getBoundingClientRect().top + window.scrollY - 90)
      : 0
    const previous = document.documentElement.style.scrollBehavior
    document.documentElement.style.scrollBehavior = 'auto'
    window.scrollTo(0, top)
    document.documentElement.style.scrollBehavior = previous
  }
  requestAnimationFrame(() => requestAnimationFrame(restore))
  if (document.readyState !== 'complete') {
    window.addEventListener('load', restore, { once: true })
  }
})
useHead({
  "title": "Sur Caminantes | Caminatas y experiencias en Futaleufú, Patagonia",
  "meta": [
    {
      "name": "description",
      "content": "Descubre qué hacer en Futaleufú, Patagonia chilena: caminatas guiadas, senderos, bosques, aves y panoramas para complementar tu viaje de rafting. Conoce Sur Caminantes."
    },
    {
      "name": "theme-color",
      "content": "#f9f2e3"
    },
    {
      "property": "og:type",
      "content": "website"
    },
    {
      "property": "og:title",
      "content": "Sur Caminantes | Futaleufú, Patagonia"
    },
    {
      "property": "og:description",
      "content": "Caminatas guiadas por gente local, naturaleza e historias de Futaleufú. Descubre la Patagonia a pie."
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
      "innerHTML": "{\"@context\": \"https://schema.org\", \"@type\": \"Organization\", \"name\": \"Sur Caminantes\", \"description\": \"Experiencias de caminatas, naturaleza y conocimiento local en Futaleufú, Patagonia chilena.\", \"areaServed\": {\"@type\": \"Place\", \"name\": \"Futaleufú, Región de Los Lagos, Chile\"}, \"knowsAbout\": [\"Caminatas en Futaleufú\", \"Senderismo en Patagonia chilena\", \"Observación de naturaleza\", \"Turismo local en Futaleufú\"]}"
    }
  ],
  "link": [
    {
      "rel": "stylesheet",
      "href": "/styles/index.css"
    }
  ]
})
useLegacyScripts([
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js",
  "/assets/js/site-config.js",
  "/legacy/index-01.js",
  "/legacy/index-02.js",
  "/legacy/index-03.js",
  "/legacy/index-05.js"
])
</script>
<template>
  <HomeProgressBar />
  <HomeHeader />
  <main>
    <Home01Hero />
    <Home02Mq />
    <Home03Sec />
    <Home05Tours :cms-tours="cmsTours" :cms-error="!!editorialError" />
    <Home04Fotografia />
    <Home06RiverTeaser />
    <Home07Bosque />
    <Home08Chap />
    <Home09Chap />
    <Home10Momentos />
    <Home11Sendero />
    <Home12Care />
    <Home13Equipo />
    <Home14Preguntas />
    <Home15Planifica />
    <Home16Contacto />
  </main>
  <HomeFloatingTools />
</template>
