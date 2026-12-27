/* Alim, in blocks: loose curls with a small bun, a goatee, an oversized grey tee and a bead bracelet. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';
import { addEyes, cloth, createPerson, hair, mouths, skin, U } from './person.js';

const T = window.THREE;
const C = {
  skin: '#a06b47',
  skinLit: '#b27c54',
  skinDeep: '#835637',
  stubble: '#8f6143',
  beard: '#3a2a27',
  tee: '#b9bfc6',
  teeLit: '#c9ced4',
  teeDeep: '#9ea5ae',
  navy: '#2a3350',
  shoe: '#17181f',
};
const pick = (list, x, y, z) => list[Math.floor(rnd(x, y, z) * list.length)];

/** Curls: a cap of hair with lumps all over it, so the outline is never straight. */
function curls() {
  const tone = (x, y, z) => pick(['#17131a', '#1f1a21', '#272029', '#17131a', '#312933'], x, y, z);
  const lump = (x, y, z) => rnd(x >> 1, y >> 1, z >> 1) > 0.48;
  return sculpt(
    (set) => {
      for (let x = -6; x <= 6; x++)
        for (let z = -6; z <= 6; z++) {
          const edge = Math.max(Math.abs(x), Math.abs(z));
          if (Math.abs(x) === 6 && Math.abs(z) === 6) continue;
          const height = (edge > 5 ? 11 : edge > 3 ? 12 : 13) + (lump(x, 3, z) ? 1 : 0);
          for (let y = 11; y <= height; y++) set(x, y, z, tone(x, y, z));
        }
      for (let x = -6; x <= 6; x++) {
        const end = -1 + Math.floor(rnd(x >> 1, 7, 2) * 3);
        for (let y = end; y <= 11; y++) {
          set(x, y, -6, tone(x, y, 1));
          if (y > 1 && y < 11 && lump(x, y, 8)) set(x, y, -7, tone(x, y, 2));
        }
      }
      for (const s of [-1, 1])
        for (let z = -6; z <= 4; z++) {
          const end = z > 2 ? 7 : z > 0 ? 5 : z > -3 ? 3 : 1;
          for (let y = end - (rnd(s, z >> 1, 5) > 0.6 ? 1 : 0); y <= 11; y++) {
            set(s * 7, y, z, tone(s, y, z));
            if (y > end && y < 11 && lump(s * 9, y, z)) set(s * 8, y, z, tone(s * 3, y, z));
          }
        }
      // the fringe falls unevenly, with one curl loose on his forehead
      const fringe = [7, 9, 10, 10, 9, 10, 11, 9, 8, 10, 10, 9, 7];
      fringe.forEach((from, i) => {
        for (let y = from; y <= 11; y++) set(i - 6, y, 6, tone(i, y, 4));
        if (lump(i, 4, 1)) for (let y = 11; y <= 12; y++) set(i - 6, y, 7, tone(i, y, 6));
      });
      // the bun
      box(set, -2, 2, 4, 8, -9, -8, (x, y, z) => (Math.abs(x) === 2 && (y === 4 || y === 8) ? null : tone(x, y, z)));
    },
    hair,
    U,
  );
}

function head() {
  const g = new T.Group(); // y = 0 is the chin
  g.add(
    sculpt(
      (set) => {
        box(set, -6, 6, 0, 10, -5, 5, (x, y, z) => {
          const ax = Math.abs(x);
          const az = Math.abs(z);
          if (ax === 6 && az === 5) return null;
          if (y === 0 && (ax === 6 || az === 5) && !(z === 5 && ax < 2)) return null;
          if (z === 5 && y === 0) return C.beard;
          if (z >= 4 && y === 1 && ax > 2) return C.stubble;
          return y === 0 ? C.skinDeep : C.skinLit;
        });
        set(0, 4, 6, '#c08a62'); // nose
        for (const x of [-2, -1, 1, 2]) set(x, 3, 5, '#5d4236'); // moustache
        for (const s of [-1, 1]) {
          set(s * 7, 4, 1, C.skin);
          set(s * 7, 3, 1, C.skin);
        }
      },
      skin,
      U,
    ),
    curls(),
  );
  const eyes = addEyes(g);
  for (const s of [-1, 1]) {
    const brow = slab(U * 2.7, 1.1, 0.5, flat('#1d161a'), s * 3 * U, 7.6 * U, 5.62 * U);
    brow.rotation.z = -s * 0.06;
    brow.castShadow = false;
    g.add(brow);
  }
  const { mouth, smile } = mouths('#83493c');
  g.add(mouth, smile);
  return { g, eyes, mouth, smile };
}

const cotton = (x, y, z) => pick([C.tee, C.tee, C.teeLit], x, y >> 1, z);

/** The tee is a size too big: it hangs wide and low. */
const torso = () =>
  sculpt(
    (set) => {
      box(set, -3, 3, 2, 6, -2, 2, (x, y, z) => (y === 6 && z === 2 && Math.abs(x) < 2 ? C.skin : cotton(x, y, z)));
      box(set, -4, 4, -1, 2, -2, 3, (x, y, z) => {
        if (Math.abs(x) === 4 && (z === -2 || z === 3)) return null;
        return y === -1 ? C.teeDeep : cotton(x, y, z);
      });
      box(set, -3, 3, 3, 5, 3, 3, (x, y, z) => (Math.abs(x) < 2 && y === 5 ? C.teeDeep : cotton(x, y, z)));
    },
    cloth,
    U,
  );

const arm = (s) =>
  sculpt(
    (set) => {
      box(set, -1, 1, -7, -2, -1, 1, (x, y) => (y === -5 ? '#1d1a20' : y < -4 ? C.skinLit : C.skin)); // bead bracelet
      box(set, -1, 1, -3, 1, -1, 1, (x, y, z) => {
        if (y === 1 && x === s) return null; // a rounded shoulder
        return y === -3 ? C.teeDeep : cotton(x + s, y, z);
      });
      for (let y = -3; y <= 0; y++) for (let z = -1; z <= 1; z++) set(s * 2, y, z, y === -3 ? C.teeDeep : C.tee);
    },
    cloth,
    U * 0.92,
  );

const leg = () =>
  sculpt(
    (set) => {
      box(set, -1, 1, -3, 0, -1, 1, (x, y, z) => (rnd(x, y, z) > 0.7 ? '#323c5c' : C.navy));
      box(set, -1, 1, -5, -4, -1, 2, (x, y) => (y === -5 ? '#2b2d36' : C.shoe));
    },
    cloth,
    U,
  );

export const createAlim = () => createPerson({ head: head(), torso: torso(), arm, leg }, 3.1);
