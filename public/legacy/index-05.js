
(function(){
 const section=document.getElementById('sendero');
 if(!section)return;
 const photos=Array.from(section.querySelectorAll('.story-media'));
 const scenes=Array.from(section.querySelectorAll('.story-scene'));
 const current=document.getElementById('storyCurrent');
 const fill=document.getElementById('storyFill');
 let active=-1, scheduled=false;
 const clamp=(x)=>Math.max(0,Math.min(1,x));
 function render(){
   scheduled=false;
   const r=section.getBoundingClientRect();
   const span=Math.max(1,section.offsetHeight-window.innerHeight);
   const p=clamp((-r.top)/span);
   // Cada escena ocupa exactamente un tercio del recorrido fijado.
   const next=Math.min(2,Math.floor(p*3));
   if(active!==next){
     active=next;
     photos.forEach((photo,i)=>photo.classList.toggle('is-active',i===next));
     scenes.forEach((scene,i)=>{
       const on=i===next;
       scene.classList.toggle('is-on',on);
       scene.setAttribute('aria-hidden',String(!on));
     });
     if(current)current.textContent=String(next+1).padStart(2,'0');
   }
   if(fill)fill.style.transform=`scaleY(${Math.max(.025,p).toFixed(4)})`;
 }
 function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',queue);
 window.addEventListener('pageshow',queue);
 render();
})();
