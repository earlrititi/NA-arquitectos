(()=>{
 const query = new URLSearchParams(location.search); const lang = query.get('lang')==='en'?'en':'es';
 document.documentElement.lang=lang;
 document.querySelectorAll('[data-es][data-en]').forEach(el=>el.textContent=el.getAttribute('data-'+lang));
 document.querySelectorAll('a[data-lang]').forEach(a=>a.classList.toggle('current',a.dataset.lang===lang));
 document.querySelectorAll('a[data-local]').forEach(a=>{const dest=a.getAttribute('href').split('?')[0];a.setAttribute('href',dest+(lang==='en'?'?lang=en':''));});
 const nav = document.querySelector('.nav');
 if (nav) {
   const toggle = nav.querySelector('.menu-toggle');
   const reduced = matchMedia('(prefers-reduced-motion: reduce)');
   const mobile = matchMedia('(max-width: 760px)');
   const onDark = nav.dataset.tone === 'dark';
   const current = nav.querySelector('.navigation .is-active');
   current?.setAttribute('aria-current', 'page');
   const setMenu = open => {
     nav.classList.toggle('menu-open', open);
     toggle.setAttribute('aria-expanded', String(open));
     toggle.setAttribute('aria-label', lang === 'en'
       ? (open ? 'Close menu' : 'Open menu') : (open ? 'Cerrar el menú' : 'Abrir el menú'));
     toggle.firstChild.textContent = lang === 'en' ? 'Menu ' : 'Menú ';
     toggle.querySelector('span').textContent = open ? '×' : '☰';
   };
   setMenu(false);
   toggle.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
   mobile.addEventListener('change', () => setMenu(false));
   document.addEventListener('keydown', e => {
     if (e.key === 'Escape' && nav.classList.contains('menu-open')) {
       setMenu(false);
       toggle.focus();
     }
   });
   function closeOutside(e) {
     if (nav.classList.contains('menu-open') && !nav.contains(e.target)) setMenu(false);
   }
   document.addEventListener('pointerdown', closeOutside);
   document.addEventListener('focusin', closeOutside);

   // ImperioES home curve for pages without a second set of hero links.
   const target = () => 1 - (1 - Math.min(1, Math.max(0, window.scrollY / 220))) ** 3;
   let progress = target(), frame = 0, last = 0;
   function update(now) {
     frame = 0;
     const goal = target();
     const dt = last ? Math.min(100, now - last) : 1000 / 60;
     const smoothing = 1 - .86 ** (dt / (1000 / 60));
     progress = reduced.matches || Math.abs(goal - progress) < .0004
       ? goal : progress + (goal - progress) * smoothing;
     const fill = progress * progress * (3 - 2 * progress);
     nav.style.setProperty('--nav-progress', progress.toFixed(3));
     nav.style.setProperty('--nav-top', (.16 + .84 * fill).toFixed(3));
     nav.style.setProperty('--nav-bottom', (fill * fill).toFixed(3));
     nav.style.setProperty('--nav-stop', (8 + 92 * fill).toFixed(2) + '%');
     // The links sit halfway down the gradient, below its brightest point.
     const bottom = fill * fill;
     const opacityAtLinks = bottom + (.16 + .84 * fill - bottom) *
       Math.max(0, 1 - .5 / (.08 + .92 * fill));
     const tone = onDark && opacityAtLinks < .47 ? 'dark' : 'light';
     if (onDark) {
       const blue = Math.min(1, Math.max(0, (opacityAtLinks - .47) / .31));
       nav.style.setProperty('--nav-blue-strength', (blue * 100).toFixed(1) + '%');
     }
     if (nav.dataset.tone !== tone) nav.dataset.tone = tone;
     last = now;
     if (progress !== goal) schedule();
     else last = 0;
   }
   function schedule() {
     if (!frame) frame = requestAnimationFrame(update);
   }
   window.addEventListener('scroll', schedule, {passive:true});
   window.addEventListener('pageshow', schedule);
   reduced.addEventListener('change', schedule);
   update(performance.now());
 }
 const form=document.getElementById('contact-prototype');
 if(form)form.addEventListener('submit',e=>{e.preventDefault();form.querySelector('.form-message').textContent=lang==='en'?'Prototype only: the message was not sent.':'Prototipo: el mensaje no se ha enviado.';});
})();
