/* Open-Meteo; no invented weather values, resilient when offline. */
(() => {
 const current=document.getElementById('weatherCurrent');
 const week=document.getElementById('weatherWeek');
 if(!current || !week) return;
 const codeLabel=c=>c===0?'Despejado':c<=3?'Parcialmente nublado':c<=48?'Niebla':c<=57?'Llovizna':c<=67?'Lluvia':c<=77?'Nieve':c<=82?'Chubascos':c<=86?'Nieve intermitente':'Tormenta';
 const icon=c=>{
   const cloud='<path d="M7 18h12a4 4 0 0 0 0-8h-1a6 6 0 0 0-11-1 4.5 4.5 0 0 0 0 9z"/>';
   const sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10 2.1 2.1M19.1 4.9 17 7m-10 10-2.1 2.1"/>';
   const drop='<path d="M8 20l-2 3m8-3-2 3m8-3-2 3"/>';
   const content=c===0?sun:c<=3?sun+cloud:c>=51&&c<=82?cloud+drop:cloud;
   return `<svg aria-hidden="true" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
 };
 const url='https://api.open-meteo.com/v1/forecast?latitude=-43.18&longitude=-71.87&timezone=America%2FSantiago&forecast_days=7&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max';
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
 fetch(url,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('weather unavailable');return r.json()}).then(data=>{
   const c=data.current,d=data.daily;
   if(!c||!d?.time?.length)throw Error('missing data');
   const fmt=n=>Math.round(Number(n));
   current.innerHTML=`<div class="weather-now-main"><span class="weather-temp">${fmt(c.temperature_2m)}°</span><div class="weather-condition">${icon(c.weather_code)}<br>${codeLabel(c.weather_code)}</div></div><div class="weather-meta"><div><small>SENSACIÓN</small>${fmt(c.apparent_temperature)} °C</div><div><small>VIENTO</small>${fmt(c.wind_speed_10m)} km/h</div><div><small>HUMEDAD</small>${fmt(c.relative_humidity_2m)}%</div><div><small>LUGAR</small>Futaleufú, Chile</div></div>`;
   const formatter=new Intl.DateTimeFormat('es-CL',{weekday:'short',timeZone:'UTC'});
   week.innerHTML=d.time.slice(0,7).map((day,i)=>{const c=d.weather_code[i];const dayStr=formatter.format(new Date(day+'T12:00:00Z'));return `<div class="weather-day" title="${codeLabel(c)}"><b>${i===0?'HOY':dayStr.toUpperCase()}</b>${icon(c)}<strong>${fmt(d.temperature_2m_max[i])}° / ${fmt(d.temperature_2m_min[i])}°</strong><small>${fmt(d.precipitation_probability_max[i]||0)}% lluvia</small></div>`}).join('');
   const updated=document.getElementById('weatherUpdated');if(updated)updated.textContent='Pronóstico estimado actualizado al consultar esta página · Fuente: Open-Meteo. No sustituye alertas ni pronósticos específicos de montaña.';
 }).catch(()=>{current.innerHTML='<p class="weather-fallback">No se pudo cargar el clima en vivo. Consulta MeteoChile antes de salir.</p>';week.innerHTML='<p class="weather-fallback">Pronóstico temporalmente no disponible.</p>'}).finally(()=>clearTimeout(timeout));
})();
