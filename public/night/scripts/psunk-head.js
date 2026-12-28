/* Psunk's head, built from real blocks in CSS: the same shape as the robot on the desk, sharp at any size.
   Sizes are in his own pixels (--u); y counts up from the middle of the head. */
import { FACE, paintFace } from './face.js';
import { spring } from './spring.js';
import { still } from './util.js';

const SIDES = ['front', 'left', 'right', 'top', 'under'];
const PARTS = [
  // paint, x, y, z, width, height, depth
  ['shell', 0, 0, 0, 17, 12, 10],
  ['glass', 0, 0, 5.05, 14.4, 9.4, 0.5],
  ['coral', -9.4, 0, -0.5, 1.8, 4.6, 4.6],
  ['coral', 9.4, 0, -0.5, 1.8, 4.6, 4.6],
  ['steel', 3.5, 7.3, 0, 1, 2.6, 1],
  ['lime', 3.5, 9.4, 0, 2, 2, 2],
];
const px = (n) => `calc(var(--u) * ${n})`;

function block([paint, x, y, z, w, h, d]) {
  const part = document.createElement('span');
  part.className = `block ${paint}`;
  part.style.transform = `translate3d(${px(x)}, ${px(-y)}, ${px(z)})`;
  const faces = {
    front: [w, h, `translateZ(${px(d / 2)})`],
    left: [d, h, `rotateY(-90deg) translateZ(${px(w / 2)})`],
    right: [d, h, `rotateY(90deg) translateZ(${px(w / 2)})`],
    top: [w, d, `rotateX(90deg) translateZ(${px(h / 2)})`],
    under: [w, d, `rotateX(-90deg) translateZ(${px(h / 2)})`],
  };
  for (const side of SIDES) {
    const [wide, tall, place] = faces[side];
    const face = document.createElement('i');
    face.className = side;
    face.style.cssText = `width:${px(wide)};height:${px(tall)};margin:${px(-tall / 2)} 0 0 ${px(-wide / 2)};transform:${place}`;
    part.append(face);
  }
  return part;
}

/** `feeling()` gives his mood and where he looks. `rest` is how far he is turned when nothing is going on. */
export function createHead(feeling, rest = -0.42) {
  const root = document.createElement('span');
  root.className = 'psunk-head';
  root.setAttribute('aria-hidden', 'true');
  const turn = document.createElement('span');
  turn.className = 'psunk-turn';
  turn.append(...PARTS.map(block));
  const canvas = Object.assign(document.createElement('canvas'), { width: FACE.w, height: FACE.h });
  turn.append(canvas);
  root.append(turn);

  const ink = canvas.getContext('2d');
  let key = '';
  const angles = [rest, 0.2];
  const aim = still ? null : spring(angles, [0, 0], 'gaze');
  let before = 0;
  let onScreen = true;
  const draw = (now) => {
    const t = now / 1000;
    const dt = Math.min(0.1, t - before);
    before = t;
    const { mood, gaze } = feeling();
    const think = mood === 'think';
    const target = [
      think ? Math.sin(t * 2.6) * 0.5 : rest + gaze.x * 0.55 + Math.sin(t * 0.7) * 0.07,
      think ? 0.34 : 0.2 + gaze.y * 0.3,
    ];
    // Give the eyes a head start. Substep long frames so the head settles consistently.
    if (aim) {
      const steps = Math.ceil(dt / 0.016);
      for (let i = 0; i < steps; i++) aim(target, (2 * dt) / steps);
    }
    const [yaw, pitch] = still ? target : angles;
    const nod = mood === 'talk' ? Math.sin(t * 9) * 0.05 : 0;
    const tilt = think ? Math.sin(t * 1.7) * 0.08 : 0;
    turn.style.transform = `rotateX(${(-pitch + nod).toFixed(3)}rad) rotateY(${yaw.toFixed(3)}rad) rotateZ(${tilt.toFixed(3)}rad)`;
    key = paintFace(ink, mood, t, gaze, key);
  };
  if (still) {
    draw(1000);
    addEventListener('psunk:mood', () => setTimeout(() => draw(1000)));
    return root;
  }
  const loop = (now) => {
    if (!onScreen) return;
    draw(now);
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([seen]) => {
    const was = onScreen;
    onScreen = seen.isIntersecting;
    if (onScreen && !was) requestAnimationFrame(loop);
  }).observe(root);
  requestAnimationFrame(loop);
  return root;
}
