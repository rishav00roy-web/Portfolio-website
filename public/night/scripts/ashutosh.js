/* Ashutosh, in blocks: a short fade, thin wire glasses, a goatee, a black shirt, pale jeans and a watch. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';
import { addEyes, cloth, createPerson, hair, mouths, roundFrames, skin, U } from './person.js';

const T = window.THREE;
const C = {
  skin: '#8a5a3d',
  skinLit: '#9b6848',
  skinDeep: '#70462e',
  fade: '#4d3529',
  beard: '#2a1d1b',
  shirt: '#1b1b22',
  shirtLit: '#24242d',
  shirtDeep: '#121217',
  denim: '#8fa3bd',
  denimLit: '#a2b4cb',
  steel: '#b4bac6',
};

/** Swept up and to the side on top, shaved close below. */
function shortHair() {
  const tone = (x, y, z) => ['#17131a', '#1f1a20', '#262027', '#17131a'][Math.floor(rnd(x >> 1, y, z >> 1) * 4)];
  return sculpt(
    (set) => {
      for (let x = -6; x <= 6; x++)
        for (let z = -6; z <= 6; z++) {
          const edge = Math.max(Math.abs(x), Math.abs(z));
          if (Math.abs(x) === 6 && Math.abs(z) === 6) continue;
          const height = edge > 5 ? 11 : 12 + (z > -3 && x > -4 ? 1 : 0) + (z > 1 && x > 0 ? 1 : 0);
          for (let y = edge === 6 ? 10 : 11; y <= height; y++) set(x, y, z, tone(x, y, z));
        }
      for (let x = -6; x <= 6; x++) for (let y = 3; y <= 9; y++) set(x, y, -6, y < 6 ? C.fade : tone(x, y, 2));
      for (const s of [-1, 1])
        for (let z = -5; z <= 4; z++)
          for (let y = z > 2 ? 8 : z > -2 ? 7 : 4; y <= 10; y++) set(s * 7, y, z, y < 9 ? C.fade : tone(s, y, z));
      // the front lifts up and forward
      for (let x = -3; x <= 5; x++) set(x, 12, 6, tone(x, 12, 5));
      for (let x = 0; x <= 5; x++) set(x, 13, 6, tone(x, 13, 5));
      for (let x = -1; x <= 5; x++) set(x, 12, 7, tone(x, 12, 6));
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
          if (y === 0 && (ax === 6 || (az === 5 && !(z === 5 && ax < 3)))) return null;
          if (z === 5 && y === 0) return C.beard;
          if (z >= 4 && y === 1 && ax > 3) return C.fade; // the beard line along his jaw
          return y === 0 ? C.skinDeep : C.skinLit;
        });
        set(0, 4, 6, '#a9744f'); // nose
        for (const x of [-2, -1, 1, 2]) set(x, 3, 5, '#5a3b2d'); // light moustache
        for (const s of [-1, 1]) {
          set(s * 7, 4, 0, C.skin);
          set(s * 7, 5, 0, C.skinLit);
        }
      },
      skin,
      U,
    ),
    shortHair(),
    roundFrames({
      colour: '#d8c7a0',
      thin: 0.42,
      radius: 2.3,
      bridges: [6, 7.1],
      arms: true,
    }),
  );
  const eyes = addEyes(g);
  for (const s of [-1, 1]) {
    const brow = slab(U * 2.6, 1, 0.5, flat('#1d1517'), s * 3 * U, 8.45 * U, 5.62 * U);
    brow.rotation.z = -s * 0.08;
    brow.castShadow = false;
    g.add(brow);
  }
  const { mouth, smile } = mouths('#6e3d33');
  g.add(mouth, smile);
  return { g, eyes, mouth, smile };
}

const cotton = (x, y, z) => (rnd(x, y, z) > 0.72 ? C.shirtLit : C.shirt);

/** Broad shoulders, an open collar and a row of buttons. */
const torso = () =>
  sculpt(
    (set) => {
      box(set, -3, 3, 0, 6, -2, 2, (x, y, z) => {
        if (z === 2 && y > 4 && Math.abs(x) <= y - 5) return C.skin; // the open neck
        return y === 0 ? C.shirtDeep : cotton(x, y, z);
      });
      box(set, -3, 3, 3, 5, 3, 3, (x, y, z) => (Math.abs(x) <= y - 4 ? null : cotton(x, y, z))); // chest
      for (const s of [-1, 1]) {
        set(s * 2, 6, 3, '#30303b');
        set(s * 3, 6, 3, '#30303b');
      }
      for (const y of [1, 3]) set(0, y, y === 3 ? 3 : 2, '#4a4a57');
    },
    cloth,
    U,
  );

const arm = (s) =>
  sculpt(
    (set) => {
      box(set, -1, 1, -7, -2, -1, 1, (x, y) => {
        if (y === -5) return s > 0 ? C.steel : '#241d1f'; // a watch on one wrist, a dark band on the other
        return y < -4 ? C.skinLit : C.skin;
      });
      box(set, -1, 1, -2, 1, -1, 1, (x, y, z) => {
        if (y === 1 && x === s) return null; // a rounded shoulder
        return y === -2 ? C.shirtDeep : cotton(x + s, y, z);
      });
      if (s > 0) set(1, -5, 0, '#20242e'); // the watch face
    },
    cloth,
    U * 0.92,
  );

const leg = () =>
  sculpt(
    (set) => {
      box(set, -1, 1, -3, 0, -1, 1, (x, y, z) => (rnd(x, y, z) > 0.6 ? C.denimLit : C.denim));
      box(set, -1, 1, -4, -4, -1, 2, '#2b2c35');
      box(set, -1, 1, -5, -5, -1, 2, '#eceef3');
    },
    cloth,
    U,
  );

export const createAshutosh = () => createPerson({ head: head(), torso: torso(), arm, leg }, 4.6);
