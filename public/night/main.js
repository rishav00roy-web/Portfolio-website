/* Director: turns the scroll position into camera, lights and acting. */
{
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], T = window.THREE, root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), span = (v, a, b) => clamp((v - a) / (b - a));

  /* ---------- page behaviour that needs no 3D ---------- */
  const smooth = !still && !touch && window.Lenis ? new Lenis({ lerp: .1 }) : null;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), t = a && $(a.getAttribute('href')); if (!t) return;
    e.preventDefault();
    const top = t.id === 'top' ? 0 : t.getBoundingClientRect().top + scrollY + (t.id === 'work' ? innerHeight * .06 : 0);
    if (smooth) smooth.scrollTo(top, { duration: Math.min(3.4, 1.2 + Math.abs(top - scrollY) / innerHeight * .28), easing: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 });
    else scrollTo({ top, behavior: still ? 'instant' : 'smooth' });
    const h = $('h1,h2', t); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  });
  $('#copy').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText('rishav2000roy@gmail.com'); b.textContent = 'Address copied'; } catch { b.textContent = 'Select it below'; }
    $('#live').textContent = b.textContent; setTimeout(() => { b.textContent = 'Copy my address'; }, 2200);
  });
  const bar = $('.bar'); let barY = 0;
  const barTick = () => { const y = scrollY; if (Math.abs(y - barY) > 8) { bar.classList.toggle('away', y > barY && y > innerHeight * .5); barY = y; } };

  // no graphics chip in use? then ask for a cheaper picture that still runs smoothly
  const full = /full/.test(location.search);
  const weak = !full && (() => { try { const c = document.createElement('canvas').getContext('webgl2'), i = c.getExtension('WEBGL_debug_renderer_info'), n = i ? c.getParameter(i.UNMASKED_RENDERER_WEBGL) : ''; c.getExtension('WEBGL_lose_context')?.loseContext(); return /basic render|swiftshader|llvmpipe|software/i.test(n); } catch { return false; } })();
  let gl = null;
  try { gl = new T.WebGLRenderer({ canvas: $('#view'), antialias: !weak, powerPreference: 'high-performance' }); } catch { root.classList.add('flat3', 'lit'); }
  if (!gl) {
    const loop = n => { smooth?.raf(n); barTick(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  } else {
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.05;
    const scene = new T.Scene(); scene.background = new T.Color('#0d1022'); scene.fog = new T.Fog('#0d1022', 150, 380);
    const cam = new T.PerspectiveCamera(32, 1, 1, 900), S = makeSet(scene), me = Rishav.build(), seat = new T.Group(); seat.add(S.chair); scene.add(seat, me.root);

    /* ---------- Rust: the wall comes apart (native/rust-blocks) ---------- */
    const mats = S.wall.instanceMatrix.array, s3 = new T.Object3D(), fr = v => v - Math.floor(v);
    let scatter = (p, t) => { // JavaScript stand-in, same sums
      for (let i = 0; i < S.N; i++) {
        const x = S.spots[i * 3], y = S.spots[i * 3 + 1], z = S.spots[i * 3 + 2], a = fr(i * .618034 + .371), b = fr(i * .618034 + .742), c = fr(i * .618034 + 1.113), dx = x, dy = y - 46;
        const e = ease(clamp(p * 1.75 - Math.min(.55, (dx * dx + dy * dy) * .000035) - a * .2)), r = e * (2 + b * 5);
        s3.position.set(x + dx * e * (.7 + a * 1.3) + Math.sin(t * .3 + a * 6) * e * 2, y + dy * e * (.5 + b) + e * (30 + c * 60) + Math.sin(t * .4 + b * 6) * e * 2, z - e * (60 + c * 190));
        s3.rotation.set(r * (.4 + c), r, 0); s3.scale.setScalar(1 - e * (.45 + .35 * c)); s3.updateMatrix(); s3.matrix.toArray(mats, i * 16);
      }
    };
    (async () => {
      try {
        const { instance: { exports: e } } = await WebAssembly.instantiate(await (await fetch('blocks.wasm')).arrayBuffer(), {});
        new Float32Array(e.memory.buffer, e.rest(), S.N * 3).set(S.spots);
        scatter = (p, t) => { e.scatter(S.N, p, 0, 46, t); mats.set(new Float32Array(e.memory.buffer, e.out(), S.N * 16)); };
        root.dataset.walls = 'rust'; broke = -1;
      } catch { root.dataset.walls = 'js'; }
    })();

    /* ---------- Blood: the butterfly's flight (native/blood-moth) ---------- */
    const pos = [30, 70, 30], vel = [0, 0, 0];
    let glide = (tx, ty, tz, dt) => [tx, ty, tz].forEach((q, i) => { vel[i] += ((q - pos[i]) * 15 - vel[i] * 6.2) * dt; pos[i] += vel[i] * dt; });
    (async () => {
      try {
        const { instance: { exports: e } } = await WebAssembly.instantiate(await (await fetch('moth.wasm')).arrayBuffer(), {});
        e.__wasm_call_ctors?.(); const at = e.blood_alloc(16, 16) >>> 0; if (!at) throw 0;
        const pair = (i, j, a, b, dt) => { new Float32Array(e.memory.buffer, at, 4).set([pos[i], pos[j], vel[i], vel[j]]); e.moth_fly(at, 4, a, b, dt); const r = new Float32Array(e.memory.buffer, at, 4); pos[i] = r[0]; vel[i] = r[2]; if (j !== i) { pos[j] = r[1]; vel[j] = r[3]; } };
        glide = (tx, ty, tz, dt) => { pair(0, 1, tx, ty, dt); pair(2, 2, tz, tz, dt); };
        root.dataset.moth = 'blood';
      } catch { root.dataset.moth = 'js'; }
    })();

    /* ---------- where the camera can stand ---------- */
    // shift: how far the picture moves right (wide screens) or up (phones)
    const VIEW = {
      hero: { from: [26, 42, 188], at: [0, 33, 10], fov: 33, sx: .19, sy: .24, up: .115 },
      work: { from: [66, 60, -42], at: [1, 43, 32], fov: 36, sx: .13, sy: .20 },
      list: { from: [55, 70, -46], at: [1, 42, 32], fov: 36, sx: .13, sy: .20 },
      about: { from: [22, 50, 100], at: [0, 43, 2], fov: 30, sx: .26, sy: .22 },
      contact: { from: [16, 40, 192], at: [0, 34, 10], fov: 33, sx: .22, sy: .32 }
    };
    const LIGHT = {
      hero: { power: 1, tint: '#ff9d86', wash: 0 }, about: { power: 1, tint: '#a9d2ff', wash: 0 }, contact: { power: .82, tint: '#ff9d86', wash: 0 }
    };
    // he has the run of the floor in front of the desk: he follows a mouse, or potters about by himself
    const him = { x: 8, v: 0, yaw: .2, goal: 8, rest: 1.2, moved: -9 };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') him.moved = performance.now() / 1000; }, { passive: true });
    function roam(t, dt, lo, hi, stay) {
      if (still) { him.x = (lo + hi) / 2; him.yaw = 0; me.pose = 'wave'; return; }
      const led = t - him.moved < 2.5;
      if (stay) him.goal = him.x;
      else if (led) { const g = clamp(lo + (ptr.x + .25) * .8 * (hi - lo), lo, hi); if (Math.abs(g - him.x) > 4 || him.v) him.goal = g; him.rest = 1.6; }
      else if (Math.abs(him.goal - him.x) < .5) { him.rest -= dt; if (him.rest < 0) { him.goal = him.x > (lo + hi) / 2 ? lo + Math.random() * (hi - lo) * .3 : hi - Math.random() * (hi - lo) * .3; him.rest = 2.4 + Math.random() * 2; } }
      him.goal = clamp(him.goal, lo, hi);
      const gap = him.goal - him.x, top = Math.min(21, Math.abs(gap) * 3.2), want = Math.abs(gap) < .4 ? 0 : Math.sign(gap) * top; him.v += (want - him.v) * (1 - Math.exp(-dt * 9)); if (!want && Math.abs(him.v) < .5) him.v = 0;
      him.x += him.v * dt; const going = Math.abs(him.v) > 2.2; me.walk(Math.abs(him.v) * dt * .36);
      const face = going ? Math.sign(him.v) * 1.12 : 0; him.yaw += (face - him.yaw) * (1 - Math.exp(-dt * 8));
      me.pose = going ? 'walk' : !stay && him.rest > .7 && !led ? 'wave' : 'stand';
    }
    let W = 1, H = 1, tall = false, q = Math.min(devicePixelRatio || 1, 2), slow = 0;
    if (weak) {
      q = .75; S.L.front.shadow.mapSize.set(512, 512); gl.shadowMap.type = T.BasicShadowMap; gl.shadowMap.autoUpdate = false; me.root.traverse(o => { o.receiveShadow = false; }); const seen = new Map();
      scene.traverse(o => { const m = o.material; if (!m?.isMeshStandardMaterial) return; if (!seen.has(m)) seen.set(m, new T.MeshLambertMaterial({ color: m.color.clone().multiplyScalar(1 - m.metalness * .7), map: m.map, vertexColors: m.vertexColors, transparent: m.transparent, opacity: m.opacity < 1 ? .025 : 1, depthWrite: m.depthWrite, side: m.side, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity })); o.material = seen.get(m); });
    }
    const size = () => { const c = $('#view'), w = root.clientWidth, h = c.clientHeight; if (w === W && h === H && size.q === q) return; W = w; H = h; size.q = q; tall = W / H < .95; gl.setPixelRatio(q); gl.setSize(W, H, false); cam.aspect = W / H; };
    addEventListener('resize', size); size();

    // close enough to a screen that it covers the whole window
    const N3 = new T.Vector3(), C3 = new T.Vector3(), a3 = new T.Vector3(), b3 = new T.Vector3(), c3 = new T.Vector3(), F3 = new T.Vector3(), A3 = new T.Vector3();
    function close(fov) {
      const tn = Math.tan(fov * Math.PI / 360), d = Math.min(12.2 / tn, 21.7 / (tn * cam.aspect));
      S.screen.updateWorldMatrix(true, false); S.screen.getWorldPosition(C3); S.screen.getWorldDirection(N3);
      return [C3.clone().addScaledVector(N3, d), C3.clone()];
    }
    const ptr = { x: 0, y: 0, lx: 0, ly: 0 };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = (e.clientX / innerWidth - .5) * 2; ptr.y = (e.clientY / innerHeight - .5) * 2; } }, { passive: true });

    /* ---------- the list also drives his screen ---------- */
    let picked = null; const items = $$('#more a');
    const pick = a => { picked = a; items.forEach(x => x.classList.toggle('on', x === a)); };
    items.forEach(a => { a.addEventListener('pointerenter', () => pick(a)); a.addEventListener('focus', () => pick(a)); });

    const hero = $('.hero'), el = { dive: $('#dive'), black: $('#blackout'), walls: $('#walls'), work: $('#work'), about: $('#about'), contact: $('#contact'), more: $('.more') }, pieces = $$('.piece');
    const run = e => { const r = e.getBoundingClientRect(); return clamp((H - r.top) / (r.height + 1)); };   // 0 as it enters, 1 when its end reaches the bottom of the window
    const tint = new T.Color('#ff9d86'), want = new T.Color(), hue = new T.Color(), shade = $('#shade');
    let beats = 0, last = 0, back = null, cut = false, air = 0, gone = 0, broke = -1, power = 0, boot = still ? 9 : 0, washV = 0, yaw = 0, dim = 0, cur = { fov: 33, sx: .17, sy: .17, x: 0 }, ready = false, sm = null, hold = 0;

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      const raw = (now - last) / 1000 || .016, dt = Math.min(.05, raw); last = now; const t = still ? 3 : now / 1000, soft = k => still ? 1 : 1 - Math.exp(-dt * k);
      smooth?.raf(now); barTick(); size();
      if (boot < 9) boot += dt; if (boot > 1.1) root.classList.add('lit');

      /* where are we in the story */
      const d = still ? (el.work.getBoundingClientRect().top < H * .5 ? 1 : 0) : run(el.dive), k = still ? (el.about.getBoundingClientRect().top < H * .5 ? 1 : 0) : run(el.black), w = still ? (el.contact.getBoundingClientRect().top < H * .5 ? 1 : 0) : run(el.walls);
      const isBack = d >= .5 && k < .5;
      const act = d < .5 ? 0 : k < .5 ? 1 : 2; if (act !== back) { S.side(isBack, act === 0); if (d < 1 && d > 0) S.show('name', true); back = act; cut = true; }
      const inList = el.more.getBoundingClientRect().top < H * .55;

      let up = 0, fov, sx, sy, dark = 1, tn, mode;
      if (k >= .5) {
        // he turns round; later the walls go
        mode = w > .5 ? 'contact' : 'about';
        const e = ease(span(w, .05, .52)), A = VIEW.about, C = VIEW.contact;
        F3.set(...A.from).lerp(a3.set(...C.from), e); A3.set(...A.at).lerp(a3.set(...C.at), e); fov = mix(A.fov, C.fov, e); sx = mix(A.sx, C.sx, e); sy = mix(A.sy, C.sy, e); up = e * .07 - Math.sin(span(w, .26, .56) * Math.PI) * (tall ? 0 : .19); if (tall) sy -= Math.sin(span(w, .26, .56) * Math.PI) * .2;
        const into = 1 - ease(span(k, .5, 1)); F3.x -= into * 26; F3.y += into * 10; F3.z -= into * 16;
        dark = span(k, .56, .74); tn = LIGHT[mode]; want.set(tn.tint);
        yaw = mix(.28, 3.5, 1 - ease(span(k, .6, .98)));
        me.pose = k < .84 ? 'listen' : k < .97 || run(el.about) < .52 ? 'hello' : 'listen';
      } else if (d >= .5) {
        mode = inList ? 'list' : 'work';
        const V = VIEW.work, G = VIEW.list, e = still ? +inList : ease(span(H - el.more.getBoundingClientRect().top, H * .1, H));
        F3.set(...V.from).lerp(a3.set(...G.from), e); A3.set(...V.at).lerp(a3.set(...G.at), e); fov = V.fov; sx = V.sx; sy = V.sy;
        const o = ease(span(d, .54, 1)), [cf, ca] = close(58);
        b3.copy(cf).lerp(F3, o); b3.x += Math.sin(o * Math.PI) * 30; F3.copy(b3); A3.lerpVectors(ca, a3.copy(A3), ease(span(d, .5, .92))); fov = mix(58, fov, o); sx *= o; sy *= o;
        dark = 1 - span(k, .12, .42); yaw = 0; me.pose = 'type';
        // which project is on his screen
        let best = null; if (d > .72 || still) { if (inList) best = picked || items[0]; else { let m = 1e9; for (const p of pieces) { const r = p.getBoundingClientRect(), c = Math.abs(r.top + r.height / 2 - H / 2); if (c < m) { m = c; best = p; } } } }
        if (best) { S.show(best.dataset.show); want.set(best.dataset.light); const i = pieces.indexOf(best); if (pieces[i + 1]) S.get(pieces[i + 1].dataset.show); } else want.set('#ff8a78');
      } else {
        mode = 'hero'; const V = VIEW.hero, e = ease(span(d, .04, .5)), [cf, ca] = close(58);
        F3.set(...V.from); A3.set(...V.at);
        // swing round past his shoulder, then straight at the glass
        c3.set(6, 48, 104); a3.copy(F3).lerp(c3, e); b3.copy(c3).lerp(cf, e); F3.copy(a3).lerp(b3, e); A3.lerp(ca, ease(span(d, .02, .36)));
        fov = mix(V.fov, 58, e); sx = V.sx * (1 - e); sy = V.sy * (1 - e); up = V.up * (1 - e); S.type(Math.floor(span(d, .05, .36) * 4.99), cam.aspect); want.set(LIGHT.hero.tint); yaw = 0; S.show('name');
        if (d > .1) S.get('abondhu');
      }

      /* camera: a little hand-held, a little pointer */
      ptr.lx += (ptr.x - ptr.lx) * soft(3); ptr.ly += (ptr.y - ptr.ly) * soft(3);
      const free = d < .5 ? 1 - span(d, 0, .4) : d < 1 ? span(d, .6, 1) : 1, right = isBack ? -1 : 1;
      F3.x += (ptr.lx * 5 * right + Math.sin(t * .31) * 1.1) * free; F3.y += (-ptr.ly * 3 + Math.sin(t * .43) * .7) * free;
      const pull = tall ? mix(1, isBack ? 1.32 : mode === 'contact' ? 1.3 : mode === 'hero' ? 1.3 : 1.5, free) : cam.aspect < 1.35 ? 1.12 : 1; b3.copy(F3).sub(A3).multiplyScalar(pull).add(A3);
      if (sm === null) { sm = 1; cam.position.copy(b3); hold = 0; }
      cam.position.copy(b3); cam.fov = fov; cam.lookAt(A3);
      cam.setViewOffset(W, H, tall ? 0 : -sx * W, tall ? sy * H : up * H, W, H);

      /* light */
      const on = boot >= 9 ? 1 : boot < .9 ? 0 : boot < 1.0 ? .5 : boot < 1.12 ? .12 : clamp((boot - 1.1) / 1.3), P = dark * on; if (boot > 4) boot = 9;
      power = P; tint.lerp(want, soft(4)); const L = S.L, wild = tint;
      const fr0 = isBack ? .30 : 1, out = ease(w);
      L.hemi.intensity = .8 * P * (isBack ? .95 : 1) + .03; L.front.intensity = (isBack ? .25 : mode === 'about' ? 2.1 : 2.9) * P; L.rim.intensity = (isBack ? 2600 : 15000) * P * (1 - out * .55); L.cool.intensity = (isBack ? 500 : 1500) * P + out * 900;
      L.key.color.copy(wild); L.key.intensity = (isBack ? 3600 : mode === 'about' ? 850 : 1500) * P; L.wash.color.copy(wild); L.wash.intensity = isBack ? 2100 * P : 0; S.strip.material.color.copy(wild).multiplyScalar(P);
      S.screen.material.color.setScalar(boot < .9 ? 0 : boot < 1.12 ? .4 : isBack ? Math.max(0, dark) : k >= .5 ? P : 1);
      const kb = boot < .25 ? 0 : clamp((boot - .25) * 2), h0 = {}; wild.getHSL(h0);
      S.keys.forEach(([c, r], i) => { const v = Math.sin(c * .5 + r * .35 - t * 2.4) * .5 + .5, lit = clamp(kb * 2.6 - c / 14 * 1.6); if (isBack) hue.setHSL(h0.h + v * .06, Math.max(.7, h0.s), (.42 + .2 * v) * lit); else hue.setHSL(.93 + v * .13, .95, (.42 + .2 * v) * lit); S.keyI.setColorAt(i, hue); }); S.keyI.instanceColor.needsUpdate = true;
      L.glow.color.setHSL(isBack ? h0.h : .97, .9, .62); L.glow.intensity = (170 + Math.sin(t * 2.4) * 45) * kb;
      S.town.visible = !isBack; scene.fog.near = isBack ? 150 : mix(240, 270, out); scene.fog.far = isBack ? 380 : mix(480, 640, out);

      /* the wall */
      const p = isBack ? 0 : span(w, .06, .92);
      if (Math.abs(p - broke) > .0004 || (p > 0 && !still)) { scatter(p, t); S.wall.instanceMatrix.needsUpdate = true; broke = p; }
      S.sill.position.z = -ease(span(p, .1, .7)) * 220; S.sill.position.y = ease(span(p, .1, .7)) * 90; S.sill.visible = p < .72;

      /* him */
      // he rolls his chair in once the camera has backed out of the screen, so it never passes through him
      const roll = isBack ? 1 - ease(span(d, .60, .96)) : 0; seat.position.set(isBack ? -14 - roll * 26 : 0, 0, (isBack ? 1 : 3) - roll * 46); seat.rotation.y = yaw + roll * .35;
      const body = me.root; body.rotation.x = 0; body.visible = true; S.keyI.parent.position.x = isBack ? -14 : 0;
      if (mode === 'hero') { roam(t, dt, tall ? -7 : 3, tall ? 7 : cam.aspect < 1.35 ? 14 : 25, d > .01); const off = span(d, .015, .26), ox = off * (tall ? 34 : 62 - him.x); if (off > 0) { me.walk(Math.abs(ox - gone) * .36); me.pose = 'walk'; him.yaw += ((ox < gone - .01 ? -1.2 : 1.2) - him.yaw) * soft(10); } gone = ox; body.position.set(him.x + ox, 0, 56); body.visible = off < 1; body.rotation.y = him.yaw; }
      else if (act === 2 && w > .26) {
        // up out of the chair, over the desk, and down on our side of it
        const j = still ? 1 : span(w, .26, .56), lo = tall ? -7 : 4, hi = tall ? 7 : cam.aspect < 1.35 ? 14 : 24;
        if (j < 1) { if (air === 2) { him.x = tall ? 0 : 10; him.goal = him.x; } air = 1; const e = ease(j); me.pose = 'jump'; body.position.set(mix(0, tall ? 0 : 10, e), Math.sin(j * Math.PI) * 31 + (1 - e) * 11, mix(3, 56, e)); body.rotation.y = mix(.28, 0, e); body.rotation.x = Math.sin(j * Math.PI) * -.12; him.x = him.goal = tall ? 0 : 10; him.yaw = 0; him.rest = 3.4; }
        else { if (air === 1) me.land(); air = 2; roam(t, dt, lo, hi, false); body.position.set(him.x, 0, 56); body.rotation.y = him.yaw; }
      } else { air = 0; body.position.copy(seat.position); body.rotation.y = seat.rotation.y; }
      if (cut) { me.snap(); cut = false; } me.update(t, still ? 1 : dt);
      if (isBack) me.look(0, 0); else if (mode === 'hero' || air) me.look(clamp(-him.yaw * .55 + (touch ? 0 : ptr.lx * .35), -1, 1), touch ? 0 : -ptr.ly * .5); else me.look(touch ? .15 : clamp(ptr.lx - sx * 2, -1, 1) * .8 + .1, -ptr.ly * .7);

      /* butterfly */
      // it is steered by where it should be in the picture, so it never sits on a menu or gets cut off
      let fx, fy, far = tall ? 84 : 92, rest = 0; const sway = Math.sin(t * .7), bob = Math.sin(t * 1.3);
      if (mode === 'contact' && w > .8) { const r = $('#mail').getBoundingClientRect(); fx = (r.right - 14) / W; fy = (r.top - (tall ? 13 : 15)) / H; far = 100; rest = 1; }
      else if (isBack) { fx = (tall ? .30 : .52) + sway * .03; fy = (tall ? .085 : .13) + bob * .012; far = 88; }
      else if (mode === 'hero') { fx = (tall ? .84 : .945) + sway * .012; fy = (tall ? .135 : .19) + bob * .02; }
      else { fx = (tall ? .84 : .92) + sway * .02; fy = (tall ? .125 : .22) + bob * .02; }
      cam.updateMatrixWorld(); cam.updateProjectionMatrix(); a3.set(fx * 2 - 1, 1 - fy * 2, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(far).add(cam.position); const tx = a3.x, ty = a3.y, tz = a3.z;
      if (still || !ready) { ready = true; pos[0] = tx; pos[1] = ty; pos[2] = tz; } else glide(tx, ty, tz, Math.min(dt, .033));
      const sp = Math.hypot(...vel), beat = Math.abs(Math.sin(t * (rest && sp < 12 ? 2.2 : 9))) * .9 + .15; S.wL.rotation.z = beat; S.wR.rotation.z = -beat; S.fly.position.set(...pos); S.fly.rotation.set(rest ? 1.0 : .9 * right, Math.sin(t * .7) * (rest ? .2 : .8), 0);
      S.fly.scale.setScalar(mix(S.fly.scale.x, rest ? .6 : tall ? .72 : .9, soft(3))); S.fly.visible = d < .06 || d > .9 || d === 0; if (P < .05 && boot >= 9) S.fly.visible = false;

      /* long text needs a calmer picture behind it */
      const ab = el.about.getBoundingClientRect(), mo = el.more.getBoundingClientRect(), over = Math.max(span(-ab.top, -H * .15, H * .25) * (1 - span(H - ab.bottom, H * (tall ? .5 : .15), H * (tall ? .95 : .7))), tall ? Math.max(span(-mo.top, -H * .3, H * .1) * (1 - span(H - mo.bottom, H * .55, H * .95)), 0) : 0);
      dim += (over - dim) * soft(8); shade.style.opacity = (dim * (tall ? 1 : .85)).toFixed(3);

      hero.style.opacity = (1 - span(d, .05, .17)).toFixed(3); hero.style.visibility = d > .18 && d < 1 ? 'hidden' : '';
      if (weak && (beats++ % 6 === 0)) gl.shadowMap.needsUpdate = true;
      S.screenTick(t, still ? 1 : dt); cam.updateProjectionMatrix(); gl.render(scene, cam);
      slow = raw > .036 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && q > .45 && !full) { q = Math.max(.45, q * .8); slow = 0; }
    }
    $('#view').addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('flat3', 'lit'); });
    window.__night = { me, S, cam };
    Promise.race([Promise.all([document.fonts.load("850 100px 'Anybody'"), document.fonts.load("500 17px 'Supreme'")]), new Promise(r => setTimeout(r, 1500))]).then(() => { S.side(false); S.show('name', true); requestAnimationFrame(frame); });
  }
}
