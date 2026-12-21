/* One scroll clock for the doorway and the paused, frame-addressed film. */
window.createNaTour = function (journey, stage, bag, remeasure) {
  const film = document.createElement('div');
  film.className = 'na-tour';
  film.setAttribute('aria-hidden', 'true');
  film.innerHTML = '<video muted playsinline preload="none" disablepictureinpicture></video>';
  const video = film.firstElementChild;
  if (!video.canPlayType('video/mp4')) return null;
  video.muted = true;
  stage.querySelector('#corridor').append(film);
  journey.classList.add('has-tour');

  let loaded = false, failed = false, position = 0, requested = 0, source;
  const controller = new AbortController();
  const fps = 24;
  function seek() {
    if (failed || video.seeking || !Number.isFinite(video.duration)) return;
    const target = Math.round(position * (Math.round(video.duration * fps) - 1));
    if (requested === target) return;
    requested = target;
    video.currentTime = target === 0 ? 0 : (target + 0.5) / fps;
  }
  bag.on(video, 'loadedmetadata', seek);
  bag.on(video, 'loadeddata', () => { if (!failed) remeasure(true); });
  bag.on(video, 'seeked', seek);
  function fallback() {
    if (failed) return;
    failed = true;
    film.hidden = true;
    journey.classList.remove('has-tour');
    remeasure();
  }
  bag.on(video, 'error', fallback);
  // A local blob keeps reverse seeks available even on static hosts without byte ranges.
  async function load(url) {
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error('Film unavailable');
      const blob = await response.blob();
      if (failed) return;
      source = URL.createObjectURL(blob);
      video.src = source;
    } catch { fallback(); }
  }
  bag.add(() => {
    failed = true;
    controller.abort();
    if (source) URL.revokeObjectURL(source);
    film.remove();
    journey.classList.remove('has-tour');
    video.removeAttribute('src');
    video.load();
  });

  return {
    get active() { return !failed; },
    reveal(f, w, h, target, doorH, bounds, travel) {
      // The first decoded frame stays behind the leaves throughout the move.
      // Widen the opening only after the leaves clear the centre.
      const t = Math.max(0, (f - .35) / .65);
      const remaining = 1 - t*t*t*(10 + t*(-15 + 6*t));
      const fitHeight = Math.min(h, w*9/16);
      const start = Math.min(.60, doorH / fitHeight);
      const scale = Math.pow(start, 1-travel);
      // Let the horizontal edges follow the picture. Only open the side
      // edges independently, so the top of the arch never jumps.
      const halfHeight = (fitHeight * scale + (h-fitHeight) * (1-remaining)) / 2;
      const inset = [target[1]-halfHeight, (w-bounds.right)*remaining,
        h-target[1]-halfHeight, bounds.left*remaining].map(n => Math.max(0, n) + 'px');
      film.parentElement.style.clipPath = f >= 1 ? 'none' : 'inset(' + inset.join(' ') + ')';
      const dx = target[0] - w/2, dy = target[1] - h/2;
      video.style.transform = f >= 1 ? 'none' : 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + scale + ')';
    },
    update(progress, reduced) {
      if (failed || reduced) return progress;
      // Original 5.8 viewports followed by 10 for the film.
      const distance = progress * 15.8;
      if (!loaded && distance >= 1) {
        loaded = true;
        const small = matchMedia('(max-width: 820px)').matches || navigator.connection?.saveData;
        video.preload = 'auto';
        load(small ? 'assets/recorrido/casa-832.mp4' : 'assets/recorrido/casa-1280.mp4');
      }
      // Match the zero terminal velocity of the zoom, then scrub linearly.
      const x = Math.max(0, (distance - 5.8) / 10);
      const ramp = .035;
      position = (x < ramp ? x*x/(2*ramp) : x-ramp/2) / (1-ramp/2);
      if (loaded) seek();
      return Math.min(1, distance / 5.8);
    }
  };
};
