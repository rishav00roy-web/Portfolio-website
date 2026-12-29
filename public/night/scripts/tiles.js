import { ease, clamp } from './util.js';

// Turn the outgoing picture over a complete new frame. No empty backing
// shows through, even if the scroll reverses halfway through the turn.
export function drawTiles(g, image, w, h, progress) {
  const cols = 8, rows = 5;
  const sw = (image.naturalWidth || image.width) / cols;
  const sh = (image.naturalHeight || image.height) / rows;
  const dw = w / cols, dh = h / rows;
  g.save();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const phase = ease(clamp(progress * 2 - (x + y) / (cols + rows - 2)));
      if (phase === 1) continue;
      // Later tiles in this row are also flat. Copy the untouched strip once.
      if (phase === 0) {
        g.globalAlpha = 1;
        g.drawImage(image, x * sw, y * sh, (cols-x) * sw, sh,
          x * dw, y * dh, (cols-x) * dw, dh);
        break;
      }
      const remaining = Math.cos(phase * Math.PI / 2);
      g.globalAlpha = 1 - phase;
      g.drawImage(image, x * sw, y * sh, sw, sh,
        (x + (1 - remaining) / 2) * dw, y * dh, dw * remaining, dh);
    }
  }
  g.restore();
}
