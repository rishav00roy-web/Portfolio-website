/* Writes public/night/work/*.html from cases.mjs. Usage: node scripts/night-work/build.mjs */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { souvenir } from './souvenirs.mjs';
import { cases, groups } from './cases.mjs';

// Windows has a python3 that only opens the Microsoft Store. Look before writing anything, so a missing Python never leaves half the pages old.
const python = ['python3', 'python'].find((name) => spawnSync(name, ['--version']).status === 0);
if (!python) throw new Error('Python 3 is needed for the interactive case studies. Nothing was written.');

const night = join(dirname(fileURLToPath(import.meta.url)), '../../public/night');
const site = 'https://byrishav.online/work/';
const pageOf = (one) => one.page ?? `${one.slug}.html`;
mkdirSync(join(night, 'work'), { recursive: true });

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const host = (url) => new URL(url).host.replace(/^www\./, '');
const paragraphs = (list) => list.map((text) => `<p>${escape(text)}</p>`).join('\n            ');
const arrow = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 14 14 4M6 4h8v8" /></svg>';
const out = (href, label) => `<a class="visit" href="${href}">${escape(label)}${arrow}</a>`;

const page = ({ title, description, path, image, body, extra = '' }) => `<!doctype html>
<html lang="en">
  <!-- Written by scripts/night-work/build.mjs. Edit cases.mjs, not this file. -->
  <head>
    <meta charset="utf-8" />
    <title>${escape(title)}</title>
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="description" content="${escape(description)}" />
    <meta name="theme-color" content="#0d1022" />
    <link rel="canonical" href="${site}${path}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:url" content="${site}${path}" />
    <meta property="og:image" content="${image ? `${site}img/${image}.webp` : 'https://byrishav.online/og.jpg?v=2'}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(title)}" />
    <meta name="twitter:description" content="${escape(description)}" />
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': path === 'index.html' ? 'CollectionPage' : 'CreativeWork',
      author: { '@type': 'Person', name: 'Rishav Roy' },
      name: title, description, url: site + path,
    }).replaceAll('<', '\\u003c')}</script>
    <script>
      (function (root) {
        root.classList.add('js');
        try {
          if (sessionStorage.getItem('desk:calm')) root.classList.add('calm');
          var next = JSON.parse(sessionStorage.getItem('desk:passage'));
          if (next && !root.classList.contains('calm') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            root.style.setProperty('--veil', next.veil);
            root.style.setProperty('--veil-ink', next.ink);
            root.style.setProperty('--veil-name', JSON.stringify(next.name));
            root.style.setProperty('--veil-face', next.face || 'Moonscape');
            root.classList.add('arriving');
          }
        } catch (e) {}
      })(document.documentElement);
    </script>
    <link rel="icon" href="../img/desk-icon.svg" />
    <link rel="preload" href="../fonts/moonscape-demo.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="../styles/fonts.css" />
    <link rel="stylesheet" href="../styles/style.css" />
    <link rel="stylesheet" href="../styles/work.css" />
    <link rel="stylesheet" href="../styles/psunk.css" />
    <script defer src="/_vercel/insights/script.js"></script>${extra}
  </head>
  <body class="paper">
    <a class="skip" href="#main">Skip to the text</a>
    <header class="bar">
      <a class="mark" href="../">Rishav Roy</a>
      <button class="menu-key" type="button" aria-expanded="false" aria-controls="menu">
        <span class="menu-word">Menu</span>
        <span class="dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
      </button>
      <nav id="menu" aria-label="Main">
        <a href="index.html"${path !== 'index.html' ? '' : ' aria-current="page"'}>Case studies</a><a href="../atelier.html">Atelier</a
        ><a href="../#contact">Contact</a>
      </nav>
    </header>
    <main id="main">
${body}
    </main>
    <script type="module" src="../scripts/paper.js"></script>
  </body>
</html>
`;

const EDITION = 4; // the same number as in public/night/scripts/util.js: raise both when films or pictures change

const picture = (one, sizes, eager) =>
  `<img src="img/${one.image}.webp?v=${EDITION}" srcset="img/${one.image}-sm.webp?v=${EDITION} 720w, img/${one.image}.webp?v=${EDITION} 1600w" sizes="${sizes}" alt="${eager ? `The ${escape(one.name)} home page` : ''}" width="1600" height="900"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} />`;

/** The site's film if it has one, or else its picture. */
const screen = (one) =>
  existsSync(join(night, 'films', `${one.image}.mp4`))
    ? `<video src="../films/${one.image}.mp4?v=${EDITION}" poster="../img/${one.image}.webp?v=${EDITION}" width="1440" height="810" muted loop playsinline preload="none" aria-label="A short film of the ${escape(one.name)} site"></video>`
    : picture(one, '(max-width: 860px) 100vw, 92vw', true);

/** Working parts for the written studies. Their scripts are loaded by public/night/scripts/paper.js. */
const DEMOS = {
  fees: `            <section class="try" id="fee-check" aria-label="Try the fee check">
              <h3>Check a payment yourself</h3>
              <p role="status"></p>
              <form>
                <label for="upi">UPI reference</label>
                <input id="upi" type="text" inputmode="numeric" maxlength="20" autocomplete="off" value="402921" />
                <button type="submit">Send reference</button>
              </form>
              <div class="bank" role="group" aria-label="Payments in the bank app"></div>
              <p class="buttons"><button class="paid" type="button" disabled>Mark as paid</button><button class="again" type="button">Start again</button></p>
              <small>Made-up teams and numbers. Nothing is sent.</small>
            </section>`,
};

/* ---------- one page for each project ---------- */
cases.forEach((one, i) => {
  if (one.page) return;
  writeFileSync(join(night, 'work/img', `${one.slug}-object.svg`), souvenir(one));
  if (['rkpm','pheonix'].includes(one.image)) return;
  const previous = cases.at(i - 1);
  const after = cases[(i + 1) % cases.length];
  for (const file of [one.image, one.phone && `${one.image}-phone`].filter(Boolean))
    if (!existsSync(join(night, 'work/img', `${file}.webp`)))
      throw new Error(`${one.slug}: missing work/img/${file}.webp`);

  const links = [
    one.live &&
      out(
        one.live,
        host(one.live).endsWith('vercel.app') ? 'Open preview' : one.liveLabel ?? `Visit ${host(one.live)}`,
      ),
    one.code && out(one.code, one.codeLabel ?? 'Read the code'),
  ].filter(Boolean);

  writeFileSync(
    join(night, 'work', `${one.slug}.html`),
    page({
      title: `${one.name}: case study by Rishav Roy`,
      description: one.lead,
      path: `${one.slug}.html`,
      image: one.image,
      body: `      <article class="case ${one.group}" style="--light: ${one.light}">
        <header class="case-top">
          <div class="edition"><img alt="" src="img/${one.slug}-object.svg" width="160" height="160" /><span>Case study ${String(i + 1).padStart(2, '0')} / ${cases.length}</span></div>
          <h1>${escape(one.name)}</h1>
          <p class="first">${escape(one.lead)}</p>
        </header>
${one.image ? `        <figure class="screen">${screen(one)}</figure>\n${one.caption ? `        <p class="caption">${escape(one.caption)}</p>\n` : ''}` : ''}        <div class="case-body${one.phone ? ' has-phone' : ''}">
          <aside>
            <dl>
              <div><dt>What it is</dt><dd>${escape(one.status ? `${one.kind}. ${one.status}.` : one.kind)}</dd></div>
              <div><dt>Built with</dt><dd>${escape(one.stack.join(', '))}</dd></div>
            </dl>
${links.length ? `            <p class="links">${links.join('')}</p>\n` : ''}${
        one.phone
          ? `            <figure class="phone"><img src="img/${one.image}-phone.webp" alt="${escape(one.name)} on a phone" width="640" height="1385" loading="lazy" /></figure>\n`
          : ''
      }          </aside>
          <div class="prose">
            <h2>The problem</h2>
            ${paragraphs(one.problem)}
            <h2>${escape(one.builtTitle ?? 'What I built')}</h2>
            ${paragraphs(one.built)}${one.flow ? `
            <ol class="workflow" aria-label="How it works">
${one.flow.map(step => `              <li>${escape(step)}</li>`).join('\n')}
            </ol>` : ''}${one.demo ? `
${DEMOS[one.demo]}` : ''}
            <h2>${escape(one.choicesTitle ?? 'Choices that mattered')}</h2>
            <dl class="choices">
${one.choices.map(([name, text]) => `              <div><dt>${escape(name)}</dt><dd>${escape(text)}</dd></div>`).join('\n')}
            </dl>${one.learned ? `\n            <h2>What I took from it</h2>\n            <p>${escape(one.learned)}</p>` : ''}
${one.image==='byrishav' ? '<section id="motion-lab"><h2>Take the wall apart</h2><p>Drag to move the blocks. Watch Blip catch up as you change direction.</p><canvas width="640" height="268" aria-hidden="true"></canvas><label>Wall opening <input type="range" min="0" max="100" value="28" /></label><p role="status"></p></section>' : ''}
          </div>
        </div>
      </article>
      <nav class="after" aria-label="More case studies">
        <a class="after-next" href="${pageOf(after)}" data-light="${after.light}" data-name="${escape(after.name)}"><span>Next · ${escape(after.kind)}</span>${escape(after.name)}</a>
        <a class="visit" href="${pageOf(previous)}">Previous · ${escape(previous.name)}</a>
        <a class="visit" href="index.html">All case studies</a>
      </nav>`,
    }),
  );
});

/* ---------- the list ---------- */
const row = (one) => `            <li>
              <a href="${pageOf(one)}" data-light="${one.light}" data-name="${escape(one.name)}" style="--light: ${one.light}">
                <span class="thumb">${one.image ? picture(one, '(max-width: 860px) 38vw, 260px', false) : `<img class="object" alt="" src="img/${one.slug}-object.svg" width="160" height="160" loading="lazy" />`}</span>
                <span class="text"><small>${String(cases.indexOf(one)+1).padStart(2,'0')} · ${one.page || ['rkpm','pheonix'].includes(one.image) ? 'Interactive' : escape(one.status ?? 'Case study')}</small><b>${escape(one.name)}</b><span>${escape(one.kind)}</span></span>
              </a>
            </li>`;
writeFileSync(
  join(night, 'work', 'index.html'),
  page({
    title: 'Case studies by Rishav Roy',
    description:
      'Every website and web app Rishav Roy has built: the problem, what was made and the choices behind it.',
    path: 'index.html',
    body: `      <div class="case-top catalog">
        <h1>Case studies</h1>
        <p class="first">I’ve collected ${cases.length} projects here. Open a case study to see what I built, why I built it and how it works.</p>
        <nav class="collections" aria-label="Jump to a collection">
${groups.map(({ id }, i) => `          <a href="#collection-${id}">${['Domains','Previews','Tools','Concepts'][i]} <sup>${cases.filter(one => one.group === id).length}</sup></a>`).join('\n')}
        </nav>
        <div class="keepsakes" aria-hidden="true">
${['pheonix','byrishav','whispering-woods'].map(id => `          <img src="img/${id}-object.svg" width="160" height="160" alt="" />`).join('\n')}
        </div>
      </div>
${groups
  .map(
    (group) => `      <section class="shelf" id="collection-${group.id}">
        <div class="shelf-top"><h2>${escape(group.title)}</h2><p>${escape(group.note)}</p></div>
        <ul>
${cases
  .filter((one) => one.group === group.id)
  .map(row)
  .join('\n')}
        </ul>
      </section>`,
  )
  .join('\n')}`,
  }),
);
const index = cases.map(one => ({
  name: one.name,
  kind: one.kind,
  group: groups.find(group => group.id === one.group).title,
  url: new URL(pageOf(one), site).pathname,
}));
writeFileSync(join(night, '../../src/lib/nightIndex.json'), JSON.stringify(index, null, 2) + '\n');
execFileSync(python, [join(night, '../../night-native/cases.py'), night, '--archive'], {
  env: { ...process.env, PYTHONUTF8: '1' }, // Windows would read the words in another encoding
  input: JSON.stringify(cases.map(one => ({...one, url: new URL(pageOf(one), site).pathname}))),
});
console.log(`${cases.length} case studies written`);
