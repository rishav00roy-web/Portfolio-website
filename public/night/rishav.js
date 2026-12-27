/* Rishav, in blocks. Every part is sculpted from small cubes and hung on a
   simple skeleton, so any scene can pose him. One unit = one cube. */
window.Rishav = (() => {
  const T = THREE;
  const C = {
    skin: '#b27b54', skinLit: '#c38d65', skinDeep: '#96633f', lip: '#9c5a4c', stubble: '#5f3d2a',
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

  const flat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .5, ...o });
  const slab = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; return b; };

  /* Big head, small body, one cube = U units. Few cubes, so every one has to matter. */
  const U = 1.8, mat = r => new T.MeshStandardMaterial({ vertexColors: true, roughness: r });
  const cloth2 = mat(.85), skin2 = mat(.7), hair2 = mat(.8);

  function head() {
    const g = new T.Group(); // y = 0 is the chin
    g.add(sculpt(set => {
      box(set, -6, 6, 0, 10, -5, 5, (x, y, z) => {
        const ax = Math.abs(x), az = Math.abs(z);
        if (ax === 6 && az === 5) return null;
        if (y === 0 && (ax === 6 || az === 5)) return null;
        return y === 0 ? C.skinDeep : z === 5 && y === 3 && ax === 4 ? '#c5775b' : C.skinLit; // a little colour in the cheeks
      });
      set(0, 4, 6, '#cf9a70');                                                   // nose
      for (const x of [-2, -1, 1, 2]) set(x, 3, 5, '#9a6a49');                   // light moustache
      set(0, 1, 5, '#a5744f');
      for (const s of [-1, 1]) { set(s * 7, 4, 0, C.skin); set(s * 7, 5, 0, C.skinLit); }
    }, skin2, U));

    // hair: clipped at the sides, the top combed up and over to his left, a loose fringe on his right
    const tone = (x, y, z) => ['#1c181f', '#221d26', '#2a2430', '#1c181f', '#332c39'][Math.floor(rnd(x, y >> 1, z >> 1) * 5)];
    const top = [0, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 14, 14, 13, 0]; // height over each x
    g.add(sculpt(set => {
      for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) {
        const ax = Math.abs(x); if (ax === 6 && Math.abs(z) === 6) continue;
        const h = Math.max(11, top[x + 7] - (z < -4 ? 2 : z < -1 ? 1 : 0) - (rnd(x >> 1, 5, z) > .7 ? 1 : 0));
        for (let y = Math.abs(z) === 6 ? 9 : 11; y <= h; y++) set(x, y, z, tone(x, y, z));
      }
      for (let y = 2; y <= 10; y++) {
        for (let x = -6; x <= 6; x++) if (y > 2 || x % 3) set(x, y, -6, tone(x, y, 9));       // back
        for (let z = -5; z <= 4; z++) for (const s of [-1, 1]) if (y >= (z > 2 ? 8 : z > -2 ? 7 : z > -4 ? 4 : 3)) set(s * 7, y, z, y < 6 ? '#2c2528' : tone(s, y, z));
      }
      const fringe = [8, 8, 9, 8, 9, 9, 10, 10, 10, 11, 10, 11, 11];
      fringe.forEach((to, i) => { for (let y = 11; y >= to; y--) set(i - 6, y, 6, tone(i, y, 4)); });
      for (let x = -4; x <= 5; x++) for (let y = 12; y <= top[x + 7] - 1; y++) set(x, y, 6, tone(x, y, 4)); // the quiff leans forward
      for (let x = 0; x <= 4; x++) set(x, 13, 7, tone(x, 13, 5));
    }, hair2, U));

    const eyes = [], ink = flat('#17100f', { roughness: .25 }), dot = new T.MeshBasicMaterial({ color: '#ffffff' });
    for (const s of [-1, 1]) {
      const e = new T.Group(); e.position.set(s * 3 * U, 5.5 * U, 5.5 * U + .12);
      e.add(slab(U * 1.05, U * 2, .4, ink, 0, 0, 0)); e.children[0].castShadow = false;
      const d = slab(.62, .62, .1, dot, .42, .95, .24); d.castShadow = false; e.add(d); g.add(e); eyes.push(e);
    }
    const mouth = new T.Group(); g.add(mouth); { const m = flat('#84473a'); mouth.add(slab(U * 2.4, .7, .3, m, 0, 1.85 * U, 5.5 * U + .05), slab(.7, .7, .3, m, -U * 1.35, 2.15 * U, 5.5 * U + .05), slab(.7, .7, .3, m, U * 1.35, 2.15 * U, 5.5 * U + .05)); mouth.children.forEach(m => { m.castShadow = false; }); }
    const smile = new T.Group(); smile.visible = false; g.add(smile);
    smile.add(slab(U * 3, U * .95, .3, flat('#7c4034'), 0, 1.95 * U, 5.5 * U + .05), slab(.8, .8, .3, flat('#7c4034'), -U * 1.75, 2.45 * U, 5.5 * U + .05), slab(.8, .8, .3, flat('#7c4034'), U * 1.75, 2.45 * U, 5.5 * U + .05), slab(U * 2.5, U * .42, .3, flat('#f6f1ea'), 0, 2.12 * U, 5.5 * U + .16)); smile.children.forEach(m => { m.castShadow = false; });

    // browline glasses: heavy bar on top, thin wire below
    const glasses = new T.Group(), dark = flat('#0c0b10', { roughness: .5 }), wire = flat('#a9aebb', { roughness: .4 }), f = 6.55 * U;
    for (const s of [-1, 1]) {
      glasses.add(slab(U * 4.4, U * .85, .9, dark, s * 3 * U, 7.15 * U, f));
      glasses.add(slab(.42, U * 2.9, .42, wire, s * .95 * U, 5.4 * U, f), slab(.42, U * 2.9, .42, wire, s * 5.05 * U, 5.4 * U, f), slab(U * 4.1 + .42, .42, .42, wire, s * 3 * U, 3.95 * U, f));
      glasses.add(slab(.7, U * .6, U * 6.6, dark, s * 7.7 * U, 7.1 * U, 3.3 * U), slab(U * 2.9, U * .6, .8, dark, s * 6.45 * U, 7.15 * U, f - .1));
    }
    glasses.add(slab(U * 1.7, .5, .5, wire, 0, 6.6 * U, f)); glasses.children.forEach(m => { m.castShadow = false; });
    g.add(glasses);
    return { g, eyes, mouth, smile, glasses };
  }

  function torso(jacket) {
    return sculpt(set => {
      box(set, -3, 3, 0, 6, -2, 2, (x, y, z) => {
        const ax = Math.abs(x);
        if (!jacket) return y === 6 && z === 2 && ax < 2 ? C.skin : rnd(x, y, z) > .6 ? C.greyLit : C.greyTee;
        if (z === 2 && ax < 2) return y === 6 && !x ? C.skin : rnd(x, y, 1) > .5 ? '#8d95a6' : '#7f8798';
        return y === 0 ? '#17171d' : rnd(x, y, z) > .75 ? '#2f313c' : '#25262f';
      });
      if (!jacket) return;
      for (let y = 0; y <= 5; y++) for (const s of [-1, 1]) { set(s * 2, y, 3, y ? '#2b2c36' : '#17171d'); set(s * 3, y, 3, y ? '#25262f' : '#17171d'); }
      for (const s of [-1, 1]) { set(s * 2, 6, 3, '#3a3c49'); set(s * 3, 6, 3, '#3a3c49'); }
      set(3, 4, 4, '#ff5a45'); // a small badge
    }, cloth2, U);
  }
  const arm = (jacket, s) => sculpt(set => {
    box(set, -1, 1, -5, 1, -1, 1, (x, y, z) => {
      if (y === 1 && x === s) return null;
      if (jacket) return y === -5 ? '#17171d' : x === s && (y === -1 || y === -3) ? '#dfe3ec' : rnd(x + s, y, z) > .75 ? '#2f313c' : '#25262f';
      return y < -1 ? C.skinLit : C.greyTee;
    });
    box(set, -1, 1, -7, -6, -1, 1, C.skinLit);
  }, cloth2, U * .92);
  const leg = () => sculpt(set => {
    box(set, -1, 1, -3, 0, -1, 1, (x, y, z) => rnd(x, y, z) > .7 ? '#3a4263' : '#30375a');
    box(set, -1, 1, -4, -4, -1, 2, '#e8ebf2'); box(set, -1, 1, -5, -5, -1, 2, '#ff5a45');
    set(0, -4, 2, '#c9cedb');
  }, cloth2, U);

  function build() {
    const root = new T.Group(), hips = new T.Group(), spine = new T.Group(); root.add(hips); hips.add(spine);
    const hd = head(), skull = new T.Group(); skull.position.y = 6.5 * U; skull.add(hd.g); hd.g.position.y = U * .5; spine.add(skull);
    const J = { spine, head: skull }, wear = { jacket: [], tee: [] };
    const both = (parent, make) => ['jacket', 'tee'].forEach(k => { const m = make(k === 'jacket'); m.visible = k === 'jacket'; parent.add(m); wear[k].push(m); });
    both(spine, torso);
    for (const [n, s] of [['R', -1], ['L', 1]]) {
      const a = new T.Group(); a.position.set(s * 5.05 * U, 5 * U, 0); spine.add(a); both(a, j => arm(j, s));
      const l = new T.Group(); l.position.set(s * 1.75 * U, -.6 * U, 0); hips.add(l); l.add(leg());
      J['arm' + n] = a; J['leg' + n] = l;
    }
    const SEAT = 23, FEET = 6.1 * U;
    const POSES = {
      type: { y0: SEAT, spine: [.06, 0, 0], head: [.04, 0, 0], armR: [-1.22, 0, .16], armL: [-1.22, 0, -.16], legR: [-1.5, .08, 0], legL: [-1.5, -.08, 0] },
      hello: { y0: SEAT, spine: [-.03, 0, .03], head: [-.04, 0, -.07], armR: [-.35, 0, -2.2], armL: [-1.1, 0, -.16], legR: [-1.5, .1, 0], legL: [-1.5, -.1, 0] },
      listen: { y0: SEAT, spine: [0, 0, 0], head: [0, 0, .03], armR: [-1.12, 0, .2], armL: [-1.12, 0, -.2], legR: [-1.5, .1, 0], legL: [-1.5, -.1, 0] },
      stand: { y0: FEET, spine: [0, 0, 0], head: [0, 0, 0], armR: [.03, 0, -.12], armL: [-.03, 0, .12], legR: [0, 0, 0], legL: [0, 0, 0] },
      wave: { y0: FEET, spine: [0, 0, .04], head: [-.03, 0, -.08], armR: [-.35, 0, -2.2], armL: [0, 0, .16], legR: [0, 0, 0], legL: [0, 0, 0] },
      jump: { y0: FEET + 1, spine: [.08, 0, 0], head: [-.08, 0, 0], armR: [-.4, 0, -1.9], armL: [-.4, 0, 1.9], legR: [-.75, 0, 0], legL: [.45, 0, 0] }
    };
    POSES.walk = POSES.stand;
    let pose = 'type', blinkAt = 2, look = [0, 0], lk = [0, 0], step = 0, gait = 0, squash = 0;
    const cur = {}; for (const j in POSES.type) if (j !== 'y0') cur[j] = [...POSES.type[j]]; let y0 = SEAT;
    function update(t, dt) {
      const P = POSES[pose], k = 1 - Math.exp(-dt * 9), seated = P.y0 === SEAT;
      for (const j in cur) for (let i = 0; i < 3; i++) cur[j][i] += (P[j][i] - cur[j][i]) * k;
      y0 += (P.y0 - y0) * k; gait += ((pose === 'walk' ? 1 : 0) - gait) * k; squash *= Math.exp(-dt * 9);
      const add = {}, sw = Math.sin(step) * gait;
      if (pose === 'type') {
        const go = Math.sin(t * .9) + Math.sin(t * .37) > -.7 ? 1 : 0;
        add.armR = [Math.max(0, Math.sin(t * 17)) * -.09 * go, Math.sin(t * 2.3) * .07, 0]; add.armL = [Math.max(0, Math.sin(t * 14 + 1.7)) * -.09 * go, Math.sin(t * 1.9 + 1) * .07, 0];
        add.head = [Math.sin(t * 1.1) * .02, Math.sin(t * .6) * .05, 0];
      } else {
        if (pose === 'hello' || pose === 'wave') { add.armR = [0, 0, Math.sin(t * 8) * .24]; add.head = [0, 0, Math.sin(t * 2) * .03]; }
        else if (pose === 'listen') add.head = [Math.sin(t * .8) * .02, Math.sin(t * .5) * .06, 0];
        if (gait > .01) { add.legR = [sw * .72, 0, 0]; add.legL = [-sw * .72, 0, 0]; add.armR = [-sw * .62, 0, (add.armR || [0, 0, 0])[2]]; add.armL = [sw * .62, 0, 0]; add.spine = [.05 * gait, 0, Math.sin(step) * .035 * gait]; }
      }
      for (const j in cur) { const a = add[j] || [0, 0, 0]; J[j].rotation.set(cur[j][0] + a[0], cur[j][1] + a[1], cur[j][2] + a[2]); }
      hips.position.y = y0 + (seated ? 0 : Math.abs(Math.cos(step)) * gait * 1.1);
      const b = 1 + Math.sin(t * 2.1) * .008 - squash * .22; root.scale.set(2 - b, b, 2 - b);
      const kl = 1 - Math.exp(-dt * 7); lk[0] += (look[0] - lk[0]) * kl; lk[1] += (look[1] - lk[1]) * kl;
      J.head.rotation.y += lk[0] * .75; J.head.rotation.x += -lk[1] * .22;
      if (t > blinkAt + .13) blinkAt = t + 1.6 + Math.random() * 3.2;
      const shut = t > blinkAt; hd.eyes.forEach((e, i) => { e.scale.y = shut ? .16 : 1; e.position.x = (i ? 3 : -3) * U + lk[0] * .5; e.position.y = 5.5 * U + lk[1] * .3; });
      const glad = pose === 'hello' || pose === 'wave' || pose === 'jump'; hd.smile.visible = glad; hd.mouth.visible = !glad;
    }
    return {
      root, joints: J, update,
      set pose(p) { pose = p; }, get pose() { return pose; },
      snap() { const P = POSES[pose]; for (const j in cur) cur[j] = [...P[j]]; y0 = P.y0; gait = pose === 'walk' ? 1 : 0; },
      walk(d) { step += d; }, land() { squash = 1; },
      look(x, y) { look = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))]; },
      wear(k) { for (const n in wear) wear[n].forEach(m => { m.visible = n === k; }); },
      glasses(on) { hd.glasses.visible = on; }
    };
  }
  return { build, sculpt, box, rnd, slab, flat };
})();
