import { ease, clamp } from './util.js';

const cols = 8, rows = 5, diagonals = cols + rows - 1;
const phase = new Float64Array(diagonals);
const width = new Float64Array(diagonals);

// Turn the outgoing picture over a complete new frame. Reverse the wave
// on the way back through the projects, keeping the pictures upright.
export function drawTiles(g, image, w, h, progress, reverse = false) {
  const sw = (image.naturalWidth || image.width) / cols;
  const sh = (image.naturalHeight || image.height) / rows;
  const dw = w / cols, dh = h / rows;
  for (let i = 0; i < diagonals; i++) {
    phase[i] = ease(clamp(progress * 2 - i / (diagonals - 1)));
    width[i] = Math.cos(phase[i] * Math.PI / 2);
  }
  g.save();
  for (let row = 0; row < rows; row++) {
    const y = reverse ? rows - 1 - row : row;
    for (let col = 0; col < cols; col++) {
      const i = col + row;
      if (phase[i] === 1) continue;
      if (phase[i] === 0) {
        // Copy untouched strips together, including all remaining flat rows.
        const x = reverse ? 0 : col;
        const count = col ? 1 : rows - row;
        const top = reverse && !col ? 0 : y;
        g.globalAlpha = 1;
        g.drawImage(image, x * sw, top * sh, (cols-col) * sw, count * sh,
          x * dw, top * dh, (cols-col) * dw, count * dh);
        if (!col) return g.restore();
        break;
      }
      const x = reverse ? cols - 1 - col : col;
      g.globalAlpha = 1 - phase[i];
      g.drawImage(image, x * sw, y * sh, sw, sh,
        (x + (1 - width[i]) / 2) * dw, y * dh, dw * width[i], dh);
    }
  }
  g.restore();
}
