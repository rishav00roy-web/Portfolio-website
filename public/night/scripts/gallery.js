/* The Atelier showroom: one long wall of lit screens, ending at an open balcony over the city. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';
import { clamp, ease, follow, mix, pictureOf } from './util.js';
import { createTown, fade } from './town.js';
import { filmOf } from './film.js';
import { createScreenMaterial, rawTexture } from './glass.js';
import { createPlant } from './props.js';

const T = window.THREE;

export const SPACING = 172; // from one screen to the next
export const SCREEN = { w: 74, h: 41.6, y: 58.5 };
export const SIGN = { w: 59, y: 54 };
export const WALL_Z = -14;
const PANELS = 62; // where the panelling starts, just out of sight of the sign
const EDGE = 74; // how far the wall runs past the last screen

/** Soft light spilling onto the wall around a screen. */
function haloTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d');
  const gradient = g.createRadialGradient(64, 64, 6, 64, 64, 63);
  gradient.addColorStop(0, 'rgba(255,255,255,.85)');
  gradient.addColorStop(0.45, 'rgba(255,255,255,.32)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}

const glowing = (map, options = {}) =>
  new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    blending: T.AdditiveBlending,
    ...options,
  });

function createWall(from, to) {
  const wall = new T.Group();
  const width = to - from;
  const size = 16;
  const oak = flat('#4a3140', { roughness: 0.7 });
  const cols = Math.ceil(width / size);
  const rows = 8;
  const blocks = new T.InstancedMesh(
    new T.BoxGeometry(size + 0.02, size + 0.02, 6),
    flat('#2b3158', { roughness: 0.95 }),
    cols * rows,
  );
  const place = new T.Matrix4();
  const tone = new T.Color();
  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    place.setPosition(to - (col + 0.5) * size, (row + 0.5) * size, WALL_Z - 3 - rnd(col, row, 2) * 0.9);
    blocks.setMatrixAt(i, place);
    blocks.setColorAt(i, tone.setHSL(0.64, 0.3, 0.42 + rnd(i, 3, 1) * 0.12));
  }
  blocks.frustumCulled = false;
  // panelling to waist height: a rail, a skirting board and slim battens
  const battens = new T.InstancedMesh(
    new T.BoxGeometry(1.1, 16, 1),
    flat('#232949', { roughness: 0.8 }),
    Math.floor((to - PANELS) / 10),
  );
  for (let i = 0; i < battens.count; i++)
    battens.setMatrixAt(i, place.setPosition(PANELS + 5 + i * 10, 10.5, WALL_Z + 0.7));
  battens.frustumCulled = false;
  wall.add(
    blocks,
    battens,
    slab(PANELS - from, 3, 1.4, flat('#1a1e3c'), (from + PANELS) / 2, 1.5, WALL_Z + 0.6),
    slab(to - PANELS, 3, 1.8, oak, (to + PANELS) / 2, 1.5, WALL_Z + 0.9),
    slab(to - PANELS, 1.5, 2, oak, (to + PANELS) / 2, 19, WALL_Z + 0.9),
  );
  return wall;
}

/** Blocks round the picture: dark outside, a bright inner line, stepped corners, and an arm for the lamp. */
let frames = null;
function createFrame(w, h) {
  const u = 0.8;
  const X = Math.round((w / 2 + 2) / u);
  const Y = Math.round((h / 2 + 2) / u);
  frames ||= sculpt(
    (set) => {
      box(set, -X, X, -Y, Y, 0, 2, (x, y, z) => {
        const in1 = X - Math.abs(x);
        const in2 = Y - Math.abs(y);
        const inner = Math.min(in1, in2);
        if (inner > 2 || (in1 < 1 && in2 < 1)) return null;
        if (inner === 2) return z < 2 ? '#c9a06a' : null;
        return inner === 1 ? '#262b4e' : z === 2 ? null : '#1a1e3a';
      });
      for (const s of [-1, 1]) {
        box(set, s * 13, s * 13, Y, Y + 3, 0, 1, '#262b4e');
        box(set, s * 13, s * 13, Y + 3, Y + 3, 1, 6, '#262b4e');
      }
    },
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.5,
      metalness: 0.15,
    }),
    u,
  );
  const frame = new T.Group();
  frame.add(new T.Mesh(frames.geometry, frames.material), slab(w + 1, h + 1, 1, flat('#0b0d1c'), 0, 0, -0.4));
  return frame;
}

// Only a cold jump or slow connection needs a title while the poster decodes.
function titleCard(site, number) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ink = canvas.getContext('2d');
  ink.fillStyle = '#10122a';
  ink.fillRect(0, 0, 640, 360);
  ink.fillStyle = site.light;
  ink.font = 'bold 19px monospace';
  ink.fillText('ATELIER SYSTEMS    /    ' + String(number).padStart(2, '0'), 42, 65);
  ink.fillRect(42, 86, 556, 2);
  ink.font = 'bold 48px sans-serif';
  const words = site.title.split(' ');
  let line = '', y = 182;
  for (const word of words) {
    if (line && ink.measureText(line + ' ' + word).width > 556) {
      ink.fillText(line, 42, y);
      y += 54;
      line = '';
    }
    line += (line ? ' ' : '') + word;
  }
  ink.fillText(line, 42, y);
  return rawTexture(canvas);
}

/** One client site: a framed screen and its light on the wall. */
function createScreen(x, site, halo, blank, loadPicture) {
  const group = new T.Group();
  group.position.x = x;
  const { w, h, y } = SCREEN;
  const frame = createFrame(w, h);
  frame.position.set(0, y, WALL_Z + 1);
  const picture = createScreenMaterial(blank);
  const light = new T.Color(site.light);
  const face = new T.Mesh(new T.PlaneGeometry(w, h), picture.material);
  face.position.set(0, y, WALL_Z + 2.3);

  const spill = glowing(halo, { color: light, opacity: 0 });
  const glow = new T.Mesh(new T.PlaneGeometry(w * 2.3, h * 2.6), spill);
  glow.position.set(0, y, WALL_Z + 0.4);

  // the same colour pooled on the floor, and a lamp over the top
  const pool = new T.Mesh(new T.PlaneGeometry(w * 1.9, 64), glowing(halo, { color: light, opacity: 0 }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, 0.12, 14);
  const lamp = slab(26, 0.7, 0.7, new T.MeshBasicMaterial({ color: '#000000', toneMapped: false, fog: false }), 0, y + h / 2 + 4.1, WALL_Z + 6.2); // prettier-ignore
  const warm = new T.Color('#ffdcb4');
  group.add(glow, frame, face, pool, lamp);

  let level = 0;
  lamp.material.color.copy(warm).multiplyScalar(0.12);
  let asked = false, retryAfter = 0, card;
  let stillPicture = null;
  let film = null;
  return {
    group,
    x,
    light,
    load() {
      if (asked || performance.now() < retryAfter) return;
      asked = true;
      loadPicture(pictureOf(site.show))
        .then((map) => {
          stillPicture = map;
          picture.show(map);
          card?.dispose();
          card = null;
          dispatchEvent(new Event('desk:paint'));
        })
        .catch(() => {
          asked = false;
          retryAfter = performance.now() + 10000;
        });
    },
    /** Screens sleep in the dark and wake as he reaches them. */
    wake(amount, weight) {
      if (!stillPicture && !card && amount > 0) {
        picture.show((card = titleCard(site, x / SPACING)));
        weight = 1;
      }
      const target = amount;
      if (level === target) return;
      level = mix(level, target, weight);
      if (Math.abs(level - target) < 0.00001) level = target;
      picture.level(level);
      spill.opacity = level * 0.42;
      pool.material.opacity = level * 0.3;
      lamp.material.color.copy(warm).multiplyScalar(0.12 + level * 0.88);
    },
    /** Only the screen he is standing at plays its film; it rewinds once the screen is dark again. */
    roll(on, light) {
      if (on && stillPicture) {
        film ||= filmOf(site.show, light);
        if (!film) return;
        film.play();
        film.update();
        if (film.shown) picture.show(film.texture);
      } else if (film) {
        film.pause();
        if (level < 0.03 && film.shown) {
          picture.show(stillPicture);
          film.rewind();
        }
      }
    },
  };
}

/** The studio's mark as a neon sign. */
function createSign(halo) {
  const sign = new T.Group();
  const logo = new T.TextureLoader().load('/brand/atelier-logo.webp');
  logo.colorSpace = T.SRGBColorSpace;
  logo.anisotropy = 4;
  const tube = glowing(logo, {
    blending: T.NormalBlending,
  });
  const mark = new T.Mesh(new T.PlaneGeometry(SIGN.w, SIGN.w * 399 / 737), tube);
  mark.position.set(0, SIGN.y, WALL_Z + 2);
  const shadow = new T.Mesh(
    mark.geometry,
    new T.MeshBasicMaterial({
      map: tube.map,
      color: '#0a0b1a',
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    }),
  );
  shadow.position.set(1.2, SIGN.y - 1.4, WALL_Z + 0.7);
  const light = glowing(halo, { color: '#ff4a3d' });
  const glow = new T.Mesh(new T.PlaneGeometry(150, 110), light);
  glow.position.set(0, SIGN.y, WALL_Z + 0.5);
  sign.add(glow, shadow, mark);
  return {
    group: sign,
    level(amount) {
      tube.color.setScalar(0.12 + 0.88 * amount);
      light.opacity = 0.5 * amount;
    },
  };
}

// Two worktables between the framed sites, each batched into a single mesh.
function worktable(x, design) {
  const table = sculpt((set) => {
    for (const leg of [-16, 16]) box(set, leg, leg+1, 0, 10, -4, 4, '#222242');
    box(set, -18, 18, 11, 12, -5, 5, '#80504a');
    box(set, -18, 18, 12, 12, 5, 5, '#cb805f');
    box(set, -2, 1, 13, 16, -3, -2, '#242746');
    box(set, -10, 10, 16, 27, -3, -2, '#12152a');
    box(set, -9, 9, 17, 26, -1, -1, '#303665');
    box(set, -6, 6, 13, 13, 2, 4, '#444877');
    const paint = ['#e08d67','#f2c089','#9a85c8','#489494'];
    if (design) {
      for (let i=0; i<4; i++) box(set, -8+i*4, -6+i*4, 18, 25, 0, 0, paint[i]);
      for (let i=0; i<3; i++) box(set, 10+i, 15+i, 13+i, 13+i, 0, 4, paint[i]);
    } else {
      for (let i=0; i<4; i++) box(set, -8+i%2*2, 5-i, 18+i*2, 18+i*2, 0, 0, paint[i]);
      box(set, 12, 16, 13, 23, -3, 4, '#282443');
      box(set, 13, 15, 21, 21, 5, 5, '#f57c52');
    }
  }, new T.MeshStandardMaterial({vertexColors:true, roughness:0.7}), 1.1);
  table.position.set(x, 0, -4);
  return table;
}

function createBench(x) {
  const bench = sculpt(
    (set) => {
      box(set, -9, 9, 5, 5, -2, 2, (bx, y, z) => (rnd(bx >> 1, 1, z) > 0.5 ? '#4a3140' : '#5a3d4c'));
      for (const s of [-1, 1]) box(set, s * 7, s * 7, 0, 4, -1, 1, '#1d2038');
    },
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }),
    1.5,
  );
  bench.position.set(x, 0, 2);
  return bench;
}

/* What hangs between the screens: the working side of a studio. Each is drawn on a 44 by 26 grid. */
const INK = '#10132a';
const NOTES = ['#ffbe5c', '#ff8a6b', '#8fd0c0', '#b7a6ee', '#f4efe3'];
const line = (set, x0, y0, x1, y1, colour) => {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= steps; i++) set(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), 2, colour);
};
const BOARDS = {
  // page layouts, sketched as blocks
  pages(set) {
    [-20, -6, 8].forEach((x, i) => {
      box(set, x, x + 12, 3, 22, 1, 1, '#f4efe3');
      box(set, x + 1, x + 11, 20, 21, 2, 2, '#3a4380');
      box(set, x + 1, x + (i === 1 ? 5 : 11), 13, 18, 2, 2, NOTES[i]);
      if (i === 1) box(set, x + 7, x + 11, 13, 18, 2, 2, '#c9c6d8');
      for (let r = 0; r < 3; r++) box(set, x + 1, x + 10 - ((r * 3 + i) % 5), 10 - r * 2, 10 - r * 2, 2, 2, '#a5a3b8');
      box(set, x + 1, x + 4, 4, 4, 2, 2, '#ff5a45');
    });
  },
  // notes and a red string
  notes(set) {
    const spots = [[-18, 16], [-8, 6], [-4, 17], [6, 9], [14, 17], [15, 4], [-19, 4]];
    spots.forEach(([x, y], i) => {
      box(set, x, x + 5, y, y + 5, 1, 1, NOTES[i % 5]);
      box(set, x + 1, x + 4, y + 3, y + 3, 2, 2, INK);
      box(set, x + 1, x + 3, y + 1, y + 1, 2, 2, INK);
    });
    for (let i = 1; i < 5; i++) line(set, spots[i - 1][0] + 2, spots[i - 1][1] + 5, spots[i][0] + 2, spots[i][1] + 5, '#ff4a3d');
  },
  // colours and type
  palette(set) {
    ['#ff5a45', '#ffbe5c', '#8fd0c0', '#5c86ff', '#b7a6ee', '#f4efe3'].forEach((c, i) => {
      const x = -20 + i * 7;
      box(set, x, x + 5, 12, 22, 1, 2, c);
      box(set, x, x + 5, 8 - (i % 3), 10, 1, 1, c);
    });
    box(set, -20, 10, 3, 3, 1, 1, '#a5a3b8');
  },
  // a night window
  window(set) {
    box(set, -20, 20, 2, 23, 1, 1, '#1d2a6b');
    for (let i = 0; i < 9; i++) {
      const tall = 5 + Math.floor(rnd(i, 1, 4) * 11);
      box(set, -20 + i * 4.5 | 0, -17 + i * 4.5 | 0, 2, tall, 2, 2, '#121741');
      for (let y = 4; y < tall; y += 3) if (rnd(i, y, 2) > 0.4) set((-19 + i * 4.5) | 0, y, 3, '#ffd28a');
    }
    box(set, 11, 14, 17, 20, 2, 2, '#fff1cf');
    for (const x of [-7, 7]) box(set, x, x, 2, 23, 3, 3, '#4a3140');
  },
  // how one thing leads to another
  flow(set) {
    const nodes = [[-19, 11, '#8fd0c0'], [-6, 18, '#ffbe5c'], [-6, 5, '#b7a6ee'], [8, 11, '#ff8a6b'], [17, 11, '#f4efe3']];
    for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]) line(set, nodes[a][0] + 2, nodes[a][1] + 2, nodes[b][0] + 2, nodes[b][1] + 2, '#c9cde2');
    for (const [x, y, c] of nodes) box(set, x - 1, x + 5, y, y + 4, 2, 3, c);
  },
  // a storyboard: six frames of a film
  story(set) {
    for (let i = 0; i < 6; i++) {
      const x = -20 + (i % 3) * 14;
      const y = i < 3 ? 14 : 3;
      box(set, x, x + 11, y, y + 8, 1, 1, '#f4efe3');
      box(set, x + 1, x + 10, y + 1, y + 7, 2, 2, ['#2c3a7d', '#8a3347', '#2f6e60'][i % 3]);
      box(set, x + 2 + i, x + 4 + i, y + 1, y + 4, 3, 3, '#f0b48a');
      box(set, x + 1, x + 10, y + 1, y + 1, 3, 3, INK);
    }
  },
  // books and a few small things
  shelf(set) {
    for (const y of [3, 13]) box(set, -21, 21, y, y, 1, 5, '#80504a');
    for (let i = 0; i < 26; i++) {
      const y = i < 13 ? 4 : 14;
      const x = -19 + (i % 13) * 2;
      box(set, x, x + 1, y, y + 4 + Math.floor(rnd(i, 2, 2) * 4), 2, 4, ['#a3243a', '#3a4380', '#2f7d5b', '#c98a4a', '#e9e4f5'][Math.floor(rnd(i, 7, 1) * 5)]);
    }
    box(set, 10, 14, 4, 7, 2, 4, '#c3613d');
    box(set, 9, 15, 8, 11, 2, 4, '#2f8f58');
    box(set, 11, 16, 14, 18, 2, 4, '#efe9f8');
    box(set, 12, 15, 15, 17, 5, 5, INK);
  },
};
const wirePaint = flat('#11142a');
const boardPaint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
function createBoard(x, kind) {
  const board = sculpt(
    (set) => {
      if (kind !== 'shelf') {
        box(set, -22, 22, 1, 24, 0, 0, kind === 'notes' ? '#6d4a40' : '#1b2044');
        for (const y of [0, 25]) box(set, -23, 23, y, y, 0, 1, '#80504a');
        for (const s of [-23, 23]) box(set, s, s, 0, 25, 0, 1, '#80504a');
      }
      BOARDS[kind](set);
    },
    boardPaint,
    1.3,
  );
  const wire = slab(0.3, 70, 0.3, wirePaint, 0, 0, 0);
  for (const side of [-1, 1]) {
    const hung = wire.clone();
    hung.position.set(side * 24, 68, 0.6);
    board.add(hung);
  }
  board.position.set(x, 42, WALL_Z + 0.8);
  return board;
}

/** Posts and a rail where the wall stops. */
function createBalcony(x) {
  const balcony = new T.Group();
  const iron = flat('#232847', { roughness: 0.6 });
  const length = 420;
  balcony.add(
    slab(length, 2, 2, iron, x + length / 2, 24, WALL_Z),
    slab(length, 1.2, 1.2, iron, x + length / 2, 4, WALL_Z),
  );
  const posts = new T.InstancedMesh(new T.BoxGeometry(1.4, 23, 1.4), iron, length / 10);
  const place = new T.Matrix4();
  for (let i = 0; i < posts.count; i++) posts.setMatrixAt(i, place.setPosition(x + 5 + i * 10, 12.5, WALL_Z));
  posts.frustumCulled = false;
  balcony.add(posts);
  return balcony;
}

export function createGallery(scene, sites, weak, loadPicture) {
  const halo = haloTexture();
  const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); // so a screen never has to be rebuilt
  blank.needsUpdate = true;
  const screens = sites.map((site, i) => createScreen((i + 1) * SPACING, site, halo, blank, loadPicture));
  const wallEnd = sites.length * SPACING + EDGE;
  const endX = wallEnd + 118; // where the walk finishes, out on the balcony
  const sign = createSign(halo);

  const floorPaint = new T.MeshBasicMaterial({ color: '#0c0f24', fog: false });
  const floor = new T.Mesh(new T.PlaneGeometry(wallEnd + 1200, 700), floorPaint);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(wallEnd / 2 + 200, 0, 336);
  const town = createTown({ x: endX + 20, width: 181 });
  town.position.y = -14;
  // we look down on this side of the city, so the buildings carry on below the rail
  const streets = new T.Mesh(new T.PlaneGeometry(900, 160), new T.MeshBasicMaterial({ color: '#141a40', fog: false }));
  streets.position.set(endX, -66, -189);
  town.add(streets);

  // a soft pool under his feet stands in for a shadow
  const pool = new T.Mesh(
    new T.PlaneGeometry(26, 15),
    new T.MeshBasicMaterial({
      map: halo,
      color: '#000000',
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    }),
  );
  pool.rotation.x = -Math.PI / 2;

  const ceiling = new T.Mesh(
    new T.PlaneGeometry(wallEnd + 330, 46),
    new T.MeshBasicMaterial({
      map: fade([
        [0, 'rgba(8,9,22,1)'],
        [1, 'rgba(8,9,22,0)'],
      ]),
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  );
  ceiling.position.set((wallEnd - 330) / 2, 106, WALL_Z + 1);

  const boards = [];
  const tables = [worktable(2.5 * SPACING, true), worktable(4.5 * SPACING, false)];
  const benches = [...tables];
  for (let i = 3; i < sites.length; i += 4) benches.push(createBench((i + 0.5) * SPACING));
  Object.keys(BOARDS).forEach((kind, i) => i < sites.length && boards.push(createBoard((i + 0.5) * SPACING, kind)));
  for (let i = 1; i < sites.length; i += 4) {
    const plant = createPlant();
    plant.position.set(i * SPACING + 43, 0, -2); // between one view and the next, so never behind the words
    plant.scale.setScalar(0.92);
    benches.push(plant);
  }

  scene.add(createWall(-330, wallEnd), ceiling, sign.group, floor, pool, town, createBalcony(wallEnd));
  scene.add(...screens.map((s) => s.group), ...benches, ...boards);

  return {
    screens,
    sign,
    endX,
    wallEnd,
    pool,
    town,
    /** Wake the screens near x; load the pictures a little ahead. */
    light(x, dt, tall) {
      const weight = follow(5, dt);
      // The boards come down on their wires as the group walks under them, and are gone before the next
      // words arrive. On a phone the words are lower down, so the boards can stay a little longer.
      for (const table of tables) {
        const away = Math.abs(table.position.x - x) / SPACING;
        table.material.color.setScalar(1 - 0.78 * ease(clamp((away - 0.12) / 0.26))); // dark once it is behind the words
      }
      for (const board of boards) {
        const away = Math.abs(board.position.x - x) / SPACING;
        const up = ease(clamp((away - (tall ? 0.34 : 0.2)) / 0.2));
        board.position.y = 42 + up * 62;
        board.visible = up < 1;
      }
      for (const screen of screens) {
        const away = Math.abs(screen.x - x) / SPACING;
        if (away < 1.65) screen.load();
        screen.wake(clamp(1.4 - away * 1.7), weight);
        screen.roll(away < 0.5, weak);
        screen.group.visible = away < 2.5;
      }
    },
  };
}
