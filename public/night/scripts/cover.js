/* The join between the monitor and a case study. The desk dives into the screen until the picture fills
   the window; the next page opens on that same picture, which then turns away in strips. */
import { pictureOf, still } from './util.js';

const KEY = 'desk:dive';
const STRIPS = 12;

/** Remember that we are arriving through the monitor. */
export function leaveThrough(id) {
  try {
    sessionStorage.setItem(KEY, id);
  } catch {
    // private windows: the page simply opens without the picture
  }
}

export function openCover(id) {
  const cover = document.getElementById('cover');
  if (!cover) return;
  let from = null;
  try {
    from = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
  } catch {
    // as above
  }
  if (from !== id || still) {
    cover.remove();
    return;
  }
  for (let i = 0; i < STRIPS; i++) {
    const strip = document.createElement('i');
    strip.style.setProperty('--i', i);
    cover.append(strip);
  }
  cover.style.setProperty('--picture', `url("${new URL(pictureOf(id), document.baseURI)}")`);
  cover.classList.add('strips');
  requestAnimationFrame(() => requestAnimationFrame(() => cover.classList.add('open')));
  setTimeout(() => cover.remove(), 1500);
}
