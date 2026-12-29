/* What the four of them act out under each screen in the Atelier. Every scene is about what that site
   does. Places are counted from the middle of the group: x, z and which way they face (0 is towards us).
   The cast is always Rishav, Geizel, Alim, Ashutosh.
   `play(i, t)` gives a pose (person.js) and what to look at: another player, 'screen' or 'us'. */
import { clamp, follow } from './util.js';

const [RISHAV, GEIZEL, ALIM, ASHUTOSH] = [0, 1, 2, 3];

export const SCENES = {
  // Three dealers go for the same pickup. One gets it, and the other two take it well.
  abondhu: {
    places: [[29, 1, -0.95], [7, 0, 0.5], [-11, 2, 0.35], [-29, 0, 0.6]],
    play(i, t) {
      const beat = t % 6;
      const winner = 1 + (Math.floor(t / 6) % 3);
      if (i === RISHAV) return beat < 2.6 ? ['think', 1 + (Math.floor(t * 1.4) % 3)] : ['point', winner];
      if (beat < 0.3 * i || beat > 5.3) return ['stand', RISHAV];
      if (beat < 2.6) return ['raise', RISHAV];
      return i === winner ? ['cheer', 'us'] : ['stand', winner];
    },
  },
  // Who answers next: two people on calls, and Rishav comparing the ways to do it.
  arcaven: {
    places: [[28, 0, -1.9], [9, 2, 0.45], [-29, 1, 0.9], [-10, 0, -0.4]],
    play(i, t) {
      if (i === RISHAV) return [t % 9 < 5 ? 'think' : 'point', 'screen'];
      const talking = Math.floor(t / 3) % 3 === i % 3;
      return i === ALIM ? ['stand', talking ? ASHUTOSH : 'screen'] : ['phone', talking ? 'us' : ALIM];
    },
  },
  // The reporter brings a story in; the editor reads it and sends it back with a note.
  sj24: {
    places: [[-29, 0, 1.5], [-11, 2, -1.35], [11, 1, 0.7], [29, 0, -1.2]],
    play(i, t) {
      const reading = t % 8 < 4.6;
      if (i === RISHAV) return reading ? ['note', 'paper'] : ['point', GEIZEL];
      if (i === GEIZEL) return reading ? ['think', RISHAV] : ['stand', RISHAV];
      if (i === ALIM) return ['note', t % 5 < 3.6 ? 'paper' : ASHUTOSH];
      return ['phone', t % 7 < 5 ? 'screen' : ALIM];
    },
  },
  // Quiet: a line, palms together, a little apart from each other.
  rkpm: {
    places: [[9, 3, 2.45], [28, 0, -2.3], [-10, 3, -2.45], [-29, 0, 2.3]],
    play: () => ['palms', 'screen'],
  },
  // A talent search: one of them performs and the rest are the judges.
  spects: {
    places: [[-29, 1, 1.35], [29, 2, -1.25], [-11, -2, 1.05], [10, 5, 0.1]],
    play(i, t) {
      const done = t % 10 > 7;
      if (i === ASHUTOSH) return done ? ['cheer', 'us'] : ['sing', 'us'];
      return done ? ['clap', ASHUTOSH] : [i === GEIZEL ? 'think' : 'stand', ASHUTOSH];
    },
  },
  // Every project gets its own film: one frames the shot, two are in it.
  lios: {
    places: [[-28, 4, 1.45], [12, 0, -0.75], [30, 0, -0.95], [-9, -3, 0.9]],
    play(i, t) {
      if (i === RISHAV) return ['frame', GEIZEL];
      if (i === ASHUTOSH) return ['note', t % 6 < 4 ? 'paper' : GEIZEL];
      const take = Math.floor(t / 3.2) % 3;
      return [[['wave', 'point'], ['cheer', 'stand'], ['stand', 'wave']][take][i - 1], RISHAV];
    },
  },
  // A lesson: hands go up, and somebody gets to answer.
  iskul: {
    places: [[29, -1, -0.7], [-29, 1, 1.15], [-11, 3, 1.05], [7, 1, 0.95]],
    play(i, t) {
      const beat = t % 7;
      const chosen = 1 + (Math.floor(t / 7) % 3);
      if (i === RISHAV) return beat < 3 ? ['point', 'us'] : ['stand', chosen];
      if (beat < 1.6 + i * 0.35) return ['stand', 'screen'];
      if (beat < 4) return ['raise', RISHAV];
      return i === chosen ? ['cheer', RISHAV] : ['stand', chosen];
    },
  },
};

/**
 * Walk somebody across the group to a new mark. The group itself follows the wall; this is only their place
 * in it, so a change of scene is a walk and never a jump. Returns how far to stand forward or back
 * meanwhile: whoever goes right passes in front of whoever goes left.
 */
export function crossTo(one, mark, dt, still) {
  if (still || one.mark === undefined) one.mark = mark;
  const left = mark - one.mark;
  one.mark += clamp(left * follow(4.5, dt), -72 * dt, 72 * dt);
  return Math.sign(left) * 9 * clamp((Math.abs(left) - 3) / 10);
}

/** Turn somebody's head towards a spot, as far as a neck goes. */
function lookTo(me, from, yaw, x, y, z) {
  const across = Math.hypot(x - from.x, z - from.z);
  let turn = Math.atan2(x - from.x, z - from.z) - yaw;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  me.look(clamp(turn / 0.95, -1, 1), (y - 28) / Math.max(12, across) / 0.7);
}

/** One player's turn in a scene. `cast` is everyone's { x, z }; `screenX` is where the screen hangs. */
export function perform(scene, i, t, me, yaw, cast, screenX, walking) {
  const [pose, target] = scene.play(i, t);
  if (!walking) me.pose = pose;
  if (target === 'screen') lookTo(me, cast[i], yaw, screenX, 58, -14);
  else if (target === 'us') lookTo(me, cast[i], yaw, screenX - 14, 40, 170);
  else if (target === 'paper') me.look(0, -1);
  else lookTo(me, cast[i], yaw, cast[target].x, 28, cast[target].z);
}
