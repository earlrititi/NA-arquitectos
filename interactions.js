(()=>{
 let lang = 'es';
 const attributeTranslations = {"Abrir el men?": "Open menu", "Imagen conceptual de arquitectura": "Conceptual architectural image", "Cerrar proyecto": "Close project", "Galer?a de proyectos": "Project gallery", "Galer?a de fotograf?as": "Photo gallery", "Anterior": "Previous", "Siguiente": "Next", "Cerrar": "Close", "Ampliar fotograf?a": "Enlarge photo", "nombre@ejemplo.com": "name@example.com", "Nombre / Name": "Name", "Prototipo conceptual del redise?o N+A Arquitectos": "Conceptual prototype of the N+A Arquitectos redesign"};
 const translate = root => {
   const attrNodes = [...root.querySelectorAll("[aria-label],[alt],[placeholder],meta[name=description]")];
   if(root.matches?.("[aria-label],[alt],[placeholder],meta[name=description]")) attrNodes.unshift(root);
   for(const el of attrNodes) for(const attr of ["aria-label","alt","placeholder","content"]) {
     const value=el.getAttribute(attr);
     if(!value) continue;
     const es=attributeTranslations[value]?value:Object.keys(attributeTranslations).find(k=>attributeTranslations[k]===value);
     if(es) el.setAttribute(attr,lang==="en"?attributeTranslations[es]:es);
   }
   const nodes = [...root.querySelectorAll('[data-es][data-en]')];
   if(root.matches?.('[data-es][data-en]')) nodes.unshift(root);
   for(const el of nodes) {
     const value=el.dataset[lang];
     if(el.textContent!==value) el.textContent=value;
   }
 };
 function applyLanguage(next, updateUrl=false) {
   lang=next==='en'?'en':'es';
   document.documentElement.lang=lang;
   translate(document);
   document.querySelectorAll('a[data-lang]').forEach(a=>{
     a.classList.toggle('current',a.dataset.lang===lang);
     if(a.dataset.lang===lang) a.setAttribute('aria-current','true');
     else a.removeAttribute('aria-current');
   });
   document.querySelectorAll('a[data-local]').forEach(a=>{
     const url=new URL(a.getAttribute('href'),location.href);
     if(lang==='en') url.searchParams.set('lang','en'); else url.searchParams.delete('lang');
     a.setAttribute('href',url.pathname+url.search+url.hash);
   });
   if(updateUrl){
     const url=new URL(location.href);
     if(lang==='en') url.searchParams.set('lang','en'); else url.searchParams.delete('lang');
     history.replaceState(history.state,'',url);
   }
   document.dispatchEvent(new CustomEvent('na:language',{detail:{lang}}));
 }
 applyLanguage(new URLSearchParams(location.search).get('lang'));
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[data-lang]');
   if(!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0) return;
   e.preventDefault();
   applyLanguage(a.dataset.lang,true);
 });
 new MutationObserver(records=>{
   for(const record of records) for(const node of record.addedNodes)
     if(node.nodeType===1) translate(node);
 }).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('popstate',()=>applyLanguage(new URLSearchParams(location.search).get('lang')));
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
   function syncTourNav() {
     const journey=document.getElementById('journey');
     const bosque=document.getElementById('bosque');
     if(!journey || !bosque || reduced.matches) {nav.classList.remove('na-tour-hidden');return;}
     const end=document.getElementById("fin-recorrido");
     const hidden=window.scrollY>80 && (end ? end.getBoundingClientRect().top>1 : journey.getBoundingClientRect().bottom>innerHeight);
     nav.classList.toggle('na-tour-hidden',hidden);
     nav.classList.toggle('na-tour-complete',!!end && !hidden && window.scrollY>80);
     if(hidden && nav.classList.contains('menu-open')) setMenu(false);
   }
   function schedule() {
     syncTourNav();
     if (!frame) frame = requestAnimationFrame(update);
   }
   window.addEventListener('scroll', schedule, {passive:true});
   window.addEventListener('pageshow', schedule);
   reduced.addEventListener('change', schedule);
   update(performance.now());
   syncTourNav(); window.addEventListener("resize",syncTourNav);
 }
 const form=document.getElementById('contact-prototype');
 if(form)form.addEventListener('submit',e=>{e.preventDefault();form.querySelector('.form-message').textContent=lang==='en'?'Prototype only: the message was not sent.':'Prototipo: el mensaje no se ha enviado.';});
})();
