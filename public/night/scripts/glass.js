/* What a screen is made of. The pictures and films go to the graphics card exactly as stored and come out
   untouched, so nothing is converted on the way and a film frame never has to pass through the processor.

   The monitor's change from one site to the next happens here too, in the shader. Each site has its own:
     tiles    the picture turns over in squares, from the top left
     daybreak dawn crosses the screen, and the new site is still dark behind it
     press    the page runs through a printing press: red plate, black plate, finished page
     embers   it burns away from the bottom, block by block
     lamp     light opens from the middle
     columns  four columns drop into place, one after another
     read     blocks arrive in no order, like files off a disk */
const T = window.THREE;

export const CHANGES = ['tiles', 'daybreak', 'press', 'embers', 'lamp', 'columns', 'read'];
const SECONDS = [0.6, 0.95, 0.95, 0.95, 0.9, 0.8, 0.4];
export const secondsOf = (change) => SECONDS[CHANGES.indexOf(change)] ?? SECONDS[0];

const vertex = /* glsl */ `
varying vec2 at;
void main() {
  at = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/** Read a little finer than the graphics card would, so small text stays crisp. */
const plain = /* glsl */ `
uniform sampler2D map;
uniform float level;
varying vec2 at;
void main() {
  gl_FragColor = vec4(texture2D(map, at, -0.75).rgb * level, 1.0);
}`;

const changing = /* glsl */ `
uniform sampler2D map;
uniform sampler2D was;
uniform float level;
uniform float k;
uniform float way;
uniform int change;
varying vec2 at;

float soft(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 fresh(vec2 p) { return texture2D(map, p, -0.75).rgb; }
vec3 old(vec2 p) { return texture2D(was, p, -0.75).rgb; }
float ink(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }

vec3 tiles() {
  vec2 grid = vec2(8.0, 5.0);
  vec2 p = way > 0.0 ? vec2(at.x, 1.0 - at.y) : vec2(1.0 - at.x, at.y);
  vec2 cell = floor(p * grid);
  float phase = soft(k * 2.0 - (cell.x + cell.y) / 11.0);
  if (phase >= 1.0) return fresh(at);
  vec2 mid = (floor(at * grid) + 0.5) / grid;
  float x = (at.x - mid.x) / max(cos(phase * 1.5708), 0.001);
  if (abs(x) > 0.5 / grid.x) return fresh(at);
  return mix(fresh(at), old(vec2(mid.x + x, at.y)), 1.0 - phase);
}

vec3 daybreak() {
  float x = way > 0.0 ? at.x : 1.0 - at.x;
  float edge = mix(-0.3, 1.75, soft(k));
  float d = x + 0.13 * cos((at.y - 0.5) * 2.8) - edge;
  float glow = exp(-abs(d) * 22.0);
  vec3 night = vec3(0.10, 0.16, 0.42);
  vec3 day = fresh(at);
  vec3 c = d > 0.0 ? old(at) * mix(vec3(1.0), vec3(1.0, 0.72, 0.5), exp(-d * 7.0))
                   : mix(day, day * night, smoothstep(-0.62, -0.02, d));
  return c + vec3(1.0, 0.56, 0.22) * glow * 0.85;
}

vec3 plate(vec2 p, float page) {
  if (page < 0.5) return old(p);
  if (page > 2.5) return fresh(p);
  float dark = 1.0 - ink(fresh(p));
  vec2 q = mat2(0.8, -0.6, 0.6, 0.8) * p * vec2(160.0, 90.0);
  float dot_ = length(fract(q) - 0.5);
  float dab = smoothstep(0.08, -0.04, dot_ - sqrt(dark) * 0.62);
  vec3 paper = vec3(0.93, 0.90, 0.84);
  return mix(paper, page < 1.5 ? vec3(0.86, 0.13, 0.12) : vec3(0.09, 0.08, 0.10), dab);
}
vec3 press() {
  float run = soft(k) * 3.0;
  float speed = k * (1.0 - k) * 0.11;
  vec3 c = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float y = way * (at.y - 0.5) + 0.5 - run - speed * (float(i) - 2.0) * 0.5;
    float page = clamp(-floor(y), 0.0, 3.0);
    float inside = page == 3.0 ? min(y + 3.0, 1.0) : y + page;
    vec3 one = plate(vec2(at.x, way > 0.0 ? inside : 1.0 - inside), page);
    c += one * smoothstep(0.0, 0.012, inside) * smoothstep(0.0, 0.012, 1.0 - inside + step(k, 0.0) + step(1.0, k));
  }
  return mix(c * 0.2, fresh(at), smoothstep(0.97, 1.0, k));
}

vec3 embers() {
  vec2 cell = floor(at * vec2(64.0, 36.0));
  float rough = hash(cell) * 0.16 + hash(floor(cell / 5.0)) * 0.24;
  float y = way > 0.0 ? at.y : 1.0 - at.y;
  float d = y * 0.72 + rough - k * 1.22 + 0.04;
  if (d < -0.06) return fresh(at);
  if (d < 0.0) {
    float heat = 1.0 + d / 0.06;
    return mix(fresh(at) * 0.5, mix(vec3(0.75, 0.10, 0.04), vec3(1.0, 0.80, 0.36), heat), 0.35 + heat * 0.65);
  }
  float char_ = smoothstep(0.0, 0.17, d);
  return old(at) * mix(vec3(0.20, 0.05, 0.04), vec3(1.0), char_) + vec3(0.55, 0.14, 0.02) * (1.0 - char_) * hash(cell + 3.0);
}

vec3 lamp() {
  vec2 p = (at - vec2(0.5, 0.46)) * vec2(1.78, 1.0);
  float r = length(p);
  float turn = atan(p.y, p.x);
  float ray = 0.5 + 0.5 * sin(turn * 12.0 + k * 1.5);
  float open = way > 0.0 ? soft(k) * 1.42 - 0.12 : (1.0 - soft(k)) * 1.42 - 0.12;
  float d = (r - open) * way;
  float inside = smoothstep(0.03, -0.16, d);
  vec3 gold = vec3(1.0, 0.76, 0.36);
  vec3 c = mix(old(at) * (1.0 - 0.72 * soft(k * 2.2)), fresh(at), inside);
  return c + gold * exp(-abs(d) * 9.0) * (0.42 + 0.4 * ray) * sin(3.1416 * k);
}

vec3 columns() {
  float x = way > 0.0 ? at.x : 1.0 - at.x;
  float col = floor(x * 4.0);
  float t = clamp(k * 1.85 - col * 0.27, 0.0, 1.0);
  // drops, lands, gives a little
  float s = t < 0.72 ? pow(t / 0.72, 2.0) : 1.0 + 0.035 * sin((t - 0.72) / 0.28 * 3.1416);
  float y = at.y + s * way;
  float side = min(fract(x * 4.0), 1.0 - fract(x * 4.0));
  float moving = step(0.001, t) * step(t, 0.999);
  vec3 c = way > 0.0 ? (y < 1.0 ? old(vec2(at.x, y)) : fresh(vec2(at.x, clamp(y - 1.0, 0.0, 1.0))))
                     : (y > 0.0 ? old(vec2(at.x, y)) : fresh(vec2(at.x, clamp(y + 1.0, 0.0, 1.0))));
  return c * mix(1.0, smoothstep(0.0, 0.035, side) * 0.9 + 0.1, moving);
}

vec3 read_() {
  float turn = hash(floor(at * vec2(16.0, 9.0)));
  float t = k * 1.2 - turn;
  return t > 0.2 ? fresh(at) : t > 0.0 ? mix(old(at), vec3(0.55, 0.65, 1.0), 0.5) : old(at);
}

void main() {
  vec3 c;
  if (k >= 1.0) c = fresh(at);
  else if (change == 0) c = tiles();
  else if (change == 1) c = daybreak();
  else if (change == 2) c = press();
  else if (change == 3) c = embers();
  else if (change == 4) c = lamp();
  else if (change == 5) c = columns();
  else c = read_();
  gl_FragColor = vec4(c * level, 1.0);
}`;

/** Brightness is given in light; the picture is stored the way screens want it. */
const shown = (level) => Math.max(0, level) ** 0.4545;

/** A screen that shows one picture or film. */
export function createScreenMaterial(map) {
  const uniforms = { map: { value: map }, level: { value: 0 } };
  const material = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: plain });
  material.toneMapped = false;
  return {
    material,
    show: (next) => (uniforms.map.value = next),
    level: (amount) => (uniforms.level.value = shown(amount)),
  };
}

/** A screen that can turn one picture into another. */
export function createChangingMaterial(map) {
  const uniforms = {
    map: { value: map },
    was: { value: map },
    level: { value: 1 },
    k: { value: 1 },
    way: { value: 1 },
    change: { value: 0 },
  };
  const material = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: changing });
  material.toneMapped = false;
  let copy = null;
  return {
    material,
    uniforms,
    level: (amount) => (uniforms.level.value = shown(amount)),
    /** Keep whatever is on the glass this moment, half-changed or not, as a picture of its own. */
    capture(gl, width, height) {
      if (!copy) {
        const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
        quad.frustumCulled = false;
        const scene = new T.Scene().add(quad);
        const make = () => new T.WebGLRenderTarget(width, height, { depthBuffer: false });
        copy = { scene, cam: new T.OrthographicCamera(-1, 1, 1, -1, -1, 1), to: make(), spare: make() };
      }
      // Two in turn: the one being read can never be the one being written.
      [copy.to, copy.spare] = [copy.spare, copy.to];
      const { value } = uniforms.level;
      uniforms.level.value = 1;
      const before = gl.getRenderTarget();
      const { autoUpdate, needsUpdate } = gl.shadowMap;
      gl.shadowMap.autoUpdate = false;
      gl.shadowMap.needsUpdate = false;
      gl.setRenderTarget(copy.to);
      gl.render(copy.scene, copy.cam);
      gl.setRenderTarget(before);
      Object.assign(gl.shadowMap, { autoUpdate, needsUpdate });
      uniforms.level.value = value;
      return copy.to.texture;
    },
  };
}

/** A still picture or canvas for a screen, kept as stored. */
export function rawTexture(image, options = {}) {
  const map = new T.Texture(image);
  map.colorSpace = T.NoColorSpace;
  map.anisotropy = 16;
  Object.assign(map, options);
  if (!map.isVideoTexture) map.needsUpdate = true;
  return map;
}
