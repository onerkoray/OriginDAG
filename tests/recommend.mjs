import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { standalone } from '../scripts/standalone.mjs';
const read = (name) => readFileSync(new URL('../dist/' + name + '.js', import.meta.url), 'utf8');
const planner = read('planner');
const sample = planner.slice(planner.indexOf('const catalog ='), planner.indexOf('let spec,'));
const { catalog, motorPlans, rankRecorded, recommendationReason } = runInNewContext(
  ['plans', 'trade', 'sectors', 'bom', 'compare', 'recommend'].map(read).join('\n') +
    '\n' +
    sample +
    '\n;({catalog,motorPlans,rankRecorded,recommendationReason})',
);
const html = standalone();
assert(html.includes(read('recommend').trim()));
assert(html.includes('id="advice"'));
assert(html.includes('id="edition"'));
const metrics = {
  origin: (p) => [-p.eligible, p.total, p.duty, p.last, p.days],
  cost: (p) => [p.total, -p.eligible, p.duty, p.last, p.days],
  early: (p) => [p.last, p.days, -p.eligible, p.total, p.duty],
  duty: (p) => [p.duty, -p.eligible, p.total, p.last, p.days],
};
const ordered = (a, b) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return true;
};
const cash = (n) => '€' + (n / 100).toFixed(2);
const dates = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
let count = 0,
  none = 0,
  partial = 0;
for (const [product, spec] of Object.entries(catalog)) {
  const auto =
    product === 'motor'
      ? motorPlans
      : Object.fromEntries(
          Object.entries(spec.auto).map(([k, v]) => [k, spec.pairs[k.slice(0, 4) + v]]),
        );
  for (const [key, record] of Object.entries(auto)) {
    const prefix = key.slice(0, 4),
      mask = Number(key[4]);
    const suppliers = [0, 1, 2].filter((i) => mask & (1 << i));
    const pair = [2, 3].map((i) => record[i]?.[0] ?? suppliers[0]).join('');
    const qty = [+key[0], +key[1]];
    const ctx = { product, spec, prefix, qty, active: { pair, record, slots: [], edited: false } };
    for (const [priority, measure] of Object.entries(metrics))
      for (const rate of [0, 5, 10, 15]) {
        const result = rankRecorded(ctx, mask, rate, priority);
        const { best, rows } = result;
        assert.equal(rows.length, suppliers.length ** 2);
        assert.equal(new Set(rows.map((p) => p.pair)).size, rows.length);
        const score = (p) => [
          -p.units,
          -Number(!!p.orders[0]),
          ...measure(p),
          -Number(p.pair === pair),
          Number(p.pair),
        ];
        for (const [i, p] of rows.entries()) {
          assert([...p.pair].every((v) => suppliers.includes(+v)));
          assert.equal(p.total, p.factory + p.duty);
          assert.equal(p.last, p.units ? Math.max(...p.deliveries.filter(Boolean)) : null);
          assert.equal(
            p.days,
            p.deliveries.reduce((n, d) => n + (d ?? 0), 0),
          );
          assert(p.deliveries.every((d) => !d || d < +prefix[2]));
          if (i) assert(ordered(score(rows[i - 1]), score(p)));
          assert.doesNotMatch(recommendationReason(result, p, cash, dates), /undefined|NaN|null/);
        }
        if (!best) {
          assert(rows.every((p) => !p.units));
          none++;
        } else {
          assert(best.units > 0);
          assert.equal(best, rows[0]);
          if (best.units < qty[0] + qty[1]) partial++;
        }
        count++;
      }
    if (key === '45507') {
      const target = rankRecorded(ctx, 7, 10, 'origin').best;
      assert.equal(target.eligible, 9);
      assert.equal(target.duty, 0);
      console.log(
        product,
        target.pair,
        cash(target.total),
        'vs',
        cash(rankRecorded(ctx, 7, 10, 'origin').rows.find((p) => p.current).total),
        target.deliveries,
      );
      assert(rankRecorded(ctx, 7, 0, 'cost').best.total <= rankRecorded(ctx, 7, 0, 'origin').best.total);
      assert.equal(
        rankRecorded(ctx, 7, 10, 'early').best.last,
        Math.min(
          ...rankRecorded(ctx, 7, 10, 'early')
            .rows.filter((p) => p.units === 9)
            .map((p) => p.last),
        ),
      );
    }
  }
}
assert.equal(count, 16128);
assert(none > 0 && partial > 0);
console.log(
  'Verified ' +
    count +
    ' rankings, including ' +
    partial +
    ' partial and ' +
    none +
    ' infeasible cases.',
);
