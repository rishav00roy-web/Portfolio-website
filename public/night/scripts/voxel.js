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
const corners = FACES.map(([n, u, v]) => ({
  n, u, v,
  points: [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t]) => ({
    s, t, delta: n.map((axis,i) => (axis + u[i]*s + v[i]*t)*0.5),
  })),
}));

export function sculpt(fill, material, size = 1) {
  const map = new Map();
  fill((x, y, z, c) => (c ? map.set(spot(x, y, z), [x, y, z, c]) : map.delete(spot(x, y, z))));
  const has = (x, y, z) => (map.has(spot(x, y, z)) ? 1 : 0);
  const pos = [],
    nor = [],
    col = [],
    idx = [],
    k = new T.Color();
  for (const [x, y, z, c] of map.values())
    for (const { n, u, v, points } of corners) {
      if (has(x + n[0], y + n[1], z + n[2])) continue;
      const b = pos.length / 3,
        ao = [];
      k.set(c);
      const j = 0.94 + rnd(x, y, z) * 0.12;
      const at = (a, d) =>
        has(x + n[0] + u[0] * a + v[0] * d, y + n[1] + u[1] * a + v[1] * d, z + n[2] + u[2] * a + v[2] * d);
      for (const {s, t, delta} of points) {
        pos.push((x+delta[0])*size, (y+delta[1])*size, (z+delta[2])*size);
        nor.push(n[0],n[1],n[2]);
        const s1 = at(s, 0),
          s2 = at(0, t),
          cn = at(s, t);
        const o = s1 && s2 ? 0.5 : 1 - (s1 + s2 + cn) * 0.15;
        ao.push(o);
        col.push(k.r * j * o, k.g * j * o, k.b * j * o);
      }
      if (ao[0] + ao[2] > ao[1] + ao[3]) idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      else idx.push(b + 1, b + 2, b + 3, b + 1, b + 3, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const m = new T.Mesh(g, material);
  m.castShadow = m.receiveShadow = true;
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
