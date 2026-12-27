/* The renderer and camera, plus everything that keeps them quick on slow machines. */
import { $ } from './util.js';

const T = window.THREE;
const root = document.documentElement;
/** Add ?full to the address to lock the best quality (used for testing). */
const locked = /full/.test(location.search);

/** True when the browser is drawing 3D without a graphics chip. */
function drawsInSoftware() {
  if (locked) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /basic render|swiftshader|llvmpipe|software/i.test(name);
  } catch {
    return false;
  }
}

/** Swap every material for a cheaper one that looks close enough. */
function simplify(scene) {
  const cheap = new Map();
  scene.traverse((o) => {
    const m = o.material;
    if (!m?.isMeshStandardMaterial) return;
    if (!cheap.has(m)) {
      cheap.set(
        m,
        new T.MeshLambertMaterial({
          color: m.color.clone().multiplyScalar(1 - m.metalness * 0.7),
          map: m.map,
          vertexColors: m.vertexColors,
          transparent: m.transparent,
          opacity: m.opacity,
          depthWrite: m.depthWrite,
          side: m.side,
          emissive: m.emissive,
          emissiveIntensity: m.emissiveIntensity,
        }),
      );
    }
    o.material = cheap.get(m);
  });
}

/** Without WebGL the page falls back to plain pictures. */
export const goFlat = () => root.classList.add('flat3', 'lit');

export function createStage({ shadows = true, fov = 32 } = {}) {
  const canvas = $('#view');
  const weak = drawsInSoftware();
  let gl;
  try {
    gl = new T.WebGLRenderer({ canvas, antialias: !weak, powerPreference: 'high-performance' });
  } catch {
    goFlat();
    return null;
  }
  gl.shadowMap.enabled = shadows;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.toneMapping = T.NeutralToneMapping;
  gl.toneMappingExposure = 1.05;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    goFlat();
  });

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(fov, 1, 1, 900);
  const stage = { gl, scene, cam, weak, W: 1, H: 1, tall: false };

  let ratio = weak ? 0.75 : Math.min(devicePixelRatio || 1, 2);
  let slowFrames = 0;
  let frames = 0;
  let drawnAt = 0;

  stage.resize = () => {
    const w = root.clientWidth;
    const h = canvas.clientHeight;
    if (w === stage.W && h === stage.H && drawnAt === ratio) return;
    Object.assign(stage, { W: w, H: h, tall: w / h < 0.95 });
    drawnAt = ratio;
    gl.setPixelRatio(ratio);
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };

  /** Call once the scene is built. */
  stage.ready = (people = []) => {
    if (!weak) return;
    gl.shadowMap.type = T.BasicShadowMap;
    gl.shadowMap.autoUpdate = false;
    people.forEach((p) => p.traverse((o) => (o.receiveShadow = false)));
    simplify(scene);
  };

  stage.render = (seconds) => {
    if (weak && frames++ % 6 === 0) gl.shadowMap.needsUpdate = true;
    gl.render(scene, cam);
    if (seconds > 0.25) return; // the browser is idling a hidden window, not struggling
    // give up some sharpness before giving up smoothness
    slowFrames = seconds > 0.036 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 24 && ratio > 0.45 && !locked) {
      ratio = Math.max(0.45, ratio * 0.8);
      slowFrames = 0;
    }
  };

  stage.resize();
  addEventListener('resize', stage.resize);
  return stage;
}

/** Resolves when the display face is ready to paint on the screens, or after 1.5 seconds. */
export const fontsReady = (display) =>
  Promise.race([
    Promise.all([document.fonts.load(`700 100px '${display}'`), document.fonts.load("500 17px 'Supreme'")]),
    new Promise((done) => setTimeout(done, 1500)),
  ]);

/** Run `draw(t, dt, seconds)` every frame while the tab is visible. */
export function loop(draw) {
  let last = 0;
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    const seconds = (now - last) / 1000 || 0.016;
    last = now;
    if (!document.hidden) draw(now, Math.min(0.05, seconds), seconds);
  });
}
