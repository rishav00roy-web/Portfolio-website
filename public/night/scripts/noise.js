/** The same "random" number every time for the same spot, from 0 to 1. */
export const rnd = (x, y, z) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
