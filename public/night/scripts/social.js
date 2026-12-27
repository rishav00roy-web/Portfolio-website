/* The contact icons: layered cards that fan out, each with a small profile card.
   The look is all in social.css; this only keeps the profile card on the screen. */
import { $$ } from './util.js';

const GUTTER = 12;

function keepOnScreen(item) {
  const card = item.querySelector('.card');
  const icon = item.getBoundingClientRect();
  const centre = icon.left + icon.width / 2;
  const half = card.offsetWidth / 2;
  const width = document.documentElement.clientWidth;
  const tooLeft = Math.max(0, GUTTER - (centre - half));
  const tooRight = Math.max(0, centre + half - (width - GUTTER));
  item.style.setProperty('--shift', `${tooLeft - tooRight}px`);
}

export function setupSocial() {
  for (const item of $$('.social li')) {
    item.addEventListener('pointerenter', () => keepOnScreen(item));
    item.addEventListener('focusin', () => keepOnScreen(item));
  }
}
