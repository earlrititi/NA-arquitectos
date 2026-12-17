/* Shared NA intro. The clock draws only the existing mark. All architecture
   and the transition to the hall are functions of native scroll position. */
(() => {
  if (!window.HL || !window.createAccessV08 || !document.querySelector('#journey #stage')) return;
  const { mk, register, disposer, spring, stepS, clamp, reducedMotion } = HL;
  const stage = document.querySelector('#stage');
  const journey = document.querySelector('#journey');
  const opening = journey.closest('.home-opening');
  const message = opening?.querySelector('.intro-message');
  if (message) {
    stage.prepend(message);
    message.hidden = false;
  }
  const signature = stage.querySelector('#arquitectos');
  journey.classList.add('is-ready');
  const svg = stage.querySelector('svg');
  const cue = stage.querySelector('.scroll-cue');
  const corridor = stage.querySelector('#corridor');
  const photograph = corridor?.querySelector('img');
  let photoReady = false, frame = null;
  const bag = disposer();
  const drawingDuration = 7.2;
  const duration = opening ? 5.2 : drawingDuration;
  // Start the home page with the first guide strokes already visible.
  const firstStroke = opening ? .18 : 0;
  const scroll = spring(0, { eps: .0001 });
  let elapsed = 0, manual = false, previous = '';
  const smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const handEase = v => { v = clamp(v, 0, 1); const inv = 1 - v; return 1 - inv * inv * inv; };
  const phase = (t, start, span) => smooth((t - start) / span);
  const camPhase = (t, start, span) => { const v = clamp((t - start) / span, 0, 1); return v + (smooth(v) - v) * 0.33; };
  const mix = (a, b, t) => a + (b - a) * t;
  const drawingEnd = .80;

  function measureFrame() {
    const box = svg.getBoundingClientRect();
    frame = { width: stage.clientWidth, height: stage.clientHeight,
      unit: box.width / svg.viewBox.baseVal.width };
    frame.opening = access.framing(frame.width, frame.height);
    frame.range = Math.max(1, journey.offsetHeight - stage.offsetHeight);
    frame.top = journey.getBoundingClientRect().top + window.scrollY;
  }

  // One clock for the artwork, the two statements and the header.
  const lines = message ? [...message.querySelectorAll('.intro-line > span')] : [];
  const lineStarts = [2.4, 2.52, 2.88, 2.98];
  const header = opening && document.querySelector('.page-inicio > .nav');
  const controls = header ? [
    ...header.querySelectorAll('.navigation a'),
    header.querySelector('.lang'),
    header.querySelector('.menu-toggle')
  ] : [];
  const controlStarts = [3.82, 3.95, 4.06, 4.16, 4.25, 4.33];
  const brand = header?.querySelector('.identity');
  let headerFinished = false;

  function enter(node, progress, from, tilt = 0) {
    if (progress === 1) {
      node.style.removeProperty('opacity');
      node.style.removeProperty('transform');
      node.style.removeProperty('pointer-events');
      return;
    }
    const rest = 1 - handEase(progress);
    node.style.opacity = String(smooth(progress));
    node.style.transform = `translateY(${from * rest}%)` +
      (tilt ? ` perspective(12em) rotateX(${tilt * rest}deg)` : '');
    if (header?.contains(node)) node.style.pointerEvents = progress < .2 ? 'none' : '';
  }

  function renderHeader(t) {
    if (!header || headerFinished) return;
    controls.forEach((node, i) => {
      enter(node, clamp((t - controlStarts[i]) / .33, 0, 1), 32);
    });
    enter(brand, clamp(1 - (duration - t) / .54, 0, 1), -145);
    headerFinished = t === duration;
  }

  // Never leave keyboard navigation or an early scroll waiting for the intro.
  if (header) bag.on(header, 'focusin', () => renderHeader(duration));

  let lastTextTime = -1;
  function renderMessage(t, x, reduced) {
    if (!message) return;
    const hold = reduced ? 1 : 1 - phase(x, 0, .045);
    for (const block of message.children) block.style.opacity = String(hold);
    if (lastTextTime !== t) {
      lines.forEach((line, i) => {
        const progress = clamp((t - lineStarts[i]) / .8, 0, 1);
        enter(line, progress, 86, -24);
      });
      lastTextTime = t;
    }
    renderHeader(reduced || x > 0 ? duration : t);
  }

  // This is a separate shot. The drawing holds its own geometry while the
  // photograph is revealed through a rectangular opening, never an arch morph.
  function revealCorridor(f, reduced) {
    if (!photoReady) return;
    access.door.style.opacity = String(1-phase(f,0,.135));
    if (reduced) {
      corridor.style.removeProperty('opacity');
      corridor.style.removeProperty('clip-path');
      photograph.style.removeProperty('transform');
      svg.style.removeProperty('opacity');
      return;
    }
    const { width: w, height: h, opening: {side,above,below} } = frame;
    const dissolve = phase(f, .135, .215);
    const open = phase(f, .28, .64);
    const bounds = corridor.dataset.arch.split(' ').map(Number);
    const nw = photograph.naturalWidth, nh = photograph.naturalHeight;
    const ax = (bounds[0]+bounds[2]) * nw/2, ay = (bounds[1]+bounds[3]) * nh/2;
    const insetX = Math.max(0,w/2-side)*(1-open);
    const top = Math.max(0,h/2-above)*(1-open);
    const bottom = Math.max(0,h/2-below)*(1-open);
    // Let the whole fixed arch read before expanding to the agreed START crop.
    const apertureW = w-2*insetX, apertureH = h-top-bottom;
    const scale = Math.max(apertureW/nw, apertureH/nh)*1.015;
    const tx = clamp(w/2-ax*scale, w-insetX-nw*scale, insetX);
    const ty = clamp((top+h-bottom)/2-ay*scale, h-bottom-nh*scale, top);
    photograph.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${scale})`;
    corridor.style.clipPath = open === 1 ? 'none' : `inset(${top}px ${insetX}px ${bottom}px)`;
    corridor.style.opacity = String(dissolve);
    svg.style.opacity = String(1-phase(f, .34, .57));
  }

  // Keep the entire supplied drawing intact in one world-space plane.
  const original = [...svg.children].filter(n => !['defs', 'style', 'title', 'desc'].includes(n.tagName));
  const plane = mk('g', { id: 'drawing-plane' }, svg);
  original.forEach(node => plane.append(node));
  const logo = plane.querySelector('#logotipo');
  const cotas = plane.querySelector('#cotas');
  const defs = svg.querySelector('defs') || mk('defs', {}, svg);
  for (const path of logo.children) path.setAttribute('fill', 'none');

  // Drafting order: the strokes before each non-empty label form one cota.
  const units = [];
  let pending = [];
  for (const node of [...cotas.children]) {
    if (node.tagName.toLowerCase() === 'text') {
      if (!node.textContent.trim()) continue;
      units.push({ strokes: pending, text: node });
      pending = [];
    } else pending.push(node);
  }

  // Cotas run one after another. Inside a cota the extension
  // lines arrive, then the dimension line, then its ticks.
  const cotasStart = 1.0, cotasStep = 0.095;
  const cotaTime = new Map();
  const labels = [];
  units.forEach((unit, k) => {
    const at = cotasStart + k * cotasStep;
    for (const node of unit.strokes) {
      const cls = node.getAttribute('class') || '';
      const kind = cls.includes('ext') ? 0 : cls.includes('dim') ? 1 : 2;
      cotaTime.set(node, kind === 0 ? { start: at, span: 0.5, kind }
        : kind === 1 ? { start: at + 0.14, span: 0.85, kind }
        : { start: at + 0.72, span: 0.32, kind });
    }
    const text = unit.text;
    const clip = mk('clipPath', { id: `cota-clip-${k}` }, defs);
    const rect = mk('rect', {}, clip);
    labels.push({ text, clip, rect, start: at + 0.86, span: 0.58, box: null });
  });

  let guide = 0;
  const strokes = [...plane.querySelectorAll('path,line,polyline,circle')]
    .map(node => {
    const timed = cotaTime.get(node);
    const mark = node.closest('#logotipo');
    const length = node.getTotalLength();
    let start, span, ease;
    if (timed) {
      start = timed.start; span = timed.span;
      ease = timed.kind === 2 ? 'tick' : timed.kind === 0 ? 'ext' : 'dim';
    } else if (mark) {
      start = { 'letra-n': 0.9, 'signo-mas': 3.1, 'letra-a': 3.5 }[node.id];
      const speed = node.id === 'signo-mas' ? 420 : 360;
      span = clamp(length / speed, node.id === 'signo-mas' ? 0.9 : 2.2, node.id === 'signo-mas' ? 1.4 : 3.8);
      ease = 'mark';
    } else {
      start = (guide++ % 17) * 0.06;
      span = 1.1 + (length % 90) / 220;
      ease = 'guide';
    }
    return { node, start, span, ease, mark, length,
      dashed: node.matches('.axis,.detail') || Boolean(timed && node.tagName.toLowerCase() === 'circle') };
  });
  const volume = mk('g', { id: 'volume', 'aria-hidden': 'true', display: 'none' }, svg);
  function fixedStroke(node, width = 1) {
    node.style.strokeWidth = `${width}px`;
    node.setAttribute('vector-effect', 'non-scaling-stroke');
    return node;
  }
  const building = mk('g', { id: 'building' }, volume);
  const walls = mk('g', { 'stroke-linejoin': 'miter', 'stroke-width': 0.9, stroke: '#234765' }, building);
  const tops = mk('g', {}, building);
  const faces = [];

  function contours(d) {
    const tokens = d.match(/[MLHVZ]|-?\d+(?:\.\d+)?/g);
    let x = 0, y = 0, ring = [], result = [];
    for (let i = 0; i < tokens.length;) {
      const cmd = tokens[i++];
      if (cmd === 'Z') { result.push(ring); ring = []; continue; }
      if (cmd === 'M' || cmd === 'L') { x = +tokens[i++]; y = +tokens[i++]; }
      else if (cmd === 'H') x = +tokens[i++];
      else if (cmd === 'V') y = +tokens[i++];
      else throw new Error('Unsupported source contour');
      ring.push([x, y]);
    }
    return result;
  }
  for (const path of logo.children) {
    contours(path.getAttribute('d')).forEach((ring, hole) => {
      const area = ring.reduce((sum, a, i) => { const b = ring[(i + 1) % ring.length]; return sum + a[0] * b[1] - b[0] * a[1]; }, 0);
      if ((area > 0) === Boolean(hole)) ring.reverse();
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        faces.push({ a, b, mark: path.id, node: fixedStroke(mk('path', {}, walls)) });
      });
    });
    mk('path', { d: path.getAttribute('d'), fill: '#fff', 'fill-rule': 'evenodd' }, tops);
    const top = path.cloneNode(true);
    top.removeAttribute('id');
    top.setAttribute('fill', 'none');
    top.setAttribute('fill-rule', 'evenodd');
    fixedStroke(top);
    tops.append(top);
  }
  // Rightmost front-facing edge on the N's baseline, next to the plus.
  // Read its endpoints from the original contour, not a viewport coordinate.
  const rightFoot = faces
    .filter(({mark,a,b}) => mark === 'letra-n' && a[1] === b[1])
    .sort((u,v) => v.a[1]-u.a[1] || Math.max(v.a[0],v.b[0])-Math.max(u.a[0],u.b[0]))[0];
  rightFoot.node.id = 'na-cara-entrada';
  const faceAnchor = {
    mid: (rightFoot.a[0]+rightFoot.b[0])/2,
    width: Math.abs(rightFoot.a[0]-rightFoot.b[0]),
    y: rightFoot.a[1],
    height: 62,
  };
  const access = window.createAccessV08(svg, phase);

  function reveal(item, p) {
    item.text.style.removeProperty('opacity');
    if (p === 1) { item.text.style.removeProperty('clip-path'); return; }
    if (!item.box) item.box = item.text.getBBox();
    const box = item.box, pad = 2;
    item.rect.setAttribute('x', box.x - pad);
    item.rect.setAttribute('y', box.y - pad);
    item.rect.setAttribute('width', Math.max(0.001, (box.width + pad * 2) * p));
    item.rect.setAttribute('height', box.height + pad * 2);
    item.text.style.clipPath = `url(#${item.clip.id})`;
  }

  const easeFor = (kind, t) => kind === 'guide' ? smooth(t) : handEase(t);
  function draw(t) {
    for (let i = 0; i < strokes.length; i++) {
      const { node, start, span, length, mark, dashed, ease } = strokes[i];
      const wobble = 1 + ((i % 7) - 3) * 0.02;
      const raw = clamp((t - start) / (span * wobble), 0, 1);
      const p = easeFor(ease, raw);
      if (raw >= 1) {
        node.style.removeProperty('stroke-dasharray');
        node.style.removeProperty('stroke-dashoffset');
        node.style.removeProperty('opacity');
      } else {
        node.style.opacity = String(dashed ? p : raw > 0 ? 1 : 0);
        if (!dashed) {
          node.style.strokeDasharray = `${length} ${length}`;
          node.style.strokeDashoffset = String(length * (1 - p));
        }
      }
      if (mark) node.style.fill = 'none';
    }
    for (const item of labels) reveal(item, phase(t, item.start, item.span));
  }

  function pose(p, x, camera) {
    const fade = 1 - phase(x,.405,.113);
    plane.style.opacity = String(fade * (1 - 0.78 * p));
    building.style.opacity = String(fade);
    if (!fade) {
      volume.setAttribute('display', 'none');
      return;
    }
    const { projectLogo: project, az } = camera;
    const c = Math.cos(az), s = Math.sin(az);
    const height = faceAnchor.height*p;
    function matrix(z) {
      const o = project([0,0], z), a = project([1,0], z), b = project([0,1], z);
      return `matrix(${a[0]-o[0]} ${a[1]-o[1]} ${b[0]-o[0]} ${b[1]-o[1]} ${o[0]} ${o[1]})`;
    }
    if (p < 0.00001) {
      plane.removeAttribute('transform'); logo.style.removeProperty('opacity');
      plane.style.removeProperty('opacity');
      volume.setAttribute('display', 'none');
      tops.style.removeProperty('opacity');
      walls.style.removeProperty('opacity');
      return;
    }
    plane.setAttribute('transform', matrix(0));
    logo.style.opacity = String(1 - smooth(p / 0.25) * 0.88);
    volume.removeAttribute('display');
    const appear = smooth(p / 0.18);
    tops.style.opacity = String(appear);
    walls.style.opacity = String(appear);
    tops.setAttribute('transform', matrix(height));
    const visible = [];
    for (const face of faces) {
      const { a, b, node } = face;
      const nx = b[1] - a[1], ny = a[0] - b[0];
      const facing = nx * s + ny * c;
      node.setAttribute('display', facing > 0.00001 ? 'inline' : 'none');
      if (facing <= 0.00001) continue;
      const points = [project(a), project(b), project(b, height), project(a, height)];
      node.setAttribute('d', `M${points.map(q => q.join(',')).join('L')}Z`);
      const light = 99 - 3 * facing / Math.hypot(nx, ny);
      node.setAttribute('fill', `hsl(208 25% ${light}%)`);
      face.depth = s * (a[0] + b[0]) / 2 + c * (a[1] + b[1]) / 2;
      visible.push(face);
    }
    visible.sort((a, b) => a.depth - b.depth).forEach(f => walls.append(f.node));
  }

  let drawnTime = -1, lastPose = '';
  function render() {
    const reduced = reducedMotion();
    const total = reduced ? 0 : clamp(scroll.x,0,1);
    const x = reduced ? (location.hash === '#puerta-n' ? .3375 : .64) : clamp(total / drawingEnd, 0, 1);
    const passage = photoReady ? clamp((total - drawingEnd) / (1 - drawingEnd), 0, 1) : 0;
    const p = camPhase(x, 0, .185);
    const front = phase(x, .694, .306);
    const t = reduced ? duration : Math.max(elapsed, duration * smooth(x / .084));
    const key = `${t}:${total}:${x}`;
    if (key === previous) return;
    previous = key;
    if (!frame) measureFrame();
    if (t !== drawnTime) {
      draw(mix(firstStroke, drawingDuration, t / duration));
      drawnTime = t;
    }
    const poseKey = `${x}:${frame.unit}:${frame.width}:${frame.height}`;
    if (poseKey !== lastPose) {
      const camera = access.camera(x,p,frame,faceAnchor);
      pose(p,x,camera);
      access.render(x,camera);
      lastPose = poseKey;
    }
    renderMessage(t, x, reduced);
    revealCorridor(passage, reduced);
    stage.dataset.state = reduced ? 'static' : t < duration - 1e-6 ? 'drawing'
      : passage >= .92 ? 'corridor' : passage > 0 ? 'reveal'
      : front > .999 ? 'frontal' : front > 0 ? 'approach' : x >= .63 ? 'elevation'
      : x >= .442 ? 'facades' : x >= .209 ? 'door' : x > .185 ? 'portico' : p > 0 ? 'volume' : 'finished';
    stage.dataset.progress = p.toFixed(4);
    stage.dataset.approach = front.toFixed(4);
    stage.dataset.door = phase(x,.209,.121).toFixed(4);
    stage.dataset.reveal = passage.toFixed(4);
    cue.style.opacity = signature.style.opacity = String(1-smooth(x/.074));
    opening?.classList.toggle('on-photo', !reduced && passage > .87);
  }

  const loop = register(stage, dt => {
    if (manual) return false;
    elapsed = Math.min(duration, elapsed + dt);
    const moving = stepS(scroll, dt);
    if (!moving) { scroll.x = scroll.t; scroll.v = 0; }
    render();
    return !reducedMotion() && (elapsed < duration || moving);
  });
  function onScroll() {
    manual = false;
    if (!frame) measureFrame();
    const offset = window.scrollY - frame.top;
    if (offset > 0) renderHeader(duration);
    scroll.t = reducedMotion() ? 0 : clamp(offset / frame.range, 0, 1);
    opening?.classList.toggle('in-intro', offset < frame.range + frame.height*.94);
    // A landing on an anchor or a restored page can be outside the observer.
    if (offset >= frame.range + frame.height || offset < -frame.height) {
      scroll.x = scroll.t;
      scroll.v = 0;
      render();
    }
    loop.wake();
  }
  bag.add(loop.unregister);
  bag.on(window, 'scroll', onScroll, { passive: true });
  bag.on(window, 'hashchange', () => { if (reducedMotion()) render(); });
  bag.on(window, 'resize', () => { previous = ''; frame = null; onScroll(); render(); });
  bag.on(matchMedia('(prefers-reduced-motion: reduce)'), 'change', () => { previous = ''; frame = null; onScroll(); render(); });
  if (photograph && corridor.dataset.src) {
    bag.on(photograph, 'load', () => {
      if (!photograph.naturalWidth) return;
      photoReady = true;
      corridor.hidden = false;
      journey.classList.add('has-corridor');
      previous = ''; frame = null;
      onScroll(); render();
    });
    photograph.src = corridor.dataset.src;
  }
  window.naIntro = {
    seek(seconds, progress = 0) { headerFinished = false; manual = true; elapsed = clamp(seconds, 0, duration); scroll.x = scroll.t = clamp(progress, 0, 1); render(); },
    play() { headerFinished = false; manual = false; elapsed = 0; onScroll(); },
    get settled() { return manual || reducedMotion() || (scroll.x === scroll.t && scroll.v === 0); },
    destroy: bag.dispose,
  };
  onScroll(); render();
})();
