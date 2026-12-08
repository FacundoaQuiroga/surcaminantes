<template>
<section aria-labelledby="tours-title" class="sec idx" id="tours">
<span class="k g">02 — Experiencias y recorridos</span>
<div class="section-head"><h2 class="slab-title" id="tours-title">Elige tu<br/><em>experiencia</em></h2>
<p>Conoce las caminatas rurales, los senderos cercanos al pueblo y las salidas nocturnas de nuestra marcha blanca.</p></div>
<div aria-label="Categorías de experiencias" class="category-grid">
<button aria-pressed="true" class="category-tile is-active" data-category="pueblo" type="button"><span class="cat-bg" style="background-image:url('/assets/images/user/forest-path.webp')"></span><span class="num">01 / CAMINATAS CERCANAS</span><span><strong>PUEBLO</strong><small>Sendero Río Espolón y Cerro de la Bandera.</small><span class="cat-cta">EXPLORAR CAMINATAS ↗</span></span></button>
<button aria-pressed="false" class="category-tile" data-category="rural" type="button"><span class="cat-bg" style="background-image:url('/assets/images/user/hillside-photo.webp')"></span><span class="num">02 / RECORRIDOS RURALES</span><span><strong>RURAL</strong><small>Miradores García y Quila Seca.</small><span class="cat-cta">EXPLORAR RUTAS ↗</span></span></button>
<button aria-pressed="false" class="category-tile" data-category="nocturna" type="button"><span class="cat-bg" style="background-image:url('/assets/images/user/owl.webp')"></span><span class="num">03 / DESPUÉS DEL ATARDECER</span><span><strong>NOCTURNA</strong><small>Cementerio, Copa del Agua y Cerro de la Bandera nocturno.</small><span class="cat-cta">EXPLORAR NOCHES ↗</span></span></button>
</div>
<div aria-label="Filtrar experiencias" class="filter-row" role="group">
<button aria-pressed="true" data-filter="pueblo" type="button">Pueblo</button>
<button aria-pressed="false" data-filter="rural" type="button">Rural</button>
<button aria-pressed="false" data-filter="nocturna" type="button">Nocturna</button>
<button aria-pressed="false" data-filter="todas" type="button">Ver todas</button>
</div>
<div class="filter-intro"><p id="filterDescription">Caminatas cercanas a Futaleufú: Sendero Río Espolón y Cerro de la Bandera.</p><span id="filterCount">Rutas del Pueblo</span></div>
<div class="list route-grid" id="list"></div><button class="show-more" hidden="" id="showMoreTours" type="button">VER MÁS EXPERIENCIAS ↓</button>
<p class="note">Marcha blanca: valores por persona y fechas propuestas según la planificación de diciembre de 2026 y enero de 2027. Cada salida requiere entre 12 y 18 participantes. Fechas, cupos, tarifas finales, servicios incluidos y realización sujetos a confirmación. *Precios referenciales.</p>
<div class="detail"><p>¿No sabes qué ruta elegir? Podemos orientarte según el tipo de experiencia que buscas. La duración, exigencia y logística se comunicarán para cada salida confirmada.</p><a class="link-arrow" href="#contacto">CONSULTAR UNA SALIDA ↗</a></div>
</section>
</template>
