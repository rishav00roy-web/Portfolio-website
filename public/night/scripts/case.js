import { spring } from './spring.js';
/* A case study page: its model turns beside the text while you read, with Rishav and Blip looking on. */
import { $, clamp, ease, easePointer, follow, mix, pointer, span, still, touch } from './util.js';
import { setupPage } from './page.js';
import { createStage, fontsReady, loop } from './stage.js';
import { MODELS } from './models.js';
import { createRishav } from './rishav.js';
import { createButterfly } from './butterfly.js';
import { sculpt } from './voxel.js';
import { setupDemo } from './demos.js';
import { openCover } from './cover.js';
import { fitBetween, liftTo, restingTop } from './frame.js';
import { setupInlineFilms } from './inline-films.js';

const T = window.THREE;
const { model: id, light } = document.body.dataset;

const tickPage = setupPage();
setupDemo($('#demo'));
openCover(id);

setupInlineFilms();

const stage = createStage({ fov: 30 });
if (stage) direct(stage);
else
  requestAnimationFrame(function idle(now) {
    tickPage(now);
    requestAnimationFrame(idle);
  });

/* Where he stands on each page, and what he does while you read: one thing for each third of the story.
   On the right-hand side of a stand `x` is positive and he turns the other way. */
const STAGING = {
  abondhu: { x: -29, z: 27, acts: ['raise', 'think', 'point'] },
  arcaven: { x: 30, z: 24, acts: ['phone', 'think', 'phone'] },
  sj24: { x: -28, z: 26, acts: ['note', 'think', 'note'] },
  tea: { x: 30, z: 22, acts: ['point', 'note', 'stretch'] },
  iq: { x: -30, z: 26, acts: ['stretch', 'note', 'cheer'] },
  jobs: { x: -27, z: 28, acts: ['think', 'note', 'raise'] },
  pheonix: { x: 30, z: 24, acts: ['sing', 'frame', 'clap'] },
  rkpm: { x: 31, z: 23, acts: ['palms', 'palms', 'palms'] },
};

/** A round stand in the project's colour. */
function createStand(colour) {
  const tint = new T.Color(colour);
  const hsl = tint.getHSL({});
  const shade = (l) => `#${new T.Color().setHSL(hsl.h, Math.min(0.55, hsl.s), l).getHexString()}`;
  const [rim, line, surface, foot] = [0.5, 0.2, 0.26, 0.16].map(shade);
  return sculpt(
    (set) => {
      for (let x = -21; x <= 21; x++)
        for (let z = -21; z <= 21; z++) {
          const d = Math.hypot(x, z);
          if (d > 21.2) continue;
          set(x, 0, z, d > 19.6 ? rim : d > 18.4 ? line : surface);
          if (d > 18) set(x, -1, z, foot);
        }
    },
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }),
    2,
  );
}

/** A soft pool of the project's colour behind the model. The side with the words stays dark. */
function createGlow(colour) {
  const canvas = Object.assign(document.createElement('canvas'), {
    width: 256,
    height: 256,
  });
  const g = canvas.getContext('2d');
  const gradient = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, `${colour}5c`);
  gradient.addColorStop(0.45, `${colour}22`);
  gradient.addColorStop(1, `${colour}00`);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 256, 256);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const glow = new T.Mesh(
    new T.PlaneGeometry(270, 210),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  );
  glow.position.set(12, 26, -90);
  return glow;
}

function direct({ scene, cam, weak }) {
  scene.background = new T.Color('#0d1022');
  scene.fog = new T.Fog('#0d1022', 210, 460);

  const model = MODELS[id]();
  const me = createRishav();
  const butterfly = createButterfly();
  const stand = createStand(light);
  const turntable = new T.Group();
  model.group.position.y = 1;
  turntable.add(stand, model.group);
  scene.add(turntable, me.root, butterfly.group, createGlow(light));

  const floor = new T.Mesh(
    new T.PlaneGeometry(900, 700),
    new T.MeshStandardMaterial({ color: '#171b38', roughness: 0.85 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3;
  floor.receiveShadow = true;

  const front = new T.DirectionalLight('#ffe3c9', 2.5);
  front.castShadow = true;
  front.shadow.mapSize.set(weak ? 512 : 1536, weak ? 512 : 1536);
  Object.assign(front.shadow.camera, {
    left: -62,
    right: 62,
    top: 62,
    bottom: -30,
    near: 10,
    far: 260,
  });
  front.shadow.bias = -0.0008;
  front.shadow.normalBias = 0.6;
  front.position.set(44, 92, 74);
  const back = new T.PointLight(light, 9000, 240, 1.7);
  back.position.set(-34, 52, -46);
  scene.add(floor, front, new T.HemisphereLight('#9aa6ea', '#33234a', 1.05), back);
  stage.ready([me.root]);

  const shade = $('#shade');
  const hero = $('.hero');
  const title = $('h1', hero);
  const phone = { key: '', far: 236, lift: 0.26 };
  /** On a phone the model stands between the bar and its name, whatever the screen's height. */
  function fitPhone() {
    const { W, H } = stage;
    const key = `${W} ${H} ${hero.offsetHeight} ${title.offsetTop}`;
    if (key === phone.key) return;
    phone.key = key;
    const fit = fitBetween({ from: [12, 58, 236], at: [0, 17, 0], fov: 30 }, stage, {
      high: [0, 44, 0],
      low: [0, -4, 30],
      top: 114,
      bottom: restingTop(title) - 56,
    });
    const pull = Math.max(fit.pull * 1.06, (H / W) * 0.73);
    phone.far = 236 * pull;
    const view = { from: [12, 17 + 41 * pull, phone.far], at: [0, 17, 0], fov: 30 };
    const middle = (restingTop(title) + 58) / 2;
    phone.lift = liftTo(view, stage, [0, 18, 0], middle);
    scene.fog.near = 210 + phone.far - 236;
    scene.fog.far = 460 + phone.far - 236;
  }
  let boot = still ? 9 : 0;
  // Angle, arc, eye height. Keep labels facing the reader on the board and storefront.
  const [start, sweep, height] = {
    abondhu: [-0.6, 1.25, 60], arcaven: [0.38, -1.15, 49], sj24: [-0.32, 0.75, 57],
    tea: [-0.65, 1.55, 76], iq: [0.32, -0.98, 45], jobs: [-0.28, 0.5, 51],
    pheonix: [-0.36, 0.64, 43], rkpm: [-0.57, 1.1, 67],
  }[id];
  const position = [0,0], velocity = [0,0], target = [0,0];
  const turn = spring(position,velocity,'turntable');
  const rotate = document.querySelector('#rotate');
  rotate.addEventListener('input', () => { target[0] = rotate.valueAsNumber * Math.PI / 180; });
  let progress = 0;
  let cheer = -9;
  addEventListener('desk:demo', () => (cheer = performance.now() / 1000));

  loop(function draw(now, dt, seconds) {
    const t = still ? 3 : now / 1000;
    tickPage(now);
    easePointer(dt);
    boot += Math.min(0.5, seconds);
    if (boot > 0.25) document.documentElement.classList.add('lit');
    const { W, H, tall } = stage;
    const length = document.documentElement.scrollHeight - H;
    const gone = clamp(-hero.getBoundingClientRect().top / H); // how far the first view has scrolled off
    progress = mix(progress, clamp(scrollY / Math.max(1, length)), still ? 1 : follow(6, dt));

    target[1] = t - cheer < 0.26 ? 1 : 0;
    if (!still) turn(target, Math.min(0.05, dt * 2.2));
    turntable.rotation.y = start + progress * sweep + (still ? target[0] : position[0] + pointer.lx * 0.12);
    back.intensity = 9000 + position[1] * 5400;
    model.update(t, progress);

    // he stands at the edge of the stand, waves you in, then studies the thing with you
    // Greet once on arrival, then turn towards the exhibit as the story starts.
    const present = still ? 0 : ease(span(boot, 2.3, 3.5)) * (1 - ease(span(boot, 5.5, 6.8)));
    const attention = Math.max(ease(gone), present);
    const { x: placeX, z: placeZ, acts } = STAGING[id];
    const side = tall ? 1 : Math.sign(placeX);
    // He acts for a while and then just stands and looks, so the words keep the attention.
    const act = t % 9 < 5.5 ? acts[Math.min(2, Math.floor(progress * 3))] : 'stand';
    me.pose = t - cheer < 1.6 ? 'cheer' : gone < 0.3 && boot < 2.4 ? 'wave' : attention > 0.5 ? act : 'stand';
    const lift = me.hop(t - cheer, 9);
    me.root.scale.setScalar(tall ? 0.5 : 0.62);
    me.root.position.set(tall ? 21 : placeX, -1 + lift, tall ? 34 : placeZ);
    me.root.rotation.y = mix(-0.15 * side, -0.78 * side, attention);
    me.look(mix(touch ? 0 : pointer.lx * 0.6, -0.45 * side, attention), (tall ? 0.7 : 0.1) + attention * 0.28);
    me.update(t, still ? 1 : dt);

    const rise = ease(span(boot, 0.1, 1.3));
    if (tall) fitPhone();
    else if (phone.key) {
      scene.fog.near = 210;
      scene.fog.far = 460;
      phone.key = '';
    }
    const far = (tall ? phone.far : Math.max(196, 296 / cam.aspect)) + gone * 10;
    const arc = still ? 0 : (1 - rise) * (tall ? 13 : 29) + Math.sin(Math.PI * ease(gone)) * 9;
    cam.position.set(
      (touch ? 0 : pointer.lx * 7) + 12 + arc,
      (tall ? 17 + (41 * phone.far) / 236 : height) - (touch ? 0 : pointer.ly * 4) + (1 - rise) * 26,
      far,
    );
    cam.lookAt(0, tall ? 17 : 19, 0);
    cam.setViewOffset(W, H, tall ? 0 : -W * mix(0.225, 0.26, gone), tall ? H * phone.lift : 0, W, H);
    cam.updateProjectionMatrix();

    butterfly.update(t, dt, cam, {
      x: (tall ? 0.89 : 0.92) + Math.sin(t * 0.7) * 0.02,
      y: (tall ? Math.max(0.2, 144 / H) : Math.max(0.22, 95 / H)) + Math.sin(t * 1.3) * 0.02,
      far: 118,
      size: tall ? 0.62 : 0.85,
    });
    // on a phone the text goes over the model, so the model steps back
    shade.style.opacity = (ease(span(gone, 0.05, tall ? 0.34 : 0.8)) * (tall ? 0.93 : 0)).toFixed(3);
    stage.render(seconds);
  });
  window.__desk = { me, model, cam };
  fontsReady('Moonscape');
}
