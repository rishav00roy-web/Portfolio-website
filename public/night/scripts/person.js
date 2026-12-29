/* The skeleton everyone here shares: a big head, a small body, and the poses it can take.
   rishav.js and geizel.js each dress it differently. */
import { flat, fuse, slab } from './voxel.js';
import { clamp, ease, mix, still } from './util.js';

const T = window.THREE;
/* One cube = U units. Few cubes, so every one has to matter. */
export const U = 1.8;
const matte = (roughness) => new T.MeshStandardMaterial({ vertexColors: true, roughness });
export const cloth = matte(0.85);
export const skin = matte(0.7);
export const hair = matte(0.8);

/** Two mouths, one shown at a time: a closed smile and an open one. */
export function mouths(lipColour = '#84473a') {
  const z = 5.5 * U;
  const lip = flat(lipColour);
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

/** Round glasses: twelve short bars to a circle. Sizes are in cubes, except `thin`. */
export function roundFrames({ colour, thin, radius, bridges, arms = false }) {
  const g = new T.Group();
  const wire = flat(colour, { roughness: 0.35 });
  const front = 6.62 * U;
  const r = radius * U;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const x = s * 3 * U + Math.cos(angle) * r;
      const bar = slab(r * 0.56, thin, thin, wire, x, 5.35 * U + Math.sin(angle) * r, front);
      bar.rotation.z = angle + Math.PI / 2;
      g.add(bar);
    }
    if (arms) {
      g.add(slab(U * 2, thin, thin, wire, s * 6.1 * U, 6.4 * U, front));
      g.add(slab(thin, thin, U * 6.4, wire, s * 7.1 * U, 6.4 * U, 3.4 * U));
    }
  }
  for (const y of bridges) g.add(slab(U * 1.7, thin, thin, wire, 0, y * U, front));
  return fuse(g, wire);
}

/** Dark eyes with a glint. They are returned so they can blink and look about. */
export function addEyes(g) {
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
  return eyes;
}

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
  type: {
    ...SIT,
    spine: [0.06, 0, 0],
    head: [0.04, 0, 0],
    armR: [-1.22, 0, 0.16],
    armL: [-1.22, 0, -0.16],
  },
  hello: {
    ...SIT,
    spine: [-0.03, 0, 0.03],
    head: [-0.04, 0, -0.07],
    armR: [-0.35, 0, -2.2],
    armL: [-1.1, 0, -0.16],
  },
  listen: {
    ...SIT,
    head: [0, 0, 0.03],
    armR: [-1.12, 0, 0.2],
    armL: [-1.12, 0, -0.2],
  },
  // on a call: one hand at the headset, the other explaining
  call: { ...SIT, spine: [-0.04, 0, 0.03], head: [-0.03, 0, -0.06], armR: [0.6, 0, -2.25], armL: [-0.95, 0, 0.3] },
  // against the clock: hunched over the keys
  rush: { ...SIT, spine: [0.17, 0, 0], head: [-0.1, 0, 0], armR: [-1.28, 0, 0.18], armL: [-1.28, 0, -0.18] },
  // listening to a tape: leaning back, hands loose on his knees
  vibe: { ...SIT, spine: [-0.15, 0, 0], head: [0.06, 0, 0], armR: [-0.72, 0, 0.02], armL: [-0.72, 0, -0.02] },
  // palms together
  namaste: { ...SIT, spine: [0.05, 0, 0], head: [0.16, 0, 0], armR: [-1.32, 0, 0.56], armL: [-1.32, 0, -0.56] },
  // one hand on the keys, the other moving the cards
  sort: { ...SIT, spine: [0.04, 0.1, 0], head: [0, 0, 0.03], armR: [-1.18, 0, 0.14], armL: [-1.5, 0.35, 0.3] },
  // hands off the keys while the desk rearranges itself
  startle: { ...SIT, spine: [-0.12, 0, 0], head: [-0.06, 0, 0], armR: [-1.5, 0, -0.5], armL: [-1.5, 0, 0.5] },
  // on their feet, for the scenes in the Atelier (scenes.js)
  raise: { ...STAND, spine: [0, 0, 0.05], head: [-0.08, 0, 0], armR: [0.35, 0, -2.2], armL: [0, 0, 0.2] },
  cheer: { ...STAND, spine: [-0.05, 0, 0], head: [-0.12, 0, 0], armR: [0.3, 0, -2.15], armL: [0.3, 0, 2.15] },
  think: { ...STAND, spine: [0.02, 0, 0.03], head: [0.02, 0, -0.08], armR: [-2.05, 0, 0.42], armL: [-0.95, 0, -0.5] },
  phone: { ...STAND, spine: [0, 0, -0.02], head: [0, 0, 0.12], armR: [0.6, 0, -2.25], armL: [-0.3, 0, 0.18] },
  note: { ...STAND, spine: [0.05, 0, 0], head: [0.12, 0, 0], armR: [-1.15, 0, 0.3], armL: [-1.15, 0, -0.3] },
  palms: { ...STAND, spine: [0.05, 0, 0], head: [0.08, 0, 0], armR: [-1.4, 0, 0.56], armL: [-1.4, 0, -0.56] },
  sing: { ...STAND, spine: [-0.05, 0, 0], head: [-0.12, 0, 0.05], armR: [-1.95, 0, 0.36], armL: [-0.3, 0, 1.5] },
  clap: { ...STAND, spine: [0.02, 0, 0], head: [-0.04, 0, 0], armR: [-1.35, 0, 0.36], armL: [-1.35, 0, -0.36] },
  frame: { ...STAND, spine: [0.08, 0, 0], head: [0.02, 0, 0.06], armR: [-1.7, 0, 0.2], armL: [-1.7, 0, -0.2] },
  // small things he does while he waits
  scratch: { ...STAND, spine: [0.02, 0, 0], head: [0.08, 0, -0.05], armR: [0.75, 0, -2.05], armL: [0, 0, 0.13] },
  stretch: { ...STAND, spine: [-0.1, 0, 0.05], head: [-0.2, 0, 0], armR: [0.1, 0, -2.05], armL: [0.1, 0, 2.05] },
  stand: STAND,
  walk: STAND,
  wave: {
    ...STAND,
    spine: [0, 0, 0.04],
    head: [-0.03, 0, -0.08],
    armR: [-0.35, 0, -2.2],
    armL: [0, 0, 0.16],
  },
  point: {
    ...STAND,
    spine: [0, 0, 0.03],
    head: [0, 0, -0.04],
    armR: [0.25, 0, -1.75],
  },
  // flat on their front, one arm out, looking up
  fall: {
    ...STAND,
    y0: FEET,
    spine: [-0.12, 0, 0],
    head: [-0.75, 0, 0],
    armR: [-2.5, 0, -0.35],
    armL: [-2.1, 0, 0.5],
    legR: [0.35, 0, 0],
    legL: [-0.12, 0, 0],
  },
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
/** What he keeps doing in a pose. Each has its own rhythm, and rests in it. */
const ACTING = {
  call(t, { armR, armL, spine, head }) {
    // the free hand makes a point, holds it, then drops back
    const talk = Math.max(0, Math.sin(t * 0.9)) ** 0.6;
    armL[0] = -0.42 * talk + Math.sin(t * 5.2) * 0.1 * talk;
    armL[2] = 0.2 * talk + Math.sin(t * 2.6) * 0.09 * talk;
    armR[0] = Math.sin(t * 1.3) * 0.02;
    head[0] = Math.sin(t * 5.2) * 0.025 * talk + (1 - talk) * 0.06 * Math.max(0, Math.sin(t * 4.4)); // nods while they talk
    head[2] = Math.sin(t * 0.7) * 0.05;
    spine[1] = Math.sin(t * 0.45) * 0.07;
  },
  vibe(t, { armR, armL, spine, head, legR }) {
    const beat = t * 1.55 * Math.PI * 2; // the boombox's tempo (pile.js)
    const down = Math.max(0, Math.cos(beat)) ** 2;
    head[0] = down * 0.15;
    head[2] = Math.sin(beat / 4) * 0.07;
    spine[0] = down * 0.025;
    spine[2] = Math.sin(beat / 4 - 0.5) * 0.035;
    armR[0] = -(Math.max(0, Math.cos(beat - 0.4)) ** 3) * 0.16; // fingers drum on his knee
    armL[0] = -(Math.max(0, Math.cos(beat / 2 + 1)) ** 3) * 0.1;
    legR[0] = -down * 0.04;
  },
  namaste(t, { spine, head }) {
    head[0] = Math.sin(t * 0.55) * 0.03;
    spine[0] = Math.sin(t * 0.55 - 0.4) * 0.012;
  },
  sort(t, { armR, armL, spine, head }) {
    // reach, press the card in, come back; the board moves on the same clock
    const u = (((t / 2.5) % 1) - 0.36) / 0.6;
    const reach = u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 1.4 : 0;
    armL[0] = -0.3 * reach;
    armL[1] = 0.25 * reach;
    armL[2] = 0.28 * reach;
    spine[1] = 0.16 * reach;
    spine[0] = 0.05 * reach;
    head[0] = (1 - reach) * 0.05;
    armR[0] = Math.max(0, Math.sin(t * 13)) * -0.07 * (reach < 0.1 ? 1 : 0);
  },
  raise(t, { armR, spine }) {
    armR[2] = Math.sin(t * 9) * 0.1;
    spine[2] = Math.sin(t * 4.5) * 0.02;
  },
  cheer(t, { armR, armL, spine }) {
    const pump = Math.abs(Math.sin(t * 5.5));
    armR[2] = pump * 0.3;
    armL[2] = pump * -0.3;
    spine[0] = pump * 0.05;
  },
  think(t, { armR, head, spine }) {
    armR[0] = Math.sin(t * 2.2) * 0.03;
    head[2] = Math.sin(t * 0.7) * 0.05;
    spine[2] = Math.sin(t * 0.5) * 0.02;
  },
  phone(t, { armL, head, spine }) {
    const talk = Math.max(0, Math.sin(t * 0.9)) ** 0.6;
    armL[0] = -0.75 * talk + Math.sin(t * 4.8) * 0.1 * talk;
    armL[2] = 0.18 * talk;
    head[0] = Math.sin(t * 4.8) * 0.03 * talk;
    spine[1] = Math.sin(t * 0.5) * 0.06;
  },
  note(t, { armR, head }) {
    head[1] = Math.sin(t * 1.4) * 0.09; // along the lines
    armR[0] = Math.max(0, Math.sin(t * 0.8)) ** 8 * -0.3; // turns the page
  },
  palms: (t, { spine }) => (spine[0] = Math.sin(t * 0.55) * 0.02),
  sing(t, { armL, spine, head, legL }) {
    const beat = t * Math.PI * 1.9;
    spine[2] = Math.sin(beat) * 0.07;
    spine[1] = Math.sin(beat / 2) * 0.12;
    head[2] = Math.sin(beat - 0.5) * -0.08;
    armL[2] = Math.sin(beat / 2 - 0.4) * 0.45;
    legL[0] = Math.max(0, Math.sin(beat)) * -0.16;
  },
  clap(t, { armR, armL }) {
    const open = Math.abs(Math.sin(t * 8.5));
    armR[2] = open * -0.34;
    armL[2] = open * 0.34;
  },
  frame(t, { armR, armL, spine }) {
    spine[1] = Math.sin(t * 0.6) * 0.09;
    armR[0] = armL[0] = Math.sin(t * 0.8) * 0.04;
  },
  scratch(t, { armR }) {
    armR[2] = Math.sin(t * 13) * 0.05 * (Math.sin(t * 2.6) > -0.3);
  },
  stretch(t, { armR, armL, spine }) {
    spine[2] = Math.sin(t * 1.4) * 0.06;
    armR[2] = armL[2] = Math.sin(t * 1.4) * 0.08;
  },
  startle(t, { armR, armL }) {
    armR[2] = Math.sin(t * 7) * -0.05;
    armL[2] = Math.sin(t * 7 + 1) * 0.05;
  },
};
/** Things that are only in someone's hand for as long as a pose needs them. */
const paper = flat('#f4efe3', { roughness: 0.9 });
const casing = flat('#14162c');
const HELD = {
  phone: ['armR', () => slab(1.6, 5.4, 3, casing, 0, -6.6 * U, 1.2)],
  sing: ['armR', () => slab(1.7, 5.6, 1.7, casing, 0, -7 * U, 1.6)],
  note: ['armL', () => slab(9.5, 0.5, 7, paper, -4.6 * U, -7 * U, 0.8)],
};
const HAPPY = new Set(['hello', 'wave', 'jump', 'point', 'fall', 'call', 'vibe', 'startle', 'cheer', 'sing', 'clap', 'stretch']);
const JOINTS = Object.keys(STAND).filter((name) => name !== 'y0');

/**
 * Puts a person together. `parts` holds { head, torso, arm(side), leg() } and, if there is one, a skirt.
 * `beat` shifts their timing, so two people never move in step.
 */
export function createPerson(parts, beat = 0) {
  const root = new T.Group();
  root.rotation.order = 'YXZ'; // turn first, then tip over
  const body = new T.Group(); // squashes from the feet up when he lands
  const hips = new T.Group();
  const spine = new T.Group();
  const neck = new T.Group();
  const face = parts.head;
  root.add(body);
  body.add(hips);
  hips.add(spine);
  spine.add(parts.torso, neck);
  if (parts.skirt) hips.add(parts.skirt);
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
    shoulder.add(parts.arm(s));
    spine.add(shoulder);
    const hip = new T.Group();
    hip.position.set(s * 1.75 * U, -0.6 * U, 0);
    hip.add(parts.leg());
    hips.add(hip);
    joints[`arm${side}`] = shoulder;
    joints[`leg${side}`] = hip;
  }

  const held = {};
  function hold(pose) {
    if (HELD[pose] && !held[pose]) {
      const [arm, make] = HELD[pose];
      held[pose] = make();
      joints[arm].add(held[pose]);
    }
    for (const name in held) held[name].visible = name === pose;
  }

  let pose = 'type';
  let hipHeight = SEAT;
  let stride = 0; // how far through a step he is
  let gait = 0; // 0 standing, 1 walking
  let landing = 1;
  let crouch = 0;
  let hopping = false;
  let vault = null;
  let wave = 0;
  let waveTime = 0;
  let blinkAt = 2 + beat;
  const now = Object.fromEntries(JOINTS.map((j) => [j, [...POSES.type[j]]]));
  const gaze = { x: 0, y: 0, tx: 0, ty: 0 };

  const extra = Object.fromEntries(JOINTS.map((j) => [j, [0, 0, 0]])); // reused, so nothing is thrown away

  /** The small movements on top of a pose. */
  const typing = (t) => Math.sin(t * 0.9) + Math.sin(t * 0.37) > -0.7;
  function life(t) {
    hips.position.x = 0;
    for (const j of JOINTS) extra[j][0] = extra[j][1] = extra[j][2] = 0;
    const { armR, armL, legR, legL, spine: back, head } = extra;
    if (pose === 'type' || pose === 'rush') {
      // bursts of typing with short pauses, like a person; against the clock there are none
      const rush = pose === 'rush';
      const busy = rush ? 1.25 : +typing(t);
      if (rush) {
        back[1] = Math.sin(t * 3.1) * 0.035;
        back[0] = Math.sin(t * 6.2) * 0.012;
      }
      armR[0] = Math.max(0, Math.sin(t * 17)) * -0.09 * busy;
      armR[1] = Math.sin(t * 2.3) * 0.07;
      armL[0] = Math.max(0, Math.sin(t * 14 + 1.7)) * -0.09 * busy;
      armL[1] = Math.sin(t * 1.9 + 1) * 0.07;
      head[0] = Math.sin(t * 1.1) * 0.02 - 0.08 * (1 - busy);
      head[1] = Math.sin(t * 0.6) * 0.05;
      return;
    }
    if (ACTING[pose]) return ACTING[pose](t, extra);
    // Two waves, then a pause. Let the wrist settle before the arm comes down.
    if (wave > 0.001) {
      const phase = waveTime / 1.55;
      const gesture = phase < 1 ? Math.sin(phase * Math.PI) ** 2 : 0;
      armR[2] = wave * gesture * Math.sin(phase * Math.PI * 5) * 0.32;
      // The salute ends with a small nod. Relax the shoulder during the pause.
      const settle = ease(clamp((phase - 0.84) * 3)) * wave;
      armR[2] += settle * 1.98;
      armR[0] += settle * 0.34;
      back[2] += wave * gesture * 0.038;
      head[2] = -wave * gesture * 0.085;
      head[0] += wave * Math.sin(Math.PI * clamp((phase - 0.7) * 2)) * 0.105;
    } else if (pose === 'listen') {
      head[0] = Math.sin(t * 0.8) * 0.02;
      head[1] = Math.sin(t * 0.5) * 0.06;
    } else if (pose === 'stand') {
      // the weight goes slowly from one leg to the other
      const lean = Math.sin(t * 0.55);
      back[2] = lean * 0.025;
      head[2] = lean * -0.03;
      armR[2] = Math.sin(t * 1.05) * -0.02;
      armL[2] = Math.sin(t * 1.05) * 0.02;
    }
    if (gait < 0.002) return;
    // arms trail the legs a little, shoulders turn against the hips and the head stays level
    const swing = Math.sin(stride) * gait;
    // Shift the weight to the planted shoe before the opposite shoulder swings.
    hips.position.x = 0.39 * Math.cos(stride - 0.18) * gait;
    const trail = Math.sin(stride - 0.35) * gait;
    legR[0] += swing * 0.445;
    legL[0] -= swing * 0.445;
    armR[0] -= trail * 0.36;
    armL[0] += trail * 0.36;
    back[0] += (0.06 + Math.cos(stride * 2) * 0.012) * gait;
    back[1] += trail * 0.13;
    back[2] += swing * 0.035;
    head[0] -= 0.05 * gait;
    head[1] -= trail * 0.11;
    head[2] -= swing * 0.03;
  }

  return {
    root,
    joints,
    get pose() {
      return pose;
    },
    set pose(name) {
      const waving = name === 'wave' || name === 'hello';
      if (waving && pose !== name) waveTime = 0;
      pose = name;
    },
    /** Jump straight to the current pose, for hidden cuts. */
    snap() {
      for (const j of JOINTS) now[j] = [...POSES[pose][j]];
      hipHeight = POSES[pose].y0;
      gait = pose === 'walk' ? 1 : 0;
      hopping = false;
      landing = 1;
      wave = crouch = gaze.x = gaze.y = 0;
    },
    /** Move his feet to match the ground he covered. */
    typing,
    walked(distance) {
      // Limit the phase advance when a scroll jump moves the whole gallery in one frame.
      stride = (stride + Math.min(distance * 0.365, 0.68)) % (Math.PI * 2);
    },
    land() {
      if (!still) landing = 0;
    },
    // A short wind-up, then a ballistic arc. Use the same motion on the desk and the gallery floor.
    hop(age, height) {
      if (still || age < 0) return 0;
      const flight = clamp((age - 0.105) / 0.49);
      if (flight >= 1) {
        if (hopping) this.land();
        hopping = false;
        return 0;
      }
      hopping = true;
      crouch = Math.sin(Math.PI * clamp(age / 0.14));
      if (age > 0.065) pose = 'jump';
      return height * 4 * flight * (1 - flight);
    },
    prepare(amount) {
      crouch = amount;
    },
    // The scroll position controls the whole jump, so pausing or reversing never leaves him mid-pose.
    vault(phase) {
      pose = 'jump';
      vault = phase;
      crouch = 1 - ease(clamp(phase / 0.12));
    },
    /** -1 to 1 each way. */
    look(x, y) {
      gaze.tx = clamp(x, -1, 1);
      gaze.ty = clamp(y, -1, 1);
    },
    update(seconds, dt) {
      const t = seconds + beat;
      const target = POSES[pose];
      const inFlight = vault !== null;
      const takeOff = inFlight ? ease(clamp(vault / 0.34)) : 0;
      const touchDown = inFlight ? ease(clamp((vault - 0.66) / 0.34)) : 0;
      const k = 1 - Math.exp(-dt * 11);
      const legs = 1 - Math.exp(-dt * 17);
      const neckWeight = 1 - Math.exp(-dt * 8);
      // The torso moves before the head. Legs settle sooner so a landing plants both feet.
      for (const j of JOINTS) {
        const weight = j.startsWith('leg') ? legs : j === 'head' ? neckWeight : k;
        for (let i = 0; i < 3; i++) {
          now[j][i] = inFlight
            ? mix(mix(POSES.listen[j][i], POSES.jump[j][i], takeOff), STAND[j][i], touchDown)
            : mix(now[j][i], target[j][i], weight);
        }
      }
      hipHeight = inFlight ? mix(SEAT, FEET, ease(vault)) : mix(hipHeight, target.y0, k);
      const reach = inFlight ? Math.sin(vault * Math.PI) : 0;
      vault = null;
      gait = mix(gait, pose === 'walk' ? 1 : 0, k);
      wave = mix(wave, pose === 'wave' || pose === 'hello' ? 1 : 0, k);
      if (!still) waveTime += dt;
      landing = Math.min(1, landing + dt);
      const rebound = Math.sin(landing * 22) * Math.exp(-landing * 9);
      life(t);
      extra.spine[0] += crouch * 0.19 + rebound * 0.1;
      // Lead with one knee over the desk, then let the hands follow the landing.
      extra.legR[0] -= reach * 0.32;
      extra.legL[0] += reach * 0.18;
      extra.armR[2] -= reach * 0.21;
      extra.armL[2] -= reach * 0.16;
      extra.head[0] += rebound * 0.18 - crouch * 0.12;
      extra.armR[0] -= rebound * 0.34;
      extra.armL[0] -= rebound * 0.34;
      extra.armR[0] += crouch * 0.32;
      extra.armL[0] += crouch * 0.32;
      for (const j of JOINTS) {
        const [a, b, c] = now[j];
        const e = extra[j];
        joints[j].rotation.set(a + e[0], b + e[1], c + e[2]);
      }
      // The shoe sticks out further at the toe. Plant the supporting foot and only lift the passing one.
      const pass = Math.cos(stride);
      const rise = pass * pass * gait * 1.15;
      joints.legR.position.y = -0.6 * U + (pass < 0 ? rise : 0);
      joints.legL.position.y = -0.6 * U + (pass > 0 ? rise : 0);
      const angle = (pass < 0 ? -1 : 1) * Math.sin(stride) * gait * 0.445;
      const sole = U * (5.5 * (Math.cos(angle) - 1) + (angle < 0 ? -1.5 : 2.5) * Math.sin(angle));
      hips.position.y = hipHeight + sole + rise * 0.24;
      const breath = clamp(1 + Math.sin(t * 2.1) * 0.006 - rebound * 0.07 - crouch * 0.045, 0.95, 1.05);
      const width = 1 / Math.sqrt(breath);
      body.scale.set(width, breath, width);
      crouch = 0;

      const g = 1 - Math.exp(-dt * 7);
      gaze.x = mix(gaze.x, gaze.tx, g);
      gaze.y = mix(gaze.y, gaze.ty, g);
      neck.rotation.y += gaze.x * 0.75;
      neck.rotation.x -= gaze.y * 0.22;

      if (t > blinkAt + 0.13) blinkAt = t + 1.6 + Math.random() * 3.2;
      const blink = still ? 0 : Math.sin(Math.PI * clamp((t - blinkAt) / 0.13));
      face.eyes.forEach((eye, i) => {
        eye.scale.y = 1 - 0.9 * blink;
        eye.position.x = (i ? 3 : -3) * U + mix(gaze.x, gaze.tx, 0.65) * 0.5;
        eye.position.y = 5.5 * U + gaze.y * 0.3;
      });
      hold(pose);
      face.smile.visible = HAPPY.has(pose);
      face.mouth.visible = !face.smile.visible;
    },
  };
}
