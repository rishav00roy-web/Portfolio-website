/* Films set into the page, on the case studies. They play while they are in view; phones get the smaller file. */
import { $$, still, touch } from './util.js';

export function setupInlineFilms() {
  if (still || navigator.connection?.saveData) return; // the first picture stays up
  for (const film of $$('video')) {
    if (touch) film.src = film.src.replace('/films/', '/films/small/');
    new IntersectionObserver(([e]) => (e.isIntersecting ? film.play().catch(() => {}) : film.pause()), {
      threshold: 0.3,
    }).observe(film);
  }
}
