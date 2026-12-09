
/* Recorridos de marcha blanca: consultas de disponibilidad por WhatsApp. */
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
// Fechas y cupos sujetos a confirmación; no se muestran precios en el sitio.
// La salida de Quila Seca está programada en el Excel para enero de 2027.
const tour = (id,name,cat,tag,description,photo,dates=[])=>({
 id,name,cat,tag,description,photo,dates
});
const TOURS = [
 tour('terror','Historias en el Cementerio','nocturna','NOCTURNA · RELATOS',
  'Caminata nocturna con relatos locales. Inicio en la Plaza de Futaleufú y una pausa junto al Puente Gelvez.','valle.jpg',['11 dic 2026']),
 tour('espolon','Sendero Río Espolón','pueblo','PUEBLO · SENDERO',
  'Caminata por el sector del Río Espolón, desde el mirador de la población, con una comida preparada durante la jornada.','rio.jpg',['12 dic 2026','25 dic 2026']),
 tour('garcia','Miradores García','rural','RURAL · MIRADORES',
  'Ruta rural de miradores. Salida desde la Plaza de Futaleufú, con transporte de regreso y tortillas con acompañamientos.','montanas.jpg',['13 dic 2026','20 dic 2026','27 dic 2026']),
 tour('contemplacion','Copa del Agua · Nocturna','nocturna','NOCTURNA · MIRADOR',
  'Caminata nocturna desde Laguna Espejo hacia Copa del Agua, con colación y bebidas calientes.','montanas.jpg',['18 dic 2026','26 dic 2026']),
 tour('bandera','Cerro de la Bandera','pueblo','PUEBLO · CERRO',
  'Caminata diurna desde el sector del gimnasio escolar de Futaleufú, con vistas del valle y una colación.','laguna.jpg',['19 dic 2026']),
 tour('bandera_nocturna','Cerro de la Bandera · Nocturna','nocturna','NOCTURNA · CERRO',
  'Salida nocturna desde el sector del gimnasio escolar, con una propuesta de tablas y charcutería.','montanas.jpg',['26 dic 2026']),
 tour('quila','Quila Seca','rural','RURAL · SENDERO',
  'Ruta rural de mayor intensidad. Punto de encuentro propuesto en Plaza de Futaleufú, Oficina de Turismo.','montanas.jpg',['1 ene 2027'])
];
const DESCRIPTIONS = {
 pueblo:'Senderos próximos al pueblo, para conocer sus paisajes e historias caminando.',
 rural:'Rutas de bosque y montaña en sectores apartados, para vivir una jornada de exploración.',
 nocturna:'Recorridos al anochecer para descubrir relatos, miradores y otra mirada de Futaleufú.',
 todas:'Conoce las siete experiencias propuestas para nuestra marcha blanca en Futaleufú.'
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
const TOUR_MEDIA = {
 bandera:['/assets/images/user/mountain-walkers.webp','/assets/images/user/forest-path.webp','/assets/images/user/owl.webp'],
 bandera_nocturna:['/assets/images/user/mountain-walkers.webp','/assets/images/user/hillside-photo.webp','/assets/images/user/owl.webp'],
 espolon:['/assets/images/user/bridge-photo.webp','/assets/images/user/forest-path.webp','/assets/images/user/owl.webp'],
 garcia:['/assets/images/user/hillside-photo.webp','/assets/images/user/mountain-walkers.webp','/assets/images/user/owl.webp'],
 contemplacion:['/assets/images/user/mountain-walkers.webp','/assets/images/user/hillside-photo.webp','/assets/images/user/owl.webp'],
 terror:['/assets/images/user/forest-path.webp','/assets/images/user/bridge-photo.webp','/assets/images/user/owl.webp'],
 quila:['/assets/images/user/hillside-photo.webp','/assets/images/user/forest-path.webp','/assets/images/user/owl.webp']
};
const TOUR_SUMMARIES = {
 terror:'Relatos locales bajo el cielo nocturno.',
 espolon:'Senderos, río y sabores del territorio.',
 garcia:'Miradores y paisaje rural de Futaleufú.',
 contemplacion:'Una mirada nocturna desde el mirador.',
 bandera:'Una caminata para mirar el valle desde arriba.',
 bandera_nocturna:'Cerro de la Bandera al anochecer.',
 quila:'Una ruta rural de mayor intensidad.'
};
const TOUR_MEETING = {
 terror:'Plaza de Futaleufú',
 espolon:'Mirador de la población',
 garcia:'Plaza de Futaleufú',
 contemplacion:'Laguna Espejo',
 bandera:'Exterior del gimnasio escolar de Futaleufú',
 bandera_nocturna:'Exterior del gimnasio escolar de Futaleufú',
 quila:'Plaza de Futaleufú · Oficina de Turismo'
};
let lastTourTrigger=null;
function makeTourText(tag,cls,value){
 const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=value;return el;
}
function renderTours(){
 const container=document.getElementById('list');
 TOURS.forEach(t=>{
   const card=document.createElement('article');
   card.className='route-card route-card--compact';card.dataset.cat=t.cat;
   const image=document.createElement('img');image.loading='lazy';image.decoding='async';
   image.src=TOUR_MEDIA[t.id][0];image.alt='Paisaje de Futaleufú (fotografía ilustrativa)';
   const content=document.createElement('div');content.className='route-copy';
   const tag=makeTourText('span','route-tag',t.tag);
   const name=makeTourText('h3','',t.name);
   const summary=makeTourText('p','route-teaser',TOUR_SUMMARIES[t.id]);
   const label=makeTourText('span','route-status','Cupos limitados · máximo 12 personas');
   const open=document.createElement('button');open.type='button';open.className='route-open';
   open.setAttribute('aria-label',`Ver detalles de ${t.name}`);
   open.innerHTML='<span>DESCUBRIR LA RUTA</span><span class="route-open-arrow" aria-hidden="true">↗</span>';
   open.addEventListener('click',()=>openTourDetails(t.id,open));
   content.append(tag,name,summary,label,open);card.append(image,content);container.append(card);
 });
 const sel=document.getElementById('inquiryTour');
 TOURS.forEach(t=>{const opt=document.createElement('option');opt.value=t.id;opt.textContent=t.name;sel.append(opt)});
 sel.addEventListener('change',()=>{selectedTour=sel.value;updateContactChannels()});
 const dlg=document.getElementById('tourDialog');
 document.getElementById('tourDialogClose').addEventListener('click',()=>dlg.close());
 dlg.addEventListener('click',event=>{if(event.target===dlg)dlg.close()});
 dlg.addEventListener('close',()=>lastTourTrigger?.focus());
 document.getElementById('tourDialogWhatsapp').addEventListener('click',()=>consultWhatsApp(dlg.dataset.tour));
 document.getElementById('tourDialogEmail').addEventListener('click',()=>consultEmail(dlg.dataset.tour));
}
function openTourDetails(id,trigger){
 const t=TOURS.find(x=>x.id===id);if(!t)return;
 const dlg=document.getElementById('tourDialog');lastTourTrigger=trigger;dlg.dataset.tour=t.id;
 document.getElementById('tourDialogCategory').textContent=t.tag;
 document.getElementById('tourDialogTitle').textContent=t.name;
 document.getElementById('tourDialogDescription').textContent=t.description;
 document.getElementById('tourDialogDates').textContent=t.dates.join(' · ');
 document.getElementById('tourDialogMeeting').textContent=TOUR_MEETING[t.id]||'Por confirmar';
 document.getElementById('tourDialogDifficulty').textContent=t.id==='quila'?'Mayor exigencia; nivel exacto por confirmar':'Por confirmar con el equipo de guías';
 const gallery=document.getElementById('tourDialogGallery');gallery.replaceChildren();
 const captions=['Paisaje del territorio','Entorno natural','Ave del territorio · fotografía ilustrativa'];
 TOUR_MEDIA[t.id].forEach((src,index)=>{
   const figure=document.createElement('figure');const img=document.createElement('img');
   img.src=src;img.alt=captions[index]+' (imagen referencial)';img.loading='lazy';
   figure.append(img,makeTourText('figcaption','',captions[index]));gallery.append(figure);
 });
 updateContactChannels();
 dlg.showModal();
}
let activeCategory='todas';
function whatsappNumber(){
 return String(window.SUR_CONFIG?.whatsappNumber||'').replace(/\D/g,'');
}
function whatsappMessage(t){
 const title=t?`la experiencia ${t.name}`:'las caminatas de Sur Caminantes';
 return `Hola, Sur Caminantes. Me interesa ${title}. ¿Me pueden informar sobre disponibilidad, fechas, valor y qué incluye la salida? Gracias.`;
}
function contactEmail(){
 const value=String(window.SUR_CONFIG?.contactEmail||'').trim();
 return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)?value:'';
}
function updateContactChannels(){
 const wa=whatsappNumber().length>=10,email=!!contactEmail();
 for(const id of ['tourDialogWhatsapp','contactWhatsApp']){
  const btn=document.getElementById(id);if(btn)btn.disabled=!wa;
 }
 for(const id of ['tourDialogEmail','contactEmail']){
  const btn=document.getElementById(id);if(btn)btn.disabled=!email;
 }
 const availability=document.getElementById('contactAvailability');
 if(availability)availability.textContent=wa||email?'Selecciona una experiencia y envía tu consulta directamente.':'WhatsApp y correo comercial pendientes de configurar para habilitar el envío.';
}
function consultWhatsApp(id){
 const n=whatsappNumber();
 if(n.length<10){updateContactChannels();return;}
 const t=TOURS.find(x=>x.id===id);
 const url=`https://wa.me/${n}?text=${encodeURIComponent(whatsappMessage(t))}`;
 window.open(url,'_blank','noopener,noreferrer');
}
function consultEmail(id){
 const email=contactEmail();if(!email){updateContactChannels();return;}
 const t=TOURS.find(x=>x.id===id);
 const subject=t?`Consulta · ${t.name} · Sur Caminantes`:'Consulta · Sur Caminantes';
 const link=`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(whatsappMessage(t))}`;
 window.location.href=link;
}
function filterTours(cat){
 activeCategory=cat;
 const matched=[...document.querySelectorAll('.route-card')].filter(el=>cat==='todas'||el.dataset.cat===cat);
 document.querySelectorAll('.route-card').forEach(el=>{el.hidden=!(cat==='todas'||el.dataset.cat===cat)});
 document.querySelectorAll('[data-category]').forEach(el=>{
   const active=el.dataset.category===cat;
   el.setAttribute('aria-pressed',String(active));
   el.classList.toggle('is-active',active);
 });
 const reset=document.getElementById('resetTours');
 if(reset)reset.setAttribute('aria-pressed',String(cat==='todas'));
 document.getElementById('filterDescription').textContent=DESCRIPTIONS[cat];
 document.getElementById('filterCount').textContent=`${matched.length} ${matched.length===1?'recorrido':'recorridos'} · ${cat==='todas'?'Todas las experiencias':({pueblo:'Pueblo',rural:'Rural',nocturna:'Nocturna'}[cat])}`;
}
function scrollToTourResults(){
 const target=document.getElementById('tourFilterIntro');
 if(!target)return;
 target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}

function initUI(){
 initPhotos();renderTours();filterTours('todas');
 document.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{
   filterTours(btn.dataset.category);
   scrollToTourResults();
 }));
 const reset=document.getElementById('resetTours');
 if(reset)reset.addEventListener('click',()=>{
   filterTours('todas');
   scrollToTourResults();
 });
 const menu=document.getElementById('menu'),head=document.getElementById('header');
 menu.addEventListener('click',()=>{const open=head.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open))});
 document.querySelectorAll('#mainnav a').forEach(a=>a.addEventListener('click',()=>{head.classList.remove('is-open');menu.setAttribute('aria-expanded','false')}));
 const mq=document.getElementById('mq');let s='';for(let i=0;i<4;i++)s+='<span>Futaleufú</span><span>Huellas</span><span>Bosque nativo</span><span>Sin pantallas</span><span>Guías locales</span><span>Patagonia</span>';mq.innerHTML=s;
 const ip=document.getElementById('ip');ip.innerHTML=ip.textContent.split(' ').map(w=>`<span class="wd">${w}</span>`).join(' ');
 document.getElementById('contactWhatsApp').addEventListener('click',()=>{
   consultWhatsApp(document.getElementById('inquiryTour').value);
 });
 document.getElementById('contactEmail').addEventListener('click',()=>{
   consultEmail(document.getElementById('inquiryTour').value);
 });
 updateContactChannels();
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
