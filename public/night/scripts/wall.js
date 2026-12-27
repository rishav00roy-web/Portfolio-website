/* The wall that comes apart. Rust works out where every block is (native/rust-blocks). */
import { rnd } from './voxel.js';
import { clamp, ease } from './util.js';

const T = window.THREE;
const BLOCK = 12;
const EMBER = new T.Color('#6a4a9a');
const CENTRE_Y = 46; // where the break starts
const fraction = (v) => v - Math.floor(v);

/** The same sums as the Rust version, in case it cannot load. */
function scatterInJs(resting, count, matrices) {
  const block = new T.Object3D();
  return (open, t) => {
    for (let i = 0; i < count; i++) {
      const x = resting[i * 3];
      const y = resting[i * 3 + 1];
      const z = resting[i * 3 + 2];
      const a = fraction(i * 0.618034 + 0.371);
      const b = fraction(i * 0.618034 + 0.742);
      const c = fraction(i * 0.618034 + 1.113);
      const dy = y - CENTRE_Y;
      const wait = Math.min(0.55, (x * x + dy * dy) * 0.000035) + a * 0.2;
      const e = ease(clamp(open * 1.75 - wait));
      const turn = e * (2 + b * 5);
      block.position.set(
        x + x * e * (0.7 + a * 1.3) + Math.sin(t * 0.3 + a * 6) * e * 2,
        y + dy * e * (0.5 + b) + e * (30 + c * 60) + Math.sin(t * 0.4 + b * 6) * e * 2,
        z - e * (60 + c * 190),
      );
      block.rotation.set(turn * (0.4 + c), turn, 0);
      block.scale.setScalar(1 - e * (0.45 + 0.35 * c));
      block.updateMatrix();
      block.matrix.toArray(matrices, i * 16);
    }
  };
}

export function createWall(material) {
  const resting = [];
  for (let row = 0; row < 14; row++) {
    for (let col = -28; col <= 24; col++) {
      const x = col * BLOCK + (row % 2 ? BLOCK / 2 : 0);
      const y = row * BLOCK + BLOCK / 2;
      const isWindow = x > 8 && x < 82 && y > 34 && y < 86;
      if (!isWindow) resting.push(x, y, -68 - rnd(col, row, 5) * 1.6);
    }
  }
  const count = resting.length / 3;
  const mesh = new T.InstancedMesh(new T.BoxGeometry(BLOCK + 0.02, BLOCK + 0.02, BLOCK), material, count);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const tone = new T.Color();
  for (let i = 0; i < count; i++) mesh.setColorAt(i, tone.setHSL(0.64, 0.32, 0.4 + rnd(i, 1, 1) * 0.1));

  const matrices = mesh.instanceMatrix.array;
  let scatter = scatterInJs(resting, count, matrices);
  let drawn = -1;
  (async () => {
    try {
      const file = await fetch('wasm/blocks.wasm');
      const { instance } = await WebAssembly.instantiate(await file.arrayBuffer(), {});
      const rust = instance.exports;
      new Float32Array(rust.memory.buffer, rust.rest(), count * 3).set(resting);
      scatter = (open, t) => {
        rust.scatter(count, open, 0, CENTRE_Y, t);
        matrices.set(new Float32Array(rust.memory.buffer, rust.out(), count * 16));
      };
      drawn = -1;
      document.documentElement.dataset.wall = 'rust';
    } catch {
      document.documentElement.dataset.wall = 'js';
    }
  })();

  return {
    mesh,
    /** 0 is a solid wall, 1 is gone. */
    open(amount, t, drifting) {
      if (Math.abs(amount - drawn) < 0.0004 && !(amount > 0 && drifting)) return;
      scatter(amount, t);
      // sunset light on the loose blocks, so they read against the sky
      material.emissive.copy(EMBER).multiplyScalar(ease(clamp(amount * 3)) * 0.16);
      mesh.instanceMatrix.needsUpdate = true;
      drawn = amount;
    },
  };
}
