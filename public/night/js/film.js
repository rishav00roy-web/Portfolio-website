/* Short films of the sites, played on the screens. One plays at a time.

   Each film starts on exactly the picture in img/ and ends where it began, so
   going from picture to film, and round the loop, never shows a jump. */
import { still, touch } from './util.js';

const T = window.THREE;
const FILMED = new Set(['abondhu', 'sj24', 'iskul', 'spects', 'ggf', 'rkpm', 'vamshaa', 'gramya', 'pheonix']);
const allowed = !still && !navigator.connection?.saveData;

const films = new Map();
let playing = null;

function createFilm(id, small) {
  const video = Object.assign(document.createElement('video'), {
    src: `films/${small ? 'small/' : ''}${id}.mp4`,
    muted: true,
    loop: true,
    playsInline: true,
    preload: 'auto',
    width: small ? 640 : 960, // three.js sizes the texture from these
    height: small ? 360 : 540,
  });
  const texture = new T.Texture(video);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;

  let fresh = false; // a frame is waiting to be drawn
  const watch = () => {
    fresh = true;
    video.requestVideoFrameCallback?.(watch);
  };
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(watch);
  else video.addEventListener('timeupdate', () => (fresh = true));

  let shown = false; // the graphics card holds a frame from this showing
  const film = {
    video,
    texture,
    get shown() {
      return shown;
    },
    play() {
      if (playing === film) return;
      playing?.pause();
      playing = film;
      video.play().catch(() => (playing = null)); // blocked (battery saver): the still picture stays up
    },
    pause() {
      if (playing !== film) return;
      video.pause();
      playing = null;
    },
    /** Back to the first frame, ready for the next showing. */
    rewind() {
      film.pause();
      shown = false;
      if (video.currentTime) video.currentTime = 0;
    },
    /** Pass the newest frame to the graphics card. */
    update() {
      if (!fresh || playing !== film || video.readyState < 2) return;
      fresh = false;
      shown = true;
      texture.needsUpdate = true;
    },
  };
  return film;
}

/** The film for a site, or null if there is none (or the visitor asked for less motion or data).
    `light` picks the smaller file; phones always get it. */
export function filmOf(id, light) {
  if (!allowed || !FILMED.has(id)) return null;
  if (!films.has(id)) films.set(id, createFilm(id, light || touch));
  return films.get(id);
}
