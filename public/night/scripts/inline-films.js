/* Films set into the page, on the case studies. They play while they are in view; phones get the smaller file. */
import { $$, still, touch } from './util.js';
import { drawTiles } from './tiles.js';

// Reveal each film once. Keep the original, uninterrupted loop afterwards.
function reveal(film) {
  if (!film.poster || film.paused) return;
  const poster = new Image();
  poster.src = film.poster;
  poster.decode().then(() => {
    if (film.paused || film.currentTime > 0.5) return;
    const canvas = document.createElement('canvas');
    const g = canvas.getContext('2d');
    if (!g) return;
    canvas.width = Math.min(1024, film.clientWidth);
    canvas.height = Math.round(canvas.width * 9 / 16);
    canvas.setAttribute('aria-hidden', 'true');
    const frame = film.parentElement;
    if (getComputedStyle(frame).position === 'static') frame.style.position = 'relative';
    canvas.style.cssText = 'position:absolute;pointer-events:none;grid-area:auto';
    canvas.style.borderRadius = getComputedStyle(film).borderRadius;
    canvas.style.left = film.offsetLeft + 'px';
    canvas.style.top = film.offsetTop + 'px';
    canvas.style.width = film.offsetWidth + 'px';
    canvas.style.height = film.offsetHeight + 'px';
    frame.append(canvas);
    const start = performance.now();
    requestAnimationFrame(function paint(now) {
      const progress = (now - start) / 540;
      if (progress >= 1 || film.paused) return canvas.remove();
      g.clearRect(0, 0, canvas.width, canvas.height);
      drawTiles(g, poster, canvas.width, canvas.height, progress);
      requestAnimationFrame(paint);
    });
  }).catch(() => {}); // playback still works without the poster
}

export function setupInlineFilms() {
  const automatic = !still && !navigator.connection?.saveData;
  for (const film of $$('video')) {
    if (touch) film.src = film.src.replace('/films/', '/films/small/');
    if (!automatic) {
      document.addEventListener('visibilitychange', () => { if (document.hidden) film.pause(); });
      new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) film.pause();
      }).observe(film);
      film.controls = true;
      film.loop = false;
      continue;
    }
    film.addEventListener('playing', () => reveal(film), { once: true });
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'film-control';
    const sync = () => {
      button.setAttribute('aria-label', film.paused ? 'Play project film' : 'Pause project film');
      button.classList.toggle('paused', film.paused);
    };
    let held = false;
    let visible = false;
    const update = () => {
      if (held || !visible || document.hidden) film.pause();
      else film.play().catch(sync);
    };
    button.addEventListener('click', () => {
      held = !film.paused;
      if (!held) visible = true;
      update();
    });
    film.addEventListener('play', sync);
    film.addEventListener('pause', sync);
    film.after(button);
    sync();
    document.addEventListener('visibilitychange', update);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.3;
      update();
    }, { threshold: 0.3 }).observe(film);
  }
}
