// Every page: links, files, ids, headings and picture text. No browser or network.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, posix } from 'node:path';

const night = fileURLToPath(new URL('../../public/night/', import.meta.url));
const root = join(night, '../..');
const names = (folder) => readdirSync(join(night, folder)).filter((name) => name.endsWith('.html')).map((name) => posix.join(folder, name));
const pages = [...names('.'), ...names('work')];
const html = Object.fromEntries(pages.map((page) => [page, readFileSync(join(night, page), 'utf8')]));
const ids = Object.fromEntries(pages.map((page) => [page, [...html[page].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])]));
const faults = [];

/** The file an address on a page points at. */
function fileFor(page, address) {
  const path = address.split('?')[0];
  if (path === '/atelier') return 'atelier.html';
  const file = path.startsWith('/') ? path.slice(1) : posix.join(posix.dirname(page), path);
  return posix.normalize(path.endsWith('/') || !file ? posix.join(file, 'index.html') : file);
}
const there = (file) => existsSync(join(night, file)) || existsSync(join(root, 'public', file));

for (const page of pages) {
  const text = html[page];
  const fault = (what) => faults.push(`${page}: ${what}`);
  ids[page].forEach((id, i) => ids[page].indexOf(id) !== i && fault(`id ${id} is used twice`));
  for (const [, address] of text.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:|\/_vercel)/.test(address)) continue;
    const [path, anchor] = address.split('#');
    const file = path ? fileFor(page, path) : page;
    if (!there(file)) fault(`missing ${address}`);
    else if (anchor && ids[file] && !ids[file].includes(anchor)) fault(`no place called ${address}`);
  }
  for (const [, set] of text.matchAll(/srcset="([^"]+)"/g))
    for (const one of set.split(',')) if (!there(fileFor(page, one.trim().split(' ')[0]))) fault(`missing ${one.trim()}`);
  for (const [tag] of text.matchAll(/<img\b[^>]*>/g)) if (!/\salt=/.test(tag)) fault(`no alt on ${tag.slice(0, 80)}`);
  const levels = [...text.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
  if (levels.filter((level) => level === 1).length !== 1) fault('needs exactly one h1');
  levels.forEach((level, i) => i && level > levels[i - 1] + 1 && fault(`heading jumps from h${levels[i - 1]} to h${level}`));
}

// The film and picture number lives in three places, plus the addresses typed into the two main pages.
const number = (file, pattern) => readFileSync(join(root, file), 'utf8').match(pattern)?.[1];
const edition = number('public/night/scripts/util.js', /EDITION = (\d+)/);
for (const file of ['scripts/night-work/build.mjs', 'night-native/cases.py'])
  if (number(file, /EDITION = (\d+)/) !== edition) faults.push(`${file}: EDITION should be ${edition}`);
for (const page of ['index.html', 'atelier.html'])
  for (const [address, found] of html[page].matchAll(/img\/[\w/-]+\.webp\?v=(\d+)/g))
    if (found !== edition) faults.push(`${page}: ${address} should end in ${edition}`);

if (faults.length) {
  console.log(faults.join('\n'));
  process.exit(1);
}
console.log(`${pages.length} pages: links, files, ids, headings, picture text and edition numbers are right`);
