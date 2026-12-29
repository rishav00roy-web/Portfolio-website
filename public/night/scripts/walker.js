/* Lets him potter about a strip of floor: he follows a mouse, or wanders on his own. */
import { clamp, mix, pointer, still } from './util.js';

const TOP_SPEED = 18;
/** What he does with himself while he stands: [pose, seconds]. He never does the same thing twice running. */
const FIDGETS = [
  ['scratch', 1.5],
  ['think', 2.6],
  ['stretch', 2.2],
  ['wave', 1.8],
];

export function createWalker(me, x) {
  const him = { x, yaw: 0, speed: 0, goal: x, rest: 1.2, fidget: null, until: 0, nextAt: 4 };
  let lastFidget = 3;
  let calmSince = 0;

  function chooseGoal(t, dt, lo, hi) {
    const led = t - pointer.movedAt < 2.5;
    if (led) {
      const wish = clamp(lo + (pointer.x + 0.25) * 0.8 * (hi - lo), lo, hi);
      if (Math.abs(wish - him.x) > 4 || him.speed) him.goal = wish;
      him.rest = 1.6;
    } else if (Math.abs(him.goal - him.x) < 0.5) {
      him.rest -= dt;
      if (him.rest < 0) {
        const near = Math.random() * (hi - lo) * 0.3;
        him.goal = him.x > (lo + hi) / 2 ? lo + near : hi - near;
        him.rest = 2.4 + Math.random() * 2;
      }
    }
    return led;
  }

  /** `mood` holds him still in a pose, for example while a button is hovered. */
  him.roam = (t, dt, lo, hi, mood) => {
    if (still) {
      him.x = (lo + hi) / 2;
      me.pose = 'wave';
      return;
    }
    // A rotation can put the previous walking strip entirely outside the frame.
    him.x = clamp(him.x, lo, hi);
    const led = mood ? false : chooseGoal(t, dt, lo, hi);
    if (mood) him.goal = him.x;
    him.goal = clamp(him.goal, lo, hi);

    const gap = him.goal - him.x;
    const wanted = Math.abs(gap) < 0.4 ? 0 : Math.sign(gap) * Math.min(TOP_SPEED, Math.sqrt(Math.abs(gap) * 66));
    him.speed = mix(him.speed, wanted, 1 - Math.exp(-dt * 9));
    if (!wanted && Math.abs(him.speed) < 0.5) him.speed = 0;
    const before = him.x;
    him.x = clamp(him.x + clamp(him.speed * dt, -Math.abs(gap), Math.abs(gap)), lo, hi);
    me.walked(Math.abs(him.x - before));

    const going = Math.abs(him.speed) > 2.2;
    him.yaw = mix(him.yaw, going ? Math.sign(him.speed) * 1.12 : 0, 1 - Math.exp(-dt * 8));
    if (going) {
      me.pose = 'walk';
      calmSince = t;
      him.fidget = null;
    }
    else {
      if (mood || led) calmSince = t;
      // left alone for a while, he finds something to do
      if (!mood && !led && t > him.nextAt && t - calmSince > 0.7) {
        lastFidget = (lastFidget + 1 + Math.floor(Math.random() * (FIDGETS.length - 1))) % FIDGETS.length;
        const [pose, seconds] = FIDGETS[lastFidget];
        him.fidget = pose;
        him.until = t + seconds;
        him.rest = Math.max(him.rest, seconds + 0.5);
        him.nextAt = him.until + 3 + Math.random() * 4;
      }
      if (t > him.until || mood || led) him.fidget = null;
      me.pose = mood || him.fidget || (him.rest > 3 && !led ? 'wave' : 'stand');
    }
  };

  him.placeAt = (where, rest) => {
    him.x = him.goal = where;
    him.speed = him.yaw = 0;
    him.rest = rest;
  };
  return him;
}
