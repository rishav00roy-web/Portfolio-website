/* The set: desk, two walls, a window, the monitor and every light.
   It has a front side (he faces us) and a back side (we look over his shoulder). */
window.makeSet = (scene) => {
  const T = THREE, { sculpt, box, slab, flat, rnd } = Rishav;
  const front = new T.Group(), rear = new T.Group(), desk = new T.Group(); scene.add(front, rear, desk);
  const vox = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 });

  const fl = new T.Mesh(new T.PlaneGeometry(700, 500), flat('#1a1e3d', { roughness: .8 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);

  /* the wall behind him is stacked from big blocks, so it can come apart */
  const S = 12, spots = [];
  for (let r = 0; r < 14; r++) for (let c = -28; c <= 24; c++) {
    const x = c * S + (r % 2 ? S / 2 : 0), y = r * S + S / 2;
    if (x > 8 && x < 82 && y > 34 && y < 86) continue; // the window
    spots.push(x, y, -68 - rnd(c, r, 5) * 1.6);
  }
  const N = spots.length / 3, wall = new T.InstancedMesh(new T.BoxGeometry(S + .02, S + .02, S), flat('#30365f', { roughness: .95 }), N);
  wall.receiveShadow = true; wall.frustumCulled = false; const tone = new T.Color();
  for (let i = 0; i < N; i++) { tone.setHSL(.64, .32, .40 + rnd(i, 1, 1) * .10); wall.setColorAt(i, tone); } front.add(wall);

  const town = new T.Group(); front.add(town);
  const lamp = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  const city = sculpt(set => { for (let x = -60; x <= 60; x++) { const h = 6 + Math.floor(rnd(x >> 2, 4, 1) * 16 + rnd(x, 9, 1) * 2); for (let y = 0; y < h; y++) set(x, y, 0, rnd(x, y, 7) > .925 ? (rnd(y, x, 2) > .5 ? '#ffc982' : '#d9905c') : y === h - 1 ? '#1d2553' : '#171d45'); } }, lamp, 3.2);
  city.castShadow = city.receiveShadow = false; city.position.set(20, 14, -190); town.add(city);
  const stars = new T.BufferGeometry(), sp = []; for (let i = 0; i < 420; i++) sp.push((rnd(i, 1, 0) - .5) * 900, 70 + rnd(i, 2, 0) * 300, -260 - rnd(i, 3, 0) * 60);
  stars.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  const starM = new T.PointsMaterial({ color: '#cfd8ff', size: 1.7, fog: false, transparent: true, opacity: .8 }); town.add(new T.Points(stars, starM));
  const sill = new T.Group(), sm = flat('#11152f'); front.add(sill);
  for (const [w, h, x, y] of [[77, 3, 45, 35.5], [77, 3, 45, 84.5], [3, 52, 8, 60], [3, 52, 82, 60], [2, 50, 45, 60]]) sill.add(slab(w, h, 4, sm, x, y, -61));

  /* what he looks at when we stand behind him */
  const far = new T.Mesh(new T.PlaneGeometry(700, 260), flat('#262b52', { roughness: .95 })); far.rotation.y = Math.PI; far.position.set(0, 120, 74); rear.add(far);
  const strip = new T.Mesh(new T.BoxGeometry(150, 1.1, 1.1), new T.MeshBasicMaterial({ color: '#ff4a3d' })); strip.position.set(0, 82, 72); rear.add(strip);
  for (const [x, y, w, h] of [[-58, 58, 20, 15], [58, 60, 15, 20], [82, 52, 14, 14]]) rear.add(slab(w, h, 1.6, flat('#171b38'), x, y, 72.5), slab(w - 3, h - 3, 1.8, flat(['#8f2433', '#39408a', '#5d3a63'][Math.abs(x + y) % 3]), x, y, 72.2));

  /* desk */
  const wood = sculpt(set => box(set, -21, 21, 0, 0, 0, 13, (x, y, z) => rnd(x >> 2, 0, z) > .5 ? '#4a3140' : '#543847'), vox, 2); wood.position.set(0, 25.6, 13); desk.add(wood);
  for (const x of [-39, 39]) desk.add(slab(3, 25, 24, flat('#241b2c'), x, 12.4, 26));
  const kb = new T.Group(); kb.position.set(0, 27.1, 17.4); desk.add(kb); kb.add(slab(25, .9, 9.4, flat('#14151d'), 0, 0, 0));
  const keys = [], keyI = new T.InstancedMesh(new T.BoxGeometry(1.35, .8, 1.35), new T.MeshBasicMaterial(), 70), mt = new T.Matrix4();
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { mt.setPosition((c - 6.5) * 1.68, .75, (r - 2) * 1.72); keyI.setMatrixAt(keys.length, mt); keys.push([c, r]); }
  kb.add(keyI); desk.add(slab(3, 1.6, 4.6, flat('#1d1f2b'), 18, 27.5, 18));
  const mug = sculpt(set => { box(set, -2, 2, 0, 4, -2, 2, (x, y, z) => Math.abs(x) === 2 && Math.abs(z) === 2 ? null : y === 4 && Math.abs(x) < 2 && Math.abs(z) < 2 ? null : '#f1f2f8'); box(set, 3, 3, 1, 3, 0, 0, '#f1f2f8'); }, vox); mug.position.set(-21, 27.1, 19); desk.add(mug);
  const helmet = sculpt(set => {
    const p = ['#d8f03a', '#ff4a3d', '#15161f', '#d8f03a'];
    box(set, -5, 5, 0, 9, -5, 6, (x, y, z) => (x / 5.6) ** 2 + ((y - 4) / 6) ** 2 + ((z - .5) / 6.4) ** 2 > 1 ? null : z > 3 && y > 2 && y < 7 ? '#1b2030' : p[Math.floor(rnd((x + y) >> 1, (y - z) >> 1, 2) * 4)]);
  }, vox, 1.05); helmet.position.set(31, 27.1, 24); helmet.rotation.y = .5; desk.add(helmet);

  /* monitor: the picture flips over tile by tile when it changes */
  const mon = new T.Group(); desk.add(mon);
  mon.add(slab(46, 27, 1.6, flat('#15161f'), 0, 19.5, 0), slab(3, 8, 2, flat('#15161f'), 0, 4, 1.4), slab(15, 1, 9, flat('#15161f'), 0, .5, 1));
  const cv = document.createElement('canvas'); cv.width = 1536; cv.height = 864; const g = cv.getContext('2d'); g.scale(1.5, 1.5); g.imageSmoothingQuality = 'high';
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const glass = new T.MeshBasicMaterial({ map: tex, toneMapped: false }), screen = new T.Mesh(new T.PlaneGeometry(44, 24.75), glass); screen.rotation.y = Math.PI; screen.position.set(0, 19.5, -.86); mon.add(screen);
  const pics = {}; let now = 'name', next = null, flip = 1, caret = -1, typed = 0, fit = .8;
  const get = id => pics[id] ||= (() => { const im = new Image(); im.src = `img/${id}.webp`; return im; })();
  const paint = (id, t) => {
    if (id !== 'name') { const im = get(id); if (im.complete && im.naturalWidth) g.drawImage(im, 0, 0, 1024, 576); return; }
    g.fillStyle = '#ff4a3d'; g.fillRect(0, 0, 1024, 576); g.fillStyle = '#180403'; g.fontStretch = 'expanded'; g.font = "850 100px 'Anybody'"; g.letterSpacing = '-4px';
    // sized so the whole word shows even when a phone only sees the middle of the screen
    const z = 100 * fit * 1024 / (g.measureText('Work').width + 22), x0 = 512 - fit * 512; g.font = `850 ${z}px 'Anybody'`; g.letterSpacing = -.04 * z + 'px';
    const word = 'Work'.slice(0, typed); g.fillText(word, x0, 288 + z * .35); if (t % 1.1 < .6 || typed % 4) g.fillRect(x0 + (word ? g.measureText(word).width + z * .07 : 0), 288 - z * .38, z * .1, z * .76);
  };
  const TX = 16, TY = 9;
  function screenTick(t, dt) {
    if (next && now !== next) {
      if (next !== 'name' && !(get(next).complete && get(next).naturalWidth)) return;
      flip += dt * 1.5; paint(now, 0);
      const w = 1024 / TX, h = 576 / TY, im = next === 'name' ? null : get(next);
      for (let y = 0; y < TY; y++) for (let x = 0; x < TX; x++) {
        const q = Math.max(0, Math.min(1, flip * 1.7 - (x + y) / (TX + TY) * .7 - rnd(x, y, 3) * .15)); if (!q) continue;
        const k = q < .5 ? 1 - q * 2 : q * 2 - 1, cx = x * w + w / 2;
        g.fillStyle = '#0d1022'; g.fillRect(x * w, y * h, w + 1, h + 1);
        if (q >= .5) { if (im) g.drawImage(im, x * w, y * h, w, h, cx - w / 2 * k, y * h, w * k + .6, h + .6); else { g.fillStyle = '#ff4a3d'; g.fillRect(cx - w / 2 * k, y * h, w * k + .6, h + .6); } }
      }
      if (flip >= 1) { now = next; next = null; paint(now, t); }
      tex.needsUpdate = true;
    } else if (now === 'name') { const c = (t % 1.1 < .6) + typed * 2; if (c !== caret) { caret = c; paint('name', t); tex.needsUpdate = true; } }
  }
  const show = (id, hard) => { if (hard) { if (id === 'name' || (get(id).complete && get(id).naturalWidth)) { now = id; next = null; flip = 1; paint(id, 0); tex.needsUpdate = true; } return; } if (id === (next || now)) return; if (next && flip > .1) { now = flip > .5 ? next : now; } next = id; flip = 0; get(id === 'name' ? 'abondhu' : id); };

  const chair = new T.Group();
  chair.add(sculpt(set => {
    box(set, -5, 5, 8, 9, -5, 4, '#7a1d2b'); box(set, -5, 5, 10, 23, -6, -5, (x, y) => Math.abs(x) === 5 && y > 21 ? null : Math.abs(x) < 2 ? '#8f2433' : '#5d1522');
    box(set, -1, 1, 3, 7, -1, 1, '#2a2c3a'); box(set, -6, 6, 1, 2, -1, 0, '#2a2c3a'); box(set, -1, 0, 1, 2, -6, 6, '#2a2c3a');
  }, vox, 1.75));

  const WING = ['...1.....11.', '.1..1..11111', '1....1111111', '1..111112211', '1.1111122211', '111111112211', '1111111111..', '1..11111111.', '1...1122111.', '1....11111..', '......111...'];
  const wm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: '#ff4a3d', emissiveIntensity: .4 });
  const wing = s => { const w = sculpt(set => WING.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.' && x) set(s * x, 0, y - 5, c === '2' ? '#fff3e2' : '#ff5a45'); })), wm, .42); w.castShadow = w.receiveShadow = false; return w; };
  const fly = new T.Group(), wL = wing(1), wR = wing(-1), bod = slab(.5, .6, 4.4, flat('#1a1420'), 0, 0, 0); bod.castShadow = false; fly.add(wL, wR, bod); scene.add(fly);

  /* lights */
  const L = {
    hemi: new T.HemisphereLight('#8f9be0', '#2a1c3c', .8),
    key: new T.SpotLight('#a9d2ff', 1500, 130, 1.05, .9, 1.7),
    front: new T.DirectionalLight('#ffd9b8', 1.9),
    rim: new T.SpotLight('#ff3b30', 15000, 240, .9, .9, 1.8),
    cool: new T.PointLight('#5f8cff', 1500, 130, 1.8),
    glow: new T.PointLight('#ff4a6a', 200, 46, 1.6),
    wash: new T.PointLight('#ffffff', 0, 170, 1.5)
  };
  L.front.position.set(50, 84, 88); L.front.castShadow = true; L.front.shadow.mapSize.set(1024, 1024);
  Object.assign(L.front.shadow.camera, { left: -60, right: 60, top: 80, bottom: -70, near: 20, far: 260 }); L.front.shadow.bias = -.0012; L.front.shadow.normalBias = .5; L.front.shadow.radius = 5;
  L.rim.position.set(-62, 74, -48); L.rim.target.position.set(0, 42, 0); L.cool.position.set(34, 66, -26); L.glow.position.set(0, 31, 19); L.wash.position.set(0, 56, 58);
  scene.add(...Object.values(L), L.key.target, L.rim.target);

  function side(back, intro) {
    front.visible = !back; rear.visible = back;
    if (back) { mon.position.set(0, 26.6, 37); mon.rotation.y = 0; L.key.position.set(0, 47, 33); L.key.target.position.set(0, 44, 0); helmet.position.x = -31; mug.position.x = 21; }
    else if (intro) { mon.position.set(-16, 26.6, 24); mon.rotation.y = -2.78; L.key.position.set(-10, 50, 32); L.key.target.position.set(14, 22, 62); helmet.position.x = 33; mug.position.x = 14; }
    else { mon.position.set(-29, 26.6, 26); mon.rotation.y = -.92; L.key.position.set(-24, 50, 21); L.key.target.position.set(2, 42, 0); helmet.position.x = 31; mug.position.x = -21; }
  }
  const type = (n, aspect) => { typed = n; const f = Math.min(.8, .8 * aspect / 1.78); if (f !== fit) { fit = f; caret = -1; } };

  // a glow over the rooftops for when the walls are gone
  const gc = document.createElement('canvas'); gc.width = 4; gc.height = 256; const gx = gc.getContext('2d'), gr = gx.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(58,44,120,0)'); gr.addColorStop(.55, 'rgba(92,48,120,.55)'); gr.addColorStop(1, 'rgba(226,74,84,.95)'); gx.fillStyle = gr; gx.fillRect(0, 0, 4, 256);
  const gt = new T.CanvasTexture(gc); gt.colorSpace = T.SRGBColorSpace;
  const dusk = new T.Mesh(new T.PlaneGeometry(1400, 260), new T.MeshBasicMaterial({ map: gt, transparent: true, fog: false, depthWrite: false })); dusk.position.set(0, 118, -230); town.add(dusk);
  return { type, front, rear, desk, wall, spots, N, town, sill, mon, screen, chair, fly, wL, wR, keys, keyI, strip, L, side, show, screenTick, get, floor: fl };
};
