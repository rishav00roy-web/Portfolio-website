/* Page behaviour that needs no 3D: smooth scroll, links, the top bar, copying the address. */
import { $, still, touch } from './util.js';

const EMAIL = 'rishav2000roy@gmail.com';
const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

export function setupPage() {
  const smooth = !still && !touch && window.Lenis ? new Lenis({ lerp: 0.1 }) : null;

  function goTo(target) {
    const top = target.id === 'top' ? 0 : target.getBoundingClientRect().top + scrollY;
    if (smooth) {
      const screens = Math.abs(top - scrollY) / innerHeight;
      smooth.scrollTo(top, { duration: Math.min(3.4, 1.2 + screens * 0.28), easing: inOut });
    } else {
      scrollTo({ top, behavior: still ? 'instant' : 'smooth' });
    }
    const heading = $('h1, h2', target);
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    const target = link && $(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    goTo(target);
  });

  $('#copy')?.addEventListener('click', async (e) => {
    const button = e.currentTarget;
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(EMAIL);
      button.textContent = 'Address copied';
    } catch {
      button.textContent = 'Select it below';
    }
    $('#live').textContent = button.textContent;
    setTimeout(() => (button.textContent = label), 2200);
  });

  // the bar steps aside on the way down and comes back on the way up
  const bar = $('.bar');
  let lastY = 0;
  return function tick(now) {
    smooth?.raf(now);
    const y = scrollY;
    bar.classList.toggle('over', y > 40);
    if (Math.abs(y - lastY) < 8) return;
    bar.classList.toggle('away', y > lastY && y > innerHeight * 0.5);
    lastY = y;
  };
}
