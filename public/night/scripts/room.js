/* His room: desk, walls, window, props and every light.
   It has a front side (he faces us) and a back side (we look over his shoulder). */
import { touch } from './util.js';
import { box, flat, sculpt, slab } from './voxel.js';
import { createMonitor } from './monitor.js';
import { createPile } from './pile.js';
import { createBot } from './psunk-bot.js';
import { createTown } from './town.js';
import { createWall } from './wall.js';
import { createChair, createHelmet, createMug, createPlant, createShelf } from './props.js';
import {
  createDesk,
  createKeyboard,
  createMat,
  createMouse,
  createNotebook,
  createSteam,
  createTower,
  DESK_TOP,
} from './setup.js';

const T = window.THREE;
const blocks = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.75,
});

/* ---------- things around the desk ---------- */

function createRug() {
  const rug = sculpt(
    (set) =>
      box(set, -15, 15, 0, 0, -6, 6, (x, y, z) => {
        if (Math.abs(x) === 15 && z % 2) return null; // the fringe
        const band = Math.abs(z);
        return band === 5 ? '#c9473f' : band === 6 ? '#2c2552' : '#352b5c';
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
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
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
  Object.assign(front.shadow.camera, {
    left: -72,
    right: 72,
    top: 78,
    bottom: -52,
    near: 20,
    far: 280,
  });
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

export function createRoom(scene, gl, weak, full) {
  const front = new T.Group();
  const rear = new T.Group();
  const desk = createDesk();
  scene.add(front, rear, desk);

  const floor = new T.Mesh(new T.PlaneGeometry(1000, 1100), flat('#1a1e3d', { roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 300; // a phone's camera stands far back, and the floor has to reach past it
  floor.receiveShadow = true;
  scene.add(floor);

  const wall = createWall(flat('#30365f', { roughness: 0.95 }));
  const town = createTown();
  const hung = new T.Group(); // everything fixed to the wall leaves with it
  const shelf = createShelf();
  const shelfGlow = createShelfGlow();
  hung.add(createWindow(), shelf, shelfGlow);
  const plant = createPlant();
  const rug = createRug();
  front.add(wall.mesh, town, hung, plant, rug);

  const { wall: backWall, strip } = createBackWall();
  rear.add(backWall);

  const monitor = createMonitor(gl, weak ? 1 : touch && !full ? 1.25 : 1.875);
  const keyboard = createKeyboard();
  const mat = createMat();
  const mouse = createMouse();
  const notebook = createNotebook();
  const mug = createMug();
  const steam = createSteam();
  const helmet = createHelmet();
  const tower = createTower();
  const bot = createBot();
  const pile = createPile(weak);
  pile.root = new T.Group();
  pile.root.add(pile.mesh);
  mug.add(steam);
  keyboard.group.position.y = DESK_TOP + 0.62;
  tower.group.position.set(-21, 1.2, 29);
  desk.add(monitor.group, mat, keyboard.group, mouse, notebook, mug, helmet, tower.group, bot.root, pile.root);
  const onDesk = (thing, x, z, turn = 0, y = DESK_TOP) => {
    thing.position.set(x, y, z);
    thing.rotation.y = turn;
  };
  const lights = createLights(scene);

  /** Swap the furniture round while the screen fills the window. */
  function arrange(side) {
    const back = side === 'back';
    const { key } = lights;
    front.visible = !back;
    rear.visible = back;
    tower.group.visible = !back;
    pile.root.visible = back;
    // in the first view the shelf hangs over the desk, clear of his name; later the words need that side
    const over = side === 'intro';
    shelf.position.set(over ? -42 : -108, over ? 84 : 75, -55);
    shelfGlow.position.set(over ? -42 : -108, over ? 53 : 44, -60);
    // he works a little to one side when we look over his shoulder, so his things move with him
    const middle = back ? -15.5 : 0;
    keyboard.group.position.set(side === 'front' ? 0 : middle + 2, DESK_TOP + 0.62, 20);
    bot.root.scale.setScalar(side === 'front' ? 0.86 : 1);
    onDesk(mat, middle, 22.4, 0, DESK_TOP + 0.16);
    onDesk(mouse, middle - 16.5, 20, 0.1, DESK_TOP + 0.55);
    if (side === 'intro') {
      monitor.group.position.set(-9, DESK_TOP, 25);
      monitor.group.rotation.y = -2.9;
      key.position.set(-10, 50, 32);
      key.target.position.set(14, 22, 62);
      onDesk(helmet, 25.5, 25, 0.35, 27);
      onDesk(mug, 13.5, 33, 0.6, 27);
      onDesk(notebook, 1, 36, 0.12);
      onDesk(bot.root, -37, 33, 0.28);
    } else if (back) {
      monitor.group.position.set(0, DESK_TOP, 37);
      monitor.group.rotation.y = 0;
      key.position.set(0, 47, 33);
      key.target.position.set(0, 44, 0);
      onDesk(helmet, -36, 30, 2.6, 27);
      onDesk(mug, 15.5, 32.5, 2.4, 27);
      onDesk(notebook, 14.5, 23.5, 0.22);
      onDesk(bot.root, 25, 32, 2.75);
    } else {
      monitor.group.position.set(-29, DESK_TOP, 26);
      monitor.group.rotation.y = -0.92;
      key.position.set(-24, 50, 21);
      key.target.position.set(2, 42, 0);
      onDesk(helmet, 36, 26, 0.5, 27);
      onDesk(mug, -20, 32, 0.4, 27);
      onDesk(notebook, 28, 19, -0.1);
      onDesk(bot.root, 18, 22, 0.05);
    }
  }

  /** Set the desk for the project being shown (direction.js). */
  function dress({ screen, pile: [x, z, turn, size], bot: [bx, bz, facing] }, float = 0) {
    monitor.group.position.set(screen[0], DESK_TOP, screen[1]);
    monitor.group.rotation.y = screen[2];
    pile.root.position.set(x, DESK_TOP + 0.1 + float, z);
    pile.root.rotation.y = Math.PI + turn;
    pile.root.scale.setScalar(size);
    bot.root.position.set(bx, DESK_TOP, bz);
    bot.root.rotation.y = facing;
  }

  return {
    arrange,
    dress,
    pile,
    bot,
    chair: createChair(),
    hung,
    keyboard,
    lights,
    monitor,
    shelf,
    shelfGlow,
    steam,
    strip,
    tower,
    town,
    wall,
  };
}
