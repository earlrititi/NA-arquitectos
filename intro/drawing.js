/* Supplied SVG geometry with architectural drafting styles at rest.
   Hairline owns the clock and continuous spring.
   The custom host preserves the requested lettering, dimensions and palette. */
(() => {
  if (!window.HL) return;
  const { mk, register, disposer, spring, stepS, clamp, reducedMotion } = HL;
  const stage = document.querySelector('#stage');
  const journey = document.querySelector('#journey');
  const svg = stage.querySelector('svg');
  const cue = stage.querySelector('.scroll-cue');
  const corridor = stage.querySelector('#corridor');
  const photograph = corridor?.querySelector('img');
  let photoReady = false, frame = null;
  const bag = disposer();
  const duration = 7.2;
  const scroll = spring(0, { eps: .0001 });
  let elapsed = 0, manual = false, previous = '';
  const smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const phase = (t, start, span) => smooth((t - start) / span);
  const mix = (a, b, t) => a + (b - a) * t;
  // The original 360 viewport-height units retain their scroll pacing.
  // The extra 220 units hold the elevation, reveal the photograph, then zoom.
  const drawingEnd = 360 / 580;

  function measureFrame() {
    const box = svg.getBoundingClientRect();
    frame = { width: stage.clientWidth, height: stage.clientHeight,
      unit: box.width / 1022, svgWidth: box.width };
  }

  function revealCorridor(raw, reduced) {
    if (!photoReady) return;
    if (reduced) {
      svg.style.removeProperty('opacity');
      svg.style.removeProperty('filter');
      return;
    }
    if (!frame) measureFrame();
    const { width: w, height: h, unit } = frame;
    const f = clamp(raw, 0, 1);
    const settle = phase(f, .04, .16);
    const dissolve = phase(f, .10, .24);
    const open = phase(f, .29, .57);
    const zoom = phase(f, .32, .62);
    // Landmarks are fractions of the supplied photo: outer arch bounds.
    // Keep a single undistorted photo, registered to the drawn elevation.
    const bounds = (corridor.dataset.arch || '.255 .249 .780 .645').split(' ').map(Number);
    const nw = photograph.naturalWidth, nh = photograph.naturalHeight;
    const ax = bounds[0] * nw, ay = bounds[1] * nh;
    const aw = (bounds[2] - bounds[0]) * nw, ah = (bounds[3] - bounds[1]) * nh;
    const baseWidth = 42 * (window.innerWidth < 600 ? 10 : 6.8) * unit;
    const baseScale = baseWidth / aw;
    const archHeight = ah * baseScale;
    const cx = w / 2, cy = h / 2;
    // Match the photographed arch's proportions before the ink dissolves.
    if (f > 0) {
      const m = door.transform.baseVal.consolidate().matrix;
      const ratio = mix(1, ah / aw * 42 / 62, settle);
      door.setAttribute('transform', `matrix(${m.a} ${m.b} ${m.c} ${m.d * ratio} ${m.e} ${m.f + 31 * m.d * (ratio - 1)})`);
    }
    const finalScale = Math.max(w / nw, h / nh) * 1.015;
    const scale = baseScale * Math.pow(finalScale / baseScale, zoom);
    const endX = clamp(cx - (ax + aw / 2) * finalScale, w - nw * finalScale, 0);
    const endY = clamp(cy - (ay + ah / 2) * finalScale, h - nh * finalScale, 0);
    const tx = mix(cx - (ax + aw / 2) * scale, endX, zoom);
    const ty = mix(cy - (ay + ah / 2) * scale, endY, zoom);
    photograph.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${scale})`;
    photograph.style.filter = dissolve < 1 ? `blur(${1.4 * (1 - dissolve)}px)` : 'none';
    const left = mix(cx - baseWidth / 2, 0, open);
    const top = mix(cy - archHeight / 2, 0, open);
    const right = mix(w - cx - baseWidth / 2, 0, open);
    const bottom = mix(h - cy - archHeight / 2, 0, open);
    const radius = baseWidth / 2 * (1 - open);
    corridor.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px ${radius}px 0 0)`;
    corridor.style.opacity = String(dissolve);
    svg.style.opacity = String(1 - phase(f, .19, .23));
    svg.style.filter = f > .19 && f < .42 ? `blur(${phase(f, .19, .23) * 1.5}px)` : 'none';
  }

  // Keep the entire supplied drawing intact in one world-space plane.
  const original = [...svg.children].filter(n => !['defs', 'style', 'title', 'desc'].includes(n.tagName));
  const plane = mk('g', { id: 'drawing-plane' }, svg);
  original.forEach(node => plane.append(node));
  const logo = plane.querySelector('#logotipo');
  const cotas = plane.querySelector('#cotas');
  const defs = svg.querySelector('defs') || mk('defs', {}, svg);
  const hatchClip = mk('clipPath', { id: 'hatch-clip' }, defs);
  for (const path of logo.children) {
    const c = path.cloneNode(true); c.removeAttribute('id'); c.setAttribute('clip-rule', 'evenodd'); hatchClip.append(c);
  }
  function makeHatch(parent) {
    const g = mk('g', { 'clip-path': 'url(#hatch-clip)', fill: 'none', stroke: '#bac8d0', 'stroke-width': '.55', opacity: '0' }, parent);
    const items = [];
    const step = 9 / Math.cos(Math.PI / 4);
    for (let x = -260; x < 980; x += step) {
      const n = mk('path', { d: `M${x.toFixed(2)} -2 L${(x + 240).toFixed(2)} 238` }, g);
      items.push({ node: n, length: n.getTotalLength() });
    }
    return { g, items };
  }
  for (const path of logo.children) path.setAttribute('fill', 'none');
  const planeHatch = makeHatch(plane);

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
  // Screen-space ink keeps roof, wall and door edges equally fine at every
  // camera angle, including the almost edge-on roof during the descent.
  function fixedStroke(node, width = 1) {
    node.style.strokeWidth = `${width}px`;
    node.setAttribute('vector-effect', 'non-scaling-stroke');
    return node;
  }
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
        faces.push({ a, b, node: fixedStroke(mk('path', {}, walls)) });
      });
    });
    // Opaque face below its source hatching hides the far walls correctly.
    mk('path', { d: path.getAttribute('d'), fill: '#fff', 'fill-rule': 'evenodd' }, tops);
    const top = path.cloneNode(true);
    top.removeAttribute('id');
    top.setAttribute('fill', 'none');
    top.setAttribute('fill-rule', 'evenodd');
    fixedStroke(top);
    tops.append(top);
  }
  const topsHatch = makeHatch(tops);

  // Vertical end face of the N's right leg, exactly where the reference marks
  // the arch. Door coordinates are (world x, -world z), on y=236.
  const door = mk('g', { id: 'door', opacity: '0' }, volume);
  const doorStrokes = [];
  const doorLabels = [];
  function doorLine(d, at, span, cls = 'outline') {
    const node = mk('path', { d, class: cls, fill: 'none' }, door);
    fixedStroke(node, { outline: 1, dim: .65, ext: .45, tick: 1, axis: .5 }[cls]);
    const length = node.getTotalLength();
    // Dash distances for a non-scaling stroke are screen distances too.
    const samples = d.split(/(?=M)/).filter(Boolean).map(part => {
      const measure = mk('path', { d: part }, defs);
      const partLength = measure.getTotalLength();
      const points = Array.from({ length: 65 }, (_, i) => measure.getPointAtLength(partLength * i / 64));
      measure.remove();
      return points;
    });
    doorStrokes.push({ node, at, span, length, samples });
  }
  function doorText(x, y, value, at, transform) {
    const attrs = { x, y, class: 'dimtext', 'text-anchor': 'middle' };
    if (transform) attrs.transform = transform;
    const text = mk('text', attrs, door);
    text.style.fontSize = '2.6px';
    text.style.paintOrder = 'stroke';
    text.style.stroke = '#fff';
    text.style.strokeWidth = '.4px';
    text.textContent = value;
    const clip = mk('clipPath', { id: `door-clip-${doorLabels.length}` }, defs);
    const rect = mk('rect', {}, clip);
    doorLabels.push({ text, clip, rect, at, span: .12, box: null });
  }
  const doorFill = mk('path', { d: 'M298 0 V-41 A21 21 0 0 1 340 -41 V0Z', fill: '#fff', stroke: 'none', opacity: 0 }, door);
  doorLine('M298 0 V-41 A21 21 0 0 1 340 -41 V0', 0, .34);
  doorLine('M298 0 H340', .20, .16);
  doorLine('M300 0 V-41 A19 19 0 0 1 338 -41 V0', .34, .22);
  doorLine('M319 -60 V0', .46, .22, 'dim');
  doorLine('M315 -24 v4 M323 -24 v4', .63, .10, 'outline');
  doorLine('M298 2 V9 M340 2 V9', .47, .12, 'ext');
  doorLine('M298 7 H340', .56, .12, 'dim');
  doorLine('M297 8 L299 6 M339 8 L341 6', .66, .08, 'tick');
  doorLine('M296 0 H288 M319 -62 H288', .59, .12, 'ext');
  doorLine('M290 0 V-62', .68, .12, 'dim');
  doorLine('M289 1 L291 -1 M289 -61 L291 -63', .78, .08, 'tick');
  doorLine('M340 -41 H348 M319 -62 H348', .71, .12, 'ext');
  doorLine('M346 -41 V-62', .80, .10, 'dim');
  doorLine('M345 -40 L347 -42 M345 -61 L347 -63', .88, .06, 'tick');
  // Elevation construction: centreline and arch spring line, subordinate to
  // the continuous joinery and measured facade contour.
  doorLine('M319 -68 V-60', .30, .12, 'axis');
  doorLine('M293 -41 H345', .38, .16, 'axis');
  // Drawing units, not fabricated real-world building measurements.
  doorText(319, 11, '42', .72);
  doorText(287, -31, '62', .82, 'rotate(-90 287 -31)');
  doorText(350, -51.5, '21', .88, 'rotate(-90 350 -51.5)');

  function reveal(item, p) {
    item.text.style.removeProperty('opacity');
    if (p === 1) { item.text.style.removeProperty('clip-path'); return; }
    if (!item.box) item.box = item.text.getBBox();
    const box = item.box, pad = 2;
    item.rect.setAttribute('x', box.x - pad);
    item.rect.setAttribute('y', box.y - pad);
    item.rect.setAttribute('width', Math.max(.001, (box.width + pad * 2) * p));
    item.rect.setAttribute('height', box.height + pad * 2);
    item.text.style.clipPath = `url(#${item.clip.id})`;
  }

  function drawDoor(f) {
    door.setAttribute('opacity', f > 0 ? '1' : '0');
    doorFill.setAttribute('opacity', phase(f, .34, .18));
    for (const item of doorStrokes) {
      const p = phase(f, item.at, item.span);
      if (p === 1) {
        item.node.style.removeProperty('stroke-dasharray');
        item.node.style.removeProperty('stroke-dashoffset');
      } else {
        const m = item.node.getScreenCTM();
        let length = 0;
        for (const points of item.samples) {
          for (let i = 1; i < points.length; i++) {
            const a = points[i - 1], b = points[i];
            const dx = b.x - a.x, dy = b.y - a.y;
            length += Math.hypot(m.a * dx + m.c * dy, m.b * dx + m.d * dy);
          }
        }
        item.node.style.opacity = p > 0 ? '1' : '0';
        item.node.style.strokeDasharray = `${length} ${length}`;
        item.node.style.strokeDashoffset = String(length * (1 - p));
      }
      if (p === 1) item.node.style.removeProperty('opacity');
    }
    for (const item of doorLabels) reveal(item, phase(f, item.at, item.span));
  }

  function drawHatch(f) {
    const show = f > 0.0001;
    for (const H of [planeHatch, topsHatch]) {
      H.g.setAttribute('opacity', show ? '.48' : '0');
      for (let i = 0; i < H.items.length; i++) {
        const item = H.items[i];
        const p = phase(f, (i / H.items.length) * 0.72, 0.28);
        if (p >= 1) {
          item.node.style.removeProperty('stroke-dasharray');
          item.node.style.removeProperty('stroke-dashoffset');
        } else {
          item.node.style.strokeDasharray = `${item.length} ${item.length}`;
          item.node.style.strokeDashoffset = String(item.length * (1 - p));
        }
      }
    }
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
        node.style.fill = 'none';
      }
    }
    for (const item of labels) reveal(item, phase(t, item.start, item.span));
  }

  function pose(p, front) {
    // Orthographic rigid camera: all straight edges remain straight.
    // First the walls rise; then the camera lowers to a frontal view of the door.
    const turn = -.20 * p * (1 - front);
    const tilt = .88 * p + (Math.PI / 2 - .88) * front;
    const finalScale = window.innerWidth < 600 ? 10 : 6.8;
    const scale = (1 - .13 * p) * Math.pow(finalScale / .87, front);
    const c = Math.cos(turn), s = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt);
    const height = 62 * p;
    const cx = 361 + (319 - 361) * front, cy = 93 + (236 - 93) * front;
    const cz = 31 * front;
    const project = ([x, y], z = 0) => [
      361 + scale * (c * (x - cx) - s * (y - cy)),
      93 + scale * (ct * (s * (x - cx) + c * (y - cy)) - st * (z - cz)) + 18 * p * (1 - front),
    ];
    function matrix(z) {
      const o = project([0, 0], z);
      return `matrix(${scale*c} ${scale*ct*s} ${-scale*s} ${scale*ct*c} ${o[0]} ${o[1]})`;
    }
    if (p < .00001) {
      plane.removeAttribute('transform'); logo.style.removeProperty('opacity');
      plane.style.removeProperty('opacity');
      volume.setAttribute('display', 'none');
      tops.style.removeProperty('opacity');
      walls.style.removeProperty('opacity');
      return;
    }
    plane.setAttribute('transform', matrix(0));
    plane.style.opacity = String(1 - phase(front, .05, .5));
    logo.style.opacity = String(1 - smooth(p / 0.25) * 0.88); // fade gently to avoid 2D/3D jump
    volume.removeAttribute('display');
    const appear = smooth(p / 0.18);
    tops.style.opacity = String(appear);
    walls.style.opacity = String(appear);
    tops.setAttribute('transform', matrix(height));
    // Both the arch and its labels stay on the physical vertical facade.
    const origin = project([0, 236], 0);
    door.setAttribute('transform', `matrix(${scale*c} ${scale*ct*s} 0 ${scale*st*p} ${origin[0]} ${origin[1]})`);
    const visible = [];
    for (const face of faces) {
      const { a, b, node } = face;
      const nx = b[1] - a[1], ny = a[0] - b[0];
      const facing = nx*s + ny*c;
      node.setAttribute('display', facing > .00001 ? 'inline' : 'none');
      if (facing <= .00001) continue;
      const points = [project(a), project(b), project(b, height), project(a, height)];
      node.setAttribute('d', `M${points.map(q => q.join(',')).join('L')}Z`);
      const light = 99 - 3 * facing / Math.hypot(nx, ny);
      node.setAttribute('fill', `hsl(208 25% ${light}%)`);
      face.depth = s*(a[0]+b[0])/2 + c*(a[1]+b[1])/2;
      visible.push(face);
    }
    visible.sort((a,b) => a.depth-b.depth).forEach(f => walls.append(f.node));
  }

  function render() {
    const reduced = reducedMotion();
    const total = reduced ? 0 : scroll.x;
    const x = photoReady ? clamp(total / drawingEnd, 0, 1) : total;
    const passage = photoReady ? clamp((total - drawingEnd) / (1 - drawingEnd), 0, 1) : 0;
    const p = smooth(x / .42);                    // walls rise first
    const front = smooth((x - .42) / .5);         // then camera descends
    const doorF = smooth(x / .92);                // arch starts with the walls
    const t = reduced ? duration : Math.max(elapsed, duration * smooth(x / .18));
    const hatchF = reduced ? 1 : smooth((t - 5.4) / 1.4);
    const key = `${t.toFixed(5)}:${p.toFixed(6)}:${front.toFixed(6)}:${doorF.toFixed(6)}:${hatchF.toFixed(6)}:${passage.toFixed(6)}`;
    if (key === previous) return;
    previous = key;
    draw(t); pose(p, front); drawDoor(doorF); drawHatch(hatchF);
    revealCorridor(passage, reduced);
    stage.dataset.state = t < duration - 1e-6 ? 'drawing'
      : passage >= .94 ? 'corridor' : passage > .10 ? 'reveal'
      : front > .999 ? 'frontal' : p > .00001 ? 'volume' : 'finished';
    stage.dataset.progress = p.toFixed(4);
    stage.dataset.approach = front.toFixed(4);
    stage.dataset.door = doorF.toFixed(4);
    stage.dataset.reveal = passage.toFixed(4);
    cue.style.opacity = String(1 - smooth(x / .16));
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
  bag.on(window, 'resize', () => { previous = ''; frame = null; onScroll(); });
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
    // Missing or failed photography leaves the approved drawing usable.
    photograph.src = corridor.dataset.src;
  }
  window.naIntro = {
    seek(seconds, progress = 0) { manual = true; elapsed = clamp(seconds, 0, duration); scroll.x = scroll.t = clamp(progress, 0, 1); render(); },
    play() { manual = false; elapsed = 0; onScroll(); },
    destroy: bag.dispose,
  };
  onScroll(); render();
})();
