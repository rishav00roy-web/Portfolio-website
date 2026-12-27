/* Atelier director: scrolling walks him along the showroom, one client site at a time. */
import { $, $$, clamp, ease, easePointer, follow, glide, mix, pointer, span, still, touch } from './util.js';
import { scroll, setupPage } from './page.js';
import { createStage, fontsReady, loop } from './stage.js';
import { createGallery, SPACING } from './gallery.js';
import { createRishav } from './rishav.js';
import { createCrew } from './crew.js';
import { createStumble } from './stumble.js';
import { createButterfly } from './butterfly.js';
import { createRuler } from './ruler.js';
import { createCaptions } from './captions.js';

const T = window.THREE;
const SIZE = 0.62; // he is small in here, the screens are the show
const WALK_Z = 16;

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
    stops.map((s) => s.dataset),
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

  const hemi = new T.HemisphereLight('#8f9be0', '#2a1c3c', 1.35);
  const front = new T.DirectionalLight('#ffe2c8', 2.1);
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
  function stopAt() {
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

  const lightNow = new T.Color('#ff6a55');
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
  let boot = still ? 9 : 0;
  let hopAt = -9; // he jumps for joy when you send a message
  addEventListener('desk:cheer', () => (hopAt = performance.now() / 1000));
  let dim = 0;
  let heading = 0; // how far the camera turns the way it is going
  let middle = 0; // the middle of the group, counted from him

  function walkTo(x, dt, busy, facingRoom) {
    const before = him.x;
    if (still || Math.abs(x - him.x) > SPACING * 2.6) him.x = x;
    else him.x = mix(him.x, x, follow(3.4, dt));
    const moved = him.x - before;
    him.speed = mix(him.speed, moved / Math.max(dt, 0.001), follow(12, dt));
    me.walked(Math.abs(moved) / SIZE);
    const going = Math.abs(him.speed) > 5;
    // he turns to look at a screen once he has stopped in front of it
    const idle = facingRoom ? 0 : 2.72;
    const wish = going ? Math.sign(him.speed) * 1.35 : idle;
    him.yaw = mix(him.yaw, wish, follow(going ? 11 : 6, dt));
    me.pose = going ? 'walk' : busy;
  }

  function moveHim(t, dt, homeX, facing) {
    const { searching } = stumble;
    walkTo(homeX, dt, facing && !searching ? 'wave' : 'stand', facing || searching);
    const hop = span(t, hopAt, hopAt + 0.62);
    if (hop > 0 && hop < 1) me.pose = 'jump';
    him.z = mix(him.z, him.homeZ, follow(5, dt));
    me.root.position.set(him.x, Math.sin(hop * Math.PI) * 9, him.z);
    me.root.rotation.y = him.yaw;
    me.update(t, still ? 1 : dt);
    const greet = facing && crew.arriving;
    if (searching) me.look(stumble.side * (0.35 + 0.65 * Math.sin(t * 2.6 + 4)), 0.1);
    else me.look(greet ? greet * 0.85 : facing ? (touch ? 0 : pointer.lx * 0.5) : 0, facing ? 0 : 0.9);
  }

  function draw(now, dt, seconds) {
    const t = still ? 3 : now / 1000;
    tickPage(now);
    easePointer(dt);
    boot += Math.min(0.5, seconds);
    if (boot > 0.7) document.documentElement.classList.add('lit');

    const { W, H, tall } = stage;
    const at = stopAt();
    // past the last screen, out through the end of the wall
    const outside = ease(1 - clamp((where(studio).top + H * 0.1) / (H * 1.1)));
    const atEnd = clamp(1 - where(contact).top / (H * 0.8));
    const aim = mix(rest(at) * SPACING, gallery.endX, outside);
    if (place === null) him.x = place = aim;
    const from = place;
    place = still ? aim : mix(place, aim, follow(7, dt));
    const pace = (place - from) / Math.max(dt, 0.001);
    heading = still ? 0 : mix(heading, clamp(pace / 260, -1, 1), follow(4, dt));

    /* camera: straight on to the wall, easing back between screens */
    const opening = 1 - ease(clamp(at)); // 1 at the sign
    const between = Math.sin((rest(at) % 1) * Math.PI) * (1 - outside);
    const far =
      (tall
        ? (H < 700 ? 336 : 284) + opening * 12 + atEnd * 60
        : (cam.aspect < 1.35 ? 214 : H < 480 ? 182 : 163) + atEnd * 20) +
      between * 16;
    const drift = touch ? 0 : pointer.lx * 5;
    cam.position.set(place + drift - heading * 9, 44 - (touch ? 0 : pointer.ly * 3) + outside * 4, far);
    cam.lookAt(place + drift * 0.3 + heading * 5, 37 + outside * 3, 0);
    cam.rotateZ(heading * -0.006);
    // a wide screen sits a little higher at the start, to leave room for names; a phone rises again
    // at the end, to clear the questions
    const lift = tall
      ? (H < 700 ? 0.27 : 0.21) + opening * 0.012 + outside * 0.17 + atEnd * 0.17
      : opening * 0.055 + atEnd * 0.05;
    cam.setViewOffset(W, H, tall ? 0 : -W * 0.19, lift * H, W, H);

    /* him */
    const facing = at < 0.4 || outside > 0.9;
    // he shuffles over so the group stays centred
    const lean = tall ? 0.85 : 1 - outside * 0.15;
    middle = mix(middle, crew.middle * lean, still ? 1 : follow(3, dt));
    const homeX = place - middle + (tall ? 0 : 2 + outside * 4);
    him.goal = homeX;
    if (!stumble.away(him)) moveHim(t, dt, homeX, facing);
    const halfView = (Math.tan((cam.fov * Math.PI) / 360) * far * W) / H;
    const edge = {
      left: halfView * (tall ? 1 : 1.38) + 14,
      right: halfView * (tall ? 1 : 0.62) + 14,
    };
    crew.update({
      t,
      dt,
      homeX,
      lean,
      edge,
      facing,
      hopAt,
      open: boot > 0.7,
      stumble,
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
    gallery.pool.position.set(homeX, 0.15, WALK_Z);

    /* light */
    const flicker = boot < 0.35 ? 0 : boot < 0.45 ? 0.7 : boot < 0.62 ? 0.1 : boot < 0.7 ? 0.9 : boot < 0.78 ? 0.3 : 1;
    gallery.sign.level(flicker * (0.95 + Math.sin(t * 21) * 0.02 + Math.sin(t * 1.3) * 0.03));
    gallery.light(place, dt);
    gallery.town.visible = place > gallery.wallEnd - 200;
    const nearest = Math.round(at);
    if (outside > 0.5) lightNext.set('#ffb09c');
    else lightNext.copy(nearest ? gallery.screens[nearest - 1].light : new T.Color('#ff6a55'));
    lightNow.lerp(lightNext, follow(4, dt));
    screenLight.color.copy(lightNow);
    // it hangs between the wall and the team: colour on the wall, their own colours on them
    screenLight.position.set(place, 60, 13);
    screenLight.intensity = 1900 * flicker;
    captions.move(outside > 0.5 ? 99 : place / SPACING - 1, W);
    front.position.set(place + 40, 80, 110);
    front.target.position.set(place, 20, 0);
    front.intensity = 2.1 * flicker;
    scene.fog.near = far + mix(32, 140, outside);
    scene.fog.far = far + mix(262, 540, outside);

    /* butterfly */
    const sway = Math.sin(t * 0.7);
    const bob = Math.sin(t * 1.3);
    const spot = { far: tall ? 150 : 100, size: tall ? 0.8 : 0.62 };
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
        y: 0.555 - opening * 0.35 + bob * 0.012,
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
    crew.label(t, cam, stage, at < 0.35);
    stage.render(seconds);
  }

  window.__desk = { me, gallery, cam, crew, stumble, him };
  Promise.all([fontsReady('Ambon'), stage.warm()]).then(() => loop(draw));
}
