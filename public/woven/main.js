/* The loom: weaves the page in index.html onto the cloth in cloth.js. */
{
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const touch = matchMedia('(pointer:coarse)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Blood: the moth's flight and the card punch (native/blood-moth) ---------- */
  // Blood is brand new, so everything it does also has a JavaScript version right here.
  let blood = null;
  const bloodReady = (async () => {
    try {
      const { instance } = await WebAssembly.instantiate(await (await fetch('moth.wasm')).arrayBuffer(), {});
      const e = instance.exports; e.__wasm_call_ctors?.();
      const at = [e.blood_alloc(16, 16), e.blood_alloc(64, 16), e.blood_alloc(512, 16)].map(p => p >>> 0);
      if (at.some(p => !p)) throw 0;
      blood = {
        fly(m, tx, ty, dt) {
          const s = new Float32Array(e.memory.buffer, at[0], 4);
          s[0] = m.x; s[1] = m.y; s[2] = m.vx; s[3] = m.vy;
          e.moth_fly(at[0], 4, tx, ty, dt);
          const r = new Float32Array(e.memory.buffer, at[0], 4);
          m.x = r[0]; m.y = r[1]; m.vx = r[2]; m.vy = r[3];
        },
        punch(text) {
          const name = new TextEncoder().encode(text).slice(0, 64);
          new Uint8Array(e.memory.buffer, at[1], name.length).set(name);
          e.moth_punch(at[1], name.length, at[2], name.length * 8);
          return new Uint8Array(e.memory.buffer, at[2], name.length * 8).slice();
        }
      };
      document.documentElement.dataset.moth = 'blood';
    } catch (err) { document.documentElement.dataset.moth = 'js'; }
  })();
  const punch = text => blood ? blood.punch(text) : Uint8Array.from([...text].flatMap(ch => [7, 6, 5, 4, 3, 2, 1, 0].map(b => ch.charCodeAt(0) >> b & 1)));

  /* ---------- punch the loom cards: one column per letter, eight bits deep ---------- */
  bloodReady.then(() => $$('.card').forEach(card => {
    let holes = '', n = 0;
    punch(card.dataset.punch).forEach((hole, at) => {
      const x = at >> 3, b = at & 7;
      if (hole) holes += `<rect style="--i:${n++}" x="${x * 14 + 2}" y="${b * 7.4}" width="9" height="5" rx="2.5"/>`;
    });
    card.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${20 * 14} 58" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${holes}</svg>`);
    if (!still && card.getBoundingClientRect().top > innerHeight) card.classList.add('wait');
  }));

  /* ---------- the moth, and the border pattern it lives in ---------- */
  const WING = ['..1.........', '...1.....11.', '.1..1..11111', '1....1111111', '1..111112211', '1.1111122211', '111111112211', '1111111111..', '1..11111111.', '1...1122111.', '1...1122111.', '1....11111..', '......111...'];
  const cells = (cls, ch) => WING.map((r, y) => [...r].map((c, x) => c === ch && x > 0 ? `<rect class="${cls}" x="${12 + x}" y="${y}" width="1.04" height="1.04"/>` : '').join('')).join('');
  const half = cells('w', '1') + cells('s', '2');
  $('#moth').innerHTML = `<svg viewBox="0 0 25 13" fill="currentColor"><g class="wing r"><g>${half}</g></g><g class="wing l"><g transform="matrix(-1 0 0 1 25 0)">${half}</g></g><rect x="11.6" y="2" width="1.8" height="10"/></svg>`;

  function motif() {
    // drawn on squared paper, the way weavers do it: 56 wide, 40 high
    const c = document.createElement('canvas'); c.width = 56; c.height = 40;
    const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 56, 40); x.fillStyle = '#fff';
    const d = (a, b) => x.fillRect(((a % 56) + 56) % 56, b, 1, 1);
    for (let i = 0; i < 56; i++) {
      for (const y of [0, 1, 38, 39]) d(i, y);
      if (i % 4 < 2) { d(i, 3); d(i, 36); }
      const t = Math.abs(i % 8 - 4); d(i, 5 + t); d(i, 34 - t); d(i, 6 + t); d(i, 33 - t);
    }
    // stepped diamond
    for (let j = -8; j <= 8; j++) for (let i = -14; i <= 14; i++) {
      const m = Math.abs(j) * 1.6 + Math.abs(i); if (m < 14.5 && (m > 11 || (m < 8.6 && m > 5.6) || m < 2.6)) d(i, 20 + j);
    }
    // moth
    WING.forEach((r, y) => [...r].forEach((v, k) => { if (v === '1') { d(28 + k, 14 + y); d(28 - k, 14 + y); } }));
    return c;
  }

  /* ---------- cloth setup ---------- */
  const PALETTE = [
    { warp: '#e6ab3c', weft: '#a8481a', fig: '#5c0a1b', amp: 1 },
    { warp: '#4a0a1a', weft: '#8a1230', fig: '#dca238', amp: .5 },
    { warp: '#fbfbf9', weft: '#d5dade', fig: '#b80f2a', amp: .3 },
    { warp: '#c0112d', weft: '#6d0618', fig: '#ffffff', amp: .62 }
  ];
  let gl = false;
  try { gl = Cloth.init($('#cloth')); } catch (e) { console.warn('Cloth unavailable:', e.message); }
  document.documentElement.classList.add(gl ? 'gl' : 'no-gl');
  if (gl && !still && scrollY < 200) document.documentElement.classList.add('loom');

  const smooth = !still && !touch && window.Lenis ? new Lenis({ lerp: .11 }) : null;
  const sections = $$('main>section'), pieces = [];
  let W, H, ratio, quality = 1, nameTex, tagTex, motifTex, nameRect = [0, 0, 1, 1], cell = 3.4, band = 0;
  const turns = $$('.turn'), WORDS = ['Weave', 'Unpick', 'Colour'];
  let wordTex, wordOn = -1, wordH = 0, wordRight = 0;

  function fitName() {
    const H = $('.hero').clientHeight;
    // the name fills the first length, whatever its shape
    const tall = W < 700 || W / H < .9, spans = $$('#name span'), f = "800 100px 'Bespoke Stencil'";
    const c = document.createElement('canvas'), x = c.getContext('2d');
    x.font = f; x.letterSpacing = '-4.5px';
    const w1 = x.measureText('Rishav').width, w2 = x.measureText('Roy').width, pad = tall ? 14 : W * .035;
    let a, b, p1, p2;
    const line = (W - pad * 2) / (w1 + w2 + 22) * 100;
    if (!tall && line > H * (H < 480 ? .36 : .42)) {
      // wide and short screens carry the whole name on one line
      a = b = Math.min(line, H * .62);
      p1 = [pad - a * .03, H * .47 + a * .26]; p2 = [W - pad - w2 * b / 100, p1[1]];
    } else if (tall) {
      a = Math.min((W - pad * 2) / w1 * 100, H * .34); b = Math.min((W - pad * 2) / w2 * 100 * .92, H * .33);
      p1 = [pad - a * .02, H * .115 + a * .72]; p2 = [W - pad - w2 * b / 100, p1[1] + b * .80];
    } else {
      a = b = Math.min(H * .435, (W - pad * 2) / w1 * 100);
      p1 = [pad - a * .03, H * .105 + a * .72]; p2 = [W - pad - w2 * b / 100, p1[1] + b * .74];
    }
    [[spans[0], a, p1], [spans[1], b, p2]].forEach(([s, z, p]) => { s.style.cssText = `font-size:${z}px;transform:translate(${p[0]}px,${p[1] - z * .8}px)`; });
    document.documentElement.classList.add('set');
    if (!gl) return;
    c.width = Math.min(2048, W); const k = c.width / W; c.height = Math.round(H * k);
    x.scale(k, k); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.letterSpacing = '0px';
    [['Rishav', a, p1], ['Roy', b, p2]].forEach(([t, z, p]) => { x.font = `800 ${z}px 'Bespoke Stencil'`; x.letterSpacing = -.045 * z + 'px'; x.fillText(t, ...p); });
    nameTex = Cloth.mask(nameTex, c);
    nameRect = [0, 0, W, H];
    perchName = [p2[0] + w2 * b / 100 * .80, p2[1] - b * .66];
  }
  let perchName = [200, 200];

  const tag = { text: '', p: 0, el: $('#tag'), touched: false };
  function drawTag() {
    if (!gl) return;
    const w = tag.el.clientWidth, h = tag.el.clientHeight, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = w; c.height = h; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff';
    const t = tag.text || 'You', u = cell * 2, g = parseFloat(getComputedStyle($('.contact .wrap')).paddingLeft);
    let z = h * .86; x.font = `800 ${z}px 'Bespoke Stencil'`;
    z = Math.min(z, z * (w - g * 2) / x.measureText(t).width);
    x.font = `800 ${z}px 'Bespoke Stencil'`; x.textBaseline = 'middle';
    x.fillText(t, g - z * .03, h * .53);
    // fill the rest of the row with diamonds, like a gamosa end
    const end = g + x.measureText(t).width + u * 5;
    for (let cx = end + u * 5; cx + u * 6 <= w; cx += u * 12)
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const m = Math.abs(i) + Math.abs(j); if (m <= 5 && m !== 3 && m !== 4) x.fillRect(cx + i * u, h * .5 + j * u, u, u); }
    tagTex = Cloth.mask(tagTex, c);
  }

  function drawWord(i) {
    // one word per change of cloth, big enough to be cut in two by it
    wordOn = i;
    const c = document.createElement('canvas'), x = c.getContext('2d'), g = W < 700 ? 14 : W * .035;
    x.font = "800 100px 'Bespoke Stencil'"; x.letterSpacing = '-4px';
    const z = Math.min((W - g * 2) / x.measureText(WORDS[i]).width * 100, H * .74);
    wordH = Math.ceil(z * 1.02); c.width = W; c.height = wordH;
    x.fillStyle = '#000'; x.fillRect(0, 0, W, wordH); x.fillStyle = '#fff';
    x.font = `800 ${z}px 'Bespoke Stencil'`; x.letterSpacing = -.04 * z + 'px';
    const w = x.measureText(WORDS[i]).width, left = [g, (W - w) / 2, W - g - w][i];
    x.fillText(WORDS[i], left, z * .78); wordRight = left + w;
    wordTex = Cloth.mask(wordTex, c);
  }

  function layout(force) {
    wordOn = -1;
    // measured from the canvas, which ignores a phone's address bar sliding in and out
    const w = document.documentElement.clientWidth, h = $('#cloth').clientHeight || innerHeight;
    if (w === W && h === H && layout.done && !force) return;
    W = w; H = h; layout.done = true;
    ratio = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.6) * quality;
    // a thread needs about three pixels to look like thread, so a coarser picture gets a thicker yarn
    cell = Math.max(W < 700 ? 2.9 : W > 1800 ? 4 : 3.4, Math.min(5.6, 2.9 / ratio));
    band = cell * 40;
    document.documentElement.style.setProperty('--band', band * 2 + 'px');
    if (gl) Cloth.resize(W, H, ratio);
    fitName(); drawTag();
  }

  /* ---------- images become thread ---------- */
  const bitmaps = {};
  function load(id) {
    return bitmaps[id] ||= (async () => {
      const src = `img/${id}.webp`;
      let bm;
      try { bm = await createImageBitmap(await (await fetch(src)).blob()); }
      catch { bm = new Image(); bm.src = src; await bm.decode(); }
      return { tex: Cloth.picture(bm), aspect: bm.width / bm.height };
    })();
  }
  function piece(el, id, thread) {
    return { el, id, tex: null, aspect: 1.6, p: still ? 1 : 0, flat: 0, shuttle: 0, phase: 0, over: false, thread: Cloth.hex(thread), rect: [0, 0, 0, 0] };
  }
  let swatch;
  if (gl) {
    $$('[data-weave]').forEach(el => {
      const w = piece(el, el.dataset.weave, el.dataset.thread); pieces.push(w);
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') w.over = true; });
      el.addEventListener('pointerleave', () => { w.over = false; });
    });
    swatch = piece($('#swatch'), null, '#f2c14e'); swatch.fast = true; pieces.push(swatch);
    const show = async a => {
      const id = a.dataset.id; if (swatch.id === id) return;
      swatch.id = id;
      const t = await load(id);
      if (swatch.id !== id) return;
      Object.assign(swatch, t, { p: still ? 1 : 0, phase: 0 });
      $('#swatch-note').textContent = a.querySelector('b').textContent;
    };
    const list = $$('.offcut');
    list.forEach(a => { a.addEventListener('pointerenter', () => show(a)); a.addEventListener('focus', () => show(a)); });
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { show(list[0]); o.disconnect(); } }, { rootMargin: '300px' }).observe($('.more'));
  }

  /* ---------- pointer ---------- */
  const ptr = { x: innerWidth * .3, y: innerHeight * .32, lx: innerWidth * .3, ly: innerHeight * .32, at: -9e9, down: false, glow: .7 };
  addEventListener('pointermove', e => {
    const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.at = performance.now();
    if (gl && !still) { const v = Math.min(60, Math.hypot(dx, dy)); Cloth.push(ptr.x, ptr.y, (ptr.down ? 1.5 : .42) * v * .16, ptr.down ? 120 : 74); }
  }, { passive: true });
  addEventListener('pointerdown', e => { ptr.down = true; ptr.x = e.clientX; ptr.y = e.clientY; if (gl && !still && !e.target.closest('a,button,input')) Cloth.push(ptr.x, ptr.y, -26, 100); }, { passive: true });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { ptr.down = false; }, { passive: true });
  $('.hero').addEventListener('dragstart', e => e.preventDefault());
  $('.hero').addEventListener('selectstart', e => { if (!e.target.closest?.('.hero-foot')) e.preventDefault(); });

  /* ---------- loom sound, only if asked ---------- */
  let audio = null, soundOn = false;
  function knock(level = 1) {
    if (!soundOn || !audio) return;
    const t = audio.currentTime;
    [[190, .05, .5], [930, .018, .22], [96, .09, .55]].forEach(([f, d, g]) => {
      const o = audio.createOscillator(), a = audio.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f * (.94 + Math.random() * .12), t); o.frequency.exponentialRampToValueAtTime(f * .6, t + d);
      a.gain.setValueAtTime(g * .32 * level, t); a.gain.exponentialRampToValueAtTime(.0008, t + d);
      o.connect(a).connect(audio.destination); o.start(t); o.stop(t + d + .02);
    });
  }
  $('#sound').addEventListener('click', e => {
    soundOn = !soundOn;
    try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { soundOn = false; }
    e.currentTarget.setAttribute('aria-pressed', soundOn); e.currentTarget.textContent = soundOn ? 'Sound on' : 'Sound off';
    knock();
  });

  /* ---------- your name ---------- */
  const who = $('#who'), mail = $('#mail'), live = $('#live');
  who.addEventListener('input', () => {
    tag.text = who.value.trim(); tag.p = still ? 1 : Math.max(0, tag.p - .55); drawTag(); knock(.7);
    mail.href = 'mailto:rishav2000roy@gmail.com' + (tag.text ? '?subject=' + encodeURIComponent('Hello from ' + tag.text) : '');
  });
  $('#weave').addEventListener('submit', e => { e.preventDefault(); mail.focus(); });
  $('#copy').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText('rishav2000roy@gmail.com'); b.textContent = 'Address copied'; }
    catch { b.textContent = 'Select it below'; }
    live.textContent = b.textContent; setTimeout(() => { b.textContent = 'Copy my address'; }, 2200);
  });

  /* ---------- in-page links land past the woven border ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault();
    const top = t.id === 'top' ? 0 : t.getBoundingClientRect().top + scrollY + (gl ? -86 : -40);
    if (smooth) smooth.scrollTo(top, { duration: 1.6, easing: x => 1 - Math.pow(1 - x, 4) });
    else scrollTo({ top, behavior: still ? 'instant' : 'smooth' });
    const h = $('h1,h2', t); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  });

  /* ---------- arrivals ---------- */
  if (!still) $$('.weft').forEach(h => h.classList.add('wait'));
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('wait'); seen.unobserve(e.target);
    if (e.target.matches('.weft')) setTimeout(() => e.target.classList.add('done'), 1250);
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.weft,.card').forEach(h => seen.observe(h));

  /* ---------- moth flight ---------- */
  const moth = { el: $('#moth'), x: innerWidth * .8, y: -60, vx: 0, vy: 0, beat: 0, wings: $$('#moth .wing'), perch: null, a: 0 };
  document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') moth.perch = e.target.closest('a:not(.cloth-img),button'); });
  document.addEventListener('focusin', e => { moth.perch = e.target.closest('a,button,input'); });
  const roll = () => clamp(H * .15, 78, 150);
  function fly(dt, now, y, live, stage) {
    let tx, ty, sit = false;
    const rest = () => {
      if (live >= 0 && wordOn === live) return [Math.min(W - 60, wordRight - 30), wordY(stage[live]) + wordH * .06];
      if (y < H * .55) return [perchName[0], perchName[1] - y];
      const t = $$('.piece h3,.more h2,.about h2,.about h3,.contact h2').map(h => h.getBoundingClientRect()).find(r => r.top > H * .1 && r.top < H * .8);
      if (!t) return [W - 44, 34];
      return W < 860 ? [W - 40, t.top - 26] : [Math.min(W - 44, t.right + 30), t.top + 8];
    };
    if (moth.perch?.isConnected && !touch) { const r = moth.perch.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) { tx = Math.min(W - 36, r.right + 8); ty = Math.max(24, r.top - (moth.perch.matches('input') ? 20 : 4)); sit = true; } }
    if (tx == null && !touch && now - ptr.at < 2200) { tx = ptr.x + 56 + Math.sin(now / 420) * 16; ty = ptr.y - 46 + Math.cos(now / 310) * 14; }
    if (tx == null) { [tx, ty] = rest(); sit = true; }
    const d = Math.hypot(tx - moth.x, ty - moth.y);
    if (d > 60) { tx += Math.sin(now / 170) * 24; ty += Math.cos(now / 130) * 30; }
    if (blood) blood.fly(moth, tx, ty, dt);
    else {
      moth.vx += ((tx - moth.x) * 15 - moth.vx * 6.2) * dt; moth.vy += ((ty - moth.y) * 15 - moth.vy * 6.2) * dt;
      moth.x += moth.vx * dt; moth.y += moth.vy * dt;
    }
    const sp = Math.hypot(moth.vx, moth.vy), busy = clamp(sp / 260 + (sit && d < 30 ? 0 : .35));
    moth.beat += dt * (3 + busy * 34);
    const f = 1 - (.5 + .5 * Math.sin(moth.beat)) * (.10 + busy * .68);
    moth.a += (clamp(moth.vx / 26, -26, 26) - moth.a) * Math.min(1, dt * 7);
    moth.el.style.transform = `translate3d(${moth.x.toFixed(1)}px,${moth.y.toFixed(1)}px,0) rotate(${moth.a.toFixed(1)}deg)`;
    moth.wings.forEach(w => { w.style.transform = `scaleX(${f.toFixed(3)})`; });
  }

  /* ---------- the loop ---------- */
  let last = 0, intro = still ? 1 : 0, acc = 0, slow = 0, ground = '', far = 0, lastY = 0, barY = 0, lastBeat = 0, movedAt = 0, skip = false, busy = false;
  const bar = $('.bar');
  const wordY = r => clamp((H - wordH) / 2, r.top + 80, r.bottom - band * 2 - wordH - 20);
  const lengthEl = $('#length');
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    // nothing happening: breathe at half speed and save the battery
    const quiet = now - ptr.at > 2500 && now - movedAt > 1200 && intro === 1 && !busy;
    if (quiet && (skip = !skip)) return;
    const raw = Math.min(.1, (now - last) / 1000 || .016), dt = Math.min(.034, raw); last = now;
    smooth?.raf(now);
    const y = scrollY;
    const b = sections.map(s => s.getBoundingClientRect().top);
    // each change of cloth moves up the screen slower than the page does
    const edge = [roll() + 34, 30, 250], stage = turns.map(t => t.getBoundingClientRect());
    const u = stage.map(r => clamp((H - r.top) / (H + r.height || 1)));
    const fronts = gl ? u.map((v, i) => H + edge[i] - Math.pow(v, 1.5) * (H + edge[i] * 2)) : b.slice(1);
    const live = stage.findIndex(r => r.top < H && r.bottom > 0);
    let g = 0; fronts.forEach((t, i) => { if (t < 40) g = i + 1; });
    const gn = sections[g].dataset.ground;
    if (gn !== ground) { ground = gn; document.body.dataset.ground = gn; }
    // the bar steps aside while you weave downwards and returns when you turn back
    if (Math.abs(y - barY) > 8) { bar.classList.toggle('away', y > barY && y > H * .4); barY = y; }
    bar.classList.toggle('solid', y > H * .7);
    if (y + H > far) {
      far = y + H;
      // 96 css px to the inch
      lengthEl.textContent = `You wove ${(far / 96 * .0254).toFixed(1)} metres to get here. Jorhat, Assam, India`;
    }
    if (still) moth.el.style.transform = `translate3d(${perchName[0]}px,${perchName[1] - y}px,0)`;
    else fly(dt, now, y, live, stage);
    if (!gl) return;

    if (intro < 1) { intro = Math.min(1, intro + Math.min(raw, .05) / 1.7); if (intro > .8) document.documentElement.classList.remove('loom'); }
    const ease = intro < .5 ? 2 * intro * intro : 1 - Math.pow(-2 * intro + 2, 2) / 2;

    const slots = [];
    for (const w of pieces) {
      const r = w.el.getBoundingClientRect();
      if (r.width && r.top < H + 900 && r.bottom > -300 && !w.tex && w !== swatch && !w.asked) { w.asked = true; load(w.id).then(t => Object.assign(w, t)); }
      if (!w.tex || !r.width || r.bottom < 0 || r.top > H) continue;
      w.rect = [r.left, r.top, r.width, r.height];
      if (w.p < 1) {
        // scrolling throws the shuttle; left alone, the loom keeps going slowly
        const reach = clamp((H * .84 - r.top) / r.height), idle = r.top < H * .72 ? dt * .16 : 0;
        const want = Math.max(reach, w.p + idle), before = w.p;
        w.p = Math.min(1, w.fast ? w.p + dt * 1.5 : w.p + Math.min(Math.max(0, want - w.p), dt * .95));
        const was = Math.floor(w.phase);
        w.phase += (w.p - before) * (w.fast ? 7 : 15);
        if (Math.floor(w.phase) !== was) knock(.6);
        const t = w.phase % 2; w.shuttle = t < 1 ? t : 2 - t;
      }
      const mid = Math.abs(r.top + r.height / 2 - H / 2) < H * .3;
      const goal = w.over || (touch && mid && w.p === 1) ? 1 : w.p === 1 ? .5 : .3;
      w.flat += (goal - w.flat) * Math.min(1, dt * 6);
      slots.push(w);
    }
    slots.sort((a, c) => Math.abs(a.rect[1] + a.rect[3] / 2 - H / 2) - Math.abs(c.rect[1] + c.rect[3] / 2 - H / 2)).length = Math.min(3, slots.length);

    const tr = tag.el.getBoundingClientRect();
    if (tr.top < H * .85 && tag.p < 1) tag.p = Math.min(1.1, tag.p + dt * .8);

    // the light follows the hand
    const idle = now - ptr.at > 3500;
    const lx = idle ? W * (.5 + .36 * Math.sin(now / 5200)) : ptr.x, ly = idle ? H * (.42 + .22 * Math.cos(now / 4100)) : ptr.y;
    ptr.lx += (lx - ptr.lx) * Math.min(1, dt * (idle ? 1.2 : 7)); ptr.ly += (ly - ptr.ly) * Math.min(1, dt * (idle ? 1.2 : 7));

    if (!still) {
      const sv = y - lastY; if (Math.abs(sv) > 6) Cloth.push(W * (.2 + .6 * Math.random()), H * (sv > 0 ? .92 : .08), clamp(sv * .06, -5, 5), 210);
      acc += dt; while (acc > 1 / 60) { Cloth.step(); acc -= 1 / 60; }
    }
    let wordRect = [0, 0, 0, 0];
    if (live >= 0) {
      if (wordOn !== live) drawWord(live);
      wordRect = [0, wordY(stage[live]), W, wordH];
      // the cloth feels it happen
      if (!still && Math.abs(y - lastY) > 1) Cloth.push(Math.random() * W, fronts[live], clamp((y - lastY) * .09, -4, 4), 120);
      const beat = Math.floor(u[live] * 16); if (beat !== lastBeat) { lastBeat = beat; knock(.45); }
    }
    if (y !== lastY) movedAt = now;
    busy = pieces.some(w => w.p > 0 && w.p < 1) || tag.p < 1;
    lastY = y;
    Cloth.draw({
      word: wordTex, wordRect, fronts, calm: b[0] + sections[0].clientHeight, roll: roll(), fringe: Math.max(0, Math.min(Math.sin(Math.PI * clamp(u[1])) * H * .62, stage[1].bottom + H * .09 - fronts[1])),
      name: nameTex, tag: tagTex, motif: motifTex, slots, scroll: y, time: still ? 4 : now / 1000, intro: ease, cell, band,
      light: [ptr.lx, ptr.ly, still ? .6 : 1], nameRect: [nameRect[0], -y, nameRect[2], nameRect[3]],
      tagRect: tr.top < H && tr.bottom > 0 ? [tr.left, tr.top, tr.width, tr.height] : [0, 0, 0, 0], tagP: tag.p, bounds: b.slice(1).map(t => t - band * 2)
    });

    // if the machine struggles, weave a little coarser
    slow = raw > .024 && !quiet ? slow + 1 : Math.max(0, slow - .5);
    if (slow > 40 && quality > .52 && !/full/.test(location.search)) { quality = Math.max(.5, quality - .17); slow = 0; layout.done = false; layout(); }
  }

  const start = () => {
    if (gl) { if (!still) Cloth.weaveIn('silk.wasm'); Cloth.palette(PALETTE); motifTex = Cloth.mask(null, motif(), true); }
    if (gl && Cloth.software() && !/full/.test(location.search)) quality = .55 / Math.min(devicePixelRatio || 1, 1.6);
    layout();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => layout(), 60); });
    requestAnimationFrame(frame);
  };
  $('#cloth').addEventListener('webglcontextlost', () => { gl = false; document.documentElement.classList.replace('gl', 'no-gl'); });
  Promise.race([Promise.all([document.fonts.load("800 100px 'Bespoke Stencil'"), document.fonts.load("500 17px 'Supreme'")]), new Promise(r => setTimeout(r, 1500))]).then(start, start);
}
