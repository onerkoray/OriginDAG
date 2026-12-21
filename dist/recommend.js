'use strict';
// Presentation ranking only. The browser reads the recorded outcomes, dates
// and costs of the fixed supplier pairs in this showcase.
const priorities = {
  origin: ['eligible', 'total', 'duty', 'last', 'days'],
  cost: ['total', 'eligible', 'duty', 'last', 'days'],
  early: ['last', 'days', 'eligible', 'total', 'duty'],
  duty: ['duty', 'eligible', 'total', 'last', 'days'],
};
const criteria = {
  units: 'Most units delivered on time',
  first: 'Order A on a volume tie',
  eligible: 'Most qualifying units',
  total: 'Lowest total including duty',
  duty: 'Lowest duty',
  last: 'Earliest final delivery',
  days: 'Earliest combined delivery dates',
  current: 'Keep current suppliers on a tie',
  pair: 'Supplier list order',
};
function rankRecorded(ctx, mask, rate, priority) {
  const fields = ['units', 'first', ...priorities[priority], 'current', 'pair'];
  const rows = [];
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 3; b++) {
      if (!(mask & (1 << a)) || !(mask & (1 << b))) continue;
      const p = readScenario(ctx, String(a) + b, rate);
      const deliveries = p.deliveries.filter((d) => d != null);
      p.last = deliveries.length ? Math.max(...deliveries) : null;
      p.days = deliveries.reduce((n, d) => n + d, 0);
      p.first = !!p.orders[0];
      rows.push(p);
    }
  const compare = (a, b) => {
    for (const k of fields) {
      const delta = Number(a[k]) - Number(b[k]);
      if (delta) return ['units', 'first', 'eligible', 'current'].includes(k) ? -delta : delta;
    }
    return 0;
  };
  rows.sort(compare);
  const best = rows[0]?.units ? rows[0] : null;
  return {
    rows,
    fields,
    best,
    reason(other) {
      if (!best || !other) return null;
      return fields.find((k) => other[k] !== best[k]) || null;
    },
  };
}
function planNames(p) {
  return p.trees.map((t, i) => (t.order ? t.vendor : 'Held'));
}
function recommendationReason(result, other, money, dates) {
  const p = result.best;
  if (!p)
    return 'No enabled pair can ship an order by this deadline. Enable a faster supplier or extend the deadline.';
  const criterion = result.reason(other);
  if (!criterion)
    return other ? 'This assignment already ranks first.' : 'Only one supplier pair is enabled.';
  const count = p.eligible - other.eligible;
  const earlier = other.days - p.days;
  switch (criterion) {
    case 'units':
      return 'It delivers ' + p.units + ' units instead of ' + other.units + ' by the deadline.';
    case 'first':
      return 'Both plans ship the same volume. Order A takes priority in this example.';
    case 'eligible':
      return (
        count + ' more ' + (count === 1 ? 'unit passes' : 'units pass') + ' the recorded origin test.'
      );
    case 'total':
      return 'It costs ' + money(other.total - p.total) + ' less including duty for the same orders.';
    case 'duty':
      return 'Import duty falls by ' + money(other.duty - p.duty) + ' on the same orders.';
    case 'last':
      return 'The final shipment arrives on ' + dates[p.last] + ' instead of ' + dates[other.last] + '.';
    case 'days':
      return (
        'The two delivery dates add up to ' +
        earlier +
        ' fewer waiting ' +
        (earlier === 1 ? 'day.' : 'days.')
      );
    case 'current':
      return 'The outcomes tie. Keeping the current suppliers avoids a switch.';
    case 'pair':
      return 'The outcomes tie. Supplier list order breaks the tie.';
  }
}
