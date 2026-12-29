/* Blood integrates a pair of spring axes. Share the module and its scratch
   buffer across the butterfly and the robot heads. Each keeps its own velocity. */
let loading;
async function loadStep() {
  const file = await fetch(new URL('../wasm/butterfly.wasm', import.meta.url));
  const { instance } = await WebAssembly.instantiate(await file.arrayBuffer(), {});
  const blood = instance.exports;
  blood.__wasm_call_ctors?.();
  const at = blood.blood_alloc(16, 16) >>> 0;
  if (!at) throw new Error('no memory');
  const state = new Float32Array(blood.memory.buffer, at, 4);
  return (pos, speed, target, dt, i, j) => {
    state[0] = pos[i];
    state[1] = pos[j];
    state[2] = speed[i];
    state[3] = speed[j];
    blood.butterfly_fly(at, 4, target[i], target[j], dt);
    pos[i] = state[0];
    pos[j] = state[1];
    speed[i] = state[2];
    speed[j] = state[3];
  };
}

export function spring(pos, speed, name) {
  let step;
  loading ??= loadStep().catch(() => null);
  loading.then((fn) => {
    step = fn;
    document.documentElement.dataset[name] = fn ? 'blood' : 'js';
    if (name === 'guide') dispatchEvent(new Event('desk:guide'));
  });
  return (target, dt) => {
    if (step) {
      step(pos, speed, target, dt, 0, 1);
      if (pos.length === 3) step(pos, speed, target, dt, 2, 2);
      return;
    }
    for (let i = 0; i < pos.length; i++) {
      speed[i] += ((target[i] - pos[i]) * 15 - speed[i] * 6.2) * dt;
      pos[i] += speed[i] * dt;
    }
  };
}
