/* The butterfly. Its flight is worked out by a small Blood program (native/blood-butterfly). */
import { flat, slab } from './voxel.js';
import { still } from './util.js';

const T = window.THREE;
const WING = 'M0 .3C1 3.4 3.2 5.2 4.9 4.5 5.8 4 4.7 1.3 3.3 .4 4.6 -.4 4.2 -2.9 3 -3.9 1.8 -4.6 .9 -1.6 0 -.3Z';

/** Turn the outline above into a thin, soft-edged wing that lies flat. */
function traceWing() {
  const numbers = WING.match(/-?\d*\.?\d+/g).map(Number);
  const shape = new T.Shape();
  shape.moveTo(numbers[0], numbers[1]);
  for (let i = 2; i < numbers.length; i += 6) shape.bezierCurveTo(...numbers.slice(i, i + 6));
  const wing = new T.ExtrudeGeometry(shape, {
    depth: 0.06,
    curveSegments: 14,
    bevelThickness: 0.05,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  wing.rotateX(-Math.PI / 2).scale(0.84, 0.84, 0.84);
  return wing;
}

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
  const paint = flat('#ff5a45', { emissive: '#ff4a3d', emissiveIntensity: 0.4, side: T.DoubleSide });
  const cream = flat('#fff3e2', { emissive: '#ffb9a4', emissiveIntensity: 0.35 });
  const outline = traceWing();
  const wing = (side) => {
    const mesh = new T.Mesh(outline, paint);
    mesh.scale.x = side;
    // a pale spot on each half
    for (const [x, z, w, d] of [
      [3, -2.6, 0.52, 0.42],
      [2.25, 2.1, 0.42, 0.52],
    ]) {
      const spot = new T.Mesh(new T.SphereGeometry(1, 20, 12), cream);
      spot.scale.set(w, 0.14, d);
      spot.position.set(x, 0, z);
      mesh.add(spot);
    }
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
      group.rotation.set(resting ? 1 : 0.9 * facing, Math.sin(t * 0.7) * (resting ? 0.2 : 0.8), 0);
      group.scale.setScalar(group.scale.x + (size - group.scale.x) * (1 - Math.exp(-dt * 3)));
    },
  };
}
