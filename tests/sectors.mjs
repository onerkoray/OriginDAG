import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { standalone } from '../scripts/standalone.mjs';

const read = (name) => readFileSync(new URL('../dist/' + name + '.js', import.meta.url), 'utf8');
const data = read('sectors');
assert.equal(
  createHash('sha256').update(data).digest('hex'),
  'fa8a94cf2f65e6bc2f37dfe528c660bef9b68e30434458c3f6dd040dc79c6ba3',
);
const { sectors, calc, rank } = runInNewContext(
  read('trade') + '\n' + data + '\n;({sectors:sectorData,calc:summarizeOrders,rank:orderOptions})',
);
const page = standalone();
assert(page.includes(data.trim()));
const examples = { bike: [79897, 76892], trshirt: [63871, 61871], chocolate: [71084, 68334] };
assert.deepEqual(Object.keys(sectors), Object.keys(examples));
let checks = 0,
  ops = 0;

for (const [id, s] of Object.entries(sectors)) {
  assert(page.includes('data-product="' + id + '"'));
  assert.equal(Object.keys(s.pairs).length, 324);
  assert.equal(Object.keys(s.auto).length, 252);
  for (const [key, rec] of Object.entries(s.pairs)) {
    assert.match(key, /^[345]{2}[45][01][012]{2}$/);
    const [a, b, due, extended, x, y] = [...key].map(Number);
    const used = [0, 0, 0],
      busy = [[], [], []];
    let labor = 0,
      materials = 0,
      units = 0,
      eligible = 0;
    for (const [i, q] of [a, b].entries()) {
      const row = rec[i + 2],
        v = [x, y][i];
      if (!row) continue;
      assert.equal(row[0], v);
      assert.equal(row.length, 4);
      used[v] += q;
      assert(used[v] <= s.cap[v]);
      units += q;
      if (v !== 2) eligible += q;
      materials += q * (s.fixed + s.prices[v]);
      let ready = (1 + v) * 1440;
      for (const [j, [day, start, duration, setup]] of row.slice(1).entries()) {
        const t = day * 1440 + start,
          end = t + duration;
        assert(day + 1 < due && t >= ready, key);
        assert(start >= s.starts[j] && start + duration <= s.starts[j] + s.spans[extended][j]);
        assert.equal(setup, s.setup[j]);
        assert.equal(duration, setup + s.cycle[j] * q);
        assert(busy[j].every(([from, to]) => end <= from || t >= to));
        busy[j].push([t, end]);
        ready = end;
        labor += (j + 2) * duration;
        ops++;
      }
    }
    assert.equal(rec[0], materials);
    assert.equal(rec[1], labor);
    for (const rate of [0, 5, 10, 15]) {
      const o = calc(rec, [a, b], rate, s);
      assert.equal(o.units, units);
      assert.equal(o.eligible, eligible);
      assert.equal(o.duty, (units - eligible) * 100 * rate);
      assert.equal(o.total, materials + labor + o.duty);
      assert.equal(
        o.total,
        o.orders.reduce((n, r) => n + (r?.total ?? 0), 0),
      );
      for (const [i, v] of [x, y].entries()) {
        if (!rec[i + 2]) assert.equal(o.orders[i], null);
        else assert.equal(o.orders[i].pass, v !== 2);
      }
      checks++;
    }
  }
  for (const [key, pair] of Object.entries(s.auto)) {
    assert.match(key, /^[345]{2}[45][01][1-7]$/);
    const prefix = key.slice(0, 4),
      mask = +key[4];
    const enabled = [0, 1, 2].filter((v) => mask & (1 << v));
    const allowed = enabled.flatMap((a) => enabled.map((b) => String(a) + b));
    assert(allowed.includes(pair));
    const record = s.pairs[prefix + pair];
    for (const rate of [0, 5, 10, 15]) {
      const results = rank(prefix, mask, rate, s);
      assert.deepEqual(Array.from(results, (r) => r.pair).sort(), allowed);
      const best = results[0],
        auto = calc(record, [+key[0], +key[1]], rate, s);
      assert.equal(best.units, auto.units);
      assert.equal(!!best.orders[0], !!auto.orders[0]);
      assert(best.total <= auto.total);
      for (const other of results) {
        assert(best.units >= other.units);
        if (best.units !== other.units) continue;
        assert(+!!best.orders[0] >= +!!other.orders[0]);
        if (!!best.orders[0] !== !!other.orders[0]) continue;
        assert(best.total <= other.total);
        assert(auto.factory <= other.factory);
      }
      checks++;
    }
  }
  assert.equal(s.auto['45507'], '12');
  for (const [i, pair] of ['12', '10'].entries()) {
    const record = s.pairs['4550' + pair];
    const o = calc(record, [4, 5], 10, s);
    assert.equal(o.eligible, i ? 9 : 4);
    assert.equal(o.total, examples[id][i]);
    assert.equal(o.duty, i ? 0 : 5000);
    assert(record[3].slice(1).every((slot) => slot[0] === (i ? 1 : 3)));
  }
}
assert.equal(checks, 6912);
console.log(
  'Verified ' +
    checks +
    ' additional plan/rate combinations and ' +
    ops +
    ' recorded operations across three sectors.',
);
