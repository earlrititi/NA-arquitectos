/* One scroll clock for the doorway and the image sequence. */
window.createNaTour = function (journey, stage, bag, remeasure) {
  const film = document.createElement('div');
  film.className = 'na-tour';
  film.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx || !window.createImageBitmap) return null;
  film.append(canvas);
  const plate = journey.parentElement.querySelector('.na-plate');
  const corridor = stage.querySelector('#corridor');
  const filmEnd = 15.8, closing = 3.2;
  const endAnchor = document.createElement('span');
  endAnchor.id = 'fin-recorrido';
  endAnchor.style.top = filmEnd * 100 + 'svh';
  journey.append(endAnchor);
  const screens = filmEnd + closing;
  journey.style.setProperty('--tour-screens', screens + 1);
  corridor.append(plate, film);
  journey.classList.add('has-tour');

  const last = 572, ramp = .035;
  // Local sharpness and motion candidates, excluding the obscured doorway.
  const rests = [0,12,19,31,48,60,77,84,91,103,108,132,136,148,163,183,192,199,211,222,
    233,240,252,264,276,288,300,312,324,336,348,360,372,384,396,408,
    420,432,444,456,468,480,492,504,516,528,540,552,564,572];
  function indexAt(progress) {
    const x = Math.min(1, Math.max(0, (progress * screens - 5.8) / 10));
    return last * (x < ramp ? x*x/(2*ramp) : x-ramp/2) / (1-ramp/2);
  }
  function inFilm(p) { return p * screens >= 5.8 && p * screens <= filmEnd; }
  function restAt(p) {
    const i = indexAt(p);
    const nearest = rests.reduce((a,b) => Math.abs(b-i) < Math.abs(a-i) ? b : a);
    const y = nearest / last * (1-ramp/2);
    const x = y < ramp/2 ? Math.sqrt(2*ramp*y) : y+ramp/2;
    return (5.8 + x*10) / screens;
  }

  const small = matchMedia('(max-width: 820px)').matches || navigator.connection?.saveData;
  const size = small ? 832 : 1280;
  canvas.width = size;
  canvas.height = size * 9/16;
  const cache = new Map(), pending = new Set(), missing = new Set();
  const controller = new AbortController();
  const limit = small ? 16 : 24;
  let failed = false, ready = false, wanted = -1, shown = -1, direction = 1;
  let queue = [], paintId = 0;
  function release() {
    failed = true;
    controller.abort();
    cancelAnimationFrame(paintId);
    for (const bitmap of cache.values()) bitmap.close();
    cache.clear();
  }
  function paint() {
    paintId = 0;
    if (failed || shown === wanted) return;
    let best = shown;
    // Keep the last good picture while decoding. Never move away from the target.
    for (const i of cache.keys()) {
      if (i !== wanted && (wanted === 0 || wanted === last)) continue;
      if (best < 0 || Math.abs(i-wanted) < Math.abs(best-wanted)) best = i;
    }
    if (best < 0 || best === shown) return;
    ctx.drawImage(cache.get(best), 0, 0);
    shown = best;
    canvas.dataset.frame = best;
    if (!ready) {
      ready = true;
      remeasure(true);
    }
  }
  async function decode(i) {
    pending.add(i);
    try {
      const response = await fetch('assets/recorrido/frames-' + size + '/' + i + '.webp',
        { signal: controller.signal, cache: 'force-cache' });
      if (!response.ok) throw new Error('Frame unavailable');
      const bitmap = await createImageBitmap(await response.blob());
      if (failed) { bitmap.close(); return; }
      cache.set(i, bitmap);
      // Pin the original endpoints for immediate reverse scroll and the final mask.
      if (cache.size > limit) {
        let far = -1;
        for (const key of cache.keys()) {
          if (key === 0 || key === last) continue;
          if (far < 0 || Math.abs(key-wanted) > Math.abs(far-wanted)) far = key;
        }
        cache.get(far).close();
        cache.delete(far);
      }
      if (!paintId && shown !== wanted) paintId = requestAnimationFrame(paint);
    } catch {
      if (failed) return;
      missing.add(i);
      if (i === 0 || i === last || missing.size > 8) {
        release();
        film.hidden = plate.hidden = true;
        journey.classList.remove('has-tour');
        remeasure();
      }
    } finally {
      pending.delete(i);
      pump();
    }
  }
  function pump() {
    while (!failed && pending.size < 5 && queue.length) {
      const i = queue.shift();
      if (i >= 0 && i <= last && !cache.has(i) && !pending.has(i) && !missing.has(i)) decode(i);
    }
  }
  function requestFrame(i) {
    if (i === wanted) return;
    const jump = wanted < 0 ? 0 : i - wanted;
    direction = jump >= 0 ? 1 : -1;
    wanted = i;
    queue = [i, 0, last];
    // At speed fetch a projected frame before filling the local window.
    if (Math.abs(jump) > 1) queue.push(i + jump);
    for (let n = 1; n <= (small ? 9 : 15); n++) {
      queue.push(i + n*direction);
      if (n <= 4) queue.push(i - n*direction);
    }
    pump();
    paint();
  }
  bag.add(() => {
    release();
    plate.hidden = true;
    endAnchor.remove();
    journey.before(plate);
    journey.style.removeProperty('--tour-screens');
    film.remove();
    journey.classList.remove('has-tour');
  });

  // The same canvas is masked twice. Its playhead stays on the last frame
  // throughout the closing sequence, including when scrolling backwards.
  function ease(t, from, to) {
    const u = Math.max(0, Math.min(1, (t - from) / (to - from)));
    return u*u*(3 - 2*u);
  }
  function closeFilm(t, { width: w, height: h }) {
    if (t <= .001) {
      if (plate.hidden) return;
      plate.hidden = true;
      film.style.removeProperty('clip-path');
      film.style.removeProperty('transform');
      canvas.style.removeProperty('clip-path');
      canvas.style.removeProperty('opacity');
      canvas.style.removeProperty('width');
      canvas.style.removeProperty('height');
      return;
    }
    plate.hidden = false;
    const thickness = Math.min(w * .02, h * .036);
    const width = w <= h ? Math.min(w * .88, h * .72) : Math.min(w * .5625, h * 1.12);
    const height = width * 9/16;
    const turn = ease(t, .465, .67);
    const angle = 7 * ease(t, .37, .49) + 83 * turn;
    const length = h + (width - h) * turn;
    const horizontal = t >= .67;
    const boxW = horizontal ? width : w + (thickness - w) * ease(t, .10, .395);
    const boxH = horizontal ? thickness + (height - thickness) * ease(t, .67, .85) : length;
    film.style.clipPath = 'inset(' + (h-boxH)/2 + 'px ' + (w-boxW)/2 + 'px)';
    film.style.transform = horizontal || !angle ? 'none' : 'rotate(' + angle + 'deg)';
    canvas.style.opacity = horizontal ? '1' : String(1 - ease(t, .025, .28));
    canvas.style.width = horizontal ? width + 'px' : '';
    canvas.style.height = horizontal ? height + 'px' : '';
    canvas.style.clipPath = horizontal ? 'inset(0 0 ' + (1 - ease(t, .81, .99))*100 + '%)' : '';
  }

  return {
    restAt, inFilm,
    align(p, range) {
      for (const edge of [5.8 / screens, filmEnd / screens]) {
        if (Math.abs(p - edge) * range <= 1) return edge;
      }
      return p;
    },
    get active() { return !failed; },
    reveal(f, w, h, target, doorH, bounds, travel) {
      // The first decoded frame stays behind the leaves throughout the move.
      // Widen the opening only after the leaves clear the centre.
      const t = Math.max(0, (f - .35) / .65);
      const remaining = 1 - t*t*t*(10 + t*(-15 + 6*t));
      // During the zoom keep the full width of the film behind the doorway.
      // Let the viewport crop the sides only as the image fills the stage.
      const fitWidth = Math.max(w, h * canvas.width / canvas.height);
      canvas.style.minWidth = f < 1 ? fitWidth + 'px' : '';
      const start = Math.min(.60, doorH / h);
      const scale = Math.pow(start, 1-travel);
      const halfHeight = h * scale / 2, halfWidth = fitWidth * scale / 2;
      const inset = [target[1]-halfHeight,
        Math.max((w-bounds.right)*remaining, w-target[0]-halfWidth),
        h-target[1]-halfHeight,
        Math.max(bounds.left*remaining, target[0]-halfWidth)
      ].map(n => Math.max(0, n) + 'px');
      film.parentElement.style.clipPath = f >= 1 ? 'none' : 'inset(' + inset.join(' ') + ')';
      const dx = target[0] - fitWidth/2, dy = target[1] - h/2;
      canvas.style.transform = f >= 1 ? 'none' : 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + scale + ')';
    },
    update(progress, reduced, frame) {
      if (failed || reduced) {
        closeFilm(0, frame);
        return progress;
      }
      // Keep 5.8 screens for the approach and 10 for the video.
      const distance = progress * screens;
      if (distance >= 1 || wanted >= 0) {
        const x = (distance - 5.8) / 10;
        canvas.style.objectPosition = '50% ' + 50 * ease(x, .02, .19) + '%';
        requestFrame(Math.round(indexAt(progress)));
      }
      closeFilm((distance - filmEnd) / closing, frame);
      return Math.min(1, distance / 5.8);
    }
  };
};
