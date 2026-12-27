/* Page behaviour that needs no 3D: smooth scroll, links, the top bar and the contact section. */
import { $, clamp, mix, still, touch } from './util.js';
import { setupQuestions } from './questions.js';
import { setupSocial } from './social.js';
import { setupPassage } from './passage.js';
import { setupPsunk } from './psunk.js';
import { setupBar } from './bar.js';

/**
 * Lets a scene bring the page to rest somewhere and hold it for a moment. Links, Escape and dragging
 * the scrollbar always let go, and so does the clock, so nobody can get stuck.
 */
export const scroll = {
  byHand: false, // the last thing that moved the page was a wheel or a finger
  jumpingUntil: 0, // a link is taking the page somewhere
  held: null,
  get arrived() {
    return !!this.held?.arrived;
  },
  hold: () => {},
  jump: () => {}, // glide to a height on the page
  release: () => {},
};
const LONGEST_HOLD = 11000;
const SHORTEST_STOP = 900; // once the page has stopped, a new swipe or turn of the wheel counts from here on
const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']);

function setupHold(smooth) {
  const root = document.documentElement;
  scroll.hold = (to, seconds) => {
    scroll.held = {
      from: scrollY,
      to,
      start: performance.now(),
      length: seconds * 1000,
      arrived: false,
    };
    smooth?.stop();
    if (touch) root.style.overflow = 'hidden'; // also stops a flick that is still rolling
  };
  scroll.release = () => {
    if (!scroll.held) return;
    scroll.held = null;
    smooth?.start();
    root.style.overflow = '';
  };
  const byHand = (yes) => () => (scroll.byHand = yes);
  /** Once the page has stopped, moving on is always one fresh swipe or turn of the wheel away. */
  const moveOn = () => {
    const { held } = scroll;
    if (held?.arrived && performance.now() - held.start > held.length + SHORTEST_STOP) scroll.release();
  };
  addEventListener('wheel', () => ((scroll.byHand = true), moveOn()), { passive: true });
  addEventListener('touchstart', () => ((scroll.byHand = true), moveOn()), { passive: true });
  addEventListener('pointerdown', (e) => e.pointerType === 'mouse' && (scroll.byHand = false), { passive: true });
  addEventListener('touchmove', (e) => scroll.held && e.cancelable && e.preventDefault(), { passive: false });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') scroll.release();
    if (!SCROLL_KEYS.has(e.key) || e.target.closest('a, button, input, textarea, summary')) return;
    if (scroll.held) e.preventDefault();
    scroll.byHand = false;
  });

  return function tick(now) {
    const { held } = scroll;
    if (!held) return;
    const k = clamp((now - held.start) / held.length);
    const y = mix(held.from, held.to, 1 - (1 - k) ** 3);
    if (now - held.start > LONGEST_HOLD || (held.arrived && Math.abs(scrollY - held.to) > innerHeight * 0.3)) {
      scroll.release();
    } else if (!held.arrived) {
      if (smooth) smooth.scrollTo(y, { immediate: true, force: true });
      else scrollTo(0, y);
      held.arrived = k === 1;
    }
  };
}

const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

export function setupPage() {
  const smooth = !still && !touch && window.Lenis ? new Lenis({ lerp: 0.1 }) : null;

  const tickHold = setupHold(smooth);

  function goTo(target) {
    const top = target.id === 'top' ? 0 : target.getBoundingClientRect().top + scrollY;
    scroll.jump(top);
    const heading = $('h1, h2', target);
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  scroll.jump = (top) => {
    scroll.release();
    scroll.jumpingUntil = performance.now() + 4000;
    if (smooth) {
      const screens = Math.abs(top - scrollY) / innerHeight;
      smooth.scrollTo(top, {
        duration: Math.min(3.4, 1.2 + screens * 0.28),
        easing: inOut,
      });
    } else {
      scrollTo({ top, behavior: still ? 'instant' : 'smooth' });
    }
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    const target = link && $(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    goTo(target);
  });

  setupPassage();
  setupPsunk();
  setupSocial();
  if ($('#ask')) setupQuestions();

  const tickBar = setupBar((stopped) => {
    document.documentElement.style.overflow = stopped ? 'hidden' : '';
    if (stopped) smooth?.stop();
    else smooth?.start();
  });
  return function tick(now) {
    tickHold(now);
    smooth?.raf(now);
    tickBar();
  };
}
