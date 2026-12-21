import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { standalone } from '../scripts/standalone.mjs';
const read = (name) => readFileSync(new URL('../dist/' + name + '.js', import.meta.url), 'utf8');
const planner = read('planner');
const sample = planner.slice(planner.indexOf('const catalog ='), planner.indexOf('let spec,'));
const model = runInNewContext(
  [
    read('plans'),
    read('trade'),
    read('sectors'),
    read('bom'),
    sample,
    read('compare'),
    '({catalog,motorPlans,readScenario,scenarioDifference,scenarioCSV})',
  ].join('\n'),
);
const { catalog, motorPlans, readScenario, scenarioDifference, scenarioCSV } = model;
assert(standalone().includes(read('compare').trim()));
const examples = {
  motor: [48152, 47652, 3000],
  bike: [79897, 76892, 5000],
  trshirt: [63871, 61871, 5000],
  chocolate: [71084, 68334, 5000],
};
let pairs = 0,
  changed = 0;
const ctx = (product, spec, prefix, record, pair) => ({
  spec,
  product,
  prefix,
  qty: [+prefix[0], +prefix[1]],
  active: { record, pair, slots: [], edited: false },
});
for (const [product, spec] of Object.entries(catalog)) {
  const prefixes = new Set(Object.keys(spec.pairs).map((k) => k.slice(0, 4)));
  assert.equal(prefixes.size, 36);
  const assignments = Object.keys(spec.pairs)
    .filter((k) => k.startsWith('4550'))
    .map((k) => k.slice(-2));
  for (const prefix of prefixes) {
    const c = ctx(product, spec, prefix, spec.pairs[prefix + '12'], '12');
    for (const rate of [0, 5, 10, 15]) {
      const scenarios = assignments.map((pair) => readScenario(c, pair, rate));
      for (const a of scenarios)
        for (const b of scenarios) {
          const { orders, delta, comparable } = scenarioDifference(a, b);
          assert.equal(delta.materials + delta.shifts, delta.factory);
          assert.equal(delta.total, delta.factory + delta.duty);
          assert.equal(delta.total, b.total - a.total);
          assert.equal(delta.eligible, b.eligible - a.eligible);
          assert.equal(comparable, !!a.units && a.orders.every((o, i) => !!o === !!b.orders[i]));
          if (!comparable) changed++;
          for (const [i, order] of orders.entries()) {
            const both = a.orders[i] && b.orders[i];
            assert.equal(!!order.changed.length, a.pair[i] !== b.pair[i]);
            assert.equal(order.delivery, both ? b.deliveries[i] - a.deliveries[i] : null);
            if (both)
              assert.equal(
                order.counted,
                spec.profiles[b.pair[i]].counted - spec.profiles[a.pair[i]].counted,
              );
            for (const [j, offset] of order.stageDelta.entries()) {
              const start = (p) => 1440 * p.stages[i][j].d + p.stages[i][j].start;
              assert.equal(offset, both ? start(b) - start(a) : null);
            }
          }
          pairs++;
        }
    }
  }
  const current = product === 'motor' ? motorPlans['45507'] : spec.pairs['455012'];
  const c = ctx(product, spec, '4550', current, '12');
  const a = readScenario(c, '12', 10),
    b = readScenario(c, '10', 10),
    delta = scenarioDifference(a, b);
  assert.deepEqual([a.total, b.total, a.duty], examples[product]);
  assert.equal(b.duty, 0);
  assert.equal(delta.delta.eligible, 5);
  assert.equal(delta.orders[1].delivery, product === 'motor' ? -1 : -2);
  assert.equal(delta.orders[1].stageDelta[0], -2880);
  const csv = scenarioCSV(c, [a, b], delta);
  assert(!/undefined|NaN|null/.test(csv));
  assert(csv.includes((a.total / 100).toFixed(2)));
  assert(csv.includes((b.total / 100).toFixed(2)));
  assert(csv.includes(spec.lines[2]));
  assert(csv.includes('"-2880"'));
  assert(csv.includes(spec.names[2]));
  const old = a.stages[0][0];
  c.active.edited = true;
  c.active.slots = [{ ...old, i: 0, line: 0, start: old.start + 5 }];
  const custom = readScenario(c, '12', 5);
  assert.equal(custom.stages[0][0].start, old.start + 5);
  assert.equal(custom.duty, a.duty / 2);
  assert.equal(readScenario(c, '10', 5).stages[0][0].start, b.stages[0][0].start);
  assert.equal(scenarioDifference(custom, custom).delta.total, 0);
  const held = ctx(product, spec, '4540', spec.pairs['454022'], '22');
  const empty = readScenario(held, '22', 10);
  const heldDelta = scenarioDifference(empty, empty);
  assert.equal(heldDelta.comparable, false);
  assert.equal(empty.total, 0);
  assert(!/undefined|NaN|null/.test(scenarioCSV(held, [empty, empty], heldDelta)));
}
assert.equal(pairs, 46656);
console.log(
  'Checked ' +
    pairs +
    ' ordered scenario pairs including ' +
    changed +
    ' with different or empty shipments.',
);
