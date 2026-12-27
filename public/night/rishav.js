/* Rishav, in blocks. Every part is sculpted from small cubes and hung on a
   simple skeleton, so any scene can pose him. One unit = one cube. */
window.Rishav = (() => {
  const T = THREE;
  const C = {
    skin: '#a9714a', skinLit: '#b87f56', skinDeep: '#8a5838', lip: '#9c5a4c', stubble: '#5f3d2a',
    hair: '#151318', hairLit: '#1f1c23', hairTop: '#2a262e', brow: '#1a1416',
    jacket: '#22232b', jacketLit: '#2e303a', jacketDeep: '#18191f', zip: '#5b606e', print: '#d5d9e2',
    tee: '#4c5463', teeLit: '#596274', greyTee: '#a9aeb8', greyLit: '#bcc1ca',
    trouser: '#1d1f27', trouserLit: '#272a34', shoe: '#2b2530', sole: '#cfd3da'
  };
  const rnd = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };

  /* cubes to one mesh: hidden faces dropped, corners darkened where cubes meet */
  const FACES = [
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]
  ];
  function sculpt(fill, material, size = 1) {
    const map = new Map(), key = (x, y, z) => x + ',' + y + ',' + z;
    fill((x, y, z, c) => c ? map.set(key(x, y, z), [x, y, z, c]) : map.delete(key(x, y, z)));
    const has = (x, y, z) => map.has(key(x, y, z)) ? 1 : 0;
    const pos = [], nor = [], col = [], idx = [], k = new T.Color();
    for (const [x, y, z, c] of map.values()) for (const [n, u, v] of FACES) {
      if (has(x + n[0], y + n[1], z + n[2])) continue;
      const b = pos.length / 3, ao = [];
      k.set(c); const j = .94 + rnd(x, y, z) * .12;
      for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = i => [x, y, z][i] + (n[i] + u[i] * s + v[i] * t) * .5;
        pos.push(p(0) * size, p(1) * size, p(2) * size); nor.push(...n);
        const at = (a, d) => has(x + n[0] + u[0] * a + v[0] * d, y + n[1] + u[1] * a + v[1] * d, z + n[2] + u[2] * a + v[2] * d);
        const s1 = at(s, 0), s2 = at(0, t), cn = at(s, t);
        const o = s1 && s2 ? .5 : 1 - (s1 + s2 + cn) * .15; ao.push(o);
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
    const m = new T.Mesh(g, material); m.castShadow = m.receiveShadow = true;
    return m;
  }
  const box = (set, x0, x1, y0, y1, z0, z1, c) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++)
      set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
  };

  const cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
  const skin = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
  const hairM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
  const flat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .5, ...o });
  const slab = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; return b; };

  /* ---------- head: 17 wide, face looks down +z ---------- */
  function head() {
    const g = new T.Group();
    g.add(sculpt(set => {
      box(set, -8, 8, 0, 17, -7, 7, (x, y, z) => {
        // take the corners off so the jaw and skull read as round
        const ax = Math.abs(x), edge = (ax === 8) + (z === 7 || z === -7);
        if (edge === 2) return null;
        if (y === 0 && (ax > 5 || z < -4 || z > 6)) return null;
        if (y === 1 && (ax > 6 || (ax === 6 && z > 5))) return null;
        if (y === 2 && ax === 8) return null;
        if (y < 3) return C.skinDeep;
        return y > 12 || (ax < 7 && y > 5) ? C.skinLit : C.skin;
      });
      // sockets for the eyes
      for (const s of [-1, 1]) box(set, Math.min(s * 3, s * 5), Math.max(s * 3, s * 5), 8, 9, 7, 7, null);
      // nose
      box(set, -1, 1, 5, 6, 8, 8, C.skinLit); box(set, 0, 0, 7, 8, 8, 8, C.skinLit); set(0, 5, 9, C.skinLit);
      set(-1, 5, 8, C.skin); set(1, 5, 8, C.skin);
      // light moustache, lips, a touch of beard on the chin
      for (let x = -3; x <= 3; x++) set(x, 4, 7, Math.abs(x) === 0 ? C.skinDeep : C.stubble);
      for (let x = -2; x <= 2; x++) set(x, 3, 7, C.lip);
      for (let x = -1; x <= 1; x++) set(x, 1, 7, C.stubble); set(0, 0, 7, C.stubble);
      // ears
      for (const s of [-1, 1]) { box(set, s * 9, s * 9, 6, 9, -1, 1, C.skin); set(s * 9, 6, 1, C.skinDeep); }
    }, skin));

    // hair: tight at the sides, tall and swept across, fringe falling to one side
    g.add(sculpt(set => {
      const tone = (x, y, z) => { const r = rnd(x, 3, z); return y > 21 && r > .55 ? C.hairTop : r > .62 ? C.hairLit : C.hair; };
      for (let x = -9; x <= 9; x++) for (let z = -8; z <= 9; z++) {
        const ax = Math.abs(x);
        const lift = Math.max(18.3, 23.6 - Math.pow(ax / 9.6, 2.6) * 5 - Math.pow((z - 1.5) / 10.5, 2) * 4.4 + x * .16 + (rnd(x >> 1, 9, z >> 1) - .5) * 2.4);
        const corner = ax === 9 && (z < -6 || z > 7); if (corner) continue;
        const inside = ax < 9 && z > -8 && z < 8;
        const from = inside ? 18 : z >= 8 ? 16 + (ax > 7 ? 1 : 0) : 15;
        for (let y = from; y <= lift; y++) set(x, y, z, tone(x, y, z));
      }
      // sides and back, cut short
      for (let y = 4; y <= 17; y++) {
        for (let z = -7; z <= 5; z++) for (const s of [-1, 1]) {
          const low = z > 2 ? 11 : z > -2 ? 10 : z > -5 ? 6 : 5;
          if (y >= low + (rnd(s, 1, z) > .6 ? 1 : 0)) set(s * 9, y, z, y < 11 ? '#231d20' : tone(s, y, z));
        }
        for (let x = -8; x <= 8; x++) if (y >= 4 + (rnd(x, 2, 0) > .5 ? 1 : 0)) set(x, y, -8, tone(x, y, 1));
      }
      // the fringe: locks of different lengths, longest over his right eye
      const drop = [15, 14, 13, 13, 12, 13, 12, 13, 14, 13, 14, 15, 14, 15, 15, 16, 16];
      drop.forEach((to, i) => { for (let y = 17; y >= to; y--) set(i - 8, y, 8, tone(i, y, 2)); });
      drop.forEach((to, i) => { if (i % 3 !== 2) for (let y = 19; y >= to + 2; y--) set(i - 8, y, 9, tone(i, y, 5)); });
      // stray tips on top
      for (const [x, z, h] of [[4, 2, 25], [6, -1, 24], [1, 4, 25], [-3, 1, 23], [7, 3, 23], [3, -4, 23]]) for (let y = 18; y <= h; y++) set(x, y, z, C.hairTop);
    }, hairM));

    // eyes and brows move, so they are their own pieces
    const eyes = [], lids = [], brows = [];
    for (const s of [-1, 1]) {
      const e = new T.Group(); e.position.set(s * 4, 8.5, 7);
      e.add(slab(3, 2, .6, flat('#f3efe9', { roughness: .3 }), 0, 0, -.1));
      const pupil = slab(1.5, 1.9, .3, flat('#21130d', { roughness: .15 }), 0, 0, .35); e.add(pupil);
      pupil.add(slab(.45, .45, .1, new T.MeshBasicMaterial({ color: '#ffffff' }), .35, .5, .18));
      const lid = slab(3.05, 2.05, .8, flat(C.skin, { roughness: .62 }), 0, 2, .32); lid.visible = false; e.add(lid);
      g.add(e); eyes.push(pupil); lids.push(lid);
      const b = slab(4.6, 1.05, .9, flat(C.brow, { roughness: .9 }), s * 4.1, 11.35, 7.7); b.rotation.z = -s * .02; g.add(b); brows.push(b);
    }
    // a closed smile that widens when he greets you
    const smile = new T.Group();
    for (const s of [-1, 1]) smile.add(slab(1, 1, .5, flat(C.lip), s * 2.7, 3.35, 7.75));
    smile.add(slab(4.4, .95, .5, flat('#e9e2d8', { roughness: .3 }), 0, 2.75, 7.72), slab(4.4, .5, .5, flat(C.lip), 0, 2.05, 7.74));
    smile.visible = false; g.add(smile);

    // browline glasses: heavy top bar, thin metal below
    const glasses = new T.Group(), dark = flat('#0c0d11', { roughness: .55 }), metal = flat('#b9bec8', { metalness: .9, roughness: .25 });
    const lens = new T.MeshStandardMaterial({ color: '#9fd0ff', transparent: true, opacity: .07, roughness: .05, metalness: .3, depthWrite: false });
    for (const s of [-1, 1]) {
      glasses.add(slab(6.9, 1.25, .8, dark, s * 4.35, 10.25, 9.6));
      glasses.add(slab(.9, 1.6, .8, dark, s * 8.1, 10.2, 9.5));
      glasses.add(slab(.28, 3.4, .28, metal, s * 1.35, 8, 9.6), slab(.28, 3.4, .28, metal, s * 7.4, 8, 9.6), slab(5.8, .28, .28, metal, s * 4.38, 6.3, 9.6));
      const l = slab(5.9, 3.4, .08, lens, s * 4.38, 8, 9.55); l.castShadow = false; glasses.add(l);
      glasses.add(slab(.5, .7, 10, dark, s * 9.75, 10, 4.6));
    }
    glasses.add(slab(2, .5, .5, metal, 0, 9.9, 9.7));
    g.add(glasses);
    return { g, eyes, lids, brows, smile, glasses };
  }

  /* ---------- body ---------- */
  function torso(jacket) {
    return sculpt(set => {
      box(set, -7, 7, 0, 16, -4, 4, (x, y, z) => {
        const ax = Math.abs(x);
        if (ax === 7 && Math.abs(z) === 4) return null;
        if (y === 16 && ax > 5) return null;
        const tee = jacket ? (rnd(x >> 1, y >> 1, z) > .6 ? C.teeLit : C.tee) : (rnd(x >> 1, y >> 1, z) > .55 ? C.greyLit : C.greyTee);
        if (!jacket) return z === 4 && y > 13 && ax <= y - 14 ? C.skin : tee;
        if (z === 4 && ax < 3) return y > 14 && ax < 2 ? C.skin : tee;
        if (y < 2) return C.jacketDeep;
        return rnd(x, y >> 1, z) > .72 ? C.jacketLit : C.jacket;
      });
      if (!jacket) return;
      // open front, zip and collar
      for (const s of [-1, 1]) {
        for (let y = 0; y <= 15; y++) { set(s * 3, y, 5, C.zip); box(set, Math.min(s * 4, s * 6), Math.max(s * 4, s * 6), y, y, 5, 5, y < 2 ? C.jacketDeep : C.jacket); }
        box(set, Math.min(s * 3, s * 5), Math.max(s * 3, s * 5), 16, 18, 3, 4, C.jacketLit);
        box(set, s * 5, s * 5, 16, 18, -4, 3, C.jacketLit);
        box(set, Math.min(s * 4, s * 5), Math.max(s * 4, s * 5), 5, 5, 6, 6, C.jacketDeep);
      }
      box(set, -5, 5, 16, 18, -5, -4, C.jacketLit);
    }, cloth);
  }
  const upperArm = (jacket, s) => sculpt(set => box(set, -2, 2, -9, 2, -2, 2, (x, y, z) => {
    if (y === 2 && (Math.abs(x) === 2 || Math.abs(z) === 2)) return null;
    if (jacket) return rnd(x, y, z) > .75 ? C.jacketLit : C.jacket;
    return y < -5 ? C.skin : y === -5 ? '#8f949e' : C.greyTee;
  }), jacket ? cloth : skin);
  const foreArm = (jacket, s) => sculpt(set => {
    if (jacket) {
      box(set, -2, 2, -8, 0, -2, 2, (x, y, z) => {
        if (y === -8) return C.jacketDeep;
        // white block print down one sleeve
        if (s < 0 && x === -2 && y < -1 && y > -8) return y === -3 || y === -5 ? C.print : C.jacket;
        return C.jacket;
      });
    } else box(set, -2, 2, -8, 0, -2, 2, C.skin);
  }, jacket ? cloth : skin);
  const hand = s => { const g = sculpt(set => { box(set, -2, 1, -12, -9, -1, 1, C.skin); set(s < 0 ? 2 : -3, -10, 1, C.skin); set(s < 0 ? 2 : -3, -11, 1, C.skin); for (const x of [-1, 1]) set(x, -12, 1, C.skinDeep); }, skin); g.position.x = .5; return g; };
  const thigh = () => sculpt(set => box(set, -3, 3, -11, 2, -3, 3, (x, y, z) => Math.abs(x) === 3 && Math.abs(z) === 3 ? null : rnd(x, y, z) > .8 ? C.trouserLit : C.trouser), cloth);
  const shin = () => sculpt(set => {
    box(set, -2, 2, -9, 1, -2, 2, (x, y, z) => rnd(x, y, z) > .8 ? C.trouserLit : C.trouser);
    box(set, -3, 3, -11, -10, -3, 5, (x, y, z) => Math.abs(x) === 3 && (z > 3 || z === -3) ? null : C.shoe);
    box(set, -3, 3, -12, -12, -3, 5, (x, y, z) => Math.abs(x) === 3 && z === 5 ? null : C.sole);
    set(-1, -10, 4, C.sole); set(1, -10, 4, C.sole); set(0, -10, 3, C.sole);
  }, cloth);

  /* ---------- skeleton ---------- */
  function build() {
    const root = new T.Group(), hips = new T.Group(); root.add(hips);
    const spine = new T.Group(); hips.add(spine);
    const neck = new T.Group(); neck.position.y = 16; spine.add(neck);
    neck.add(sculpt(set => box(set, -3, 3, 0, 3, -3, 2, C.skinDeep), skin));
    const hd = head(), skull = new T.Group(); skull.position.y = 3; skull.add(hd.g); neck.add(skull);
    const J = { hips, spine, head: skull }, wear = { jacket: [], tee: [] };
    const both = (parent, make) => ['jacket', 'tee'].forEach(k => { const m = make(k === 'jacket'); m.visible = k === 'jacket'; parent.add(m); wear[k].push(m); });
    both(spine, torso);
    for (const [n, s] of [['R', -1], ['L', 1]]) {
      const a = new T.Group(); a.position.set(s * 9.7, 13.5, 0); spine.add(a);
      both(a, j => upperArm(j, s));
      const e = new T.Group(); e.position.y = -9; a.add(e); both(e, j => foreArm(j, s)); e.add(hand(s));
      const l = new T.Group(); l.position.set(s * 3.7, 0, 0); hips.add(l); l.add(thigh());
      const k = new T.Group(); k.position.y = -11; l.add(k); k.add(shin());
      Object.assign(J, { ['arm' + n]: a, ['elbow' + n]: e, ['leg' + n]: l, ['knee' + n]: k });
    }
    // joints hold [x, y, z] turns; y0 is hip height
    const POSES = {
      type: { y0: 21, spine: [.10, 0, 0], head: [.03, -.34, 0], armR: [-.52, 0, -.10], armL: [-.52, 0, .10], elbowR: [-1.02, .0, .20], elbowL: [-1.02, 0, -.20], legR: [-1.52, .10, 0], legL: [-1.52, -.10, 0], kneeR: [1.42, 0, 0], kneeL: [1.60, 0, 0] },
      hello: { y0: 21, spine: [-.04, 0, .03], head: [-.03, 0, -.07], armR: [-.35, 0, -2.45], armL: [-.45, 0, .12], elbowR: [-.25, 0, -.35], elbowL: [-.95, 0, -.45], legR: [-1.48, .16, 0], legL: [-1.48, -.16, 0], kneeR: [1.42, 0, 0], kneeL: [1.52, 0, 0] },
      listen: { y0: 21, spine: [-.02, 0, 0], head: [.0, 0, .03], armR: [-.50, 0, -.06], armL: [-.50, 0, .06], elbowR: [-1.0, 0, .62], elbowL: [-1.0, 0, -.62], legR: [-1.50, .12, 0], legL: [-1.50, -.12, 0], kneeR: [1.42, 0, 0], kneeL: [1.52, 0, 0] },
      stand: { y0: 23, spine: [0, 0, 0], head: [0, 0, 0], armR: [.04, 0, -.10], armL: [-.02, 0, .10], elbowR: [-.18, 0, 0], elbowL: [-.22, 0, 0], legR: [-.03, .06, -.02], legL: [.03, -.06, .02], kneeR: [.03, 0, 0], kneeL: [.02, 0, 0] }
    };
    let pose = 'type', blinkAt = 2, look = [0, 0], lk = [0, 0];
    const cur = {}; for (const j in POSES.type) if (j !== 'y0') cur[j] = [...POSES.type[j]]; let y0 = 21;
    function update(t, dt) {
      const P = POSES[pose], k = 1 - Math.exp(-dt * 6.5);
      for (const j in cur) for (let i = 0; i < 3; i++) cur[j][i] += (P[j][i] - cur[j][i]) * k;
      y0 += (P.y0 - y0) * k;
      const add = {}, breathe = Math.sin(t * 1.7);
      if (pose === 'type') {
        // bursts of typing with small pauses, like a person
        const go = Math.sin(t * .9) + Math.sin(t * .37) > -.7 ? 1 : 0;
        add.elbowR = [Math.max(0, Math.sin(t * 17)) * -.10 * go, Math.sin(t * 2.3) * .10, 0]; add.elbowL = [Math.max(0, Math.sin(t * 14 + 1.7)) * -.10 * go, Math.sin(t * 1.9 + 1) * .10, 0];
        add.head = [Math.sin(t * 1.1) * .025, Math.sin(t * .6) * .05, 0];
      } else if (pose === 'hello') { add.elbowR = [0, 0, Math.sin(t * 7.2) * .34]; add.head = [0, 0, Math.sin(t * 1.8) * .03]; }
      else if (pose === 'listen') { add.head = [Math.sin(t * .8) * .02, Math.sin(t * .5) * .06, Math.sin(t * .43) * .03]; }
      else { add.armR = [Math.sin(t * 1.7) * .03, 0, 0]; add.armL = [-Math.sin(t * 1.7) * .03, 0, 0]; }
      for (const j in cur) { const a = add[j] || [0, 0, 0]; J[j].rotation.set(cur[j][0] + a[0], cur[j][1] + a[1], cur[j][2] + a[2]); }
      hips.position.y = y0; spine.scale.y = 1 + breathe * .006;
      lk[0] += (look[0] - lk[0]) * k; lk[1] += (look[1] - lk[1]) * k;
      J.head.rotation.y += lk[0] * .55; J.head.rotation.x += -lk[1] * .28;
      hd.eyes.forEach(e => { e.position.x = lk[0] * .6; e.position.y = lk[1] * .12; });
      if (t > blinkAt) { if (t > blinkAt + .13) blinkAt = t + 1.6 + Math.random() * 3.4; }
      const shut = t > blinkAt; hd.lids.forEach(l => { l.visible = shut; l.position.y = 0; });
      hd.smile.visible = pose === 'hello'; hd.brows.forEach(b => { b.position.y += ((pose === 'hello' ? 12.5 : 11.9) - b.position.y) * k; b.rotation.z += ((pose === 'hello' ? -.045 : -.03) * Math.sign(b.position.x) - b.rotation.z) * k; });
    }
    return {
      root, joints: J, update,
      set pose(p) { pose = p; }, get pose() { return pose; },
      snap() { const P = POSES[pose]; for (const j in cur) cur[j] = [...P[j]]; y0 = P.y0; },
      look(x, y) { look = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))]; },
      wear(k) { for (const n in wear) wear[n].forEach(m => { m.visible = n === k; }); },
      glasses(on) { hd.glasses.visible = on; }
    };
  }
  return { build, sculpt, box, rnd, slab, flat };
})();
