/* Small helpers shared by every file. */
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
/** Softer still at both ends: no jolt when a long move starts or stops. */
export const glide = (t) => t * t * t * (t * (t * 6 - 15) + 10);
/** Where v sits between a and b, from 0 to 1. */
export const span = (v, a, b) => clamp((v - a) / (b - a));

/** Raise this when the pictures or films change, so nobody is shown an old one from their browser's store. */
export const EDITION = 4;
export const still = document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(pointer: coarse)').matches;

/** A site's picture: 1440 wide, or 832 wide on phones and tablets, which show it smaller. */
export const pictureOf = (id) => `img/${touch ? 'small/' : ''}${id}.webp?v=${EDITION}`;

/** How far to move towards a target this frame; the same feel at any frame rate. */
export const follow = (rate, dt) => (still ? 1 : 1 - Math.exp(-dt * rate));

/** Interpolate over the shorter arc when someone turns away from the screen. */
export function turnTowards(angle, target, amount) {
  const delta = target - angle;
  return angle + Math.atan2(Math.sin(delta), Math.cos(delta)) * amount;
}

/** Mouse position from -1 to 1, with a smoothed copy in lx and ly. */
export const pointer = { x: 0, y: 0, lx: 0, ly: 0, movedAt: -9 };
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / innerHeight - 0.5) * 2;
    pointer.movedAt = performance.now() / 1000;
  },
  { passive: true },
);
export function easePointer(dt) {
  const k = follow(3, dt);
  pointer.lx += (pointer.x - pointer.lx) * k;
  pointer.ly += (pointer.y - pointer.ly) * k;
}
