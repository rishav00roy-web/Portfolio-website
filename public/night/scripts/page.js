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
const GLIDE = 40; // how far a flick of the thumb carries on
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
    if (touch && !smooth) root.style.overflow = 'hidden'; // also stops a flick that is still rolling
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
    if (scroll.held) scroll.release();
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

/** Each word of the page's name gets its own line to rise from. Screen readers still get it whole. */
function splitName() {
  const title = $('.hero h1');
  if (!title) return;
  let i = 0;
  for (const node of [...title.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const parts = node.textContent.split(/(\s+)/).map((part) => {
      if (!part.trim()) return part ? ' ' : '';
      const word = document.createElement('span');
      word.className = 'word';
      const inner = document.createElement('i');
      inner.style.setProperty('--i', i++);
      inner.textContent = part;
      word.append(inner);
      return word;
    });
    node.replaceWith(...parts);
  }
}

const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

export function setupPage() {
  // Fingers go through Lenis too. Left to the browser, a phone moves the page on one thread and the room is
  // drawn on another, and the two arrive a moment apart: that is what a jumpy scroll is.
  const smooth =
    !still && window.Lenis
      ? new Lenis(touch ? { syncTouch: true, syncTouchLerp: 0.09, touchInertiaMultiplier: GLIDE } : { lerp: 0.16 })
      : null;
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true }); // the address bar sliding away is not a new layout
    gsap.ticker.lagSmoothing(0);
    smooth?.on('scroll', ScrollTrigger.update);
  }

  const tickHold = setupHold(smooth);

  function goTo(target) {
    const room = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const top = target.id === 'top' ? 0 : target.getBoundingClientRect().top + scrollY - room;
    scroll.jump(top);
    const heading = $('h1, h2, h3', target) ?? target;
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  scroll.jump = (top) => {
    scroll.release();
    scroll.jumpingUntil = performance.now() + 1300;
    if (smooth) {
      const screens = Math.abs(top - scrollY) / innerHeight;
      smooth.scrollTo(top, {
        duration: Math.min(1, 0.42 + screens * 0.075),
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
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    goTo(target);
  });

  setupScreening(smooth);
  const motion = document.createElement('button');
  motion.className = 'motion';
  // Neither of the display faces contains the pause character.
  motion.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="' +
    (still ? 'M4 2L16 9L4 16Z' : 'M4 2h3v14H4zM11 2h3v14h-3z') + '"/></svg>';
  motion.setAttribute('aria-label',still ? 'Enable motion' : 'Pause motion');
  motion.title = motion.getAttribute('aria-label');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.menu-key').before(motion);
  motion.onclick = () => {
    try {
      if (still) sessionStorage.removeItem('desk:calm');
      else sessionStorage.setItem('desk:calm','1');
      location.reload();
    } catch { motion.textContent='Storage off'; }
  };
  splitName();
  setupPassage();
  setupPsunk();
  setupSocial();
  if ($('#ask')) setupQuestions();

  addEventListener('popstate', () => scroll.release());
  const tickBar = setupBar((stopped) => {
    scroll.release();
    if (!smooth) document.documentElement.style.overflow = stopped ? 'hidden' : '';
    if (stopped) smooth?.stop();
    else smooth?.start();
  });
  // Lenis measures a flick by the frame, so a 120 Hz phone would only glide half as far without this
  let before = 0;
  let pace = 16.7; // milliseconds a frame, averaged
  return function tick(now) {
    if (touch && smooth) {
      pace += (Math.min(50, Math.max(4, now - before)) - pace) * 0.05;
      before = now;
      smooth.options.touchInertiaMultiplier = (GLIDE * 16.7) / pace;
    }
    tickHold(now);
    smooth?.raf(now);
    tickBar();
  };
}

function setupScreening(smooth) {
  const controls = document.querySelectorAll('.watch');
  if (!controls.length) return;
  const box = document.createElement('dialog');
  box.className = 'screening';
  box.setAttribute('aria-labelledby','film-name');
  box.setAttribute('data-lenis-prevent','');
  box.innerHTML = '<div><h2 id="film-name"></h2><button autofocus>Close ×</button></div><video playsinline muted controls></video><div><button>Replay</button><a>Read case study →</a></div>';
  document.body.append(box);
  const player = $('video',box);
  const [close,replay] = box.querySelectorAll('button');
  let trigger;
  close.onclick = () => box.close();
  replay.onclick = () => { player.currentTime=0; player.play().catch(()=>{}); };
  box.addEventListener('close',()=>{
    dispatchEvent(new Event('desk:resume'));
    player.pause();
    player.removeAttribute('src');
    player.load();
    smooth?.start();
    trigger.focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) player.pause(); });
  for (const button of controls) {
    const piece = button.closest('article');
    const title = $('h3',piece).textContent;
    button.hidden = false;
    button.setAttribute('aria-label','Watch film · '+title);
    button.onclick = () => {
      if (box.open) return;
      trigger = button;
      $('#film-name',box).textContent = title;
      $('a',box).href = $('a[data-case]',piece).href;
      player.poster = $('img.flat',piece).src;
      player.src = '/films/'+(touch?'small/':'')+piece.dataset.show+'.mp4?v=4';
      scroll.release();
      smooth?.stop();
      box.showModal();
      dispatchEvent(new Event('desk:screening'));
      player.play().catch(()=>{});
    };
  }
}
