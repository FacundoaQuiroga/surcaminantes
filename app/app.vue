<script setup lang="ts">
const route = useRoute()
const origin = 'https://surcaminantes.cl'
const socialImage = origin + '/assets/images/brand/surcaminantes-social.jpg'
useHead(() => ({
  link: [{ rel: 'canonical', href: origin + route.path }],
  meta: [
    { property: 'og:url', content: origin + route.path },
    { property: 'og:image', content: socialImage },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:type', content: 'image/jpeg' },
    { property: 'og:image:alt', content: 'Logo de Sur Caminantes sobre un paisaje de montaña de Futaleufú, Patagonia chilena' },
    { name: 'twitter:image:alt', content: 'Sur Caminantes · Futaleufú, Patagonia chilena' },
    { name: 'twitter:image', content: socialImage }
  ]
}))
</script>
<template><NuxtPage /></template>
