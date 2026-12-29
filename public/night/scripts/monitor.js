/* His monitor. The outgoing picture turns away in tiles, then its film plays if it has one. */
import { flat, slab } from './voxel.js';
import { drawTiles } from './tiles.js';
import { pictureOf, still } from './util.js';
import { filmOf } from './film.js';
import { crisp } from './frame.js';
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

/** `detail` 1.875 is full HD; 1 is lighter for machines without a graphics chip. */
export function createMonitor(detail = 1.875) {
  const group = new T.Group();
  const black = flat('#15161f');
  group.add(slab(46, 27, 1.6, black, 0, 19.5, 0), createBezel(black), createMonitorBack());

  const canvas = document.createElement('canvas');
  canvas.width = W * detail;
  canvas.height = H * detail;
  const g = canvas.getContext('2d');
  g.scale(detail, detail);
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#0d1022';
  g.fillRect(0, 0, W, H);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 16;
  const glass = new T.Mesh(
    new T.PlaneGeometry(44, 24.75),
    crisp(new T.MeshBasicMaterial({ map: texture, toneMapped: false })),
  );
  glass.rotation.y = Math.PI;
  glass.position.set(0, 19.5, -0.86);
  group.add(glass);

  const pictures = {};
  const preload = (id) => (pictures[id] ||= Object.assign(new Image(), {
    onload: () => { if (still) dispatchEvent(new Event('desk:paint')); },
    src: pictureOf(id),
  }));
  const loaded = (id) => id === TITLE || (preload(id).complete && preload(id).naturalWidth > 0);

  let now = null; // dark until its first picture is ready
  let queued = null;
  let next = null;
  let fade = 1;
  let letters = 0;
  let fit = 0.8; // how much of the screen's width the word fills
  let caretState = -1;
  let film = null; // the film on the glass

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
  function paint(id, t) {
    if (id === TITLE) paintTitle(t);
    else if (loaded(id)) g.drawImage(pictures[id], 0, 0, W, H);
  }

  /** Freeze whatever is on the glass, so the next fade starts from what you were looking at. */
  const before = document.createElement('canvas');
  before.width = canvas.width;
  before.height = canvas.height;
  const beforeInk = before.getContext('2d');
  function freeze() {
    const source = film?.shown ? film.video : canvas;
    beforeInk.drawImage(source, 0, 0, before.width, before.height);
    film?.rewind();
    film = null;
    glass.material.map = texture;
  }

  // Keep the current film or in-progress tile turn visible during a slow fetch.
  // A reversal can cancel the queued image without restarting the film.
  let reverse = false, queuedReverse = false;
  function requestPicture(id, backwards = false) {
    queued = null;
    if (id === (next || now)) return;
    if (!loaded(id)) {
      queued = id;
      queuedReverse = backwards;
      return;
    }
    reverse = backwards;
    freeze();
    now = null;
    next = id;
    fade = 0;
  }

  // Scale each incoming poster only once during a tile turn. The title is live.
  let prepared;
  let preparedId;
  function paintFade(t) {
    if (next === TITLE) paintTitle(t);
    else {
      if (!prepared) {
        prepared = document.createElement('canvas');
        prepared.width = canvas.width;
        prepared.height = canvas.height;
      }
      if (preparedId !== next) {
        const ink = prepared.getContext('2d');
        ink.imageSmoothingQuality = 'high';
        ink.drawImage(pictures[next], 0, 0, prepared.width, prepared.height);
        preparedId = next;
      }
      g.drawImage(prepared, 0, 0, W, H);
    }
    drawTiles(g, before, W, H, fade, reverse);
  }

  return {
    group,
    glass,
    preload,
    /** Paint something of your own on the glass; it stays until the next `show`. */
    card(paintCard) {
      queued = null;
      film?.rewind();
      film = null;
      now = CARD;
      next = null;
      fade = 1;
      paintCard(g, W, H);
      glass.material.map = texture;
      texture.needsUpdate = true;
    },
    /** Settles once a picture is ready to show. */
    ready: (id) =>
      preload(id)
        .decode()
        .catch(() => {}),
    get showing() {
      return queued || next || now;
    },
    show: requestPicture,
    /** Fade back to the still picture, so what follows can start from it. */
    rewind(id) {
      queued = null;
      if (!loaded(id)) return;
      reverse = false;
      freeze();
      now = null;
      next = id;
      fade = 0;
    },
    /** Change without the fade, for hidden cuts. */
    cutTo(id, t = 0) {
      queued = null;
      film?.rewind();
      film = null;
      now = id;
      next = null;
      fade = 1;
      paint(id, t);
      glass.material.map = texture;
      texture.needsUpdate = true;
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
      if (queued && loaded(queued)) requestPicture(queued, queuedReverse);
      if (next) {
        fade += still ? 1 : dt * (next === TITLE ? 3 : 2);
        if (fade < 1) paintFade(t);
        else {
          now = next;
          next = null;
          paint(now, t);
        }
        texture.needsUpdate = true;
      } else if (now === TITLE) {
        const state = (t % 1.1 < 0.6) + letters * 2;
        if (state === caretState) return;
        caretState = state;
        paint(TITLE, t);
        texture.needsUpdate = true;
      } else if (now && now !== CARD) {
        film ||= filmOf(now, detail < 1.5);
        if (!film) return;
        if (watched) film.play();
        else film.pause();
        film.update();
        if (film.shown) glass.material.map = film.texture;
      }
    },
  };
}
