/* The renderer and camera, plus everything that keeps them quick on slow machines. */
import { $, still, touch } from './util.js';
import { rawTexture } from './glass.js';

const T = window.THREE;
const root = document.documentElement;
/** Add ?full to the address to lock the best quality (used for testing). */
const locked = /full/.test(location.search);

/** True on software WebGL, false on hardware, null without WebGL 2. */
function drawsInSoftware() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !locked && /basic render|swiftshader|llvmpipe|software/i.test(name);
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

/** Without WebGL the page falls back to plain pictures, and nothing should wait for the scene any longer. */
function goFlat() {
  root.classList.add('flat3', 'lit');
  dispatchEvent(new Event('desk:ready'));
}

export function createStage({ shadows = true, fov = 32 } = {}) {
  const canvas = $('#view');
  const weak = drawsInSoftware();
  if (weak === null) {
    goFlat();
    return null;
  }
  let gl;
  try {
    gl = new T.WebGLRenderer({
      canvas,
      antialias: !weak,
      powerPreference: 'high-performance',
    });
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
  const stage = { gl, scene, cam, weak, full: locked, W: 1, H: 1, V: 1, tall: false };

  // Keep native text and UI. Limit only the 3D backing buffer on touch devices.
  const mobile = touch && !locked && !weak;
  let ratio = weak ? 0.68 : Math.min(devicePixelRatio || 1, mobile ? 2 : touch ? 3 : 2);
  const sharpest = weak ? ratio : Math.min(devicePixelRatio || 1, mobile ? 2.5 : touch ? 3 : 2);
  // Shadows give way before sharpness. Large tablets also have a pixel budget below.
  const least = weak ? 0.55 : Math.min(sharpest, touch ? 1.5 : 1);
  let shadowEvery = 1; // redraw the shadows every so many frames
  let slow = 0; // frames that came late, out of the last hundred or so
  let settling = weak ? 10 : 42; // frames to wait before judging the speed
  let calm = 0; // seconds without a late frame
  let raised = 0; // times sharpness has been handed back
  const usual = weak ? 0.035 : 0.0195;
  let limit = usual; // a frame longer than this is late
  let beat = 0; // how long a frame takes on average
  let before = null; // how things stood before anything was given up
  let excused = 0; // times the screen, not the machine, turned out to set the pace
  let frames = 0;
  let drawnAt = 0;
  let resized = false;

  stage.resize = () => {
    const w = root.clientWidth;
    const h = canvas.clientHeight;
    if (w === stage.W && h === stage.H && drawnAt === ratio) return;
    Object.assign(stage, { W: w, H: h, tall: matchMedia('(max-aspect-ratio: 19/20)').matches });
    drawnAt = ratio;
    const scale = mobile ? Math.min(ratio, Math.sqrt(1800000 / (w * h))) : ratio;
    gl.setDrawingBufferSize(w, h, scale);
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
    // a new size wipes the canvas, so it is only ever set right before drawing: no blank frame
    if (resized || drawnAt !== ratio) stage.resize();
    resized = false;
    if (still) gl.shadowMap.needsUpdate = true;
    else if (weak) gl.shadowMap.needsUpdate = frames++ % 6 === 0;
    else if (shadowEvery > 1) gl.shadowMap.needsUpdate = frames++ % shadowEvery === 0;
    gl.render(scene, cam);
    // Sharpness goes before smoothness. A machine with a graphics chip is held to 55 frames a second or
    // better; one without is let off at 30.
    if (seconds > (weak ? 1 : 0.25) || locked || still) return; // Ignore long gaps when the tab was hidden.
    settling -= 1;
    beat = beat ? beat + (seconds - beat) * 0.15 : seconds;
    if (beat < usual * 0.9) limit = usual;
    const late = seconds > limit;
    slow += ((late ? 1 : 0) - slow) * 0.03;
    calm = slow > 0.08 ? 0 : calm + seconds;
    if (settling > 0) return;
    if (slow > 0.35 && !before) before = { beat, ratio };
    if (slow > 0.35 && !weak && shadowEvery === 1) {
      shadowEvery = 2;
      gl.shadowMap.autoUpdate = false;
      settling = 45;
      slow = 0;
    } else if (slow > 0.35 && ratio > least) {
      ratio = Math.max(least, ratio * 0.86);
      settling = 45;
      slow = 0;
    } else if (slow > 0.35 && shadowEvery === 2) {
      shadowEvery = 4;
      settling = 45;
      slow = 0;
    } else if (slow > 0.35 && !weak && excused < 2 && beat > before.beat * 0.9) {
      // Nothing given up made it any quicker, so the screen is holding the pace: a 50 Hz display, or a phone
      // saving its battery at 30. Hand everything back and count that pace as normal.
      excused += 1;
      limit = beat * 1.17;
      ratio = before.ratio;
      shadowEvery = 1;
      gl.shadowMap.autoUpdate = true;
      before = null;
      settling = 45;
      slow = 0;
    } else if (calm > 12 && ratio < sharpest && raised < 2 && !weak) {
      ratio = Math.min(sharpest, ratio * 1.12);
      raised += 1;
      calm = 0;
      settling = 45;
    }
  };

  /**
   * Draw everything once, out of sight, before anyone scrolls. Otherwise each thing costs a stumble the
   * first time it comes into view, while the graphics card gets ready for it.
   */
  stage.warm = async () => {
    /** Run something with nothing hidden and nothing left out for being off screen. */
    const withAll = (run) => {
      const hidden = [];
      const culled = [];
      scene.traverse((o) => {
        if (!o.visible) hidden.push(o);
        if (o.frustumCulled) culled.push(o);
        o.visible = true;
        o.frustumCulled = false;
      });
      try {
        return run();
      } finally {
        hidden.forEach((o) => (o.visible = false));
        culled.forEach((o) => (o.frustumCulled = true));
      }
    };
    try {
      await Promise.race([withAll(() => gl.compileAsync(scene, cam)), new Promise((done) => setTimeout(done, 1200))]);
      // Compiling leaves out the shadows, and some cards only finish the work when something is drawn.
      // One pixel in the corner is enough, and the next frame paints over it.
      const size = gl.getViewport(new T.Vector4());
      const ratio = gl.getPixelRatio();
      withAll(() => {
        gl.setViewport(0, 0, 1 / ratio, 1 / ratio);
        gl.shadowMap.needsUpdate = true;
        gl.render(scene, cam);
      });
      gl.setViewport(size);
      gl.shadowMap.needsUpdate = true;
    } catch (error) {
      console.warn('Could not prepare the scene ahead of time.', error);
    }
  };

  /** Load a picture without holding up a frame: it is unpacked off to the side and handed over whole. */
  stage.picture = async (url) => {
    const blob = await (await fetch(url)).blob();
    const image = await createImageBitmap(blob, {
      imageOrientation: 'flipY',
      premultiplyAlpha: 'none',
    });
    const map = rawTexture(image, { flipY: false });
    await new Promise((done) => (window.requestIdleCallback || setTimeout)(done, { timeout: 300 }));
    gl.initTexture(map);
    return map;
  };

  stage.resize();
  addEventListener('resize', () => (resized = true));
  return stage;
}

/** Resolves when the display face is ready to paint on the screens, or after 1.5 seconds. */
export const fontsReady = (display) =>
  Promise.race([
    Promise.all([document.fonts.load(`100px '${display}'`), document.fonts.load("500 17px 'Supreme'")]),
    new Promise((done) => setTimeout(done, 1500)),
  ]);

/**
 * Run `draw(t, dt, seconds)` every frame while the tab is visible. GSAP's ticker keeps the time, so the
 * scroll, the tweens and the room all move in the same frame. The third frame announces itself.
 */
export function loop(draw) {
  let dirty = true;
  let screening = false;
  addEventListener('desk:screening', () => { screening = true; });
  addEventListener('desk:resume', () => { screening = false; dirty = true; });
  if (still) {
    for (const event of ['resize','scroll','input','click','load','pageshow','visibilitychange','desk:paint'])
      addEventListener(event, () => { dirty=true; }, true);
    document.fonts.ready.then(()=>{dirty=true;});
  }
  let last = 0;
  let frames = 0;
  const frame = () => {
    const now = performance.now();
    const seconds = (now - last) / 1000 || 0.016;
    last = now;
    if (document.hidden || screening) return;
    if (still && frames > 5 && !dirty) return;
    dirty = false;
    draw(now, Math.min(0.05, seconds), seconds);
    if (++frames === 3) dispatchEvent(new Event('desk:ready'));
  };
  if (window.gsap) gsap.ticker.add(frame);
  else
    requestAnimationFrame(function again() {
      requestAnimationFrame(again);
      frame();
    });
}
