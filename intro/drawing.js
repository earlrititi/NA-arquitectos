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
  journey.classList.add('is-ready');
  const svg = stage.querySelector('svg');
  const cue = stage.querySelector('.scroll-cue');
  const corridor = stage.querySelector('#corridor');
  const photograph = corridor?.querySelector('img');
  let photoReady = false, frame = null, lastCamera = null;
  // A second vector layer sits over the photograph, clipped to the same
  // doorway. Opaque leaves reveal the photo geometrically, not by a crossfade.
  const leaves = mk('svg', { id: 'corridor-leaves', 'aria-hidden': 'true' }, corridor);
  const leafLeft = mk('path', { class: 'passage-leaf' }, leaves);
  const leafRight = mk('path', { class: 'passage-leaf' }, leaves);
  const leafHandle = mk('path', { class: 'passage-handle' }, leaves);
  const bag = disposer();
  const tour = opening && window.createNaTour?.(journey, stage, bag, (ready = false) => {
    photoReady = ready;
    corridor.hidden = !ready;
    journey.classList.toggle('has-corridor', ready);
    previous = '';
    frame = null;
    if (!manual) onScroll();
    render();
  });
  const drawingDuration = 6;
  const duration = 6;
  const headerEnd = 5.2;
  const scroll = spring(0, { eps: .0001 });
  let elapsed = 0, manual = false, previous = '';
  const smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const handEase = v => { v = clamp(v, 0, 1); const inv = 1 - v; return 1 - inv * inv * inv; };
  const phase = (t, start, span) => smooth((t - start) / span);
  const camPhase = (t, start, span) => { const v = clamp((t - start) / span, 0, 1); return v + (smooth(v) - v) * 0.33; };
  const drawingEnd = .74;

  function measureFrame() {
    const box = svg.getBoundingClientRect();
    const stageBox = stage.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    frame = { width: stage.clientWidth, height: stage.clientHeight,
      unit: box.width / vb.width, svgX: box.left-stageBox.left,
      svgY: box.top-stageBox.top, vx: vb.x, vy: vb.y };
    frame.opening = access.framing(frame.width, frame.height);
    frame.range = Math.max(1, journey.offsetHeight - stage.offsetHeight);
    frame.storyHeight = document.getElementById("bosque")?.offsetHeight || 0;
    frame.top = journey.getBoundingClientRect().top + window.scrollY;
  }

  // One clock for the artwork, the two statements and the header.
  const lines = message ? [...message.querySelectorAll('.intro-line > span')] : [];
  const lineStarts = [3.15, 3.27, 3.63, 3.73];
  const header = opening && document.querySelector('.page-inicio > .nav');
  const controls = header ? [
    ...header.querySelectorAll('.navigation a'),
    header.querySelector('.lang'),
    header.querySelector('.menu-toggle')
  ] : [];
  const controlStarts = [3.82, 3.95, 4.06, 4.16, 4.25, 4.33];
  const brand = header?.querySelector('.identity');
  let lastHeaderTime = -1, headerReturn = 0;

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
    if (!header) return;
    if (header.matches(':focus-within, .menu-open')) t = headerEnd;
    t = clamp(t, controlStarts[0], headerEnd);
    if (t === lastHeaderTime) return;
    lastHeaderTime = t;
    controls.forEach((node, i) => {
      enter(node, clamp((t - controlStarts[i]) / .33, 0, 1), 32);
    });
    enter(brand, clamp(1 - (headerEnd - t) / .54, 0, 1), -145);
    // Fade the glass with the last link so it leaves no empty strip.
    const glass = phase(t, controlStarts[0], .33);
    header.style.opacity = glass === 1 ? '' : String(glass);
    header.style.pointerEvents = glass < .2 ? 'none' : '';
  }

  // Keyboard focus must always reveal the navigation, even during the tour.
  if (header) {
    bag.on(header, 'focusin', () => renderHeader(headerEnd));
    bag.on(header, 'focusout', () => queueMicrotask(() => {
      previous = '';
      render();
    }));
  }

  let lastTextTime = -1;
  function renderMessage(t, x, reduced) {
    if (!message) return;
    // Three consecutive scroll intervals: left copy, header, right copy.
    const progress = reduced ? 0 : x;
    const headerStart = .024, headerStop = .056;
    const leftExit = phase(progress, 0, headerStart);
    const rightExit = phase(progress, headerStop, .024);
    const [left, right] = message.children;
    left.style.opacity = String(1 - leftExit);
    left.style.transform = leftExit ? `translateX(calc(${-100 * leftExit}% - ${5 * leftExit}vw))` : '';
    right.style.opacity = String(1 - rightExit);
    right.style.transform = rightExit ? `translateY(${rightExit * 85}%)` : '';
    if (lastTextTime !== t) {
      lines.forEach((line, i) => {
        const progress = clamp((t - lineStarts[i]) / .8, 0, 1);
        enter(line, progress, 86, -24);
      });
      lastTextTime = t;
    }
    // Scrub the actual entrance backwards. Restore it as the next section arrives.
    const travel = clamp((progress - headerStart) / (headerStop - headerStart), 0, 1) * (1 - headerReturn);
    const reverseTime = headerEnd - travel * (headerEnd - controlStarts[0]);
    renderHeader(Math.min(t, reverseTime));
  }

  // Continue the frontal drawing through the actual rectangular door.
  // Camera, photo aperture and leaf projections use a single scroll value.
  const projectedBounds = points => ({
    left: Math.min(...points.map(p=>p[0])),
    right: Math.max(...points.map(p=>p[0])),
    top: Math.min(...points.map(p=>p[1])),
    bottom: Math.max(...points.map(p=>p[1]))
  });
  const pathData = points => 'M'+points.map(p=>p.join(',')).join('L')+'Z';
  function revealCorridor(f, reduced) {
    if (!photoReady) return;
    if (reduced || f <= 0 || !lastCamera) {
      access.root.removeAttribute('transform');
      access.passageActive(false);
      leaves.style.display = 'none';
      corridor.style.removeProperty('opacity');
      corridor.style.removeProperty('clip-path');
      photograph.style.removeProperty('transform');
      svg.style.removeProperty('opacity');
      stage.dataset.doorOpen = '0.0000';
      stage.dataset.zoom = '1.0000';
      return;
    }

    const { width:w, height:h, unit, svgX, svgY, vx, vy } = frame;
    const screen = ([x,y]) => [svgX+(x-vx)*unit, svgY+(y-vy)*unit];
    const toSvg = ([x,y]) => [vx+(x-svgX)/unit,vy+(y-svgY)/unit];
    const swing = camPhase(f, 0, .345);
    const geo = access.passageGeometry(lastCamera,swing);
    const base = projectedBounds(geo.aperture.map(screen));
    const center = [(base.left+base.right)/2,(base.top+base.bottom)/2];
    const doorW = base.right-base.left, doorH = base.bottom-base.top;
    const maxZoom = Math.max((w+4)/doorW,(h+4)/doorH);
    // Cubic Hermite in log scale. Match the approach velocity at the
    // threshold and keep moving right through the last scroll sample.
    const logEnd = Math.log(maxZoom);
    const entry = lastCamera.exitRate*(1-drawingEnd)/drawingEnd;
    const travel = smooth(f) + f*(1-f)*((1-f)*entry/logEnd - f*(tour?.active ? 0 : .68));
    const zoom = Math.exp(logEnd*travel);
    const pan = tour?.active ? smooth(f) : f;
    const target = [center[0]+(w/2-center[0])*pan,center[1]+(h/2-center[1])*pan];
    const move = ([x,y]) => [target[0]+(x-center[0])*zoom,target[1]+(y-center[1])*zoom];
    const map = point => move(screen(point));
    const c = toSvg(center), t = toSvg(target);
    access.root.setAttribute('transform',`translate(${t[0]} ${t[1]}) scale(${zoom}) translate(${-c[0]} ${-c[1]})`);
    access.passageActive(true);

    const full = projectedBounds(geo.aperture.map(map));
    // The projected jambs alone reveal the stationary first frame.
    const left = clamp(full.left,0,w), right = clamp(full.right,0,w);
    const top = clamp(full.top,0,h), bottom = clamp(full.bottom,0,h);
    const complete = left===0 && right===w && top===0 && bottom===h;
    corridor.style.clipPath = complete ? 'none' : `inset(${top}px ${w-right}px ${h-bottom}px ${left}px)`;
    corridor.style.opacity = '1';
    if (!tour?.active) {
      // Follow the moving doorway even after one edge leaves the viewport.
      // On portrait screens, use the remaining height to keep pushing forward
      // after the full width is visible. End on the original START exactly.
      const nw = photograph.naturalWidth, nh = photograph.naturalHeight;
      const bounds = corridor.dataset.arch.split(' ').map(Number);
      const ax = (bounds[0]+bounds[2])*nw/2, ay = (bounds[1]+bounds[3])*nh/2;
      const endFit = Math.max(w/nw,h/nh);
      const widthFit = w/doorW;
      // Leave room for forward travel once both jambs are off screen.
      // The 1.5% START overscan is spent at the end on narrow viewports.
      const startFit = doorW/nw;
      const finalScale = endFit*1.015;
      const narrow = widthFit < maxZoom/1.015;
      const grow = clamp((zoom-widthFit)/(maxZoom-widthFit),0,1);
      const fit = narrow
        ? Math.min(startFit*zoom,w/nw)+(finalScale-w/nw)*grow
        : startFit*Math.pow(finalScale/startFit,travel);
      const scale = f===1 ? finalScale : Math.max(fit,(right-left)/nw,(bottom-top)/nh);
      const tx = clamp(target[0]-ax*scale,right-nw*scale,left);
      const ty = clamp(target[1]-ay*scale,bottom-nh*scale,top);
      photograph.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${scale})`;

    }

    // Keep the frame opaque until the opening covers all four edges.
    leaves.style.display = tour?.active && complete ? 'none' : 'block';
    leaves.setAttribute('viewBox',`0 0 ${w} ${h}`);
    leafLeft.setAttribute('d',pathData(geo.left.map(map)));
    leafRight.setAttribute('d',pathData(geo.right.map(map)));
    leafHandle.setAttribute('d',pathData(geo.handle.map(map)));
    // No white drawing remains once the open portal is outside the viewport.
    svg.style.opacity = tour?.active ? (complete ? '0' : '1') : String(1-phase(f,.77,.17));
    stage.dataset.doorOpen = swing.toFixed(4);
    stage.dataset.zoom = zoom.toFixed(4);
  }

  // Keep the entire supplied drawing intact in one world-space plane.
  const original = [...svg.children].filter(n => !['defs', 'style', 'title', 'desc'].includes(n.tagName));
  const plane = mk('g', { id: 'drawing-plane' }, svg);
  original.forEach(node => plane.append(node));
  const logo = plane.querySelector('#logotipo');
  // Opaque blue logo faces sit above every drafting line, so no construction
  // stroke can show through or cross the filled N, + or A.
  const blueFaces = mk('g', { id: 'logo-blue-faces', 'aria-hidden': 'true' }, plane);
  for (const source of logo.children) {
    mk('path', {
      d: source.getAttribute('d'),
      fill: '#234765',
      'fill-rule': 'evenodd',
      stroke: 'none'
    }, blueFaces);
  }
  blueFaces.style.opacity = '0';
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
      start = { 'letra-n': 0.9, 'signo-mas': 2.75, 'letra-a': 2.05 }[node.id];
      const speed = node.id === 'signo-mas' ? 420 : 300;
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
      if (mark) {
        node.style.fill = 'none';
      }
    }
    for (const item of labels) reveal(item, phase(t, item.start, item.span));
  }

  function pose(p, x, camera) {
    // Clear the logo drafting plane as the house starts growing. Let the
    // extruded mark hand off slightly later so the door retains its anchor.
    const planeFade = 1 - phase(x,.19,.125);
    const volumeFade = 1 - phase(x,.235,.145);
    plane.style.opacity = String(planeFade * (1 - 0.78 * p));
    building.style.opacity = String(volumeFade);
    if (!volumeFade) {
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
    const progress = reduced ? 0 : clamp(scroll.x,0,1);
    if (!frame) measureFrame();
    const total = tour ? tour.update(progress, reduced, frame) : progress;
    const x = reduced ? (location.hash === '#puerta-n' ? .3375 : .64) : clamp(total / drawingEnd, 0, 1);
    const passage = photoReady ? clamp((total - drawingEnd) / (1 - drawingEnd), 0, 1) : 0;
    const p = camPhase(x, 0, .185);
    const front = phase(x, .694, .306);
    const t = reduced ? duration : Math.max(elapsed, duration * smooth(x / .084));
    const key = `${t}:${total}:${x}:${headerReturn}`;
    if (key === previous) return;
    previous = key;
    if (t !== drawnTime) {
      draw(t * (drawingDuration / duration));
      drawnTime = t;
    }
    const poseKey = `${x}:${frame.unit}:${frame.width}:${frame.height}`;
    if (poseKey !== lastPose) {
      const camera = access.camera(x,p,frame,faceAnchor);
      lastCamera = camera;
      pose(p,x,camera);
      access.render(x,camera);
      lastPose = poseKey;
    }
    // Return to the architectural outline as soon as the scroll begins.
    const ink = phase(t * (drawingDuration / duration), drawingDuration - .65, .65) * (1 - phase(x, 0, .045));
    blueFaces.style.opacity = String(ink);
    renderMessage(t, x, reduced);
    revealCorridor(passage, reduced);
    stage.dataset.state = reduced ? 'static' : t < duration - 1e-6 ? 'drawing'
      : passage >= 1 ? 'corridor' : passage > .345 ? 'zoom' : passage > 0 ? 'opening'
      : front > .999 ? 'frontal' : front > 0 ? 'approach' : x >= .63 ? 'elevation'
      : x >= .442 ? 'facades' : x >= .209 ? 'door' : x > .185 ? 'portico' : p > 0 ? 'volume' : 'finished';
    stage.dataset.progress = p.toFixed(4);
    stage.dataset.approach = front.toFixed(4);
    stage.dataset.door = phase(x,.209,.121).toFixed(4);
    stage.dataset.reveal = passage.toFixed(4);
    cue.style.opacity = String(1-smooth(x/.074));
    opening?.classList.toggle('on-photo', !reduced && passage > .87);
  }

  const gs = window.gsap;
  const st = window.ScrollTrigger;
  let scrubTween = null, trigger = null, scrubTarget = NaN;
  const useGsap = Boolean(opening && gs && st);
  if (useGsap) gs.registerPlugin(st);
  function moveTo(target, immediate = false) {
    if (!useGsap) return;
    if (!immediate && !reducedMotion() && scrubTween && scrubTarget === target) return;
    if (scrubTween) scrubTween.kill();
    tour?.stopWater();
    scrubTween = null;
    scrubTarget = target;
    if (immediate || reducedMotion()) {
      scroll.x = target;
      scroll.v = 0;
      render();
      return;
    }
    scrubTween = gs.to(scroll, {
      x: target, duration: .85, ease: 'power3.out', overwrite: true,
      onUpdate: render,
      onComplete: () => { scroll.x = target; scroll.v = 0; scrubTween = null; render(); if (tour?.inFilm(target)) tour.settleWater(); }
    });
  }
  bag.add(() => { scrubTween?.kill(); trigger?.kill(); });
  let restTimer;
  bag.add(() => clearTimeout(restTimer));
  function advance(dt) {
    if (!tour?.active || !tour.inFilm(scroll.x) || !tour.inFilm(scroll.t)) return stepS(scroll, dt);
    // One refresh-rate-independent lerp instead of stacking it on the spring.
    scroll.v = 0;
    scroll.x += (scroll.t - scroll.x) * (1 - Math.pow(.90, dt * 60));
    return Math.abs(scroll.t - scroll.x) > scroll.eps;
  }
  const loop = register(stage, dt => {
    if (manual) return false;
    elapsed = Math.min(duration, elapsed + dt);
    const moving = useGsap ? false : advance(dt);
    if (!useGsap && !moving) { scroll.x = scroll.t; scroll.v = 0; }
    render();
    return !reducedMotion() && (elapsed < duration || moving);
  });
  function onScroll() {
    manual = false;
    if (!frame) measureFrame();
    const offset = window.scrollY - frame.top;
    headerReturn = clamp((offset - frame.range - frame.storyHeight) / (frame.height * .35), 0, 1);
    scroll.t = reducedMotion() ? 0 : clamp(offset / frame.range, 0, 1);
    // A fractional viewport anchor can land half a CSS pixel outside the film.
    if (tour?.active) scroll.t = tour.align(scroll.t, frame.range);
    clearTimeout(restTimer);
    restTimer = null;
    if (!useGsap && tour?.active && tour.inFilm(scroll.t)) {
      restTimer = setTimeout(() => {
        restTimer = null;
        if (manual || reducedMotion() || !tour.active) return;
        scroll.t = tour.restAt(scroll.t);
        loop.wake();
      }, 175);
    }
    opening?.classList.toggle('in-intro', offset < frame.range + frame.storyHeight + frame.height*.94);
    // A landing on an anchor or a restored page can be outside the observer.
    if (useGsap) {
      if (reducedMotion() || scroll.t !== scroll.x || scrubTween) moveTo(scroll.t, offset >= frame.range + frame.height || offset < -frame.height);
    } else if (offset >= frame.range + frame.height || offset < -frame.height) {
      scroll.x = scroll.t;
      scroll.v = 0;
      render();
    }
    loop.wake();
  }
  bag.add(loop.unregister);
  if (useGsap) {
    trigger = st.create({
      trigger: journey, start: 'top top', end: 'bottom top',
      onUpdate: onScroll, onRefresh: () => { frame = null; onScroll(); }
    });
    // Native listener also handles the header after the trigger range.
    bag.on(window, 'scroll', () => {
      if (!trigger.isActive) onScroll();
    }, { passive: true });
  } else bag.on(window, 'scroll', onScroll, { passive: true });
  bag.on(window, 'hashchange', () => { if (reducedMotion()) render(); });
  bag.on(window, 'resize', () => { previous = ''; frame = null; onScroll(); render(); });
  bag.on(matchMedia('(prefers-reduced-motion: reduce)'), 'change', () => { previous = ''; frame = null; onScroll(); render(); });
  if (opening) photograph?.remove();
  if (!opening && photograph && corridor.dataset.src) {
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
    seek(seconds, progress = 0) { scrubTween?.kill(); scrubTween = null; headerReturn = 0; manual = true; elapsed = clamp(seconds, 0, duration); scroll.x = scroll.t = clamp(progress, 0, 1); render(); },
    play() { manual = false; elapsed = 0; onScroll(); },
    get settled() { return manual || reducedMotion() || (!scrubTween && !restTimer && scroll.x === scroll.t && scroll.v === 0); },
    destroy: bag.dispose,
  };
  onScroll(); render();
})();
