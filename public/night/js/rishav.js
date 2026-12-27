/* Rishav, in blocks: a big head, a small body and as few cubes as possible.
   He hangs on a simple skeleton, so any scene can pose him. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';
import { clamp, mix } from './util.js';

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
/* Big head, small body, one cube = U units. Few cubes, so every one has to matter. */
const U = 1.8,
  mat = (r) => new T.MeshStandardMaterial({ vertexColors: true, roughness: r });
const cloth = mat(0.85),
  skin = mat(0.7),
  hair = mat(0.8);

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

/** Two mouths, one shown at a time: a closed smile and an open one. */
function mouths() {
  const z = 5.5 * U;
  const lip = flat('#84473a');
  const inside = flat('#5b2620');
  const mouth = new T.Group();
  mouth.add(slab(U * 2.4, 0.7, 0.3, lip, 0, 1.85 * U, z));
  const smile = new T.Group();
  smile.add(
    slab(U * 2.6, U * 1.15, 0.3, inside, 0, 1.75 * U, z),
    slab(U * 2.6, U * 0.42, 0.3, flat('#f6f1ea'), 0, 2.12 * U, z + 0.12),
  );
  for (const s of [-1, 1]) {
    mouth.add(slab(0.7, 0.7, 0.3, lip, s * U * 1.35, 2.15 * U, z));
    smile.add(slab(0.7, U * 0.75, 0.3, inside, s * U * 1.45, 2.05 * U, z));
  }
  [...mouth.children, ...smile.children].forEach((part) => (part.castShadow = false));
  smile.visible = false;
  return { mouth, smile };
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

  const eyes = [],
    ink = flat('#17100f', { roughness: 0.25 }),
    dot = new T.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) {
    const e = new T.Group();
    e.position.set(s * 3 * U, 5.5 * U, 5.5 * U + 0.12);
    e.add(slab(U * 1.05, U * 2, 0.4, ink, 0, 0, 0));
    e.children[0].castShadow = false;
    const d = slab(0.62, 0.62, 0.1, dot, 0.42, 0.95, 0.24);
    d.castShadow = false;
    e.add(d);
    g.add(e);
    eyes.push(e);
  }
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

/* ---------- poses: [x, y, z] turns for each joint, y0 is hip height ---------- */
const SEAT = 23;
const FEET = 6.1 * U;
const STAND = {
  y0: FEET,
  spine: [0, 0, 0],
  head: [0, 0, 0],
  armR: [0.03, 0, -0.12],
  armL: [-0.03, 0, 0.12],
  legR: [0, 0, 0],
  legL: [0, 0, 0],
};
const SIT = { ...STAND, y0: SEAT, legR: [-1.5, 0.1, 0], legL: [-1.5, -0.1, 0] };
const POSES = {
  type: { ...SIT, spine: [0.06, 0, 0], head: [0.04, 0, 0], armR: [-1.22, 0, 0.16], armL: [-1.22, 0, -0.16] },
  hello: { ...SIT, spine: [-0.03, 0, 0.03], head: [-0.04, 0, -0.07], armR: [-0.35, 0, -2.2], armL: [-1.1, 0, -0.16] },
  listen: { ...SIT, head: [0, 0, 0.03], armR: [-1.12, 0, 0.2], armL: [-1.12, 0, -0.2] },
  stand: STAND,
  walk: STAND,
  wave: { ...STAND, spine: [0, 0, 0.04], head: [-0.03, 0, -0.08], armR: [-0.35, 0, -2.2], armL: [0, 0, 0.16] },
  point: { ...STAND, spine: [0, 0, 0.03], head: [0, 0, -0.04], armR: [0.25, 0, -1.75] },
  jump: {
    ...STAND,
    y0: FEET + 1,
    spine: [0.08, 0, 0],
    head: [-0.08, 0, 0],
    armR: [-0.4, 0, -1.9],
    armL: [-0.4, 0, 1.9],
    legR: [-0.75, 0, 0],
    legL: [0.45, 0, 0],
  },
};
const HAPPY = new Set(['hello', 'wave', 'jump', 'point']);
const JOINTS = Object.keys(STAND).filter((name) => name !== 'y0');

export function createRishav() {
  const root = new T.Group();
  const body = new T.Group(); // squashes from the feet up when he lands
  const hips = new T.Group();
  const spine = new T.Group();
  const neck = new T.Group();
  const face = head();
  root.add(body);
  body.add(hips);
  hips.add(spine);
  spine.add(torso(), neck);
  neck.position.y = 6.5 * U;
  neck.add(face.g);
  face.g.position.y = U * 0.5;

  const joints = { spine, head: neck };
  for (const [side, s] of [
    ['R', -1],
    ['L', 1],
  ]) {
    const shoulder = new T.Group();
    shoulder.position.set(s * 5.05 * U, 5 * U, 0);
    shoulder.add(arm(s));
    spine.add(shoulder);
    const hip = new T.Group();
    hip.position.set(s * 1.75 * U, -0.6 * U, 0);
    hip.add(leg());
    hips.add(hip);
    joints[`arm${side}`] = shoulder;
    joints[`leg${side}`] = hip;
  }

  let pose = 'type';
  let hipHeight = SEAT;
  let stride = 0; // how far through a step he is
  let gait = 0; // 0 standing, 1 walking
  let squash = 0;
  let blinkAt = 2;
  const now = Object.fromEntries(JOINTS.map((j) => [j, [...POSES.type[j]]]));
  const gaze = { x: 0, y: 0, tx: 0, ty: 0 };

  /** The small movements on top of a pose. */
  function life(t) {
    const extra = Object.fromEntries(JOINTS.map((j) => [j, [0, 0, 0]]));
    if (pose === 'type') {
      // bursts of typing with short pauses, like a person
      const busy = Math.sin(t * 0.9) + Math.sin(t * 0.37) > -0.7 ? 1 : 0;
      extra.armR = [Math.max(0, Math.sin(t * 17)) * -0.09 * busy, Math.sin(t * 2.3) * 0.07, 0];
      extra.armL = [Math.max(0, Math.sin(t * 14 + 1.7)) * -0.09 * busy, Math.sin(t * 1.9 + 1) * 0.07, 0];
      extra.head = [Math.sin(t * 1.1) * 0.02, Math.sin(t * 0.6) * 0.05, 0];
      return extra;
    }
    if (pose === 'hello' || pose === 'wave') {
      extra.armR[2] = Math.sin(t * 8) * 0.24;
      extra.head[2] = Math.sin(t * 2) * 0.03;
    } else if (pose === 'listen') {
      extra.head = [Math.sin(t * 0.8) * 0.02, Math.sin(t * 0.5) * 0.06, 0];
    }
    const swing = Math.sin(stride) * gait;
    extra.legR[0] += swing * 0.72;
    extra.legL[0] -= swing * 0.72;
    extra.armR[0] -= swing * 0.62;
    extra.armL[0] += swing * 0.62;
    extra.spine[0] += 0.05 * gait;
    extra.spine[2] += swing * 0.035;
    return extra;
  }

  return {
    root,
    joints,
    get pose() {
      return pose;
    },
    set pose(name) {
      pose = name;
    },
    /** Jump straight to the current pose, for hidden cuts. */
    snap() {
      for (const j of JOINTS) now[j] = [...POSES[pose][j]];
      hipHeight = POSES[pose].y0;
      gait = pose === 'walk' ? 1 : 0;
    },
    /** Move his feet to match the ground he covered. */
    walked(distance) {
      stride += distance * 0.36;
    },
    land() {
      squash = 1;
    },
    /** -1 to 1 each way. */
    look(x, y) {
      gaze.tx = clamp(x, -1, 1);
      gaze.ty = clamp(y, -1, 1);
    },
    update(t, dt) {
      const target = POSES[pose];
      const k = 1 - Math.exp(-dt * 9);
      for (const j of JOINTS) now[j] = now[j].map((v, i) => mix(v, target[j][i], k));
      hipHeight = mix(hipHeight, target.y0, k);
      gait = mix(gait, pose === 'walk' ? 1 : 0, k);
      squash *= 1 - k;

      const extra = life(t);
      for (const j of JOINTS) joints[j].rotation.set(...now[j].map((v, i) => v + extra[j][i]));
      hips.position.y = hipHeight + Math.abs(Math.cos(stride)) * gait * 1.1;
      const breath = 1 + Math.sin(t * 2.1) * 0.008 - squash * 0.22;
      body.scale.set(2 - breath, breath, 2 - breath);

      const g = 1 - Math.exp(-dt * 7);
      gaze.x = mix(gaze.x, gaze.tx, g);
      gaze.y = mix(gaze.y, gaze.ty, g);
      neck.rotation.y += gaze.x * 0.75;
      neck.rotation.x -= gaze.y * 0.22;

      if (t > blinkAt + 0.13) blinkAt = t + 1.6 + Math.random() * 3.2;
      const blinking = t > blinkAt;
      face.eyes.forEach((eye, i) => {
        eye.scale.y = blinking ? 0.16 : 1;
        eye.position.x = (i ? 3 : -3) * U + gaze.x * 0.5;
        eye.position.y = 5.5 * U + gaze.y * 0.3;
      });
      face.smile.visible = HAPPY.has(pose);
      face.mouth.visible = !face.smile.visible;
    },
  };
}
