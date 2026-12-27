/* Local bilingual dictionaries; no external translation service. */
(() => {
 const dictionary = Object.assign(Object.create(null), window.SUR_EN_HOME, window.SUR_EN_ARRIVAL, window.SUR_EN_WEATHER, window.SUR_EN_ACTIVITIES, {'LUN':'MON','MAR':'TUE','MIÉ':'WED','JUE':'THU','VIE':'FRI','SÁB':'SAT','DOM':'SUN','LUN.':'MON','MAR.':'TUE','MIÉ.':'WED','JUE.':'THU','VIE.':'FRI','SÁB.':'SAT','DOM.':'SUN','Equipo de Sur Caminantes':'Sur Caminantes team','Consulta en la web; WhatsApp por configurar':'Enquire on our website; WhatsApp coming soon','Ir a consultas; WhatsApp por configurar':'Go to enquiries; WhatsApp coming soon'});
 const original = new WeakMap();
 const attrs = new WeakMap();
 const isEnglish = () => document.documentElement.lang === 'en';
 const skip = node => node.parentElement?.closest('script,style,svg,[translate="no"],header');
 const translate = value => {
   const key = value.trim();
   if (!key) return value;
   let result = dictionary[key];
   if (result === undefined) {
     result = key.replace(/^(\d+) recorridos? · (Todas las experiencias|Pueblo|Rural|Nocturna)$/, (_,n,cat) => n+' '+(n==='1'?'trail':'trails')+' · '+({'Todas las experiencias':'All experiences',Pueblo:'Town',Rural:'Countryside',Nocturna:'Night'}[cat]))
      .replace(/\b(dic|ene) (\d{4})\b/g,(_,m,y)=>(m==='dic'?'Dec':'Jan')+' '+y);
     if (result === key && /^(?:Ver detalles de |Fotografía de )/.test(key)) result=key.replace(/^(Ver detalles de |Fotografía de )(.+?)( en Futaleufú)?$/,(_,p,n,end)=>(p.startsWith('Ver')?'View details for ':'Photograph of ')+(dictionary[n]||n)+(end?' in Futaleufú':''));
     if (result === key && /^\d+% lluvia$/.test(key)) result=key.replace('lluvia','rain');
     if (result === key && / · Viento /.test(key)) result=key.replace(' · Viento ',' · Wind ').replace(/^([^·]+?)\s*·/,(_,s)=>(dictionary[s.trim()]||s.trim())+' ·');
     if (result === key && key.startsWith('Datos estimados ·')) result=key.replace('Datos estimados','Estimated data');
   }
   return value.replace(key,()=>result);
 };
 window.SUR_TRANSLATE = value => isEnglish()?translate(value):value;
 const observer = new MutationObserver(() => schedule());
 let queued=false;
 function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;apply()})}}
 function apply(){
   observer.disconnect();
   const en=isEnglish();
   const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
   let node;
   while((node=walker.nextNode())){
     if(skip(node)||node.parentElement?.closest('#ip:has(.wd)')||!node.nodeValue?.trim())continue;
     const value=node.nodeValue, prior=original.get(node);
     const source=prior&&value===prior.rendered?prior.source:value;
     const rendered=en?translate(source):source;
     if(rendered!==value)node.nodeValue=rendered;
     original.set(node,{source,rendered});
   }
   for(const el of document.querySelectorAll('[alt],[title],[aria-label],[placeholder]')){
     if(el.closest('header,[translate="no"],svg'))continue;
     let records=attrs.get(el);if(!records){records={};attrs.set(el,records)}
     for(const name of ['alt','title','aria-label','placeholder']){
       const value=el.getAttribute(name);if(!value)continue;
       const prior=records[name],source=prior&&value===prior.rendered?prior.source:value,rendered=en?translate(source):source;
       if(value!==rendered)el.setAttribute(name,rendered);
       records[name]={source,rendered};
     }
   }
   // Legacy introduction is split into animated words. Rebuild only when language changes.
   const ip=document.getElementById('ip');
   if(ip&&ip.querySelector('.wd')){
      if(!ip.dataset.surOriginal)ip.dataset.surOriginal=ip.textContent;
      const value=en?translate(ip.dataset.surOriginal):ip.dataset.surOriginal;
      if(ip.textContent!==value){
        ip.replaceChildren(...value.split(' ').flatMap((word,i)=>{const span=document.createElement('span');span.className='wd';span.textContent=word;span.style.opacity='1';return i?[document.createTextNode(' '),span]:[span]}));
      }
   }
   observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['alt','title','aria-label','placeholder']});
 }
 window.addEventListener('sur-language-change',()=>{schedule();setTimeout(()=>window.ScrollTrigger?.refresh(),100)});
 apply();
})();
