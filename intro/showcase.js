(() => {
  const root=document.querySelector('#project-showcase'), data=window.NAProjects;
  if(!root || !data?.length)return;
  const projects=[...data.filter(p=>p.slug==='casa-del-bosque'),...data.filter(p=>p.slug!=='casa-del-bosque')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  root.innerHTML=`<div class="showcase-stage"><div class="showcase-layers"></div><button class="showcase-open" type="button" aria-label="Ver fotos del proyecto"></button><div class="showcase-controls"><button data-prev aria-label="Anterior">&#8592;</button><output></output><div class="showcase-progress" aria-hidden="true"><i></i></div><button data-next aria-label="Siguiente">&#8594;</button><button class="showcase-view" data-view>Ver proyecto <span aria-hidden="true">&#8599;</span></button><button data-pause aria-label="Pausar presentacion">II</button></div></div><dialog class="showcase-dialog"><button class="showcase-close" aria-label="Cerrar">&times;</button><h2></h2><div class="showcase-photos"></div></dialog>`;
  const layers=root.querySelector('.showcase-layers'), dialog=root.querySelector('dialog'), open=root.querySelector('.showcase-open'), output=root.querySelector('output'), pause=root.querySelector('[data-pause]');
  let started=0, queued=null, index=0, active=null, timer=0, visible=false, paused=reduced.matches, busy=false;
  const title=p=>p.title.replace(/\b(Del|De|En|Los|Las|La)\b/g,x=>x.toLowerCase()).replace(/\bVpp\b/g,'VPP');
  const bar=root.querySelector('.showcase-progress i');
  function schedule(){clearTimeout(timer);bar.getAnimations().forEach(a=>a.cancel());if(visible&&!paused&&!dialog.open&&!document.hidden){const remaining=Math.max(0,2500-(performance.now()-started));bar.animate([{transform:`scaleX(${1-remaining/2500})`},{transform:'scaleX(1)'}],{duration:remaining,fill:'forwards'});timer=setTimeout(()=>show(index+1),remaining);}}
  function done(){busy=false;if(queued!==null){const next=queued;queued=null;show(next);}else schedule();}
  async function show(i){
    if(busy){queued=i;return;}busy=true;started=performance.now();clearTimeout(timer);
    const next=(i+projects.length)%projects.length,p=projects[next], layer=document.createElement('div');layer.className='showcase-layer';
    const img=new Image();img.alt='';img.src=next===0?'assets/recorrido/frames-1920/572.webp':p.photos[0];
    try{await img.decode()}catch{busy=false;schedule();return;}
    const copy=document.createElement('div');copy.className='showcase-copy';
    const name=title(p), words=name.split(' '), split=words.length>1?Math.ceil(words.length/2):1;
    const top=document.createElement('span'),bottom=document.createElement('span');top.textContent=words.slice(0,split).join(' ');bottom.textContent=words.slice(split).join(' ');copy.append(top,bottom);
    layer.append(img,copy);layers.append(layer);const old=active;active=layer;index=next;output.textContent=`${String(index+1).padStart(2,'0')} / ${projects.length}`;open.setAttribute('aria-label','Ver fotos: '+name);
    if(old && !reduced.matches && window.gsap){gsap.set(layer,{opacity:0});gsap.timeline({onComplete:()=>{old.remove();done();}}).to(old.querySelector('.showcase-copy'),{y:-22,opacity:0,duration:.32},0).to(layer,{opacity:1,duration:.55,ease:'power2.inOut'},0).fromTo(copy,{y:24,opacity:0},{y:0,opacity:1,duration:.45,ease:'power2.out'},.22);}else{old?.remove();done();}
    const preload=new Image();preload.src=projects[(index+1)%projects.length].photos[0];
  }
  root.querySelector('[data-prev]').onclick=()=>show(index-1);root.querySelector('[data-next]').onclick=()=>show(index+1);
  pause.onclick=()=>{paused=!paused;pause.textContent=paused?'\u25b6':'II';pause.setAttribute('aria-label',paused?'Reanudar':'Pausar');schedule();};
  root.querySelector("[data-view]").onclick=()=>open.click();
  open.onclick=()=>{clearTimeout(timer);dialog.querySelector('h2').textContent=title(projects[index]);dialog.querySelector('.showcase-photos').replaceChildren(...projects[index].photos.map((src,i)=>{const img=new Image();img.src=src;img.alt=title(projects[index])+' '+(i+1);img.loading='lazy';return img;}));dialog.showModal();window.naLenis?.stop();schedule();};
  dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{window.naLenis?.start();open.focus({preventScroll:true});started=performance.now();schedule();});
  document.addEventListener('visibilitychange',schedule);new IntersectionObserver(([e])=>{const next=e.intersectionRatio>.6 && !root.inert;if(next&&!visible)started=performance.now();visible=next;schedule();},{threshold:[0,.6,1]}).observe(root);
  root.addEventListener('keydown',e=>{if(dialog.open)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));}});
  let touch=null;open.addEventListener('touchstart',e=>{touch=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});open.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){e.preventDefault();show(index+(dx<0?1:-1));}},{passive:false});
  const stage=document.querySelector('#stage');
  if(stage && document.querySelector('#journey.has-tour') && !reduced.matches){
    stage.append(root);root.classList.add('showcase-integrated');
    const sync=()=>{const ready=stage.classList.contains('showcase-ready');root.inert=!ready;root.setAttribute('aria-hidden',String(!ready));const next=ready && root.getBoundingClientRect().bottom>innerHeight*.6 && root.getBoundingClientRect().top<innerHeight*.4;if(next&&!visible)started=performance.now();visible=next;schedule();};
    new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['class']});sync();
  }
  root.hidden=false;show(0);
})();
