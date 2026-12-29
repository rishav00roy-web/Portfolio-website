/* His monitor. One picture turns into the next (glass.js draws the change), then its film plays if it has one. */
import { flat, slab } from './voxel.js';
import { pictureOf, still } from './util.js';
import { filmOf } from './film.js';
import { CHANGES, createChangingMaterial, rawTexture, secondsOf } from './glass.js';
import { createMonitorBack } from './props.js';

const T = window.THREE;
const W = 1024;
const H = 576;
const CORAL = '#ff4a3d';
/** Moonscape's capitals: how tall they are, and how far their middle sits above the line (per 1px of size). */
const CAPITALS = { height: 0.815, middle: 0.286 };
/** The title card is a word typed on coral; every other id is a picture in img/. */
export const TITLE = 'title';
const CARD = 'card';

/** A raised edge round the glass, a chin with a maker's mark and a light, and a lamp bar on top. */
function createBezel(black) {
  const front = new T.Group();
  const edge = flat('#2c3052', { roughness: 0.35 });
  const light = (w, h, colour, x, y, z) => {
    const part = slab(w, h, 0.3, new T.MeshBasicMaterial({ color: colour, toneMapped: false }), x, y, z);
    part.castShadow = false;
    return part;
  };
  front.add(
    slab(46.8, 0.8, 2.3, edge, 0, 33.2, -0.1),
    slab(46.8, 1.7, 2.3, edge, 0, 5.75, -0.1),
    slab(0.8, 26, 2.3, edge, -23, 19.5, -0.1),
    slab(0.8, 26, 2.3, edge, 23, 19.5, -0.1),
    light(0.6, 0.6, '#d8ea3e', -20.8, 5.7, -1.2),
    slab(3.4, 0.5, 0.4, flat('#c9cde2', { roughness: 0.3 }), 0, 5.7, -1.15),
    // the lamp bar and the clip that holds it
    slab(27, 1.2, 1.5, black, 0, 34.4, -1.5),
    slab(3.4, 2.4, 2.6, edge, 0, 34.1, 0.2),
    light(25.4, 0.36, '#ffd9b0', 0, 33.86, -2.2),
  );
  return front;
}

/** `detail` 1.875 is full HD; 1 is lighter for machines without a graphics chip. `gl` draws the changes. */
export function createMonitor(gl, detail = 1.875) {
  const group = new T.Group();
  const black = flat('#15161f');
  group.add(slab(46, 27, 1.6, black, 0, 19.5, 0), createBezel(black), createMonitorBack());

  // The canvas is only for what we draw ourselves: the typed word and the loading screen.
  const canvas = document.createElement('canvas');
  canvas.width = W * detail;
  canvas.height = H * detail;
  const g = canvas.getContext('2d');
  g.scale(detail, detail);
  g.fillStyle = '#0d1022';
  g.fillRect(0, 0, W, H);
  const texture = rawTexture(canvas);
  const screen = createChangingMaterial(texture);
  const { map, was, k, way, change } = screen.uniforms;
  const glass = new T.Mesh(new T.PlaneGeometry(44, 24.75), screen.material);
  glass.rotation.y = Math.PI;
  glass.position.set(0, 19.5, -0.86);
  group.add(glass);

  /* Pictures are unpacked off to the side and kept on the graphics card, so changing never waits for one. */
  const pictures = {};
  async function unpack(id) {
    const file = await fetch(pictureOf(id));
    if (!file.ok) throw Error('Picture unavailable');
    const image = await createImageBitmap(await file.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none' });
    const picture = rawTexture(image, { flipY: false });
    gl.initTexture(picture);
    return picture;
  }
  function preload(id) {
    const known = pictures[id];
    if (known && !(known.failedAt && performance.now() - known.failedAt > 8000)) return known;
    const entry = (pictures[id] = { map: null, failedAt: 0 });
    entry.ready = unpack(id).then(
      (picture) => {
        entry.map = picture;
        if (still) dispatchEvent(new Event('desk:paint'));
      },
      () => (entry.failedAt = performance.now()),
    );
    return entry;
  }
  const loaded = (id) => id === TITLE || !!preload(id).map;
  const pictureFor = (id) => (id === TITLE || id === CARD ? texture : pictures[id].map);

  let now = null; // dark until its first picture is ready
  let next = null;
  let queued = null; // { id, backwards, style }
  let length = 1;
  let letters = 0;
  let fit = 0.8; // how much of the screen's width the word fills
  let caretState = -1;
  let film = null; // the film on the glass
  let leaving = null; // the film we are changing from, held on its last frame

  function paintTitle(t) {
    g.fillStyle = CORAL;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#180403';
    g.font = "100px 'Moonscape'";
    const wide = g.measureText('Work').width / 100;
    // as big as the glass allows: limited by height here, by width on a phone
    const size = Math.min((fit * W) / wide, (0.78 * H) / CAPITALS.height);
    const left = (W - wide * size) / 2;
    g.font = `${size}px 'Moonscape'`;
    const word = 'Work'.slice(0, letters);
    g.fillText(word, left, H / 2 + size * CAPITALS.middle);
    if (t % 1.1 < 0.6 || letters % 4) {
      const caret = word ? g.measureText(word).width + size * 0.03 : 0;
      const tall = size * CAPITALS.height;
      g.fillRect(left + caret, (H - tall) / 2, size * 0.05, tall);
    }
  }
  /** Paint the word only when a letter or the caret changes. */
  function keepTitle(t) {
    const state = (t % 1.1 < 0.6) + letters * 2;
    if (state === caretState) return;
    caretState = state;
    paintTitle(t);
    texture.needsUpdate = true;
  }

  function letGo() {
    leaving?.rewind();
    leaving = null;
  }
  function begin(id, backwards, style) {
    queued = null;
    if (next !== null || (now === TITLE && id === TITLE)) {
      // Interrupted: carry on from exactly what is showing.
      was.value = screen.capture(gl, canvas.width, canvas.height);
      letGo();
      film?.rewind();
    } else {
      was.value = map.value;
      film?.pause();
      leaving = film;
    }
    film = null;
    if (id === TITLE) caretState = -1;
    map.value = pictureFor(id);
    way.value = backwards ? -1 : 1;
    change.value = Math.max(0, CHANGES.indexOf(style));
    length = secondsOf(style);
    k.value = 0;
    now = null;
    next = id;
  }
  // Keep the current film or half-finished change visible during a slow fetch.
  // A reversal can cancel the queued picture without restarting the film.
  function request(id, backwards = false, style = 'tiles') {
    queued = null;
    if (id === (next || now)) return;
    if (loaded(id)) begin(id, backwards, style);
    else queued = { id, backwards, style };
  }
  /** Straight to a picture, with no change. */
  function cut(id) {
    queued = null;
    letGo();
    film?.rewind();
    film = null;
    now = id;
    next = null;
    k.value = 1;
    map.value = was.value = pictureFor(id);
  }

  return {
    group,
    glass,
    preload,
    /** Take one picture of the glass early, so the first interrupted change does not have to wait. */
    warm: () => void screen.capture(gl, canvas.width, canvas.height),
    /** How bright the glass is, 0 to 1. */
    level: screen.level,
    /** Paint something of your own on the glass; it stays until the next `show`. */
    card(paintCard) {
      cut(CARD);
      paintCard(g, W, H);
      caretState = -1;
      texture.needsUpdate = true;
    },
    /** Settles once a picture is ready to show. */
    ready: (id) => preload(id).ready,
    get showing() {
      return queued?.id || next || now;
    },
    /** `style` is one of the changes in glass.js. */
    show: request,
    /** Back to the still picture, so what follows can start from it. */
    rewind(id) {
      if (loaded(id)) begin(id, false, 'tiles');
    },
    /** Change without the fade, for hidden cuts. */
    cutTo(id, t = 0) {
      cut(id);
      caretState = -1;
      if (id === TITLE) keepTitle(t);
    },
    /** How many letters of the word are typed, and the window's shape so it always fits. */
    type(count, aspect) {
      letters = count;
      const wanted = Math.min(0.8, (0.8 * aspect) / 1.78);
      if (wanted !== fit) {
        fit = wanted;
        caretState = -1;
      }
    },
    /** `watched` is false when the glass faces away from us. */
    update(t, dt, watched) {
      if (queued && loaded(queued.id)) begin(queued.id, queued.backwards, queued.style);
      if (next) {
        k.value = still ? 1 : Math.min(1, k.value + dt / length);
        if (next === TITLE) keepTitle(t);
        if (k.value === 1) {
          now = next;
          next = null;
          letGo();
        }
      } else if (now === TITLE) keepTitle(t);
      else if (now && now !== CARD) {
        film ||= filmOf(now, detail < 1.5);
        if (!film) return;
        if (watched) film.play();
        else film.pause();
        film.update();
        if (film.shown) map.value = film.texture;
      }
    },
  };
}
