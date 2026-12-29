/* How each project is filmed. The desk is one set; every project gets its own camera, its own place for
   the monitor, the pile (pile.js) and his chair, its own light, and something for him to do.

   Behind him the camera looks along +z, so the left of the picture is +x.
     from, at, fov   the camera; sx pushes the picture right to leave room for the words
     screen          the monitor: x, z, turn
     pile            the object on the desk: x, z, turn, size
     seat            his chair: x, z, turn (0 faces the monitor, 3.14 faces us)
     bot             Psunk: x, z, turn
     lamp            how strong each light is: room, daylight, screen, rim, wall
     act             his pose, and what he looks at: the screen, the pile or us
     change          how the monitor turns into this project (glass.js)
     tall            the same on a phone, where the monitor fills the width: camera offset, pile, seat */
import { glide, mix, span } from './util.js';

export const DIRECTION = {
  // The establishing shot: scrap lands on the scale and he checks the reading.
  abondhu: {
    from: [50, 62, -64], at: [1, 41, 30], fov: 36, sx: 0.16,
    screen: [0, 37, -0.04], pile: [28, 22, 0.5, 0.8], seat: [-25, 0, 0.35], bot: [-35, 22, 2.6],
    lamp: [1, 0.5, 1, 1, 1], act: ['type', 'pile'], change: 'tiles',
    tall: { shift: [14, 6], pile: [13, 15, 0.3, 0.6], seat: [-39, 0, 0.5] },
  },
  // Someone always answers: he has rolled back and turned round, headset on, mid-call.
  arcaven: {
    from: [2, 50, -78], at: [-9, 40, 30], fov: 38, sx: 0.175,
    screen: [9, 38, 0.14], pile: [-15, 20, 0.05, 0.66], seat: [-41, 13, 2.65], bot: [24, 24, 3.0],
    lamp: [1.15, 0.9, 1, 1.1, 1.1], act: ['call', 'us'], change: 'daybreak',
    tall: { shift: [-10, 4], pile: [-8, 14, 0, 0.52], seat: [-40, 4, 2.4] },
  },
  // The deadline: low, close and fast, with papers coming off the press past the lens.
  sj24: {
    from: [41, 42, -42], at: [-2, 43, 30], fov: 44, sx: 0.16,
    screen: [2, 37, -0.1], pile: [27, 22, 0.55, 0.74], seat: [-28, 2, 0.2], bot: [-33, 30, 2.6],
    lamp: [1.1, 1.05, 0.55, 1, 0.9], act: ['rush', 'screen'], change: 'press',
    tall: { shift: [12, -7], pile: [11, 15, 0.35, 0.54], seat: [-38, 1, 0.1] },
  },
  // The tape is playing. He has pushed back from the desk to listen.
  pheonix: {
    from: [12, 37, -78], at: [-9, 39, 30], fov: 38, sx: 0.17,
    screen: [7, 38, 0.06], pile: [19, 16, 0.1, 0.66], seat: [-37, 12, 2.45], bot: [-17, 32, 3.1],
    lamp: [0.85, 0.8, 1.25, 1.5, 1.5], act: ['vibe', 'pile'], change: 'embers',
    tall: { shift: [4, -9], pile: [-2, 14, -0.1, 0.56], seat: [-39, 4, 2.2] },
  },
  // Quiet. The camera is high and slow, the lamps light the room, and he stops typing.
  rkpm: {
    from: [34, 74, -72], at: [0, 40, 29], fov: 34, sx: 0.155,
    screen: [1, 38, -0.05], pile: [26, 21, 0.32, 0.84], seat: [-33, -3, 0.95], bot: [-36, 24, 2.2],
    lamp: [0.62, 0.35, 0.8, 0.7, 0.75], act: ['namaste', 'pile'], change: 'lamp',
    tall: { shift: [3, 14], pile: [10, 15, 0.15, 0.58], seat: [-41, -2, 0.7] },
  },
  // Sorting: looking down on the board while he moves the cards.
  jobs: {
    from: [36, 88, -56], at: [0, 38, 27], fov: 37, sx: 0.155,
    screen: [2, 38, -0.08], pile: [27, 21, 0.42, 0.8], seat: [-27, -1, 0.55], bot: [3, 25, 2.8],
    lamp: [1.25, 0.9, 0.9, 0.9, 1], act: ['sort', 'pile'], change: 'columns',
    tall: { shift: [12, 18], pile: [12, 15, 0.3, 0.56], seat: [-39, 0, 0.5] },
  },
  // The rest of the drive.
  list: {
    from: [48, 66, -58], at: [0, 42, 32], fov: 36, sx: 0.15,
    screen: [1, 37, 0], pile: [28, 24, 0.45, 0.66], seat: [-25, 1, 0.1], bot: [11, 27, 2.75],
    lamp: [1, 0.5, 1, 1, 1], act: ['type', 'screen'], change: 'read',
    tall: { shift: [6, 4], pile: [13, 15, 0.3, 0.52], seat: [-40, 1, 0] },
  },
};

const LISTS = ['from', 'at', 'screen', 'pile', 'seat', 'bot', 'lamp'];

/** One project's settings, with the phone's in place of the desktop's when `tall`. */
function plan(name, tall) {
  const shot = DIRECTION[name] ?? DIRECTION.list;
  return tall ? { ...shot, pile: shot.tall.pile, seat: shot.tall.seat } : shot;
}

/**
 * Where everything is between two projects. `k` runs 0 to 1 with the scroll, and holds still for a while
 * at each end so a project can be read. The chair, the camera and the monitor set off one after another.
 */
export function createDirection() {
  const out = Object.fromEntries(LISTS.map((key) => [key, [...DIRECTION.abondhu[key]]]));
  out.shift = [0, 0];
  const timing = {
    seat: [0.12, 0.74],
    screen: [0.18, 0.8],
    pile: [0.2, 0.72],
    bot: [0.24, 0.94],
    lamp: [0.2, 0.8],
    from: [0.14, 0.9],
    at: [0.12, 0.84],
  };
  return {
    out,
    update(before, after, k, tall) {
      const a = plan(before, tall);
      const b = plan(after, tall);
      for (const key of LISTS) {
        const e = glide(span(k, ...timing[key]));
        for (let i = 0; i < a[key].length; i++) out[key][i] = mix(a[key][i], b[key][i], e);
      }
      const e = glide(span(k, ...timing.from));
      out.fov = mix(a.fov, b.fov, e);
      out.sx = mix(a.sx, b.sx, e);
      for (const i of [0, 1]) out.shift[i] = mix(a.tall.shift[i], b.tall.shift[i], e);
      /** 0 while a project holds, 1 halfway through a change. */
      out.between = Math.sin(Math.PI * glide(span(k, 0.1, 0.9)));
      return out;
    },
  };
}
