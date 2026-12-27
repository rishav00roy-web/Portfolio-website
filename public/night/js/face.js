/* Psunk's face, drawn in pixels. Shared by the robot on the desk and the chat button. */
export const FACE = { w: 16, h: 10 };
const LIT = '#e4f45a';
const DIM = '#5d6a2a';
const BACK = '#10132a';

/** Paints the face if it changed since `last`, and returns what it now shows. */
export function paintFace(g, mood, t, gaze = { x: 0, y: 0 }, last = '') {
  const dx = Math.round(gaze.x * 1.4);
  const dy = Math.round(-gaze.y * 0.9);
  const beat = t % 4.3;
  const blink = mood !== 'think' && (beat < 0.13 || (beat > 0.26 && beat < 0.36));
  const step = mood === 'think' ? Math.floor(t * 5) % 4 : mood === 'talk' ? Math.floor(t * 10) % 3 : 0;
  const key = `${mood}|${dx}|${dy}|${blink}|${step}`;
  if (key === last) return last;
  const dot = (x, y, w = 1, h = 1, colour = LIT) => {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  };
  dot(0, 0, FACE.w, FACE.h, BACK);
  if (mood === 'think') {
    // three dots, one bright at a time
    for (let i = 0; i < 3; i++) dot(4 + i * 3, 4, 2, 2, i === step ? LIT : DIM);
    return key;
  }
  for (const x of [4, 10]) {
    if (mood === 'happy') {
      dot(x + dx, 2 + dy);
      dot(x - 1 + dx, 3 + dy);
      dot(x + 1 + dx, 3 + dy);
    } else if (blink) dot(x - 1 + dx, 4 + dy, 3, 1);
    else dot(x + dx, 2 + dy, 2, 3);
  }
  const m = 5 + dx;
  if (mood === 'sorry') {
    dot(m + 1, 7, 4, 1);
    dot(m, 8);
    dot(m + 5, 8);
  } else if (mood === 'talk' && step) dot(m + 1, 7, 4, step);
  else if (mood === 'happy') {
    dot(m, 6);
    dot(m + 5, 6);
    dot(m + 1, 7, 4, 2);
  } else {
    dot(m, 7);
    dot(m + 5, 7);
    dot(m + 1, 8, 4, 1);
  }
  return key;
}
