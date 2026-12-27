/* Psunk, his AI, as a small robot on the desk. Its face is the same pixel face as the chat button. */
import { box, sculpt } from './voxel.js';
import { clamp, follow, mix, still } from './util.js';
import { FACE, paintFace } from './face.js';

const T = window.THREE;
const paint = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.42,
  metalness: 0.05,
});
const SHELL = '#efe9f8';
const SHADE = '#c9c2dd';
const DARK = '#15182f';
const LIME = '#d8ea3e';
const u = 0.5;

export function createBot() {
  const root = new T.Group();
  const body = new T.Group();
  const base = sculpt(
    (set) => {
      for (const s of [-1, 1])
        box(set, s * 5 - 1, s * 5 + 1, 0, 3, -5, 5, (x, y, z) => {
          if ((y === 0 || y === 3) && Math.abs(z) === 5) return null;
          return y > 0 && y < 3 && z % 3 === 0 ? '#5b628f' : DARK; // tracks
        });
      box(set, -3, 3, 2, 3, -3, 3, '#3a4070');
      box(set, -4, 4, 4, 8, -3, 3, (x, y, z) => {
        if (Math.abs(x) === 4 && Math.abs(z) === 3) return null;
        if (z === 3 && y === 6 && Math.abs(x) < 2) return LIME; // a lit badge
        return y === 4 ? SHADE : SHELL;
      });
      box(set, -1, 1, 9, 9, -1, 1, '#5b628f');
    },
    paint,
    u,
  );
  const head = new T.Group();
  head.add(
    sculpt(
      (set) => {
        box(set, -8, 8, 0, 11, -5, 5, (x, y, z) => {
          const ax = Math.abs(x);
          const edges = (ax === 8) + (y === 0 || y === 11) + (Math.abs(z) === 5);
          if (edges > 1) return null;
          if (z === 5) return ax < 8 && y > 0 && y < 11 ? DARK : SHELL;
          return y < 2 ? SHADE : SHELL;
        });
        for (const s of [-1, 1]) {
          box(set, s * 9, s * 9, 4, 7, -2, 1, '#ff5a45'); // ears
          set(s * 10, 5, 0, '#c33d38');
        }
        box(set, 3, 3, 12, 14, 0, 0, '#5b628f'); // aerial
      },
      paint,
      u,
    ),
  );
  const tip = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: LIME, toneMapped: false }));
  tip.position.set(3 * u, 15.2 * u, 0);
  const canvas = Object.assign(document.createElement('canvas'), {
    width: FACE.w,
    height: FACE.h,
  });
  const ink = canvas.getContext('2d');
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = map.minFilter = T.NearestFilter;
  map.generateMipmaps = false;
  const screen = new T.Mesh(new T.PlaneGeometry(7.2, 4.5), new T.MeshBasicMaterial({ map, toneMapped: false }));
  screen.position.set(0, 5.5 * u, 5.5 * u + 0.03);
  head.add(tip, screen);
  head.position.y = 9.6 * u;

  const arms = [-1, 1].map((s) => {
    const arm = sculpt((set) => box(set, 0, 0, -4, 0, -1, 0, (x, y) => (y === -4 ? '#ff5a45' : SHADE)), paint, u);
    arm.position.set(s * 5 * u, 8 * u, 0);
    body.add(arm);
    return arm;
  });
  body.add(base, head);
  root.add(body);

  let mood = 'idle';
  let key = '';
  let hopAt = -9;
  const gaze = { x: 0, y: 0 };
  addEventListener('psunk:mood', (e) => {
    if (e.detail === 'happy' || (mood === 'idle' && e.detail !== 'idle')) hopAt = performance.now() / 1000;
    mood = e.detail;
  });

  return {
    root,
    /** `look` is where the pointer is, -1 to 1 each way; `level` dims it with the room. */
    update(t, dt, look, level) {
      const k = follow(6, dt);
      gaze.x = mix(gaze.x, mood === 'think' ? Math.sin(t * 2.4) * 0.6 : look.x, k);
      gaze.y = mix(gaze.y, mood === 'think' ? 0.7 : look.y, k);
      head.rotation.set(-gaze.y * 0.18, gaze.x * 0.5, mood === 'think' ? Math.sin(t * 1.7) * 0.09 : 0);
      const hop = clamp((t - hopAt) / 0.42);
      body.position.y = still ? 0 : Math.sin(hop * Math.PI) * 2.6;
      const busy = mood === 'talk' ? Math.sin(t * 9) * 0.5 : Math.sin(t * 1.6) * 0.06;
      arms[0].rotation.z = -0.12 - Math.max(0, busy) - Math.sin(hop * Math.PI) * 1.6;
      arms[1].rotation.z = 0.12 + Math.max(0, -busy) + Math.sin(hop * Math.PI) * 1.6;
      tip.material.color.set(LIME).multiplyScalar(level * (mood === 'idle' ? 0.7 : 0.6 + 0.4 * Math.sin(t * 8)));
      screen.material.color.setScalar(level);
      const next = paintFace(ink, mood, t, gaze, key);
      if (next !== key) {
        key = next;
        map.needsUpdate = true;
      }
    },
  };
}
