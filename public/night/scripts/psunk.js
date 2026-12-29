/* Psunk, his AI, as a chat. The button and the panel wear the same head as the robot on the desk,
   and tell it how to feel through "psunk:mood" events. Answers come from /api/chat. */
import { $ } from './util.js';
import { createHead } from './psunk-head.js';

const SITE = new URL('../', import.meta.url);
const MOST = 600; // characters the server accepts
const KEPT = 22; // messages it accepts in one conversation
const STUDIO = document.body.classList.contains('atelier');
const COPY = STUDIO
  ? {
      hello: 'Hi, I’m Psunk, the studio’s AI. Ask me what we build, how a project runs, or about any site on the wall.',
      asks: ['What do you build?', 'How does a project work?', 'Show me something with AI'],
    }
  : {
      hello: 'Hi, I’m Psunk. Rishav built me, so I know his work better than he does. What do you want to know?',
      asks: ['What has he built?', 'Is he free to hire?', 'Tell me about Abondhu'],
    };
/** Names Psunk may mention, and the page to open for each. */
const DOORS = [
  ['Abondhu', 'case-abondhu.html', '#ffdf9e'],
  ['Arcaven', 'case-arcaven.html', '#86c5ff'],
  ['LIOS', 'work/lios-lab.html', '#e4e6ee', 'LIOS Lab'],
  ['Satyamev Jayate|SJ24', 'case-sj24.html', '#ff5a48', 'SJ24'],
  ['SPECTS', 'work/spects.html', '#5c86ff', 'SPECTS'],
  ['Radha Krishna|RKPM', 'work/radha-krishna-prem-mandir.html', '#ffc06a', 'Radha Krishna temple'],
  ['Iskul', 'work/iskul-india.html', '#7fa6ff', 'Iskul India'],
  ['Vamshaa', 'work/vamshaa.html', '#6fdc7c'],
  ['Gramya', 'work/gramya-sarvodaya.html', '#7bd48e', 'Gramya Sarvodaya'],
  ['GGF', 'work/ggf-studios.html', '#ffb052', 'GGF Studios'],
  ['Tea Country', 'case-tea.html', '#35c9cf', 'Tea Country Holidays'],
  ['IQ Iron|gym', 'case-iq.html', '#c9a45c', 'IQ Iron Fitness'],
  ['Pheonix', 'work/pheonix.html', '#ff8a5c'],
  ['Job Tracker', 'case-jobs.html', '#4fe0a8'],
  ['Clash Bazar', 'work/clash-bazar.html', '#ffc94a'],
  ['Infinity Greens', 'work/infinity-greens.html', '#5fd46a'],
  ['TruWest', 'work/truwest-mortgage.html', '#ffe3b8', 'TruWest Mortgage'],
  ['invoice reader', 'work/invoice-reader.html', '#ffcf8f', 'Invoice reader'],
  ['Atelier Systems|studio', 'atelier.html', '#ff5a45', 'Atelier Systems'],
];

function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

/* ---------- his face, wherever it is drawn ---------- */
let mood = 'idle';
let settle = 0;
function feel(next, forMs = 0) {
  mood = next;
  dispatchEvent(new CustomEvent('psunk:mood', { detail: next }));
  clearTimeout(settle);
  if (forMs) settle = setTimeout(() => feel('idle'), forMs);
}
const gaze = { x: 0, y: 0 };
addEventListener(
  'pointermove',
  (e) => {
    gaze.x = Math.min(1, Math.max(-1, (e.clientX - innerWidth + 60) / 420));
    gaze.y = Math.min(1, Math.max(-1, -(e.clientY - innerHeight + 60) / 320));
  },
  { passive: true },
);
const face = () => createHead(() => ({ mood, gaze }));

/* ---------- words ---------- */
/** Turns web addresses and [names](links) into links, and nothing else: replies are never read as HTML. */
function fill(node, text) {
  node.textContent = '';
  const parts = text
    .replace(/\*\*/g, '')
    .replace(/\s?[—]\s?| – /g, ', ')
    .replace(/\u2011/g, '-')
    .split(/(\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s)]+[^\s).,;:!?])/g);
  for (const part of parts) {
    const named = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    const href = named ? named[2] : /^https?:/.test(part) ? part : null;
    if (href && /^(https?:|mailto:|tel:|\/)/.test(href)) {
      const link = el('a', { href }, named ? named[1] : part.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''));
      if (/^https?:/.test(href)) Object.assign(link, { target: '_blank', rel: 'noopener' });
      node.append(link);
    } else node.append(named ? named[1] : part);
  }
}

/** The reply arrives as a stream of small JSON events; hand each piece of text to `onText`. */
async function ask(messages, onText, signal) {
  const reply = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, site: STUDIO ? 'atelier' : 'portfolio' }),
    signal,
  });
  if (!reply.ok) {
    const { error } = await reply.json().catch(() => ({}));
    throw new Error(error || '');
  }
  const reader = reply.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = '';
  let got = false;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    const lines = (rest + value).split('\n');
    rest = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (!data || data === '[DONE]') continue;
      const event = JSON.parse(data);
      if (event.type === 'error') throw new Error('');
      if (event.type === 'text-delta') {
        got = true;
        onText(event.delta);
      }
    }
  }
  if (!got) throw new Error('');
}

export function setupPsunk() {
  if ($('#psunk')) return;
  const root = el('div', { id: 'psunk' });
  const label = el('span', { class: 'psunk-label' }, STUDIO ? 'Ask our AI' : 'Ask my AI');
  const button = el('button', { type: 'button', class: 'psunk-button', 'aria-expanded': 'false', 'aria-label': `${STUDIO ? 'Ask our AI' : 'Ask my AI'}, Psunk`, 'aria-controls': 'psunk-panel' }); // prettier-ignore
  button.append(label, face());

  const log = el('div', { class: 'psunk-log', role: 'log', 'aria-live': 'polite', tabindex: '0', 'aria-label': 'Conversation', 'data-lenis-prevent': '' }); // prettier-ignore
  const input = el('input', { type: 'text', 'aria-label': 'Your question', placeholder: 'Ask me anything about the work', maxlength: MOST, autocomplete: 'off', enterkeyhint: 'send' }); // prettier-ignore
  const send = el('button', {
    type: 'submit',
    class: 'psunk-send',
    'aria-label': 'Send',
  });
  send.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 15V3M4 8l5-5 5 5" /></svg>';
  const form = el('form', {}, input, send);
  const close = el('button', {
    type: 'button',
    class: 'psunk-close',
    'aria-label': 'Close the chat',
  });
  close.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="m4 4 10 10M14 4 4 14" /></svg>';
  const state = el('span', {}, 'Rishav’s AI');
  const panel = el('div', { id: 'psunk-panel', class: 'psunk-panel', role: 'dialog', 'aria-label': 'Chat with Psunk' }); // prettier-ignore
  panel.inert = true;
  panel.append(
    el('div', { class: 'psunk-top' }, face(), el('p', {}, el('b', {}, 'Psunk'), state), close), // prettier-ignore
    log,
    form,
  );
  root.append(panel, button);
  document.body.append(root);

  const messages = [];
  let busy = null;
  const atEnd = () => (log.scrollTop = log.scrollHeight);
  const bubble = (who, text = '') => {
    const p = el('p', { class: who });
    if (text) fill(p, text);
    log.append(p);
    atEnd();
    return p;
  };
  const choices = el('div', { class: 'psunk-asks' });
  COPY.asks.forEach((text) => {
    const chip = el('button', { type: 'button' }, text);
    chip.addEventListener('click', () => say(text));
    choices.append(chip);
  });
  bubble('psunk-says', COPY.hello);
  log.append(choices);

  function doorsFor(text) {
    const found = DOORS.filter(([name]) => new RegExp(`\\b(${name})\\b`, 'i').test(text))
      .filter(([, page]) => !location.pathname.endsWith(page.split('/').pop()))
      .slice(0, 3);
    if (!found.length) return;
    const row = el('div', { class: 'psunk-doors' });
    for (const [name, page, light, title] of found) {
      const words = title || name;
      const link = el('a', { href: new URL(page, SITE).href, 'data-light': light, 'data-name': words, style: `--light:${light}` }); // prettier-ignore
      link.append(`Open ${words}`);
      row.append(link);
    }
    log.append(row);
    atEnd();
  }

  async function say(text) {
    const words = text.trim();
    if (!words || busy) return;
    choices.remove();
    if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
    input.value = '';
    bubble('you-say', words);
    messages.push({ role: 'user', content: words });
    busy = new AbortController();
    send.disabled = true;
    state.textContent = 'Thinking…';
    feel('think');
    let answer = '';
    let said = null;
    try {
      await ask(
        messages.slice(-KEPT),
        (piece) => {
          answer += piece;
          if (!said) {
            said = bubble('psunk-says');
            state.textContent = 'Typing…';
            feel('talk');
          }
          const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
          fill(said, answer);
          if (near) atEnd();
        },
        busy.signal,
      );
      messages.push({ role: 'assistant', content: answer });
      doorsFor(answer);
      feel('happy', 1800);
    } catch (error) {
      if (!answer) messages.pop();
      const sorry = bubble('psunk-says', error.message && /[a-z] /.test(error.message) && !/fetch|network/i.test(error.message) ? error.message : 'I couldn’t reach my brain just then. Try once more, or write to Rishav below.'); // prettier-ignore
      sorry.setAttribute('role', 'alert');
      feel('sorry', 4000);
    }
    state.textContent = 'Rishav’s AI';
    busy = null;
    send.disabled = false;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    say(input.value);
  });

  let open = false;
  function toggle(on) {
    if (on === open) return;
    open = on;
    root.classList.toggle('open', on);
    panel.inert = !on;
    button.setAttribute('aria-expanded', String(on));
    if (on) {
      feel('happy', 1400);
      dispatchEvent(new Event('psunk:open'));
      // on a phone the keyboard would cover the suggestions, so it waits for a tap
      if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
      else close.focus({ preventScroll: true });
    } else button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => toggle(!open));
  panel.addEventListener('keydown', event => {
    if(event.key!=='Tab') return;
    const controls=[...panel.querySelectorAll('button:enabled, input, a[href], [tabindex="0"]')].filter(n=>n.getClientRects().length);
    const end=event.shiftKey?controls[0]:controls.at(-1);
    if (document.activeElement!==end) return;
    event.preventDefault();
    (event.shiftKey?controls.at(-1):controls[0]).focus();
  });
  close.addEventListener('click', () => toggle(false));
  addEventListener('psunk:toggle', () => toggle(!open)); // someone tapped the robot
  addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));
  // the words beside the button leave once you start reading
  let told = false;
  const quiet = () => root.classList.toggle('quiet', told || scrollY > innerHeight * 0.4);
  // the words say hello, then get out of the way
  setTimeout(() => {
    told = true;
    quiet();
  }, 5000);
  addEventListener('scroll', quiet, { passive: true });
  quiet();
}
