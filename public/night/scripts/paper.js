/* The written case studies: no 3D, just the way in and out, the top bar and Psunk. */
import { setupBar } from './bar.js';
import { setupInlineFilms } from './inline-films.js';
import { setupPassage } from './passage.js';
import { setupPsunk } from './psunk.js';

setupPassage();
setupInlineFilms();
setupPsunk();
const tick = setupBar((stopped) => (document.documentElement.style.overflow = stopped ? 'hidden' : ''));
addEventListener('scroll', tick, { passive: true });
tick();

const lab = document.querySelector('#motion-lab');
if (lab) import('./lab.js').then(({start}) => start(lab));
const fees = document.querySelector('#fee-check');
if (fees) import('./fees.js').then(({ start }) => start(fees));
