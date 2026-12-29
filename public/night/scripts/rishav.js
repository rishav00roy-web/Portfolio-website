/* Rishav, in blocks, on the skeleton from person.js. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';
import { addEyes, cloth, createPerson, hair, mouths, skin, U } from './person.js';

const T = window.THREE;
const C = {
  skin: '#b27b54',
  skinLit: '#c38d65',
  skinDeep: '#96633f',
  jacket: '#25262f',
  jacketLit: '#2f313c',
  hem: '#17171d',
  coral: '#ff5a45',
};

/** Clipped at the sides, the top combed up and over to his left, a loose fringe on his right. */
function haircut() {
  const tone = (x, y, z) =>
    ['#1c181f', '#221d26', '#2a2430', '#1c181f', '#332c39'][Math.floor(rnd(x, y >> 1, z >> 1) * 5)];
  const top = [0, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 14, 14, 13, 0]; // height over each x
  return sculpt(
    (set) => {
      for (let x = -6; x <= 6; x++)
        for (let z = -6; z <= 6; z++) {
          const ax = Math.abs(x);
          if (ax === 6 && Math.abs(z) === 6) continue;
          const h = Math.max(11, top[x + 7] - (z < -4 ? 2 : z < -1 ? 1 : 0) - (rnd(x >> 1, 5, z) > 0.7 ? 1 : 0));
          for (let y = Math.abs(z) === 6 ? 9 : 11; y <= h; y++) set(x, y, z, tone(x, y, z));
        }
      for (let y = 2; y <= 10; y++) {
        for (let x = -6; x <= 6; x++) if (y > 2 || x % 3) set(x, y, -6, tone(x, y, 9)); // back
        for (let z = -5; z <= 4; z++)
          for (const s of [-1, 1])
            if (y >= (z > 2 ? 8 : z > -2 ? 7 : z > -4 ? 4 : 3)) set(s * 7, y, z, y < 6 ? '#2c2528' : tone(s, y, z));
      }
      const fringe = [8, 8, 9, 8, 9, 9, 10, 10, 10, 11, 10, 11, 11];
      fringe.forEach((to, i) => {
        for (let y = 11; y >= to; y--) set(i - 6, y, 6, tone(i, y, 4));
      });
      for (let x = -4; x <= 5; x++) for (let y = 12; y <= top[x + 7] - 1; y++) set(x, y, 6, tone(x, y, 4)); // the quiff leans forward
      for (let x = 0; x <= 4; x++) set(x, 13, 7, tone(x, 13, 5));
    },
    hair,
    U,
  );
}

/** Browline glasses: a heavy bar on top, thin wire below. */
function glasses() {
  const g = new T.Group(),
    dark = flat('#0c0b10', { roughness: 0.5 }),
    wire = flat('#a9aebb', { roughness: 0.4 }),
    f = 6.55 * U;
  for (const s of [-1, 1]) {
    g.add(slab(U * 4.4, U * 0.85, 0.9, dark, s * 3 * U, 7.15 * U, f));
    g.add(
      slab(0.42, U * 2.9, 0.42, wire, s * 0.95 * U, 5.4 * U, f),
      slab(0.42, U * 2.9, 0.42, wire, s * 5.05 * U, 5.4 * U, f),
      slab(U * 4.1 + 0.42, 0.42, 0.42, wire, s * 3 * U, 3.95 * U, f),
    );
    g.add(
      slab(0.7, U * 0.6, U * 6.6, dark, s * 7.05 * U, 7.1 * U, 3.2 * U),
      slab(U * 2, U * 0.6, 0.8, dark, s * 6.2 * U, 7.15 * U, f - 0.1),
    );
  }
  g.add(slab(U * 1.7, 0.5, 0.5, wire, 0, 6.6 * U, f));
  g.children.forEach((m) => {
    m.castShadow = false;
  });
  return g;
}

function head() {
  const g = new T.Group(); // y = 0 is the chin
  g.add(
    sculpt(
      (set) => {
        box(set, -6, 6, 0, 10, -5, 5, (x, y, z) => {
          const ax = Math.abs(x),
            az = Math.abs(z);
          if (ax === 6 && az === 5) return null;
          if (y === 0 && (ax === 6 || az === 5)) return null;
          return y === 0 ? C.skinDeep : z === 5 && y === 3 && ax === 4 ? '#c5775b' : C.skinLit; // a little colour in the cheeks
        });
        set(0, 4, 6, '#cf9a70'); // nose
        for (const x of [-2, -1, 1, 2]) set(x, 3, 5, '#9a6a49'); // light moustache
        set(0, 1, 5, '#a5744f');
        for (const s of [-1, 1]) {
          set(s * 7, 4, 0, C.skin);
          set(s * 7, 5, 0, C.skinLit);
        }
      },
      skin,
      U,
    ),
  );

  g.add(haircut(), glasses());

  const eyes = addEyes(g);
  const { mouth, smile } = mouths();
  g.add(mouth, smile);
  return { g, eyes, mouth, smile };
}

function torso() {
  return sculpt(
    (set) => {
      box(set, -3, 3, 0, 6, -2, 2, (x, y, z) => {
        if (z === 2 && Math.abs(x) < 2) return y === 6 && !x ? C.skin : rnd(x, y, 1) > 0.5 ? '#8d95a6' : '#7f8798';
        return y === 0 ? C.hem : rnd(x, y, z) > 0.75 ? C.jacketLit : C.jacket;
      });
      // the open front and the collar
      for (const s of [-1, 1]) {
        for (let y = 0; y <= 5; y++) {
          set(s * 2, y, 3, y ? '#2b2c36' : C.hem);
          set(s * 3, y, 3, y ? C.jacket : C.hem);
        }
        set(s * 2, 6, 3, '#3a3c49');
        set(s * 3, 6, 3, '#3a3c49');
      }
      set(3, 4, 4, C.coral); // a small badge
    },
    cloth,
    U,
  );
}

const arm = (s) =>
  sculpt(
    (set) => {
      box(set, -1, 1, -5, 1, -1, 1, (x, y, z) => {
        if (y === 1 && x === s) return null; // a rounded shoulder
        if (y === -5) return C.hem;
        if (x === s && (y === -1 || y === -3)) return '#dfe3ec'; // the white bars
        return rnd(x + s, y, z) > 0.75 ? C.jacketLit : C.jacket;
      });
      box(set, -1, 1, -7, -6, -1, 1, C.skinLit);
    },
    cloth,
    U * 0.92,
  );

const leg = () =>
  sculpt(
    (set) => {
      box(set, -1, 1, -3, 0, -1, 1, (x, y, z) => (rnd(x, y, z) > 0.7 ? '#3a4263' : '#30375a'));
      box(set, -1, 1, -4, -4, -1, 2, '#e8ebf2');
      box(set, -1, 1, -5, -5, -1, 2, C.coral);
      set(0, -4, 2, '#c9cedb');
    },
    cloth,
    U,
  );

/** The headset he puts on for calls: a band over the hair, two cups and a microphone. */
function createHeadset() {
  const g = new T.Group();
  const pale = flat('#f1f2f8');
  const dark = flat('#23274a');
  const coral = flat('#ff6a55');
  const wide = 8.5 * U;
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    const bar = slab(2.6, 5, 3, pale, Math.cos(a) * wide, 7 * U + Math.sin(a) * 9.6 * U, 0);
    bar.rotation.z = a;
    g.add(bar);
  }
  for (const s of [-1, 1]) g.add(slab(3, 8, 7.4, dark, s * wide, 5 * U, 0), slab(1, 4.6, 4.2, coral, s * (wide + 1.8), 5 * U, 0));
  g.add(slab(1.1, 1.1, 10, pale, -wide, 2.6 * U, 5), slab(6, 1.1, 1.1, pale, -wide + 3, 2.6 * U, 6.9 * U), slab(2.6, 2, 2, dark, -wide + 6.4, 2.6 * U, 6.9 * U)); // prettier-ignore
  g.visible = false;
  return g;
}

export function createRishav() {
  const me = createPerson({ head: head(), torso: torso(), arm, leg });
  const headset = createHeadset();
  me.joints.head.children[0].add(headset);
  /** 0 off, 1 on: it comes down over his hair. */
  me.wear = (k) => {
    headset.visible = k > 0.02;
    headset.position.y = (1 - k) * 26;
    headset.scale.setScalar(Math.min(1, k * 1.6 + 0.001));
  };
  return me;
}
