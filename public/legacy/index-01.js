
/* Recorridos de marcha blanca: consultas de disponibilidad por WhatsApp. */
const PHOTOS = {
 hero: 'assets/images/user/mountain-walkers.webp',
 c1: '/assets/images/web-optimizadas/nuevas-secciones/_MG_3586.jpg',
 c2: 'assets/images/user/owl.webp',
 c3: '/assets/images/web-optimizadas/nuevas-secciones/_DSC3194.jpg'
};
const STORY_PHOTOS = [
 '/assets/images/fotografias-web/Quila%20Seca/_DSC1582.jpg',
 'assets/images/user/bridge-photo.webp',
 'assets/images/user/hillside-photo.webp'
];
const FALLBACK = { hero: PHOTOS.hero, c1: PHOTOS.c1, c2: PHOTOS.c2, c3: PHOTOS.c3 };
// Fuente: hoja "Marcha blanca dic" de Planes Turismo Definitivo ctm(2).xlsx.
// Fechas y cupos sujetos a confirmación; no se muestran precios en el sitio.

const tour = (id,name,cat,tag,description,photo)=>({
 id,name,cat,tag,description,photo
});
const TOUR_SLUGS = {"espolon": "sendero-rio-espolon", "terror": "historias-en-el-cementerio", "garcia": "miradores-garcia", "contemplacion": "copa-del-agua-nocturna", "bandera": "cerro-la-bandera", "bandera_nocturna": "cerro-la-bandera-nocturno"};
let TOURS = [
 tour('espolon','Sendero Río Espolón','pueblo','PUEBLO · SENDERO',
  'Caminata por el sector del Río Espolón, desde el mirador de la población, con una comida preparada durante la jornada.','rio.jpg'),
 tour('terror','Historias en el Cementerio','nocturna','NOCTURNA · RELATOS',
  'Caminata nocturna con relatos locales. Inicio en la Plaza de Futaleufú y una pausa junto al Puente Gelvez.','valle.jpg'),
 tour('garcia','Miradores García','rural','RURAL · MIRADORES',
  'Ruta rural de miradores. Salida desde la Plaza de Futaleufú, con transporte de regreso y tortillas con acompañamientos.','montanas.jpg'),
 tour('contemplacion','Copa del Agua · Nocturna','nocturna','NOCTURNA · MIRADOR',
  'Caminata nocturna desde Laguna Espejo hacia Copa del Agua, con colación y bebidas calientes.','montanas.jpg'),
 tour('bandera','Cerro de la Bandera','pueblo','PUEBLO · CERRO',
  'Caminata diurna desde el sector del gimnasio escolar de Futaleufú, con vistas del valle y una colación.','laguna.jpg'),
 tour('bandera_nocturna','Cerro de la Bandera · Nocturna','nocturna','NOCTURNA · CERRO',
  'Salida nocturna desde el sector del gimnasio escolar, con una propuesta de tablas y charcutería.','montanas.jpg')
];
const DESCRIPTIONS = {
 pueblo:'Senderos próximos al pueblo, para conocer sus paisajes e historias caminando.',
 rural:'Rutas de bosque y montaña en sectores apartados, para vivir una jornada de exploración.',
 nocturna:'Recorridos al anochecer para descubrir relatos, miradores y otra mirada de Futaleufú.',
 todas:'Conoce las seis experiencias propuestas para nuestra marcha blanca en Futaleufú.'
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
// Fotografías reales de marcha blanca, optimizadas a 1600 px.
const PHOTO_BASE='/assets/images/web-optimizadas/';
const photo=(folder,name)=>PHOTO_BASE+encodeURIComponent(folder)+'/'+encodeURIComponent(name);
const TOUR_MEDIA = {
 bandera:[photo('Cerro Bandera','_DSC3888.jpg'),photo('Cerro Bandera','_DSC3883.jpg')],
 bandera_nocturna:[photo('Fotos Nocturnas','_DSC3606.jpg'),photo('Fotos Nocturnas','_DSC3582.jpg')],
 espolon:[photo('Sendero Río Espolón','_DSC3880.jpg'),photo('Sendero Río Espolón','_DSC3882.jpg')],
 garcia:[photo('Miradores García','_DSC3872.jpg'),photo('Miradores García','_DSC3870.jpg')],
 contemplacion:[photo('Fotos Nocturnas','_DSC3599.jpg'),photo('Fotos Nocturnas','_DSC3606.jpg')],
 terror:[photo('Fotos Nocturnas','_DSC3587.jpg'),photo('Fotos Nocturnas','_DSC3585.jpg')]
};

const TOUR_SUMMARIES = {
 terror:'Relatos locales bajo el cielo nocturno.',
 espolon:'Senderos, río y sabores del territorio.',
 garcia:'Miradores y paisaje rural de Futaleufú.',
 contemplacion:'Una mirada nocturna desde el mirador.',
 bandera:'Una caminata para mirar el valle desde arriba.',
 bandera_nocturna:'Cerro de la Bandera al anochecer.'
};
const TOUR_MEETING = {
 terror:'Plaza de Futaleufú',
 espolon:'Mirador de la población',
 garcia:'Plaza de Futaleufú',
 contemplacion:'Laguna Espejo',
 bandera:'Exterior del gimnasio escolar de Futaleufú',
 bandera_nocturna:'Exterior del gimnasio escolar de Futaleufú'
};
function makeTourText(tag,cls,value){
 const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=value;return el;
}
function renderTours(){
 const container=document.getElementById('list');
 const cmsActive=container.hasAttribute('data-web-experiences');
 if(cmsActive){
   let editorial=[];
   try{editorial=JSON.parse(container.dataset.webExperiences||'[]')}catch{}
   TOURS=Array.isArray(editorial)?editorial.map(t=>({...t,id:t.slug,cat:t.category,cms:true})):[];
 }
 TOURS.forEach(t=>{
   const card=document.createElement('article');
   card.className='route-card route-card--compact';card.dataset.cat=t.cat;card.dataset.id=t.id;
   const image=document.createElement('img');image.loading='lazy';image.decoding='async';
   if(!t.cms)image.src=TOUR_MEDIA[t.id][0];image.alt=`Fotografía de ${t.name} en Futaleufú`;image.onerror=()=>{image.onerror=null;image.src='/assets/images/user/forest-path.webp'};
   let photoNode=image;
   if(t.cms){
     const frame=document.createElement('div');frame.className='cms-card-photo';
     const pos=(x,y)=>Math.min(100,Math.max(0,Number(x??50)))+'% '+Math.min(100,Math.max(0,Number(y??50)))+'%';
     const zoom=z=>String(Math.min(200,Math.max(100,Number(z??100)))/100);
     frame.style.setProperty('--card-position',pos(t.cardX,t.cardY));
     frame.style.setProperty('--card-tablet-position',pos(t.cardTabletX??t.cardX,t.cardTabletY??t.cardY));
     frame.style.setProperty('--card-mobile-position',pos(t.cardMobileX??t.cardX,t.cardMobileY??t.cardY));
     frame.style.setProperty('--card-zoom',zoom(t.cardZoom));
     frame.style.setProperty('--card-tablet-zoom',zoom(t.cardTabletZoom));
     frame.style.setProperty('--card-mobile-zoom',zoom(t.cardMobileZoom));
     const picture=document.createElement('picture');
     for(const [media,src] of [['(max-width:540px)',t.cardMobilePhoto],['(max-width:1150px)',t.cardTabletPhoto]]){
       if(src){const source=document.createElement('source');source.media=media;source.srcset=src;picture.append(source);}
     }
     picture.append(image);
     image.onerror=()=>{image.onerror=null;picture.querySelectorAll('source').forEach(source=>source.remove());image.src='/assets/images/user/forest-path.webp';};
     image.src=t.cardPhoto;
     frame.append(picture);photoNode=frame;
   }
   const content=document.createElement('div');content.className='route-copy';
   const tag=makeTourText('span','route-tag',t.tag);
   const name=makeTourText('h3','',t.name);
   const summary=makeTourText('p','route-teaser',t.cms?t.summary:TOUR_SUMMARIES[t.id]);
   const label=makeTourText('span','route-status',t.cms?'Capacidad referencial: '+t.capacity+' personas':'Hasta 18 personas');
   const open=document.createElement('a');open.className='route-open';
   open.href='/experiencias/'+(t.cms?t.slug:TOUR_SLUGS[t.id]);
   open.target='_self';
   open.rel='noopener noreferrer';
   open.setAttribute('aria-label',`Ver detalles de ${t.name}`);
   open.innerHTML='<span>DESCUBRIR LA RUTA</span><span class="route-open-arrow" aria-hidden="true">↗</span>';

   if(t.cms){
     card.setAttribute('translate','no');
     const updateLanguage=()=>{
       const en=document.documentElement.lang==='en';
       tag.textContent=en?t.tagEn:t.tag;
       name.textContent=en?t.nameEn:t.name;
       summary.textContent=en?t.summaryEn:t.summary;
       label.textContent=en?'Reference capacity: '+t.capacity:'Capacidad referencial: '+t.capacity+' personas';
       image.alt=(en?'Photograph of ':'Fotografía de ')+(en?t.nameEn:t.name);
       open.setAttribute('aria-label',(en?'View details of ':'Ver detalles de ')+(en?t.nameEn:t.name));
       open.firstElementChild.textContent=en?'DISCOVER THE TRAIL':'DESCUBRIR LA RUTA';
     };
     updateLanguage();
     window.addEventListener('sur-language-change',updateLanguage);
     new MutationObserver(updateLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
   }
   content.append(tag,name,summary,label,open);card.append(photoNode,content);container.append(card);
 });
 // Keep desktop interleaving, but move daytime tours first on narrow screens.
 const future=document.createElement('article');
 future.className='route-card route-card--compact route-card--future';
 future.dataset.cat='rural';future.dataset.id='future-rural';
 const futureImg=document.createElement('img');futureImg.loading='lazy';futureImg.decoding='async';futureImg.src=photo('Miradores García','_DSC3869.jpg');futureImg.alt='Paisaje rural de Futaleufú';
 const futureCopy=document.createElement('div');futureCopy.className='route-copy';
 futureCopy.append(makeTourText('span','route-tag',"RURAL · PRÓXIMAMENTE"),makeTourText('h3','',"Nuevas rutas rurales"),makeTourText('p','route-teaser',"Estamos preparando senderos más alejados, caminatas de mayor duración y una conexión más profunda con la naturaleza de Futaleufú."),makeTourText('span','route-status',"Próximamente · En preparación"));
 future.append(futureImg,futureCopy);if(!cmsActive)container.append(future);
 const mobileTours=window.matchMedia('(max-width: 760px)');
 function arrangeTourCards(){
   const cards=new Map(Array.from(container.children).map(card=>[card.dataset.id,card]));
   const ordered=!cmsActive&&mobileTours.matches?[...TOURS.filter(t=>t.cat!=='nocturna'),...TOURS.filter(t=>t.cat==='nocturna')]:TOURS;
   ordered.forEach(t=>{const card=cards.get(t.id);if(card)container.append(card)});
   if(!cmsActive)container.append(future);
 }
 arrangeTourCards();
 mobileTours.addEventListener('change',arrangeTourCards);
 const sel=document.getElementById('inquiryTour');
 TOURS.forEach(t=>{const opt=document.createElement('option');opt.value=t.id;opt.textContent=t.name;
   if(t.cms){opt.setAttribute('translate','no');const update=()=>{opt.textContent=document.documentElement.lang==='en'?t.nameEn:t.name};update();window.addEventListener('sur-language-change',update);new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
   sel.append(opt)});
 sel.addEventListener('change',()=>{selectedTour=sel.value;updateContactChannels()});
}
let activeCategory='todas';
function whatsappNumber(){
 return String(window.SUR_CONFIG?.whatsappNumber||'').replace(/\D/g,'');
}
function whatsappMessage(t){
 const en=document.documentElement.lang==='en';
 const name=t?(en?(t.nameEn||window.SUR_TRANSLATE?.(t.name)||t.name):t.name):'';
 return en?(t?`Hello! I would like more information about the ${name} tour and its availability.`:'Hello! I would like more information about Sur Caminantes tours and experiences in Futaleufú.'):(t?`¡Hola! Me gustaría recibir más información sobre el tour ${name} y conocer su disponibilidad.`:'¡Hola! Me gustaría recibir más información sobre los tours y experiencias de Sur Caminantes en Futaleufú.');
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
 const prefix=document.documentElement.lang==='en'?'Enquiry':'Consulta';
 const subject=t?`${prefix} · ${document.documentElement.lang==='en'?(t.nameEn||window.SUR_TRANSLATE?.(t.name)||t.name):t.name} · Sur Caminantes`:`${prefix} · Sur Caminantes`;
 const link=`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(whatsappMessage(t))}`;
 window.location.href=link;
}
function filterTours(cat){
 activeCategory=cat;
 const matched=[...document.querySelectorAll('.route-card:not(.route-card--future)')].filter(el=>cat==='todas'||el.dataset.cat===cat);
 document.querySelectorAll('.route-card').forEach(el=>{el.hidden=!(cat==='todas'||el.dataset.cat===cat)});
 document.querySelectorAll('[data-category]').forEach(el=>{
   const active=el.dataset.category===cat;
   el.setAttribute('aria-pressed',String(active));
   el.classList.toggle('is-active',active);
 });
 const reset=document.getElementById('resetTours');
 if(reset)reset.setAttribute('aria-pressed',String(cat==='todas'));
 document.getElementById('filterDescription').textContent=cat==='todas'&&document.getElementById('list').hasAttribute('data-web-experiences')?'Explora las experiencias publicadas en Futaleufú.':DESCRIPTIONS[cat];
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
