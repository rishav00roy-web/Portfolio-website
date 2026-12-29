// The 3D gives up sharpness on a slow machine, but not because a screen or a battery saver holds the pace.
import assert from 'node:assert/strict';

let events, classes, sizes;
globalThis.location = { search: '' };
globalThis.devicePixelRatio = 2;
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.Event = class { constructor(type) { this.type = type; } };
globalThis.dispatchEvent = (event) => events.push(event.type);
globalThis.addEventListener = () => {};
const view = { clientHeight: 800, addEventListener() {} };
globalThis.document = {
  documentElement: { clientWidth: 1200, classList: { contains: () => false, add: (...names) => names.forEach((name) => classes.add(name)) } },
  querySelector: () => view,
  createElement: () => ({ getContext: () => ({ getExtension: () => null }) }),
};
let broken = false;
class Renderer {
  shadowMap = { autoUpdate: true };
  constructor() { if (broken) throw new Error('no graphics'); }
  setDrawingBufferSize(w, h, ratio) { sizes.push(ratio); }
  render() {}
}
class Plain { updateProjectionMatrix() {} }
globalThis.window = { THREE: { WebGLRenderer: Renderer, Scene: Plain, PerspectiveCamera: Plain, Color: Plain, Vector3: Plain, Matrix4: Plain } };
const { createStage } = await import('../../public/night/scripts/stage.js');

/** `pace` says how long a frame takes at a given sharpness. */
function watch(pace, seconds = 40) {
  events = []; classes = new Set(); sizes = [];
  const stage = createStage();
  if (!stage) return null;
  for (let t = 0; t < seconds; ) {
    const frame = pace(sizes.at(-1), t);
    stage.render(frame);
    t += frame;
  }
  return { sharp: sizes.at(-1), shadows: stage.gl.shadowMap.autoUpdate };
}
for (const hz of [120, 60, 50, 30]) assert.deepEqual(watch(() => 1 / hz), { sharp: 2, shadows: true }, `${hz} Hz keeps everything`);
assert.deepEqual(watch((ratio, t) => (t < 15 ? 1 / 60 : 1 / 30), 60), { sharp: 2, shadows: true }, 'battery saver switched on halfway');
// a graphics card with too many pixels to fill: 22 frames a second at full sharpness
const tired = watch((ratio) => 0.004 + 0.0105 * ratio * ratio);
assert.ok(tired.sharp < 1.5, 'a slow card still gives up sharpness: ' + tired.sharp);

broken = true;
assert.equal(watch(() => 0), null);
assert.ok(classes.has('flat3'));
assert.deepEqual(events, ['desk:ready'], 'a failed start must not leave the cover waiting');
console.log('Sharpness holds at 120, 60, 50 and 30 frames a second, drops on a slow card, and a failed start says so');
