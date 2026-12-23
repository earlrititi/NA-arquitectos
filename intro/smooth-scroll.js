(() => {
  if (!window.Lenis || !window.gsap || !window.ScrollTrigger) return;
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
    const lenis = new Lenis({autoRaf:false, lerp:.18, smoothWheel:true, syncTouch:false,
      prevent:node=>!!node.closest('dialog,[data-lenis-prevent]'),
      virtualScroll:({event})=>{
        const journey=document.getElementById('journey');
        const end=document.getElementById('fin-recorrido');
        if(!journey || !end)return true;
        const start=journey.getBoundingClientRect().top + innerHeight*5.8;
        return !(start<=0 && end.getBoundingClientRect().top>1);
      }
    });
    window.naLenis=lenis;
    const tick=t=>lenis.raf(t*1000);
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(tick);
    return ()=>{gsap.ticker.remove(tick);lenis.destroy();delete window.naLenis;};
  });
})();
