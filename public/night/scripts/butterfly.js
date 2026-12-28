/* The butterfly. Its flight is worked out by a small Blood program (native/blood-butterfly). */
import { flat, sculpt, slab } from './voxel.js';
import { still } from './util.js';

const T = window.THREE;
const WING = [
  '...1.....11.',
  '.1..1..11111',
  '1....1111111',
  '1..111112211',
  '1.1111122211',
  '111111112211',
  '1111111111..',
  '1..11111111.',
  '1...1122111.',
  '1....11111..',
  '......111...',
];

/** Move `pos` towards a target like a weight on a spring. JavaScript first, Blood once it has loaded. */
function createFlight(pos, speed) {
  let step = (target, dt) => {
    for (let i = 0; i < 3; i++) {
      speed[i] += ((target[i] - pos[i]) * 15 - speed[i] * 6.2) * dt;
      pos[i] += speed[i] * dt;
    }
  };
  (async () => {
    try {
      const file = await fetch('wasm/butterfly.wasm');
      const { instance } = await WebAssembly.instantiate(await file.arrayBuffer(), {});
      const blood = instance.exports;
      blood.__wasm_call_ctors?.();
      const at = blood.blood_alloc(16, 16) >>> 0;
      if (!at) throw new Error('no memory');
      // the program flies two axes at a time, so depth goes round with itself
      const fly = (i, j, target, dt) => {
        new Float32Array(blood.memory.buffer, at, 4).set([pos[i], pos[j], speed[i], speed[j]]);
        blood.butterfly_fly(at, 4, target[i], target[j], dt);
        [pos[i], pos[j], speed[i], speed[j]] = new Float32Array(blood.memory.buffer, at, 4);
      };
      step = (target, dt) => {
        fly(0, 1, target, dt);
        fly(2, 2, target, dt);
      };
      document.documentElement.dataset.butterfly = 'blood';
    } catch {
      document.documentElement.dataset.butterfly = 'js';
    }
  })();
  return (target, dt) => step(target, dt);
}

export function createButterfly() {
  const paint = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.6,
    emissive: '#ff4a3d',
    emissiveIntensity: 0.4,
  });
  const wing = (side) => {
    const mesh = sculpt(
      (set) => {
        WING.forEach((row, y) =>
          [...row].forEach((c, x) => {
            if (c !== '.' && x) set(side * x, 0, y - 5, c === '2' ? '#fff3e2' : '#ff5a45');
          }),
        );
      },
      paint,
      0.42,
    );
    mesh.castShadow = mesh.receiveShadow = false;
    return mesh;
  };
  const group = new T.Group();
  const left = wing(1);
  const right = wing(-1);
  const body = slab(0.5, 0.6, 4.4, flat('#1a1420'), 0, 0, 0);
  body.castShadow = false;
  group.add(left, right, body);

  const pos = [0, 0, 0];
  const speed = [0, 0, 0];
  const fly = createFlight(pos, speed);
  const aim = new T.Vector3();
  let started = false;

  return {
    group,
    /** Go straight to the next spot instead of flying there, for hidden cuts. */
    jump() {
      started = false;
      speed.fill(0);
    },
    /** x and y are where it should be in the picture (0 to 1), so it never sits on a menu or gets cut off. */
    update(t, dt, cam, { x, y, far, size, resting = false, facing = 1 }) {
      cam.updateMatrixWorld();
      cam.updateProjectionMatrix();
      // Keep the full wingspan visible, including on tall screens and after rotation.
      const margin = Math.min(0.16, (size * 6.5) / (far * Math.tan(cam.fov * Math.PI / 360) * 2));
      const side = Math.min(0.28, margin / cam.aspect);
      x = Math.min(1 - side, Math.max(side, x));
      y = Math.min(1 - margin, Math.max(margin, y));
      aim
        .set(x * 2 - 1, 1 - y * 2, 0.5)
        .unproject(cam)
        .sub(cam.position)
        .normalize()
        .multiplyScalar(far)
        .add(cam.position);
      const target = aim.toArray();
      if (still || !started) {
        started = true;
        target.forEach((v, i) => (pos[i] = v));
        group.scale.setScalar(size);
      } else {
        fly(target, Math.min(dt, 0.033));
      }
      const calm = resting && Math.hypot(...speed) < 12;
      const beat = Math.abs(Math.sin(t * (calm ? 2.2 : 9))) * 0.9 + 0.15;
      left.rotation.z = beat;
      right.rotation.z = -beat;
      group.position.fromArray(pos);
      // The flight has inertia in world space. A quick camera move can overtake it.
      const projected = aim.copy(group.position).project(cam);
      const limitX = 1 - side * 2;
      const limitY = 1 - margin * 2;
      if (Math.abs(projected.x) > limitX || Math.abs(projected.y) > limitY) {
        projected.x = Math.min(limitX, Math.max(-limitX, projected.x));
        projected.y = Math.min(limitY, Math.max(-limitY, projected.y));
        group.position.copy(projected.unproject(cam));
      }
      group.rotation.set(resting ? 1 : 0.9 * facing, Math.sin(t * 0.7) * (resting ? 0.2 : 0.8), 0);
      group.scale.setScalar(group.scale.x + (size - group.scale.x) * (1 - Math.exp(-dt * 3)));
    },
  };
}
