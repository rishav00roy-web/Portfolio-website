/* Short films of the sites, played on the screens. One plays at a time. */
import { still } from './util.js';

const T = window.THREE;
const FILMED = new Set(['abondhu', 'sj24', 'iskul', 'spects', 'ggf', 'rkpm', 'vamshaa', 'gramya']);
const allowed = !still && !navigator.connection?.saveData;

const films = new Map();
let playing = null;

/** The film for a site, or null if there is none (or the visitor asked for less motion or data). */
export function filmOf(id) {
  if (!allowed || !FILMED.has(id)) return null;
  if (films.has(id)) return films.get(id);

  const video = Object.assign(document.createElement('video'), {
    src: `films/${id}.mp4`,
    muted: true,
    loop: true,
    playsInline: true,
    preload: 'auto',
    width: 960, // three.js sizes the texture from these
    height: 540,
  });
  const texture = new T.Texture(video);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  let started = false; // some films open on black, so the still picture stays up for the first second
  let drawnAt = -1;
  let shownFrame = -1;

  const film = {
    texture,
    /** True once there is a picture to show. */
    get ready() {
      started ||= video.currentTime > 0.9;
      return started && video.readyState >= 2;
    },
    play() {
      if (playing === film) return;
      playing?.pause();
      playing = film;
      video.play().catch(() => (playing = null)); // blocked (battery saver): the still picture stays up
    },
    pause() {
      video.pause();
      if (playing === film) playing = null;
    },
    /** Hand the newest frame to the graphics card, at most `rate` times a second. */
    update(t, rate) {
      if (!film.ready || t - drawnAt < 1 / rate || video.currentTime === shownFrame) return;
      drawnAt = t;
      shownFrame = video.currentTime;
      texture.needsUpdate = true;
    },
  };
  films.set(id, film);
  return film;
}
