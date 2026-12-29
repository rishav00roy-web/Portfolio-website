import { flightPath } from './native.js';
/* Home page director: turns the scroll position into camera, light and acting.

   The story runs in three acts. The set is swapped while something hides it:
     hero   he walks about in front of the desk
     work   seen over his shoulder (swapped while the monitor fills the window)
     about  he turns to face us (swapped in the dark), then jumps the desk as the walls go */
import { $, $$, clamp, ease, easePointer, follow, glide, mix, pointer, span, still, touch } from './util.js';
import { setupPage } from './page.js';
import { createStage, fontsReady, loop } from './stage.js';
import { createRoom } from './room.js';
import { createRishav } from './rishav.js';
import { createButterfly } from './butterfly.js';
import { createWalker } from './walker.js';
import { TITLE } from './monitor.js';
import { leaveThrough } from './cover.js';
import { createRuler } from './ruler.js';
import { setupCareer } from './career.js';
import { createDirection, DIRECTION } from './direction.js';
import { fitBetween, restingTop } from './frame.js';

const T = window.THREE;

/** Where the camera stands. sx: push the picture right (wide). sy: push it up (tall). up: push it up (wide). */
const VIEW = {
  hero: { from: [18, 40, 210], at: [8, 35, 10], fov: 33, sx: 0.18, sy: 0.24, up: 0.025 },
  about: {
    from: [22, 50, 100],
    at: [0, 43, 2],
    fov: 30,
    sx: 0.235,
    sy: 0.22,
    up: 0,
  },
  contact: {
    from: [16, 40, 192],
    at: [0, 34, 10],
    fov: 33,
    sx: 0.22,
    sy: 0.32,
    up: 0.07,
  },
};
/** The same view on a phone: `sy` and the distance are worked out by `fitPhone`. */
const HERO_TALL = { ...VIEW.hero };
/** On a phone the monitor is seen nearly head on, so a site fills the width of the screen. */
const WORK_TALL = { from: [13, 47, -52], at: [0.5, 40, 32], fov: 48, sx: 0, sy: 0.195, up: 0 };
/** On a phone the camera stands further back. */
const PULL_TALL = {
  hero: 1.3,
  work: 1,
  list: 1,
  about: 1.5,
  contact: 1.3,
};
const GLASS_FOV = 58;
const OPENING = 1280; // from the glass back to the room
const WARM = '#ff9d86';
const WALK_Z = 56; // the strip of floor in front of the desk

const tickPage = setupPage();
setupCareer();
const stage = createStage();
if (stage) direct(stage);
else
  requestAnimationFrame(function idle(now) {
    tickPage(now);
    requestAnimationFrame(idle);
  });

function direct({ gl, scene, cam, weak }) {
  scene.background = new T.Color('#0d1022');
  scene.fog = new T.Fog('#0d1022', 150, 380);

  const room = createRoom(scene, gl, weak, stage.full);
  const { lights, monitor } = room;
  const me = createRishav();
  const him = createWalker(me, stage.tall ? 9 : 34);
  const butterfly = createButterfly();
  const seat = new T.Group();
  seat.add(room.chair);
  scene.add(seat, me.root, butterfly.group);
  if (weak) lights.front.shadow.mapSize.set(512, 512);
  else if (touch && !stage.full) lights.front.shadow.mapSize.set(1024, 1024);
  stage.ready([me.root]);

  /* ---------- the page ---------- */
  const hero = $('.hero');
  const title = $('.hero h1');
  const shade = $('#shade');
  const perch = $('#ask');
  const part = {
    dive: $('#dive'),
    work: $('#work'),
    more: $('.more'),
    blackout: $('#blackout'),
    about: $('#about'),
    walls: $('#walls'),
    contact: $('#contact'),
  };
  const pieces = $$('.piece');
  const listed = $$('#more a');
  const words = pieces.map((p) => $('.copy', p));
  const where = createRuler([hero, ...Object.values(part), ...pieces, perch]);
  const showreel = pieces.map((p) => p.dataset);

  const glows = showreel.map(({ light }) => new T.Color(light));
  const spill = new T.Color();
  const direction = createDirection();
  const set = direction.out; // where everything on the desk is just now
  let picked = listed[0];
  const pick = (a) => {
    picked = a;
    listed.forEach((x) => x.classList.toggle('on', x === a));
  };
  listed.forEach((a) => {
    a.addEventListener('pointerenter', () => pick(a));
    a.addEventListener('focus', () => pick(a));
  });

  // he reacts to the two hero buttons
  let mood = null;
  $$('.hero [data-mood]').forEach((button) => {
    const start = () => (mood = button.dataset.mood);
    const stop = () => (mood = null);
    button.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && start());
    button.addEventListener('pointerleave', stop);
    button.addEventListener('focus', () => button.matches(':focus-visible') && start());
    button.addEventListener('blur', stop);
  });

  let playing = null; // which act is on

  /* ---------- into a case study, through the monitor ---------- */
  let entering = null; // { url, id, start }
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-case]');
    if (!link || entering || still || e.metaKey || e.ctrlKey || e.shiftKey || e.button || playing !== 'work') return;
    e.preventDefault();
    entering = {
      url: link.href,
      id: link.dataset.case,
      start: performance.now(),
      k: 0,
    };
    leaveThrough(entering.id);
    monitor.rewind(entering.id); // the next page opens on this picture
    document.documentElement.classList.add('leaving');
  });
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    entering = null; // came back with the back button
    document.documentElement.classList.remove('leaving');
  });
  function dive(now) {
    if (!entering) return 0;
    entering.k = clamp((now - entering.start) / 580);
    if (entering.k === 1 && !entering.gone) {
      entering.gone = true;
      location.href = entering.url;
    }
    return entering.k ** 2 * (3 - 2 * entering.k);
  }

  /* ---------- progress through the page ---------- */
  const top = (el) => where(el).top;
  /** 0 as a section enters, 1 when its end reaches the bottom of the window. */
  function through(el) {
    const r = where(el);
    return clamp((stage.H - r.top) / (r.height + 1));
  }
  /** With reduced motion each transition is simply before or after. */
  const turn = (el, next) => (still ? +(top(next) < stage.H * 0.5) : through(el));

  /** The first view ends where the window does, and a phone's canvas is taller than its window. */
  function diveIn() {
    const r = where(part.dive);
    return clamp((stage.V - r.top) / (r.height + stage.V - stage.H + 1));
  }

  /* ---------- camera ---------- */
  let fitted = '';
  /** On a phone he stands on his own name, below the bar, whatever the screen's height. */
  function fitPhone() {
    stage.V = Math.min(where(hero).height, stage.H);
    const { W, H, V, tall } = stage;
    if (!tall) { fitted = ''; return; }
    const key = `${W} ${H} ${V} ${where.revision()}`;
    if (key === fitted) return;
    fitted = key;
    const fit = fitBetween(HERO_TALL, stage, {
      high: [9, 47, WALK_Z],
      low: [9, 0, WALK_Z],
      top: 104,
      bottom: Math.min(restingTop(title) - 12, 104 + W * 0.82),
    });
    PULL_TALL.hero = fit.pull;
    HERO_TALL.sy = fit.lift;
    // Reserve space for the tallest caption, even on short phones with wrapped links.
    const room = Math.max(120, V - Math.max(...words.map((word) => word.offsetHeight)) - 22);
    const scale = Math.min(W / 53, (room - 24) / 33);
    WORK_TALL.sy = 0.5 - (room + 12) / (2 * H);
    WORK_TALL.distance = H / (2 * scale * Math.tan((WORK_TALL.fov * Math.PI) / 360));
  }
  const from = new T.Vector3();
  const at = new T.Vector3();
  const bend = new T.Vector3();
  const a = new T.Vector3();
  const b = new T.Vector3();
  const glassAt = new T.Vector3();
  const glassFront = new T.Vector3();
  const shot = { fov: 33, sx: 0, sy: 0, up: 0 };

  function frameOn({ from: f, at: t, fov, sx, sy, up }) {
    from.set(...f);
    at.set(...t);
    Object.assign(shot, { fov, sx, sy, up });
  }
  function blendTo(view, k) {
    from.lerp(a.set(...view.from), k);
    at.lerp(a.set(...view.at), k);
    for (const key of ['fov', 'sx', 'sy', 'up']) shot[key] = mix(shot[key], view[key], k);
  }
  /** Find the spot where the glass covers the whole window. */
  function findGlass() {
    const half = Math.tan((GLASS_FOV * Math.PI) / 360);
    const distance = Math.min(12.2 / half, 21.7 / (half * cam.aspect));
    monitor.glass.updateWorldMatrix(true, false);
    monitor.glass.getWorldPosition(glassAt);
    monitor.glass.getWorldDirection(glassFront);
    glassFront.multiplyScalar(distance).add(glassAt);
  }
  function shiftScale(k) {
    shot.sx *= k;
    shot.sy *= k;
    shot.up *= k;
  }

  function placeCamera(t, act, mode, loose) {
    const side = act === 'work' ? -1 : 1;
    from.x += (pointer.lx * 5 * side + Math.sin(t * 0.31) * 1.1) * loose;
    from.y += (-pointer.ly * 3 + Math.sin(t * 0.43) * 0.7) * loose;
    let pull = 1;
    // on a phone the questions end up over the picture, so the camera backs off until he fits above them
    const close = stage.tall && mode === 'contact' ? ease(clamp(1 - top(part.contact) / (stage.H * 0.5))) : 0;
    const short = stage.V < 700 && mode !== 'hero' && act !== 'work' ? 1.16 : 1;
    if (stage.tall) {
      // The camera eases from the chair to the floor without a cut at the midpoint.
      const distance = act === 'about'
        ? mix(PULL_TALL.about, PULL_TALL.contact, ease(span(story.walls, 0.32, 0.78)))
        : PULL_TALL[mode];
      pull = mix(1, distance * short, loose) + close * 0.75;
    } else if (cam.aspect < 1.35) pull = 1.12;
    // Leave headroom for the tap animation while the navigation is visible.
    const age = t - hopAt;
    const hop = act !== 'work' && !still && age >= 0 && age < 0.68
      ? Math.sin((Math.PI * age) / 0.68) ** 2
      : 0;
    pull += hop * 0.15;
    cam.position.copy(from).sub(at).multiplyScalar(pull).add(at);
    cam.fov = shot.fov;
    cam.lookAt(at);
    const { W, H, tall } = stage;
    const space = act === 'about' ? 0.085 * span(story.walls, 0.28, 0.48) * (1 - close) : 0;
    const lift = tall ? shot.sy + close * 0.055 - space - hop * 0.056 : shot.up - hop * 0.065;
    cam.setViewOffset(W, H, tall ? 0 : -shot.sx * W, lift * H, W, H);
  }

  const warmLight = new T.Color(WARM);
  let boot = still || !document.documentElement.classList.contains('booting') ? 9 : 0; // seconds since the lights came on

  /* ---------- the opening: the loading screen turns out to be his monitor, and the camera backs out of it ---------- */
  const root = document.documentElement;
  const opening = { left: root.classList.contains('booting') ? 1 : 0, start: 0, face: null, size: '' };
  addEventListener('desk:skip', () => { window.gsap?.killTweensOf(opening); boot=9; opening.left=0; }, {once:true});
  if (opening.left) {
    root.dataset.intro = 'yes';
    root.classList.add('intro');
    const back = () => {
      opening.start = performance.now();
      // out of the glass slowly, then a long, soft landing
      if (window.gsap) gsap.to(opening, { left: 0, duration: OPENING / 1000, ease: 'power1.inOut' });
    };
    addEventListener('desk:open', back, { once: true });
  }
  const loadFace = () => {
    if (!opening.left) return null;
    opening.face = Object.assign(new Image(), { src: 'img/face.svg?v=3' });
    return opening.face.decode().catch(() => {});
  };
  /** The loading screen again, dot for dot, on the monitor's glass. */
  function paintLoading(g, w, h) {
    const { W, H } = stage;
    const dot = 1 / ((44 / w) * Math.max(H / 24.4, W / 43.4)); // one point of the window, on the canvas
    const y = h / 2 + ((innerHeight - H) / 2) * dot;
    g.fillStyle = '#0d1022';
    g.fillRect(0, 0, w, h);
    g.drawImage(opening.face, w / 2 - 48 * dot, y - 78 * dot, 96 * dot, 96 * dot);
    g.fillStyle = '#ff4a3d';
    for (let i = 0; i < 12; i++) g.fillRect(w / 2 + (i * 16 - 94) * dot, y + 42 * dot, 12 * dot, 12 * dot);
  }
  function tickOpening(now) {
    if (!opening.left) return;
    boot = Math.min(boot, opening.start ? boot : 1.1);
    if (!opening.start) boot = 1.1; // the monitor is on, the room is still dark
    const size = `${stage.W} ${stage.H} ${innerHeight}`;
    if (opening.left > 0.42 && size !== opening.size && stage.H > 1) {
      opening.size = size;
      monitor.card(paintLoading);
    }
    if (opening.start && !window.gsap) opening.left = 1 - clamp((now - opening.start) / OPENING);
    if (opening.left < 0.34) root.classList.remove('intro');
  }

  /* ---------- the three acts ---------- */
  const light = new T.Color(WARM); // what the monitor throws on the room
  const wanted = new T.Color(WARM);
  const story = { between: 0, dive: 0, dark: 0, walls: 0, yaw: 0, level: 1 };

  function playHero(t) {
    const { dive } = story;
    // the opening runs the dive backwards
    const deep = Math.max(dive, 0.5 * glide(opening.left));
    const e = ease(span(deep, 0.04, 0.5));
    frameOn(stage.tall ? HERO_TALL : VIEW.hero);
    findGlass();
    // a curve: out in front of the glass, then straight into it
    // A short crane above the desk, with zero velocity at either end.
    bend.set(stage.tall ? 5 : 14, stage.tall ? 51 : 55, 104);
    a.copy(from).lerp(bend, e);
    b.copy(bend).lerp(glassFront, e);
    from.copy(a).lerp(b, e);
    at.lerp(glassAt, ease(span(deep, 0.02, 0.36)));
    shot.fov = mix(shot.fov, GLASS_FOV, e);
    shiftScale(1 - e);

    // the monitor runs his reel until you scroll, then types the word
    if (opening.left > 0.5) wanted.set('#8fa4ff');
    else if (dive < 0.012) {
      const reel = showreel[still ? 0 : Math.floor(t / 10.5) % showreel.length];
      const next = showreel[(Math.floor(t / 10.5) + 1) % showreel.length];
      monitor.show(reel.show);
      if (!touch || t % 10.5 > 8) monitor.preload(next.show);
      wanted.set(reel.light).lerp(warmLight, 0.45);
    } else {
      monitor.show(TITLE);
      wanted.set(WARM);
    }
    monitor.type(Math.floor(span(dive, 0.05, 0.36) * 4.99), cam.aspect);
    if (dive > 0.1) monitor.preload(showreel[0].show);
    story.yaw = 0;
    return 'hero';
  }

  // Measure adjacent centres only when the reading position changes. On phones
  // the sticky captions hand off near the bottom, below the monitor.
  let workY, workRevision, workAnchor, position = 0, active = 0;
  function trackWork() {
    const anchor = stage.tall ? stage.V * 0.82 : stage.H * 0.5;
    if (workY === scrollY && workRevision === where.revision() && workAnchor === anchor) return;
    workY = scrollY;
    workRevision = where.revision();
    workAnchor = anchor;
    let previous;
    for (let i = 0; i < pieces.length; i++) {
      const r = where(pieces[i]);
      const centre = r.top + r.height / 2;
      if (centre >= anchor || i === pieces.length - 1) {
        position = i ? i - 1 + span(anchor, previous, centre) : 0;
        spill.copy(glows[Math.floor(position)]).lerp(glows[Math.ceil(position)], glide(span(position % 1, 0.2, 0.8)));
        active = i && anchor <= (previous + centre) / 2 ? i - 1 : i;
        break;
      }
      previous = centre;
    }
  }

  function playWork(t, inList) {
    trackWork();
    const { dive, dark } = story;
    const toList = still ? +inList : ease(span(stage.H - top(part.more), stage.H * 0.1, stage.H));
    const first = Math.floor(position);
    const names = [showreel[first].show, showreel[Math.min(first + 1, showreel.length - 1)].show];
    let step = still ? Math.round(position % 1) : position % 1;
    if (toList > 0) {
      names[0] = showreel.at(-1).show;
      names[1] = 'list';
      step = toList;
    }
    direction.update(...names, step, stage.tall);
    room.dress(set);
    // nothing hovers on a phone, so the list plays through its own films
    if (inList && touch && !still && !entering) pick(listed[Math.floor(t / 5) % listed.length]);
    // the blocks arrive in a heap, then follow the scroll from one object to the next
    const landed = still ? 1 : ease(span(dive, 0.62, 0.98));
    room.pile.update(toList > 0 ? showreel.length + toList : landed + first + span(step, 0.14, 0.86), t);
    story.between = still ? 0 : set.between * span(dive, 0.98, 1);

    // The monitor has moved, so measure it again.
    findGlass();
    if (stage.tall) {
      // The glass stays fitted to the width; the camera leans a different way for each project.
      const { x, y, z } = glassAt;
      const { from: f, at: to, distance } = WORK_TALL;
      to[0] = x;
      to[1] = y;
      to[2] = z;
      f[0] = x + set.shift[0];
      f[1] = y + set.shift[1];
      f[2] = z - distance;
      frameOn(WORK_TALL);
    } else frameOn({ from: set.from, at: set.at, fov: set.fov, sx: set.sx, sy: 0, up: 0 });
    const out = ease(span(dive, 0.54, 1));
    from.lerpVectors(glassFront, a.copy(from), out);
    const sweep = Math.sin(out * Math.PI);
    from.x += sweep * (stage.tall ? 8 : 30);
    from.y += sweep * (stage.tall ? 3 : 9);
    at.lerpVectors(glassAt, a.copy(at), ease(span(dive, 0.5, 0.92)));
    shot.fov = mix(GLASS_FOV, shot.fov, out);
    shiftScale(out);
    // Between projects the words are gone, so the picture belongs to the desk: move in on the blocks.
    if (story.between) {
      const k = story.between;
      if (stage.tall) {
        // the whole window is free on a phone: pull back and down to him and the desk
        at.lerp(a.set(-1, 32, 21), k);
        from.lerp(a.set(-1 + set.shift[0] * 1.5, 80 + set.shift[1], 21 - WORK_TALL.distance * 0.82), k);
        shot.sy *= 1 - k * 0.8;
      } else {
        at.lerp(a.set(set.pile[0] * 0.62, 38, 27), k * 0.55);
        from.lerp(at, k * 0.13);
        shot.sx *= 1 - k * 0.6;
      }
    }
    story.level = 1 - 0.75 * ease(span(dark, 0.1, 0.5));
    story.yaw = 0;
    const [pose] = DIRECTION[inList ? 'list' : showreel[active].show].act;
    me.pose = story.between > 0.5 && ['type', 'rush', 'sort'].includes(pose) ? 'startle' : pose;

    if (dive > 0.72) {
      const current = entering ? showing(entering.id) : inList ? picked : pieces[active];
      const id = current.dataset.show;
      if (monitor.showing !== id) {
        const previous = showreel.findIndex(item => item.show === monitor.showing);
        const backwards = !entering && !inList && previous > active;
        monitor.show(id, backwards, inList || entering ? 'read' : DIRECTION[id]?.change);
        const neighbor = pieces[active + (backwards ? -1 : 1)];
        if (!inList && !entering && neighbor) monitor.preload(neighbor.dataset.show);
      }
      if (entering || inList || still) wanted.set(current.dataset.light);
      else wanted.copy(spill);
    } else {
      wanted.set('#ff8a78');
    }
    return inList ? 'list' : 'work';
  }
  const showing = (id) => [...pieces, ...listed].find((x) => x.dataset.show === id);

  const takeoff = () => (stage.tall ? 0.5 : 0.29);
  const jumpPhase = () => still ? +(story.walls > 0) : span(story.walls, takeoff(), takeoff() + 0.32);

  function playAbout() {
    const { dark, walls } = story;
    frameOn(VIEW.about);
    blendTo(VIEW.contact, ease(span(walls, 0.05, 0.52)));
    // look up a little to keep him in the picture while he is in the air
    const phase = jumpPhase();
    const airborne = 4 * phase * (1 - phase);
    // Arc around the vault. The curve is tied to scroll, including on the way back.
    const track = Math.sin(Math.PI * glide(phase));
    from.x += track * (stage.tall ? 5 : 16);
    from.z += track * (stage.tall ? 6 : 10);
    if (stage.tall) shot.sy -= airborne * 0.33;
    else shot.up -= airborne * 0.37;
    const arriving = 1 - ease(span(dark, 0.5, 1));
    from.add(a.set(-26, 10, -16).multiplyScalar(arriving));
    story.level = 0.25 + 0.75 * ease(span(dark, 0.5, 0.84));
    story.yaw = mix(3.5, 0.28, ease(span(dark, 0.6, 0.98)));
    if (dark < 0.84) me.pose = 'listen';
    else me.pose = dark < 0.97 || through(part.about) < 0.52 ? 'hello' : 'listen';
    const mode = walls > 0.5 ? 'contact' : 'about';
    wanted.set(mode === 'contact' ? WARM : '#a9d2ff');
    return mode;
  }

  /* ---------- Rishav ---------- */
  // on a wide screen he keeps to the right, so the monitor and the PC stay in view
  const strip = () => {
    if (stage.tall) return playing === 'hero' ? [8, 14] : [-5, 5];
    if (cam.aspect < 1.5) return playing === 'hero' ? [18, 26] : [6, 15];
    return playing === 'hero' ? [29, 36] : [6, 19];
  };
  let exitedBy = 0; // how far he has walked out of the hero
  const sampleFlight = flightPath();
  let jump = 'seated';

  // tap him and he hops; he also jumps for joy when you send a message
  let hopAt = -9;
  addEventListener('desk:cheer', () => (hopAt = performance.now() / 1000));
  const headAt = new T.Vector3();
  /** Tap the robot to talk to it. */
  const botAt = new T.Vector3();
  function overBot(e) {
    botAt.set(0, 5.5, 0).applyMatrix4(room.bot.root.matrixWorld);
    const near = botAt.distanceTo(cam.position);
    botAt.project(cam);
    const x = ((e.clientX / stage.W) * 2 - 1 - botAt.x) * cam.aspect;
    const y = 1 - (e.clientY / stage.H) * 2 - botAt.y;
    return botAt.z < 1 && Math.hypot(x, y) < 22 / near;
  }
  const pressable = (e) => !e.target.closest('a, button, .copy, #psunk');
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    document.documentElement.classList.toggle('on-bot', pressable(e) && overBot(e));
  });
  function overHim(e) {
    if (me.root.visible === false || !me.root.userData.free) return false;
    headAt.set(0, 32, 0).applyMatrix4(me.root.matrixWorld).project(cam);
    const x = (e.clientX / stage.W) * 2 - 1 - headAt.x;
    const y = 1 - (e.clientY / stage.H) * 2 - headAt.y;
    return Math.hypot(x * cam.aspect, y) < (stage.tall ? 0.3 : 0.38);
  }
  addEventListener('pointerdown', (e) => {
    if (!pressable(e)) return;
    if (overBot(e)) dispatchEvent(new Event('psunk:toggle'));
    else if (overHim(e)) hopAt = performance.now() / 1000;
  });
  function moveHim(t, dt, act) {
    const body = me.root;
    const [lo, hi] = strip();
    body.visible = true;
    body.rotation.x = 0;
    body.userData.free = false;

    // he rolls his chair in once the camera is out of the screen, so it never passes through him
    const roll = act === 'work' ? 1 - ease(span(story.dive, 0.6, 0.96)) : 0;
    if (act === 'work') {
      seat.position.set(set.seat[0] + (stage.tall ? story.between * 15 : 0) - roll * 26, 0, set.seat[1] - roll * 46);
      seat.rotation.y = set.seat[2] + roll * 0.35;
    } else {
      seat.position.set(0, 0, 3);
      seat.rotation.y = story.yaw;
    }

    if (act === 'hero') {
      const leaving = story.dive > 0.01 || opening.left > 0.05;
      const reacting = t - hopAt >= 0 && t - hopAt < 0.6;
      him.roam(t, dt, lo, hi, leaving || reacting ? 'stand' : mood);
      const out = ease(Math.max(span(story.dive, 0.015, 0.26), span(opening.left, 0.06, 0.72)));
      const exit = out * (stage.tall ? 34 : 62 - him.x);
      if (out > 0 && Math.abs(exit - exitedBy) > 0.002) {
        me.walked(Math.abs(exit - exitedBy));
        me.pose = 'walk';
        him.yaw = mix(him.yaw, exit < exitedBy - 0.01 ? -1.2 : 1.2, follow(10, dt));
      }
      exitedBy = exit;
      body.visible = out < 1;
      body.userData.free = out === 0;
      body.position.set(him.x + exit, 0.5 + me.hop(t - hopAt, stage.tall ? 8 : 11), WALK_Z);
      body.rotation.y = him.yaw;
      return;
    }

    const flight = jumpPhase();
    if (act === 'work' || flight === 0) {
      if (act === 'about' && story.walls > takeoff() - 0.08 && !still) {
        me.pose = 'listen';
        me.prepare(ease(span(story.walls, takeoff() - 0.08, takeoff())));
      }
      jump = 'seated';
      body.position.copy(seat.position);
      body.rotation.y = seat.rotation.y;
      return;
    }
    if (jump === 'seated' || flight < 1) him.placeAt(stage.tall ? 0 : 12, 3.4);
    if (flight < 1) {
      // Follow the same arc in both scroll directions. Keep his feet above the desktop until he clears it.
      const [travel, height, pitch] = sampleFlight(flight);
      jump = 'air';
      me.vault(flight);
      body.position.set(him.x * travel, height, mix(3, WALK_Z, travel));
      body.rotation.y = mix(0.28, him.yaw, travel);
      body.rotation.x = pitch;
      return;
    }
    if (jump === 'air') me.land();
    jump = 'landed';
    const reacting = t - hopAt >= 0 && t - hopAt < 0.6;
    him.roam(t, dt, lo, hi, reacting ? 'stand' : null);
    body.userData.free = true;
    body.position.set(him.x, 0.5 + me.hop(t - hopAt, stage.tall ? 8 : 11), WALK_Z);
    body.rotation.y = him.yaw;
  }

  /** Turn his head and eyes to a spot in the room, as far as a neck goes. */
  function lookTowards(x, y, z) {
    const { position: p, rotation } = me.root;
    let turn = Math.atan2(x - p.x, z - p.z) - rotation.y;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    me.look(turn / 0.95, (y - 47) / Math.max(20, Math.hypot(x - p.x, z - p.z)) / 0.4);
  }
  function aimGaze(act, mode, t) {
    if (act === 'work') {
      // Eyes follow the blocks while they fly, then go to whatever this project is about.
      const about = DIRECTION[mode === 'list' ? 'list' : showreel[active].show].act[1];
      if (story.between > 0.25 || about === 'pile') lookTowards(set.pile[0], 36 + story.between * 6, set.pile[1]);
      else if (about === 'us') lookTowards(cam.position.x, cam.position.y, cam.position.z);
      else me.look(0, me.pose === 'type' && !still && !me.typing(t) ? 0.24 : 0);
    }
    else if (act === 'hero' && story.dive > 0.01) me.look(-0.85, 0.25);
    else if (act === 'about' && jump === 'air') me.look(0, 0.38 - jumpPhase() * 1.15);
    else if (act === 'hero' && mood === 'point') me.look(-0.9, 0.2);
    else if (act === 'hero' || jump !== 'seated')
      me.look(-him.yaw * 0.55 + (touch ? 0 : pointer.lx * 0.35), touch ? 0 : -pointer.ly * 0.5);
    else me.look(touch ? 0.15 : clamp(pointer.lx - shot.sx * 2, -1, 1) * 0.8 + 0.1, -pointer.ly * 0.7);
  }

  /* ---------- light ---------- */
  let dim = 0; // how far the picture is dimmed behind long text
  const hsl = {};

  /** The room starts dark; the keyboard wakes, the lamps flicker, then everything comes up. */
  function lampLevel() {
    if (boot < 0.9) return 0;
    if (boot < 1) return 0.5;
    if (boot < 1.12) return 0.12;
    return clamp((boot - 1.1) / 1.3);
  }
  function setLights(t, dt, act, mode) {
    const back = act === 'work';
    const power = story.level * lampLevel();
    const open = ease(story.walls);
    light.lerp(wanted, follow(4, dt));
    light.getHSL(hsl);

    const [soft, day, beam, edge, wall] = set.lamp;
    lights.hemi.intensity = 0.8 * power * (back ? 0.95 * soft : 1) + 0.03;
    lights.front.intensity = power * (back ? day : mode === 'about' ? 2.1 : 2.9);
    lights.rim.intensity = power * (back ? 2600 * edge : 15000) * (1 - open * 0.55);
    lights.cool.intensity = power * (back ? 500 : 1500) + open * 900;
    lights.key.intensity = power * (back ? 3600 * beam : mode === 'about' ? 850 : 1700);
    lights.wash.intensity = back ? power * 2100 * wall : 0;
    lights.key.color.copy(light);
    lights.wash.color.copy(light);
    room.strip.material.color.copy(light).multiplyScalar(power);
    // the shelf light would run through the text in the about section
    const shelfPower = power * (mode === 'about' ? 1 - dim * 0.92 : 1);
    room.shelf.strip.material.color.set('#ff7a62').multiplyScalar(shelfPower);
    room.shelfGlow.material.opacity = shelfPower;

    const focus = back ? seat.position : me.root.position;
    if (back) {
      // from over the camera's shoulder, so the desk and the blocks have a lit side and a shadow
      lights.front.position.set(48, 96, -52);
      lights.front.target.position.set(0, 26, 22);
    } else {
      lights.front.position.set(focus.x + 42, 84, focus.z + 58);
      lights.front.target.position.set(focus.x, 14, focus.z - 8);
    }

    let screen = 1;
    if (boot < 0.9) screen = 0;
    else if (boot < 1.12) screen = 0.4;
    else if (act !== 'hero') screen = back ? story.level : power;
    monitor.level(screen);

    const keys = clamp((boot - 0.25) * 2);
    if (back) room.keyboard.glow(t, keys, hsl.h, 0.06, Math.max(0.7, hsl.s));
    else room.keyboard.glow(t, keys, 0.93, 0.13, 0.95);
    // between the work and the story the power goes, and Blip carries the only light
    const lantern = Math.sin(span(story.dark, 0.2, 0.86) * Math.PI) ** 0.6;
    lights.blip.intensity = still ? 0 : lantern * 1250;
    lights.blip.position.copy(butterfly.group.position);
    lights.glow.color.setHSL(back ? hsl.h : 0.97, 0.9, 0.62);
    lights.glow.intensity = (170 + Math.sin(t * 2.4) * 45) * keys * (1 - lantern * 0.75);

    // a small phone sees the room from further off, and the haze has to start further off with it
    const away = stage.tall && !back ? Math.max(0, cam.position.length() - 230) : 0;
    scene.fog.near = back ? 150 : mix(240, 270, open) + away;
    scene.fog.far = back ? 380 : mix(480, 640, open) + away;
  }

  /* ---------- butterfly ---------- */
  function moveButterfly(t, dt, act, mode) {
    const { W, H, tall } = stage;
    const sway = Math.sin(t * 0.7);
    const bob = Math.sin(t * 1.3);
    const spot = {
      far: tall ? 84 : 92,
      size: tall ? 0.52 : 0.84,
      facing: act === 'work' ? -1 : 1,
    };
    if (mode === 'contact' && story.walls > 0.8) {
      // it comes to sit on the questionnaire
      const r = where(perch);
      Object.assign(spot, {
        x: (r.right - 14) / W,
        y: (r.top - (tall ? 13 : 15)) / H,
        far: 100,
        size: 0.6,
        resting: true,
      });
    } else if (act === 'work') {
      Object.assign(spot, {
        x: (tall ? 0.3 : 0.52) + sway * 0.03,
        y: (tall ? 0.05 : 0.13) + bob * 0.012,
        far: 88,
      });
    } else if (mode === 'hero') {
      Object.assign(spot, {
        x: (tall ? 0.89 : 0.92) + sway * 0.012,
        y: (tall ? 0.2 : Math.max(0.2, 98 / H)) + bob * 0.02,
      });
    } else {
      Object.assign(spot, {
        x: (tall ? 0.84 : 0.92) + sway * 0.02,
        y: (tall ? 0.125 : 0.22) + bob * 0.02,
      });
    }
    if (tall && act === 'about' && !spot.resting) {
      spot.size = 0.52;
      spot.x = 0.9;
      spot.y = 0.16;
    }
    if (story.dark > 0.2 && story.dark < 0.98 && !still) {
      // down from the monitor, right up to us, round behind his head and out to its usual place
      const u = span(story.dark, 0.2, 0.92);
      const near = Math.sin(clamp(u * 1.25) * Math.PI);
      const path = act === 'work' ? [mix(spot.x, 0.6, ease(u * 2.4)), mix(spot.y, 0.42, ease(u * 2.4))] : null;
      if (path) Object.assign(spot, { x: path[0], y: path[1] });
      else {
        const v = ease(span(story.dark, 0.5, 0.92));
        spot.x = mix(0.6, spot.x, v) - Math.sin(v * Math.PI) * (tall ? 0.3 : 0.16);
        spot.y = mix(0.42, spot.y, v) + Math.sin(v * Math.PI) * 0.08;
      }
      spot.far = mix(spot.far, 62, near);
    }
    butterfly.update(t, dt, cam, spot);
    butterfly.group.visible = (story.dive < 0.06 && opening.left < 0.4) || story.dive > 0.9;
  }

  /* ---------- text ---------- */
  /** Long text gets a calmer picture behind it. */
  let lastScroll, lastHeight, lastLayout;
  const aboutWords = $('.copy', part.about);
  let wordsTop, wordsRevision;
  function restingWords() {
    if (wordsRevision !== where.revision()) {
      wordsRevision = where.revision();
      wordsTop = restingTop(aboutWords);
    }
    return wordsTop;
  }
  function shadeText(dt) {
    const { tall } = stage;
    const H = tall ? stage.V : stage.H;
    const about = where(part.about);
    let over = span(-about.top, -H * 0.15, H * 0.25);
    over *= 1 - span(H - about.bottom, H * (tall ? 0.5 : 0.15), H * (tall ? 0.95 : 0.7));
    if (!tall && playing === 'work') {
      over = Math.max(over, span(story.dive, 0.81, 1) * (1 - span(story.dark, 0, 0.3)) * 0.74);
    }
    if (tall) {
      over *= 1 - span(story.walls, 0.34, 0.53);
      // The dark comes up with the words, so his face stays clear until they reach it.
      const edge = Math.max(-0.16 * stage.H, restingWords() - scrollY - 0.2 * stage.H);
      shade.style.transform = `translate3d(0, ${Math.round(edge)}px, 0)`;
    }
    // each project's words come up as they reach the middle and go as they leave it
    if (!still && (scrollY !== lastScroll || H !== lastHeight || lastLayout !== where.revision())) {
      lastScroll = scrollY;
      lastHeight = H;
      lastLayout = where.revision();
      pieces.forEach((piece, i) => {
        const r = where(piece);
        const off = (r.top + r.height / 2 - H / 2) / H;
        if (Math.abs(off) > 1.3) return;
        // on a phone they stay put under the monitor, then clear out before they would reach it
        // Let the copy drift more slowly than its section. Fade it completely
        // at the boundary so two half-titles never compete on opposite edges.
        // Leave tall articles in normal flow for short screens and enlarged text.
        const drift = !tall && r.height < H ? -off * H * 0.56 : 0;
        const k = tall
          ? ease(Math.max(span(H - r.bottom, H * 0.01, H * 0.17), 1 - span(H - r.top, H * 0.16, H * 0.42)))
          : ease(span(Math.abs(off), 0.23, Math.min(0.55, r.height / (2 * H))));
        const copy = words[i];
        copy.style.opacity = (1 - k).toFixed(3);
        copy.style.pointerEvents = k === 1 ? 'none' : '';
        copy.style.transform = `translate3d(${(k * -36).toFixed(1)}px, ${drift.toFixed(1)}px, 0)`;
      });
    }
    shade.classList.toggle('narrow', !tall && playing === 'work');
    dim = still ? over : mix(dim, over, follow(12, dt));
    shade.style.opacity = (dim * (tall ? 1 : 0.98)).toFixed(3);
    hero.style.opacity = (1 - span(story.dive, 0.01, 0.085)).toFixed(3);
    hero.style.visibility = story.dive > 0.18 && story.dive < 1 ? 'hidden' : '';
  }

  /* ---------- the things on the desk ---------- */
  const botLook = { x: 0, y: 0 };
  function updateSetup(t, dt, act) {
    const on = clamp((boot - 0.6) * 1.2);
    room.keyboard.update(t, dt, act === 'work' && (me.pose === 'rush' || (me.pose === 'type' && me.typing(t))));
    me.wear(act === 'work' ? ease(clamp(1.6 - Math.abs(position - 1) * 2.4)) : 0);
    if (act !== 'work') room.tower.update(t, dt, on, 0.93);
    room.steam.userData.rise(t);
    room.steam.visible = act !== 'work' ? story.dive < 0.2 : story.dive > 0.7; // not in front of the glass
    const side = act === 'work' ? 1 : -1; // it stands to the left of the words, or to the right of him
    botLook.x = touch ? Math.sin(t * 0.4) * 0.5 : clamp(pointer.lx - side * 0.2, -1, 1);
    botLook.y = touch ? 0 : -pointer.ly;
    room.bot.update(t, dt, botLook, Math.max(0.15, Math.min(on, story.level)));
  }

  /* ---------- every frame ---------- */

  function draw(now, dt, seconds) {
    const t = still ? 3 : now / 1000;
    tickPage(now);
    easePointer(dt);
    boot += Math.min(0.5, seconds);
    tickOpening(now);
    if (boot > 1.1 && opening.left < 0.34) root.classList.add('lit');

    fitPhone();
    story.dive = still ? turn(part.dive, part.work) : diveIn();
    story.dark = turn(part.blackout, part.about);
    story.walls = turn(part.walls, part.contact);
    story.level = 1;
    const act = story.dive < 0.5 ? 'hero' : story.dark < 0.5 ? 'work' : 'about';
    const cut = act !== playing;
    if (cut) {
      room.arrange({ hero: 'intro', work: 'back', about: 'front' }[act]);
      if (story.dive > 0 && story.dive < 1) monitor.cutTo(TITLE, t);
      playing = act;
    }

    let mode;
    if (act === 'hero') mode = playHero(t);
    else if (act === 'work') mode = playWork(t, top(part.more) < stage.H * 0.55);
    else mode = playAbout();

    let loose = 1;
    if (story.dive < 0.5) loose = 1 - span(Math.max(story.dive, 0.5 * glide(opening.left)), 0, 0.4);
    else if (story.dive < 1) loose = span(story.dive, 0.6, 1);
    const into = act === 'work' ? dive(now) : 0;
    if (into) {
      from.lerp(glassFront, into);
      at.lerp(glassAt, Math.min(1, into * 1.5));
      shot.fov = mix(shot.fov, GLASS_FOV, into);
      shiftScale(1 - into);
      loose *= 1 - into;
      monitor.level(1);
    }
    placeCamera(t, act, mode, loose);

    const open = act === 'work' ? 0 : span(story.walls, 0.06, 0.92);
    const gone = ease(span(open, 0.1, 0.7));
    room.wall.open(open, t, !still);
    room.hung.position.set(0, gone * 90, -gone * 220);
    room.hung.visible = open < 0.72;
    room.town.visible = act !== 'work';

    moveHim(t, dt, act);
    if (cut) {
      me.snap();
      butterfly.jump(); // the camera moved, so it moves with it
    }
    aimGaze(act, mode, t);
    me.update(t, still ? 1 : dt);
    setLights(t, dt, act, mode);
    moveButterfly(t, dt, act, mode);
    shadeText(dt);
    monitor.update(t, still ? 1 : Math.min(0.25, seconds), act !== 'about');
    updateSetup(t, dt, act);
    cam.updateProjectionMatrix();
    stage.render(seconds);
  }

  window.__desk = { me, room, cam, him };
  const firstPicture = Promise.race([monitor.ready(showreel[0].show), new Promise((done) => setTimeout(done, 2500))]);
  Promise.all([fontsReady('Moonscape'), stage.warm(), firstPicture, loadFace()]).then(() => {
    monitor.warm();
    loop(draw);
  });
}
