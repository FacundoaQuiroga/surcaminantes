
(function(){
 const hero=document.getElementById('hero');if(!hero)return;
 const brand=document.getElementById('heroBrand');
 const background=hero.querySelector('.hero-mountain-back');
 const foreground=hero.querySelector('.hero-mountain-foreground');
 const progressBar=hero.querySelector('.hero-progress i');
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=v=>Math.min(1,Math.max(0,v));
 let pending=false;
 function update(){
   pending=false;
   const viewport=window.innerHeight;
   const track=Math.max(1,hero.offsetHeight-viewport);
   const t=reduce.matches?0:clamp(-hero.getBoundingClientRect().top/track);
   const soft=t*t*(3-2*t);
   // JS escribe píxeles concretos: no depende de operaciones CSS calc incompatibles.
   if(brand){
     const y=(1-soft)*95-soft*265;
     const zoom=1.12-soft*.22;
     brand.style.setProperty('transform',`translate3d(-50%,${y.toFixed(1)}px,0) scale(${zoom.toFixed(3)})`,'important');
     brand.style.setProperty('opacity',String(1-t*.07),'important');
   }
   if(background)background.style.setProperty('transform',`translate3d(0,${(-t*40).toFixed(1)}px,0) scale(1.075)`,'important');
   if(foreground)foreground.style.setProperty('transform',`translate3d(0,${(t*32).toFixed(1)}px,0) scale(1.075)`,'important');
   if(progressBar)progressBar.style.setProperty('transform',`scaleX(${t.toFixed(4)})`,'important');
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
 if(typeof reduce.addEventListener==='function')reduce.addEventListener('change',queue);
 update();
})();
