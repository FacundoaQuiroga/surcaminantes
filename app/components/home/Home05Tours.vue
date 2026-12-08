<template>
<section aria-labelledby="tours-title" class="sec idx" id="tours">
<span class="k g">02 — Experiencias y recorridos</span>
<div class="section-head"><h2 class="slab-title" id="tours-title">Elige tu<br/><em>experiencia</em></h2>
<p>Descubre las siete experiencias de nuestra marcha blanca. Puedes verlas todas o filtrar por Pueblo, Rural y Nocturna.</p></div>
<div aria-label="Categorías de experiencias" class="category-grid">
<button aria-pressed="false" class="category-tile" data-category="pueblo" type="button"><span class="cat-bg" style="background-image:url('/assets/images/user/forest-path.webp')"></span><span class="num">01 / CAMINATAS CERCANAS</span><span><strong>PUEBLO</strong><small>Sendero Río Espolón y Cerro de la Bandera.</small><span class="cat-cta">EXPLORAR CAMINATAS ↗</span></span></button>
<button aria-pressed="false" class="category-tile" data-category="rural" type="button"><span class="cat-bg" style="background-image:url('/assets/images/user/hillside-photo.webp')"></span><span class="num">02 / RECORRIDOS RURALES</span><span><strong>RURAL</strong><small>Miradores García y Quila Seca.</small><span class="cat-cta">EXPLORAR RUTAS ↗</span></span></button>
<button aria-pressed="false" class="category-tile" data-category="nocturna" type="button"><span class="cat-bg" style="background-image:url('/assets/images/user/owl.webp')"></span><span class="num">03 / DESPUÉS DEL ATARDECER</span><span><strong>NOCTURNA</strong><small>Cementerio, Copa del Agua y Cerro de la Bandera nocturno.</small><span class="cat-cta">EXPLORAR NOCHES ↗</span></span></button>
</div>
<div aria-label="Filtrar experiencias" class="filter-row" role="group">
<button aria-pressed="true" data-filter="todas" type="button">Ver todas</button>
<button aria-pressed="false" data-filter="pueblo" type="button">Pueblo</button>
<button aria-pressed="false" data-filter="rural" type="button">Rural</button>
<button aria-pressed="false" data-filter="nocturna" type="button">Nocturna</button>
</div>
<div class="filter-intro"><p id="filterDescription">Las siete experiencias de la marcha blanca, según el calendario del Excel.</p><span id="filterCount">7 recorridos · Todas las experiencias</span></div>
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
