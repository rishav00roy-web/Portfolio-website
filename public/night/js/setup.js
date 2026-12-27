/* What he works on, in fine blocks: the desk, the mat, the keyboard, the mouse and the PC underneath. */
import { box, flat, rnd, sculpt, slab } from './voxel.js';
import { clamp } from './util.js';

const T = window.THREE;
const wood = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.62,
});
const cloth = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.95,
});
const satin = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.42,
  metalness: 0.06,
});
const metal = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.36,
  metalness: 0.35,
});
const lamp = (color = '#ffffff', options = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...options });

export const DESK_TOP = 26.6;

/* ---------- desk ---------- */

const PLANKS = ['#6b4450', '#5f3b49', '#754c56', '#64404c'];

/** Four long planks with end grain, on a steel frame with a tray for the cables. */
export function createDesk() {
  const desk = new T.Group();
  const top = sculpt(
    (set) =>
      box(set, -43, 43, 0, 1, 0, 25, (x, y, z) => {
        const plank = Math.floor(z / 6.5);
        const seam = z % 6.5 < 1 && z > 0;
        if (y === 1 && seam) return null; // a groove between planks
        if (y === 1 && Math.abs(x) === 43 && (z === 0 || z === 25)) return null; // knocked-off corners
        const joint = (x + plank * 23 + 60) % 47 === 0;
        if (joint && y === 1) return '#4a2d3a';
        const grain = rnd((x + plank * 31) >> 3, plank, z) + rnd(x >> 1, z, plank) * 0.35;
        if (Math.abs(x) === 43) return z % 2 ? '#543341' : '#7c525b'; // end grain
        return grain > 1.05 ? '#824f5a' : PLANKS[Math.floor(grain * 3.2) % 4];
      }),
    wood,
  );
  top.position.set(0, DESK_TOP - 1.5, 13.5);
  const frame = sculpt((set) => {
    const steel = (x, y) => (y % 9 === 4 ? '#3d4262' : '#2b2f4a');
    for (const s of [-1, 1]) {
      // each side: two posts, a foot and a top rail
      for (const z of [2, 22]) box(set, s * 37 - 1, s * 37 + 1, 1, 23, z - 1, z + 1, steel);
      box(set, s * 37 - 1, s * 37 + 1, 0, 1, -1, 25, '#1f2239');
      box(set, s * 37 - 1, s * 37 + 1, 22, 23, 1, 23, '#2b2f4a');
      for (const z of [0, 24]) set(s * 37, 2, z, '#ff5a45'); // levelling caps
    }
    box(set, -36, 36, 20, 21, 1, 2, '#2b2f4a'); // the bar that keeps it square
    box(set, -20, 26, 17, 17, 2, 7, (x, y, z) => ((x + z) % 3 ? '#1b1e33' : null)); // cable tray
    for (const x of [-20, 26]) box(set, x, x, 17, 21, 2, 7, '#1b1e33');
  }, metal);
  frame.position.set(0, 0.6, 14);
  desk.add(top, frame);
  return desk;
}

/** The mat: dark cloth, a stitched coral edge and contour lines like a map. */
export function createMat() {
  const mat = sculpt(
    (set) =>
      box(set, -44, 44, 0, 0, -13, 13, (x, y, z) => {
        const edge = Math.max(Math.abs(x) - 44, Math.abs(z) - 13);
        if (Math.abs(x) === 44 && Math.abs(z) === 13) return null;
        if (edge === 0) return (x + z) % 2 ? '#ff5a45' : '#c33d38';
        const land = Math.sin(x * 0.11 + Math.sin(z * 0.21) * 1.4) + Math.cos(z * 0.24 - x * 0.05);
        const line = Math.abs(((land * 2.4) % 1) + (land < 0 ? 1 : 0) - 0.5) < 0.11;
        return line ? '#39417c' : '#1b2044';
      }),
    cloth,
    0.62,
  );
  mat.scale.y = 0.55;
  mat.castShadow = false;
  return mat;
}

/* ---------- keyboard ---------- */

/** Key widths, row by row, from his left and from the back. A number is a key that wide; negative is a gap. */
const LAYOUT = [
  [1, -0.5, 1, 1, 1, 1, -0.25, 1, 1, 1, 1, -0.25, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
];
const PITCH = 1.56;
const ACCENTS = new Set(['0:0', '2:13', '3:12', '4:12', '5:7', '5:8', '5:9']);

export function createKeyboard() {
  const group = new T.Group();
  const keys = [];
  LAYOUT.forEach((row, r) => {
    let x = 0;
    row.forEach((w, c) => {
      if (w < 0) return void (x -= w);
      keys.push({ x: (8 - x - w / 2) * PITCH, z: (2.5 - r) * PITCH - (r ? 0.3 : 0), w, r, accent: ACCENTS.has(`${r}:${c}`), down: 0 }); // prettier-ignore
      x += w;
    });
  });
  const wide = 16 * PITCH;
  const deep = 6 * PITCH + 0.5;
  // the case: a low tray, a lip round the edge, a badge, two feet that tip it towards him
  const tray = sculpt(
    (set) => {
      const X = 27;
      const Z = 11;
      box(set, -X, X, 0, 1, -Z, Z, (x, y, z) => {
        const corner = Math.abs(x) === X && Math.abs(z) === Z;
        if (corner) return null;
        const lip = Math.abs(x) === X || Math.abs(z) === Z;
        return lip ? '#d9d4ea' : '#0e1022';
      });
      box(set, -X + 1, X - 1, -1, -1, -Z + 1, Z - 1, '#a9a3c4');
      for (const x of [-24, -23, -22]) set(x, 1, -Z, '#ff5a45');
    },
    satin,
    0.48,
  );
  tray.position.y = 0.5;
  group.add(tray);

  const cube = new T.BoxGeometry(1, 1, 1);
  const glow = new T.InstancedMesh(cube, lamp(), keys.length); // light spilling out under each key
  const skirts = new T.InstancedMesh(cube, new T.MeshStandardMaterial({ roughness: 0.6 }), keys.length);
  const caps = new T.InstancedMesh(cube, new T.MeshStandardMaterial({ roughness: 0.5 }), keys.length);
  const matrix = new T.Matrix4();
  const colour = new T.Color();
  const lift = (r) => 1.25 + [0.34, 0.22, 0.08, 0, 0.04, 0.1][r]; // rows curve like real ones
  function place(key, i) {
    const y = lift(key.r) - key.down * 0.34;
    const w = key.w * PITCH;
    skirts.setMatrixAt(i, matrix.makeScale(w - 0.2, 0.5, PITCH - 0.2).setPosition(key.x, y, key.z));
    caps.setMatrixAt(i, matrix.makeScale(w - 0.46, 0.34, PITCH - 0.5).setPosition(key.x, y + 0.4, key.z + 0.04));
  }
  keys.forEach((key, i) => {
    place(key, i);
    glow.setMatrixAt(i, matrix.makeScale(key.w * PITCH, 0.12, PITCH).setPosition(key.x, 0.98, key.z));
    skirts.setColorAt(i, colour.set(key.accent ? '#c8382f' : '#2a2e52'));
    caps.setColorAt(i, colour.set(key.accent ? '#ff6a55' : key.w > 1 || !key.r ? '#434a80' : '#e9e4f5'));
  });
  for (const part of [glow, skirts, caps]) part.frustumCulled = false;
  caps.castShadow = true;
  group.add(glow, skirts, caps);

  // a coiled cable off the back
  const coil = new T.InstancedMesh(cube, flat('#ff5a45', { roughness: 0.6 }), 26);
  for (let i = 0; i < coil.count; i++) {
    const a = i * 1.1;
    const k = i / (coil.count - 1);
    matrix
      .makeScale(0.34, 0.34, 0.34)
      .setPosition(-6 - k * 7, 0.6 + Math.cos(a) * 0.4, deep / 2 + 0.7 + Math.sin(a) * 0.4 + k * 2);
    coil.setMatrixAt(i, matrix);
  }
  coil.frustumCulled = false;
  group.add(coil);
  group.rotation.x = -0.035;

  let moving = false;
  const press = () => {
    keys[Math.floor(Math.random() * keys.length)].down = 1.6;
    moving = true;
  };
  let nextTap = 0;
  // the keys on his desk move when you type, too
  addEventListener('keydown', press, { passive: true });

  return {
    group,
    wide,
    /** A wave of colour under the keys. `on` (0 to 1) switches them on from left to right. */
    glow(t, on, hue, spread, saturation) {
      keys.forEach((key, i) => {
        const wave = Math.sin(key.x * 0.32 + key.r * 0.45 - t * 2.4) * 0.5 + 0.5;
        const lit = clamp(on * 2.6 - (key.x / wide + 0.5) * 1.6);
        const bright = (0.4 + 0.24 * wave + Math.min(1, key.down) * 0.22) * lit;
        glow.setColorAt(i, colour.setHSL(hue + wave * spread, saturation, bright));
      });
      glow.instanceColor.needsUpdate = true;
    },
    /** `typing` presses keys at a person's pace. */
    update(t, dt, typing) {
      if (typing && t > nextTap) {
        press();
        nextTap = t + 0.05 + Math.random() * 0.13;
      }
      if (!moving) return;
      moving = false;
      keys.forEach((key, i) => {
        if (!key.down) return;
        key.down = Math.max(0, key.down - dt * 11);
        moving ||= key.down > 0;
        place(key, i);
      });
      caps.instanceMatrix.needsUpdate = skirts.instanceMatrix.needsUpdate = true;
    },
  };
}

/* ---------- mouse ---------- */

/** Heights across its back: a hump towards the palm, falling away to the buttons. */
export function createMouse() {
  const mouse = new T.Group();
  const shell = sculpt(
    (set) => {
      for (let z = -8; z <= 7; z++)
        for (let x = -4; x <= 4; x++) {
          const ax = Math.abs(x);
          const end = z < -6 ? z + 8 : z > 5 ? 8 - z : 9;
          if (ax > (end < 2 ? 2 : end < 3 ? 3 : 4)) continue; // rounded ends
          const waist = ax === 4 && z > 0 && z < 4;
          if (waist) continue;
          const back = 5.6 - ((z + 3) / 6.2) ** 2 * (z > -3 ? 1.1 : 2.4);
          const top = Math.max(1, Math.round(back - (ax / 4) ** 2 * 1.9));
          for (let y = 0; y <= top; y++) {
            const split = x === 0 && z > 0 && y >= top - 1; // between the buttons
            const seam = z === 0 && y === top;
            if (split && z > 1 && z < 6) continue; // the wheel sits in here
            const side = ax >= 3 && y > 1 && y < 4 && z > -4 && z < 2 && x < 0; // thumb buttons
            const colour = y === 0 ? '#ff5a45' : split || seam ? '#14162a' : side ? '#ff5a45' : '#e9e4f5';
            set(x, y, z, colour);
          }
        }
    },
    satin,
    0.42,
  );
  const wheel = slab(0.5, 1.1, 1.3, lamp('#ff5a45'), 0, 1.75, 1.55);
  wheel.castShadow = false;
  mouse.add(shell, wheel);
  return mouse;
}

/* ---------- the PC ---------- */

const CASE = { w: 23, h: 20.5, d: 10.5 };

/** Seven blades and a hub, in blocks. */
function createFan(radius, material) {
  const fan = new T.Group();
  const cube = new T.BoxGeometry(1, 1, 1);
  const count = 7;
  const blades = new T.InstancedMesh(cube, material, count * 4 + 1);
  const m = new T.Matrix4();
  const turn = new T.Matrix4();
  for (let b = 0; b < count; b++)
    for (let s = 0; s < 4; s++) {
      const r = radius * (0.32 + s * 0.2);
      m.makeScale(radius * 0.23, radius * (0.2 + s * 0.045), 0.28).setPosition(r, s * radius * 0.055, 0);
      blades.setMatrixAt(b * 4 + s, turn.makeRotationZ((b / count) * Math.PI * 2).multiply(m));
    }
  blades.setMatrixAt(count * 4, m.makeScale(radius * 0.46, radius * 0.46, 0.5).setPosition(0, 0, 0));
  fan.add(blades);
  return fan;
}

/** A square ring of light round a fan, cut from blocks. */
function createRing(radius, material) {
  const spots = [];
  const n = 28;
  const unit = (radius * 2) / 11;
  const seen = new Set();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const x = Math.round((Math.cos(a) * radius) / unit);
    const y = Math.round((Math.sin(a) * radius) / unit);
    if (seen.has(`${x},${y}`)) continue;
    seen.add(`${x},${y}`);
    spots.push([x * unit, y * unit]);
  }
  const ring = new T.InstancedMesh(new T.BoxGeometry(unit, unit, 0.4), material, spots.length);
  const m = new T.Matrix4();
  spots.forEach(([x, y], i) => ring.setMatrixAt(i, m.makeTranslation(x, y, 0)));
  ring.userData.angles = spots.map(([x, y]) => Math.atan2(y, x));
  return ring;
}

/** The tower, side on, so you look in through its glass: board, cooler, memory, graphics card, fans. */
export function createTower() {
  const tower = new T.Group();
  const { w, h, d } = CASE;
  const u = 0.5;
  const X = Math.round(w / 2 / u);
  const Y = Math.round(h / u);
  const Z = Math.round(d / 2 / u);
  const shell = sculpt(
    (set) => {
      box(set, -X, X, 0, Y, -Z, Z, (x, y, z) => {
        const ax = Math.abs(x);
        const wall = ax === X || y === 0 || y === Y || z === -Z;
        const rim = z === Z && (ax > X - 2 || y < 2 || y > Y - 2);
        const round = ax === X && (y === 0 || y === Y);
        if (round || !(wall || rim)) return null;
        if (y === Y && ax < X - 3 && Math.abs(z) < Z - 2 && (x + z) % 2) return '#0b0d1c'; // the grille on top
        if (rim) return '#e9e4f5';
        return z === -Z ? '#1a1e3a' : '#cfc9e2';
      });
      // power supply cover along the bottom
      box(set, -X + 1, X - 1, 1, 8, -Z + 1, Z - 2, (x, y) => (y === 8 ? '#2b3058' : '#20244a'));
      for (let i = 0; i < 4; i++) set(X - 5 - i * 2, 5, Z - 2, '#ff5a45');
      // motherboard and its bits
      box(set, -15, 9, 11, Y - 3, -Z + 1, -Z + 1, (x, y) => (rnd(x, y, 5) > 0.93 ? '#d9b45a' : '#152a3c'));
      box(set, -14, -10, 24, Y - 5, -Z + 2, -Z + 4, '#7d86b4'); // heatsinks
      box(set, -8, 2, Y - 6, Y - 4, -Z + 2, -Z + 4, '#7d86b4');
      // graphics card with a backplate
      box(set, -16, 8, 13, 17, -Z + 2, Z - 4, (x, y, z) => {
        if (y === 17) return x % 5 ? '#2a2e52' : '#3b4178';
        return z === Z - 4 ? '#e9e4f5' : '#14172e';
      });
      box(set, 8, 9, 14, 15, 0, 1, '#ff5a45'); // its power plug
      for (const s of [-1, 1]) box(set, s * (X - 5) - 2, s * (X - 5) + 2, -2, -1, -Z + 2, Z - 2, '#2a2c44'); // feet
    },
    satin,
    u,
  );
  tower.add(shell);

  const light = lamp('#ffffff');
  const dark = flat('#6870b0', { roughness: 0.5, emissive: '#3a2a6a' });
  const fans = [];
  const rings = [];
  const addFan = (x, y, z, r, side) => {
    const g = new T.Group();
    const fan = createFan(r * 0.92, dark);
    const ring = createRing(r, light);
    g.add(fan, ring);
    g.position.set(x, y, z);
    if (side) g.rotation.y = Math.PI / 2;
    tower.add(g);
    fans.push(fan);
    rings.push(ring);
  };
  addFan(-2.9, 14.2, 0.4, 2.5); // processor cooler, facing us
  addFan(8.9, 14.4, 0.2, 3.4, true); // two at the front
  addFan(8.9, 7.6, 0.2, 2.8, true);
  // memory sticks and a strip on the card
  const sticks = [0, 1, 2, 3].map((i) => slab(0.4, 4.6, 2, lamp(), 1.7 + i * 0.85, 14.4, -2.6));
  const strip = slab(9, 0.4, 0.3, lamp(), -2.4, 7.7, d / 2 - 1.7);
  for (const part of [...sticks, strip]) part.castShadow = false;
  tower.add(...sticks, strip);

  const glass = new T.Mesh(
    new T.PlaneGeometry(w - 1.6, h - 1.6),
    new T.MeshBasicMaterial({
      map: createSheen(),
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    }),
  );
  glass.position.set(0, h / 2, d / 2 + 0.05);
  const power = slab(0.9, 0.9, 0.3, lamp('#ffffff'), w / 2 + 0.2, h - 2.4, 2.4);
  power.castShadow = false;
  tower.add(glass, power);

  const colour = new T.Color();
  return {
    group: tower,
    /** `on` runs from 0 (off) to 1; the fans take a moment to get going. */
    update(t, dt, on, hue) {
      fans.forEach((fan, i) => (fan.rotation.z -= dt * on * (7 + i * 1.3)));
      rings.forEach((ring, f) => {
        ring.userData.angles.forEach((a, i) => {
          const wave = Math.sin(a - t * 2.2 + f) * 0.5 + 0.5;
          ring.setColorAt(i, colour.setHSL(hue + wave * 0.12, 0.95, (0.34 + wave * 0.32) * on));
        });
        ring.instanceColor.needsUpdate = true;
      });
      sticks.forEach((stick, i) => {
        const wave = Math.sin(t * 2.2 - i * 0.7) * 0.5 + 0.5;
        stick.material.color.setHSL(hue + wave * 0.12, 0.95, (0.38 + wave * 0.28) * on);
      });
      strip.material.color.setHSL(hue + 0.03, 0.95, 0.6 * on);
      power.material.color.setScalar(on);
    },
  };
}

/** Two long reflections across the glass. */
function createSheen() {
  const canvas = Object.assign(document.createElement('canvas'), {
    width: 128,
    height: 128,
  });
  const g = canvas.getContext('2d');
  g.fillStyle = 'rgba(120,140,255,.1)';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(220,226,255,.2)';
  for (const [x, w] of [
    [70, 22],
    [100, 7],
  ]) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + w, 0);
    g.lineTo(x + w - 62, 128);
    g.lineTo(x - 62, 128);
    g.fill();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

/* ---------- small things ---------- */

/** Steam off the coffee: a few small cubes that rise, sway and shrink. */
export function createSteam() {
  const steam = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshBasicMaterial({
      color: '#d8d4f0',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
    7,
  );
  const m = new T.Matrix4();
  steam.frustumCulled = false;
  steam.userData.rise = (t) => {
    for (let i = 0; i < steam.count; i++) {
      const u = (t * 0.22 + i / steam.count) % 1;
      const size = Math.sin(u * Math.PI) * 0.95;
      m.makeScale(size, size, size).setPosition(Math.sin(u * 5 + i * 2) * 0.9, 5.6 + u * 9, Math.cos(u * 4 + i) * 0.6);
      steam.setMatrixAt(i, m);
    }
    steam.instanceMatrix.needsUpdate = true;
  };
  steam.userData.rise(0);
  return steam;
}

/** An open notebook with a to-do list, half of it ticked, and a pen. */
export function createNotebook() {
  const book = new T.Group();
  const pages = sculpt(
    (set) => {
      box(set, -11, 11, 0, 0, -8, 8, '#ff5a45');
      box(set, -10, 10, 1, 1, -7, 7, (x, y, z) => {
        if (!x) return '#cbbfa6';
        const line = z % 3 === 0 && Math.abs(z) < 7;
        if (line && (x === -9 || x === 2)) return z < 3 ? '#2f9c78' : '#d9483b';
        if (line && ((x > -8 && x < -2 - ((z + 9) % 4)) || (x > 3 && x < 9 - ((z + 7) % 3)))) return '#5b5f86';
        return '#fff3e2';
      });
    },
    cloth,
    0.45,
  );
  const pen = sculpt(
    (set) =>
      box(set, -8, 8, 0, 1, 0, 1, (x) => (x > 6 ? '#fff3e2' : x > 5 ? '#d9b45a' : x < -6 ? '#d9b45a' : '#1d2146')),
    satin,
    0.36,
  );
  pen.position.set(1.4, 1, 1.4);
  pen.rotation.y = 0.5;
  book.add(pages, pen);
  return book;
}
