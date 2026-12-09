<template>
<section aria-labelledby="team-title" class="sec team team-about" id="equipo">
  <span class="k g">06 — Conócenos</span>
  <div class="team-lead"><h2 id="team-title">Quiénes<br/><em>somos.</em></h2><p>Somos tres integrantes ligados a Futaleufú. Compartimos lo que conocemos del territorio a través del guiado, la organización y la fotografía, cuidando el lugar que habitamos.</p></div>
  <figure class="team-about-visual">
    <img :src="teamArtwork" alt="Presentación del equipo de Sur Caminantes" width="1920" height="1080" loading="lazy" decoding="async"/>
  </figure>
  <div class="team-about-members">
    <div><h3>Marcelo Flores</h3><p>Gestión · organización · guiado</p></div>
    <div><h3>Facundo Quiroga</h3><p>Diseño web · posicionamiento · guiado</p></div>
    <div><h3>Fabián Beltrán</h3><p>Marketing · fotografía · alimentación · guiado</p></div>
  </div>
</section>
</template>

<script setup lang="ts">
// Public assets are served directly, not imported as Vite modules.
const teamArtwork = '/assets/images/fotografias-web/Sur%20Caminantes/Quienes%20somos.svg'
</script>
