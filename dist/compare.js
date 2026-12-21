'use strict';
// Both columns share the same calendar, quantities and rate. Reuse the exact
// active schedule when a column matches it, including local bar edits.
function readScenario(ctx, pair, rate) {
  const { product, spec, qty, prefix, active } = ctx;
  const current = pair === active.pair;
  const record = current ? active.record : spec.pairs[prefix + pair];
  const summary = summarizeOrders(record, qty, rate, spec);
  const stages = qty.map((_, i) => {
    if (!record[i + 2]) return [];
    return record[i + 2].slice(1).map(([d, start, len, setup], line) => {
      const edit = current && active.slots.find((s) => s.i === i && s.line === line);
      return edit
        ? { d: edit.d, start: edit.start, len: edit.len, setup: edit.setup }
        : { d, start, len, setup };
    });
  });
  const deliveries = stages.map((row) => (row.length ? row[2].d + 1 : null));
  const trees = qty.map((n, i) => orderTree(product, spec, +pair[i], n, summary.orders[i]));
  return {
    ...summary,
    pair,
    rate,
    stages,
    trees,
    deliveries,
    shifts: record[1],
    current,
    edited: current && active.edited,
  };
}

function scenarioDifference(left, right) {
  const comparable = left.orders.every((o, i) => !!o === !!right.orders[i]) && left.units > 0;
  const delta = {};
  for (const key of ['eligible', 'units', 'materials', 'shifts', 'factory', 'duty', 'total'])
    delta[key] = right[key] - left[key];
  const orders = left.trees.map((tree, i) => {
    const other = right.trees[i];
    const changed = tree.leaves
      .filter((n, j) => {
        const m = other.leaves[j];
        return (
          n.vendor !== m.vendor ||
          n.place !== m.place ||
          n.price !== m.price ||
          n.state !== m.state ||
          n.amount !== m.amount
        );
      })
      .map((n) => n.id);
    const both = !!tree.order && !!other.order;
    const stageDelta = tree.stages.map((_, j) => {
      if (!both) return null;
      const a = left.stages[i][j],
        b = right.stages[i][j];
      return (b.d - a.d) * 1440 + b.start - a.start;
    });
    return {
      changed,
      stageDelta,
      delivery: both ? right.deliveries[i] - left.deliveries[i] : null,
      counted: both ? other.root.amount - tree.root.amount : null,
      materials: both ? other.order.materials - tree.order.materials : null,
    };
  });
  return { comparable, delta, orders };
}
function scenarioCSV(ctx, plans, comparison) {
  const { spec, qty, prefix } = ctx;
  const price = (n) => (n / 100).toFixed(2);
  const day = (n) => (n ? '2026-06-' + (15 + n) : '');
  const clock = (m) =>
    String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const rows = [
    [
      'OriginDAG',
      'Illustrative supplier comparison',
      spec.title,
      'HS ' + spec.hs,
      spec.route,
      spec.agreement,
      '2026-06-18',
    ],
    [
      'Order A',
      qty[0],
      'Order B',
      qty[1],
      'Due',
      day(+prefix[2] - 1),
      +prefix[3] ? 'Extended' : 'Standard',
      'MFN percent',
      plans[0].rate,
    ],
    [
      'Plan',
      'A',
      'B',
      'Scheduled',
      'Pass',
      'Materials EUR',
      'Shifts EUR',
      'Factory EUR',
      'Duty EUR',
      'Total EUR',
      'Calendar',
    ],
  ];
  const metrics = (p) => [
    p.units,
    p.eligible,
    ...['materials', 'shifts', 'factory', 'duty', 'total'].map((k) => price(p[k])),
  ];
  plans.forEach((p, k) =>
    rows.push([k + 1, ...p.trees.map((t) => t.vendor), ...metrics(p), p.edited ? 'Edited' : 'Recorded']),
  );
  rows.push([
    'Plan 2 minus 1',
    '',
    '',
    ...metrics(comparison.delta),
    comparison.comparable ? 'Same shipments' : 'Different or empty shipments. No savings comparison.',
  ]);
  rows.push(
    [],
    [
      'Plan',
      'Order',
      'Supplier',
      'Origin',
      'Counted EUR per unit',
      'Duty EUR',
      'Order total EUR',
      'Delivery',
      'Delivery change days (2 minus 1)',
      'Recorded case explanation',
    ],
  );
  plans.forEach((p, k) =>
    p.trees.forEach((t, i) =>
      rows.push([
        k + 1,
        'AB'[i],
        t.vendor,
        t.root.state,
        t.order ? price(t.root.amount) : '',
        t.order ? price(t.order.duty) : '',
        t.order ? price(t.order.total) : '',
        day(p.deliveries[i]),
        comparison.orders[i].delivery ?? '',
        t.order ? t.root.info : 'Held',
      ]),
    ),
  );
  rows.push(
    [],
    [
      'Plan',
      'Order',
      'Input',
      'Source',
      'HS',
      'Input status',
      'Requested',
      'Unit',
      'Booked EUR',
      'Counted EUR per unit',
      'Input changed',
    ],
  );
  plans.forEach((p, k) =>
    p.trees.forEach((t, i) =>
      t.leaves.forEach((n) =>
        rows.push([
          k + 1,
          'AB'[i],
          n.name,
          n.place,
          'HS ' + n.hs,
          n.state,
          t.q * (n.grams || n.count),
          n.grams ? 'g' : 'pcs',
          t.order ? price(t.q * n.price * n.count) : '',
          t.order ? price(n.amount) : '',
          comparison.orders[i].changed.includes(n.id) ? 'Yes' : 'No',
        ]),
      ),
    ),
  );
  rows.push(
    [],
    ['Plan', 'Order', 'Operation', 'Day', 'Start', 'End', 'Setup min', 'Start change min (2 minus 1)'],
  );
  plans.forEach((p, k) =>
    p.stages.forEach((ops, i) =>
      ops.forEach((s, j) =>
        rows.push([
          k + 1,
          'AB'[i],
          spec.lines[j],
          day(s.d),
          clock(s.start),
          clock(s.start + s.len),
          s.setup,
          comparison.orders[i].stageDelta[j] ?? '',
        ]),
      ),
    ),
  );
  return rows
    .map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))
    .join('\r\n');
}
