import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { standalone } from '../scripts/standalone.mjs';
const read = (name) => readFileSync(new URL('../dist/' + name + '.js', import.meta.url), 'utf8');
const app = read('app');
const planner = read('planner');
const icons = app.slice(0, app.indexOf('(() => {'));
const sample = planner.slice(planner.indexOf('const catalog ='), planner.indexOf('let spec,'));
const code = [
  read('plans'),
  read('trade'),
  read('sectors'),
  read('bom'),
  icons,
  sample,
  '({catalog,motorPlans,orderTree,traceLinks,summarizeOrders,bomDiagram,materialTable,demoIcons})',
].join('\n');
const {
  catalog,
  motorPlans,
  orderTree,
  traceLinks,
  summarizeOrders,
  bomDiagram,
  materialTable,
  demoIcons,
} = runInNewContext(code, { document: { querySelector: () => ({ innerHTML: '<path/>' }) } });
const html = standalone();
for (const file of ['bom', 'planner']) assert(html.includes(read(file).trim()));
const euro = (n) => '€' + (n / 100).toFixed(2);
let count = 0,
  held = 0;
for (const [id, s] of Object.entries(catalog)) {
  const cases = { ...s.pairs };
  if (id === 'motor') Object.assign(cases, motorPlans);
  else for (const [k, pair] of Object.entries(s.auto)) cases[k] = s.pairs[k.slice(0, 4) + pair];
  const seen = new Set();
  for (const [key, record] of Object.entries(cases)) {
    const q = [+key[0], +key[1]];
    for (const rate of [0, 5, 10, 15]) {
      const totals = summarizeOrders(record, q, rate, s);
      let cost = 0;
      for (const [i, o] of totals.orders.entries()) {
        const v =
          o?.vendor ?? (key.length === 6 ? +key[4 + i] : [0, 1, 2].find((x) => +key[4] & (1 << x)));
        const tree = orderTree(id, s, v, q[i], o);
        const { nodes, leaves, links, root, primary } = tree;
        const materials = leaves.reduce((a, n) => a + n.count * n.price, 0);
        assert.equal(materials, s.fixed + s.prices[v]);
        assert.equal(
          leaves.reduce((a, n) => a + n.amount, 0),
          s.profiles[v].counted,
        );
        assert.equal(root.hs, s.hs);
        assert.equal(root.state, o ? (o.pass ? 'Pass' : 'Fail') : 'Held');
        assert.equal(tree.vendor, s.names[v]);
        assert.equal(leaves.find((n) => n.id === primary).place, s.profiles[v].source);
        if (o) {
          assert.equal(o.materials, materials * q[i]);
          assert.equal(o.duty, s.profiles[v].fees[rate] * q[i]);
          cost += materials * q[i] + o.shifts + o.duty;
        } else held++;
        count++;
        const k = v + '-' + q[i] + '-' + !!o;
        if (seen.has(k)) continue;
        seen.add(k);
        assert.equal(new Set(nodes.map((n) => n.id)).size, nodes.length);
        for (const [a, b] of links)
          assert(
            nodes.findIndex((n) => n.id === a) >= 0 &&
              nodes.findIndex((n) => n.id === b) > nodes.findIndex((n) => n.id === a),
          );
        for (const n of nodes) {
          assert(demoIcons[n.id]);
          assert(traceLinks(tree, n.id).has(root.id));
          for (const vertical of [true, false]) {
            const svg = bomDiagram(tree, n.id, demoIcons, euro, vertical);
            assert.doesNotMatch(svg, /undefined|NaN/);
            assert.equal(svg.match(/aria-pressed="true"/g).length, 1);
            assert.equal(svg.match(/data-part-id=/g).length, nodes.length);
          }
        }
        const table = materialTable(tree, primary, euro);
        assert(table.includes(o ? euro(o.materials) : 'Held'));
        if (id === 'motor') assert.equal(links.filter(([from]) => from === 'core').length, 2);
        if (id === 'trshirt') assert.equal(nodes.find((n) => n.id === 'panels').state, 'Process');
        if (id === 'bike') assert.equal(nodes.find((n) => n.id === 'wheel').count, 2);
        if (id === 'chocolate')
          assert.equal(
            leaves.reduce((a, n) => a + n.grams, 0),
            1000,
          );
      }
      assert.equal(cost, totals.total);
    }
  }
}
assert.equal(count, 18432);
assert(held > 0);
console.log(
  'Verified ' +
    count +
    ' order trees including ' +
    held +
    ' held orders, material costs and origin contributions.',
);
