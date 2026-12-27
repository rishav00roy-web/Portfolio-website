/* Modelling tools: draw with cubes, get one smooth mesh out. */
const T = window.THREE;

export const rnd = (x, y, z) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

/* the six sides of a cube: which way each faces, and the two directions along it */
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
let fine = true;
/** Keep plain cubes, for machines that draw without a graphics chip. Call before building anything. */
export const keepBlocky = () => (fine = false);

/**
 * Cubes in, one soft shape out: every face is cut in four, then the corners are relaxed `soft` times.
 * 0 keeps hard cubes, 4 rounds the edges like a vinyl toy, 10 and up turns stair-steps into curves.
 */
export function sculpt(fill, material, size = 1, soft = material.userData.soft ?? 4) {
  const cubes = new Map();
  fill((x, y, z, c) => {
    const key = `${x},${y},${z}`;
    if (c) cubes.set(key, [x, y, z, c]);
    else cubes.delete(key);
  });
  const mesh = new T.Mesh(fine && soft ? relaxed(cubes, size, soft) : blocky(cubes, size), material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Two shades count as one material when they are this close; those blend, others keep a crisp line. */
const ALIKE = 0.13;
const QUARTERS = [
  [-1, -1],
  [0, -1],
  [0, 0],
  [-1, 0],
];

function relaxed(cubes, size, soft) {
  const has = (x, y, z) => cubes.has(`${x},${y},${z}`);
  const points = []; // x, y, z of every shared corner
  const links = []; // which corners each one is joined to
  const shades = []; // the colours that meet there
  const known = new Map();
  const corner = (x, y, z) => {
    const key = ((x + 512) * 1024 + y + 512) * 1024 + z + 512; // small whole numbers look up fastest; good to 255 cubes each way
    let i = known.get(key);
    if (i === undefined) {
      i = points.length / 3;
      known.set(key, i);
      points.push(x / 2, y / 2, z / 2);
      links.push([]);
      shades.push([]);
    }
    return i;
  };
  const quads = [];
  const ink = new T.Color();
  for (const [x, y, z, c] of cubes.values()) {
    ink.set(c);
    const shade = [Math.sqrt(ink.r), Math.sqrt(ink.g), Math.sqrt(ink.b)];
    for (const [n, u, v] of FACES) {
      if (has(x + n[0], y + n[1], z + n[2])) continue;
      const along = (a, p, s, t) => 2 * p + n[a] + u[a] * s + v[a] * t;
      const at = (s, t) => corner(along(0, x, s, t), along(1, y, s, t), along(2, z, s, t));
      for (const [s, t] of QUARTERS) {
        const quad = [at(s, t), at(s + 1, t), at(s + 1, t + 1), at(s, t + 1)];
        quad.forEach((i, k) => {
          for (const j of [quad[(k + 1) % 4], quad[(k + 3) % 4]]) if (!links[i].includes(j)) links[i].push(j);
          shades[i].push(shade);
        });
        quads.push([quad, shade]);
      }
    }
  }

  // relax inwards, then push most of the way back so nothing gets thin
  const now = Float64Array.from(points);
  const before = new Float64Array(now.length);
  const move = (amount) => {
    before.set(now);
    for (let i = 0; i < links.length; i++) {
      const near = links[i];
      let x = 0;
      let y = 0;
      let z = 0;
      for (const j of near) {
        x += before[j * 3];
        y += before[j * 3 + 1];
        z += before[j * 3 + 2];
      }
      const b = i * 3;
      now[b] += (x / near.length - before[b]) * amount;
      now[b + 1] += (y / near.length - before[b + 1]) * amount;
      now[b + 2] += (z / near.length - before[b + 2]) * amount;
    }
  };
  for (let i = 0; i < soft; i++) {
    move(0.6);
    move(-0.5);
  }

  // one smooth normal per corner
  const normals = new Float64Array(now.length);
  for (const [[a, b, c, d]] of quads) {
    const ux = now[c * 3] - now[a * 3];
    const uy = now[c * 3 + 1] - now[a * 3 + 1];
    const uz = now[c * 3 + 2] - now[a * 3 + 2];
    const vx = now[d * 3] - now[b * 3];
    const vy = now[d * 3 + 1] - now[b * 3 + 1];
    const vz = now[d * 3 + 2] - now[b * 3 + 2];
    for (const i of [a, b, c, d]) {
      normals[i * 3] += uy * vz - uz * vy;
      normals[i * 3 + 1] += uz * vx - ux * vz;
      normals[i * 3 + 2] += ux * vy - uy * vx;
    }
  }

  const pos = [];
  const nor = [];
  const col = [];
  const idx = [];
  quads.forEach(([q, shade], face) => {
    for (const i of q) {
      pos.push(now[i * 3] * size, now[i * 3 + 1] * size, now[i * 3 + 2] * size);
      const length = Math.hypot(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]) || 1;
      nor.push(normals[i * 3] / length, normals[i * 3 + 1] / length, normals[i * 3 + 2] / length);
      let [red, green, blue, count] = [0, 0, 0, 0];
      for (const o of shades[i]) {
        if (
          Math.abs(o[0] - shade[0]) >= ALIKE ||
          Math.abs(o[1] - shade[1]) >= ALIKE ||
          Math.abs(o[2] - shade[2]) >= ALIKE
        )
          continue;
        red += o[0];
        green += o[1];
        blue += o[2];
        count++;
      }
      col.push((red / count) ** 2, (green / count) ** 2, (blue / count) ** 2);
    }
    const b = face * 4;
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  return shape(pos, nor, col, idx);
}

function shape(pos, nor, col, idx) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

/** Plain cubes: hidden faces dropped, corners darkened where cubes meet. */
function blocky(map, size) {
  const key = (x, y, z) => x + ',' + y + ',' + z;
  const has = (x, y, z) => (map.has(key(x, y, z)) ? 1 : 0);
  const pos = [],
    nor = [],
    col = [],
    idx = [],
    k = new T.Color();
  for (const [x, y, z, c] of map.values())
    for (const [n, u, v] of FACES) {
      if (has(x + n[0], y + n[1], z + n[2])) continue;
      const b = pos.length / 3,
        ao = [];
      k.set(c);
      const j = 0.94 + rnd(x, y, z) * 0.12;
      for (const [s, t] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const p = (i) => [x, y, z][i] + (n[i] + u[i] * s + v[i] * t) * 0.5;
        pos.push(p(0) * size, p(1) * size, p(2) * size);
        nor.push(...n);
        const at = (a, d) =>
          has(x + n[0] + u[0] * a + v[0] * d, y + n[1] + u[1] * a + v[1] * d, z + n[2] + u[2] * a + v[2] * d);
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
  return shape(pos, nor, col, idx);
}
export const box = (set, x0, x1, y0, y1, z0, z1, c) => {
  for (let x = x0; x <= x1; x++)
    for (let y = y0; y <= y1; y++)
      for (let z = z0; z <= z1; z++) set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
};

export const flat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
/** A box with soft edges. `round` is the radius, `steps` how many cuts each edge gets. */
export function softBox(w, h, d, round = Math.min(w, h, d) * 0.22, steps = 1) {
  if (!fine) return new T.BoxGeometry(w, h, d);
  const cuts = steps * 2 + 1;
  const g = new T.BoxGeometry(1, 1, 1, cuts, cuts, cuts);
  const { position, normal } = g.attributes;
  const inner = [w / 2 - round, h / 2 - round, d / 2 - round];
  const n = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    n.fromBufferAttribute(position, i);
    const side = n.toArray().map(Math.sign);
    n.fromArray(n.toArray().map((v, a) => v - (side[a] * 0.5) / cuts)).normalize();
    position.setXYZ(i, ...n.toArray().map((v, a) => side[a] * inner[a] + v * round));
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}
export const slab = (w, h, d, m, x, y, z) => {
  const b = new T.Mesh(softBox(w, h, d), m);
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
