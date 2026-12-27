/* The things he owns: shelf, helmet, chair, plants, mug, and the back of his monitor. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';
import { clamp } from './util.js';

const T = window.THREE;
const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
const satin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.05 });

const pick = (list, x, y, z) => list[Math.floor(rnd(x, y, z) * list.length)];

export const gloss = (color, options = {}) => flat(color, { roughness: 0.35, ...options });

/** Something round, as if thrown on a wheel. `outline` lists [radius, height] from the bottom up. */
export function thrown(outline, material) {
  const mesh = new T.Mesh(
    new T.LatheGeometry(
      outline.map(([r, y]) => new T.Vector2(r, y)),
      48,
    ),
    material,
  );
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
/** A bent bar: part of a ring, for handles and rims. */
export function ring(radius, thick, material, arc = Math.PI * 2) {
  const mesh = new T.Mesh(new T.TorusGeometry(radius, thick, 14, 48, arc), material);
  mesh.castShadow = true;
  return mesh;
}
/** A pot with a rolled rim, a painted band and soil inside. Heights and radii are in finished units. */
function createPot({ foot, top, tall, body, band, rim }) {
  const pot = new T.Group();
  const at = (k) => foot + (top - foot) * Math.sin(k * Math.PI * 0.5);
  const wall = (from, to, swell = 0) =>
    Array.from({ length: 9 }, (_, i) => {
      const k = from + ((to - from) * i) / 8;
      return [at(k) + swell, k * tall];
    });
  const lip = top * 1.09;
  pot.add(
    thrown([[0, 0], [foot * 0.92, 0], ...wall(0.03, 1)], body),
    thrown(wall(0.4, 0.54, 0.05), band),
    thrown(
      [
        [top * 0.98, tall * 0.84],
        [lip, tall * 0.86],
        [lip * 1.015, tall * 0.92],
        [lip, tall * 0.98],
        [lip * 0.96, tall],
        [lip * 0.9, tall * 0.98],
        [lip * 0.87, tall * 0.9],
      ],
      rim,
    ),
    thrown(
      [
        [lip * 0.9, tall * 0.9],
        [0, tall * 0.94],
      ],
      flat('#3b2a2a', { side: T.DoubleSide }),
    ),
  );
  return pot;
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
  const leaning = createBook({ wide: 5, tall: 20, cover: '#b23a55', band: '#ffd9c2', mark: 6 });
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

/** A proper cup: a stepped base with a plate, a stem, a wide bowl and two looped handles. */
function createTrophy() {
  const gold = flat('#ffbf4d', { roughness: 0.26, metalness: 0.4, side: T.DoubleSide });
  const trophy = new T.Group();
  trophy.add(
    slab(6.4, 1.8, 5.2, gloss('#2a1c2c'), 0, 0.9, 0),
    slab(5.2, 1.2, 4, gloss('#3a2739'), 0, 2.3, 0),
    slab(2.8, 0.8, 0.3, gold, 0, 0.95, 2.6),
    thrown(
      [
        [0, 2.9],
        [1.9, 2.9],
        [1.8, 3.4],
        [0.8, 3.9],
        [0.6, 4.7],
        [0.9, 5.3],
        [2, 5.9],
        [2.9, 6.9],
        [3.25, 8.2],
        [3.3, 9.6],
        [3.6, 10.3],
        [3.35, 10.35],
        [3, 9.6],
        [2.8, 7.6],
        [0, 6.4],
      ],
      gold,
    ),
  );
  for (const s of [-1, 1]) {
    const handle = ring(1.55, 0.26, gold, Math.PI * 1.15);
    handle.position.set(s * 3.2, 8, 0);
    handle.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.45;
    trophy.add(handle);
  }
  return trophy;
}

/** A white pot with vines that spill over the front of the shelf. */
function createTrailingPlant() {
  const greens = ['#2f8a5f', '#3fa473', '#277050', '#56bd86'].map((c) => new T.Color(c));
  const tip = new T.Color('#6fd49a');
  const group = createPot({
    foot: 2,
    top: 3.2,
    tall: 5.4,
    body: gloss('#eadfcd'),
    band: gloss('#ff7a62'),
    rim: gloss('#fff6e8', { side: T.DoubleSide }),
  });

  const leaves = [];
  const leaf = (x, y, z, turn, tilt, size, colour) => leaves.push({ x, y, z, turn, tilt, size, colour });
  for (let i = 0; i < 60; i++) {
    const turn = i * 2.4;
    const r = 0.5 + (i % 7) * 0.55;
    leaf(
      Math.cos(turn) * r,
      5.4 + (4 - r) * 0.55 + rnd(i, 1, 2) * 0.8,
      Math.sin(turn) * r,
      -turn,
      0.15 + r * 0.12,
      0.95,
      i % 5 ? greens[i % 4] : tip,
    );
  }
  // strings of leaves, left and right in turn
  const stem = flat('#1f5a41');
  [
    [-4.2, 2, 14],
    [-2.8, 3.6, 8],
    [0, 4.4, 4],
    [2.6, 4, 11],
    [3.8, 3.4, 18],
    [4.4, 1.6, 13],
  ].forEach(([x, z, long], n) => {
    const path = new T.CatmullRomCurve3([
      new T.Vector3(x * 0.55, 5.4, z * 0.55),
      new T.Vector3(x, 5.6, z),
      ...[0.35, 0.7, 1].map((k, i) => new T.Vector3(x + (((n + i) % 2) - 0.5) * 0.9, 5 - long * k, z + 0.3)),
    ]);
    const line = new T.Mesh(new T.TubeGeometry(path, 24, 0.1, 6), stem);
    group.add(line);
    const count = Math.round(long * 1.5);
    for (let i = 0; i < count; i++) {
      const at = path.getPoint(0.22 + (0.78 * i) / (count - 1));
      const s = i % 2 ? 1 : -1;
      leaf(at.x + s * 0.5, at.y, at.z, s > 0 ? 0.3 : Math.PI - 0.3, 0.75, 0.8, i > count - 3 ? tip : greens[(i + n) % 4]);
    }
  });

  const blades = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), flat('#ffffff'), leaves.length);
  const spot = new T.Object3D();
  spot.rotation.order = 'YZX';
  leaves.forEach(({ x, y, z, turn, tilt, size, colour }, i) => {
    spot.position.set(x, y, z);
    spot.rotation.set(0, turn, -tilt);
    spot.scale.set(size, size * 0.16, size * 0.62);
    spot.updateMatrix();
    blades.setMatrixAt(i, spot.matrix);
    blades.setColorAt(i, colour);
  });
  blades.castShadow = blades.receiveShadow = true;
  blades.frustumCulled = false;
  group.add(blades);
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
  const helmet = new T.Group();
  const size = [5.8, 5.8, 6.5];
  /** Part of the shell's own curve, a little further out: `wide` and [from, to] are angles. */
  const patch = (grow, wide, from, to, material) => {
    const mesh = new T.Mesh(
      new T.SphereGeometry(1, 48, 24, Math.PI / 2 - wide, wide * 2, from * Math.PI, (to - from) * Math.PI),
      material,
    );
    mesh.scale.set(...size.map((s) => s * grow));
    mesh.position.y = 5.4;
    mesh.castShadow = true;
    return mesh;
  };
  const yellow = gloss('#d8ea3e', { roughness: 0.28 });
  const red = gloss('#ff4a3d', { roughness: 0.28 });
  const black = gloss('#14151d');
  helmet.add(
    patch(1, Math.PI, 0, 0.8, yellow),
    patch(1.012, Math.PI, 0.63, 0.67, red),
    patch(1.02, Math.PI, 0.74, 0.81, black),
    patch(1.03, 1.32, 0.33, 0.62, black),
    patch(1.05, 1.22, 0.36, 0.59, gloss('#1a2340', { roughness: 0.08 })),
  );
  for (const s of [-1, 1]) {
    const stripe = ring(1, 0.075, red, Math.PI * 0.72);
    stripe.scale.set(size[2] * 0.985, size[1] * 0.985, 5);
    stripe.rotation.set(0, Math.PI / 2, 0);
    const holder = new T.Group();
    holder.add(stripe);
    holder.position.set(s * 1.15, 5.4, 0);
    holder.rotation.x = -0.42;
    const hinge = new T.Mesh(new T.CylinderGeometry(1, 1, 0.5, 24), black);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(s * 5.85, 5.3, 1.1);
    helmet.add(holder, hinge);
  }
  // the chin bar, with its vents
  const chin = new T.Mesh(new T.SphereGeometry(1, 40, 24), yellow);
  chin.scale.set(4.9, 3, 4.6);
  chin.position.set(0, 2.75, 2.3);
  chin.castShadow = true;
  helmet.add(chin);
  for (const x of [-1.5, -0.5, 0.5, 1.5]) helmet.add(slab(0.5, 1.3, 0.7, black, x, 2.2, 6.62 - x * x * 0.1));
  helmet.position.set(31, 26.6, 24);
  helmet.rotation.y = 0.5;
  return helmet;
}

export function createMug() {
  const mug = new T.Group();
  const white = gloss('#f1f2f8', { side: T.DoubleSide });
  mug.add(
    thrown(
      [
        [0, 0],
        [2.1, 0],
        [2.4, 0.25],
        [2.5, 0.7],
        [2.5, 5.2],
        [2.42, 5.36],
        [2.28, 5.3],
        [2.2, 5],
        [2.2, 3],
      ],
      white,
    ),
    thrown(
      [
        [2.52, 2.1],
        [2.54, 2.2],
        [2.54, 3.3],
        [2.52, 3.4],
      ],
      gloss('#ff5a45'),
    ),
    thrown(
      [
        [2.25, 4.5],
        [0, 4.5],
      ],
      gloss('#5a3324', { side: T.DoubleSide, roughness: 0.2 }),
    ),
  );
  const handle = ring(1.35, 0.3, white, Math.PI * 1.1);
  handle.position.set(2.45, 2.75, 0);
  handle.rotation.z = -Math.PI * 0.55;
  handle.scale.y = 1.15;
  mug.add(handle);
  mug.position.set(-21, 26.6, 19);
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
  const metal = flat('#4a4f68', { roughness: 0.4 });
  const neck = slab(3.4, 14, 1.8, metal, 0, 8, 4);
  const foot = thrown(
    [
      [0, 0],
      [8.2, 0],
      [8.5, 0.25],
      [8.4, 0.6],
      [7.9, 0.85],
      [0, 1],
    ],
    metal,
  );
  foot.scale.z = 0.62;
  foot.position.set(0, 0, 2);
  const cable = slab(0.7, 12, 0.7, flat('#14151d'), 5.2, 6, 3.2);
  cable.rotation.z = 0.12;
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
  const greens = ['#2f8a5f', '#3fa473', '#277050'].map((c) => new T.Color(c));
  const vein = new T.Color('#6fd49a');
  const stalk = new T.Color('#1f5a41');
  const plant = createPot({
    foot: 4.8,
    top: 7.2,
    tall: 10,
    body: flat('#d9483b'),
    band: flat('#ff8d73'),
    rim: flat('#ff7a62', { side: T.DoubleSide }),
  });

  // every leaf is one bent strip: a thin stem that opens into a blade, folded along its vein
  const ALONG = 26;
  const ACROSS = [-1, -0.72, -0.4, -0.07, 0.07, 0.4, 0.72, 1];
  const pos = [];
  const col = [];
  const idx = [];
  for (let leaf = 0; leaf < 13; leaf++) {
    const turn = leaf * 2.4 + 0.4;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const reach = 8.5 + (leaf % 4) * 2.2;
    const height = 9.5 + ((leaf * 7) % 21) * 0.85;
    const start = pos.length / 3;
    for (let i = 0; i <= ALONG; i++) {
      const u = i / ALONG;
      const r = reach * u ** 0.85;
      const y = 8.5 + height * Math.sin(u * 2.05);
      const blade = clamp((u - 0.36) / 0.64);
      const half = 0.22 + 3.3 * Math.sin(blade ** 0.8 * Math.PI) ** 0.85;
      for (const w of ACROSS) {
        const out = w * half;
        pos.push(cos * r - sin * out, y + Math.abs(w) * half * 0.26, sin * r + cos * out);
        const colour = u < 0.38 ? stalk : Math.abs(w) < 0.1 ? vein : greens[leaf % 3];
        col.push(colour.r, colour.g, colour.b);
      }
      if (i === ALONG) continue;
      const row = start + i * ACROSS.length;
      for (let k = 0; k < ACROSS.length - 1; k++) {
        const here = row + k;
        const next = here + ACROSS.length;
        idx.push(here, next, here + 1, here + 1, next, next + 1);
      }
    }
  }
  const strips = new T.BufferGeometry();
  strips.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  strips.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  strips.setIndex(idx);
  strips.computeVertexNormals();
  const leaves = new T.Mesh(
    strips,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: T.DoubleSide }),
  );
  leaves.castShadow = leaves.receiveShadow = true;
  plant.add(leaves);
  plant.position.set(51, 0, -8);
  return plant;
}
