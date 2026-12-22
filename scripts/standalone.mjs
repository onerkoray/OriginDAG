// Assemble the static interface from its public assets alone.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const bytes = file => readFileSync(new URL(file, dist));
const read = file => bytes(file).toString('utf8');
const fonts = readdirSync(new URL('fonts/', dist)).sort();

export function standalone() {
  let html = read('index.html').trim();
  for (const name of ['kit', 'site', 'planner', 'bom', 'compare', 'recommend']) {
    let css = read(name + '.css').trim();
    for (const font of fonts.filter(f => f.endsWith('.woff2'))) {
      const uri = 'data:font/woff2;base64,' + bytes('fonts/' + font).toString('base64');
      css = css.replaceAll('url(fonts/' + font + ')', 'url(' + uri + ')');
    }
    html = html.replace('<link rel="stylesheet" href="' + name + '.css">', () => '<style>' + css + '</style>');
  }
  for (const ext of ['mp4', 'webm']) {
    const file = 'overview.' + ext;
    const url = 'data:video/' + ext + ';base64,' + bytes(file).toString('base64');
    html = html.replace('src="' + file + '"', () => 'src="' + url + '"');
  }
  const icon = Buffer.from(read('mark.svg').trim()).toString('base64');
  html = html.replace('href="mark.svg"', 'href="data:image/svg+xml;base64,' + icon + '"');
  for (const name of ['samples', 'app', 'plans', 'trade', 'sectors', 'bom', 'compare', 'recommend', 'planner']) {
    const script = read(name + '.js').trim();
    html = html.replace('<script defer src="' + name + '.js"></script>', '')
               .replace('</body>', () => '<script>' + script + '</script></body>');
  }
  const licenses = fonts.filter(f => f.endsWith('.txt')).map(f => read('fonts/' + f)).join('\n');
  return html.replace('</html>', () => '<!--\n' + licenses + '\n-->\n</html>');
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync('OriginDAG-Advisor-0.15.1.html', standalone());
}
