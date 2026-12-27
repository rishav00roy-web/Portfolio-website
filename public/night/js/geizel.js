/* Geizel, in blocks: long dark hair, round black glasses, a burgundy dress and a prism bag. */
import { box, flat, fuse, rnd, sculpt, slab } from './voxel.js';
import { addEyes, cloth, createPerson, hair, mouths, roundFrames, skin, U } from './person.js';

const T = window.THREE;
const C = {
  skin: '#a8714c',
  skinLit: '#b98058',
  skinDeep: '#8d5b3b',
  blush: '#bd6b58',
  dress: '#74232f',
  dressLit: '#842b38',
  dressDeep: '#5c1a25',
  lips: '#8e2440',
  silver: '#c9cdd8',
};
const pick = (list, x, y, z) => list[Math.floor(rnd(x, y, z) * list.length)];
const quiet = (group) => {
  group.children.forEach((part) => (part.castShadow = false));
  return group;
};

/** Parted near the middle, falling past the shoulders. It hangs clear of the arms so she can wave. */
function longHair() {
  const tone = (x, y, z) => pick(['#1d161a', '#231b20', '#2b2126', '#1d161a', '#362a2f'], x, y >> 2, z >> 1);
  return sculpt(
    (set) => {
      // the crown
      for (let x = -6; x <= 6; x++)
        for (let z = -6; z <= 5; z++) {
          const corner = Math.abs(x) === 6 && (z === -6 || z === 5);
          if (corner) continue;
          const edge = Math.max(Math.abs(x), Math.abs(z));
          const height = edge > 5 ? 11 : edge > 3 ? 12 : 13;
          for (let y = 11; y <= height; y++) if (!(x === 1 && y === height && z > -3)) set(x, y, z, tone(x, y, z));
        }
      // down the back, uneven at the ends
      for (let x = -6; x <= 6; x++) {
        const end = -6 + Math.floor(rnd(x >> 1, 2, 3) * 2) + (Math.abs(x) > 5 ? 1 : 0);
        for (let y = end; y <= 11; y++) {
          set(x, y, -6, tone(x, y, 1));
          if (y < 9 && y > end) set(x, y, -7, tone(x, y, 2));
        }
      }
      for (const s of [-1, 1]) {
        for (let z = -6; z <= 5; z++) {
          const end = z <= -3 ? -5 : z >= 3 ? -4 + (z === 5 ? 1 : 0) : 1;
          for (let y = end; y <= (z === 5 || z === -6 ? 10 : 11); y++) set(s * 7, y, z, tone(s * y, y, z));
        }
        // the front sweeps away from the parting
        for (let y = -3; y <= 10; y++) set(s * 6, y, 6, tone(s, y, 6));
      }
      const parted = [6, 8, 9, 10, 10, 11, 12, 11, 10, 10, 9, 8, 6];
      parted.forEach((from, i) => {
        for (let y = from; y <= 11; y++) set(i - 6, y, 6, tone(i, y, 4));
      });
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
          const side = Math.abs(x) === 6;
          if (side && Math.abs(z) === 5) return null;
          if (y === 0 && (side || Math.abs(z) === 5)) return null;
          if (z === 5 && y === 3 && Math.abs(x) >= 4) return C.blush;
          return y === 0 ? C.skinDeep : C.skinLit;
        });
        set(0, 4, 6, '#c68e66');
      },
      skin,
      U,
    ),
    longHair(),
    roundFrames({ colour: '#0d0b10', thin: 0.62, radius: 2.35, bridges: [6] }),
  );

  const eyes = addEyes(g);
  const ink = flat('#17100f');
  const details = new T.Group();
  const silver = flat(C.silver, { roughness: 0.3, metalness: 0.4 });
  for (const s of [-1, 1]) {
    eyes[s < 0 ? 0 : 1].add(quiet(new T.Group().add(slab(U * 0.7, 0.55, 0.4, ink, s * U * 0.7, U * 0.95, 0)))); // lashes
    const brow = slab(U * 2.5, 0.75, 0.4, flat('#2a1d1f'), s * 3.1 * U, 8.35 * U, 5.62 * U);
    brow.rotation.z = -s * 0.1;
    details.add(
      brow,
      slab(0.5, U * 1.2, 0.5, silver, s * 7.75 * U, 1.7 * U, 1.4 * U),
      slab(0.6, U * 1.3, U * 0.7, silver, s * 7.75 * U, 0.4 * U, 1.4 * U),
    );
  }
  const { mouth, smile } = mouths(C.lips);
  g.add(quiet(details), mouth, smile);
  return { g, eyes, mouth, smile };
}

const wool = (x, y, z) => pick([C.dress, C.dress, C.dressLit], x, y, z);

/** The dress to the waist, with the bag on its chain. */
function torso() {
  const g = new T.Group();
  g.add(
    sculpt(
      (set) => {
        box(set, -3, 3, 0, 6, -2, 2, wool);
        box(set, -2, 2, 7, 7, -1, 2, C.dressDeep); // the high neck
      },
      cloth,
      U,
    ),
  );

  const silver = flat(C.silver, { roughness: 0.35, metalness: 0.4 });
  const chain = new T.Group();
  for (let i = 0; i <= 13; i++) {
    const k = i / 13;
    for (const z of [2.72, -2.72])
      chain.add(slab(0.75, 0.75, 0.45, silver, (3 - k * 6.4) * U, (6.4 - k * 6.6) * U, z * U));
  }
  g.add(fuse(chain, silver));

  const prism = ['#8f86c4', '#6fa9b4', '#b78cb8', '#6c7a9e', '#a9b6d8', '#7d6a9f'];
  const bag = sculpt(
    (set) => box(set, -2, 1, -2, 0, 0, 0, (x, y) => pick(prism, x, y, 8)),
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.35,
      metalness: 0.15,
    }),
    U * 1.1,
  );
  bag.position.set(-2.6 * U, -0.9 * U, 3.75 * U);
  bag.rotation.set(0, -0.12, 0.05);
  g.add(bag);
  return g;
}

const skirt = () =>
  sculpt(
    (set) => {
      box(set, -3, 3, -1, -1, -2, 2, wool);
      box(set, -4, 4, -3, -2, -3, 3, (x, y, z) => {
        if (Math.abs(x) === 4 && Math.abs(z) === 3) return null;
        return y === -3 ? C.dressDeep : wool(x, y, z);
      });
    },
    cloth,
    U,
  );

const arm = (s) =>
  sculpt(
    (set) => {
      box(set, -1, 1, -5, 1, -1, 1, (x, y, z) => {
        if (y === 1 && x === s) return null; // a rounded shoulder
        return y === -5 ? C.dressDeep : wool(x + s, y, z);
      });
      box(set, -1, 1, -7, -6, -1, 1, C.skinLit);
    },
    cloth,
    U * 0.92,
  );

const leg = () =>
  sculpt(
    (set) => {
      box(set, -1, 1, -4, 0, -1, 1, (x, y, z) => (y === -4 && z > 0 ? C.skinLit : C.skin));
      box(set, -1, 1, -5, -5, -1, 2, '#15131a');
      box(set, -1, 1, -4, -4, -1, -1, '#15131a'); // the back of the shoe
    },
    cloth,
    U,
  );

export const createGeizel = () => createPerson({ head: head(), torso: torso(), arm, leg, skirt: skirt() }, 1.7);
