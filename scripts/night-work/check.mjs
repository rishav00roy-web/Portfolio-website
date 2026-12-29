// Run after build.mjs. No browser, network or package dependencies.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../../public/night/', import.meta.url);
const read = path => readFileSync(new URL(path.replace(/^\//, ''), root), 'utf8');
const projects = JSON.parse(read('../../src/lib/nightIndex.json'));
const site = 'https://byrishav.online';
const archive = read('work/index.html');
assert.equal(new Set(projects.map(p => p.url)).size, 32);
let interactive = 0;
let offset = -1;
projects.forEach(({url,group}, i) => {
  const page = read(url);
  if (page.includes('data-model=')) interactive++;
  assert.ok(page.includes('rel="canonical" href="' + site + url + '"'), url);
  assert.ok(page.includes('property="og:url" content="' + site + url + '"'), url);
  const schema = page.match(/application\/ld\+json">(.+?)<\/script>/);
  assert.equal(JSON.parse(schema[1]).url, site + url);
  const link = archive.indexOf('href="' + (url.startsWith('/work/') ? url.slice(6) : '..'+url) + '"');
  assert.ok(link > offset, 'Archive order ' + url);
  offset = link;
  if (group === 'Sites on their own domains') assert.doesNotMatch(page, /href="https?:\/\/[^"]*\.vercel\.app/);
  const current = new URL(url, site);
  const next = page.match(/class="(?:after-next|on)" href="([^"]+)"/)[1];
  const previous = page.match(/href="([^"]+)">Previous ·/)[1];
  assert.equal(new URL(next, current).pathname, projects[(i+1)%projects.length].url);
  assert.equal(new URL(previous, current).pathname, projects.at(i-1).url);
});
assert.equal(interactive, 8);
console.log('32 studies in order, 8 interactive, canonical, Open Graph, schema and bidirectional links verified');

async function load(name) {
  const bytes = readFileSync(new URL('wasm/' + name + '.wasm', root));
  const start = performance.now();
  const {instance} = await WebAssembly.instantiate(bytes);
  console.log(name, bytes.length, 'bytes, instantiate ms', (performance.now()-start).toFixed(3));
  return instance.exports;
}
const rust = await load('blocks');
const flight = new Float32Array(rust.memory.buffer, rust.vault(0), 3);
const blood = await load('butterfly');
blood.__wasm_call_ctors?.();
const ptr = blood.blood_alloc(16,16);
assert.ok(ptr);
const spring = new Float32Array(blood.memory.buffer, ptr, 4);
spring.fill(0);
const js = [0,0,0,0];
function compare(a,b) { assert.ok(Math.abs(a-b) < 0.00002, a + ' versus ' + b); }
for (let i = 0; i <= 1000; i++) {
  const p = i / 1000, t = Math.max(0,Math.min(1,(p-0.09)/0.82));
  const travel = t*t*(3-2*t);
  rust.vault(p);
  compare(flight[0], travel);
  compare(flight[1], 144*p*(1-p)+travel*0.5);
  compare(flight[2], 4*p*(1-p)*(p-0.5)*0.56);
  const aim = [Math.sin(i/16),Math.cos(i/30)];
  blood.butterfly_fly(ptr,4,...aim,1/60);
  for (let axis=0; axis<2; axis++) {
    js[axis+2] += ((aim[axis] - js[axis])*15 - js[axis+2]*6.2)/60;
    js[axis] += js[axis+2]/60;
  }
  js.forEach((x,j)=>compare(x,spring[j]));
}
const before = performance.now();
for (let i=0; i<100000; i++) {
  rust.vault(i/100000);
  blood.butterfly_fly(ptr,4,flight[0],flight[2],1/60);
}
console.log('1001 vault and spring samples agree with reference. 100k paired calls ms', (performance.now()-before).toFixed(2));
