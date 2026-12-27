/* The city at night, shared by both pages. */
import { rnd, sculpt } from './voxel.js';

const T = window.THREE;

/** A soft vertical fade, used for the sky and for light on walls. */
export function fade(stops) {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const g = canvas.getContext('2d');
  const gradient = g.createLinearGradient(0, 0, 0, 256);
  stops.forEach(([at, colour]) => gradient.addColorStop(at, colour));
  g.fillStyle = gradient;
  g.fillRect(0, 0, 4, 256);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function createTown({ x = 20, width = 121 } = {}) {
  const town = new T.Group();

  const lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  const half = Math.floor(width / 2);
  const city = sculpt(
    (set) => {
      for (let i = -half; i <= half; i++) {
        const height = 6 + Math.floor(rnd(i >> 2, 4, 1) * 16 + rnd(i, 9, 1) * 2);
        for (let y = 0; y < height; y++) {
          const window = rnd(i, y, 7) > 0.925 && (rnd(y, i, 2) > 0.5 ? '#ffc982' : '#d9905c');
          set(i, y, 0, window || (y === height - 1 ? '#1d2553' : '#171d45'));
        }
      }
    },
    lit,
    3.2,
  );
  city.castShadow = city.receiveShadow = false;
  city.position.set(x, 14, -190);

  const points = [];
  for (let i = 0; i < 420; i++) {
    points.push(x + (rnd(i, 1, 0) - 0.5) * 900, 70 + rnd(i, 2, 0) * 300, -260 - rnd(i, 3, 0) * 60);
  }
  const sky = new T.BufferGeometry();
  sky.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  const stars = new T.Points(
    sky,
    new T.PointsMaterial({
      color: '#cfd8ff',
      size: 1.7,
      fog: false,
      transparent: true,
      opacity: 0.8,
    }),
  );

  const glow = fade([
    [0, 'rgba(58,44,120,0)'],
    [0.55, 'rgba(92,48,120,.55)'],
    [1, 'rgba(226,74,84,.95)'],
  ]);
  const dusk = new T.Mesh(
    new T.PlaneGeometry(1400, 260),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      fog: false,
      depthWrite: false,
    }),
  );
  dusk.position.set(x, 118, -230);

  town.add(city, stars, dusk);
  return town;
}
