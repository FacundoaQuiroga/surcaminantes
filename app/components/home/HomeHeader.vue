<script setup lang="ts">
import LanguageSwitcher from '~/components/LanguageSwitcher.vue'
const lang = useState<'es'|'en'>('site-language', () => 'es')
</script>
<template>
<header id="header"><a aria-label="Sur Caminantes, volver al inicio" href="#hero"><img class="sur-header-logo" src="/assets/images/brand/logo-surcaminantes.webp" alt="Sur Caminantes" width="600" height="443" decoding="async"/></a>
<button aria-controls="mainnav" aria-expanded="false" class="mobile-menu" id="menu" type="button">{{ lang === 'en' ? 'MENU ☰' : 'MENÚ ☰' }}</button>
<nav aria-label="Menú principal" class="k" id="mainnav"><a href="#experiencias">{{ lang === 'en' ? 'Experiences' : 'Experiencias' }}</a><a href="que-hacer-en-futaleufu.html">{{ lang === 'en' ? 'Things to do' : 'Qué hacer' }}</a><a href="como-llegar-a-futaleufu.html">{{ lang === 'en' ? 'How to get here' : 'Cómo llegar' }}</a><a href="clima-en-futaleufu.html">{{ lang === 'en' ? 'Weather' : 'Clima' }}</a><a href="#equipo">{{ lang === 'en' ? 'About us' : 'Conócenos' }}</a><LanguageSwitcher /><a class="sur-availability" href="#contacto">{{ lang === 'en' ? 'Check availability' : 'Consultar disponibilidad' }}</a></nav></header>
</template>

<style scoped>
.sur-header-logo{display:block;width:auto;height:54px;max-width:130px;object-fit:contain;flex-shrink:0}
@media(max-width:760px){.sur-header-logo{height:46px}}

header nav .sur-availability{display:inline-flex;align-items:center;justify-content:center;background:#e5a519;color:#3d1e07!important;border:1px solid #e5a519;border-radius:999px;padding:13px 19px;font:800 12px var(--b,Arial,sans-serif);letter-spacing:0;text-transform:none;white-space:nowrap;opacity:1;transition:background .2s,color .2s}
header nav .sur-availability:hover{background:#ffc85e;color:#3d1e07!important}
header nav .sur-availability:focus-visible{outline:2px solid #fff2df;outline-offset:3px}
@media(max-width:1100px){header nav .sur-availability{margin-top:14px;text-align:center;padding:14px 18px;min-height:44px;border:1px solid #e5a519}}
</style>
