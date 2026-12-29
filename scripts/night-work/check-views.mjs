// Run from the repository root. Exercise the same Three build as the portfolio.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const T = runInNewContext(readFileSync('public/night/vendor/three.min.js', 'utf8') + '; THREE', { console, AbortController, Int8Array, Float32Array });
globalThis.window = { THREE: T };
const { sculpt, box } = await import('../../public/night/scripts/voxel.js');
const mesh = sculpt(set => box(set, -5, 5, 0, 5, -4, 4, (x,y,z) =>
  x*y === z ? null : '#bc7566'), new T.MeshStandardMaterial());
mesh.rotation.set(0.3, -1, 0.2);
mesh.position.set(2,3,4);
mesh.scale.set(2,0.5,1);
mesh.updateMatrixWorld();
const camera = new T.PerspectiveCamera();
const g = mesh.geometry;
const full = g.drawRange.count;
const original = Array.from(g.index.array.subarray(0, full));
assert.equal(new Set(original).size, g.attributes.position.count);
for (const x of [-20, 20]) for (const y of [-20, 20]) for (const z of [-20, 20, 0]) {
  const eye = new T.Vector3(x,y,z);
  camera.position.copy(eye).applyMatrix4(mesh.matrixWorld);
  camera.updateMatrixWorld();
  mesh.onBeforeRender(null, null, camera, g, mesh.material);
  const { start, count } = g.drawRange;
  const submitted = Array.from(g.index.array.subarray(start, start+count));
  const expected = original.filter(i => !z || new T.Vector3().fromBufferAttribute(g.attributes.normal,i).dot(eye) > 0);
  assert.deepEqual(submitted.sort(), expected.sort());
  mesh.onAfterRender();
  assert.equal(g.drawRange.start, 0);
  assert.equal(g.drawRange.count, full);
}
console.log('All eight corners, four close passes and full shadow range verified.');
