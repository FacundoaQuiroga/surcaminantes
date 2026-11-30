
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
const TOUR_PHOTOS = {
 bandera:'assets/images/user/mountain-walkers.webp',
 baeza:'assets/images/user/forest-path.webp',
 azul:'assets/images/user/bridge-photo.webp',
 huemul:'assets/images/user/hillside-photo.webp',
 copa:'assets/images/user/pinecones.webp'
};
const tour = (id,name,cat,tag,price,description,photo,stage='En preparación')=>({id,name,cat,tag,price,description,photo,stage});
const TOURS = [
 tour('bandera','Cerro de la Bandera','huellas','HUELLAS · PUEBLO','$20.000*','Senderos cercanos al pueblo, vistas del valle e interpretación del entorno.','laguna.jpg','Propuesta de marcha blanca'),
 tour('huacha','Sierra Huacha','huellas','HUELLAS · PUEBLO','$30.000*','Recorrido de montaña para ganar altura, observar el paisaje y conocer el territorio.','montanas.jpg','Propuesta de marcha blanca'),
 tour('baeza','Sendero Baeza','huellas','HUELLAS · PUEBLO','$40.000*','Camina entre vegetación nativa y descubre detalles del bosque durante la ruta.','bosque-sesion.jpeg','Propuesta de marcha blanca'),
 tour('sentidos','Sendero de los Sentidos','huellas','HUELLAS · PUEBLO','Por definir','Un acercamiento pausado al paisaje y sus estímulos naturales.','bosque-sesion.jpeg'),
 tour('azul','Senderos El Azul','huellas','HUELLAS · RURAL','$75.000*','Paisajes rurales, senderos y observación de la naturaleza lejos del centro urbano.','rio.jpg','Propuesta de marcha blanca'),
 tour('pioneros','Sendero de Los Pioneros','huellas','HUELLAS · RURAL','$60.000*','Una caminata para acercarse a los caminos y las historias del territorio.','valle.jpg','Propuesta de marcha blanca'),
 tour('quila','Quila Seca','huellas','HUELLAS · RURAL','$150.000*','Ruta rural de mayor intensidad, por confirmar según condiciones de operación.','montanas.jpg','Propuesta de marcha blanca'),
 tour('huemul','Hito del Huemul','huellas','HUELLAS · CATEGORÍA POR REVISAR','$90.000*','Salida de naturaleza y paisajes. Su ubicación en Pueblo o Rural está por resolver.','montanas.jpg'),
 tour('lejano','Sierra La Teta y Laguna Pinilla','huellas','HUELLAS · LEJANO','A medida','Travesías de mayor exigencia que requieren itinerario y preparación específicos.','laguna.jpg','Etapa posterior'),
 tour('terror','Historias al anochecer','nocturna','NOCTURNA · RELATOS','$20.000*','Caminata con narraciones locales y una mirada distinta del entorno nocturno.','valle.jpg','Propuesta de marcha blanca'),
 tour('contemplacion','Contemplación en Copa del Agua','nocturna','NOCTURNA · ESTRELLAS','$20.000*','Mirador y cielo nocturno para contemplar Futaleufú iluminado.','montanas.jpg','Propuesta de marcha blanca'),
 tour('avesnoche','Aves nocturnas','nocturna','NOCTURNA · AVISTAMIENTO','$25.000*','Observación respetuosa del entorno y aprendizaje sobre aves de hábitos nocturnos.','bosque-sesion.jpeg','Propuesta de marcha blanca'),
 tour('entretenimiento','Encuentro en La Isla','nocturna','NOCTURNA · EXPERIENCIA','$50.000*','Una experiencia nocturna en estudio. Requiere definir traslado, seguridad y permisos.','rio-azul.jpg','Etapa posterior'),
 tour('sonoterapia','Sonoterapia en La Isla','mindfulness','MINDFULNESS · SONIDO','Por definir','Una sesión de descanso y escucha, en un entorno natural y con una secuencia guiada.','bosque-sesion.jpeg','Etapa posterior'),
 tour('banobosque','Baño de bosque en El Azul','mindfulness','MINDFULNESS · BOSQUE','Por definir','Recorrido muy pausado para observar, escuchar y disfrutar el bosque sin buscar una meta.','bosque-sesion.jpeg','Etapa posterior'),
 tour('dificultad','La Dificultad · Campo de Jorge','patagonia','EXPERIENCIA PATAGÓNICA','$250.000*','Caminata suave y encuentro gastronómico con tradiciones locales.','valle.jpg','Etapa posterior'),
 tour('isla','Jornada en La Isla','patagonia','EXPERIENCIA PATAGÓNICA','$250.000*','Propuesta de encuentro con anfitriones locales y gastronomía, sujeta a la logística del traslado.','rio-azul.jpg','Etapa posterior')
];
const DESCRIPTIONS = {
 huellas:'Desde paseos tranquilos hasta senderos de montaña. Elige según tu ritmo.',
 nocturna:'Propuestas para ver Futaleufú de noche: estrellas, relatos, entorno y aves nocturnas.',
 mindfulness:'Experiencias pausadas para observar, escuchar y encontrar momentos de tranquilidad en la naturaleza.',
 patagonia:'Jornadas con paisajes, pobladores, gastronomía y saberes locales.',
 todas:'Explora el conjunto de experiencias planteadas para Sur Caminantes.'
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
   bandera:'assets/images/user/mountain-walkers.webp',baeza:'assets/images/user/forest-path.webp',
   azul:'assets/images/user/bridge-photo.webp',huemul:'assets/images/user/hillside-photo.webp',
   copa:'assets/images/user/mountain-walkers.webp',avesnoche:'assets/images/user/owl.webp',
   banobosque:'assets/images/user/forest-path.webp',sonoterapia:'assets/images/user/pinecones.webp'
 };
 const defaults={huellas:'assets/images/user/forest-path.webp',nocturna:'assets/images/user/owl.webp',mindfulness:'assets/images/user/pinecones.webp',patagonia:'assets/images/user/mountain-walkers.webp'};
 TOURS.forEach((t,i)=>{
   const b=document.createElement('button'); b.type='button';b.className='route-card';b.dataset.cat=t.cat;b.dataset.i=i;
   b.setAttribute('aria-label',`Consultar por ${t.name}`);
   const image=document.createElement('img');image.loading='lazy';image.decoding='async';image.src=photos[t.id]||defaults[t.cat];image.alt='Fotografía de naturaleza y experiencias en Futaleufú';
   const content=document.createElement('div');content.className='route-copy';
   const top=document.createElement('span');top.className='route-tag';top.textContent=t.tag.split('·').slice(0,2).join(' · ');
   const h=document.createElement('h3');h.textContent=t.name;
   const desc=document.createElement('p');desc.textContent=t.description;
   const foot=document.createElement('span');foot.className='route-action';foot.textContent='Consultar esta experiencia ↗';
   content.append(top,h,desc,foot); b.append(image,content);b.addEventListener('click',()=>chooseTour(t.id));container.append(b);
 });
 const sel=document.getElementById('inquiryTour');
 TOURS.forEach(t=>{const opt=document.createElement('option');opt.value=t.id;opt.textContent=t.name;sel.append(opt)});
 sel.addEventListener('change',()=>{selectedTour=sel.value});
 const more=document.getElementById('showMoreTours');
 more.addEventListener('click',()=>{expandedTours=true;filterTours(activeCategory)});
}
let activeCategory='huellas',expandedTours=false;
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
 document.getElementById('filterCount').textContent=`${matched.length} recorridos · ${cat==='todas'?'Todas las categorías':({huellas:'Huellas',nocturna:'Nocturna',mindfulness:'Mindfulness',patagonia:'Patagónica'}[cat])}`;
 // El filtro no requiere reubicar secciones fijadas.
}
function initUI(){
 initPhotos();renderTours();filterTours('huellas');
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
