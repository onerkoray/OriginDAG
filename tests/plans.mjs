// Verify recorded public outputs. No engine, search or planning library is required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const raw = readFileSync(new URL('../dist/plans.js', import.meta.url), 'utf8');
assert.equal(
  createHash('sha256').update(raw).digest('hex'),
  'f14b888a866d2680bc4e5d9bd748e7acdd72f4fa9eebe7f7b27ab3a95e5c455a',
);
const plans = JSON.parse(raw.split('const motorPlans=')[1].trim().slice(0, -1));
assert.equal(Object.keys(plans).length, 252);
let ops = 0;
for (const [key, record] of Object.entries(plans)) {
  assert.match(key, /^[345][345][45][01][1-7]$/);
  const [a, b, due, mode, mask] = Array.from(key, Number);
  const rows = record.slice(2),
    used = [0, 0, 0];
  let materials = 0,
    shifts = 0;
  for (const [i, row] of rows.entries()) {
    if (!row) continue;
    assert.equal(row.length, 4);
    const n = [a, b][i],
      v = row[0];
    assert(mask & (1 << v));
    used[v] += 4 * n;
    materials += n * (4 * [240, 170, 115][v] + 1200);
    let ready = (v + 1) * 1440;
    for (const [j, [day, start, len, setup]] of row.slice(1).entries()) {
      const open = [480, 630, 780][j],
        available = [
          [70, 75, 110],
          [140, 145, 220],
        ][mode][j];
      assert.equal(setup, [15, 10, 20][j]);
      assert.equal(len, setup + n * [10, 12, 18][j]);
      assert(day * 1440 + start >= ready && day + 1 < due && day <= 3, key);
      assert(start >= open && start + len <= open + available, key);
      if (i && rows[0]) {
        const [d, t, l] = rows[0][j + 1];
        assert(day !== d || t + l <= start || start + len <= t, key);
      }
      ready = day * 1440 + start + len;
      shifts += len * [2, 3, 4][j];
      ops++;
    }
  }
  used.forEach((n, i) => assert(n <= [40, 24, 20][i]));
  assert.equal(materials, record[0], key);
  assert.equal(shifts, record[1], key);
  const full = plans[key.slice(0, 4) + '7'];
  const volume = (r) => (r[2] ? a : 0) + (r[3] ? b : 0);
  assert.equal(volume(full), a + b);
  if (volume(record) === a + b) assert(full[0] + full[1] <= materials + shifts, key);
}
for (const [key, cost] of Object.entries({ 45507: 17252, 45407: 19472, 33412: 12328, 45504: 9080 })) {
  assert.equal(plans[key][0] + plans[key][1], cost);
}
console.log('Verified 252 recorded plans and ' + ops + ' operations.');
