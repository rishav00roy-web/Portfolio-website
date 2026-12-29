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
const shadow = new T.OrthographicCamera();
for (const x of [-1,1]) for (const y of [-1,1]) for (const z of [-1,0,1]) {
  const direction = new T.Vector3(x,y,z);
  shadow.position.copy(direction).transformDirection(mesh.matrixWorld).multiplyScalar(100);
  shadow.lookAt(0,0,0);
  shadow.updateMatrixWorld();
  for (const side of [T.FrontSide, T.BackSide, T.DoubleSide]) {
    mesh.onBeforeShadow(null, mesh, camera, shadow, g, { side });
    const { start, count } = g.drawRange;
    const submitted = Array.from(g.index.array.subarray(start, start+count));
    const sign = side === T.BackSide ? -1 : 1;
    const expected = original.filter(i => !z || side === T.DoubleSide ||
      new T.Vector3().fromBufferAttribute(g.attributes.normal,i).dot(direction)*sign > 0);
    assert.deepEqual(submitted.sort(), expected.sort());
    mesh.onAfterShadow();
    assert.equal(g.drawRange.start, 0);
    assert.equal(g.drawRange.count, full);
  }
}
mesh.onBeforeShadow(null, mesh, camera, camera, g, mesh.material);
assert.equal(g.drawRange.count, full);
console.log('Verified eight camera corners, close passes, shadow sides, fallback and range restoration.');
