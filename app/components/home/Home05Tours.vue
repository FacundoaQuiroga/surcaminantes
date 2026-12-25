<script setup lang="ts">
defineProps<{ cmsTours?: Record<string, unknown>[] | null, cmsError?: boolean }>()
</script>
<template>
<section aria-labelledby="tours-title" class="sec idx" id="tours">

<div class="section-head" id="experiencias"><h2 class="slab-title" id="tours-title">Elige tu<br/><em>experiencia</em></h2>
<p>{{ cmsTours ? 'Explora nuestras experiencias o selecciona una categoría: Pueblo, Rural y Nocturna.' : 'Conoce nuestros recorridos de marcha blanca. Puedes explorar las seis experiencias o seleccionar una categoría: Pueblo, Rural y Nocturna.' }}</p></div>
<div aria-label="Filtrar experiencias por tipo de recorrido" class="category-grid">
<button aria-pressed="false" class="category-tile" data-category="pueblo" type="button">
  <span class="cat-bg" style="background-image:url('/assets/images/web-optimizadas/Cerro%20Bandera/_DSC3888.jpg');background-position:75% 100%;background-size:cover"></span>
  <span class="num">01 / CAMINATAS CERCANAS</span>
  <span><strong>PUEBLO</strong><small>Senderos próximos a Futaleufú, para caminar entre paisajes y descubrir historias locales sin grandes traslados.</small><span class="cat-cta">VER RECORRIDOS DEL PUEBLO ↗</span></span>
</button>
<button aria-pressed="false" class="category-tile" data-category="rural" type="button">
  <span class="cat-bg" style="background-image:url('/assets/images/web-optimizadas/Miradores%20Garc%C3%ADa/_DSC3870.jpg')"></span>
  <span class="num">02 / NATURALEZA Y CAMINOS</span>
  <span><strong>RURAL</strong><small>Rutas más apartadas, vistas de montaña y caminos rodeados de bosque nativo; requieren mayor planificación.</small><span class="cat-cta">VER RECORRIDOS RURALES ↗</span></span>
</button>
<button aria-pressed="false" class="category-tile" data-category="nocturna" type="button">
  <span class="cat-bg" style="background-image:url('/assets/images/web-optimizadas/Fotos%20Nocturnas/_DSC3587.jpg')"></span>
  <span class="num">03 / DESPUÉS DEL ATARDECER</span>
  <span><strong>NOCTURNA</strong><small>Caminar con otra perspectiva: relatos, miradores y paisajes nocturnos de la Patagonia.</small><span class="cat-cta">VER RECORRIDOS NOCTURNOS ↗</span></span>
</button>
</div>
<div class="filter-intro" id="tourFilterIntro">
  <div><p id="filterDescription">Conoce las siete experiencias propuestas para nuestra marcha blanca en Futaleufú.</p><span id="filterCount">6 recorridos · Todas las experiencias</span></div>
  <button class="filter-reset" id="resetTours" type="button">{{ cmsTours ? 'VER TODOS LOS RECORRIDOS' : 'VER LOS 6 RECORRIDOS' }} <span aria-hidden="true">↗</span></button>
</div>
<div class="list route-grid" id="list" :data-web-experiences="cmsTours ? JSON.stringify(cmsTours) : undefined"></div>
<p v-if="cmsError" role="status">No pudimos cargar las experiencias. Consulta disponibilidad directamente con nuestro equipo.</p>
<p v-else-if="cmsTours && !cmsTours.length">Actualmente no hay experiencias publicadas.</p>

<p v-if="!cmsTours" class="note">Marcha blanca: hasta 18 personas por salida. Fechas y disponibilidad sujetas a confirmación. Consulta por WhatsApp o correo electrónico el valor y los servicios incluidos en cada experiencia.</p>
<p v-else class="note">Fechas, cupos y precios sujetos a la disponibilidad de cada salida.</p>
<div class="detail"><p>¿No sabes qué ruta elegir? Podemos orientarte según el tipo de experiencia que buscas. La duración, exigencia y logística se comunicarán para cada salida confirmada.</p><a class="link-arrow" href="#contacto">CONSULTAR UNA SALIDA ↗</a></div>
</section>
</template>

<style>
/* Only editorial cards. Keep the existing static catalogue styling intact. */
.idx .route-card--compact > .cms-card-photo {
  position:relative; overflow:hidden; min-width:0; min-height:0;
  width:100%; height:100%; align-self:stretch;
  --active-card-position:var(--card-position,50% 50%);
  --active-card-zoom:var(--card-zoom,1);
}
.idx .route-card--compact > .cms-card-photo > picture {display:block;width:100%;height:100%;}
.idx .route-card--compact > .cms-card-photo > picture > img {
  position:absolute; inset:0; display:block; width:100%; height:100%;
  min-width:0; min-height:0; object-fit:cover;
  object-position:var(--active-card-position);
  transform-origin:var(--active-card-position);
  transform:scale(var(--active-card-zoom));
  filter:saturate(.95) contrast(1.04);
}
@media(min-width:541px) and (max-width:1150px) {
  .idx .route-card--compact > .cms-card-photo {
    --active-card-position:var(--card-tablet-position,var(--card-position,50% 50%));
    --active-card-zoom:var(--card-tablet-zoom,1);
  }
}
@media(max-width:540px) {
  .idx .route-card--compact > .cms-card-photo {
    flex:none; height:auto; aspect-ratio:16/9;
    --active-card-position:var(--card-mobile-position,var(--card-position,50% 50%));
    --active-card-zoom:var(--card-mobile-zoom,1);
  }
}
</style>
