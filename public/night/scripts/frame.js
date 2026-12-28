/* Framing for phones. Screens differ in height and the browser's own bar comes and goes, so instead of
   fixed numbers this works out how far back the camera stands, and how far the picture slides up, to put
   two points of the scene at two heights on the screen. */
const T = window.THREE;
const cam = new T.PerspectiveCamera();
const at = new T.Vector3();
const spot = new T.Vector3();

/** How far down the screen a point shows, in pixels, with the camera `pull` times as far away. */
function heightOf(point, view, pull, { W, H }) {
  cam.fov = view.fov;
  cam.aspect = W / H;
  at.set(...view.at);
  cam.position
    .set(...view.from)
    .sub(at)
    .multiplyScalar(pull)
    .add(at);
  cam.lookAt(at);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return ((1 - spot.set(...point).project(cam).y) / 2) * H;
}

/** Fits the scene from `high` to `low` between `top` and `bottom` pixels: { pull, lift }, lift in screens. */
export function fitBetween(view, size, { high, low, top, bottom }) {
  let near = 0.7;
  let far = 3.4;
  for (let i = 0; i < 18; i++) {
    const pull = (near + far) / 2;
    if (heightOf(low, view, pull, size) - heightOf(high, view, pull, size) > bottom - top) near = pull;
    else far = pull;
  }
  return { pull: near, lift: (heightOf(low, view, near, size) - bottom) / size.H };
}

/** Where an element stands on the page, whatever it is animating through right now. */
export function restingTop(el) {
  let y = 0;
  for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
  return y;
}

/** Slides the picture so that `point` shows `top` pixels down. */
export const liftTo = (view, size, point, top) => (heightOf(point, view, 1, size) - top) / size.H;

/** Reads a screen's picture a little finer than the graphics card would, so small text stays crisp. */
export function crisp(material) {
  const chunk = T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, -0.75 )');
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', chunk);
  };
  return material;
}
