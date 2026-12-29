// The desk blocks: Rust and the JavaScript fallback must place and colour every block the same way.
// Run from the repository root.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const T = runInNewContext(readFileSync('public/night/vendor/three.min.js', 'utf8') + '; THREE', { console, AbortController, Int8Array, Float32Array });
globalThis.window = { THREE: T };
globalThis.document = { documentElement: { classList: { contains: () => false }, dataset: {} } };
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
const { drawPlans, buildInJs } = await import('../../public/night/scripts/pile.js');

const { instance } = await WebAssembly.instantiate(readFileSync('public/night/wasm/blocks.wasm'));
const rust = instance.exports;
const { count, plan } = drawPlans();
const SETS = 9;
const PARTS = 14;
const joints = new Float32Array(SETS * PARTS * 12);
for (let j = 0; j < SETS * PARTS; j++) {
  const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(j * 0.31, j * 0.17, j * 0.07)).elements;
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) joints[j * 12 + c * 3 + r] = m[c * 4 + r];
  joints.set([Math.sin(j) * 4, j * 0.2, Math.cos(j) * 4], j * 12 + 9);
}
new Float32Array(rust.memory.buffer, rust.pile_plan(), plan.length).set(plan);
new Float32Array(rust.memory.buffer, rust.pile_joints(), joints.length).set(joints);
const placed = new Float32Array(rust.memory.buffer, rust.pile_places(), count * 16);
const painted = new Float32Array(rust.memory.buffer, rust.pile_paint(), count * 4);
const places = new Float32Array(count * 16);
const paint = new Float32Array(count * 4);
const build = buildInJs(count, plan, joints, places, paint);

// Rust uses its own short sine, so blocks in the air may differ by a hair. Without any spin or swirl
// in play (a block at rest) the two must agree almost exactly.
const worst = { rest: 0, air: 0 };
let checked = 0;
const compare = (a, b, when) => {
  for (let i = 0; i < a.length; i++) {
    assert.ok(Number.isFinite(b[i]));
    worst[when] = Math.max(worst[when], Math.abs(a[i] - b[i]));
    checked++;
  }
};
for (let a = 0; a < 7; a++)
  for (const k of [0, 0.13, 0.4, 0.5, 0.77, 1]) {
    build(a, a + 1, k, 2.2, 14, 0.8);
    rust.pile_build(count, a, a + 1, k, 2.2, 14, 0.8);
    compare(places, placed, k === 0 || k === 1 ? 'rest' : 'air');
    compare(paint, painted, 'rest'); // colours never spin
  }
assert.ok(worst.rest < 0.0001, 'At rest ' + worst.rest);
assert.ok(worst.air < 0.06, 'In the air ' + worst.air); // the desk is about 150 units wide

const time = (run) => {
  const start = performance.now();
  for (let i = 0; i < 3000; i++) run(i % 7, (i % 7) + 1, (i % 97) / 97);
  return ((performance.now() - start) / 3).toFixed(1);
};
console.log(`${count} blocks, ${checked} numbers: within ${worst.rest.toExponential(1)} at rest, ${worst.air.toExponential(1)} in the air`);
console.log(`microseconds a frame: Rust ${time((a, b, k) => rust.pile_build(count, a, b, k, 2.2, 14, 0.8))}, JavaScript ${time((a, b, k) => build(a, b, k, 2.2, 14, 0.8))}`);
