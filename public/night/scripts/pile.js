/* The pile of blocks on his desk. It rebuilds itself into an object for each project: a weighing scale, a
   globe in a headset, a printing press, a boombox, a temple, a board of cards, then a stack of disks.

   Each object is a list of boxes, drawn facing +z. `part` ties a box to something that moves. Rust works
   out where every box is between two objects (night-native/rust-blocks); the same sums in JavaScript take
   over if it cannot load. */
import { blocks } from './native.js';
import { rnd } from './noise.js';
import { clamp, still } from './util.js';

const T = window.THREE;
const MOST = 640;
const SETS = 9;
const PARTS = 14;
const FIELDS = 12;

/* ---------- drawing with boxes ---------- */

function sketch() {
  const list = [];
  let part = 0;
  let glow = 0;
  const put = (x, y, z, w, h, d, colour) => list.push({ x, y, z, w, h, d, colour, part, glow });
  return {
    list,
    put,
    /** A box standing on `y`. */
    on: (x, y, z, w, h, d, colour) => put(x, y + h / 2, z, w, h, d, colour),
    as(p, draw) {
      part = p;
      draw();
      part = 0;
    },
    lit(amount, draw) {
      glow = amount;
      draw();
      glow = 0;
    },
  };
}

/** Before the first project: loose blocks in a heap. */
function heap() {
  const s = sketch();
  const tones = ['#ff5a45', '#ffd9b0', '#4a52b8', '#2a3160', '#ffbe5c', '#e9e4f5'];
  for (let i = 0; i < 90; i++) {
    const r = Math.sqrt(rnd(i, 1, 1)) * 9;
    const a = i * 2.4;
    const size = 1.3 + rnd(i, 2, 1) * 1.1;
    s.on(Math.cos(a) * r, Math.max(0, (6 - r) * rnd(i, 3, 1)), Math.sin(a) * r * 0.7, size, size, size, tones[i % 6]);
  }
  return s.list;
}

const SEGMENTS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 4: 'fgbc' };
/** Seven-segment figures, in light. */
function figures(s, text, x, y, z, colour) {
  const w = 1.25;
  for (const c of text) {
    if (c === '.') {
      s.put(x - 0.45, y - w - 0.1, z, 0.36, 0.36, 0.2, colour);
      continue;
    }
    for (const bar of SEGMENTS[c]) {
      const flat = 'agd'.indexOf(bar);
      if (flat >= 0) s.put(x + w / 2, y + (1 - flat) * w, z, w * 0.8, 0.3, 0.2, colour);
      else s.put(x + ('bc'.includes(bar) ? w : 0), y + ('bf'.includes(bar) ? w : -w) / 2, z, 0.3, w * 0.8, 0.2, colour);
    }
    x += w + 0.85;
  }
}

/** Abondhu: scrap lands on the dealer's scale and the reading settles. */
function scale() {
  const s = sketch();
  s.on(0, 0.5, 0, 17, 1.7, 11, '#2c3152');
  for (const x of [-7, 7]) for (const z of [-4, 4]) s.on(x, 0, z, 1.8, 0.6, 1.8, '#11142a');
  s.on(0, 0.9, 5.6, 6, 0.7, 0.3, '#ffbe5c');
  s.on(0, 2, -5.6, 1.6, 14.6, 1.4, '#7d86b4');
  s.on(0, 14.6, -4.9, 12.6, 6.4, 1.8, '#1b1f38');
  s.on(0, 15.1, -3.95, 11.6, 5.4, 0.3, '#090a14');
  s.lit(1, () => figures(s, '14.20', -4.4, 17.8, -3.7, '#ff4a36'));
  s.as(1, () => {
    s.on(0, 2.6, 0, 18.5, 0.9, 12.4, '#d5d9ea');
    s.on(0, 3.5, 6, 18.5, 0.5, 0.5, '#ffffff');
    // flattened cartons
    ['#b98550', '#a57341', '#c5925c', '#ad7a47', '#ba8751'].forEach((c, i) =>
      s.on(-3.6 + (i % 2) * 0.5, 3.5 + i * 0.85, -0.6 + (i % 3) * 0.3, 9 - (i % 2), 0.8, 8, c),
    );
    s.on(-3.6, 7.76, 1, 1.1, 0.16, 8, '#e5c79a');
  });
  s.as(2, () => {
    // newspapers tied with string
    for (let i = 0; i < 6; i++) s.on(-3.6, 7.8 + i * 0.7, -0.4, 6.6 - (i % 2) * 0.3, 0.62, 5.4, i % 2 ? '#e9e2d0' : '#cdc4ad');
    s.on(-3.6, 7.8, 2.45, 0.5, 4.3, 0.2, '#d9483b');
    s.on(-3.6, 12, -0.4, 0.5, 0.2, 5.6, '#d9483b');
    s.on(-3.6, 12, -0.4, 6.8, 0.2, 0.5, '#d9483b');
  });
  s.as(3, () => {
    // a crate of cans
    s.on(5, 3.5, 0, 7, 0.6, 8, '#3f7d63');
    for (const x of [1.7, 8.3]) s.on(x, 4, 0, 0.5, 2.6, 8, '#4c9676');
    for (const z of [-3.8, 3.8]) s.on(5, 4, z, 7, 2.6, 0.5, '#4c9676');
    const cans = ['#e5533f', '#4f8fd9', '#e8b93f'];
    for (let i = 0; i < 9; i++) {
      const x = 3.1 + (i % 3) * 1.95;
      const z = -2.1 + Math.floor(i / 3) * 2.1;
      const y = 4.1 + rnd(i, 4, 2) * 0.7;
      s.on(x, y, z, 1.55, 2.9, 1.55, cans[(i * 2) % 3]);
      s.on(x, y + 2.9, z, 1.2, 0.25, 1.2, '#dfe3ee');
    }
  });
  return s.list;
}

const WORLD = [
  '....................................',
  '....LLLLL..LLLL......L....LLLL......',
  '.LLLLLLLLL.LLL....LLLLLLLLLLLLLLLLL.',
  '.LLLLLLLL..L....L.LLLLLLLLLLLLLLLL..',
  '...LLLLLLL......LLLLLLLLLLLLLLLLL...',
  '...LLLLLL.......LL.LLLLLLLLLLLL.L...',
  '....LLLL.......LLLLL.LLLLLLLLL..L...',
  '.....LLL.......LLLLLLLL.LLLLL.......',
  '......LL.L....LLLLLLLL..LL.LL.......',
  '........LLL....LLLLLLL..L..L.L......',
  '.........LLLL...LLLLL.......LL.L....',
  '.........LLLLL...LLLL........L..L...',
  '..........LLLL...LLLL.........LLL...',
  '..........LLL....LLL.L.......LLLLL..',
  '..........LL......LL.........LLLLL..',
  '..........LL....................L.L.',
  '..........L.........................',
  '...LLLLLLLLLLLLLLLLLLLLLLLLLLLLL....',
];
/** Arcaven: they answer customers wherever it is daytime, so the world wears the headset. */
function globe() {
  const s = sketch();
  const u = 1.24;
  const R = 5.6;
  s.as(1, () => {
    for (let x = -6; x <= 6; x++)
      for (let y = -6; y <= 6; y++)
        for (let z = -6; z <= 6; z++) {
          const far = Math.hypot(x, y, z);
          if (far > R + 0.35 || Math.max(Math.hypot(Math.abs(x) + 1, y, z), Math.hypot(x, Math.abs(y) + 1, z), Math.hypot(x, y, Math.abs(z) + 1)) <= R + 0.35) continue; // prettier-ignore
          const lat = Math.acos(clamp(y / far, -1, 1)) / Math.PI;
          const lon = Math.atan2(x, z) / (2 * Math.PI) + 0.5;
          const land = WORLD[Math.min(17, Math.floor(lat * 18))][Math.floor(lon * 36) % 36] === 'L';
          const tone = rnd(x, y, z);
          if (land && tone > 0.86) s.lit(0.85, () => s.put(x * u, y * u, z * u, u * 1.1, u * 1.1, u * 1.1, '#ffd98a'));
          else s.put(x * u, y * u, z * u, land ? u * 1.1 : u, land ? u * 1.1 : u, land ? u * 1.1 : u, land ? (tone > 0.4 ? '#63c792' : '#4fae7f') : tone > 0.5 ? '#2c62c9' : '#3a76de'); // prettier-ignore
        }
  });
  // the stand
  s.on(0, 0, 0, 10, 1, 7, '#2a3160');
  s.on(0, 1, 0, 7, 0.7, 5, '#c9a45c');
  s.on(0, 1.6, 0, 1.4, 2.4, 1.4, '#c9a45c');
  // the headset, over the top and a little forward
  const band = 9.1;
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI;
    s.put(Math.cos(a) * band, 11.4 + Math.sin(a) * band, 0.6, 1.9, 1.9, 2.4, i % 7 === 0 ? '#ff6a55' : '#f1f2f8');
  }
  for (const side of [-1, 1]) {
    s.put(side * 9, 10.4, 0.6, 2.6, 5.6, 5.4, '#23274a');
    s.put(side * 7.7, 10.4, 0.6, 1.2, 4.6, 4.4, '#ff6a55');
    s.put(side * 10.5, 10.4, 0.6, 0.5, 3, 2.8, '#86c5ff');
  }
  s.put(-9.1, 7, 3.2, 0.8, 2.6, 0.8, '#f1f2f8');
  s.put(-8.2, 5.4, 5.2, 0.8, 0.8, 3.8, '#f1f2f8');
  s.put(-6.4, 5.2, 7.4, 3, 0.8, 0.8, '#f1f2f8');
  s.put(-4.4, 5.2, 7.6, 1.8, 1.5, 1.5, '#23274a');
  s.as(2, () => s.lit(1, () => s.put(0, 0, 0, 0.9, 0.9, 0.9, '#7dffb0')));
  return s.list;
}

/** One newspaper, lying flat: masthead, headline, a photograph and columns. */
function paper(s, x, y, z, seed = 0) {
  s.put(x, y, z, 7.6, 0.3, 9.6, seed % 2 ? '#e8e3d6' : '#f4efe3');
  s.put(x, y + 0.2, z - 3.9, 6.4, 0.12, 1.1, '#d9302a');
  s.put(x, y + 0.2, z - 2.5, 6.4, 0.12, 0.6, '#1a1922');
  s.put(x - 1.7, y + 0.2, z - 0.1, 3, 0.12, 3, '#6b7080');
  for (let i = 0; i < 4; i++) s.put(x + 1.8, y + 0.2, z - 1.3 + i * 0.85, 2.7, 0.12, 0.32, '#8b8d97');
  for (let i = 0; i < 3; i++) s.put(x, y + 0.2, z + 2.2 + i * 0.85, 6.2, 0.12, 0.32, '#8b8d97');
}
const ROLLERS = [
  [4.8, -2.6, 2.5],
  [9.9, -2.6, 2.5],
  [14.6, -0.4, 1.9],
];
/** Satyamev Jayate 24: the deadline. The press runs and papers come off it. */
function press() {
  const s = sketch();
  for (const x of [-7.6, 7.6]) {
    s.on(x, 0, -2.4, 1.6, 1.4, 12, '#171a33');
    s.on(x, 1.4, -5.8, 1.6, 15, 1.8, '#343b6b');
    s.on(x, 1.4, 1.4, 1.6, 15, 1.8, '#343b6b');
    s.on(x, 8.4, -2.2, 1.4, 1.5, 6, '#4a5290');
    s.on(x, 16.2, -2.2, 2, 1.5, 9.4, '#d9302a');
    s.on(x * 1.12, 6.4, -2.2, 0.6, 3.2, 3.2, '#ffbe5c');
  }
  s.on(0, 16.4, -5.4, 14, 1, 1.4, '#343b6b');
  ROLLERS.forEach(([y, z, r], n) =>
    s.as(n + 1, () => {
      const bars = n === 2 ? 6 : 8;
      for (let i = 0; i < bars; i++) {
        const a = (i / bars) * Math.PI * 2;
        const wide = (r * 2 * Math.PI) / bars;
        s.put(0, Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, 13.4, wide, wide, n === 1 ? (i % 2 ? '#b8231f' : '#e23a31') : i % 2 ? '#8d95b8' : '#c2c8de'); // prettier-ignore
      }
      s.put(0, 0, 0, 15.4, 1.1, 1.1, '#11142a');
    }),
  );
  // the sheet running through it
  s.put(0, 7.35, -5.2, 11.6, 0.24, 5.4, '#f4efe3');
  s.put(0, 7.35, 1.6, 11.6, 0.24, 6.4, '#f4efe3');
  s.as(4, () => {
    for (let i = 0; i < 4; i++) s.put((i % 2) * 5 - 2.5, 7.55, -0.8 + i * 1.6, 4.4, 0.12, 0.7, i % 3 ? '#8b8d97' : '#d9302a');
  });
  // the pile coming out
  for (let i = 0; i < 6; i++) s.on((i % 3) * 0.25 - 0.2, i * 0.72, 8.6 + (i % 2) * 0.2, 7.6, 0.64, 9.6, i % 2 ? '#e8e3d6' : '#d8d2c2');
  paper(s, 0, 4.7, 8.7);
  for (const p of [5, 6, 7]) s.as(p, () => paper(s, 0, 0, 0, p));
  s.as(8, () => s.lit(1, () => s.put(5.4, 19, -5.4, 1.9, 1.9, 1.9, '#ff3b2c')));
  s.on(5.4, 17.4, -5.4, 2.4, 0.7, 2.4, '#171a33');
  return s.list;
}

const BARS = 6;
/** Pheonix: AJ Shield's tape, playing. Sparks come off it. */
function boombox() {
  const s = sketch();
  const front = 3.2;
  s.on(0, 0.8, 0, 27, 13.4, 6, '#231d2b');
  s.on(0, 0, 0, 25, 0.9, 5, '#0f0c14');
  s.on(0, 13.4, 0.2, 27.6, 1.2, 6.6, '#ff6a3a');
  s.on(0, 0.7, 0.2, 27.6, 0.8, 6.6, '#ff6a3a');
  // speakers
  [-8.9, 8.9].forEach((x, i) => {
    for (const [r, c] of [[4.4, '#c9c2cf'], [3.9, '#120e17']]) { // prettier-ignore
      s.put(x, 7.2, front - 0.1 + (4.4 - r) * 0.4, r * 2, r * 1.3, 0.4, c);
      s.put(x, 7.2, front - 0.1 + (4.4 - r) * 0.4, r * 1.3, r * 2, 0.42, c);
    }
    s.as(1 + i, () => {
      s.put(0, 0, 0, 5.6, 3.6, 0.7, '#4a3f52');
      s.put(0, 0, 0, 3.6, 5.6, 0.72, '#4a3f52');
      s.put(0, 0, 0.5, 3.4, 3.4, 0.7, '#6b5c74');
      s.put(0, 0, 1, 1.9, 1.9, 0.8, '#ff6a3a');
    });
  });
  // the tape
  s.put(0, 5.6, front, 8.2, 5.8, 0.6, '#0f0c14');
  s.put(0, 5.6, front + 0.35, 7, 4.6, 0.5, '#f3e6cf');
  s.put(0, 7.1, front + 0.65, 6, 1, 0.16, '#d9302a');
  s.put(0, 5.2, front + 0.62, 5, 1.9, 0.14, '#2b2432');
  for (const p of [3, 4])
    s.as(p, () => {
      for (const a of [0, 1]) s.put(0, 0, 0, a ? 0.42 : 1.6, a ? 1.6 : 0.42, 0.3, '#ffffff');
      s.put(0.95, 0, 0, 0.4, 0.4, 0.32, '#ff6a3a');
    });
  // the level lights
  s.put(0, 11.2, front, 8.2, 3, 0.5, '#0f0c14');
  for (let i = 0; i < BARS; i++)
    s.as(5 + i, () => s.lit(1, () => s.put(0, 0.5, 0, 0.92, 1, 0.3, i > 3 ? '#ffd24a' : '#ff7a3a')));
  // keys, handle, aerial
  for (let i = 0; i < 6; i++) s.on(-3.5 + i * 1.4, 14.6, 1.4, 1.1, 0.7, 1.6, i === 1 ? '#ff6a3a' : '#c9c2cf');
  for (const x of [-11, 11]) s.on(x, 14.6, -0.8, 1.2, 4, 1.2, '#c9c2cf');
  s.on(0, 18.2, -0.8, 23.2, 1.2, 1.4, '#231d2b');
  for (let i = 0; i < 6; i++) s.put(12.4 + i * 0.8, 15 + i * 1.7, -2, 0.45, 1.9, 0.45, '#dfe3ee');
  for (const p of [11, 12, 13])
    s.as(p, () =>
      s.lit(1, () => {
        for (let i = 0; i < 9; i++) {
          const size = 0.35 + rnd(i, p, 3) * 0.5;
          s.put((rnd(i, p, 1) - 0.5) * 24, rnd(i, p, 2) * 5, (rnd(i, p, 4) - 0.5) * 7, size, size, size, i % 3 ? '#ff7a2e' : '#ffc85a');
        }
      }),
    );
  return s.list;
}

/** Radha Krishna Prem Mandir: the proposed temple, raised course by course, with lamps along the step. */
function temple() {
  const s = sketch();
  const stone = ['#f3dfbb', '#ecd3a8', '#f7e6c8'];
  const course = (x, y, z, w, h, d, i = 0) => s.on(x, y, z, w, h, d, stone[i % 3]);
  course(0, 0, 0, 25, 1.1, 17, 1);
  course(0, 1.1, -0.4, 22.6, 1, 14.6, 2);
  for (let i = 0; i < 4; i++) course(0, i * 0.52, 9 - i * 0.7, 7, 0.52, 0.9, i);
  // the hall: pillars, a warm doorway, a cornice
  course(0, 2.1, -2, 13, 6.2, 7.6, 1);
  for (let i = 0; i < 6; i++) {
    const x = -9.5 + i * 3.8;
    course(x, 2.1, 4.8, 1.3, 5.6, 1.3, i);
    course(x, 2.1, 4.8, 1.9, 0.7, 1.9, 2);
    course(x, 7.1, 4.8, 1.9, 0.7, 1.9, 2);
  }
  s.lit(0.9, () => s.on(0, 2.1, 1.9, 3, 4.4, 0.3, '#ffb84a'));
  course(0, 7.8, 1, 22.4, 1, 10.4, 0);
  course(0, 8.8, 1, 20.6, 0.6, 9, 2);
  // a tower: courses that narrow along a curve, with a rib down each face
  const tower = (x, z, base, rise, steps, y0) => {
    for (let i = 0; i < steps; i++) {
      const u = i / steps;
      const w = base * (1 - u ** 1.9 * 0.82);
      const h = rise / steps;
      course(x, y0 + i * h, z, w, h * 0.93, w * 0.92, i);
      if (base > 5) {
        s.on(x, y0 + i * h, z, w * 0.34, h * 0.9, w * 0.92 + 1, '#e3c48f');
        s.on(x, y0 + i * h, z, w + 0.9, h * 0.9, w * 0.3, '#e3c48f');
      }
    }
    s.on(x, y0 + rise, z, base * 0.32, base * 0.09, base * 0.32, '#d99a3a');
    s.lit(0.35, () => s.on(x, y0 + rise + base * 0.09, z, base * 0.16, base * 0.17, base * 0.16, '#ffcb5e'));
  };
  tower(0, -2.4, 9.6, 15.4, 13, 9.4);
  for (const x of [-7.8, 7.8]) tower(x, -1, 4.8, 7, 7, 9.4);
  for (const x of [-4.6, 4.6]) tower(x, 3, 3, 3.8, 5, 9.4);
  s.on(0.1, 26.6, -2.4, 0.3, 3.2, 0.3, '#c9a45c');
  s.as(1, () => {
    for (let i = 0; i < 4; i++) s.put(0.8 + i * 0.85, 0, 0, 0.9, 1.7 - i * 0.38, 0.16, '#ff8a2e');
  });
  // clay lamps, lit in three groups so the flames never move together
  for (let i = 0; i < 8; i++) {
    const x = (i < 4 ? -11.2 : 4) + (i % 4) * 2.4;
    s.on(x, 0, 10, 1.7, 0.7, 1.7, '#b4552f');
    s.on(x, 0.6, 10, 1.1, 0.25, 1.1, '#6d2f1c');
    s.as(2 + (i % 3), () => s.lit(1, () => s.put(x, 0.75, 10, 0.62, 1.4, 0.62, '#ffb03a')));
    s.as(2 + (i % 3), () => s.lit(1, () => s.put(x, 0.4, 10, 0.34, 0.7, 0.66, '#fff0b8')));
  }
  return s.list;
}

const COLUMN = 5.7;
/** Agentic Job Tracker: adverts move across the board; a few end up in the tray. */
function board() {
  const s = sketch();
  s.on(0, 0, -2, 25, 1, 7, '#1c3a37');
  s.on(0, 0.8, -3, 25, 19.4, 1.2, '#23504a');
  s.on(0, 20, -3, 26, 0.9, 1.8, '#4fe0a8');
  for (const x of [-12.6, 12.6]) s.on(x, 0.8, -3, 0.9, 19.6, 1.8, '#4fe0a8');
  const heads = ['#8fb6ff', '#ffd27a', '#ff9d86', '#8af0c4'];
  const card = (x, y, z, colour, seed) => {
    s.put(x, y, z, 4.7, 3.1, 0.35, '#fbf6ec');
    s.put(x - 2.1, y, z + 0.12, 0.5, 3.1, 0.35, colour);
    s.put(x + 0.2, y + 0.8, z + 0.24, 3.2, 0.42, 0.1, '#33364a');
    s.put(x - 0.2, y, z + 0.24, 2.4, 0.32, 0.1, '#a7a9b8');
    s.put(x + 1.4, y - 0.9, z + 0.24, 1, 0.6, 0.1, seed % 2 ? '#4fe0a8' : '#ffd27a');
  };
  heads.forEach((colour, c) => {
    const x = (c - 1.5) * COLUMN;
    s.on(x, 1.4, -2.3, 5.2, 16.6, 0.2, '#1b423d');
    s.on(x, 18.2, -2.2, 5, 1, 0.4, colour);
    for (let r = 0; r < [4, 3, 2, 1][c]; r++) card(x, 15.7 - r * 3.7, -1.9, colour, r + c);
  });
  for (const p of [1, 2, 3]) s.as(p, () => card(0, 0, 0, heads[p - 1], p));
  // the tray for the ones worth writing to
  s.on(4, 0, 6.4, 11, 0.6, 8, '#2a3160');
  for (const x of [-1.3, 9.3]) s.on(x, 0.4, 6.4, 0.6, 2.2, 8, '#3a4380');
  s.on(4, 0.4, 2.6, 11, 2.2, 0.6, '#3a4380');
  for (let i = 0; i < 5; i++) s.on(4 + (i % 2) * 0.3, 0.6 + i * 0.34, 6.4, 8.6, 0.28, 6.2, i % 2 ? '#fbf6ec' : '#e6dfd0');
  s.on(4.3, 2.35, 4.4, 6, 0.1, 0.6, '#33364a');
  s.on(3.2, 2.35, 6, 4, 0.1, 0.4, '#a7a9b8');
  s.on(3.6, 2.35, 7.2, 4.8, 0.1, 0.4, '#a7a9b8');
  // and the stamp
  s.on(-7.6, 0, 6, 4.4, 1.4, 3.4, '#d9302a');
  s.on(-7.6, 1.4, 6, 1.6, 2.6, 1.6, '#5a3b2a');
  s.on(-7.6, 3.8, 6, 2.6, 1.8, 2.6, '#7a5238');
  return s.list;
}

/** The rest of the drive: a stack of disks with one standing up. */
function disks() {
  const s = sketch();
  const disk = (put, colour) => {
    put(0, 0, 0, 15, 15.4, 1.3, colour);
    put(0.6, 5.1, 0.12, 8.4, 4.8, 1.36, '#c9cfe2');
    put(2.2, 5.1, 0.2, 2, 3.4, 1.36, '#14172e');
    put(0, -2.8, 0.12, 12, 8.6, 1.36, '#fff3e2');
    put(0, 0.3, 0.2, 12, 0.9, 1.36, '#ff5a45');
    for (let i = 0; i < 3; i++) put(-0.8, -2 - i * 1.7, 0.2, 9 - i * 1.5, 0.36, 1.36, '#8b8fae');
    put(6.6, -6.9, 0.1, 0.9, 0.9, 1.36, '#0c0e1c');
  };
  ['#3a4380', '#ff6a55', '#2f7d5b', '#ffbe5c'].forEach((colour, i) => {
    s.on((i % 2) * 0.9 - 0.4, i * 1.5, (i % 3) * 0.4, 15.4, 1.3, 15, colour);
    s.on((i % 2) * 0.9 - 0.4, i * 1.5 + 0.3, 7.6 + (i % 3) * 0.4, 8, 0.7, 0.2, '#fff3e2');
  });
  s.as(1, () => disk((x, y, z, w, h, d, c) => s.put(x, y, z, w, h, d, c), '#4a57c9'));
  return s.list;
}

/* ---------- what moves ----------
   `move(part, { x, y, z, rx, ry, rz, s, sy })`. `on` is how settled the object is, 0 to 1. */
const MOTIONS = [
  null,
  (t, on, move) => {
    // the load lands, the platform gives, everything settles
    const drop = 1 - on;
    const bounce = Math.sin(on * 16) * Math.exp(-on * 5) * (on > 0.02 ? 1 : 0);
    move(1, { y: -0.5 * bounce });
    move(2, { y: drop * 5 - 0.5 * bounce });
    move(3, { y: drop * 9 - 0.5 * bounce });
  },
  (t, on, move) => {
    move(1, { y: 11.2, ry: t * 0.42, rz: 0.41 });
    move(2, { x: 9, y: 13.9, z: 3.6, s: 0.75 + 0.25 * Math.sin(t * 3) });
  },
  (t, on, move) => {
    const run = t * 4.2;
    ROLLERS.forEach(([y, z, r], n) => move(n + 1, { y, z, rx: ((n % 2 ? -1 : 1) * run) / (r * 0.4) }));
    move(4, { z: (t * 9) % 1.6 });
    for (let i = 0; i < 3; i++) {
      // off the press, up, over and away towards us
      const u = (t * 0.27 + i / 3) % 1;
      const out = u * u * (3 - 2 * u);
      const size = Math.min(1, u * 6, (1 - u) * 5) * on;
      move(5 + i, {
        x: Math.sin(u * 5 + i * 2.1) * 3 * u + (i - 1) * 6 * out,
        y: 8 + Math.sin(u * Math.PI) * (9 + i * 2) - out * 5,
        z: 3 + out * 13,
        rx: Math.sin(u * 6.3 + i) * 0.55 * u,
        ry: (i - 1) * out * 0.9,
        rz: Math.cos(u * 5.2 + i) * 0.5 * u,
        s: Math.max(0.001, size),
      });
    }
    move(8, { s: 1, x: 0 });
  },
  (t, on, move) => {
    const beat = Math.exp(-((t * 1.55) % 1) * 5) * on;
    for (const i of [0, 1]) move(1 + i, { x: i ? 8.9 : -8.9, y: 7.2, z: 3.5 + beat * 0.5, s: 1 + beat * 0.07 });
    move(3, { x: -1.55, y: 5.2, z: 4, rz: -t * 2.1 });
    move(4, { x: 1.55, y: 5.2, z: 4, rz: -t * 2.7 });
    for (let i = 0; i < BARS; i++) {
      const level = 0.35 + (0.5 + 0.5 * Math.sin(t * (3.1 + i * 0.83) + i * 1.7)) * 1.3 + beat * 0.8;
      move(5 + i, { x: -3 + i * 1.2, y: 10, z: 3.5, sy: Math.min(2.4, level) });
    }
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.2 + i / 3) % 1;
      move(11 + i, { x: Math.sin(t * 0.8 + i * 2) * 1.4, y: 13 + u * 11, s: Math.max(0.001, Math.sin(u * Math.PI)) });
    }
  },
  (t, on, move) => {
    move(1, { x: 0.2, y: 28.9, z: -2.4, ry: Math.sin(t * 1.3) * 0.3 });
    for (let i = 0; i < 3; i++) {
      const lick = Math.sin(t * (5.1 + i) + i * 2) * 0.14 + Math.sin(t * (8.3 + i * 1.7)) * 0.09;
      move(2 + i, { y: 0.9, sy: Math.max(0.01, on * (1 + lick)) });
    }
  },
  (t, on, move) => {
    for (let i = 0; i < 3; i++) {
      // one at a time, a card lifts off, crosses to the next column and presses in
      const u = clamp((((t / 7.5 + i / 3) % 1) - 0.12) / 0.2);
      const e = u * u * (3 - 2 * u);
      const row = [4, 3, 2][i];
      move(1 + i, {
        x: (i - 1.5 + e) * COLUMN,
        y: 15.7 - (row + (([3, 2, 1][i] || 0) - row) * e) * 3.7,
        z: -1.9 + Math.sin(e * Math.PI) * 3.4,
        rz: Math.sin(e * Math.PI) * -0.13,
        s: row > 3 && e < 0.02 ? 0.001 : 1,
      });
    }
  },
  (t, on, move) => move(1, { y: 13.8, z: 0, ry: Math.sin(t * 0.7) * 0.5, rz: 0.06 }),
];

/** How the blocks travel into each object: [round, up, out], and what sets off first. */
const FLIGHTS = [
  [0, 0, 0],
  [0.9, 9, 0.3], // tipped onto the scale
  [2.6, 5, 0.12], // wound round into a ball
  [0.35, 7, 0.5], // fed through from one side
  [1.1, 14, 0.35], // thrown up like sparks
  [0.25, 6, 0.1], // raised, course by course
  [0.5, 5, 0.55], // dealt out
  [1.6, 8, 0.2],
];
const ORDER = [
  (b) => b.y,
  (b) => b.y,
  (b) => b.x + 12,
  (b) => b.x + b.z * 0.5 + 20,
  (b) => 30 - b.y,
  (b) => b.y,
  (b) => b.x - b.y * 0.3 + 30,
  (b) => b.y,
];

const PLANS = [heap, scale, globe, press, boombox, temple, board, disks];

/* ---------- putting it together ---------- */

const fraction = (v) => v - Math.floor(v);
const seed = (i, k) => fraction(i * 0.618034 + k * 0.371);

/** The same sums as `pile_build` in Rust. */
function buildInJs(count, plan, joints, places, paint) {
  const turn = new Float32Array(9);
  const tumble = new Float32Array(9);
  const at = new Float32Array(3);
  return (a, b, k, swirl, lift, reach) => {
    for (let i = 0; i < count; i++) {
      const p = (a * MOST + i) * FIELDS;
      const q = (b * MOST + i) * FIELDS;
      const ja = (a * PARTS + plan[p + 10]) * 12;
      const jb = (b * PARTS + plan[q + 10]) * 12;
      const r1 = seed(i, 1);
      const r2 = seed(i, 2);
      const r3 = seed(i, 3);
      const u = clamp((k - plan[q + 11] * 0.34 - r1 * 0.12) / 0.54);
      const e = u * u * (3 - 2 * u);
      const air = 4 * e * (1 - e);
      const shut = 1 - (1 - air) * (1 - air);
      for (let c = 0; c < 3; c++) {
        const from = joints[ja + c] * plan[p] + joints[ja + 3 + c] * plan[p + 1] + joints[ja + 6 + c] * plan[p + 2] + joints[ja + 9 + c]; // prettier-ignore
        const to = joints[jb + c] * plan[q] + joints[jb + 3 + c] * plan[q + 1] + joints[jb + 6 + c] * plan[q + 2] + joints[jb + 9 + c]; // prettier-ignore
        at[c] = from + (to - from) * e;
        for (let r = 0; r < 3; r++) {
          // a block in the air turns freely, so it lets go of the part it belonged to
          const held = joints[ja + r * 3 + c] + (joints[jb + r * 3 + c] - joints[ja + r * 3 + c]) * e;
          turn[r * 3 + c] = held + (+(r === c) - held) * shut;
        }
      }
      const spread = 1 + air * reach * (0.35 + r2);
      const x = at[0] * spread;
      const z = at[2] * spread;
      const round = air * swirl * (0.5 + r3);
      const s = Math.sin(round);
      const c = Math.cos(round);
      const spin = air * (1.6 + r2 * 4);
      const s1 = Math.sin(spin);
      const c1 = Math.cos(spin);
      const s2 = Math.sin(spin * 0.7);
      const c2 = Math.cos(spin * 0.7);
      tumble.set([c1, 0, -s1, s1 * s2, c2, c1 * s2, s1 * c2, -s2, c1 * c2]);
      const m = i * 16;
      // every block closes up into a small cube to travel, and opens out where it lands
      const here = +(plan[p + 3] > 0) + (+(plan[q + 3] > 0) - +(plan[p + 3] > 0)) * e;
      const cube = here * (0.95 + r3 * 0.95);
      for (let r = 0; r < 3; r++) {
        const open = plan[p + 3 + r] + (plan[q + 3 + r] - plan[p + 3 + r]) * e;
        const size = open + (cube - open) * shut;
        for (let n = 0; n < 3; n++)
          places[m + r * 4 + n] = size * (turn[n] * tumble[r * 3] + turn[3 + n] * tumble[r * 3 + 1] + turn[6 + n] * tumble[r * 3 + 2]); // prettier-ignore
        places[m + r * 4 + 3] = 0;
      }
      places[m + 12] = x * c + z * s;
      places[m + 13] = at[1] + air * lift * (0.35 + r1 * 0.9);
      places[m + 14] = z * c - x * s;
      places[m + 15] = 1;
      for (let n = 0; n < 4; n++) paint[i * 4 + n] = plan[p + 6 + n] + (plan[q + 6 + n] - plan[p + 6 + n]) * e;
    }
  };
}

/** All the objects as numbers: { count, plan }. */
export function drawPlans() {
  const lists = PLANS.map((draw) => draw());
  const count = Math.max(...lists.map((l) => l.length));
  if (count > MOST) throw Error('Too many blocks in the pile: ' + count);
  const plan = new Float32Array(SETS * MOST * FIELDS);
  const colour = new T.Color();
  lists.forEach((list, n) => {
    const order = list.map(ORDER[n]);
    const low = Math.min(...order);
    const range = Math.max(...order) - low || 1;
    for (let i = 0; i < count; i++) {
      // Shuffle the same way every time, so a block's next place is never simply its neighbour's.
      const from = (i * 197) % count;
      const block = list[from % list.length];
      const spare = from >= list.length; // hides inside another block, ready for a bigger object
      colour.set(block.colour);
      if (!block.glow) colour.multiplyScalar(0.94 + rnd(from, n, 9) * 0.12);
      const size = spare ? 0 : 1;
      plan.set(
        [block.x, block.y, block.z, block.w * size, block.h * size, block.d * size, colour.r, colour.g, colour.b, block.glow, block.part, (order[from % list.length] - low) / range], // prettier-ignore
        (n * MOST + i) * FIELDS,
      );
    }
  });
  return { count, plan };
}
export { buildInJs };

export function createPile(weak) {
  const { count, plan } = drawPlans();
  const material = weak
    ? new T.MeshLambertMaterial({ color: '#ffffff' })
    : new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 });
  // A block's fourth colour is how much of its own light it gives.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 paint;\nvarying vec4 vPaint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint = paint;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vPaint;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vPaint.rgb * (1.0 - vPaint.a * 0.7);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vPaint.rgb * vPaint.a * 1.25;');
  };
  const geometry = new T.BoxGeometry(1, 1, 1);
  const paint = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  paint.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('paint', paint);
  const mesh = new T.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  let joints = new Float32Array(SETS * PARTS * 12);
  const places = mesh.instanceMatrix.array;
  let build = buildInJs(count, plan, joints, places, paint.array);
  blocks()
    .then((rust) => {
      const { buffer } = rust.memory;
      new Float32Array(buffer, rust.pile_plan(), plan.length).set(plan);
      const before = joints;
      joints = new Float32Array(buffer, rust.pile_joints(), before.length);
      joints.set(before);
      const placed = new Float32Array(buffer, rust.pile_places(), count * 16);
      const painted = new Float32Array(buffer, rust.pile_paint(), count * 4);
      build = (a, b, k, swirl, lift, reach) => {
        rust.pile_build(count, a, b, k, swirl, lift, reach);
        places.set(placed);
        paint.array.set(painted);
      };
      document.documentElement.dataset.pile = 'rust';
    })
    .catch(() => (document.documentElement.dataset.pile = 'js'));

  const turned = new T.Matrix4();
  const euler = new T.Euler(0, 0, 0, 'YXZ');
  /** Set every part of one object for this moment. */
  function pose(n, t, on) {
    const start = n * PARTS * 12;
    for (let p = 0; p < PARTS; p++) joints.set([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], start + p * 12);
    MOTIONS[n]?.(t, on, (part, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sy = s }) => {
      const m = turned.makeRotationFromEuler(euler.set(rx, ry, rz, 'YXZ')).elements;
      const size = [s, sy, s];
      const at = start + part * 12;
      for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) joints[at + c * 3 + r] = m[c * 4 + r] * size[c];
      joints[at + 9] = x;
      joints[at + 10] = y;
      joints[at + 11] = z;
    });
  }

  let drawn = '';
  return {
    mesh,
    count,
    /** `place` counts objects: 0 the loose heap, 1 the first project, and so on; halves are mid-flight. */
    update(place, t) {
      const at = clamp(still ? Math.round(place) : place, 0, PLANS.length - 1);
      const a = Math.min(PLANS.length - 2, Math.floor(at));
      const k = at - a;
      const key = `${at.toFixed(4)} ${still}`;
      if (still && key === drawn) return;
      drawn = key;
      pose(a, t, clamp(1 - k * 2.2));
      pose(a + 1, t, clamp(k * 2.2 - 1.2));
      build(a, a + 1, k, ...FLIGHTS[a + 1]);
      mesh.instanceMatrix.needsUpdate = true;
      paint.needsUpdate = true;
    },
  };
}
