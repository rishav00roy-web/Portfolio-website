/* Short films of the sites, played on the screens. One plays at a time.

   Each film starts on exactly the picture in img/ and ends where it began, so
   going from picture to film, and round the loop, never shows a jump. */
import { EDITION, still, touch } from './util.js';
import { rawTexture } from './glass.js';

const allowed = !still && !navigator.connection?.saveData;

const films = new Map();
let playing = null;
let screening = false;
addEventListener('desk:screening', () => {
  screening = true;
  playing?.pause();
});
addEventListener('desk:resume', () => { screening = false; });
document.addEventListener('visibilitychange',()=> { if (document.hidden) playing?.pause(); });

function createFilm(id, small) {
  const video = Object.assign(document.createElement('video'), {
    src: `films/${small ? 'small/' : ''}${id}.mp4?v=${EDITION}`,
    muted: true,
    loop: true,
    playsInline: true,
    preload: 'auto',
  });
  // Marked as a video and left in its own colours, the browser copies each frame from the decoder to the
  // texture inside the graphics card. Asking for sRGB here sends every frame through the processor instead,
  // which cost 20 ms a frame on an integrated chip. We say when a frame is new, so `update` does nothing.
  const texture = rawTexture(video, { isVideoTexture: true, update() {} });

  let fresh = false; // a frame is waiting to be drawn
  const watch = () => {
    fresh = true;
    video.requestVideoFrameCallback?.(watch);
  };
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(watch);
  else video.addEventListener('timeupdate', () => (fresh = true));

  let blocked = false;
  let shown = false; // the graphics card holds a frame from this showing
  const film = {
    video,
    texture,
    get shown() {
      return shown;
    },
    play() {
      if (document.hidden || screening) return film.pause();
      if (playing === film || blocked) return;
      playing?.pause();
      playing = film;
      video.play().catch((error) => {
        // A pause while changing screens cancels the old play request. Leave its successor alone.
        if (playing !== film || error.name === 'AbortError') return;
        playing = null;
        blocked = true;
      });
    },
    pause() {
      if (playing !== film) return;
      video.pause();
      playing = null;
    },
    /** Back to the first frame, ready for the next showing. */
    rewind() {
      film.pause();
      shown = blocked = false;
      if (video.currentTime) video.currentTime = 0;
    },
    /** Pass the newest frame to the graphics card. */
    update() {
      if (!fresh || playing !== film || video.readyState < 2) return;
      fresh = false;
      // the file's own size: a wrong one would leave black bars on the screen
      if (!shown) Object.assign(video, { width: video.videoWidth, height: video.videoHeight });
      shown = true;
      texture.needsUpdate = true;
    },
  };
  return film;
}

/** The film for a site, or null if the visitor asked for less motion or data.
    `light` picks the smaller file; phones always get it. */
export function filmOf(id, light) {
  if (!allowed) return null;
  if (!films.has(id)) films.set(id, createFilm(id, light || touch));
  return films.get(id);
}
