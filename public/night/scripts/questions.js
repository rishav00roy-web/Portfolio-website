/* The contact questionnaire: one question at a time, then the finished message
   opens in WhatsApp for the visitor to send. */
import { $ } from './util.js';

const WHATSAPP = '916001914771';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPICS = {
  project: 'A project to build',
  role: 'A job opening',
  advice: 'Technical advice',
  question: 'Just a question',
};
const NEEDS = ['Website', 'Web app', 'AI or automation', 'Not sure yet'];
const ROLES = ['Full-time', 'Contract', 'Part-time', 'Not decided'];
const TIMING = ['As soon as possible', 'In a month or two', 'Just exploring'];
const MESSAGE = {
  project: ['Tell %me about the project.', 'What it is, who it’s for, and anything you already have in place…'],
  role: ['Tell %me about the role.', 'The company, the team and a link to the job description…'],
  advice: ['What do you need advice on?', 'The problem, your current setup, and what you’ve tried…'],
  question: ['What’s your question?', 'Ask away…'],
};
/** A plain question skips the planning steps. */
const STEPS = {
  question: ['topic', 'message', 'details'],
  advice: ['topic', 'timing', 'message', 'details'],
  full: ['topic', 'needs', 'timing', 'message', 'details'],
};

/** Build an element: el('p', { class: 'x' }, 'text', child). */
function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (value === true) node.setAttribute(name, '');
    else if (value !== false && value != null) node.setAttribute(name, value);
  }
  node.append(...children.filter((c) => c != null));
  return node;
}

export function setupQuestions() {
  const root = $('#ask');
  const us = root.dataset.voice === 'us';
  const say = (text) => text.replace('%me', us ? 'us' : 'me');
  const blank = () => ({
    topic: '',
    needs: [],
    timing: '',
    message: '',
    name: '',
    email: '',
  });

  let answers = blank();
  let at = 0;
  let moved = false; // focus follows the questions only once the visitor has started

  const steps = () => STEPS[answers.topic] || STEPS.full;

  function go(to) {
    at = to;
    moved = true;
    render();
  }

  /* ---------- pieces ---------- */
  const chip = (label, pressed, onclick) =>
    el(
      'button',
      {
        type: 'button',
        class: 'chip',
        'aria-pressed': String(pressed),
        onclick,
      },
      label,
    );
  const chips = (title, ...items) => el('div', { class: 'chips', role: 'group', 'aria-label': title }, ...items);

  function field(name, label, input) {
    const error = el('p', {
      class: 'error',
      id: `ask-${name}-error`,
      role: 'alert',
    });
    input.id = `ask-${name}`;
    input.name = name;
    input.value = answers[name];
    input.addEventListener('input', () => {
      answers[name] = input.value;
      input.removeAttribute('aria-invalid');
      error.textContent = '';
    });
    input.setAttribute('aria-describedby', error.id);
    return el('div', { class: 'field' }, label && el('label', { for: input.id }, label), input, error);
  }
  function complain(name, text) {
    $(`#ask-${name}-error`).textContent = text;
    $(`#ask-${name}`).setAttribute('aria-invalid', 'true');
  }

  /* ---------- the questions ---------- */
  const QUESTIONS = {
    topic: () => ({
      title: 'What brings you here?',
      body: Object.entries(TOPICS).map(([id, label]) =>
        chip(label, answers.topic === id, () => {
          if (answers.topic !== id) answers.needs = [];
          answers.topic = id;
          go(1);
        }),
      ),
    }),
    needs: () => {
      const role = answers.topic === 'role';
      return {
        title: role ? 'What kind of role is it?' : 'What do you need?',
        hint: 'Pick any that apply.',
        next: answers.needs.length ? 'Next' : 'Skip',
        body: (role ? ROLES : NEEDS).map((label) =>
          chip(label, answers.needs.includes(label), (e) => {
            const has = answers.needs.includes(label);
            answers.needs = has ? answers.needs.filter((n) => n !== label) : [...answers.needs, label];
            e.currentTarget.setAttribute('aria-pressed', String(!has));
            $('.next', root).firstChild.data = answers.needs.length ? 'Next' : 'Skip';
          }),
        ),
      };
    },
    timing: () => ({
      title: 'When would you like to start?',
      next: answers.timing ? 'Next' : 'Skip',
      body: TIMING.map((label) =>
        chip(label, answers.timing === label, () => {
          answers.timing = label;
          go(at + 1);
        }),
      ),
    }),
    message: () => {
      const [title, placeholder] = MESSAGE[answers.topic];
      return {
        title: say(title),
        next: 'Next',
        form: [
          field(
            'message',
            null,
            el('textarea', {
              rows: 4,
              maxlength: 1500,
              placeholder,
              'aria-label': say(title),
            }),
          ),
        ],
        check() {
          if (answers.message.trim()) return true;
          complain(
            'message',
            say('Write a line or two so I know where to start.').replace('I know', us ? 'we know' : 'I know'),
          );
          return false;
        },
      };
    },
    details: () => ({
      title: `Where should ${us ? 'we' : 'I'} reply?`,
      next: 'Open WhatsApp draft',
      form: [
        field('name', 'Name', el('input', { type: 'text', autocomplete: 'name' })),
        field(
          'email',
          'Email',
          el('input', {
            type: 'email',
            autocomplete: 'email',
            spellcheck: 'false',
          }),
        ),
      ],
      check() {
        const email = answers.email.trim();
        if (!answers.name.trim()) complain('name', 'Your name, please.');
        if (!email) complain('email', 'Your email, please.');
        else if (!EMAIL.test(email)) complain('email', 'That email doesn’t look right.');
        return !$('[aria-invalid]', root);
      },
    }),
  };

  function send() {
    const asked = steps();
    const lines = [
      `*New ${us ? 'Atelier' : 'portfolio'} enquiry*`,
      '',
      `*Name:* ${answers.name.trim()}`,
      `*Email:* ${answers.email.trim()}`,
      `*About:* ${TOPICS[answers.topic]}`,
      asked.includes('needs') && answers.needs.length
        ? `*${answers.topic === 'role' ? 'Role' : 'Needs'}:* ${answers.needs.join(', ')}`
        : null,
      asked.includes('timing') && answers.timing ? `*Timing:* ${answers.timing}` : null,
      '',
      answers.message.trim(),
    ].filter((line) => line !== null);
    open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    dispatchEvent(new CustomEvent('desk:cheer')); // he jumps for it
    renderSent();
  }

  /* ---------- drawing ---------- */
  function show(...children) {
    root.replaceChildren(el('div', { class: 'step' }, ...children));
    if (moved) {
      $('h3',root).focus({preventScroll:true});
      root.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }

  function renderSent() {
    show(
      el('h3', { tabindex: '-1' }, 'Draft ready'),
      el('p', { class: 'hint' }, 'Review your draft and tap Send in WhatsApp. If it didn’t open, go back and try again.'),
      el(
        'div',
        { class: 'sent' },
        el(
          'button',
          {
            type: 'button',
            class: 'chip',
            onclick() {
              answers = blank();
              go(0);
            },
          },
          'Start over',
        ),
        el('button', { type: 'button', class: 'back', onclick: () => go(at) }, 'Back'),
      ),
    );
  }

  function render() {
    const asked = steps();
    const question = QUESTIONS[asked[at]]();
    const last = at === asked.length - 1;
    const form = el(
      'form',
      {
        novalidate: true,
        onsubmit(e) {
          e.preventDefault();
          if (question.check && !question.check()) return $('[aria-invalid]', root)?.focus();
          if (last) send();
          else go(at + 1);
        },
      },
      question.hint ? el('p', { class: 'hint' }, question.hint) : null,
      question.body ? chips(question.title, ...question.body) : null,
      ...(question.form || []),
      question.next
        ? el(
            'div',
            { class: 'moves' },
            el('button', { type: 'button', class: 'back', onclick: () => go(at - 1) }, 'Back'),
            el('button', { type: 'submit', class: 'key next' }, question.next),
          )
        : null,
    );
    show(
      el('p', { class: 'count' }, `Question ${at + 1} of ${asked.length}`),
      el('progress', {
        max: asked.length,
        value: at + 1,
        'aria-hidden': 'true',
      }),
      el('h3', { tabindex: '-1' }, question.title),
      form,
    );
  }

  render();
}
