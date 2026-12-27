/* His room: desk, walls, window, props and every light.
   It has a front side (he faces us) and a back side (we look over his shoulder). */
import { box, flat, rnd, sculpt, slab, softBox } from './voxel.js';
import { clamp } from './util.js';
import { createMonitor } from './monitor.js';
import { createTown } from './town.js';
import { createWall } from './wall.js';
import { createChair, createHelmet, createMug, createPlant, createShelf } from './props.js';

const T = window.THREE;
const blocks = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });

/* ---------- things on and around the desk ---------- */

function createDesk() {
  const desk = new T.Group();
  const top = sculpt(
    (set) => box(set, -21, 21, 0, 0, 0, 13, (x, y, z) => (rnd(x >> 2, 0, z) > 0.5 ? '#4a3140' : '#543847')),
    blocks,
    2,
  );
  top.position.set(0, 25.6, 13);
  const legs = [-39, 39].map((x) => slab(3, 25, 24, flat('#241b2c'), x, 12.4, 26));
  desk.add(top, ...legs, createMouse());
  return desk;
}

/** A mouse: a low dome with a split down the front and a lit wheel. */
function createMouse() {
  const mouse = new T.Group();
  const dome = new T.Mesh(
    new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    flat('#2a2d3f', { roughness: 0.35 }),
  );
  dome.scale.set(1.75, 1.7, 2.8);
  dome.castShadow = true;
  const wheel = new T.Mesh(
    new T.CylinderGeometry(0.42, 0.42, 0.34, 20),
    new T.MeshBasicMaterial({ color: '#ff5a45' }),
  );
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 1.42, -1.2);
  mouse.add(dome, wheel);
  mouse.position.set(18, 26.62, 18);
  return mouse;
}

const KEYS = { rows: 5, cols: 14 };

function createKeyboard() {
  const group = new T.Group();
  group.position.set(0, 27.1, 17.4);
  group.add(slab(25, 0.9, 9.4, flat('#14151d'), 0, 0, 0));
  const caps = new T.InstancedMesh(
    softBox(1.35, 0.8, 1.35, 0.24),
    new T.MeshBasicMaterial(),
    KEYS.rows * KEYS.cols,
  );
  const place = new T.Matrix4();
  const colour = new T.Color();
  const each = (draw) => {
    for (let i = 0; i < caps.count; i++) draw(i, i % KEYS.cols, Math.floor(i / KEYS.cols));
  };
  each((i, col, row) => caps.setMatrixAt(i, place.setPosition((col - 6.5) * 1.68, 0.75, (row - 2) * 1.72)));
  group.add(caps);

  return {
    group,
    /** A wave of colour over the keys. `on` (0 to 1) switches them on from left to right. */
    glow(t, on, hue, spread, saturation) {
      each((i, col, row) => {
        const wave = Math.sin(col * 0.5 + row * 0.35 - t * 2.4) * 0.5 + 0.5;
        const lit = clamp(on * 2.6 - (col / KEYS.cols) * 1.6);
        caps.setColorAt(i, colour.setHSL(hue + wave * spread, saturation, (0.42 + 0.2 * wave) * lit));
      });
      caps.instanceColor.needsUpdate = true;
    },
  };
}

function createRug() {
  const rug = sculpt(
    (set) =>
      box(set, -15, 15, 0, 0, -6, 6, (x, y, z) => {
        if (Math.abs(x) === 15 && z % 2) return null; // the fringe
        const band = Math.abs(z);
        return band === 4 ? '#ff5a45' : band === 2 ? '#8a3f7d' : '#3a2f63';
      }),
    blocks,
    2.4,
  );
  rug.scale.y = 0.2;
  rug.position.set(12, 0.3, 56);
  rug.castShadow = false;
  return rug;
}

/** Soft light on the wall under the shelf: a picture, not a real light, so it costs nothing. */
function createShelfGlow() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const g = canvas.getContext('2d');
  const gradient = g.createRadialGradient(64, 0, 0, 64, 0, 62);
  gradient.addColorStop(0, 'rgba(255,96,72,.62)');
  gradient.addColorStop(0.5, 'rgba(180,52,92,.2)');
  gradient.addColorStop(1, 'rgba(90,30,90,0)');
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 64);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const glow = new T.Mesh(
    new T.PlaneGeometry(120, 58),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
  );
  glow.position.set(-108, 44, -60);
  return glow;
}

function createWindow() {
  const frame = new T.Group();
  const paint = flat('#11152f');
  const bars = [
    [77, 3, 45, 35.5],
    [77, 3, 45, 84.5],
    [3, 52, 8, 60],
    [3, 52, 82, 60],
    [2, 50, 45, 60],
  ];
  bars.forEach(([w, h, x, y]) => frame.add(slab(w, h, 4, paint, x, y, -61)));
  return frame;
}

/** What he looks at, seen from behind him. */
function createBackWall() {
  const wall = new T.Group();
  const plaster = new T.Mesh(new T.PlaneGeometry(700, 260), flat('#262b52', { roughness: 0.95 }));
  plaster.rotation.y = Math.PI;
  plaster.position.set(0, 120, 74);
  const strip = new T.Mesh(new T.BoxGeometry(150, 1.1, 1.1), new T.MeshBasicMaterial({ color: '#ff4a3d' }));
  strip.position.set(0, 82, 72);
  wall.add(plaster, strip);
  const frames = [
    [-58, 58, 20, 15, '#39408a'],
    [58, 60, 15, 20, '#5d3a63'],
    [82, 52, 14, 14, '#8f2433'],
  ];
  frames.forEach(([x, y, w, h, colour]) =>
    wall.add(slab(w, h, 1.6, flat('#171b38'), x, y, 72.5), slab(w - 3, h - 3, 1.8, flat(colour), x, y, 72.2)),
  );
  return { wall, strip };
}

/* ---------- lights ---------- */

function createLights(scene) {
  const lights = {
    hemi: new T.HemisphereLight('#8f9be0', '#2a1c3c', 0.8),
    front: new T.DirectionalLight('#ffd9b8', 1.9), // casts the shadows and follows him
    key: new T.SpotLight('#a9d2ff', 1500, 130, 1.05, 0.9, 1.7), // the monitor's light
    rim: new T.SpotLight('#ff3b30', 15000, 240, 0.9, 0.9, 1.8),
    cool: new T.PointLight('#5f8cff', 1500, 130, 1.8), // the window
    glow: new T.PointLight('#ff4a6a', 200, 46, 1.6), // the keyboard
    wash: new T.PointLight('#ffffff', 0, 170, 1.5), // the wall behind the monitor
    blip: new T.PointLight('#ff8f6b', 0, 120, 1.5), // the butterfly, in the dark
  };
  const { front, key, rim, cool, glow, wash } = lights;
  front.castShadow = true;
  front.shadow.mapSize.set(1536, 1536);
  Object.assign(front.shadow.camera, { left: -72, right: 72, top: 78, bottom: -52, near: 20, far: 280 });
  front.shadow.bias = -0.0008;
  front.shadow.normalBias = 0.6;
  front.shadow.radius = 4;
  rim.position.set(-62, 74, -48);
  rim.target.position.set(0, 42, 0);
  cool.position.set(34, 66, -26);
  glow.position.set(0, 31, 19);
  wash.position.set(0, 56, 58);
  scene.add(...Object.values(lights), front.target, key.target, rim.target);
  return lights;
}

/* ---------- the whole room ---------- */

export function createRoom(scene, weak) {
  const front = new T.Group();
  const rear = new T.Group();
  const desk = createDesk();
  scene.add(front, rear, desk);

  const floor = new T.Mesh(new T.PlaneGeometry(700, 500), flat('#1a1e3d', { roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wall = createWall(flat('#30365f', { roughness: 0.95 }));
  const town = createTown({ width: 261 });
  const hung = new T.Group(); // everything fixed to the wall leaves with it
  const shelf = createShelf();
  const shelfGlow = createShelfGlow();
  hung.add(createWindow(), shelf, shelfGlow);
  const plant = createPlant();
  const rug = createRug();
  front.add(wall.mesh, town, hung, plant, rug);

  const { wall: backWall, strip } = createBackWall();
  rear.add(backWall);

  const monitor = createMonitor(weak ? 1 : 1.5);
  const keyboard = createKeyboard();
  const mug = createMug();
  const helmet = createHelmet();
  desk.add(monitor.group, keyboard.group, mug, helmet);
  const lights = createLights(scene);

  /** Swap the furniture round while the screen fills the window. */
  function arrange(side) {
    const back = side === 'back';
    const { key } = lights;
    front.visible = !back;
    rear.visible = back;
    keyboard.group.position.x = back ? -14 : 0;
    if (side === 'intro') {
      monitor.group.position.set(-16, 26.6, 24);
      monitor.group.rotation.y = -2.78;
      key.position.set(-10, 50, 32);
      key.target.position.set(14, 22, 62);
      helmet.position.x = 33;
      mug.position.x = 14;
    } else if (back) {
      monitor.group.position.set(0, 26.6, 37);
      monitor.group.rotation.y = 0;
      key.position.set(0, 47, 33);
      key.target.position.set(0, 44, 0);
      helmet.position.x = -31;
      mug.position.x = 21;
    } else {
      monitor.group.position.set(-29, 26.6, 26);
      monitor.group.rotation.y = -0.92;
      key.position.set(-24, 50, 21);
      key.target.position.set(2, 42, 0);
      helmet.position.x = 31;
      mug.position.x = -21;
    }
  }

  return { arrange, chair: createChair(), hung, keyboard, lights, monitor, shelf, shelfGlow, strip, town, wall };
}
