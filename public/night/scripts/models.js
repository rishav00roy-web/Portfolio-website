/* One small model for each case study. Each returns { group, update(t, progress) }, where progress runs
   from 0 at the top of the page to 1 at the bottom. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';
import { clamp, ease, span } from './util.js';

const T = window.THREE;
const matte = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.75,
});
const satin = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.4,
  metalness: 0.08,
});

const pick = (list, x, y, z) => list[Math.floor(rnd(x, y, z) * list.length)];
const disc = (set, r, y0, y1, colour, cx = 0, cz = 0) => {
  const reach = Math.ceil(r);
  for (let x = -reach; x <= reach; x++)
    for (let z = -reach; z <= reach; z++)
      if (Math.hypot(x, z) <= r + 0.2) for (let y = y0; y <= y1; y++) set(x + cx, y, z + cz, colour);
};
/** A wheel or plate: a disc standing up, facing along x. */
const wheel = (set, x0, x1, cy, cz, r, colour, hub) => {
  for (let y = -r; y <= r; y++)
    for (let z = -r; z <= r; z++) {
      const d = Math.hypot(y, z);
      if (d <= r + 0.25) for (let x = x0; x <= x1; x++) set(x, cy + y, cz + z, d < r * 0.4 ? hub : colour);
    }
};

/** Abondhu: a dealer's handcart, and a scale that fills up as you read. */
function scrapCart() {
  const group = new T.Group();
  const cart = sculpt((set) => {
    box(set, -13, 13, 8, 8, -8, 8, (x) => (x % 3 ? '#a8743f' : '#8d5e30'));
    for (const z of [-8, 8])
      box(set, -13, 13, 9, 14, z, z, (x, y) => (y === 11 || y === 14 || x % 13 === 0 ? '#c08a4c' : null));
    for (const x of [-13, 13])
      box(set, x, x, 9, 14, -8, 8, (_, y, z) => (y === 11 || y === 14 || Math.abs(z) === 8 ? '#c08a4c' : null));
    box(set, -24, -14, 10, 10, -5, -5, '#5d6480');
    box(set, -24, -14, 10, 10, 5, 5, '#5d6480');
    box(set, -24, -24, 10, 10, -5, 5, '#ff5a45');
    box(set, -10, -10, 1, 7, 0, 0, '#5d6480');
  }, matte);
  const wheels = sculpt((set) => {
    for (const s of [-1, 1])
      for (let x = -6; x <= 6; x++)
        for (let y = -6; y <= 6; y++) {
          const d = Math.hypot(x, y);
          if (d > 6.3) continue;
          const colour = d > 4.8 ? '#1d1f2b' : d < 1.6 ? '#ffc152' : x === 0 || y === 0 ? '#8f97b8' : null;
          if (colour) set(x, y, s * 10, colour);
        }
  }, satin);
  wheels.position.set(5, 6.3, 0);
  const load = sculpt((set) => {
    // newspapers tied with string, a carton, a drum and some pipes
    box(set, -12, -4, 9, 16, -6, 2, (x, y, z) => (x === -8 || z === -2 ? '#c94b3a' : y % 2 ? '#e9e2d0' : '#cfc6b0'));
    box(set, -2, 6, 9, 18, -7, 0, (x, y, z) =>
      x === 2 && (y === 18 || z === 0) ? '#e4c48e' : pick(['#b98a52', '#c4955b'], x, y >> 2, z),
    );
    disc(set, 3.4, 9, 19, '#4f7fb0', 9, -3);
    disc(set, 3.6, 13, 13, '#86b1da', 9, -3);
    box(set, -11, 11, 9, 10, 4, 5, '#9aa2bd');
    box(set, -9, 12, 11, 11, 5, 5, '#7d86a3');
    box(set, -3, 3, 11, 14, 3, 6, (x, y) => pick(['#46b48a', '#3aa07a'], x, y, 1));
  }, matte);
  const scale = sculpt((set) => {
    box(set, -7, 7, 0, 1, -6, 6, '#2a2c3a');
    box(set, -6, 6, 2, 2, -5, 5, '#c9cdd8');
    box(set, -1, 1, 2, 18, -7, -6, '#8f97b8');
    box(set, -5, 5, 17, 23, -7, -5, '#2a2c3a');
    box(set, -4, 4, 18, 22, -4, -4, '#0d120f');
  }, satin);
  scale.position.set(25, 0, 11);
  const digits = [
    '111101101101111',
    '010010010010010',
    '111001111100111',
    '111001111001111',
    '101101111001001',
    '111100111001111',
    '111100111101111',
    '111001001001001',
    '111101111101111',
    '111101111001111',
  ];
  const lights = new T.InstancedMesh(
    new T.PlaneGeometry(0.85, 0.85),
    new T.MeshBasicMaterial({ color: '#ff5a45' }),
    45,
  );
  lights.position.copy(scale.position).add(new T.Vector3(0, 0, -3.45));
  const spot = new T.Object3D();
  let shown = -1;
  function display(value) {
    if (value === shown) return;
    shown = value;
    const text = String(value).padStart(2, '0').slice(-2);
    let n = 0;
    [...text].forEach((d, i) =>
      [...digits[d]].forEach((on, k) => {
        if (on === '0') return;
        spot.position.set(-3.5 + i * 4.4 + (k % 3), 22 - Math.floor(k / 3), 0);
        spot.updateMatrix();
        lights.setMatrixAt(n++, spot.matrix);
      }),
    );
    lights.count = n;
    lights.instanceMatrix.needsUpdate = true;
  }
  const bundles = [0, 1, 2, 3].map((i) => {
    const b = sculpt(
      (set) =>
        box(set, -4, 4, 0, 2, -3, 3, (x, y, z) =>
          x === 0 || z === 0 ? '#c94b3a' : y % 2 ? '#e9e2d0' : pick(['#d8cfb9', '#cfc6b0'], x, i, z),
        ),
      matte,
    );
    b.rotation.y = (i % 2 ? 0.2 : -0.14) * (i + 1) * 0.6;
    scale.add(b);
    return b;
  });
  group.add(cart, wheels, load, scale, lights);
  group.scale.setScalar(0.9);
  return {
    group,
    update(t, progress) {
      let kg = 0;
      bundles.forEach((b, i) => {
        const fall = ease(span(progress, 0.06 + i * 0.2, 0.16 + i * 0.2));
        b.visible = fall > 0;
        b.position.y = 3 + i * 3 + (1 - fall) * 26;
        kg += fall === 1 ? [7, 9, 12, 14][i] : 0;
      });
      display(kg);
    },
  };
}

/** SJ24: newspapers piling up as they come off the desk, and a microphone. */
function newsStand() {
  const group = new T.Group();
  const paper = (i) =>
    sculpt((set) => {
      box(set, -11, 11, 0, 0, -8, 8, (x, y, z) => {
        if (z > 5) return Math.abs(x) < 9 && z === 6 ? '#e8382c' : '#f4efe2'; // the masthead
        if (x > 1 && x < 10 && z > -4 && z < 4) return pick(['#6b7fa8', '#8a9cc0', '#4d5f86'], x >> 1, i, z >> 1); // a photo
        return z % 2 && Math.abs(x) < 10 && !(x > 0 && z > -5 && z < 5) ? '#8d8a86' : '#f4efe2';
      });
    }, matte);
  const papers = Array.from({ length: 12 }, (_, i) => {
    const p = paper(i);
    p.scale.setScalar(1.05);
    p.scale.y = 1.2;
    p.rotation.y = (rnd(i, 4, 1) - 0.5) * 0.5;
    group.add(p);
    return p;
  });
  const mic = sculpt((set) => {
    disc(set, 5, 0, 1, '#2a2c3a');
    box(set, 0, 0, 2, 22, 0, 0, '#8f97b8');
    disc(set, 2, 22, 27, '#e8382c');
    box(set, -2, 2, 24, 25, 2, 2, '#fff');
    for (let y = 28; y <= 34; y++)
      disc(set, y > 32 ? 2.4 : y < 29 ? 2.4 : 3.2, y, y, (y + 1) % 2 ? '#3b3f55' : '#565c78');
  }, satin);
  mic.position.set(20, 0, 9);
  mic.rotation.y = -0.4;
  group.add(mic);
  return {
    group,
    update(t, progress) {
      papers.forEach((p, i) => {
        const fly = i < 4 ? 1 : ease(span(progress, 0.03 + (i - 4) * 0.1, 0.13 + (i - 4) * 0.1));
        p.visible = fly > 0;
        p.position.set((1 - fly) * -46, i * 1.25 + Math.sin(fly * Math.PI) * 16, 0);
        p.rotation.x = Math.sin(fly * Math.PI) * 0.7;
      });
    },
  };
}

/** Arcaven: a support headset with two koi swimming round it. */
function koiHeadset() {
  const group = new T.Group();
  const headset = sculpt((set) => {
    for (let a = 0; a <= 60; a++) {
      const angle = (a / 60) * Math.PI;
      for (const r of [13, 14])
        for (let z = -1; z <= 1; z++)
          set(
            Math.round(Math.cos(angle) * r),
            14 + Math.round(Math.sin(angle) * r),
            z,
            r === 14 ? '#e8edf8' : '#47a6e0',
          );
    }
    for (const s of [-1, 1]) {
      wheel(set, Math.min(s * 11, s * 14), Math.max(s * 11, s * 14), 12, 0, 6, '#e8edf8', '#47cafe');
      wheel(set, s * 10, s * 10, 12, 0, 5, '#2b3a63', '#2b3a63');
    }
    for (let i = 0; i <= 12; i++)
      set(-13 + i, 7 - Math.round(Math.sin((i / 12) * 1.5) * 4), 3 + Math.round(i * 0.5), '#cfd8ea');
    box(set, -1, 2, 2, 4, 8, 10, '#47cafe');
  }, satin);
  headset.position.y = 4;
  const fish = (red) => {
    const g = new T.Group();
    const body = sculpt((set) => {
      const half = [1, 2, 3, 3, 3, 3, 2, 2, 1, 1, 1];
      half.forEach((h, i) => {
        for (let y = -h; y <= h; y++)
          for (let z = -Math.min(2, h); z <= Math.min(2, h); z++) {
            if (Math.abs(y) === h && Math.abs(z) === 2) continue;
            const patch = red ? rnd(i >> 1, y >> 1, red) > 0.45 && y > -2 : rnd(i >> 1, y >> 1, 9) > 0.6;
            set(6 - i, y, z, patch ? (red ? '#ff5a3c' : '#24304f') : '#f6f7fb');
          }
      });
      for (const s of [-1, 1]) set(5, 1, s * 2, '#10131f');
      box(set, -1, 2, 4, 5, 0, 0, red ? '#ff8b6e' : '#9fb6e0');
      for (const s of [-1, 1]) box(set, 0, 2, -2, -2, s * 3, s * 5, '#dfe6f7');
    }, satin);
    const tail = sculpt((set) => {
      for (let i = 0; i <= 5; i++)
        for (let y = -i; y <= i; y++)
          if (!(i > 3 && Math.abs(y) < 2)) set(-i, y, 0, i % 2 ? '#dfe6f7' : red ? '#ff8b6e' : '#9fb6e0');
    }, satin);
    tail.position.x = -5;
    g.add(body, tail);
    g.scale.setScalar(1.15);
    g.tail = tail;
    group.add(g);
    return g;
  };
  const pond = [fish(3), fish(0)];
  group.add(headset);
  return {
    group,
    update(t, progress) {
      pond.forEach((f, i) => {
        const angle = t * 0.45 + progress * 5 + i * Math.PI;
        const r = 25 + i * 2;
        f.position.set(Math.cos(angle) * r, 20 + i * 11 + Math.sin(t * 0.9 + i * 2) * 2.4, Math.sin(angle) * r * 0.72);
        f.rotation.set(0, -angle - Math.PI / 2 + Math.sin(t * 5 + i) * 0.09, Math.cos(t * 0.9 + i * 2) * 0.1);
        f.tail.rotation.y = Math.sin(t * 6 + i) * 0.5;
      });
    },
  };
}

/** Tea Country: terraced hills with a jeep that drives up the road as you read. */
function teaHills() {
  const group = new T.Group();
  const greens = ['#3f9a5a', '#358a4f', '#4caa66'];
  const height = (x, z) =>
    Math.max(
      16 * Math.exp(-((x + 8) ** 2 + (z + 6) ** 2) / 190),
      22 * Math.exp(-((x - 13) ** 2 + (z + 9) ** 2) / 150),
      6 * Math.exp(-((x + 2) ** 2 + (z - 9) ** 2) / 120),
    );
  const roadAt = (u) => {
    const angle = 2.7 - u * 4.6;
    const r = 23 - u * 9;
    return [Math.cos(angle) * r * 1.05 + u * 7, Math.sin(angle) * r * 0.75 - u * 3];
  };
  const road = new Set();
  for (let i = 0; i <= 200; i++) {
    const [x, z] = roadAt(i / 200);
    for (const dx of [-1, 0, 1]) for (const dz of [-1, 0]) road.add(`${Math.round(x) + dx},${Math.round(z) + dz}`);
  }
  const step = (x, z) => Math.floor(height(x, z) / 2) * 2;
  const land = sculpt((set) => {
    for (let x = -27; x <= 27; x++)
      for (let z = -21; z <= 19; z++) {
        if ((x / 27) ** 2 + (z / 21) ** 2 > 1) continue;
        const top = step(x, z);
        const onRoad = road.has(`${x},${z}`);
        for (let y = Math.max(-2, top - 5); y <= top; y++)
          set(x, y, z, y === top ? (onRoad ? '#d9b27c' : pick(greens, x >> 2, y, z >> 1)) : '#6d4a33');
        // rows of tea bushes
        if (!onRoad && top > 1 && (x + z * 2) % 3 === 0) set(x, top + 1, z, '#2b7a45');
      }
  }, matte);
  const jeep = sculpt(
    (set) => {
      box(set, -4, 4, 2, 4, -3, 3, '#ff5a45');
      box(set, -3, 1, 5, 7, -3, 3, (x, y, z) => (Math.abs(z) === 3 || x === 1 || x === -3 ? '#bfe4ff' : null));
      box(set, -3, 1, 8, 8, -3, 3, '#fff3e2');
      for (const x of [-3, 3]) for (const z of [-3, 3]) box(set, x - 1, x + 1, 0, 2, z, z, '#1d1f2b');
      box(set, 5, 5, 3, 3, -2, 2, '#ffe9a8');
    },
    satin,
    0.55,
  );
  const hut = sculpt(
    (set) => {
      box(set, -3, 3, 0, 4, -2, 2, '#f1e7d3');
      box(set, 0, 1, 0, 2, 3, 3, '#7a4a2c');
      for (let i = 0; i <= 3; i++) box(set, -4, 4, 5 + i, 5 + i, -3 + i, 3 - i, '#c0503a');
    },
    matte,
    0.8,
  );
  hut.position.set(-15, step(-15, 6) + 0.6, 6);
  const clouds = [0, 1, 2].map((i) => {
    const c = sculpt((set) => {
      box(set, -5, 5, 0, 1, -2, 2, '#eef2ff');
      box(set, -2, 3, 2, 3, -1, 2, '#ffffff');
    }, matte);
    group.add(c);
    return c;
  });
  group.add(land, jeep, hut);
  const lift = (x, z) => step(Math.round(x), Math.round(z));
  let y = 0;
  return {
    group,
    update(t, progress) {
      const u = clamp(progress * 1.04);
      const [x, z] = roadAt(u);
      const [x2, z2] = roadAt(Math.min(1, u + 0.01));
      y += (lift(x, z) - y) * 0.15;
      jeep.position.set(x, y + 0.6, z);
      if (u < 0.995) jeep.rotation.y = -Math.atan2(z2 - z, x2 - x);
      clouds.forEach((c, i) => c.position.set(-20 + i * 19 + Math.sin(t * 0.16 + i * 2) * 7, 27 + i * 3, -10 + i * 8));
    },
  };
}

/** IQ Iron: a loaded bar on a bench rack. Another pair of plates goes on as you read. */
function barbell() {
  const group = new T.Group();
  const rack = sculpt((set) => {
    for (const s of [-1, 1]) {
      box(set, s * 9 - 1, s * 9, 0, 27, -6, -5, '#3a3e54');
      box(set, s * 9 - 1, s * 9, 20, 21, -4, -1, '#5a6080');
      box(set, s * 9 - 1, s * 9, 22, 23, -1, -1, '#5a6080');
      box(set, s * 9 - 2, s * 9 + 1, 0, 0, -9, -2, '#2a2c3a');
    }
    box(set, -9, 9, 4, 5, -6, -5, '#3a3e54');
    box(set, -4, 4, 9, 11, -5, 17, (x, y, z) => (y === 11 && z % 6 === 0 ? '#7a1d2b' : '#b0263c'));
    box(set, -2, 1, 1, 8, 13, 14, '#3a3e54');
    box(set, -4, 3, 0, 0, 12, 15, '#2a2c3a');
    box(set, -2, 1, 1, 8, -2, -1, '#3a3e54');
  }, satin);
  const bar = new T.Group();
  bar.add(
    sculpt(
      (set) => box(set, -27, 26, 0, 0, 0, 0, (x) => (Math.abs(x) > 14 ? '#d8dce8' : x % 2 ? '#8f97b8' : '#a9b1cc')),
      satin,
    ),
  );
  bar.position.set(0, 23, -2.5);
  const sizes = [
    [7, '#ff5a45'],
    [7, '#3d6fd0'],
    [6, '#ffc152'],
    [5, '#3fa473'],
  ];
  const plates = sizes.flatMap(([r, colour], i) =>
    [-1, 1].map((s) => {
      const p = sculpt((set) => wheel(set, 0, 1, 0, 0, r, colour, '#2a2c3a'), satin);
      bar.add(p);
      return { p, s, i };
    }),
  );
  group.add(rack, bar);
  group.scale.setScalar(0.95);
  return {
    group,
    update(t, progress) {
      plates.forEach(({ p, s, i }) => {
        const on = i === 0 ? 1 : ease(span(progress, 0.05 + i * 0.22 - 0.12, 0.05 + i * 0.22));
        p.visible = on > 0;
        p.position.x = s * (15.5 + i * 2.3 + (1 - on) * 22) - (s < 0 ? 1 : 0);
        p.rotation.x = (1 - on) * -9;
      });
    },
  };
}

/** A ring of small blocks, or part of one: `turn` is how much of the circle, starting at the top. */
function ring(radius, thick, material, turn = Math.PI * 2) {
  const g = new T.Group();
  const all = 16;
  for (let i = 0; i < Math.round((turn / (Math.PI * 2)) * all); i++) {
    const a = Math.PI / 2 - (i / all) * Math.PI * 2;
    const part = slab(thick * 2, thick * 2, 0.2, material, Math.cos(a) * radius, Math.sin(a) * radius, 0);
    part.castShadow = false;
    g.add(part);
  }
  return g;
}

/** Job Tracker: a board of openings and a letterbox. A letter lands, the flag goes up and the card moves. */
function jobBoard() {
  const offset = new T.Vector3();
  const group = new T.Group();
  const mesh = (w, h, d, colour) => {
    const m = slab(w, h, d, colour, 0, 0, 0);
    m.receiveShadow = true;
    return m;
  };
  const wood = flat('#a8743f', { roughness: 0.75 });
  const steel = flat('#8f97b8', { metalness: 0.35 });
  const green = flat('#4fe0a8');
  const amber = flat('#ffc152');
  const pale = flat('#c9ccd6', { roughness: 0.8 });
  const ink = flat('#3a3f58', { roughness: 0.8 });

  const board = new T.Group();
  const back = mesh(48, 30, 1.2, flat('#2f5d58', { roughness: 0.85 }));
  back.position.z = -0.6;
  board.add(back);
  for (const [w, h, x, y] of [
    [50, 1.8, 0, 15.2],
    [50, 1.8, 0, -15.2],
    [1.8, 32, -24.2, 0],
    [1.8, 32, 24.2, 0],
  ]) {
    // prettier-ignore
    const side = mesh(w, h, 2.4, wood);
    side.position.set(x, y, 0);
    board.add(side);
  }
  const columns = [-17.4, -5.8, 5.8, 17.4];
  columns.forEach((x, i) => {
    const title = mesh(9.6, 1.5, 0.5, [pale, flat('#86c5ff'), amber, green][i]);
    title.position.set(x, 12, 0.2);
    board.add(title);
    if (!i) return;
    const line = mesh(0.22, 26, 0.2, flat('#4c837b', { roughness: 0.9 }));
    line.position.set(x - 5.8, -0.6, 0.1);
    board.add(line);
  });
  board.position.set(0, 23, -9);
  board.rotation.x = -0.07;
  group.add(board);
  for (const x of [-18, 18]) {
    const leg = mesh(1.6, 9, 1.6, steel);
    leg.position.set(x, 4.5, -9.4);
    const foot = mesh(3, 1.1, 11, steel);
    foot.position.set(x, 0.55, -8.6);
    group.add(leg, foot);
  }

  /** One opening. The ring shows how well it fits, `score` from 0 to 1. */
  const card = (score, strong) => {
    const g = new T.Group();
    const paper = mesh(9.4, 6, 0.5, flat(strong ? '#ffffff' : '#ebe8df', { roughness: 0.75 }));
    g.add(paper);
    for (const [w, y, m] of [
      [4.6, 1.5, ink],
      [3.4, 0.2, pale],
      [4.2, -1.5, strong ? green : pale],
    ]) {
      // prettier-ignore
      const words = mesh(w, 0.62, 0.16, m);
      words.position.set(-4 + w / 2, y, 0.28);
      g.add(words);
    }
    const track = ring(1.25, 0.16, pale);
    const mark = ring(1.25, 0.27, score > 0.55 ? green : score > 0.3 ? amber : flat('#ff7a66'), score * Math.PI * 2);
    track.position.set(2.7, 0.7, 0.34);
    mark.position.set(2.7, 0.7, 0.4);
    const pin = mesh(1, 1, 0.8, strong ? green : steel);
    pin.position.set(0, 2.6, 0.5);
    g.add(track, mark, pin);
    board.add(g);
    return g;
  };
  const rows = [7.2, 0.4, -6.4];
  const slot = (column, row) => new T.Vector3(columns[column], rows[row], 0.55);
  for (const [score, column, row] of [[0.42, 1, 1], [0.6, 1, 2], [0.52, 2, 1]]) card(score).position.copy(slot(column, row)); // prettier-ignore
  const arrivals = [
    [card(0.86, true), slot(0, 0), 0.02],
    [card(0.5), slot(0, 1), 0.08],
    [card(0.14), slot(0, 2), 0.14],
  ];
  const [[hero], , [weak]] = arrivals;

  // the letterbox: a rounded roof, a door, a slot and a flag
  const mailbox = new T.Group();
  const u = 0.8;
  const shell = (z0, z1, colour, lit) =>
    sculpt(
      (set) =>
        box(set, -5, 5, 0, 10, z0, z1, (x, y) => {
          const round = y > 5 && Math.hypot(x, y - 5) > 5.3; // a stepped arch
          if (round) return null;
          return y === 0 || (y > 5 ? Math.hypot(x, y - 5) > 4.3 : Math.abs(x) === 5) ? lit : colour;
        }),
      satin,
      u,
    );
  const post = sculpt(
    (set) => {
      box(set, -3, 3, 0, 0, -3, 3, '#5a6080');
      box(set, -1, 1, 1, 13, -1, 1, (x, y) => (y % 4 ? '#8f97b8' : '#6d75a0'));
    },
    satin,
    u,
  );
  const body = shell(-7, 7, '#2f9c78', '#47bd92');
  body.position.set(0, 11.2, 0);
  const door = shell(8, 8, '#4fe0a8', '#8af0cb');
  door.position.set(0, 11.2, 0);
  const mouth = mesh(5, 0.8, 0.4, flat('#10131f'));
  mouth.position.set(0, 16, 7);
  const flag = new T.Group();
  const stick = mesh(0.5, 6, 0.6, flat('#ff5a45'));
  stick.position.y = 3;
  const cloth = mesh(0.5, 2.2, 3.4, flat('#ff5a45'));
  cloth.position.set(0, 5.1, 1.5);
  const hinge = mesh(1.4, 1.4, 1.4, steel);
  flag.add(stick, cloth, hinge);
  flag.position.set(4.5, 14, 1);
  mailbox.add(post, body, door, mouth, flag);
  mailbox.position.set(21, 0, 14);
  mailbox.rotation.y = -0.25;
  group.add(mailbox);

  const letter = new T.Group();
  const envelope = mesh(4.6, 0.35, 3.2, flat('#fff8e8', { roughness: 0.8 }));
  const seal = mesh(1, 0.6, 1, flat('#ff5a45'));
  seal.position.y = 0.2;
  letter.add(envelope, seal);
  mailbox.add(letter);

  /** Lift a card off the board, carry it over and pin it down again. */
  const carry = (c, from, to, k) => {
    c.position.lerpVectors(from, to, k);
    c.position.z += Math.sin(k * Math.PI) * 6;
    c.rotation.z = Math.sin(k * Math.PI) * -0.12;
  };
  group.scale.setScalar(0.96);
  return {
    group,
    update(t, progress) {
      const on = (from, to) => ease(span(progress, from, to));
      arrivals.forEach(([c, place, start]) => {
        const k = on(start, start + 0.1);
        // the best one is already on the board when you arrive
        const fly = c === hero ? 1 : k;
        c.visible = fly > 0;
        c.position.copy(place).add(offset.set((1 - fly) * -34, Math.sin(fly * Math.PI) * 5, (1 - fly) * 20));
        c.rotation.set(0, (1 - fly) * 1.2, 0);
      });
      // the poor match falls off
      const drop = on(0.32, 0.42);
      if (drop > 0) {
        weak.position.y -= drop * 27;
        weak.position.z += Math.sin(drop * Math.PI * 0.5) * 7;
        weak.rotation.x = drop * 1.4;
        weak.visible = drop < 1;
      }
      if (progress > 0.2) carry(hero, slot(0, 0), slot(1, 0), on(0.2, 0.3));
      const post1 = on(0.46, 0.58);
      letter.visible = post1 > 0 && post1 < 1;
      letter.position.set((1 - post1) * 14, 16 + (1 - post1) * 14, 6 + (1 - post1) * 16 - post1 * 2);
      letter.rotation.set(-(1 - post1) * 0.8, (1 - post1) * 1.6, 0);
      flag.rotation.x = Math.PI / 2 - on(0.57, 0.63) * (Math.PI / 2);
      if (progress > 0.62) carry(hero, slot(1, 0), slot(2, 0), on(0.62, 0.72));
      if (progress > 0.84) carry(hero, slot(2, 0), slot(3, 0), on(0.84, 0.94));
      hero.scale.setScalar(1 + Math.sin(t * 2) * 0.012);
    },
  };
}

export const MODELS = {
  pheonix: shopRail,
  rkpm: mandir,
  abondhu: scrapCart,
  arcaven: koiHeadset,
  sj24: newsStand,
  tea: teaHills,
  iq: barbell,
  jobs: jobBoard,
};

// A freestanding shop rail. Both garments have separate front and back faces.
function shopRail() {
  const group = new T.Group();
  group.add(sculpt(set => {
    for (const x of [-19,19]) {
      box(set,x,x,1,32,0,0,'#b5aec6');
      box(set,x-1,x+1,0,1,-6,6,'#55516c');
      box(set,x-1,x+1,31,33,-1,1,'#ff6535');
    }
    box(set,-18,18,32,32,0,0,'#d8cfbf');
  }, satin));
  const clothes = [-9,9].map((x,i) => {
    const garment = sculpt(set => {
      box(set,-1,1,-2,0,0,0,'#f7c575');
      for(let a=-5;a<=5;a++)set(a,-2-Math.floor(Math.abs(a)/2),0,'#ae6445');
      box(set,-5,5,-21+i*4,-5,-2,2,(a,b,z)=>Math.abs(a)===5 || b===-20+i*4 ? '#484153' : pick(['#201f2b','#282739','#252439'],a,0,z));
      for(const d of [-1,1]){
        for(let y=-5;y>= (i?-11:-19);y--){
          const sleeve=d*(6+Math.min(1,Math.floor((-y-5)/4)));
          box(set,sleeve-1,sleeve+1,y,y,-1,1,y===-11 && i?'#de9346':'#383548');
        }
      }
      if(!i){
        box(set,-4,4,-7,-3,-3,0,'#433d54');
        box(set,-3,3,-18,-15,3,3,'#373649');
        for(const d of [-2,2]) box(set,d,d,-10,-5,3,3,'#9e978b');
      }else{
        for(let a=-4;a<=4;a++)for(let y=0;y<9;y++){
          if(Math.abs(a)===Math.abs(y-4)||Math.abs(a)+y<5)set(a,y-15,-3,y%2?'#ffb33f':'#ffd985');
        }
        box(set,2,3,-9,-8,3,3,'#ffbe51');
      }
    },matte);
    garment.position.set(x,32,0);
    group.add(garment);
    return garment;
  });
  return {group,update(t,p) {
    clothes[0].rotation.y = -0.18 + Math.sin(t*1.2)*0.055;
    clothes[1].rotation.y = 0.19 + Math.PI*ease(span(p,0.09,0.36));
  }};
}

// Conceptual massing study of the proposed campus, deliberately not a survey.
function mandir() {
  const group = new T.Group();
  group.add(sculpt(set=>{
    const stone = '#f2bb88', trim = '#ffdcaa', gold = '#ee9231';
    box(set,-18,18,0,1,-14,14,'#8f4d38');
    box(set,-16,16,2,3,-12,12,stone);
    for(let n=0;n<4;n++)box(set,-5,5,n,n,16-n,17-n,trim);
    box(set,-8,8,4,13,-9,3,'#a84c30');
    for(const x of [-10,-6,-3,3,6,10]){
      box(set,x,x,4,11,8,9,trim);
      box(set,x-1,x+1,11,12,7,10,gold);
    }
    for(let i=0;i<4;i++)box(set,-12+i,12-i,13+i,13+i,-11+i,11-i,i%2?stone:trim);
    for(const [x,z,r,h,y] of [[0,-2,7,19,17],[-13,5,3,9,10],[13,5,3,9,10]]){
      if(x)box(set,x-2,x+2,4,9,z-2,z+2,stone);
      for(let j=0;j<h;j++){
        const w=Math.ceil(r*(1-(j/h)**1.45));
        disc(set,w,y+j,y+j,j%4===0?gold:j%2===0?trim:stone,x,z);
      }
      disc(set,2,y+h,y+h+1,gold,x,z);
      box(set,x,x,y+h+2,y+h+5,z,z,trim);
      box(set,x+1,x+4,y+h+4,y+h+5,z,z,'#ff682f');
    }
    for(const x of [-14,14])for(const z of [-8,10]){
      box(set,x,x,3,7,z,z,'#713d36');
      disc(set,2,7,10,'#597447',x,z);
      disc(set,1,11,12,'#9caa54',x,z);
    }
  },matte));
  return {group,update() {}};
}
