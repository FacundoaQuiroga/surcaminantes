<template>
<section aria-labelledby="tours-title" class="sec idx" id="tours">
<span class="k g">02 — Experiencias y recorridos</span>
<div class="section-head"><h2 class="slab-title" id="tours-title">Elige tu<br/><em>experiencia</em></h2>
<p>Elige cómo quieres descubrir Futaleufú: senderos, naturaleza, calma o historias locales. Te ayudamos a encontrar tu experiencia.</p></div>
<div aria-label="Categorías de experiencias" class="category-grid">
<button aria-pressed="true" class="category-tile is-active" data-category="huellas" type="button"><span class="cat-bg" style="background-image:url('assets/images/user/forest-path.webp')"></span><span class="num">01 / CAMINATAS</span><span><strong>HUELLAS</strong><small>Caminatas del pueblo, rutas rurales y recorridos de mayor exigencia.</small><span class="cat-cta">EXPLORAR RUTAS ↗</span></span></button>
<button aria-pressed="false" class="category-tile" data-category="nocturna" type="button"><span class="cat-bg" style="background-image:url('assets/images/user/owl.webp')"></span><span class="num">02 / OTRA PERSPECTIVA</span><span><strong>NOCTURNA</strong><small>Caminatas al anochecer, historias, estrellas y aves nocturnas.</small><span class="cat-cta">EXPLORAR NOCHES ↗</span></span></button>
<button aria-pressed="false" class="category-tile" data-category="mindfulness" type="button"><span class="cat-bg" style="background-image:url('assets/images/user/pinecones.webp')"></span><span class="num">03 / PAUSA</span><span><strong>MINDFULNESS</strong><small>Baño de bosque y sonoterapia como experiencias de desconexión.</small><span class="cat-cta">EXPLORAR PAUSAS ↗</span></span></button>
<button aria-pressed="false" class="category-tile" data-category="patagonia" type="button"><span class="cat-bg" style="background-image:url('assets/images/user/mountain-walkers.webp')"></span><span class="num">04 / TRADICIÓN</span><span><strong>EXPERIENCIA<br/>PATAGÓNICA</strong><small>Jornadas completas con anfitriones locales y gastronomía tradicional.</small><span class="cat-cta">EXPLORAR JORNADAS ↗</span></span></button>
</div>
<div aria-label="Filtrar experiencias" class="filter-row" role="group">
<button aria-pressed="true" data-filter="huellas" type="button">Huellas</button>
<button aria-pressed="false" data-filter="nocturna" type="button">Nocturna</button>
<button aria-pressed="false" data-filter="mindfulness" type="button">Mindfulness</button>
<button aria-pressed="false" data-filter="patagonia" type="button">Patagónica</button>
<button aria-pressed="false" data-filter="todas" type="button">Ver todas</button>
</div>
<div class="filter-intro"><p id="filterDescription">Senderismo por rutas del pueblo, sectores rurales y travesías de mayor exigencia.</p><span id="filterCount">Rutas de Huellas</span></div>
<div class="list route-grid" id="list"></div><button class="show-more" hidden="" id="showMoreTours" type="button">VER MÁS EXPERIENCIAS ↓</button>
<p class="note">Marcha blanca: valores por persona y fechas propuestas según la planificación de diciembre de 2026 y enero de 2027. Cada salida requiere entre 12 y 18 participantes. Fechas, cupos, tarifas finales, servicios incluidos y realización sujetos a confirmación. *Precios referenciales.</p>
<div class="detail"><p>¿No sabes qué ruta elegir? Podemos orientarte según el tipo de experiencia que buscas. La duración, exigencia y logística se comunicarán para cada salida confirmada.</p><a class="link-arrow" href="#contacto">CONSULTAR UNA SALIDA ↗</a></div>
</section>
</template>
