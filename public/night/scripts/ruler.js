/* Where things are on the page, measured once and kept. Asking the browser every frame makes it lay the
   page out again each time, which is a common cause of stutter. */
export function createRuler(elements) {
  const spots = new Map();
  let revision = 0;
  function measure() {
    revision++;
    for (const el of elements) {
      const r = el.getBoundingClientRect();
      spots.set(el, {
        top: r.top + scrollY,
        height: r.height,
        right: r.right,
        left: r.left,
      });
    }
  }
  measure();
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  /** Where it is in the window right now. */
  const where = (el) => {
    const { top, height, left, right } = spots.get(el);
    const y = top - scrollY;
    return { top: y, bottom: y + height, height, left, right };
  };
  where.revision = () => revision;
  return where;
}
