/* Exact supplied SVG at rest. Hairline owns the clock and continuous spring.
   The custom host preserves the requested lettering, dimensions and palette. */
(() => {
  if (!window.HL) return;
  const { mk, register, disposer, spring, stepS, clamp, reducedMotion } = HL;
  const stage = document.querySelector('#stage');
  const journey = document.querySelector('#journey');
  const svg = stage.querySelector('svg');
  const cue = stage.querySelector('.scroll-cue');
  const bag = disposer();
  const duration = 7.2;
  const scroll = spring(0, { eps: .0001 });
  let elapsed = 0, manual = false, previous = '';
  const smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const phase = (t, start, span) => smooth((t - start) / span);

  // Keep the entire supplied drawing intact in one world-space plane.
  const original = [...svg.children].filter(n => !['defs', 'style', 'title', 'desc'].includes(n.tagName));
  const plane = mk('g', { id: 'drawing-plane' }, svg);
  original.forEach(node => plane.append(node));
  const logo = plane.querySelector('#logotipo');
  const cotas = plane.querySelector('#cotas');
  const defs = svg.querySelector('defs') || mk('defs', {}, svg);

  // Drafting order: the strokes before each non-empty label form one cota.
  const units = [];
  let pending = [];
  for (const node of [...cotas.children]) {
    if (node.tagName.toLowerCase() === 'text') {
      if (!node.textContent.trim()) continue; // empty note left in the source
      units.push({ strokes: pending, text: node });
      pending = [];
    } else pending.push(node);
  }

  // Cotas run one after another (not together). Inside a cota the extension
  // lines arrive, then the dimension line, then its ticks; the number is
  // written while its own dimension line is nearly complete.
  const cotasStart = 1.6, cotasStep = .095;
  const cotaTime = new Map();
  const labels = [];
  units.forEach((unit, k) => {
    const at = cotasStart + k * cotasStep;
    for (const node of unit.strokes) {
      const cls = node.getAttribute('class') || '';
      const kind = cls.includes('ext') ? 0 : cls.includes('dim') ? 1 : 2;
      cotaTime.set(node, kind === 0 ? { start: at, span: .5 }
        : kind === 1 ? { start: at + .14, span: .85 }
        : { start: at + .72, span: .32 });
    }
    const text = unit.text;
    const clip = mk('clipPath', { id: `cota-clip-${k}` }, defs);
    const rect = mk('rect', {}, clip);
    labels.push({ text, clip, rect, start: at + .86, span: .58, box: null });
  });

  let guide = 0;
  const strokes = [...plane.querySelectorAll('path,line,polyline,circle')].map(node => {
    const timed = cotaTime.get(node);
    const mark = node.closest('#logotipo');
    const start = timed ? timed.start
      : mark ? { 'letra-n': 1.1, 'signo-mas': 2.7, 'letra-a': 3.2 }[node.id]
      : (guide++ % 17) * .06;
    return { node, start, span: timed ? timed.span : mark ? 2.2 : 1.15, mark,
      length: node.getTotalLength(),
      dashed: node.matches('.axis,.detail') || Boolean(timed && node.tagName.toLowerCase() === 'circle') };
  });
  const volume = mk('g', { id: 'volume', 'aria-hidden': 'true', display: 'none' }, svg);
  const walls = mk('g', { 'stroke-linejoin': 'miter', 'stroke-width': .9, stroke: '#234765' }, volume);
  const tops = mk('g', {}, volume);
  const faces = [];

  // This source uses rectilinear M/L/H/V/Z contours. Retain every chamfer
  // and the A's inner ring; no sampled curves or approximation of the mark.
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
      const area = ring.reduce((sum, a, i) => { const b = ring[(i + 1) % ring.length]; return sum + a[0]*b[1] - b[0]*a[1]; }, 0);
      if ((area > 0) === Boolean(hole)) ring.reverse();
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        faces.push({ a, b, node: mk('path', {}, walls) });
      });
    });
    // Opaque face below its source hatching hides the far walls correctly.
    mk('path', { d: path.getAttribute('d'), fill: '#fff', 'fill-rule': 'evenodd' }, tops);
    const top = path.cloneNode(true);
    top.removeAttribute('id');
    top.setAttribute('fill', 'url(#hatch)');
    top.setAttribute('fill-rule', 'evenodd');
    tops.append(top);
  }

  function draw(t) {
    for (const { node, start, span, length, mark, dashed } of strokes) {
      const p = phase(t, start, span);
      if (p === 1) {
        node.style.removeProperty('stroke-dasharray');
        node.style.removeProperty('stroke-dashoffset');
        node.style.removeProperty('opacity');
      } else {
        node.style.opacity = String(dashed ? p : p > 0 ? 1 : 0);
        if (!dashed) {
          node.style.strokeDasharray = `${length} ${length}`;
          node.style.strokeDashoffset = String(length * (1 - p));
        }
      }
      if (mark) {
        if (t >= duration) node.style.removeProperty('fill');
        else node.style.fill = phase(t, 5.2, 1.6) > .5 ? 'url(#hatch)' : 'none';
      }
    }
    for (const item of labels) {
      const p = phase(t, item.start, item.span);
      item.text.style.removeProperty('opacity');
      if (p === 1) { item.text.style.removeProperty('clip-path'); continue; }
      if (!item.box) item.box = item.text.getBBox();
      const box = item.box, pad = 2;
      item.rect.setAttribute('x', box.x - pad);
      item.rect.setAttribute('y', box.y - pad);
      item.rect.setAttribute('width', Math.max(.001, (box.width + pad * 2) * p));
      item.rect.setAttribute('height', box.height + pad * 2);
      item.text.style.clipPath = `url(#${item.clip.id})`;
    }
  }

  function pose(p) {
    // Orthographic rigid camera: all straight edges remain straight.
    const turn = -.20 * p, tilt = .88 * p, scale = 1 - .13 * p;
    const c = Math.cos(turn), s = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt);
    const height = 62 * p;
    const project = ([x, y], z = 0) => [
      361 + scale * (c * (x - 361) - s * (y - 93)),
      93 + scale * (ct * (s * (x - 361) + c * (y - 93)) - st * z) + 18 * p,
    ];
    function matrix(z) {
      const o = project([0, 0], z);
      return `matrix(${scale*c} ${scale*ct*s} ${-scale*s} ${scale*ct*c} ${o[0]} ${o[1]})`;
    }
    if (p < .00001) {
      plane.removeAttribute('transform'); logo.style.removeProperty('opacity');
      volume.setAttribute('display', 'none');
      return;
    }
    plane.setAttribute('transform', matrix(0));
    logo.style.opacity = '.12';
    volume.removeAttribute('display');
    tops.setAttribute('transform', matrix(height));
    const visible = [];
    for (const face of faces) {
      const { a, b, node } = face;
      const nx = b[1] - a[1], ny = a[0] - b[0];
      const facing = nx*s + ny*c;
      node.setAttribute('display', facing > .00001 ? 'inline' : 'none');
      if (facing <= .00001) continue;
      const points = [project(a), project(b), project(b, height), project(a, height)];
      node.setAttribute('d', `M${points.map(q => q.join(',')).join('L')}Z`);
      const light = 94 - 9 * facing / Math.hypot(nx, ny);
      node.setAttribute('fill', `hsl(208 24% ${light}%)`);
      face.depth = s*(a[0]+b[0])/2 + c*(a[1]+b[1])/2;
      visible.push(face);
    }
    visible.sort((a,b) => a.depth-b.depth).forEach(f => walls.append(f.node));
  }

  function render() {
    const p = reducedMotion() ? 0 : smooth(scroll.x);
    const t = reducedMotion() ? duration : Math.max(elapsed, duration * smooth(scroll.x / .18));
    const key = `${t.toFixed(5)}:${p.toFixed(6)}`;
    if (key === previous) return;
    previous = key;
    draw(t); pose(p);
    stage.dataset.state = t < duration - 1e-6 ? 'drawing' : p > .00001 ? 'volume' : 'finished';
    stage.dataset.progress = p.toFixed(4);
    cue.style.opacity = String(1 - smooth(scroll.x / .16));
  }
  const loop = register(stage, dt => {
    if (manual) return false;
    elapsed = Math.min(duration, elapsed + dt);
    const moving = stepS(scroll, dt);
    render();
    return !reducedMotion() && (elapsed < duration || moving);
  });
  function onScroll() {
    manual = false;
    const range = journey.offsetHeight - stage.offsetHeight;
    scroll.t = reducedMotion() ? 0 : clamp((window.scrollY - journey.offsetTop) / Math.max(1, range), 0, 1);
    loop.wake();
  }
  bag.add(loop.unregister);
  bag.on(window, 'scroll', onScroll, { passive: true });
  bag.on(window, 'resize', onScroll);
  bag.on(matchMedia('(prefers-reduced-motion: reduce)'), 'change', () => { previous = ''; onScroll(); render(); });
  window.naIntro = {
    seek(seconds, progress = 0) { manual = true; elapsed = clamp(seconds, 0, duration); scroll.x = scroll.t = clamp(progress, 0, 1); render(); },
    play() { manual = false; elapsed = 0; onScroll(); },
    destroy: bag.dispose,
  };
  onScroll(); render();
})();
