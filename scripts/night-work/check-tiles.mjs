// Compare the batched draws to the intended turn of every individual tile.
import assert from 'node:assert/strict';
globalThis.document = { documentElement: { classList: { contains: () => false } } };
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
const { drawTiles } = await import('../../public/night/scripts/tiles.js');
const image = { width: 1920, height: 1080 };
let draws = 0;
for (const reverse of [false, true]) for (let step = 0; step <= 100; step++) {
  const expected = new Map();
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
    const delay = (reverse ? 11-x-y : x+y) / 11;
    const t = Math.max(0, Math.min(1, step/50 - delay));
    const alpha = 1 - t*t*(3-2*t);
    if (alpha) expected.set(y*8+x, alpha);
  }
  let depth = 0;
  drawTiles({
    save() { depth++; }, restore() { depth--; },
    drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh) {
      draws++;
      assert.equal(source, image);
      assert.equal(dy, sy);
      assert.equal(dh, sh);
      const scale = Math.sin(this.globalAlpha * Math.PI/2);
      assert.ok(Math.abs(dw - sw*scale) < 1e-8);
      assert.ok(Math.abs(dx + dw/2 - sx - sw/2) < 1e-8);
      for (let y = sy; y < sy+sh; y += 216) for (let x = sx; x < sx+sw; x += 240) {
        const key = y/216*8 + x/240;
        assert.equal(expected.get(key), this.globalAlpha);
        expected.delete(key);
      }
    },
  }, image, 1920, 1080, step/100, reverse);
  assert.equal(expected.size, 0);
  assert.equal(depth, 0);
}
console.log('Verified both directions at 101 steps each, total draws', draws);
