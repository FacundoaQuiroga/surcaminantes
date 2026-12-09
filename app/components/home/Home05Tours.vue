<template>
<section aria-labelledby="tours-title" class="sec idx" id="tours">
<span class="k g">02 — Experiencias y recorridos</span>
<div class="section-head"><h2 class="slab-title" id="tours-title">Elige tu<br/><em>experiencia</em></h2>
<p>Conoce nuestros recorridos de marcha blanca. Puedes explorar las siete experiencias o seleccionar una categoría: Pueblo, Rural y Nocturna.</p></div>
<div aria-label="Filtrar experiencias por tipo de recorrido" class="category-grid">
<button aria-pressed="false" class="category-tile" data-category="pueblo" type="button">
  <span class="cat-bg" style="background-image:url('/assets/images/user/forest-path.webp')"></span>
  <span class="num">01 / CAMINATAS CERCANAS</span>
  <span><strong>PUEBLO</strong><small>Senderos próximos a Futaleufú, para caminar entre paisajes y descubrir historias locales sin grandes traslados.</small><span class="cat-cta">VER RECORRIDOS DEL PUEBLO ↗</span></span>
</button>
<button aria-pressed="false" class="category-tile" data-category="rural" type="button">
  <span class="cat-bg" style="background-image:url('/assets/images/user/hillside-photo.webp')"></span>
  <span class="num">02 / NATURALEZA Y CAMINOS</span>
  <span><strong>RURAL</strong><small>Rutas más apartadas, vistas de montaña y caminos rodeados de bosque nativo; requieren mayor planificación.</small><span class="cat-cta">VER RECORRIDOS RURALES ↗</span></span>
</button>
<button aria-pressed="false" class="category-tile" data-category="nocturna" type="button">
  <span class="cat-bg" style="background-image:url('/assets/images/user/owl.webp')"></span>
  <span class="num">03 / DESPUÉS DEL ATARDECER</span>
  <span><strong>NOCTURNA</strong><small>Caminar con otra perspectiva: relatos, miradores y paisajes nocturnos de la Patagonia.</small><span class="cat-cta">VER RECORRIDOS NOCTURNOS ↗</span></span>
</button>
</div>
<div class="filter-intro" id="tourFilterIntro">
  <div><p id="filterDescription">Conoce las siete experiencias propuestas para nuestra marcha blanca en Futaleufú.</p><span id="filterCount">7 recorridos · Todas las experiencias</span></div>
  <button class="filter-reset" id="resetTours" type="button">VER LOS 7 RECORRIDOS <span aria-hidden="true">↗</span></button>
</div>
<div class="list route-grid" id="list"></div>
<dialog class="tour-dialog" id="tourDialog" aria-labelledby="tourDialogTitle">
  <div class="tour-dialog-panel">
    <button class="tour-dialog-close" id="tourDialogClose" type="button" aria-label="Cerrar ficha de experiencia">✕</button>
    <div class="tour-dialog-overline" id="tourDialogCategory"></div>
    <h3 id="tourDialogTitle"></h3>
    <p class="tour-dialog-lead" id="tourDialogDescription"></p>
    <div class="tour-dialog-facts">
      <div><span>Dificultad</span><strong id="tourDialogDifficulty"></strong></div>
      <div><span>Punto de encuentro propuesto</span><strong id="tourDialogMeeting"></strong></div>
      <div><span>Fechas propuestas</span><strong id="tourDialogDates"></strong></div>
      <div><span>Grupo</span><strong>Cupos limitados · máximo 12 personas</strong></div>
    </div>
    <h4>Postales del territorio</h4>
    <div class="tour-dialog-gallery" id="tourDialogGallery"></div>
    <p class="tour-dialog-disclaimer">Imágenes ilustrativas del territorio, no necesariamente del recorrido. La fotografía de aves es referencial y no garantiza avistamientos. Dificultad, fechas y servicios se confirman con el equipo.</p>
    <div class="tour-dialog-actions">
      <button id="tourDialogWhatsapp" type="button">Consultar por WhatsApp ↗</button>
      <button id="tourDialogEmail" type="button">Consultar por correo ↗</button>
    </div>
    <p class="tour-dialog-disclaimer">Los canales se habilitan cuando se configura el contacto comercial de Sur Caminantes.</p>
  </div>
</dialog>
<p class="note">Marcha blanca: cupos limitados, máximo 12 personas por salida. Fechas y disponibilidad sujetas a confirmación. Consulta por WhatsApp el valor y los servicios incluidos en cada experiencia.</p>
<div class="detail"><p>¿No sabes qué ruta elegir? Podemos orientarte según el tipo de experiencia que buscas. La duración, exigencia y logística se comunicarán para cada salida confirmada.</p><a class="link-arrow" href="#contacto">CONSULTAR UNA SALIDA ↗</a></div>
</section>
</template>
