/* The years beside each job. The blocks between them fill as you read, like the ones on the loading screen. */
import { $, $$, still } from './util.js';

const BLOCK = 16; // a block and its gap

/** On a phone each story folds away behind its own line. Turned sideways or widened, it opens out again. */
function setupFolds(rows) {
  const small = matchMedia('(max-width: 900px), (max-height: 500px)');
  const fold = () => {
    for (const row of rows) {
      const panel = $('details', row);
      if (!small.matches) {
        if (panel) panel.replaceWith(...$$('p', panel));
        continue;
      }
      const title = $('h4', row);
      const paragraphs = $$('div > p:not(.where)', row);
      if (panel || !paragraphs.length || !title) continue;
      const story = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = row.dataset.story || 'What I did';
      summary.setAttribute('aria-label', summary.textContent + ' · ' + title.textContent);
      paragraphs[0].before(story);
      story.append(summary, ...paragraphs);
    }
  };
  fold();
  small.addEventListener('change', fold);
}

export function setupCareer() {
  const list = $('.career');
  if (!list) return;
  const rows = $$('li', list);
  setupFolds(rows); // all roles stay visible, whatever the size
  // placed against the whole list, but kept inside a row: a list may only hold rows
  const line = document.createElement('i');
  line.className = 'line';
  rows[0].append(line);
  if (still || !window.gsap || !window.ScrollTrigger) {
    rows.forEach((row) => row.classList.add('read'));
    return;
  }
  let height = line.offsetHeight, painted = -1;
  const fill = ({ progress }) => {
    const blocks = Math.round((progress * height) / BLOCK);
    if (blocks === painted) return;
    painted = blocks;
    line.style.clipPath = `inset(0 0 calc(100% - ${blocks * BLOCK}px) 0)`;
  };
  ScrollTrigger.create({
    trigger: list,
    start: 'top 68%',
    end: 'bottom 68%',
    onUpdate: fill,
    onRefresh(self) {
      height = line.offsetHeight;
      fill(self);
    },
  });
  for (const row of rows) {
    ScrollTrigger.create({
      trigger: row,
      start: 'top 68%',
      end: 'max',
      toggleClass: { targets: row, className: 'read' },
    });
    gsap.from($$(':scope > :not(.line)', row), {
      y: 26,
      autoAlpha: 0,
      duration: 0.7,
      ease: 'expo.out',
      stagger: 0.06,
      scrollTrigger: { trigger: row, start: 'top 88%', once: true },
    });
  }
  // fonts and pictures change the page's height as they arrive: measure again each time it settles
  let settling;
  new ResizeObserver(() => {
    clearTimeout(settling);
    settling = setTimeout(() => ScrollTrigger.refresh(), 120);
  }).observe(document.body);
}
