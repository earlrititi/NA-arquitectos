/* One scroll clock for the doorway and the image sequence. */
window.createNaTour = function (journey, stage, bag, remeasure) {
  const film = document.createElement('div');
  film.className = 'na-tour';
  film.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx || !window.createImageBitmap) return null;
  film.append(canvas);
  const water = document.createElement('video');
  water.className = 'na-water-loop';
  water.muted = water.loop = water.playsInline = true;
  water.preload = 'none';
  film.append(water);
  const captions = document.createElement('div');
  captions.className = 'na-tour-captions';
  const chapters = [
    [.045,.22,'01 / CASA DEL BOSQUE','La arquitectura comienza con la luz.'],
    [.25,.43,'02 / MATERIALIDAD','La materia define el espacio.'],
    [.47,.65,'03 / CONTINUIDAD','Dentro y fuera, un mismo lugar.'],
    [.69,.94,'04 / NATURALEZA','Habitar en equilibrio con el paisaje.']
  ].map(([start,end,label,copy],i) => {
    const el = document.createElement('div');
    el.className = 'na-tour-caption' + (i%2 ? ' right' : '');
    const small = document.createElement('small');
    small.dataset.es = label;
    small.dataset.en = ['01 / CASA DEL BOSQUE','02 / MATERIALITY','03 / CONTINUITY','04 / NATURE'][i];
    small.textContent = label;
    const title = document.createElement('p');
    title.dataset.es = copy;
    title.dataset.en = ['Architecture begins with light.','Materials define the space.','Inside and outside, one continuous space.','Living in harmony with the landscape.'][i];
    title.textContent = copy;
    el.append(small,title);
    captions.append(el);
    return {start,end,el};
  });
  film.append(captions);
  function updateCaptions(x) {
    for (const {start,end,el} of chapters) {
      const enter = ease(x,start,start+.045);
      const exit = ease(x,end-.045,end);
      const opacity = enter*(1-exit);
      el.style.opacity = opacity;
      el.style.transform = 'translate3d(0,' + (18*(1-enter)-12*exit) + 'px,0)';
      el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    }
  }
  let waterManifest = {}, waterFrame = -1, waterTimer, waterAllowed = false;
  fetch('assets/recorrido/water/manifest.json').then(r => r.ok ? r.json() : {}).then(m => { waterManifest = m.frames || {}; }).catch(() => {});
  function stopWater() {
    clearTimeout(waterTimer);
    waterAllowed = false;
    water.classList.remove('visible');
    water.pause();
  }
  function settleWater() {
    stopWater();
    waterAllowed = true;
    waterTimer = setTimeout(() => {
      const entry = waterManifest[wanted];
      if (!waterAllowed || shown !== wanted || !entry || document.hidden) return;
      if (waterFrame !== wanted) {
        waterFrame = wanted;
        water.style.maskImage = `url("${entry.mask}")`;
        water.src = entry.video;
      }
      water.style.objectPosition = canvas.style.objectPosition;
      water.play().then(() => {
        if (waterAllowed && shown === wanted && waterFrame === wanted) water.classList.add('visible');
      }).catch(() => {});
    }, 250);
  }
  bag.on(document, 'visibilitychange', () => { if (document.hidden) stopWater(); });
  const plate = journey.parentElement.querySelector('.na-plate');
  const corridor = stage.querySelector('#corridor');
  const filmEnd = 15.8, closing = 4.6;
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
  // Select once per visit to avoid swapping sequences while scrubbing.
  const pixels = Math.max(innerWidth, innerHeight * 16/9) * devicePixelRatio;
  const size = small ? 832 : pixels > 1280 ? 1920 : 1280;
  canvas.width = size;
  canvas.height = size * 9/16;
  const cache = new Map(), pending = new Set(), missing = new Set();
  const controller = new AbortController();
  // Keep the decoded window bounded even at 1080p.
  const limit = size === 1920 ? 24 : small ? 16 : 32;
  const ahead = size === 1920 ? 16 : small ? 9 : 20;
  let failed = false, ready = false, wanted = -1, shown = -1, direction = 1;
  let queue = [], paintId = 0;
  function release() {
    failed = true;
    stopWater();
    water.removeAttribute('src');
    water.load();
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
    stopWater();
    const jump = wanted < 0 ? 0 : i - wanted;
    if (jump) direction = jump > 0 ? 1 : -1;
    wanted = i;
    queue = [i];
    if (!cache.has(0)) queue.push(0);
    if (!cache.has(last)) queue.push(last);
    // At speed fetch a projected frame before filling the local window.
    if (Math.abs(jump) > 1) queue.push(i + Math.sign(jump)*Math.min(ahead,Math.abs(jump)));
    for (let n = 1; n <= ahead; n++) {
      queue.push(i + n*direction);
      if (n <= 6) queue.push(i - n*direction);
    }
    pump();
    if (!paintId) paintId = requestAnimationFrame(paint);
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
    const zoom = ease(t, 1, 1.30);
    stage.classList.toggle("showcase-ready", zoom >= .999);
    plate.style.zIndex = zoom > 0 ? "2" : "";
    plate.style.background = zoom > 0 ? "transparent" : "";
    plate.style.color = zoom > 0 ? `rgb(${Math.round(40+215*zoom)},${Math.round(81+174*zoom)},${Math.round(125+130*zoom)})` : "";
    plate.style.textShadow = zoom > 0 ? `0 2px 18px rgba(0,0,0,${zoom*.65})` : "";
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
    const boxW = horizontal ? width + (w-width)*zoom : w + (thickness - w) * ease(t, .10, .395);
    const boxH = horizontal ? thickness + (height - thickness) * ease(t, .67, .85) + (h-height)*zoom : length;
    film.style.clipPath = 'inset(' + (h-boxH)/2 + 'px ' + (w-boxW)/2 + 'px)';
    film.style.transform = horizontal || !angle ? 'none' : 'rotate(' + angle + 'deg)';
    canvas.style.opacity = horizontal ? '1' : String(1 - ease(t, .025, .28));
    canvas.style.width = horizontal ? boxW + 'px' : '';
    canvas.style.height = horizontal ? (height+(h-height)*zoom) + 'px' : '';
    canvas.style.clipPath = horizontal ? 'inset(0 0 ' + (1 - ease(t, .81, .99))*100 + '%)' : '';
  }

  return {
    restAt, inFilm, stopWater, settleWater,
    align(p, range) {
      for (const edge of [5.8 / screens, filmEnd / screens]) {
        if (Math.abs(p - edge) * range <= 1) return edge;
      }
      return p;
    },
    get active() { return !failed; },
    update(progress, reduced, frame) {
      if (failed || reduced) {
        stopWater();
        updateCaptions(-1);
        closeFilm(0, frame);
        return progress;
      }
      // Keep 5.8 screens for the approach and 10 for the video.
      const distance = progress * screens;
      updateCaptions((distance - 5.8) / 10);
      if (!inFilm(progress)) stopWater();
      if (distance >= 1 || wanted >= 0) {
        const x = (distance - 5.8) / 10;
        canvas.style.objectPosition = '50% ' + 50 * ease(x, .02, .19) + '%';
        requestFrame(Math.round(indexAt(progress)));
      }
      closeFilm((distance - filmEnd) / 3.2, frame);
      return Math.min(1, distance / 5.8);
    }
  };
};
