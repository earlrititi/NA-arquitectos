(() => {
  const data = window.NAProjects;
  const stage = document.querySelector('.orbit-stage');
  if (!stage || !data?.length) return;
  const ambient = document.createElement('div');
  ambient.className = 'orbit-ambient';
  const progress = document.createElement('div');
  progress.className = 'orbit-progress';
  progress.innerHTML = '<output></output><div><span></span></div>';
  stage.prepend(ambient);stage.append(progress);
  let previous = -1;
  const world = stage.querySelector('.orbit-world');
  const dialog = document.querySelector('#orbit-description');
  const photos = document.querySelector('#orbit-photos');
  const title = document.querySelector('#orbit-title');
  const en = document.documentElement.lang === 'en';
  const label = project => project.title
    .replace(/\b(Del|En|De|Los|Las|La)\b/g, word => word.toLowerCase())
    .replace(/\bVpp\b/, 'VPP').replace(/\bRt\b/, 'RT').replace(/\bNp\b/, 'NP')
    .replace(/\bRio\b/, 'Río').replace(/\bAvila\b/, 'Ávila').replace(/\bTorrejon\b/, 'Torrejón');
  const view = en ? 'View project' : 'Ver proyecto';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (en) {
    stage.setAttribute('aria-label','Project gallery');
    document.querySelector('#orbit-expand').setAttribute('aria-label','Close project');
  }
  const mod = x => ((x % data.length) + data.length) % data.length;
  const distance = x => mod(x + data.length / 2) - data.length / 2;
  const start = Math.max(0, data.findIndex(p => p.slug === 'casa-del-bosque'));
  let position = start, target = start + (reduce.matches ? 0 : .038), selected = start, hover = -1;
  let drag = null, suppressClick = false, paused = false, holdUntil = 0;
  let last = 0, raf = 0, speed = .38, inView = true;
  let width, card, gap, step, height, bend, radius;

  function openProject(i) {
    position = target = i;
    hover = -1;
    speed = 0;
    title.textContent = label(data[i]);
    photos.replaceChildren(...data[i].photos.map((src,j) => {
      const img = new Image();
      img.src = src;
      img.alt = label(data[i]) + ' · ' + (j + 1);
      return img;
    }));
    dialog.showModal();
    dialog.scrollTop = 0;
    wake();
  }

  const panels = data.map((project,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'orbit-panel';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label', view + ' · ' + label(project));
    const img = new Image();
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    const copy = document.createElement('span');
    copy.className = 'orbit-copy';
    const name = document.createElement('strong');
    name.textContent = label(project);
    const cta = document.createElement('span');
    cta.className = 'orbit-cta';
    cta.textContent = view;
    copy.append(name, cta);
    button.append(img, copy);
    button.addEventListener('click', e => {
      if (!suppressClick || !e.detail) openProject(i);
    });
    button.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' && hover !== i && !drag && !dialog.open) { hover = i; wake(); }
    });
    button.addEventListener('pointerleave', () => {
      if (hover === i) { hover = -1; wake(); }
    });
    world.append(button);
    return button;
  });

  // One shared curve across the entire strip. The centre is 3:4 and the
  // outer edges are about 28% taller. All panels keep their horizontal pitch.
  function resize() {
    width = stage.clientWidth;
    // Use the available screen height, including headroom for the taller edge cards.
    card = Math.min(width * .74, Math.max(130, stage.clientHeight * .525));
    gap = card * .1;
    step = card + gap;
    height = card * 4 / 3;
    radius = card * .064;
    bend = Math.min(.28, .28 * width / (card * 5));
    stage.style.setProperty('--card', card + 'px');
    stage.style.setProperty('--radius', radius + 'px');
    wake();
  }

  function paint() {
    if (!width) return;
    selected = mod(Math.round(position));
    const active = hover >= 0 ? hover : selected;
    if(previous !== selected){previous=selected;ambient.style.backgroundImage='url("'+data[selected].photos[0]+'")';progress.querySelector('output').textContent=String(selected+1).padStart(2,'0')+' / '+data.length;progress.querySelector('span').style.transform='scaleX('+((selected+1)/data.length)+')';}
    panels.forEach((button, i) => {
      const x = distance(i - position) * step;
      const visible = Math.abs(x) < width / 2 + card / 2;
      if (!visible) {
        if (!button.hidden) {
          button.hidden = true;
          button.classList.remove('is-active');
        }
        button.orbitFrame = null;
        return;
      }
      if (button.hidden) button.hidden = false;
      const img = button.firstElementChild;
      if (!img.hasAttribute('src')) img.src = data[i].photos[0];
      const tab = i === selected ? 0 : -1;
      if (button.tabIndex !== tab) button.tabIndex = tab;
      button.classList.toggle('is-active', i === active);
      const d = distance(i-position), abs = Math.abs(d);
      button.style.transform = `translate3d(${d*step*.8-card/2}px,-50%,0) rotateY(${-Math.max(-1,Math.min(1,d))*48}deg) scale(${1-Math.min(abs,.9)*.22})`;
      button.style.height = height+'px';
      button.style.zIndex = 100-Math.round(abs*10);
      button.style.opacity = Math.max(0,1-Math.max(0,abs-1)*.35);
    });

  }

  function wake() {
    if (!raf && !document.hidden && inView) raf = requestAnimationFrame(render);
  }
  function render(now) {
    raf = 0;
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    const auto = !reduce.matches && !paused && !drag && !dialog.open &&
      !stage.matches(':focus-visible, :has(:focus-visible)') && now >= holdUntil;
    // The recording advances by 0.38 panel spacings per second.
    const desired = auto && hover < 0 ? .38 : 0;
    speed += (desired - speed) * (1 - Math.exp(-dt / 90));
    if (auto && speed > .001) target += speed * dt / 1000;
    if (drag || reduce.matches || Math.abs(target-position) < .0001) position = target;
    else position += (target - position) * (1 - Math.exp(-dt / 100));
    paint();
    if (position !== target || desired || (auto && speed > .001)) wake();
    else last = 0;
  }

  let timer;
  function hold() {
    speed = 0;
    holdUntil = performance.now() + 3000;
    clearTimeout(timer);
    timer = setTimeout(wake, 3010);
    wake();
  }
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      stage.focus({preventScroll:true});
      hover = -1;
      target = Math.round(target) + (e.key === 'ArrowLeft' ? -1 : 1);
      hold();
    } else if (e.key === 'Enter' && e.target === stage) {
      e.preventDefault();
      openProject(mod(Math.round(target)));
    } else if (e.code === 'Space' && e.target === stage) {
      e.preventDefault();
      paused = !paused;
      if (!paused) stage.blur();
      wake();
    }
  });
  stage.addEventListener('focusin', wake);
  stage.addEventListener('focusout', wake);
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    suppressClick = false;
    drag = { id:e.pointerId, x:e.clientX, start:position };
    target = position;
    speed = 0;
    wake();
  });
  stage.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!suppressClick && Math.abs(dx) < 6) return;
    if (!suppressClick) stage.setPointerCapture(e.pointerId);
    suppressClick = true;
    hover = -1;
    target = drag.start - dx / step;
    wake();
  });
  function end(e) {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    if (suppressClick) target = Math.round(target);
    hold();
  }
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('lostpointercapture', end);
  stage.addEventListener('pointerleave', () => { hover = -1; wake(); });
  document.querySelector('#orbit-expand').onclick = () => dialog.close();
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { hover = -1; hold(); });
  reduce.addEventListener('change', wake);
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    last = 0;
    wake();
  }).observe(stage);
  new ResizeObserver(resize).observe(stage);
  resize();
  paint();
})();
