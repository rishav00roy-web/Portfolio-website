/* A small working model of the hard part of each project. The rules are the real ones, copied from the
   project's code; the names and numbers in them are made up. */
import { clamp } from './util.js';

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const button = (text, onclick, className = 'chip') =>
  el('button', { type: 'button', textContent: text, onclick, className });
const cheer = () => dispatchEvent(new Event('desk:demo'));
const money = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/** Choose one of a few. Works with arrow keys, like any set of radio buttons. */
function choice(label, options, chosen, onpick) {
  const name = `c${Math.random().toString(36).slice(2)}`;
  const set = el('fieldset', { className: 'choice' }, el('legend', { textContent: label }));
  options.forEach(([value, text]) => {
    const input = el('input', {
      type: 'radio',
      name,
      value,
      checked: value === chosen,
      onchange: () => onpick(value),
    });
    set.append(el('label', {}, input, el('span', { textContent: text })));
  });
  return set;
}
function slider(label, { min, max, step, value, show }, oninput) {
  const out = el('output', { textContent: show(value) });
  const input = el('input', { type: 'range', min, max, step, value });
  input.setAttribute('aria-valuetext', show(value));
  input.oninput = () => {
    out.textContent = show(+input.value);
    input.setAttribute('aria-valuetext', show(+input.value));
    oninput(+input.value);
  };
  return el('label', { className: 'slide' }, el('span', { textContent: label }), out, input);
}

/** Abondhu: every dealer nearby is told, and the first to accept gets the pickup. */
function firstToAccept(root) {
  const dealers = ['Dealer A', 'Dealer B', 'Dealer C'];
  let again = false; // the customer asked for Dealer B, who came last time
  let minutes = 0;
  let taken = null;
  const said = {};
  const list = el('ul', { className: 'rows' });
  const news = el('p', { className: 'news' });
  news.setAttribute('role', 'status');

  // The three branches end at the same home. Highlight the accepted trip.
  const route = el('div', { className: 'pickup-route' });
  route.setAttribute('aria-hidden', 'true');
  route.innerHTML = `<svg viewBox="0 0 320 94" fill="none">
    <pattern id="street" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0h16v16" stroke="#fff" opacity=".12"/></pattern>
    <rect width="320" height="94" fill="url(#street)"/>
    <g stroke-width="3" stroke-linejoin="round">
      <path d="M42 74V40H160V24"/><path d="M160 74V24"/><path d="M278 74V40H160V24"/>
    </g>
    <path d="M145 15 160 3l15 12h-4v13h-8V17h-6v11h-8V15Z" fill="#ffdf9e"/>
    <g text-anchor="middle" font-size="16" font-weight="bold" fill="#151323">
      <g><circle cx="42" cy="74" r="15"/><text x="42" y="80">A</text></g>
      <g><circle cx="160" cy="74" r="15"/><text x="160" y="80">B</text></g>
      <g><circle cx="278" cy="74" r="15"/><text x="278" y="80">C</text></g>
    </g></svg>`;
  const paths = route.querySelectorAll('svg > g > path');
  const pins = route.querySelectorAll('circle');
  const sees = (i) => !again || i === 1 || minutes >= 30;
  function accept(i) {
    // the same question the database asks: is it still open, and may this dealer have it?
    if (taken !== null || !sees(i)) said[i] = 'Pickup is no longer available';
    else {
      taken = i;
      said[i] = 'Yours. Address unlocked';
      cheer();
    }
    draw();
  }
  function draw() {
    const focused = list.contains(document.activeElement);
    list.replaceChildren(
      ...dealers.map((name, i) => {
        const hidden = !sees(i) && taken === null;
        const state = taken === i ? 'chosen' : hidden || taken !== null ? 'closed' : 'open';
        paths[i].setAttribute('class', state);
        pins[i].setAttribute('class', state);
        const row = el('li', { className: taken === i ? 'won' : '' }, el('b', { textContent: name }));
        if (hidden) row.append(el('span', { textContent: 'Can’t see it yet' }));
        else if (said[i]) row.append(el('span', { textContent: said[i] }));
        else row.append(button('Accept', () => accept(i), 'key small'));
        return row;
      }),
    );
    news.textContent =
      taken !== null
        ? `${dealers[taken]} has it. Try accepting with someone else.`
        : again && minutes < 30
          ? 'Dealer B came last time, so for the first 30 minutes only Dealer B sees it.'
          : 'All three can see it. Whoever presses first gets it.';
    if (focused) {
      news.tabIndex = -1;
      news.focus({ preventScroll: true });
    }
    wait.hidden = !(again && minutes < 30 && taken === null);
  }
  function reset(value = again) {
    again = value;
    minutes = 0;
    taken = null;
    dealers.forEach((_, i) => delete said[i]);
    draw();
  }
  const wait = button('Skip 30 minutes', () => {
    minutes = 30;
    draw();
  });
  root.append(
    choice(
      'The customer wants',
      [
        ['any', 'Any dealer'],
        ['same', 'The same dealer as last time'],
      ],
      'any',
      (v) => reset(v === 'same'),
    ),
    route,
    list,
    news,
    el(
      'div',
      { className: 'chips' },
      wait,
      button('New booking', () => reset()),
    ),
  );
  reset(false);
}

/** SJ24: the moves a story may make, and who may make them. */
function storyDesk(root) {
  const STAGES = [
    ['draft', 'Draft'],
    ['review', 'In review'],
    ['published', 'Live'],
    ['archived', 'Archived'],
  ];
  const MOVES = {
    draft: ['review', 'published', 'archived'],
    review: ['draft', 'published', 'archived'],
    published: ['draft', 'archived'],
    archived: ['draft'],
  };
  const REPORTER = { draft: ['review'], review: ['draft'] };
  let who = 'reporter';
  let at = 'draft';
  const track = el('ol', { className: 'track' });
  const news = el('p', { className: 'news' });
  news.setAttribute('role', 'status');

  function move(to) {
    const name = Object.fromEntries(STAGES);
    if (to === at) return;
    if (!MOVES[at].includes(to))
      news.textContent = `Refused: a story can’t go from ${name[at].toLowerCase()} to ${name[to].toLowerCase()}.`;
    else if (who === 'reporter' && !REPORTER[at]?.includes(to)) {
      news.textContent =
        at === 'published' || at === 'archived'
          ? 'Refused: once it has been live, only an editor can change it.'
          : 'Refused: only an editor can do that.';
    } else {
      at = to;
      news.textContent = {
        draft: 'Back to draft. Its old publish time is forgotten.',
        review: 'Sent to the editors.',
        published: 'Live on the site, stamped with the time.',
        archived: 'Off the site, but kept.',
      }[to];
      if (to === 'published') cheer();
    }
    draw();
  }
  const proof = el('div', { className: 'proof' },
    el('b', { textContent: 'SJ24' }), el('span'), el('i'));
  proof.setAttribute('aria-hidden', 'true');
  const controls = STAGES.map(([id, text]) => {
    const control = button(text, () => move(id), 'stage');
    track.append(el('li', {}, control));
    return control;
  });
  function draw() {
    proof.dataset.state = at;
    proof.querySelector('span').textContent = Object.fromEntries(STAGES)[at];
    controls.forEach((control, i) => {
      if (STAGES[i][0] === at) control.setAttribute('aria-current', 'step');
      else control.removeAttribute('aria-current');
    });
  }
  news.textContent = 'Press any stage to try moving the story there. Try going live as a reporter.';
  root.append(
    choice(
      'You are',
      [
        ['reporter', 'A reporter'],
        ['editor', 'An editor'],
      ],
      who,
      (v) => {
        who = v;
        news.textContent =
          v === 'editor'
            ? 'Editors can publish. Even they can’t skip from archived to live.'
            : 'Reporters write drafts and send them for review.';
      },
    ),
    proof,
    track,
    news,
  );
  draw();
}

/** Arcaven: the price picker from the live site, with its real AI prices. */
function pricePicker(root) {
  const VOLUMES = ['300', '1k', '2.5k', '5k', '10k+'];
  const PLANS = {
    people: ['A dedicated team on every message.', [499, 899, 1499, 2499, 3999]],
    ai: ['An agent answering 24/7, set up and tuned by the team.', [249, 249, 449, 799, 1299]],
    both: ['The agent answers first, the team takes the rest.', [399, 699, 1099, 1799, 2799]],
  };
  let plan = 'both';
  let step = 2;
  let shown = 1099;
  let timer = 0;
  const amount = document.createTextNode('');
  const price = el('p', { className: 'big' }, amount, el('small', { textContent: ' a month' }));
  const chart = el('div', { className: 'rates' });
  const bars = VOLUMES.map(volume => {
    const bar = el('i');
    chart.append(el('div', {}, bar, el('span', { textContent: volume })));
    return bar;
  });
  const news = el('p', { className: 'news' });
  news.setAttribute('role', 'status');
  function draw() {
    const [line, prices] = PLANS[plan];
    news.textContent = (plan === 'ai' ? 'Listed price. ' : 'Example price. ') + line;
    chart.setAttribute('role', 'img');
    chart.setAttribute('aria-label', 'Monthly price by message volume. ' +
      prices.map((cost, i) => VOLUMES[i] + ' messages, $' + cost).join('. '));
    bars.forEach((bar, i) => {
      bar.style.transform = 'scaleY(' + prices[i] / prices.at(-1) + ')';
      bar.classList.toggle('selected', i === step);
    });
    cancelAnimationFrame(timer);
    const goal = prices[step];
    const from = shown;
    const start = performance.now();
    // the number rolls to its new value, as it does on the site
    (function roll(now) {
      const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : clamp((now - start) / 380);
      shown = Math.round(from + (goal - from) * (1 - (1 - k) ** 3));
      amount.data = '$' + shown.toLocaleString('en-US');
      if (k < 1) timer = requestAnimationFrame(roll);
    })(start);
  }
  root.append(
    choice(
      'Who answers',
      [
        ['people', 'People'],
        ['ai', 'AI agents'],
        ['both', 'Both'],
      ],
      plan,
      (v) => {
        plan = v;
        draw();
      },
    ),
    slider('Messages a month', { min: 0, max: 4, step: 1, value: step, show: (v) => VOLUMES[v] }, (v) => {
      step = v;
      draw();
    }),
    chart,
    price,
    news,
  );
  draw();
}

/** Tea Country: her admin on one side, the public site on the other. */
function ownersAdmin(root) {
  const title = el('input', {
    type: 'text',
    value: 'Kaziranga weekend',
    maxLength: 32,
  });
  const price = el('input', {
    type: 'text',
    inputMode: 'numeric',
    value: '14500',
    maxLength: 7,
  });
  const offer = el('input', { type: 'checkbox' });
  const card = el('div', { className: 'card-live' });
  const news = el('p', {
    className: 'news',
    textContent: 'Change something, then save.',
  });
  news.setAttribute('role', 'status');
  let published = { title: title.value, price: 14500, offer: false };
  function draw() {
    card.replaceChildren(
      el('span', {
        className: 'ribbon',
        textContent: 'Early bird offer',
        hidden: !published.offer,
      }),
      el('b', { textContent: published.title }),
      el('span', { textContent: `from ${money(published.price)}` }),
    );
  }
  const form = el(
    'form',
    { className: 'admin' },
    el('p', { className: 'side', textContent: 'What she sees' }),
    el('label', {}, el('span', { textContent: 'Package' }), title),
    el('label', {}, el('span', { textContent: 'Price in rupees' }), price),
    el('label', { className: 'tick' }, offer, el('span', { textContent: 'Show the early bird offer' })),
    el('button', { className: 'key small', textContent: 'Save' }),
  );
  form.noValidate = true;
  form.onsubmit = (e) => {
    e.preventDefault();
    const amount = Number(price.value.replace(/[^\d]/g, ''));
    if (!title.value.trim() || !amount) {
      news.textContent = 'It needs a name and a price above zero. Nothing was changed on the site.';
      (title.value.trim() ? price : title).focus();
      return;
    }
    published = {
      title: title.value.trim(),
      price: amount,
      offer: offer.checked,
    };
    draw();
    news.textContent = 'Saved. The site has already changed.';
    cheer();
  };
  root.append(
    el(
      'div',
      { className: 'pair' },
      form,
      el('div', { className: 'site' }, el('p', { className: 'side', textContent: 'What visitors see' }), card),
    ),
    news,
  );
  draw();
}

/** IQ Iron: who to call first, by the file's own rule. */
function morningList(root) {
  // days until the plan runs out, days until their birthday, money owed
  const people = [
    ['Member 1', 24, 90, 0],
    ['Member 2', 9, 200, 0],
    ['Member 3', 3, 140, 1500],
    ['Member 4', 40, 6, 0],
    ['Member 5', 31, 160, 800],
    ['Member 6', -2, 60, 0],
  ];
  let day = 0;
  const list = el('ol', { className: 'calls' });
  const note = el('p', { className: 'said' });
  const about = ([, plan, birthday, owes]) => {
    const left = plan - day;
    const party = birthday - day;
    const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;
    if (left >= 0 && left <= 7)
      return [
        0,
        left ? `Runs out in ${days(left)}` : 'Runs out today',
        `your membership ends ${left ? `in ${days(left)}` : 'today'}. Shall I renew it?`,
      ];
    if (left < 0) return [1, `Ran out ${days(-left)} ago`, 'your membership has ended. We’d love to have you back.'];
    if (party >= 0 && party <= 7)
      return [2, party ? `Birthday in ${days(party)}` : 'Birthday today', 'happy birthday from all of us at the gym!'];
    if (owes)
      return [3, `Owes ${money(owes)}`, `there’s ${money(owes)} left on your membership. Pay whenever suits you.`];
    return [4, 'All good', 'just checking in. How is the training going?'];
  };
  function draw() {
    const rows = people.map((p) => ({
      name: p[0],
      left: p[1] - day,
      what: about(p),
    }));
    rows.sort((a, b) => a.what[0] - b.what[0] || (a.what[0] < 2 ? a.left - b.left : 0));
    list.replaceChildren(
      ...rows.map(({ name, what }) => {
        const write = button('Write', () => {
          note.textContent = `“Hi ${name}, ${what[2]}”`;
          cheer();
        });
        write.setAttribute('aria-label', `Write to ${name}`);
        return el(
          'li',
          { className: what[0] === 4 ? 'quiet' : '' },
          el('b', { textContent: name }),
          el('span', { textContent: what[1] }),
          write,
        );
      }),
    );
  }
  note.setAttribute('role', 'status');
  note.textContent = 'Press Write to see the message it prepares for WhatsApp.';
  const show = (n) => (n ? `${n} ${n === 1 ? 'day' : 'days'} from now` : 'This morning');
  root.append(
    slider('The day', { min: 0, max: 30, step: 1, value: 0, show }, (v) => {
      day = v;
      draw();
    }),
    list,
    note,
  );
  draw();
}

/** Job Tracker: how an advert gets its score. The sums are the app's own; the adverts and skills are made up. */
function advertScore(root) {
  const SKILLS = {
    ai: { 'model evaluation': 3, 'prompt writing': 3, 'AI training': 3, Claude: 3, 'fact-checking': 2, annotation: 2, 'AI tools': 1, 'generative AI': 1 }, // prettier-ignore
    office: {
      'customer support': 3,
      documentation: 3,
      scheduling: 2,
      onboarding: 2,
      spreadsheets: 2,
      research: 2,
    },
  };
  const ENOUGH = 6; // matching the six heaviest skills in a group is full marks
  const ADS = {
    reviewer: ['AI content reviewer', 'Fact-checking and model evaluation for a chat assistant, with some prompt writing and annotation. It helps if you already use Claude.'], // prettier-ignore
    office: ['Operations assistant', 'Customer support, scheduling and onboarding for a small team. You will keep the documentation and spreadsheets in order.'], // prettier-ignore
    engineer: ['AI platform engineer', 'Build our generative AI platform in React and TypeScript. Everyone here uses AI tools, every day.'], // prettier-ignore
  };
  const CATCHES = [
    ['Needs a security clearance', ' Active clearance required.', false],
    ['“Remote”, but in the office', ' This is an office-based role.', false],
  ];
  const finder = (words) => new RegExp(`(?<![a-z0-9])(${words.join('|')})(?![a-z0-9])`, 'gi');
  const application = el('p',{className:'advert receipt'});
  application.setAttribute('role','status');
  const board = ['Saved','Shortlisted','Draft ready'];
  const stages = {};
  function refresh() {
    const stage = stages[ad] || 0;
    const skills = Object.values(SKILLS).flatMap(Object.keys).filter(skill => finder([skill]).test(ADS[ad][1]));
    const title = ADS[ad][0];
    application.textContent = board[stage] + ' · ' + title
      + (stage >= 1 ? '\nSample résumé focus · ' + skills.join(', ') : '')
      + (stage === 2 ? '\nDraft email · Hello, I’m interested in the ' + title + ' role. Could we discuss how the team uses ' + skills[0] + '?' : '');
    advance.textContent = ['Shortlist and tailor résumé','Preview email','Move back to saved'][stage];
  }
  const advance = button('',()=>{stages[ad]=((stages[ad]||0)+1)%3;refresh();cheer();});
  let ad = 'reviewer';
  let shown = 0;
  let timer = 0;
  const paper = el('div', { className: 'advert' });
  const score = el('p', { className: 'big' });
  const news = el('p', { className: 'news' });
  news.setAttribute('role', 'status');

  function coverage(text, group) {
    const full = Object.values(group)
      .sort((a, b) => b - a)
      .slice(0, ENOUGH)
      .reduce((sum, w) => sum + w, 0);
    const got = Object.entries(group).reduce((sum, [name, w]) => sum + (finder([name]).test(text) ? w : 0), 0);
    return Math.min(100, Math.round((got / full) * 100));
  }
  function draw() {
    refresh();
    const [title, text] = ADS[ad];
    const caught = CATCHES.filter((c) => c[2]);
    const names = Object.values(SKILLS).flatMap(Object.keys);
    const body = el('p');
    // split keeps what it matched, so every second piece is a skill
    text.split(finder(names)).forEach((piece, i) => body.append(i % 2 ? el('mark', { textContent: piece }) : piece));
    caught.forEach((c) => body.append(el('del', { textContent: c[1] })));
    paper.replaceChildren(el('b', { textContent: title }), body);

    const best = Math.max(...Object.values(SKILLS).map((group) => coverage(`${title} ${text}`, group)));
    const goal = caught.reduce((n) => Math.round(n * 0.15), best);
    news.textContent = caught.length
      ? `It would have scored ${best}. One line in the small print takes away 85% of that${caught.length > 1 ? ', and the second does it again' : ''}.`
      : {
          reviewer: 'Judged on the AI list alone. Not mentioning spreadsheets costs it nothing.',
          office: 'No AI in it anywhere, and it still comes out on top.',
          engineer: 'Two buzzwords, worth one point each. The coding skills count for nothing here.',
        }[ad];
    cancelAnimationFrame(timer);
    const from = shown;
    const start = performance.now();
    (function roll(now) {
      const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : clamp((now - start) / 380);
      shown = Math.round(from + (goal - from) * (1 - (1 - k) ** 3));
      score.innerHTML = `${shown} <small>out of 100</small>`;
      if (k < 1) timer = requestAnimationFrame(roll);
    })(start);
  }
  const ticks = el(
    'fieldset',
    { className: 'ticks' },
    el('legend', { textContent: 'Hide something in the small print' }),
  );
  CATCHES.forEach((c) => {
    const input = el('input', { type: 'checkbox' });
    input.onchange = () => {
      c[2] = input.checked;
      draw();
    };
    ticks.append(el('label', { className: 'tick' }, input, el('span', { textContent: c[0] })));
  });
  root.append(
    choice(
      'The advert',
      Object.entries(ADS).map(([id, [title]]) => [id, title]),
      ad,
      (v) => {
        ad = v;
        draw();
        if (v !== 'engineer') cheer();
      },
    ),
    paper,
    ticks,
    score,
    news,
    el('p',{textContent:'Practice board · sample skills only. Nothing is sent or saved online.'}),
    application,advance,
  );
  draw();
}

const DEMOS = {
  pheonix: wardrobe,
  rkpm: proposal,
  abondhu: firstToAccept,
  sj24: storyDesk,
  arcaven: pricePicker,
  tea: ownersAdmin,
  iq: morningList,
  jobs: advertScore,
};
export function setupDemo(root) {
  if (!root) return;
  root.replaceChildren();
  DEMOS[root.dataset.demo](root);
}

function wardrobe(root) {
  const stock = [['Night Shift Hoodie',7599],['Gold Fury Tee',3799]];
  const bag = new Map();
  let garment=0, size='M';
  const receipt=el('p',{className:'advert receipt'});
  receipt.setAttribute('role','status');
  const deck=button('Play silent cassette',()=>{
    const playing=deck.getAttribute('aria-pressed')!=='true';
    deck.setAttribute('aria-pressed', String(playing));
    deck.textContent=playing?'Pause cassette':'Play silent cassette';
  },'chip tape');
  const undo=button('Remove one',()=>{
    const key=garment+size;
    if(bag.get(key)>1) bag.set(key,bag.get(key)-1);
    else bag.delete(key);
    draw();
  });
  function draw(){
    let total=0;
    const rows=[];
    for(const [key,n] of bag){
      const [name,price]=stock[+key[0]];
      total+=price*n;
      rows.push(n+' × '+name+' · '+key.slice(1)+' · '+money(price*n));
    }
    receipt.textContent=total?['WhatsApp draft preview',...rows,'Total '+money(total)].join('\n'):'Your sample bag is empty.';
    undo.disabled=!bag.has(garment+size);
  }
  root.append(deck,choice('Piece',stock.map(([n,v],i)=>[i,n+' · '+money(v)]),0,v=>{garment=v;draw();}),
    choice('Size',['S','M','L','XL','XXL'].map(v=>[v,v]),size,v=>{size=v;draw();}),
    el('div',{className:'chips'},button('Add to bag',()=>{
      const key=garment+size;
      bag.set(key,(bag.get(key)||0)+1);draw();cheer();
    }),undo),receipt);
  draw();
}

function proposal(root) {
  const text = {
    en:['Main temple','Gaushala','The campus is planned around the main temple.','A proposed home for cows.','All facilities are proposed.'],
    hi:['मुख्य मंदिर','गौशाला','परिसर मुख्य मंदिर के चारों ओर नियोजित है।','गायों के लिए प्रस्तावित गौशाला।','दिखाई गई सभी सुविधाएँ प्रस्तावित हैं।'],
    as:['মূল মন্দিৰ','গোশালা','চৌহদটো মূল মন্দিৰক কেন্দ্ৰ কৰি পৰিকল্পনা কৰা হৈছে।','গৰুৰ বাবে প্ৰস্তাৱিত গোশালা।','দেখুওৱা সকলো সুবিধা প্ৰস্তাৱিত।'],
  };
  let lang='en', area=0;
  const plan = choice('Proposed areas',[[0,'Main temple'],[1,'Gaushala']],area,v=>{area=v; draw();cheer();});
  const copy=el('p',{className:'advert receipt'});
  copy.setAttribute('role','status');
  function draw(){
    plan.querySelectorAll('span').forEach((s,i)=>{s.lang=lang;s.textContent=text[lang][i];});
    copy.lang=lang;
    copy.textContent=text[lang][area+2]+'\n'+text[lang][4];
  }
  const languages = choice('Language',[['en','English'],['hi','हिन्दी'],['as','অসমীয়া']],lang,v=>{lang=v;draw();});
  for (const label of languages.querySelectorAll('label')) label.lang = label.querySelector('input').value;
  root.append(languages,plan,copy);
  draw();
}
