
/* Fuentes: presentación corporativa 2026. Las tarifas son propuestas, no precios de venta confirmados. */
const PHOTOS = {
 hero: 'assets/images/user/mountain-walkers.webp',
 c1: 'assets/images/user/forest-path.webp',
 c2: 'assets/images/user/owl.webp',
 c3: 'assets/images/user/mountain-walkers.webp'
};
const STORY_PHOTOS = [
 'assets/images/user/forest-path.webp',
 'assets/images/user/bridge-photo.webp',
 'assets/images/user/hillside-photo.webp'
];
const FALLBACK = { hero: PHOTOS.hero, c1: PHOTOS.c1, c2: PHOTOS.c2, c3: PHOTOS.c3 };
// Fuente: hoja "Marcha blanca dic" de Planes Turismo Definitivo ctm(2).xlsx.
// Fechas, precios y cupos son propuestas de marcha blanca, sujetos a confirmación.
// La salida de Quila Seca está programada en el Excel para enero de 2027.
const tour = (id,name,cat,tag,price,description,photo,stage='Marcha blanca',dates=[])=>({
 id,name,cat,tag,price,description,photo,stage,dates
});
const TOURS = [
 // MARCHA BLANCA: 3 guías por salida, mínimo 12 y máximo 18 participantes.
 tour('terror','Historias en el Cementerio','nocturna','NOCTURNA · RELATOS','$25.000*',
  'Caminata nocturna con relatos locales. Inicio en la Plaza de Futaleufú y una pausa junto al Puente Gelvez.','valle.jpg','Marcha blanca · 12 a 18 participantes',['11 dic 2026']),
 tour('espolon','Sendero Río Espolón','pueblo','PUEBLO · SENDERO','$30.000*',
  'Caminata por el sector del Río Espolón, desde el mirador de la población, con una comida preparada durante la jornada.','rio.jpg','Marcha blanca · 12 a 18 participantes',['12 dic 2026','25 dic 2026']),
 tour('garcia','Miradores García','rural','RURAL · MIRADORES','$70.000*',
  'Ruta rural de miradores. Salida desde la Plaza de Futaleufú, con transporte de regreso y tortillas con acompañamientos.','montanas.jpg','Marcha blanca · 12 a 18 participantes',['13 dic 2026','20 dic 2026','27 dic 2026']),
 tour('contemplacion','Contemplación en Copa del Agua','nocturna','NOCTURNA · ESTRELLAS','$30.000*',
  'Caminata nocturna desde Laguna Espejo hacia Copa del Agua, con colación y bebidas calientes.','montanas.jpg','Marcha blanca · 12 a 18 participantes',['18 dic 2026','26 dic 2026']),
 tour('bandera','Cerro de la Bandera','pueblo','PUEBLO · CERRO','$35.000*',
  'Caminata diurna desde el sector del gimnasio escolar de Futaleufú, con vistas del valle y una colación.','laguna.jpg','Marcha blanca · 12 a 18 participantes',['19 dic 2026']),
 tour('bandera_nocturna','Cerro de la Bandera · Nocturna','nocturna','NOCTURNA · CERRO','$30.000*',
  'Salida nocturna desde el sector del gimnasio escolar, con una propuesta de tablas y charcutería.','montanas.jpg','Marcha blanca · 12 a 18 participantes',['26 dic 2026']),
 tour('quila','Quila Seca','rural','RURAL · SENDERO','$200.000*',
  'Ruta rural de mayor intensidad. Punto de encuentro propuesto en Plaza de Futaleufú, Oficina de Turismo.','montanas.jpg','Marcha blanca · 12 a 18 participantes',['1 ene 2027']),


];
const DESCRIPTIONS = {
 pueblo:'Caminatas cercanas a Futaleufú: Sendero Río Espolón y Cerro de la Bandera.',
 rural:'Rutas rurales de marcha blanca: Miradores García y Quila Seca.',
 nocturna:'Salidas nocturnas de marcha blanca: Cementerio, Copa del Agua y Cerro de la Bandera.',
 todas:'Las siete experiencias de la marcha blanca, según el calendario del Excel.'

};
let selectedTour='';
const resolved={...FALLBACK};
const imageLoad=(url,onload,onerror)=>{const img=new Image();img.onload=()=>onload(url);img.onerror=()=>onerror&&onerror();img.src=url;};
function initPhotos(){
 document.querySelectorAll('.ph[data-ph]').forEach(el=>{
  const key=el.dataset.ph,layer=el.querySelector('i'); if(!key||!layer)return;
  layer.style.backgroundImage=`url("${FALLBACK[key]}")`;el.classList.add('has');
 });
 document.querySelectorAll('.story-media').forEach((el,i)=>{el.style.backgroundImage=`url("${STORY_PHOTOS[i]}")`});
 Object.keys(PHOTOS).forEach(key=>imageLoad(PHOTOS[key],url=>{
  resolved[key]=url;
  document.querySelectorAll(`.ph[data-ph="${key}"] i`).forEach(el=>el.style.backgroundImage=`url("${url}")`);
  // Las tres escenas narrativas utilizan una selección independiente de fotografías locales.
  // Sin refresh asíncrono que desplace el scroll.
 }));
}
function renderTours(){
 const container=document.getElementById('list');
 const photos={
   bandera:'assets/images/user/mountain-walkers.webp',
   bandera_nocturna:'assets/images/user/mountain-walkers.webp',
   espolon:'assets/images/user/bridge-photo.webp',
   garcia:'assets/images/user/hillside-photo.webp',
   contemplacion:'assets/images/user/mountain-walkers.webp',
   terror:'assets/images/user/forest-path.webp',
   quila:'assets/images/user/hillside-photo.webp',
  };
 const defaults={pueblo:'assets/images/user/forest-path.webp',rural:'assets/images/user/hillside-photo.webp',nocturna:'assets/images/user/owl.webp'};
 TOURS.forEach((t,i)=>{
   const b=document.createElement('button'); b.type='button';b.className='route-card';b.dataset.cat=t.cat;b.dataset.i=i;
   b.setAttribute('aria-label',`Consultar por ${t.name}`);
   const image=document.createElement('img');image.loading='lazy';image.decoding='async';image.src=photos[t.id]||defaults[t.cat];image.alt='Fotografía de naturaleza y experiencias en Futaleufú';
   const content=document.createElement('div');content.className='route-copy';
   const top=document.createElement('span');top.className='route-tag';top.textContent=t.tag.split('·').slice(0,2).join(' · ');
   const h=document.createElement('h3');h.textContent=t.name;
   const desc=document.createElement('p');desc.textContent=t.description;
   const info=document.createElement('span');info.className='route-info';
   info.textContent=t.price==='Por definir'?'Precio por definir':`Valor propuesto: ${t.price} por persona`;
   const status=document.createElement('span');status.className='route-status';
   status.textContent=t.stage;
   const dates=document.createElement('span');dates.className='route-dates';
   dates.textContent=t.dates.length?`Fechas propuestas: ${t.dates.join(' · ')}`:'Fechas por confirmar';
   const foot=document.createElement('span');foot.className='route-action';foot.textContent='Consultar esta experiencia ↗';
   content.append(top,h,desc,info,status,dates,foot); b.append(image,content);b.addEventListener('click',()=>chooseTour(t.id));container.append(b);
 });
 const sel=document.getElementById('inquiryTour');
 TOURS.forEach(t=>{const opt=document.createElement('option');opt.value=t.id;opt.textContent=t.name;sel.append(opt)});
 sel.addEventListener('change',()=>{selectedTour=sel.value});
 const more=document.getElementById('showMoreTours');
 more.addEventListener('click',()=>{expandedTours=true;filterTours(activeCategory)});
}
let activeCategory='pueblo',expandedTours=false;
function chooseTour(id){selectedTour=id;document.getElementById('inquiryTour').value=id;document.getElementById('contacto').scrollIntoView({behavior:'smooth'});}
function filterTours(cat){
 if(cat!==activeCategory)expandedTours=false; activeCategory=cat;
 const matched=[...document.querySelectorAll('.route-card')].filter(el=>cat==='todas'||el.dataset.cat===cat);
 document.querySelectorAll('.route-card').forEach(el=>{el.hidden=true});
 matched.forEach((el,i)=>{el.hidden=!expandedTours&&i>=6});
 const more=document.getElementById('showMoreTours'); more.hidden=expandedTours||matched.length<=6;
 more.textContent=`VER ${matched.length-6} EXPERIENCIAS MÁS ↓`;
 document.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===cat)));
 document.querySelectorAll('[data-category]').forEach(el=>{const a=el.dataset.category===cat;el.setAttribute('aria-pressed',String(a));el.classList.toggle('is-active',a)});
 document.getElementById('filterDescription').textContent=DESCRIPTIONS[cat];
 document.getElementById('filterCount').textContent=`${matched.length} recorridos · ${cat==='todas'?'Todas las categorías':({pueblo:'Pueblo',rural:'Rural',nocturna:'Nocturna'}[cat])}`;
 // El filtro no requiere reubicar secciones fijadas.
}
function initUI(){
 initPhotos();renderTours();filterTours('pueblo');
 document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>filterTours(btn.dataset.filter)));
 document.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{
  filterTours(btn.dataset.category);document.getElementById('list').scrollIntoView({behavior:'smooth',block:'start'});
 }));
 const menu=document.getElementById('menu'),head=document.getElementById('header');
 menu.addEventListener('click',()=>{const open=head.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open))});
 document.querySelectorAll('#mainnav a').forEach(a=>a.addEventListener('click',()=>{head.classList.remove('is-open');menu.setAttribute('aria-expanded','false')}));
 const mq=document.getElementById('mq');let s='';for(let i=0;i<4;i++)s+='<span>Futaleufú</span><span>Huellas</span><span>Bosque nativo</span><span>Sin pantallas</span><span>Guías locales</span><span>Patagonia</span>';mq.innerHTML=s;
 const ip=document.getElementById('ip');ip.innerHTML=ip.textContent.split(' ').map(w=>`<span class="wd">${w}</span>`).join(' ');
 document.getElementById('copyInquiry').addEventListener('click',async()=>{
  const t=TOURS.find(x=>x.id===document.getElementById('inquiryTour').value);
  const message=`Hola, soy una persona interesada en ${t?'la experiencia '+t.name:'las experiencias de Sur Caminantes'}. ¿Podrían confirmarme fechas, cupos, nivel de dificultad, precio final con impuestos y servicios incluidos? Gracias.`;
  let success=false;
  try{await navigator.clipboard.writeText(message);success=true}catch(e){
   const ta=document.createElement('textarea');ta.value=message;document.body.append(ta);ta.select();success=document.execCommand('copy');ta.remove();
  }
  document.getElementById('feedback').textContent=success?'Mensaje copiado. Ya puedes pegarlo en tu correo o chat.':'No se pudo copiar automáticamente. Prueba con otro navegador.';
 });
}
function initAnimation(){
 const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!window.gsap||!window.ScrollTrigger||RM){
  document.querySelectorAll('.wd').forEach(w=>w.style.opacity=1);
  document.querySelector('.story-scene')?.classList.add('is-on');
  return;
 }
 gsap.registerPlugin(ScrollTrigger);
 let lenis=null;
 // Scroll nativo para evitar saltos por sincronización de Lenis y ScrollTrigger.
 gsap.to('#bar',{scaleX:1,ease:'none',scrollTrigger:{scrub:.2,start:0,end:'max'}});
 /* Hero sin fijaciones: nunca altera la posición del resto de la página. */
 // El texto introductorio es legible desde el principio y no queda a media opacidad.
 gsap.from('.idx h2',{yPercent:28,opacity:0,duration:1,ease:'power4.out',scrollTrigger:{trigger:'.idx h2',start:'top 90%'}});
 /* Las tarjetas mantienen su posición: evitamos superposición con filtros. */
 /* El texto de la promesa se mantiene siempre legible. */
 document.querySelectorAll('.chap').forEach(ch=>{
  const layer=ch.querySelector('.ph>i');
  gsap.fromTo(layer,{yPercent:-10},{yPercent:10,ease:'none',scrollTrigger:{trigger:ch,start:'top bottom',end:'bottom top',scrub:true}});
  gsap.from(ch.querySelector('.ph'),{clipPath:'inset(12% 12% 12% 12% round 14px)',duration:1.2,ease:'power4.out',scrollTrigger:{trigger:ch,start:'top 75%'}});
 });
 gsap.from('.photo-story-head h2,.photo-story-head p',{y:65,opacity:0,duration:1,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'.photo-story',start:'top 75%'}});
 document.querySelectorAll('.photo-card').forEach((card,i)=>{
   const mask=card.querySelector('.photo-mask'),img=card.querySelector('img'),cap=card.querySelector('figcaption');
   gsap.from(mask,{clipPath:i%2?'inset(0 0 100% 0 round 6px)':'inset(0 100% 0 0 round 6px)',duration:1.15,ease:'power3.inOut',scrollTrigger:{trigger:card,start:'top 82%'}});
   gsap.fromTo(img,{scale:1.19},{scale:1.0,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:true}});
   gsap.from(cap,{y:18,opacity:0,duration:.75,scrollTrigger:{trigger:card,start:'top 75%'}});
 });
 gsap.from('.timeline-card',{y:35,opacity:0,duration:.8,stagger:.1,scrollTrigger:{trigger:'.timeline-grid',start:'top 82%'}});
 gsap.from('.team .m',{yPercent:40,opacity:0,stagger:.1,duration:.8,ease:'power3',scrollTrigger:{trigger:'.team',start:'top 74%'}});
 gsap.from('.cta .ln>span',{yPercent:105,stagger:.1,duration:1.3,ease:'power4.out',scrollTrigger:{trigger:'.cta',start:'top 65%'}});
 /* Entrada inmediata, sin contador ni bloqueo de scroll. */

 // Las escenas de Territorio se gestionan por scroll nativo en un único controlador.
 // No usar ScrollTrigger aquí: provocaba cambios de opacidad solapados y textos fantasma.
}
initUI();initAnimation();
