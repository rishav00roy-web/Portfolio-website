/* Going from one page to another. Tiles turn over until they cover the window, carrying the name of where
   you are going; the next page wipes in from the right once it is ready to be seen. */
import { $, clamp, ease, still } from './util.js';
import { rnd } from './noise.js';

const KEY = 'desk:passage';
const HOME = { name: 'Rishav Roy', veil: '#2c3372' };
const ATELIER = { name: 'Atelier Systems', veil: '#e8402f', face: 'Ambon' };
const WORK = { name: 'Case studies', veil: '#ffcf8f' };
const COVERING = 350;
const OPENING = 380;
const PATIENCE = 2600; // longest wait for the next page's picture

/** What the next page is called and its colour, from the link that leads there. */
function describe(link, url) {
  const [folder, file] = url.pathname.split('/').slice(-2);
  const page = file.replace('.html', '');
  if (page === 'atelier') return ATELIER;
  if (folder === 'work' && (page === 'index' || !page)) return WORK;
  if (page === 'index' || !page) return HOME;
  const card = link.closest('[data-light]') || link.closest('[style*="--light"]');
  const title = link.closest('.after-next, .next a, [data-show]')?.querySelector('h3, b') || link;
  const words = title.cloneNode(true);
  words.querySelectorAll('span, svg').forEach((part) => part.remove());
  const light = card && getComputedStyle(card).getPropertyValue('--light').trim();
  return {
    name: link.dataset.name || words.textContent.trim(),
    veil: link.dataset.light || light || '#ffcf8f',
  };
}

/** Where the name breaks is settled once, here: the same on both sides of the loading, and the same as the title
    it opens on, which fits more on a line on a phone. */
function linesOf(name) {
  const lines = [];
  const room = innerWidth <= 700 ? 11 : 8;
  for (const word of name.split(/\s+/)) {
    const last = lines.at(-1);
    if (last && last.length + word.length < room) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines.join('\n');
}

const shadeOf = (hex, by) => {
  const n = parseInt(hex.slice(1), 16);
  const part = (shift) => Math.round(clamp(((n >> shift) & 255) * by, 0, 255));
  return `rgb(${part(16)} ${part(8)} ${part(0)})`;
};
/** Dark words on a light veil, light words on a dark one. */
const inkOn = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 120 ? '#17122a' : '#fff4e4';
};

function createVeil({ name, veil, face }) {
  const box = document.createElement('div');
  box.id = 'veil';
  box.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const W = (canvas.width = innerWidth);
  const H = (canvas.height = innerHeight);
  const g = canvas.getContext('2d');
  const title = document.createElement('p');
  title.textContent = name;
  title.style.color = inkOn(veil);
  if (face) title.style.fontFamily = `'${face}', serif`;
  box.append(canvas, title);
  document.body.append(box);

  const size = Math.max(W, H) / 16;
  const cols = Math.ceil(W / size);
  const rows = Math.ceil(H / size);

  /** `k` runs from 0 (nothing) to 1 (all covered). `way` 1 sweeps in from the left, -1 reveals from the right. */
  function draw(k, way) {
    if (way < 0) {
      // The arrival starts on a solid veil. Reveal the page from the right.
      box.style.clipPath = 'inset(0 ' + ((1 - ease(k)) * 100) + '% 0 0)';
      return;
    }
    g.clearRect(0, 0, W, H);
    // the tiles differ while they move and settle into one colour, which is what the next page opens on
    const mottled = 0.16 * clamp((1 - k) * 5);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const order = (x + y * 0.55) / (cols + rows * 0.55);
        const late = order * 0.62 + rnd(x, y, 5) * 0.1;
        const turn = ease(clamp((k * 1.72 - late) / 1));
        if (!turn) continue;
        const wide = size * turn;
        // a tile turns on its upright axis: narrow and dark first, then full and bright
        g.fillStyle = turn < 0.55 ? shadeOf(veil, 0.5 + turn * 0.6) : shadeOf(veil, 1 + (rnd(x, y, 1) - 0.5) * mottled);
        g.fillRect(x * size + (size - wide) / 2, y * size, wide + (turn === 1 ? 1 : 0), size + 1);
      }
  }
  const run = (from, to, length, way) =>
    new Promise((done) => {
      const start = performance.now();
      const finish = () => {
        draw(to, way);
        done();
      };
      const guard = setTimeout(finish, length + 500); // a hidden tab draws no frames
      requestAnimationFrame(function frame(now) {
        const u = clamp((now - start) / length);
        if (u === 1) {
          clearTimeout(guard);
          return finish();
        }
        draw(from + (to - from) * u, way);
        requestAnimationFrame(frame);
      });
    });
  return {
    box,
    cover: () => {
      // the name waits for its typeface, so it never changes shape in front of you
      const type = document.fonts.load(`64px '${face || 'Moonscape'}'`).catch(() => {});
      setTimeout(() => type.then(() => box.classList.add('named')), COVERING * 0.45);
      return run(0, 1, COVERING, 1);
    },
    stand: () => {
      draw(1, 1);
      box.classList.add('named', 'set');
    },
    open: () => {
      box.classList.remove('named', 'set');
      return run(1, 0, OPENING, -1);
    },
  };
}

const drawnOnce = () => new Promise((done) => addEventListener('desk:ready', done, { once: true }));
const after = (ms) => new Promise((done) => setTimeout(done, ms));

/** The first page of a visit opens like a curtain too, once the room behind it is really there. */
async function firstLoad(root) {
  let observer;
  const flat = new Promise((done) => {
    const check = () => root.classList.contains('flat3') && done();
    observer = new MutationObserver(check);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    check();
  });
  await Promise.race([drawnOnce(), flat, after(4300)]);
  observer.disconnect();
  root.dataset.ready = '1';
  root.style.setProperty("--loaded",12);
  if (!root.classList.contains('booting')) return;
  if (root.dataset.intro && !root.classList.contains('flat3')) {
    // the scene has the same picture waiting behind this one, so it only has to melt away
    root.classList.add('opening');
    dispatchEvent(new Event('desk:open'));
    await after(160);
    root.classList.remove('booting', 'opening');
    return;
  }
  const veil = createVeil({ name: '', veil: getComputedStyle(root).getPropertyValue('--boot').trim() });
  veil.stand();
  root.classList.replace('booting', 'opened');
  await veil.open();
  veil.box.remove();
}

/** Pages come out ready to click from the start: the veil never catches a press. */
async function arrive() {
  const root = document.documentElement;
  let place = null;
  try {
    place = JSON.parse(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
  } catch {
    // private windows: no veil, the page simply opens
  }
  if (root.classList.contains('booting')) return firstLoad(root);
  if (!place || still || !root.classList.contains('arriving')) {
    root.classList.remove('arriving');
    return;
  }
  const veil = createVeil(place);
  veil.stand();
  root.classList.remove('arriving');
  const drawn = $('#view') && !root.classList.contains('flat3');
  await Promise.race([drawn ? drawnOnce() : document.fonts.ready, after(PATIENCE)]);
  await veil.open();
  veil.box.remove();
}

export function setupPassage() {
  arrive();
  // Return to the selected object even after following several case studies.
  try {
    const ref = JSON.parse(sessionStorage.getItem('desk:return'));
    if (ref && document.body.matches('.case, .paper') && /^\/(index\.html|atelier(\.html)?)?#project-[a-z0-9-]+$/.test(ref.href)) {
      const link = document.createElement('a');
      link.href = ref.href;
      link.textContent = 'Return to ' + ref.name;
      link.className = 'return-project';
      document.querySelector('.next .copy, .after, .case-top')?.append(link);
    }
  } catch {}
  document.addEventListener('click',e=>{
    const card = e.target.closest?.('article[id^=project-]');
    if (!card || !e.target.closest('a,button')) return;
    try { sessionStorage.setItem('desk:return',JSON.stringify({href:location.pathname+'#'+card.id,name:card.querySelector('h3').textContent})); } catch {}
  },true);
  let leaving = null;
  // on window, so a page that has its own way out (through the monitor) goes first
  addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href]');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target || link.hasAttribute('download') || still || leaving) return;
    const url = new URL(link.href);
    const page = url.pathname.endsWith('.html') || url.pathname.endsWith('/') || url.pathname.endsWith('/atelier');
    if (url.origin !== location.origin || !page || url.pathname === location.pathname) return;
    e.preventDefault();
    const place = describe(link, url);
    place.name = linesOf(place.name);
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ ...place, ink: inkOn(place.veil) }));
    } catch {
      // as above
    }
    leaving = createVeil(place);
    leaving.cover().then(() => (location.href = url.href));
  });
  // fetch the next page while the pointer is still on its way
  const fetched = new Set();
  const warm = (e) => {
    const link = e.target.closest?.('a[href$=".html"]');
    if (link?.pathname.endsWith('/atelier.html')) document.fonts.load("64px 'Ambon'").catch(() => {});
    if (!link || link.origin !== location.origin || fetched.has(link.pathname)) return;
    fetched.add(link.pathname);
    document.head.append(
      Object.assign(document.createElement('link'), {
        rel: 'prefetch',
        href: link.href,
      }),
    );
  };
  addEventListener('pointerover', warm, { passive: true });
  addEventListener('focusin', warm);
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    leaving?.box.remove(); // came back with the back button
    leaving = null;
  });
}
