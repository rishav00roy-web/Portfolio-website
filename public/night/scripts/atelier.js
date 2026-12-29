/* Atelier director: scrolling walks him along the showroom, one client site at a time. */
import { $, $$, clamp, ease, easePointer, follow, glide, mix, pointer, span, still, touch, turnTowards } from './util.js';
import { scroll, setupPage } from './page.js';
import { createStage, fontsReady, loop } from './stage.js';
import { createGallery, SCREEN, SIGN, SPACING, WALL_Z } from './gallery.js';
import { createRishav } from './rishav.js';
import { createCrew } from './crew.js';
import { crossTo, perform, SCENES } from './scenes.js';
import { createStumble } from './stumble.js';
import { createButterfly } from './butterfly.js';
import { createRuler } from './ruler.js';
import { createCaptions } from './captions.js';
import { fitBetween, liftTo, restingTop } from './frame.js';

const T = window.THREE;
const SIZE = 0.62; // he is small in here, the screens are the show
const WALK_Z = 16;
const OPENING = 1280;

// Keep the same names and roles as the labels that follow the actors on wide screens.
const meet = $('.meet');
const roster = document.createElement('dialog');
if (meet && roster.showModal) {
  roster.className = 'roster';
  roster.setAttribute('aria-labelledby', 'team-title');
  roster.setAttribute('data-lenis-prevent', '');
  roster.innerHTML = `<header><h2 id="team-title">The team</h2>
    <form method="dialog"><button aria-label="Close team" autofocus>×</button></form></header>
    <ul><li data-portrait="rishav"><p><b>Rishav Roy</b>Runs Atelier Systems</p></li></ul>`;
  const members = $('ul', roster);
  members.append(...$$('.crew li').map(row => row.cloneNode(true)));
  for (const row of members.children) {
    const portrait = new Image(64,64);
    portrait.alt = '';
    portrait.loading = 'lazy';
    portrait.src = '/img/team-' + row.dataset.portrait + '.webp';
    row.prepend(portrait);
  }
  document.body.append(roster);
  meet.hidden = false;
  meet.addEventListener('click', () => roster.showModal());
  roster.addEventListener('click', event => {
    if (event.target === roster) roster.close();
  });
}
const tickPage = setupPage();
const stage = createStage({ shadows: false, fov: 32 });
if (stage) direct(stage);
else
  requestAnimationFrame(function idle(now) {
    tickPage(now);
    requestAnimationFrame(idle);
  });

function direct({ scene, cam, weak }) {
  scene.background = new T.Color('#0b0d1f');
  scene.fog = new T.Fog('#0b0d1f', 190, 420);

  const stops = $$('.stop');
  const captions = createCaptions(stops, (stop) => scroll.jump(scrollY + middleOf(stop)));
  const gallery = createGallery(
    scene,
    stops.map(s => ({ ...s.dataset, title: $('h3', s).textContent })),
    weak,
    stage.picture,
  );
  const me = createRishav();
  me.root.scale.setScalar(SIZE);
  const crew = createCrew(scene, SIZE, WALK_Z);
  const butterfly = createButterfly();
  const stumble = createStumble(SIZE, WALK_Z, {
    blip: butterfly.group.position,
    stopped: () => scroll.arrived,
    letGo: scroll.release,
    brake(way, seconds) {
      // the nearest site ahead, far enough on that whoever fell is really left behind
      const ahead = (el) => Math.abs(middleOf(el) - way * stage.H * 0.95);
      const site = stops.reduce((best, el) => (ahead(el) < ahead(best) ? el : best));
      scroll.hold(scrollY + middleOf(site), seconds);
    },
  });
  scene.add(me.root, butterfly.group);

  const hemi = new T.HemisphereLight('#a3adf0', '#33233f', 1.9);
  const front = new T.DirectionalLight('#ffe2c8', 2.7);
  const screenLight = new T.PointLight('#ffffff', 5200, 190, 1.7);
  scene.add(hemi, front, front.target, screenLight);
  stage.ready([me.root, ...crew.people.map((one) => one.me.root)]);

  const shade = $('#shade');
  const perch = $('#ask');
  const studio = $('#studio');
  const contact = $('#contact');
  const where = createRuler([...stops, studio, contact, perch]);

  /* ---------- where the scroll has got to ---------- */
  const middleOf = (el) => {
    const r = where(el);
    return r.top + r.height / 2 - stage.H / 2;
  };
  /** 0 at the sign, 1 at the first screen, and so on; it rests a while at each one. */
  let measuredY, measuredH, revision, stop;
  function stopAt() {
    if (measuredY !== scrollY || measuredH !== stage.H || revision !== where.revision()) {
      measuredY = scrollY;
      measuredH = stage.H;
      revision = where.revision();
      stop = readStop();
    }
    return stop;
  }
  function readStop() {
    const first = middleOf(stops[0]);
    if (first >= 0) return 1 - clamp(first / (stage.H * 0.95));
    for (let i = 1; i < stops.length; i++) {
      const next = middleOf(stops[i]);
      if (next >= 0) {
        const past = -middleOf(stops[i - 1]);
        return i + past / (past + next);
      }
    }
    return stops.length;
  }
  const rest = (v) => Math.floor(v) + glide(span(v % 1, 0.16, 0.84));

  const palette = [new T.Color('#ff6a55'), ...gallery.screens.map(screen => screen.light)];
  const sunset = new T.Color('#ffb09c');
  const lightNow = palette[0].clone();
  const lightNext = new T.Color();
  const him = {
    me,
    x: 0,
    goal: 0,
    speed: 0,
    yaw: 0,
    z: WALK_Z,
    homeZ: WALK_Z,
    since: 0,
  };
  let scrolled = scrollY;
  let rate = 0; // scroll speed, in screens a second
  let place = null; // the camera's spot along the wall
  let boot = still || !document.documentElement.classList.contains('booting') ? 9 : 0;
  /* the opening: the loading screen is the sign itself, and the camera steps back from it */
  const root = document.documentElement;
  const start = { left: root.classList.contains('booting') ? 1 : 0, at: 0 };
  if (start.left) {
    root.dataset.intro = 'yes';
    root.classList.add('intro');
    addEventListener('desk:open', () => (start.at = performance.now()), { once: true });
  }
  addEventListener('desk:skip', () => { boot=9; start.left=0; }, {once:true});
  const nearSign = new T.Vector3();
  const lookAt = new T.Vector3();
  let hopAt = -9; // he jumps for joy when you send a message
  addEventListener('desk:cheer', () => (hopAt = performance.now() / 1000));
  let dim = 0;
  let heading = 0; // how far the camera turns the way it is going
  let middle = 0; // the middle of the group, counted from him

  function walkTo(x, dt, busy, idle) {
    const before = him.x;
    if (still) him.x = x;
    else him.x = x + clamp((him.x - x) * (1 - follow(5, dt)), -6, 6);
    const moved = him.x - before;
    him.speed = mix(him.speed, moved / Math.max(dt, 0.001), follow(12, dt));
    me.walked(Math.abs(moved) / SIZE);
    const going = Math.abs(him.speed) > 5;
    const wish = going ? Math.sign(him.speed) * 1.35 : idle;
    him.yaw = turnTowards(him.yaw, wish, follow(going ? 11 : 6, dt));
    me.pose = going ? 'walk' : busy;
  }

  function moveHim(t, dt, homeX, facing, scene, middleX) {
    const { searching } = stumble;
    const introduced = crew.spotlight;
    const waving = facing && !searching && (!introduced || introduced === him);
    walkTo(homeX, dt, waving ? 'wave' : 'stand', facing || searching || !scene ? 0 : scene.places[0][2]);
    // Look into the turn before the feet catch up.
    const lead = clamp((homeX - him.x) / 6, -1, 1);
    const lift = me.hop(t - hopAt, 9);
    him.homeZ = WALK_Z + him.aside + (scene && !facing ? scene.places[0][1] : 0);
    him.z = mix(him.z, him.homeZ, follow(5, dt));
    him.step = mix(him.step || 0, introduced === him ? 7 : 0, follow(4, dt));
    me.root.position.set(him.x, lift, him.z + him.step);
    me.root.rotation.y = him.yaw;
    const greet = facing && crew.arriving;
    if (searching) me.look(stumble.side * (0.35 + 0.65 * Math.sin(t * 2.6 + 4)), 0.1);
    else if (!still && Math.abs(lead) > 0.08) me.look(lead * 0.56, 0.28);
    else if (scene && !facing) perform(scene, 0, t, me, him.yaw, [him, ...crew.people], middleX, me.pose === 'walk');
    else if (introduced && introduced !== him) me.look(clamp((introduced.x - him.x) / 24, -0.8, 0.8), 0.1);
    else me.look(greet ? greet * 0.85 : facing ? (touch ? 0 : pointer.lx * 0.5) : 0, facing ? 0 : 0.9);
    me.update(t, still ? 1 : dt);
  }

  /* ---------- a phone's framing ---------- */
  const title = $('.hero h1');
  const first = $('.hero');
  const phone = { key: '', far: 284, lift: 0.21, signFar: 296, signLift: 0.22 };
  /** The sign and the team stand above the title; each screen fills the width, near the top. */
  function fitPhone() {
    const { W, H } = stage;
    const V = first.offsetHeight;
    const key = `${W} ${H} ${V} ${title.offsetTop}`;
    if (key === phone.key) return;
    const near = Math.tan((cam.fov * Math.PI) / 360) * (W / H);
    phone.key = key;
    phone.height = V;
    // full width if there is room for the team above the words, a little less if not
    const space = Math.max(160, V - Math.max(...stops.map((el) => el.querySelector('.copy').offsetHeight)) - V * 0.04 - 22);
    const stand = fitBetween({ from: [0, 44, 200], at: [0, 37, 0], fov: cam.fov }, stage, {
      high: [0, SCREEN.y + SCREEN.h / 2 + 6, 0],
      low: [0, 0, WALK_Z],
      top: 20,
      bottom: Math.min(V * 0.61, space),
    });
    phone.far = Math.max(190, 41.5 / near, 200 * stand.pull);
    const from = (distance) => ({ from: [0, 44, distance], at: [0, 37, 0], fov: cam.fov });
    // as low as the words allow, without leaving a gap over the frame
    phone.lift = Math.max(
      liftTo(from(phone.far), stage, [0, 0, WALK_Z + 4], space + 6),
      liftTo(from(phone.far), stage, [0, SCREEN.y + SCREEN.h / 2 + 6, 0], 84),
    );
    const fit = fitBetween(from(200), stage, {
      high: [0, SIGN.y + SIGN.w * 399 / 1474, 0],
      low: [0, 0, WALK_Z],
      top: 78,
      bottom: restingTop(title) - 54,
    });
    phone.signFar = Math.max(200 * fit.pull, 41.5 / near);
    phone.signLift = liftTo(from(phone.signFar), stage, [0, 0, WALK_Z], restingTop(title) - 54);
  }

  /* ---------- the team on a small screen: one name at a time, under whoever steps forward ---------- */
  const nameTag = document.createElement('p');
  nameTag.className = 'introduce';
  nameTag.setAttribute('aria-hidden', 'true'); // the same names are in the roster
  first.append(nameTag);
  const names = [['Rishav Roy', 'Runs Atelier Systems'], ...$$('.crew li p').map((p) => [$('b', p).textContent, p.lastChild.textContent.trim()])]; // prettier-ignore
  const tagSpot = new T.Vector3();
  let introducing = null;
  function introduceTag(who) {
    if (who !== introducing) {
      introducing = who;
      nameTag.classList.toggle('on', !!who);
      if (who) {
        const [name, role] = names[[him, ...crew.people].indexOf(who)];
        nameTag.replaceChildren(Object.assign(document.createElement('b'), { textContent: name }), role);
      }
    }
    if (!who) return;
    tagSpot.set(who.x, 0, WALK_Z + 7).project(cam);
    const half = nameTag.offsetWidth / 2;
    const x = clamp(((tagSpot.x + 1) / 2) * stage.W, half + 14, stage.W - half - 14);
    nameTag.style.transform = `translate(${(x - half).toFixed(1)}px, ${(((1 - tagSpot.y) / 2) * stage.H + 5).toFixed(1)}px)`;
  }
  addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, dialog, #psunk') || stopAt() > 0.15) return;
    const cast = [him, ...crew.people];
    const hit = cast.findIndex(({ me: { root: body } }) => {
      tagSpot.set(body.position.x, 20, body.position.z).project(cam);
      const x = ((tagSpot.x + 1) / 2) * stage.W;
      const y = ((1 - tagSpot.y) / 2) * stage.H;
      return Math.abs(e.clientX - x) < stage.W * 0.1 && Math.abs(e.clientY - y) < stage.H * 0.11;
    });
    if (hit >= 0) crew.pick(hit);
  });

  function draw(now, dt, seconds) {
    const t = still ? 3 : now / 1000;
    tickPage(now);
    easePointer(dt);
    boot += Math.min(0.5, seconds);
    if (start.left) {
      if (start.at) start.left = 1 - clamp((now - start.at) / OPENING);
      boot = Math.max(1, boot - (start.left > 0.3 ? seconds : 0)); // already lit, and nobody walks in yet
      if (start.left < 0.34) root.classList.remove('intro');
    }
    if (boot > 0.7 && start.left < 0.34) root.classList.add('lit');

    const { W, H, tall } = stage;
    const at = stopAt();
    // past the last screen, out through the end of the wall
    const outside = ease(1 - clamp((where(studio).top + H * 0.1) / (H * 1.1)));
    const atEnd = clamp(1 - where(contact).top / (H * 0.8));
    const aim = mix(rest(at) * SPACING, gallery.endX, outside);
    if (place === null) him.x = place = aim;
    // Start fetching the destination before the camera arrives.
    if (at > 0.5 && outside < 0.5) gallery.screens[Math.round(at) - 1].load();
    const skip = Math.abs(aim - place) > SPACING * 2.5;
    if (skip || at < 0.15 || outside > 0.3) stumble.reset();
    if (skip) {
      place = aim;
      heading = 0;
      butterfly.jump();
    }
    const from = place;
    place = still ? aim : mix(place, aim, follow(7, dt));
    const pace = (place - from) / Math.max(dt, 0.001);
    heading = still ? 0 : mix(heading, clamp(pace / 260, -1, 1), follow(4, dt));

    /* camera: straight on to the wall, easing back between screens */
    const opening = 1 - ease(clamp(at)); // 1 at the sign
    const between = still ? 0 : Math.sin((rest(at) % 1) * Math.PI) ** 2 * (1 - outside);
    if (tall) fitPhone();
    const far =
      (tall
        ? mix(mix(phone.far, phone.signFar, opening), 300, Math.max(outside, atEnd)) + atEnd * 60
        : (cam.aspect < 1.35 ? 214 : H < 480 ? 182 : 163) + atEnd * 20) +
      between * 16;
    const drift = touch ? 0 : pointer.lx * 5;
    cam.position.set(place + drift - heading * 9, 44 + between * (tall ? 2 : 6) - (touch ? 0 : pointer.ly * 3) + outside * 4, far);
    lookAt.set(place + drift * 0.3 + heading * 5, 37 + outside * 3, 0);
    const back = 1 - glide(start.left); // 0 at the sign, 1 where the camera belongs
    if (start.left) {
      const across = Math.min(W * 0.74, innerHeight * 0.70); // the mark's width on the loading screen
      const away = (SIGN.w * H) / (2 * Math.tan((cam.fov * Math.PI) / 360) * across);
      cam.position.lerp(nearSign.set(place, SIGN.y, WALL_Z + 2 + away), 1 - back);
      lookAt.lerp(nearSign.set(place, SIGN.y, WALL_Z + 2), 1 - back);
    }
    cam.lookAt(lookAt);
    cam.rotateZ(heading * -0.012 * between);
    // a wide screen sits a little higher at the start, to leave room for names; a phone rises again
    // at the end, to clear the questions
    let lift = tall
      ? mix(mix(phone.lift, phone.signLift, opening), 0.27, outside) + atEnd * 0.025
      : opening * 0.055 + atEnd * 0.05;
    if (tall && atEnd > 0) {
      // The form grows as answers wrap. Keep the team above the first line of the heading.
      const gap = where(contact).top + phone.height * 0.42 - 22;
      lift += atEnd * clamp(0.42 - gap / H, 0, 0.17);
    }
    const centred = (H - innerHeight) / 2 / H;
    cam.setViewOffset(W, H, tall ? 0 : -W * mix(0.19, 0.245, outside) * back, mix(centred, lift, back) * H, W, H);

    /* him */
    const facing = at < 0.4 || outside > 0.9;
    // he shuffles over so the group stays centred
    const lean = tall ? 0.85 : Math.min(1, (0.68 * W) / H) - outside * 0.08;
    middle = mix(middle, crew.middle * lean, still ? 1 : follow(3, dt));
    // Each screen has its own scene; they walk to their marks as the next one comes up.
    const play = facing || at < 0.4 ? null : SCENES[stops[clamp(Math.round(at), 1, stops.length) - 1].dataset.show];
    const middleX = place + (tall ? 0 : 2);
    const groupX = place - middle + (tall ? 0 : 2 + outside * 4);
    him.aside = crossTo(him, play ? play.places[0][0] * lean : groupX - middleX, dt, still);
    const homeX = middleX + him.mark;
    const who = crew.introduce(him, at < 0.15);
    introduceTag(who);
    him.goal = homeX;
    if (!stumble.away(him)) moveHim(t, dt, homeX, facing, play, middleX);
    const halfView = (Math.tan((cam.fov * Math.PI) / 360) * far * W) / H;
    const edge = {
      left: halfView * (tall ? 1 : 1.38) + 14,
      right: halfView * (tall ? 1 : 0.62) + 14,
    };
    crew.update({
      t,
      dt,
      homeX: groupX,
      lean,
      edge,
      facing,
      hopAt,
      open: boot > 0.7 && start.left < 0.3,
      stumble,
      scene: play,
      him,
      middleX,
    });
    rate = mix(rate, (scrollY - scrolled) / H / Math.max(seconds, 0.001), follow(9, dt));
    scrolled = scrollY;
    stumble.update({
      t,
      dt,
      group: [him, ...crew.people.filter((one) => one.state === 'here')],
      rate,
      place,
      edge,
      // on a wide screen whoever falls lands clear of the words on the left
      keep: {
        left: tall ? halfView - 9 : Math.min(40, halfView * 0.66 - 26),
        right: edge.right - 24,
      },
      allowed: at > 0.2 && outside < 0.2 && scroll.byHand && now > scroll.jumpingUntil,
    });
    // A running or fallen teammate can pass behind the copy. Keep the reading column clear.
    for (const one of [him, ...crew.people]) {
      if (one.state === 'waiting') continue;
      const clearance = W <= 1100 ? 0.42 : 0.55;
      one.me.root.visible = tall || one.x - place > -halfView * clearance + 8;
    }
    gallery.pool.position.set(him.x, 0.15, WALK_Z);

    /* light */
    const flicker = boot < 0.35 ? 0 : boot < 0.45 ? 0.7 : boot < 0.62 ? 0.1 : boot < 0.7 ? 0.9 : boot < 0.78 ? 0.3 : 1;
    gallery.sign.level(flicker * (0.95 + Math.sin(t * 21) * 0.02 + Math.sin(t * 1.3) * 0.03));
    gallery.light(place, dt, tall);
    gallery.town.visible = place > gallery.wallEnd - 200;
    // Follow the physical camera through the wall, even after a quick reversal.
    const wall = clamp(place / SPACING, 0, stops.length);
    lightNext.copy(palette[Math.floor(wall)])
      .lerp(palette[Math.ceil(wall)], ease(wall % 1))
      .lerp(sunset, outside);
    lightNow.lerp(lightNext, follow(4, dt));
    screenLight.color.copy(lightNow);
    // it hangs between the wall and the team: colour on the wall, their own colours on them
    screenLight.position.set(place, 60, 13);
    screenLight.intensity = 1900 * flicker;
    captions.move(outside > 0.5 ? 99 : place / SPACING - 1, W);
    front.position.set(place + 40, 80, 110);
    front.target.position.set(place, 20, 0);
    front.intensity = 2.7 * flicker;
    scene.fog.near = far + mix(32, 140, outside);
    scene.fog.far = far + mix(262, 540, outside);

    /* butterfly */
    const sway = Math.sin(t * 0.7);
    const bob = Math.sin(t * 1.3);
    const spot = { travel: place - from, far: tall ? 150 : 100, size: tall ? 0.8 : 0.62 };
    const box = where(perch);
    if (atEnd > 0.9 && box.top < H) {
      Object.assign(spot, {
        x: (box.right - 14) / W,
        y: (box.top - 13) / H,
        far: 100,
        size: tall ? 0.6 : 0.5,
        resting: true,
      });
    } else if (tall)
      Object.assign(spot, {
        x: 0.9 + sway * 0.02,
        y: 0.07 + opening * 0.135 + bob * 0.012,
      });
    else Object.assign(spot, { x: 0.94 + sway * 0.012, y: 0.44 + bob * 0.02 });
    if (stumble.blipTalking) Object.assign(spot, tall ? { x: 0.72, y: 0.27 } : { x: 0.83, y: 0.47, size: 0.9 });
    butterfly.update(t, dt, cam, spot);

    /* long text gets a calmer picture behind it */
    const reading = where(studio);
    const closing = tall ? 0 : atEnd * 0.6;
    const overText = span(-reading.top, -H * 0.55, -H * 0.05) * (1 - span(H - reading.bottom, H * 0.1, H * 0.7));
    dim = mix(dim, Math.max(overText, closing), follow(8, dt));
    shade.style.opacity = (dim * (tall ? 1 : 0.9)).toFixed(3);

    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    stumble.follow(cam, stage);
    crew.label(t, cam, stage, at < 0.15 && Math.abs(heading) < 0.15);
    stage.render(seconds);
  }

  window.__desk = { me, gallery, cam, crew, stumble, him };
  Promise.all([fontsReady('Ambon'), stage.warm()]).then(() => loop(draw));
}
