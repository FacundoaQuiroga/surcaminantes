<script setup lang="ts">
const route = useRoute()
const origin = 'https://surcaminantes.cl'
useHead(() => ({
  link: [{ rel: 'canonical', href: origin + route.path }],
  meta: [
    { property: 'og:url', content: origin + route.path },
    { property: 'og:image', content: 'https://surcaminantes.cl/assets/images/web-optimizadas/Quila%20Seca/_DSC0475.jpg' },
    { property: 'og:image:alt', content: 'Paisaje de Quila Seca, Futaleufú, Patagonia chilena' },
    { name: 'twitter:image', content: 'https://surcaminantes.cl/assets/images/web-optimizadas/Quila%20Seca/_DSC0475.jpg' }
  ]
}))
</script>
<template><NuxtPage /></template>
