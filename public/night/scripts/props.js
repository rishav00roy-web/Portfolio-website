/* The things he owns, in small cubes: shelf, helmet, chair, plants, mug, and the back of his monitor. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';

const T = window.THREE;
const matte = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.75,
});
const satin = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.38,
  metalness: 0.05,
});
const gold = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.3,
  metalness: 0.35,
});

const pick = (list, x, y, z) => list[Math.floor(rnd(x, y, z) * list.length)];

/** Something round, as if thrown on a wheel: `profile[y]` is its radius, `paint(y, r, x, z)` its colour. */
function turned(set, profile, paint, y0 = 0) {
  profile.forEach((radius, i) => {
    const reach = Math.ceil(radius);
    for (let x = -reach; x <= reach; x++)
      for (let z = -reach; z <= reach; z++) {
        const r = Math.hypot(x, z);
        if (r > radius + 0.2) continue;
        const colour = paint(i, r / Math.max(radius, 0.01), x, z, r);
        if (colour) set(x, i + y0, z, colour);
      }
  });
}

/* ---------- the shelf ---------- */

const PAGES = ['#f1e7d3', '#e6dabf'];

/** One book. Its spine faces us; the pages show on top, set in from the cover. */
function createBook({ wide, tall, cover, band, mark, deep = 11 }) {
  return sculpt(
    (set) => {
      box(set, 0, wide - 1, 0, tall, 0, deep, (x, y, z) => {
        const side = x === 0 || x === wide - 1;
        const spine = z === deep;
        if (!side && !spine) return y === tall || y === 0 ? null : pick(PAGES, x, 1, z);
        if (y === tall - 3 || y === 3) return band;
        if (spine && !side && y > tall * 0.4 && y < tall * 0.4 + mark) return band;
        return cover;
      });
    },
    matte,
    0.62,
  );
}

function createBooks() {
  const group = new T.Group();
  const size = 0.62;
  const upright = [
    { wide: 7, tall: 22, cover: '#ff5a45', band: '#ffd9c2', mark: 5 },
    { wide: 5, tall: 19, cover: '#efe0c4', band: '#d9483b', mark: 7 },
    { wide: 6, tall: 24, cover: '#4a52b8', band: '#ffc46a', mark: 4 },
    { wide: 4, tall: 17, cover: '#8a3f7d', band: '#f1c5e6', mark: 6 },
    { wide: 6, tall: 20, cover: '#2f7d5b', band: '#e9d9a8', mark: 5 },
    { wide: 5, tall: 23, cover: '#232a5c', band: '#ff7a62', mark: 8 },
    { wide: 7, tall: 18, cover: '#ffbe5c', band: '#7a3b1c', mark: 4 },
  ];
  let x = -27;
  for (const book of upright) {
    const mesh = createBook(book);
    mesh.position.set(x, 0, -3.4);
    group.add(mesh);
    x += book.wide * size + 0.12;
  }
  // one leans on the others
  const leaning = createBook({
    wide: 5,
    tall: 20,
    cover: '#b23a55',
    band: '#ffd9c2',
    mark: 6,
  });
  leaning.position.set(x + 4.4, 0, -3.4);
  leaning.rotation.z = 0.3;
  group.add(leaning);
  // and two lie flat
  [
    { wide: 6, tall: 19, cover: '#2b3263', band: '#8fa0ff', mark: 7 },
    { wide: 5, tall: 17, cover: '#ff7a62', band: '#fff0dd', mark: 6 },
  ].reduce((y, book, i) => {
    const mesh = createBook(book);
    mesh.position.set(x + 19 - i * 0.8, y, -3.4);
    mesh.rotation.z = Math.PI / 2;
    mesh.rotation.y = i * 0.09;
    group.add(mesh);
    return y + book.wide * size;
  }, 0.3);
  return group;
}

/** A proper cup: stepped base with a plate, a stem, a wide bowl and two looped handles. */
function createTrophy() {
  const shades = ['#ffd27a', '#ffc152', '#f2ab3a'];
  return sculpt(
    (set) => {
      box(set, -5, 5, 0, 2, -4, 4, '#2a1c2c');
      box(set, -4, 4, 3, 4, -3, 3, '#3a2739');
      box(set, -2, 2, 1, 1, 5, 5, '#ffd27a');
      const cup = [3, 2, 1.2, 1.2, 1.8, 3.2, 4.2, 4.8, 5.1, 5.2, 5.2, 5.4, 5.8];
      turned(
        set,
        cup,
        (y, edge) => {
          if (y > 8 && edge < 0.8) return null; // hollow
          return y === 12 ? '#ffe3a3' : shades[(y >> 1) % 3];
        },
        5,
      );
      for (const s of [-1, 1]) {
        const loop = [
          [6, 16],
          [7, 16],
          [8, 15],
          [8, 14],
          [8, 13],
          [7, 12],
          [6, 11],
          [5, 10],
        ];
        loop.forEach(([x, y]) => set(s * x, y, 0, '#e09a34'));
      }
      for (const [x, y] of [
        [0, 15],
        [-1, 14],
        [0, 14],
        [1, 14],
        [0, 13],
      ])
        set(x, y, 6, '#fff3cf'); // a star on the front
    },
    gold,
    0.6,
  );
}

/** A white pot with vines that spill over the front of the shelf. */
function createTrailingPlant() {
  const greens = ['#2f8a5f', '#3fa473', '#277050', '#56bd86'];
  const group = new T.Group();
  const pot = sculpt(
    (set) =>
      turned(set, [3.4, 4, 4.4, 4.8, 5, 5.2, 5.2, 5.8, 5.8], (y, edge) => {
        if (y === 8 && edge < 0.8) return '#3b2a2a';
        if (y > 6) return '#fff6e8';
        return y === 3 ? '#ff7a62' : '#eadfcd';
      }),
    matte,
    0.6,
  );
  const vines = sculpt(
    (set) => {
      // a leafy crown
      for (let i = 0; i < 46; i++) {
        const turn = i * 2.4;
        const r = 1 + (i % 7) * 0.95;
        const y = 9 + Math.round((6.8 - r) * 0.7 + rnd(i, 1, 2) * 2);
        const x = Math.round(Math.cos(turn) * r);
        const z = Math.round(Math.sin(turn) * r);
        const colour = pick(greens, i, 3, 1);
        set(x, y, z, colour);
        set(x + 1, y, z, colour);
        if (i % 3 === 0) set(x, y + 1, z, '#6fd49a');
      }
      // strings of leaves, left and right in turn
      const strings = [
        [-8, 5, 24],
        [-6, 7, 13],
        [0, 9, 5],
        [5, 8, 19],
        [7, 7, 31],
        [9, 4, 22],
      ];
      strings.forEach(([x0, z0, length], n) => {
        let x = x0;
        for (let i = 0; i < length; i++) {
          const y = 8 - i;
          if (i % 6 === 5) x += n % 2 ? 1 : -1;
          const z = i < 2 ? z0 - 1 : z0;
          set(x, y, z, '#1f5a41');
          if (i % 2 === 0 && i > 0) {
            const s = i % 4 ? 1 : -1;
            const colour = i > length - 4 ? '#6fd49a' : pick(greens, x, y, n);
            set(x + s, y, z, colour);
            if (i < length - 3) set(x + s * 2, y, z, colour);
            set(x + s, y - 1, z, colour);
          }
        }
      });
    },
    matte,
    0.6,
  );
  group.add(pot, vines);
  return group;
}

/** Books, a trophy and a trailing plant on a lit shelf. */
export function createShelf() {
  const shelf = new T.Group();
  const wood = sculpt(
    (set) => box(set, -29, 28, 0, 0, -5, 5, (x, y, z) => (rnd(x >> 3, 1, z) > 0.5 ? '#4a3140' : '#422b3a')),
    matte,
    1,
  );
  wood.scale.y = 1.6;
  shelf.add(wood);
  const books = createBooks();
  const trophy = createTrophy();
  const plant = createTrailingPlant();
  books.position.y = 0.8;
  trophy.position.set(9.6, 7.7, 0.4); // on top of the two that lie flat
  plant.position.set(23, 0.8, 0.4);
  const strip = new T.Mesh(new T.BoxGeometry(52, 0.5, 0.6), new T.MeshBasicMaterial({ color: '#ff7a62' }));
  strip.position.set(-1, -1.15, 3.4);
  shelf.add(books, trophy, plant, strip);
  shelf.position.set(-108, 75, -55);
  shelf.strip = strip;
  return shelf;
}

/* ---------- on the desk ---------- */

/** His riding helmet: a smooth shell, a dark visor, a chin bar with vents and two racing stripes. */
export function createHelmet() {
  const helmet = sculpt(
    (set) => {
      box(set, -9, 9, 0, 16, -10, 11, (x, y, z) => {
        const ax = Math.abs(x);
        const shell = (x / 8.6) ** 2 + ((y - 8) / 8.6) ** 2 + (z / 9.6) ** 2;
        const chin = y < 6 && z > 0 && (x / 7.4) ** 2 + ((z - 1) / 10) ** 2 < 1 && y > 0;
        if (shell > 1 && !chin) return null;
        if (y === 0 && ax < 5 && Math.abs(z) < 6) return null; // where his head goes
        const visor = z > 2 && y > 5 && y < 12;
        if (visor) {
          if (y === 6 || y === 11) return '#0d0e15';
          return x + y > 8 && x + y < 12 ? '#4b5a86' : '#1a2036'; // a long reflection
        }
        if (chin && z > 8 && y > 1 && y < 5 && ax < 4) return ax % 2 ? '#0d0e15' : '#23252f';
        if (ax > 0 && ax < 3 && y > 11) return '#ff4a3d';
        if (y < 3) return '#1b1c26';
        if (y === 5 && z < 3) return '#ff4a3d';
        return y > 13 ? '#e9f55e' : '#d8ea3e';
      });
      for (const s of [-1, 1]) box(set, s * 8, s * 8, 6, 9, 0, 3, '#23252f'); // visor hinge
    },
    satin,
    0.66,
  );
  helmet.position.set(31, 27, 24);
  helmet.rotation.y = 0.5;
  return helmet;
}

export function createMug() {
  const mug = sculpt(
    (set) => {
      turned(set, [4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4], (y, edge, x, z, r) => {
        if (y > 7 && r < 3.3) return y === 8 ? '#5a3324' : null; // coffee
        return y === 5 || y === 4 ? '#ff5a45' : '#f1f2f8';
      });
      for (const [x, y] of [
        [5, 7],
        [6, 7],
        [7, 6],
        [7, 5],
        [7, 4],
        [7, 3],
        [6, 2],
        [5, 2],
      ])
        set(x, y, 0, '#e3e5ef');
    },
    satin,
    0.56,
  );
  mug.position.set(-21, 27, 19);
  return mug;
}

/** The side of the monitor you only see when he looks up: a stepped shell, vents, ports and a stripe. */
export function createMonitorBack() {
  const back = new T.Group();
  const shell = sculpt(
    (set) => {
      box(set, -21, 21, -11, 11, 0, 0, (x, y) => (Math.abs(x) === 21 && Math.abs(y) === 11 ? null : '#34384e'));
      box(set, -16, 16, -8, 8, 1, 1, (x, y) => {
        if (Math.abs(x) === 16 && Math.abs(y) === 8) return null;
        const vent = y > 4 && y < 8 && Math.abs(x) < 13 && x % 2;
        return vent ? '#0e0f17' : x === -13 || x === -12 ? '#ff5a45' : '#424763';
      });
      box(set, -9, 9, -7, 2, 2, 2, (x, y) => (Math.abs(x) === 9 && (y === -7 || y === 2) ? null : '#4d5373'));
      box(set, 9, 14, -7, -6, 2, 2, (x) => (x % 2 ? '#0e0f17' : '#8f97b8')); // ports
    },
    satin,
    1.05,
  );
  shell.position.set(0, 19.5, 0.9);
  // a column with a hole for the cables, on a two-step foot
  const neck = sculpt(
    (set) =>
      box(set, -4, 4, 0, 27, 0, 3, (x, y, z) => {
        if (Math.abs(x) === 4 && (z === 0 || z === 3)) return null;
        if (y > 5 && y < 11 && Math.abs(x) < 3) return y === 6 || y === 10 ? '#ff5a45' : null;
        return x === 0 && y > 13 && y % 3 === 0 && z === 0 ? '#c9cde2' : '#4a5070';
      }),
    satin,
    0.5,
  );
  neck.position.set(0, 1, 3);
  const foot = sculpt(
    (set) => {
      box(set, -17, 17, 0, 0, -10, 10, (x, y, z) => {
        const out = Math.abs(x) * 0.62 + Math.abs(z);
        return out > 17 ? null : out > 15.6 ? '#6a7199' : '#353a58';
      });
      box(set, -10, 10, 1, 1, -5, 7, (x, y, z) => {
        const out = Math.abs(x) * 0.6 + Math.abs(z - 1);
        return out > 9 ? null : out > 8 ? '#ff5a45' : '#4a5070';
      });
    },
    satin,
    0.5,
  );
  foot.position.set(0, 0.3, 2);
  const cable = slab(0.6, 13, 0.6, flat('#14151d'), 2.9, 7, 5.6);
  cable.rotation.z = 0.1;
  back.add(shell, neck, foot, cable);
  return back;
}

/* ---------- on the floor ---------- */

/** A racing seat: winged back, headrest, piping, and a star foot on wheels. */
export function createChair() {
  const red = ['#a3243a', '#97203a', '#a3243a'];
  const chair = sculpt(
    (set) => {
      // the seat, with raised edges
      box(set, -10, 10, 17, 19, -9, 9, (x, y, z) => {
        const ax = Math.abs(x);
        if (ax === 10 && Math.abs(z) === 9) return null;
        return ax > 6 ? '#23182a' : pick(red, x, y, z >> 1);
      });
      for (const s of [-1, 1]) box(set, s * 9, s * 10, 20, 20, -7, 8, '#23182a');
      // the back: narrow at the waist, wide at the shoulders, a headrest on top
      for (let y = 20; y <= 50; y++) {
        const half = y < 24 ? 8 : y < 30 ? 8 : y < 41 ? 10 : y < 43 ? 7 : 6;
        const back = -10 - Math.floor((y - 20) / 6); // it leans back, clear of his hair
        for (let x = -half; x <= half; x++) {
          const ax = Math.abs(x);
          const slot = y > 40 && y < 43 && ax > 2 && ax < 6;
          if (slot || (y === 50 && ax === half) || (y === 40 && ax === 10)) continue;
          const bolster = ax > half - 3 && y < 41;
          const piping = ax === half - 3 && y < 41;
          const colour = piping ? '#ffb9a4' : bolster ? '#23182a' : pick(red, x >> 1, y >> 1, 4);
          set(x, y, back, colour);
          set(x, y, back - 1, '#1b1422');
          if (bolster && !piping) set(x, y, back + 1, colour);
          if (y > 45 && ax < 4) set(x, y, back + 1, '#23182a'); // head cushion
        }
      }
      box(set, -3, 3, 27, 29, -13, -13, '#ff5a45'); // a badge on the back
      // the lift and the star foot
      box(set, -1, 1, 6, 16, -1, 1, (x, y) => (y > 11 ? '#3b3f55' : '#8f97b8'));
      box(set, -2, 2, 4, 6, -2, 2, '#2a2c3a');
      for (const [dx, dz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        for (let i = 2; i <= 11; i++) {
          const y = i < 6 ? 4 : 3;
          for (const w of [-1, 0]) set(dx * i + (dx ? 0 : w), y, dz * i + (dz ? 0 : w), '#2a2c3a');
          if (i > 9)
            for (const w of [-1, 0])
              box(
                set,
                dx * i + (dx ? 0 : w),
                dx * i + (dx ? 0 : w),
                0,
                2,
                dz * i + (dz ? 0 : w),
                dz * i + (dz ? 0 : w),
                '#14151d',
              );
        }
    },
    satin,
    0.86,
  );
  return chair;
}

/** A big leafy plant in a coral pot. */
export function createPlant() {
  const greens = ['#2f8a5f', '#3fa473', '#277050'];
  const plant = new T.Group();
  const pot = sculpt(
    (set) =>
      turned(set, [5.6, 6.2, 6.6, 7, 7.4, 7.6, 7.8, 8, 8.2, 8.2, 9, 9], (y, edge) => {
        if (y === 11 && edge < 0.82) return '#3b2a2a';
        if (y > 9) return '#ff7a62';
        return y === 5 || y === 6 ? '#ff8d73' : '#d9483b';
      }),
    matte,
    0.85,
  );
  const leaves = sculpt(
    (set) => {
      for (let leaf = 0; leaf < 13; leaf++) {
        const turn = leaf * 2.4 + 0.4;
        const cos = Math.cos(turn);
        const sin = Math.sin(turn);
        const reach = 10 + (leaf % 4) * 2.6;
        const height = 11 + ((leaf * 7) % 21);
        const colour = greens[leaf % 3];
        for (let i = 0; i <= 34; i++) {
          const u = i / 34;
          const r = reach * u ** 0.85;
          const y = Math.round(10 + height * Math.sin(u * 2.05));
          // a stem, then a blade that swells and narrows to a point
          const half = u < 0.42 ? 0 : Math.round(3.2 * Math.sin(((u - 0.42) / 0.58) * Math.PI));
          for (let w = -half; w <= half; w++) {
            const x = Math.round(cos * r - sin * w);
            const z = Math.round(sin * r + cos * w);
            const vein = w === 0 && u > 0.42;
            set(x, y, z, vein ? '#6fd49a' : u < 0.42 ? '#1f5a41' : colour);
          }
        }
      }
    },
    matte,
    0.85,
  );
  plant.add(pot, leaves);
  plant.position.set(51, 0, -8);
  return plant;
}
