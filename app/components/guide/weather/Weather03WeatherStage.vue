<template>
<section aria-label="Pronóstico del tiempo en Futaleufú" class="weather-stage">
<div class="weather-panel story-reveal"><span class="eyebrow">EL TIEMPO / FUTALEUFÚ</span><h2>Así está <em>hoy.</em></h2>
<div aria-live="polite" id="weatherCurrent"><p class="weather-fallback">Consultando el clima actual…</p></div>
<p class="weather-detail" id="weatherUpdated">Temperaturas y condiciones estimadas para el pueblo. Las montañas pueden presentar otro tiempo.</p>
</div>
<div class="weather-panel story-reveal"><span class="eyebrow">PARA PLANIFICAR TU SALIDA</span><h2>Próximos <em>7 días.</em></h2>
<div aria-live="polite" class="weather-week" id="weatherWeek"><p class="weather-fallback">Cargando pronóstico…</p></div>
<p class="weather-detail">Desliza los días en el celular. Pronóstico orientativo de Open-Meteo; verifica los avisos oficiales antes de salir.</p>
</div>
</section>
</template>
