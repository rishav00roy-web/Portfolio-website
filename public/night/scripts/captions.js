/* The words beside each screen. They stay put on the left and travel with the wall: in from the right as
   a screen arrives, out to the left as it goes, so the page only ever moves one way. */
import { $, clamp, ease } from './util.js';

const tall = matchMedia('(max-aspect-ratio: 19/20)');
const GONE = 0.47;

export function createCaptions(stops, goTo) {
  const all = stops.map((stop) => {
    const copy = $('.copy', stop);
    copy.addEventListener('focusin', (e) => {
      if (e.target.matches(':focus-visible') && copy.style.pointerEvents === 'none') goTo(stop);
    });
    return { copy, lines: [...copy.children], shown: null };
  });
  const map = document.createElement('nav');
  map.className = 'map';
  map.setAttribute('aria-label', 'Sites on the wall');
  const marks = stops.map((stop) => {
    const mark = document.createElement('button');
    mark.type = 'button';
    mark.style.setProperty('--light', stop.dataset.light);
    mark.innerHTML = `<span>${$('h3', stop).innerHTML}</span>`;
    mark.addEventListener('click', () => goTo(stop));
    map.append(mark);
    return mark;
  });
  document.body.append(map);
  let current = -1, visible = false;
  let lastSpot, lastWidth;

  return {
    /** `spot` is where the camera is, counted in screens: 0 at the first one. */
    move(spot, width) {
      if (spot === lastSpot && width === lastWidth) return;
      lastSpot = spot;
      lastWidth = width;
      const clear = tall.matches ? 0.2 : 0.1; // how far from a screen its words stay fully there
      all.forEach((one, i) => {
        const off = spot - i;
        const k = ease(clamp((Math.abs(off) - clear) / (GONE - clear)));
        if ((k === 1 || k === 0) && one.shown === 1 - k) return;
        one.shown = 1 - k;
        one.copy.style.opacity = one.shown.toFixed(3);
        one.copy.style.pointerEvents = k > 0.4 ? 'none' : 'auto';
        const reach = Math.sign(off) * -k * Math.min(width * 0.16, 200);
        // each line trails the one above it a little
        one.lines.forEach((line, n) => {
          line.style.transform = `translate3d(${(reach * (1 + n * 0.22)).toFixed(1)}px, 0, 0)`;
        });
      });
      const near = Math.round(spot);
      const on = spot > -0.45 && spot < stops.length - 0.5;
      if (on !== visible) {
        visible = on;
        map.classList.toggle('on', on);
      }
      if (near === current) return;
      marks[current]?.removeAttribute('aria-current');
      marks[near]?.setAttribute('aria-current', 'true');
      current = near;
    },
  };
}
