(() => {
  const story = document.getElementById('bosque');
  if (!story) return;
  // The preceding film sets its scroll height in a later deferred script.
  if (location.hash === '#bosque') {
    document.addEventListener('DOMContentLoaded', () => {
      if (location.hash === '#bosque') story.scrollIntoView({behavior: 'instant'});
    }, {once: true});
  }
  const run = story.querySelector('.forest-run');
  const track = run.querySelector('.forest-track');
  const buttons = [...track.querySelectorAll('button')];
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  for (const button of buttons) {
    const card = button.closest('article');
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden = false;
    const setOpen = open => {
      button.setAttribute('aria-expanded', String(open));
      panel.setAttribute('aria-hidden', String(!open));
      card.classList.toggle('is-open', open);
    };
    setOpen(false);
    card.addEventListener('pointerenter', e => {
      if (hover.matches && e.pointerType === 'mouse') setOpen(true);
    });
    card.addEventListener('pointerleave', e => {
      if (hover.matches && e.pointerType === 'mouse' && !button.matches(':focus-visible')) setOpen(false);
    });
    button.addEventListener('click', e => {
      if (hover.matches && e.detail && card.matches(':hover')) setOpen(true);
      else setOpen(button.getAttribute('aria-expanded') === 'false');
    });
    button.addEventListener('blur', () => {
      if (!hover.matches || !card.matches(':hover')) setOpen(false);
    });
  }
  const cards = [...track.querySelectorAll('article')];
  const viewer = document.createElement('dialog');
  viewer.className = 'forest-viewer';
  viewer.setAttribute('aria-label','Galería de fotografías');
  viewer.innerHTML = '<img alt=""><button class="forest-prev" aria-label="Anterior">&#8592;</button><button class="forest-next" aria-label="Siguiente">&#8594;</button><button class="forest-close" aria-label="Cerrar">&#215;</button><output></output>';
  document.body.append(viewer);
  let current = 0, opener;
  const photo = viewer.querySelector('img');
  function show(index) {
    current = (index + cards.length) % cards.length;
    photo.src = cards[current].querySelector('img').src;
    photo.alt = cards[current].querySelector('button span').textContent;
    viewer.querySelector('output').textContent = String(current+1).padStart(2,'0') + ' / ' + String(cards.length).padStart(2,'0');
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      gsap.fromTo(photo,{opacity:.35,scale:1.025},{opacity:1,scale:1,duration:.4,overwrite:true});
  }
  cards.forEach((card,index) => {
    const image = card.querySelector('img');
    image.tabIndex = 0;
    image.setAttribute('role','button');
    image.setAttribute('aria-label','Ampliar fotografía');
    const open = () => {
      opener = image;
      show(index);
      viewer.showModal();
      document.documentElement.classList.add('forest-viewing');
      viewer.querySelector('.forest-close').focus();
    };
    image.addEventListener('click',open);
    image.addEventListener('keydown',e => {
      if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();open();}
    });
  });
  viewer.querySelector('.forest-prev').onclick = () => show(current-1);
  viewer.querySelector('.forest-next').onclick = () => show(current+1);
  viewer.querySelector('.forest-close').onclick = () => viewer.close();
  viewer.addEventListener('keydown',e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));}
  });
  viewer.addEventListener('close',() => {
    document.documentElement.classList.remove('forest-viewing');
    opener?.focus({preventScroll:true});
  });
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    run.classList.add('animated');
    const distance = () => track.scrollWidth - run.clientWidth;
    const size = () => {
      run.style.height = 'calc(200dvh + ' + distance() + 'px)';
    };
    size();
    ScrollTrigger.addEventListener('refreshInit', size);
    const slide = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: run, start: () => 'top top-=' + innerHeight, end: () => '+=' + distance(),
        scrub: window.naLenis ? true : .22, invalidateOnRefresh: true
      }
    });
    cards.forEach(card => {
      gsap.fromTo(card.querySelector('div'),{yPercent:100,opacity:0},
        {yPercent:0,opacity:1,ease:'power2.out',scrollTrigger:{
          trigger:card,containerAnimation:slide,start:'left 98%',end:'left 65%',scrub:true
        }});
    });
    function focusCard(e) {
      if (!e.target.matches('button:focus-visible')) return;
      const card = e.target.closest('article');
      const center = card.offsetLeft + (card.offsetWidth - run.clientWidth)/2;
      run.firstElementChild.scrollLeft = 0;
      window.scrollTo(0, slide.scrollTrigger.start + Math.min(distance(),center));
    }
    track.addEventListener('focusin', focusCard);
    const pair = story.querySelector('.forest-pair');
    const drift = (target, y, trigger = target) => gsap.fromTo(target,
      {yPercent:y}, {yPercent:-y,ease:'none',scrollTrigger:{
        trigger, start:'top bottom',end:'bottom top',scrub:window.naLenis ? true : .22
      }});
    drift(story.querySelector('.forest-lead > img'), 5, story.querySelector('.forest-lead'));
    pair.classList.add('joining');
    const night = story.querySelector('.forest-night');
    const halves = pair.querySelectorAll('.forest-half');
    const overlay = night.cloneNode(true);
    overlay.querySelector('img').remove();
    overlay.classList.add('forest-join-copy');
    const copy = overlay.querySelectorAll("h2 span, small");
    gsap.set(copy,{autoAlpha:0,y:24});
    pair.append(overlay);
    night.replaceWith(pair);
    run.classList.add("forest-continuous");
    const join = gsap.timeline({
      scrollTrigger: {
        trigger: run, start: 'top top', end: () => '+=' + innerHeight,
        scrub: true, invalidateOnRefresh: true,
        refreshPriority: 1
      }
    });
    join.to(pair, {'--split': '0vw', '--inset': '0vh', '--outer': '0vw', ease:'none', duration:.75}, 0)
      .to(halves, {filter:'brightness(.29)',ease:'none',duration:.35}, .65)
      .to(pair, {backgroundColor:'#07101e',ease:'none',duration:.35}, .65);
    join.to(copy,{autoAlpha:1,y:0,duration:.32,stagger:.035,ease:'power2.out'},.78);
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => {
      overlay.remove();
      pair.replaceWith(night);
      story.insertBefore(pair,run);
      run.classList.remove("forest-continuous");
      pair.classList.remove('joining');
      track.removeEventListener('focusin',focusCard);
      ScrollTrigger.removeEventListener('refreshInit',size);
      run.classList.remove('animated');
      run.style.removeProperty('height');
    };
  });
})();
