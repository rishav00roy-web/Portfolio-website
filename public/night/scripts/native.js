// One instance per scene. The small, fixed buffers never grow.
let module;
export function blocks() {
  return module ??= (async () => {
    const file = await fetch(new URL('../wasm/blocks.wasm?v=3', import.meta.url));
    if (!file.ok) throw Error('Block module unavailable');
    const { instance } = await WebAssembly.instantiate(await file.arrayBuffer());
    return instance.exports;
  })();
}

export function flightPath() {
  const path = new Float32Array(3);
  let sample = (p) => {
    const t = Math.max(0, Math.min(1, (p - 0.09) / 0.82));
    const travel = t * t * (3 - 2 * t);
    const arc = 4 * p * (1 - p);
    path[0] = travel;
    path[1] = arc * 36 + travel * 0.5;
    path[2] = arc * (p - 0.5) * 0.56;
    return path;
  };
  blocks().then(rust => {
    const result = new Float32Array(rust.memory.buffer, rust.vault(0), 3);
    sample = p => { rust.vault(p); return result; };
    document.documentElement.dataset.vault = 'rust';
  }).catch(() => { document.documentElement.dataset.vault = 'js'; });
  return p => sample(p);
}
