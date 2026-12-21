import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';
const read = (name) => readFileSync(new URL('../dist/' + name + '.js', import.meta.url), 'utf8');
const code = read('trade');
assert.equal(
  createHash('sha256').update(code).digest('hex'),
  '1e7ed7eb2c62b3fa0d3c0a348a6616604511d24324dc924667223c92af8b467a',
);
const { pairs, profiles, plans, calc, rank } = runInNewContext(
  read('plans') +
    '\n' +
    code +
    '\n;({pairs,profiles,plans:motorPlans,calc:summarizeOrders,rank:orderOptions})',
);
assert.equal(Object.keys(pairs).length, 324);
assert.equal(Object.keys(plans).length, 252);
let count = 0,
  ops = 0;
for (const [key, row] of Object.entries({ ...plans, ...pairs })) {
  assert.match(key, /^[345][345][45][01](?:[1-7]|[012]{2})$/);
  const [a, b, due, shift] = Array.from(key, Number);
  const q = [a, b],
    used = [0, 0, 0];
  const slots = new Map();
  for (const [i, route] of row.slice(2).entries()) {
    if (!route) continue;
    const [v, ...bars] = route;
    if (key.length === 6) assert.equal(v, +key[i + 4]);
    used[v] += 4 * q[i];
    assert.equal(bars.length, 3);
    let ready = (v + 1) * 1440;
    for (const [j, [day, t, len, setup]] of bars.entries()) {
      const from = [480, 630, 780][j];
      assert(
        t >= from &&
          t + len <=
            from +
              [
                [70, 75, 110],
                [140, 145, 220],
              ][shift][j],
      );
      assert(day * 1440 + t >= ready && day + 1 < due);
      assert.equal(setup, [15, 10, 20][j]);
      assert.equal(len, setup + q[i] * [10, 12, 18][j]);
      const lane = j + '-' + day;
      if (slots.has(lane)) {
        const [x, y] = slots.get(lane);
        assert(x >= t + len || y <= t);
      }
      slots.set(lane, [t, t + len]);
      ready = day * 1440 + t + len;
      ops++;
    }
  }
  used.forEach((n, i) => assert(n <= [40, 24, 20][i]));
  for (const rate of [0, 5, 10, 15]) {
    const s = calc(row, q, rate);
    let eligible = 0,
      units = 0,
      duty = 0,
      materials = 0,
      labor = 0;
    for (let i = 0; i < 2; i++) {
      if (!row[i + 2]) {
        assert.equal(s.orders[i], null);
        continue;
      }
      const v = row[i + 2][0],
        n = q[i],
        o = s.orders[i];
      assert.equal(o.pass, v !== 2);
      assert.equal(profiles[v].counted, v === 2 ? 3100 : 0);
      units += n;
      eligible += v === 2 ? 0 : n;
      const charge = v === 2 ? n * rate * 60 : 0;
      const mat = n * [5260, 4980, 4760][v],
        shiftCost = 140 + n * 128;
      duty += charge;
      materials += mat;
      labor += shiftCost;
      assert.equal(o.duty, charge);
      assert.equal(o.total, charge + mat + shiftCost);
    }
    assert.equal(s.units, units);
    assert.equal(s.eligible, eligible);
    assert.equal(s.duty, duty);
    assert.equal(s.materials, materials);
    assert.equal(s.factory, materials + labor);
    assert.equal(s.total, s.factory + duty);
    if (key.length === 5) {
      const candidates = rank(key.slice(0, 4), +key[4], rate);
      assert.equal(candidates[0].units, units);
      assert(candidates[0].total <= s.total, key);
      if (rate === 0) assert.equal(candidates[0].total, s.total);
    }
    count++;
  }
}
const example = calc(plans['45507'], [4, 5], 10);
assert.equal(example.total, 48152);
assert.equal(example.duty, 3000);
assert.equal(example.eligible, 4);
const switched = calc(pairs['455010'], [4, 5], 10);
assert.equal(switched.total, 47652);
assert.equal(switched.eligible, 9);
assert.equal(switched.duty, 0);
assert.equal(pairs['455010'][3][1][0], 1);
assert.equal(plans['45507'][3][1][0], 3);
assert.equal(rank('4550', 7, 10)[0].total, 47372);
assert.equal(calc(plans['45507'], [4, 5], 5).total, 46652);
assert.equal(rank('4550', 7, 5)[0].pair, '21');
assert.equal(rank('4550', 7, 5)[0].total, 46572);
console.log('Verified ' + count + ' plan/rate combinations and ' + ops + ' scheduled operations.');
