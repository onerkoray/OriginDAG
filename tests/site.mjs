// Run in CI and on Vercel before it serves the public directory.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const origin = 'https://origindag.korayoner.dev/';
const read = name => readFileSync('dist/' + name, 'utf8');
const expected = [
  'app.js',
  'bom.css',
  'bom.js',
  'compare.css',
  'compare.js',
  'fonts/Inter-OFL.txt',
  'fonts/JetBrainsMono-OFL.txt',
  'fonts/inter-latin-ext-wght-normal.woff2',
  'fonts/inter-latin-wght-normal.woff2',
  'fonts/jetbrains-mono-latin-ext-wght-normal.woff2',
  'fonts/jetbrains-mono-latin-wght-normal.woff2',
  'index.html',
  'kit.css',
  'mark.svg',
  'og.png',
  'overview.mp4',
  'overview.webm',
  'planner.css',
  'planner.js',
  'plans.js',
  'recommend.css',
  'recommend.js',
  'robots.txt',
  'samples.js',
  'sectors.js',
  'site.css',
  'sitemap.xml',
  'trade.js',
];
const assets = new Map([
  ['overview.mp4', '0c43266ae77edc15ac421c1e6bf737c9f2b7d60a524e700e546d9d1bc35f060d'],
  ['overview.webm', '6cc8ab011e350bc24b10e61cf5f293ebbe786c77e2f9590d575a4bef15f177a0'],
  ['fonts/inter-latin-ext-wght-normal.woff2', '34b9c504cab7a73e37b746343a449132e56cf7b5481af2cb81dc74dcff25c956'],
  ['fonts/inter-latin-wght-normal.woff2', '3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62'],
  ['fonts/jetbrains-mono-latin-ext-wght-normal.woff2', '79bfdab9ba467e26eea4122e6f2567e188dd8a09a8c730d501fc487c4ab99c6e'],
  ['fonts/jetbrains-mono-latin-wght-normal.woff2', '18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e'],
  ['og.png', '2fd091b0e14415c6c0c0c21a037d74abc2188f7be5ec23bff4f7d4b0bc94bffa'],
]);
const entries = readdirSync('dist', {recursive: true, withFileTypes: true});
assert(entries.every(entry => entry.isFile() || entry.isDirectory()));
assert(lstatSync('dist').isDirectory());
assert.deepEqual(readdirSync('dist', {recursive: true})
  .map(path => path.replaceAll('\\', '/')).filter(path => path !== 'fonts').sort(), expected);
for (const name of expected) {
  if (assets.has(name)) {
    const digest = createHash('sha256').update(readFileSync('dist/' + name)).digest('hex');
    assert.equal(digest, assets.get(name), name);
    continue;
  }
  const text = read(name);
  assert.doesNotMatch(text, /(?:[a-z]:[\\/]|\/(?:home|Users|workspace|mnt|root|tmp|private|var)\/)[\w.-]+[\\/]|file:\/{2,}|localhost:\d+|sourceMappingURL[=]/i,name);
  for (const mail of text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) ?? [])
    assert.equal(mail, 'iletisim@korayoner.dev',name);
  assert.doesNotMatch(text,/AGFzbQ|WebAssembly\.|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|BEGIN [A-Z ]*PRIVATE KEY|github_pat_|ghp_/i,name);
  if (name.endsWith('.js')) new Script(text);
}
const png = readFileSync('dist/og.png');
assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert(png.length < 1_000_000);
assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)], [1200,630]);
let offset=8, chunk;
while (offset < png.length) {
  chunk = png.toString('ascii',offset+4,offset+8);
  assert(['IHDR','IDAT','IEND'].includes(chunk), 'Unexpected image metadata');
  offset += 12 + png.readUInt32BE(offset);
}
assert.equal(offset,png.length);
assert.equal(chunk,'IEND');
const page = read('index.html');
assert(page.includes('<video controls playsinline preload="none"'));
assert(page.includes('href="mailto:iletisim@korayoner.dev?subject=OriginDAG%20pilot%20discussion"'));
assert(page.includes('€32.05 net'));
assert(page.includes('id="bicycles"') && page.includes('href="#bicycles"'));
assert(readFileSync('README.md', 'utf8').includes(origin + '#bicycles'));
assert(page.includes('20 December 2026'));
assert(readFileSync('vercel.json','utf8').includes("media-src 'self'; connect-src 'none'"));
for (const ext of ['mp4','webm']) assert(page.includes('src="overview.'+ext+'"'));
const meta = key => {
  const found = [...page.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)">/g)]
    .filter(m => m[1] === key);
  assert.equal(found.length,1,key);
  return found[0][2];
};
const title = page.match(/<title>([^<]+)<\/title>/)[1];
assert.equal((page.match(/<h1>/g) || []).length,1);
assert.deepEqual([...page.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[origin]);
assert.equal(meta('robots'),'index,follow,max-image-preview:large');
assert.equal(meta('og:url'),origin);
assert.equal(meta('twitter:card'),'summary_large_image');
for (const key of ['og','twitter']) {
  assert.equal(meta(key+':title'),title);
  assert.equal(meta(key+':description'),meta('description'));
  assert.equal(meta(key+':image'),origin+'og.png');
  assert(meta(key+':image:alt').includes('OriginDAG'));
}
const data = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
assert.equal(data['@type'],'WebApplication');
assert.equal(data.url,origin);
const paper = data.subjectOf;
assert.equal(paper['@type'], 'ScholarlyArticle');
assert.equal(paper.identifier, '10.5281/zenodo.25530469');
assert.equal(paper.url, 'https://doi.org/' + paper.identifier);
assert.equal(paper.author['@id'], 'https://orcid.org/0009-0005-8730-3577');
assert(page.includes('href="' + paper.url + '">' + paper.name));
assert(page.includes('DOI ' + paper.identifier));
assert(readFileSync('README.md', 'utf8').includes(paper.url));
const citation = readFileSync('CITATION.cff', 'utf8').split('preferred-citation:')[1];
for (const field of ['title: "' + paper.name + '"', 'doi: "' + paper.identifier + '"', 'version: "' + paper.version + '"']) assert(citation.includes(field));
assert.equal(data.image,meta('og:image'));
assert.equal(data.description,meta('description'));
assert.equal(read('robots.txt').trim(),'User-agent: *\nAllow: /\n\nSitemap: '+origin+'sitemap.xml');
assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),[origin]);
assert(page.includes('https://github.com/onerkoray/OriginDAG'));
for (const [,file] of page.matchAll(/(?:src|href)="([^"#][^"]*)"/g)) {
  if (!/^(https:|mailto:)/.test(file)) assert(expected.includes(file),file);
}
console.log('Verified static assets, social preview, structured data and crawl settings.');
for (const name of ['plans','trade','sectors','bom','compare','recommend']) {
  await import('./'+name+'.mjs');
}
