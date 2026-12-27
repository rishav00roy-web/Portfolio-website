/* One small model for each case study. Each returns { group, update(t, progress) }, where progress runs
   from 0 at the top of the page to 1 at the bottom. */
import { box, flat, rnd, sculpt, softBox } from './voxel.js';
import { gloss, ring, thrown } from './props.js';
import { clamp, ease, span } from './util.js';

const T = window.THREE;
const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
const satin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.08 });

const pick = (list, x, y, z) => list[Math.floor(rnd(x, y, z) * list.length)];
const disc = (set, r, y0, y1, colour, cx = 0, cz = 0) => {
  const reach = Math.ceil(r);
  for (let x = -reach; x <= reach; x++)
    for (let z = -reach; z <= reach; z++)
      if (Math.hypot(x, z) <= r + 0.2) for (let y = y0; y <= y1; y++) set(x + cx, y, z + cz, colour);
};
/** Turn something thrown upright so its axis runs along x. */
const lying = (...parts) => {
  const g = new T.Group();
  g.add(...parts);
  g.rotation.z = -Math.PI / 2;
  return g;
};
/** A weight plate, `w` thick, with a rolled edge and a steel hub. */
const plate = (r, w, colour) =>
  lying(
    thrown(
      [[r * 0.34, -w * 0.3], [r * 0.7, -w * 0.3], [r * 0.78, -w / 2], [r * 0.95, -w / 2], [r, -w * 0.3], [r, w * 0.3],
        [r * 0.95, w / 2], [r * 0.78, w / 2], [r * 0.7, w * 0.3], [r * 0.34, w * 0.3]], // prettier-ignore
      gloss(colour, { side: T.DoubleSide }),
    ),
    thrown([[0.5, -w * 0.45], [r * 0.34, -w * 0.45], [r * 0.34, w * 0.45], [0.5, w * 0.45]], gloss('#2a2c3a')),
  );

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
  const wheels = new T.Group();
  for (const side of [-1, 1]) {
    const wheel = new T.Group();
    const hub = thrown([[0, -0.9], [1.5, -0.9], [1.5, 0.9], [0, 0.9]], gloss('#ffc152'));
    hub.rotation.x = Math.PI / 2;
    wheel.add(ring(5.6, 0.75, gloss('#1d1f2b')), ring(4.8, 0.28, gloss('#8f97b8')), hub);
    for (let i = 0; i < 6; i++) {
      const spoke = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 9.6, 8), gloss('#8f97b8'));
      spoke.rotation.z = (i / 6) * Math.PI;
      wheel.add(spoke);
    }
    wheel.position.z = side * 10;
    wheels.add(wheel);
  }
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
  const dark = gloss('#2a2c3a');
  const mic = new T.Group();
  mic.add(
    thrown([[0, -0.5], [5.4, -0.5], [5.4, 0.4], [4.6, 1.2], [1, 1.7], [0, 1.7]], dark),
    thrown([[0.55, 1], [0.55, 22]], gloss('#8f97b8', { metalness: 0.4 })),
    thrown([[0, 21.4], [1.5, 21.4], [2.2, 23], [2.7, 27], [2.7, 27.6], [0, 27.6]], gloss('#e8382c')),
    thrown([[2.7, 27.4], [3.1, 27.6], [3.1, 28.4], [2.7, 28.6]], gloss('#d8dce8')),
  );
  const head = new T.Mesh(new T.SphereGeometry(3.5, 32, 24), flat('#565c78', { roughness: 0.7 }));
  head.scale.y = 1.12;
  head.position.y = 31.4;
  head.castShadow = true;
  mic.add(head);
  for (let i = -3; i <= 3; i++) {
    const wire = ring(Math.sqrt(1 - (i / 4) ** 2) * 3.52, 0.12, dark);
    wire.rotation.x = Math.PI / 2;
    wire.position.y = 31.4 + (i / 4) * 3.9;
    mic.add(wire);
  }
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
  const white = gloss('#e8edf8');
  const teal = gloss('#47cafe');
  const headset = new T.Group();
  const band = ring(13.6, 0.95, white, Math.PI);
  const padding = ring(12.5, 0.6, gloss('#47a6e0'), Math.PI);
  band.scale.z = padding.scale.z = 1.9;
  band.position.y = padding.position.y = 14;
  headset.add(band, padding);
  for (const s of [-1, 1]) {
    const cup = lying(
      thrown([[0, -2], [5.4, -2], [6.2, -1.2], [6.2, 0.6], [5.2, 1.8], [3, 2.2], [0, 2.2]], white),
      thrown([[0, 2.7], [2.4, 2.6], [2.7, 2.1]], gloss('#47cafe', { side: T.DoubleSide })),
      thrown([[0, -3.4], [3.6, -3.4], [5, -2.9], [5.2, -2]], gloss('#2b3a63', { roughness: 0.8, side: T.DoubleSide })),
    );
    if (s < 0) cup.rotation.z = Math.PI / 2;
    cup.position.set(s * 13, 12, 0);
    headset.add(cup);
  }
  const reach = new T.CatmullRomCurve3(
    [[-13.4, 8, 2], [-12, 4.6, 5], [-7, 3, 8], [-1, 3, 9.2]].map((p) => new T.Vector3(...p)), // prettier-ignore
  );
  const boom = new T.Mesh(new T.TubeGeometry(reach, 32, 0.42, 10), white);
  const tip = new T.Mesh(new T.CapsuleGeometry(1.25, 1.6, 8, 20), teal);
  tip.rotation.z = Math.PI / 2;
  tip.position.set(0, 3, 9.3);
  boom.castShadow = tip.castShadow = true;
  headset.add(boom, tip);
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
    }, satin, 1, 12);
    const tail = sculpt((set) => {
      for (let i = 0; i <= 5; i++)
        for (let y = -i; y <= i; y++)
          if (!(i > 3 && Math.abs(y) < 2)) set(-i, y, 0, i % 2 ? '#dfe6f7' : red ? '#ff8b6e' : '#9fb6e0');
    }, satin, 1, 6);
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
  const puffy = flat('#eef2ff', { roughness: 0.95 });
  const clouds = [0, 1, 2].map((i) => {
    const c = new T.Group();
    for (const [x, y, z, r] of [[-3.6, 0, 0, 2], [0, 1.1, -0.4, 3], [3.4, 0.3, 0.3, 2.3], [1.4, -0.3, 1.4, 2]]) { // prettier-ignore
      const puff = new T.Mesh(new T.SphereGeometry(r, 24, 18), puffy);
      puff.position.set(x, y, z);
      puff.scale.y = 0.72;
      c.add(puff);
    }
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
  const steel = gloss('#c3c9da', { metalness: 0.35 });
  bar.add(
    lying(
      thrown([[0.45, -14.5], [0.45, 14.5]], steel),
      ...[-1, 1].map((s) => {
        const sleeve = thrown([[0, 14], [1.1, 14], [1.1, 15], [0.75, 15], [0.75, 27], [0, 27]], steel);
        if (s < 0) sleeve.rotation.x = Math.PI;
        return sleeve;
      }),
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
      const p = new T.Group();
      p.add(plate(r + 0.3, 1.9, colour));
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
        p.position.x = s * (16.2 + i * 2.3 + (1 - on) * 22);
        p.rotation.x = (1 - on) * -9;
      });
    },
  };
}

/** Job Tracker: a board of openings and a letterbox. A letter lands, the flag goes up and the card moves. */
function jobBoard() {
  const group = new T.Group();
  const mesh = (w, h, d, colour, round = 0.3, steps = 2) => {
    const m = new T.Mesh(softBox(w, h, d, round, steps), colour);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const wood = gloss('#b98552', { roughness: 0.6 });
  const steel = gloss('#8f97b8', { metalness: 0.35 });
  const green = gloss('#4fe0a8');
  const amber = gloss('#ffc152');
  const pale = gloss('#c9ccd6', { roughness: 0.8 });
  const ink = gloss('#3a3f58', { roughness: 0.8 });

  const board = new T.Group();
  const back = mesh(48, 30, 1.2, gloss('#2f5d58', { roughness: 0.85 }), 0.5);
  back.position.z = -0.6;
  board.add(back);
  for (const [w, h, x, y] of [[50, 1.8, 0, 15.2], [50, 1.8, 0, -15.2], [1.8, 32, -24.2, 0], [1.8, 32, 24.2, 0]]) { // prettier-ignore
    const side = mesh(w, h, 2.4, wood, 0.7, 3);
    side.position.set(x, y, 0);
    board.add(side);
  }
  const columns = [-17.4, -5.8, 5.8, 17.4];
  columns.forEach((x, i) => {
    const title = mesh(9.6, 1.5, 0.5, [pale, gloss('#86c5ff'), amber, green][i], 0.24);
    title.position.set(x, 12, 0.2);
    board.add(title);
    if (!i) return;
    const line = mesh(0.22, 26, 0.2, gloss('#4c837b', { roughness: 0.9 }), 0.08, 1);
    line.position.set(x - 5.8, -0.6, 0.1);
    board.add(line);
  });
  board.position.set(0, 23, -9);
  board.rotation.x = -0.07;
  group.add(board);
  for (const x of [-18, 18]) {
    const leg = thrown([[0, 0], [1, 0], [1, 0.8], [0.7, 1.2], [0.7, 9], [0, 9]], steel); // prettier-ignore
    leg.position.set(x, 0, -9.4);
    const foot = mesh(3, 1.1, 11, steel, 0.5, 3);
    foot.position.set(x, 0.55, -8.6);
    group.add(leg, foot);
  }

  /** One opening. The ring shows how well it fits, `score` from 0 to 1. */
  const card = (score, strong) => {
    const g = new T.Group();
    const paper = mesh(9.4, 6, 0.5, gloss(strong ? '#ffffff' : '#ebe8df', { roughness: 0.75 }), 0.22);
    g.add(paper);
    for (const [w, y, m] of [[4.6, 1.5, ink], [3.4, 0.2, pale], [4.2, -1.5, strong ? green : pale]]) { // prettier-ignore
      const words = mesh(w, 0.62, 0.16, m, 0.07, 1);
      words.position.set(-4 + w / 2, y, 0.28);
      g.add(words);
    }
    const track = ring(1.25, 0.16, pale);
    const mark = ring(1.25, 0.27, score > 0.55 ? green : score > 0.3 ? amber : gloss('#ff7a66'), score * Math.PI * 2);
    mark.rotation.z = Math.PI / 2 - score * Math.PI * 2;
    track.position.set(2.7, 0.7, 0.34);
    mark.position.set(2.7, 0.7, 0.4);
    const pin = new T.Mesh(new T.SphereGeometry(0.62, 24, 16), strong ? green : steel);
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
  const post = thrown([[0, 0], [2.6, 0], [2.6, 0.5], [0.9, 1], [0.8, 11], [0, 11]], steel); // prettier-ignore
  const outline = new T.Shape();
  outline.moveTo(-3.8, 0);
  outline.lineTo(3.8, 0);
  outline.lineTo(3.8, 4);
  outline.absarc(0, 4, 3.8, 0, Math.PI, false);
  outline.lineTo(-3.8, 0);
  const tin = (depth, colour) => {
    const m = new T.Mesh(
      new T.ExtrudeGeometry(outline, { depth, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 4, curveSegments: 28 }), // prettier-ignore
      colour,
    );
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const body = tin(11, gloss('#2f9c78'));
  body.position.set(0, 11, -6);
  const door = tin(0.4, green);
  door.scale.set(0.94, 0.94, 1);
  door.position.set(0, 11.2, 5.5);
  const mouth = mesh(5, 0.8, 0.4, gloss('#10131f'), 0.18);
  mouth.position.set(0, 16, 6.25);
  const flag = new T.Group();
  const stick = mesh(0.5, 6, 0.6, gloss('#ff5a45'), 0.2);
  stick.position.y = 3;
  const cloth = mesh(0.5, 2.2, 3.4, gloss('#ff5a45'), 0.2);
  cloth.position.set(0, 5.1, 1.5);
  const hinge = new T.Mesh(new T.SphereGeometry(0.75, 24, 16), steel);
  flag.add(stick, cloth, hinge);
  flag.position.set(4.5, 14, 1);
  mailbox.add(post, body, door, mouth, flag);
  mailbox.position.set(21, 0, 14);
  mailbox.rotation.y = -0.25;
  group.add(mailbox);

  const letter = new T.Group();
  const envelope = mesh(4.6, 0.35, 3.2, gloss('#fff8e8', { roughness: 0.8 }), 0.14);
  const seal = new T.Mesh(new T.SphereGeometry(0.5, 20, 14), gloss('#ff5a45'));
  seal.scale.y = 0.5;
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
        c.position.copy(place).add(new T.Vector3((1 - fly) * -34, Math.sin(fly * Math.PI) * 5, (1 - fly) * 20));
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
  abondhu: scrapCart,
  sj24: newsStand,
  arcaven: koiHeadset,
  tea: teaHills,
  iq: barbell,
  jobs: jobBoard,
};
