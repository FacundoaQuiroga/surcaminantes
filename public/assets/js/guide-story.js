// Sur Caminantes V14: animaciones ligeras sin cargar GSAP en las páginas de guías.
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = document.querySelectorAll('.story-reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {entry.target.classList.add('in-view');observer.unobserve(entry.target)}
    }), {threshold: .1, rootMargin:'0px 0px -35px 0px'});
    nodes.forEach((node,i) => { node.style.transitionDelay = `${Math.min(i%3,2)*70}ms`; observer.observe(node) });
  } else nodes.forEach(node=>node.classList.add('in-view'));
  // Parallax discreto en imágenes grandes, ligado al scroll y desactivado para touch.
  if (reduceMotion || window.matchMedia('(pointer: coarse)').matches) return;
  const heroes = [...document.querySelectorAll('.hero-page')];let ticking=false;
  const update = () => {heroes.forEach(el=>{
    const r=el.getBoundingClientRect();const p=Math.max(-1,Math.min(1,-r.top/Math.max(1,r.height)));
    el.style.setProperty('--pan', `${p*22}px`);
  });ticking=false};
  window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});update();
})();
