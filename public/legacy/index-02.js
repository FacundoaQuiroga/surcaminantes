
(function(){
 const config=window.SUR_CONFIG||{};
 const w=document.getElementById('floatingWhatsapp'),t=document.getElementById('backToTop');
 if(w){const n=String(config.whatsappNumber||'').replace(/\D/g,'');
   if(n.length>=10){w.href='https://wa.me/'+n+'?text='+encodeURIComponent('Hola Sur Caminantes, quiero consultar por las caminatas y experiencias en Futaleufú.');w.target='_blank';w.rel='noopener noreferrer';}
   else{w.href=location.pathname==='/'||location.pathname.endsWith('index.html')?'#contacto':'/#contacto';w.title='Ir a consultas (WhatsApp pendiente de configurar)';w.setAttribute('aria-label','Ir a consultas: WhatsApp pendiente de configurar');w.querySelector('.float-label').textContent='CONSULTAS · WHATSAPP PRÓXIMAMENTE';}
 }
 if(t){const refresh=()=>t.classList.toggle('is-visible',window.scrollY>560);window.addEventListener('scroll',refresh,{passive:true});refresh();t.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));}
 const box=document.getElementById('weatherNow');if(box){
   fetch('https://api.open-meteo.com/v1/forecast?latitude=-43.1833&longitude=-71.866&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=America%2FSantiago',{signal:AbortSignal.timeout?AbortSignal.timeout(8500):undefined})
   .then(r=>{if(!r.ok)throw Error('weather');return r.json()}).then(data=>{const c=data.current;if(!c||!Number.isFinite(c.temperature_2m))throw Error('data');const codes=c.weather_code;const desc=codes===0?'Despejado':codes<=3?'Nubosidad variable':codes<=48?'Niebla':codes<=67?'Lluvia':codes<=77?'Nieve':codes<=82?'Chubascos':'Tiempo inestable';box.innerHTML='<span class="wx-value">'+Math.round(c.temperature_2m)+'°C</span><span class="wx-meta">'+desc+' · Viento '+Math.round(c.wind_speed_10m)+' km/h<br>Datos estimados · Open-Meteo · '+c.time.replace('T',' ')+'</span>';})
   .catch(()=>{box.innerHTML='<span class="wx-meta">Consulta el pronóstico antes de salir. El clima cambia rápido en la Patagonia.</span>';});
 }
})();
