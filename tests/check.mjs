import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { standalone } from '../scripts/standalone.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = path => readFileSync(path, 'utf8');
const approved = read('.gitignore').split(/\r?\n/).filter(x => x.startsWith('!/') && !x.endsWith('/')).map(x => x.slice(2));
function files(dir = '') {
  return readdirSync(dir || '.', {withFileTypes: true}).flatMap(entry => {
    const path = dir + entry.name;
    if (path === '.git' || path === 'OriginDAG-Advisor-0.15.1.html') return [];
    assert(!entry.isSymbolicLink(), path);
    return entry.isDirectory() ? files(path + '/') : [path];
  });
}
assert.deepEqual(files().sort(), approved.sort(), 'Unexpected files in showcase');
for (const f of approved) {
  if (['dist/og.png','dist/overview.mp4','dist/overview.webm'].includes(f)) continue;
  if (f.endsWith('.woff2')) {
    assert.equal(readFileSync(f).subarray(0,4).toString(), 'wOF2');
    continue;
  }
  if (f.endsWith('.md')) {
    for (const [,ref] of read(f).matchAll(/\]\(([^)]+)\)/g)) {
      if (!ref.startsWith('https://') && !ref.startsWith('mailto:iletisim@korayoner.dev?')) assert(existsSync(resolve(dirname(f),ref)),ref);
    }
  }
  const content = read(f);
  for (const address of content.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) ?? [])
    assert.equal(address,'iletisim@korayoner.dev',f);
  assert.doesNotMatch(content, /(?:[a-z]:[\\/]|\/(?:Users|home|workspace|mnt|root|tmp|private|var)\/)[\w.-]+[\\/]|file:\/{2,}|localhost:\d+|sourceMappingURL[=]/i,f);
  if (!f.startsWith('dist/')) continue;
  const body = read(f);
  assert.doesNotMatch(body,/AGFzbQ|WebAssembly\.|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|BEGIN [A-Z ]*PRIVATE KEY|github_pat_|ghp_/i);
  if (f.endsWith('.js')) new Script(body);
}
const deployment = JSON.parse(read('vercel.json'));
assert.equal(deployment.outputDirectory, 'dist');
assert.equal(deployment.buildCommand, 'node tests/site.mjs');
assert.equal(approved.filter(f => f.startsWith('dist/')).length, 28);
const data = read('dist/samples.js');
assert.equal(createHash('sha256').update(data).digest('hex'),'fa6340af670e4e4c5f7ab6d968c238c898b73476c9834848125cf241c9a6bdc9');
const records = JSON.parse(data.split('const samples=')[1].trim().slice(0,-1));
assert.deepEqual(Object.values(records).map(list => list.length),[11,11,4]);
assert.deepEqual(records.bike.slice(6,8),[[4500,true],[4501,false]]);
assert.deepEqual(records.chocolate.slice(6,8),[[400,true],[401,false]]);
assert.deepEqual(records.steelold.map(([,pass]) => pass),[true,true,false,false]);
const staticIds = [...read('dist/index.html').matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
assert.equal(new Set(staticIds).size,staticIds.length,'Duplicate interface IDs');
const page = standalone();
assert.equal(page.match(/data:font\/woff2;base64,/g).length,4);
assert.equal(page.match(/<script>/g).length,9);
assert.doesNotMatch(page,/<script[^>]+src=|url\(fonts|<link rel="stylesheet"|<iframe|<form\b|<input[^>]+type="file"/i);
assert(page.includes(read('dist/app.js').trim()));
assert(page.includes(data.trim()));
for (const ext of ['mp4', 'webm']) {
  assert(page.includes('src="data:video/' + ext + ';base64,' + readFileSync('dist/overview.' + ext).toString('base64') + '"'));
}
assert(read('README.md').includes('\n\n## Publishing checks\n'));
for (const [,ref] of page.matchAll(/href="#([^"]+)"/g)) assert(page.includes('id="'+ref+'"'),ref);
await import('./site.mjs');
console.log('Verified file list, links, 26 records and self-contained HTML.');
