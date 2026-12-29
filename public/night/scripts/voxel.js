/* Voxel tools: cubes in, one tidy mesh out. */
const T = window.THREE;

export { rnd } from './noise.js';
import { rnd } from './noise.js';

/* cubes to one mesh: hidden faces dropped, corners darkened where cubes meet */
const FACES = [
  [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  [
    [-1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ],
  [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ],
  [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
  ],
  [
    [0, 0, -1],
    [0, 1, 0],
    [1, 0, 0],
  ],
];
/** One number for each spot in the grid; much quicker to look up than text. */
const spot = (x, y, z) => ((x + 512) << 20) | ((y + 512) << 10) | (z + 512);

// Reuse the 24 corner offsets instead of allocating helper closures per vertex.
const offset = ([x,y,z]) => x * 1048576 + y * 1024 + z;
const corners = FACES.map(([n, u, v]) => ({
  n, neighbor: offset(n),
  points: [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t]) => ({
    side: offset(u)*s, edge: offset(v)*t, delta: n.map((axis,i) => (axis + u[i]*s + v[i]*t)*0.5),
  })),
}));

// Each triplet starting at 0..5, 7 or 10 covers one camera octant.
// The first six runs contain every face once, used for closeups and fallback passes.
// Sharing runs keeps the index smaller than eight independent copies.
const runs = [0,2,4,1,3,5,0,2,1,5,0,3,4];
const octantStart = [3,4,7,5,2,10,1,0];

function prepareViews(mesh, starts) {
  const g = mesh.geometry;
  const full = g.index.array.length;
  const indices = new g.index.array.constructor(starts.at(-1));
  indices.set(g.index.array);
  for (let i = 6; i < runs.length; i++) {
    const original = runs.indexOf(runs[i]);
    indices.copyWithin(starts[i], starts[original], starts[original+1]);
  }
  g.setIndex(new T.BufferAttribute(indices, 1));
  g.setDrawRange(0, full);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  const eye = new T.Vector3();
  const inverse = new T.Matrix4();
  const select = (x,y,z) => {
    const start = octantStart[+x + 2*y + 4*z];
    g.setDrawRange(starts[start], starts[start+3] - starts[start]);
  };
  mesh.onBeforeRender = (_, scene, camera, geometry, material) => {
    if (!camera.isPerspectiveCamera || material.side !== T.FrontSide) return;
    eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inverse.copy(mesh.matrixWorld).invert());
    if ((eye.x >= min.x && eye.x <= max.x) ||
        (eye.y >= min.y && eye.y <= max.y) ||
        (eye.z >= min.z && eye.z <= max.z)) return;
    select(eye.x > max.x, eye.y > max.y, eye.z > max.z);
  };
  // A directional light sees parallel rays. Use the actual depth pass side
  // because Three normally flips the material for the shadow map.
  mesh.onBeforeShadow = (_, object, camera, shadowCamera, geometry, depth) => {
    if (!shadowCamera.isOrthographicCamera || depth.side === T.DoubleSide) return;
    eye.setFromMatrixColumn(shadowCamera.matrixWorld, 2)
      .transformDirection(inverse.copy(mesh.matrixWorld).invert());
    if (Math.min(Math.abs(eye.x), Math.abs(eye.y), Math.abs(eye.z)) < 1e-5) return;
    if (depth.side === T.BackSide) eye.negate();
    select(eye.x > 0, eye.y > 0, eye.z > 0);
  };
  mesh.onAfterShadow = mesh.onAfterRender = () => g.setDrawRange(0, full);
}

export function sculpt(fill, material, size = 1) {
  const map = new Map();
  fill((x, y, z, c) => (c ? map.set(spot(x, y, z), [x, y, z, c]) : map.delete(spot(x, y, z))));
  // Count exposed faces once so the buffers we fill can go straight to WebGL.
  const masks = new Uint8Array(map.size);
  const lengths = [0,0,0,0,0,0];
  let count = 0, cell = 0;
  for (const key of map.keys()) {
    for (let i = 0; i < corners.length; i++) {
      if (map.has(key + corners[i].neighbor)) continue;
      masks[cell] |= 1 << i;
      lengths[i] += 6;
      count++;
    }
    cell++;
  }
  const split = count >= 160 && material.side === T.FrontSide && !material.transparent;
  const starts = [0];
  for (const face of runs) starts.push(starts.at(-1) + lengths[face]);
  const cursor = corners.map((_, i) => starts[runs.indexOf(i)]);
  const pos = new Float32Array(count * 12);
  // Axis normals are exactly -1, 0 or 1, even after normalized byte decoding.
  const nor = new Int8Array(pos.length);
  const col = new Float32Array(pos.length);
  const idx = count * 4 < 65536 ? new Uint16Array(count * 6) : new Uint32Array(count * 6);
  const palette = new Map();
  const ao = [0,0,0,0];
  let vertex = 0, index = 0;
  cell = 0;
  for (const [key, [x,y,z,c]] of map) {
    const mask = masks[cell++];
    if (!mask) continue;
    let k = palette.get(c);
    if (!k) {
      k = new T.Color().set(c);
      palette.set(c, k);
    }
    const j = 0.94 + rnd(x,y,z)*0.12;
    for (let i = 0; i < corners.length; i++) {
      if (!(mask & (1 << i))) continue;
      const {n, neighbor, points} = corners[i];
      const outside = key + neighbor;
      const b = vertex / 3;
      for (let q = 0; q < 4; q++) {
        const {side, edge, delta} = points[q];
        const adjacent = Number(map.has(outside+side)) + Number(map.has(outside+edge));
        const o = adjacent === 2 ? 0.5 : 1 - (adjacent + Number(map.has(outside+side+edge))) * 0.15;
        ao[q] = o;
        pos[vertex] = (x+delta[0])*size;
        pos[vertex+1] = (y+delta[1])*size;
        pos[vertex+2] = (z+delta[2])*size;
        nor[vertex] = n[0] * 127;
        nor[vertex+1] = n[1] * 127;
        nor[vertex+2] = n[2] * 127;
        col[vertex++] = k.r*j*o;
        col[vertex++] = k.g*j*o;
        col[vertex++] = k.b*j*o;
      }
      const start = ao[0]+ao[2] > ao[1]+ao[3] ? 0 : 1;
      if (split) { index = cursor[i]; cursor[i] += 6; }
      idx[index++] = b+start;
      idx[index++] = b+start+1;
      idx[index++] = b+start+2;
      idx[index++] = b+start;
      idx[index++] = b+start+2;
      idx[index++] = b+((start+3)%4);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nor, 3, true));
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setIndex(new T.BufferAttribute(idx, 1));
  const m = new T.Mesh(g, material);
  m.castShadow = m.receiveShadow = true;
  if (split) prepareViews(m, starts);
  return m;
}
export const box = (set, x0, x1, y0, y1, z0, z1, c) => {
  for (let x = x0; x <= x1; x++)
    for (let y = y0; y <= y1; y++)
      for (let z = z0; z <= z1; z++) set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
};

export const flat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
export const slab = (w, h, d, m, x, y, z) => {
  const b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  b.castShadow = true;
  return b;
};

/** Turns a group of slabs that share a material into a single mesh, so it costs one draw. */
export function fuse(group, material) {
  const position = [];
  const normal = [];
  const index = [];
  for (const part of group.children) {
    part.updateMatrix();
    const g = part.geometry.clone().applyMatrix4(part.matrix);
    const first = position.length / 3;
    position.push(...g.attributes.position.array);
    normal.push(...g.attributes.normal.array);
    index.push(...Array.from(g.index.array, (i) => i + first));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return new T.Mesh(g, material);
}
