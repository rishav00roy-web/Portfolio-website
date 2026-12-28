/* The top bar: a row of keys. The key for the part you're reading stays down and lit, and the light under
   the row fills up as you read. On a phone the row folds into one Menu key that opens a full page of links. */
import { $, $$, clamp } from './util.js';

const COLUMNS = 6; // the menu's wall comes down in this many pieces

/** Returns a function to call whenever the page may have moved. `freeze(true)` stops the page behind the menu. */
export function setupBar(freeze = () => {}) {
  const bar = $('.bar');
  const nav = $('nav', bar);
  const button = $('.menu-key', bar);
  const root = document.documentElement;

  /* ---------- the menu ---------- */
  const wall = document.createElement('div');
  wall.className = 'menu-wall';
  for (let i = 0; i < COLUMNS; i++) {
    const piece = document.createElement('i');
    piece.style.setProperty('--i', i);
    wall.append(piece);
  }
  nav.prepend(wall);
  $$('a', nav).forEach((link, i) => link.style.setProperty('--i', i));

  let open = false;
  function toggle(on) {
    if (on === open) return;
    open = on;
    root.classList.toggle('menu-open', on);
    button.setAttribute('aria-expanded', String(on));
    $('.menu-word', button).textContent = on ? 'Close' : 'Menu';
    $$('main, footer, #psunk').forEach((part) => (part.inert = on));
    freeze(on);
  }
  button.addEventListener('click', () => toggle(!open));
  nav.addEventListener('click', (e) => e.target.closest('a') && toggle(false));
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    toggle(false);
    button.focus();
  });
  matchMedia('(max-width: 700px)').addEventListener('change', (e) => e.matches || toggle(false));

  /* ---------- where you are ---------- */
  const glow = document.createElement('b');
  glow.className = 'bar-glow';
  nav.append(glow);
  const stops = $$('a[href^="#"]', nav).map((link) => ({ link, part: $(link.getAttribute('href')) }));
  let lit = null;
  let lastY = 0;
  let progress = -1;

  return function tick() {
    const end = root.scrollHeight - innerHeight;
    const y = clamp(scrollY, 0, end); // an iPhone pulls past both ends, which is not reading on
    bar.classList.toggle('over', y > 40);
    const fraction = clamp(y / Math.max(1, end));
    if (fraction !== progress) {
      progress = fraction;
      glow.style.transform = 'scaleX(' + fraction.toFixed(4) + ')';
    }
    if (Math.abs(y - lastY) < 8 || open) return;
    // the bar steps aside on the way down and comes back on the way up
    const away = y > lastY && y > innerHeight * 0.5;
    bar.classList.toggle('away', away);
    root.classList.toggle('reading', away);
    lastY = y;

    let now = null;
    for (const { link, part } of stops) if (part?.getBoundingClientRect().top < innerHeight * 0.5) now = link;
    if (now === lit) return;
    lit?.removeAttribute('aria-current');
    now?.setAttribute('aria-current', 'true');
    lit = now;
  };
}
