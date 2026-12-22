'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const catalog = {
    motor: {
      title: 'Electric motors',
      unit: 'motor',
      plural: 'motors',
      hs: '850110',
      route: 'TR → GB',
      agreement: 'Türkiye–UK FTA',
      value: 6000,
      material: 'kit',
      label: 'Steel kit',
      names: ['Atlas', 'Delta', 'Nova'],
      cap: [40, 24, 20],
      prices: [4060, 3780, 3560],
      fixed: 1200,
      starts: [480, 630, 780],
      spans: [
        [70, 75, 110],
        [140, 145, 220],
      ],
      lines: ['Core press', 'Winding', 'Assembly'],
      output: ['cores', 'stators', 'motors'],
      usage: 4,
      profiles,
      pairs,
      recipe:
        'Each kit includes four steel units and a €31 unfinished motor. The meters show steel capacity. Two €6 wire units complete the material cost per motor.',
      reasons: [
        'This kit has originating evidence. The core and stator qualify. No non-originating value reaches the final motor test.',
        'This British kit is treated as originating in the recorded case. The core and stator qualify and the final motor passes.',
        'The core and stator qualify. The €31 non-originating unfinished motor shares heading 8501 with the output and exceeds half the €60 ex-works price. Both alternatives fail.',
      ],
    },
    bike: {
      ...sectorData.bike,
      title: 'Road bicycles',
      unit: 'bike',
      plural: 'bikes',
      hs: '871200',
      route: 'GB → EU',
      agreement: 'EU–UK TCA',
      value: 10000,
      material: 'frame',
      label: 'Frame',
      lines: ['Wheel builds', 'Assembly', 'Brake test'],
      output: ['wheel sets', 'bikes', 'bikes'],
      usage: 1,
      recipe:
        'Each bicycle uses one frame, two wheel sets of inputs (€8 steel and €5 hub per wheel) and a €10 drive. Each frame supplier ships a complete kit with the common parts. The meters count frames.',
      reasons: [
        'The British frame carries originating evidence. Both wheels independently qualify, so their steel does not enter the final value test.',
        'The German frame is treated as originating in this case. Each qualifying wheel absorbs its steel. The frame price does not count toward the non-originating limit.',
        'The €45.01 Taiwanese frame is non-originating. The two wheels qualify separately. At €45.01 out of €100, the bicycle misses the inclusive 45% limit by one cent.',
      ],
    },
    trshirt: {
      ...sectorData.trshirt,
      title: 'Cotton T-shirts',
      unit: 'shirt',
      plural: 'shirts',
      hs: '610910',
      route: 'TR → CH',
      agreement: 'Revised PEM',
      value: 10000,
      material: 'panel set',
      label: 'Jersey fabric',
      lines: ['Cutting', 'Stitching', 'Pressing'],
      output: ['panel sets', 'shirts', 'shirts'],
      usage: 1,
      recipe:
        'One fabric allocation covers a cotton T-shirt. The fabric is cut and the panels are joined in Türkiye. Pressing is a finishing step on the calendar. The meters count garment allocations.',
      reasons: [
        'This Turkish jersey is declared originating. Cutting and joining the panels in Türkiye passes the recorded textile test.',
        'The EU jersey is backed by a supplier declaration in this historical Türkiye–Switzerland case. The processing test passes with that evidence.',
        'The Chinese jersey is non-originating. Cutting and joining alone do not satisfy the recorded textile process condition. The €63 fabric also exceeds the €15 tolerance in this example.',
      ],
    },
    chocolate: {
      ...sectorData.chocolate,
      title: 'Chocolate · 1 kg batches',
      unit: 'batch',
      plural: 'batches',
      hs: '180632',
      route: 'GB → EU',
      agreement: 'EU–UK TCA',
      value: 10000,
      material: 'portion',
      label: 'Sugar · 410 g',
      lines: ['Mixing', 'Tempering', 'Moulding'],
      output: ['batches', 'batches', 'batches'],
      usage: 1,
      recipe:
        'One 1 kg batch uses a 410 g sugar portion, 150 g of milk (€16) and 440 g of cocoa (€24). Milk evidence stays fixed. Supplier capacity counts portions. The separate weight example below uses its own recipe.',
      reasons: [
        'The British sugar has originating status in this sample. None of the 410 g counts toward the non-originating sugar limit. The milk evidence and heading change also pass.',
        'French sugar is treated as originating in this example. No sugar counts toward the limits. The remaining €24 of non-originating material is cocoa.',
        'The Brazilian sugar is non-originating. Its 410 g share is 41% of the batch. Its €31 price is 31% of the ex-works value. Both the 40% weight route and the 30% value route fail.',
      ],
    },
  };

  let spec, product, names, caps, lines, starts, spans, inputProfiles;
  const dates = ['Mon 15', 'Tue 16', 'Wed 17', 'Thu 18', 'Fri 19'];
  const letters = ['A', 'B'],
    days = [1, 2, 3];
  const euros = (c) => '€' + (c / 100).toFixed(2);
  const time = (m) =>
    String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const ids = ['qtyA', 'qtyB', 'deadline', 'shift'];
  let qty,
    due,
    shift,
    mask,
    selected,
    day = 0,
    slots,
    history = [],
    record,
    drag;
  const key = (m) => qty.join('') + due + shift + m;
  const sum = (a) => a.reduce((p, n) => p + n, 0);
  const vendorNames = (m) => names.filter((n, i) => m & (1 << i)).join(' + ');
  const delivery = (i) => slots.find((s) => s.i === i && s.line === 2)?.d + 1;
  let rate = 10,
    manual = '',
    summary,
    delta = '',
    picked = [];
  const prefix = () => key(mask).slice(0, 4);
  const options = (m = mask) => orderOptions(prefix(), m, rate, spec);
  const activeSuppliers = () => [0, 1, 2].filter((v) => mask & (1 << v));
  const status = (o) => (!o ? 'Held' : o.pass ? 'Pass' : 'Fail');
  const smallTree = matchMedia('(max-width: 650px)');
  let treeOrder = 1,
    part = '',
    view = 'tree';
  const treeFor = (i) => orderTree(product, spec, picked[i], qty[i], summary.orders[i]);
  const focusTree = (i, id = '') => {
    treeOrder = i;
    part = id;
  };
  function inspectTree() {
    const i = treeOrder,
      tree = treeFor(i),
      { root, order, q } = tree;
    const n =
      tree.nodes.find((x) => x.id === part && (view === 'tree' || x.kind === 'input')) ||
      tree.nodes.find((x) => x.id === tree.primary);
    part = n.id;
    for (const b of $('billOrders').children) {
      const j = +b.dataset.bill;
      b.setAttribute('aria-pressed', String(i === j));
      b.querySelector('span').textContent = names[picked[j]];
      b.setAttribute('aria-label', 'Inspect order ' + letters[j] + ' with ' + names[picked[j]]);
    }
    for (const b of $('billViews').children)
      b.setAttribute('aria-pressed', String(view === b.dataset.mode));
    $('billCanvas').innerHTML =
      view === 'tree'
        ? bomDiagram(tree, part, demoIcons, euros, smallTree.matches)
        : materialTable(tree, part, euros);
    $('billLegend').innerHTML =
      view === 'tree'
        ? '<span>Per ' +
          spec.unit +
          '</span><span class="yes">Originating / pass</span><span class="no">Non-originating / fail</span>'
        : '<span>Order ' +
          letters[i] +
          ' · ' +
          q +
          ' ' +
          spec.plural +
          ' · purchased inputs only</span>';
    const material = n.kind === 'input';
    const lot = material
      ? (n.grams ? n.grams * q + ' g' : n.count * q + ' × ' + euros(n.price)) +
        (order ? ' = ' + euros(n.count * q * n.price) : ' requested')
      : '';
    const amount = material && order ? euros(n.amount) + ' counted per ' + spec.unit : '';
    const decision = order
      ? root.info
      : 'This order is on hold. The diagram shows proposed inputs only. No origin decision, duty or cost is booked.';
    const nodeInfo =
      n.kind === 'output'
        ? ''
        : order || n.kind === 'process'
          ? n.info
          : material
            ? 'Proposed input only. The listed price is for reference.'
            : 'No operations scheduled.';
    const charge = order
      ? euros(root.amount) + ' / ' + euros(spec.value) + ' · ' + euros(order.duty) + ' duty'
      : 'No shipment';
    const tone = (t) =>
      ['Fail', 'Non-originating'].includes(t)
        ? 'extra'
        : ['Originating', 'Pass'].includes(t)
          ? 'saving'
          : '';
    $('billDetails').innerHTML =
      `<div class="partHeading"><strong>${n.name} ${n.vendor ? '· ' + n.vendor : ''}</strong><b class="${tone(n.state)}">${n.state}</b></div>
    <small>${n.place}${n.hs ? ' · HS ' + n.hs : ''}${lot ? ' · ' + lot : ''}</small>
    ${nodeInfo ? '<p>' + nodeInfo + '</p>' : ''}
    ${amount ? '<small>' + amount + '</small>' : ''}
    <div class="partDecision"><div class="partHeading"><strong>Order ${letters[i]} · ${q} ${spec.plural}</strong><b class="${tone(root.state)}">${root.state}</b></div>
    <p>${decision}</p><small>${order ? 'Non-originating value per ' + spec.unit + '<br>' : ''}${charge}</small></div>`;
    $('billSteps').innerHTML = tree.stages
      .map((title, line) => {
        const s = slots.find((x) => x.i === i && x.line === line);
        return `<button data-jump="${line}" ${s ? '' : 'disabled'} aria-label="Show order ${letters[i]} ${title} on Gantt" class="${line === n.line ? 'related' : ''}"><b>${title} <span>↘</span></b><small>${s ? dates[s.d] + ' · ' + time(s.start) : 'Held'}</small></button>`;
      })
      .join('');
  }
  $('billOrders').onclick = (e) => {
    const b = e.target.closest('[data-bill]');
    if (!b) return;
    focusTree(+b.dataset.bill, part);
    const current = slots.find((s) => s.id === selected);
    const op = slots.find((s) => s.i === treeOrder && s.line === (current?.line ?? 0));
    if (op) {
      selected = op.id;
      if (day) day = op.d;
      paint();
    } else inspectTree();
  };
  $('billViews').onclick = (e) => {
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    view = b.dataset.mode;
    inspectTree();
  };
  $('billCanvas').onclick = (e) => {
    const b = e.target.closest('[data-part-id]');
    if (!b) return;
    part = b.dataset.partId;
    inspectTree();
    $('billCanvas').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  };
  $('billSteps').onclick = (e) => {
    const b = e.target.closest('[data-jump]');
    if (!b) return;
    const op = slots.find((s) => s.i === treeOrder && s.line === +b.dataset.jump);
    if (!op) return;
    if (day) day = op.d;
    selected = op.id;
    paint();
    const bar = $('schedule').querySelector('[data-op="' + op.id + '"]');
    bar.focus({ preventScroll: true });
    bar.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
  smallTree.addEventListener('change', () => inspectTree());

  function refresh(before) {
    summary = summarizeOrders(record, qty, rate, spec);
    delta = '';
    if (before) {
      const amount = summary.total - before.total;
      delta =
        before.units !== summary.units
          ? before.units + ' → ' + summary.units + ' scheduled · volume changed'
          : amount === 0
            ? 'Same total cost'
            : (amount > 0 ? '+' : '−') + euros(Math.abs(amount)) + ' vs previous plan';
    }
    $('change').textContent = delta;
    $('change').className =
      before && before.units === summary.units
        ? before.total > summary.total
          ? 'saving'
          : before.total < summary.total
            ? 'extra'
            : ''
        : '';
  }
  function load(k, msg = '', pair = '', compare = true) {
    const before = summary;
    [qty, due, shift, mask] = [[+k[0], +k[1]], +k[2], +k[3], +k[4]];
    ids.forEach((id, i) => ($(id).value = k[i]));
    manual = pair;
    const route = pair || spec.auto?.[k];
    record = route ? spec.pairs[k.slice(0, 4) + route] : motorPlans[k];
    picked = pair
      ? Array.from(pair, Number)
      : [0, 1].map((i) => record[i + 2]?.[0] ?? activeSuppliers()[0]);
    slots = [];
    history = [];
    drag = null;
    for (const i of [0, 1]) {
      const row = record[i + 2];
      if (row)
        row
          .slice(1)
          .forEach(([d, start, len, setup], line) =>
            slots.push({ id: i * 3 + line, i, line, d, start, len, setup, v: row[0] }),
          );
    }
    selected = (slots.find((s) => s.i === treeOrder) ?? slots[0])?.id;
    day = 0;
    for (const b of document.querySelectorAll('[data-scene]'))
      b.setAttribute('aria-pressed', String(k === b.dataset.scene && !pair));
    refresh(compare ? before : null);
    vendors();
    totals();
    paint(msg);
  }
  function vendors() {
    $('vendors').innerHTML = names
      .map((name, i) => {
        const used = sum(qty.map((q, j) => (record[j + 2]?.[0] === i ? q * spec.usage : 0))),
          enabled = mask & (1 << i);
        return (
          '<label class="vendor"><input type="checkbox" ' +
          (enabled ? 'checked' : '') +
          ' aria-label="Enable ' +
          name +
          '" data-v="' +
          i +
          '"><span><b>' +
          name +
          ' · ' +
          inputProfiles[i].source +
          '</b><small>' +
          euros(spec.prices[i]) +
          ' / ' +
          spec.material +
          ' · ' +
          (i + 1) +
          (i ? ' days' : ' day') +
          '</small></span><span class="used">' +
          (enabled ? used + ' / ' + caps[i] : 'Off') +
          '<i><em style="width:' +
          (100 * used) / caps[i] +
          '%"></em></i></span></label>'
        );
      })
      .join('');
    const best = options(7)[0],
      available = options()[0],
      n = summary.units;
    let note =
      n < sum(qty)
        ? sum(qty) -
          n +
          ' on hold. ' +
          (due === 4 && picked.includes(2)
            ? names[2] + ' arrives too late.'
            : 'Check supplier and shift capacity.')
        : 'All orders fit the deadline.';
    if (n === best.units && summary.orders.every((o, i) => !!o === !!best.orders[i]) && n > 0)
      note +=
        summary.total > best.total
          ? ' Save ' + euros(summary.total - best.total) + ' including duty.'
          : ' Lowest total among the recorded pairs.';
    else if (n < best.units) note += ' Compare all to recover ' + (best.units - n) + ' units.';
    const expand = available.units < best.units || available.total > best.total;
    $('optimize').textContent = expand ? 'Optimize across all suppliers' : 'Minimize total incl. duty';
    $('impact').textContent = note;
    $('factory').disabled = !manual;
  }
  function totals() {
    const { units: n, eligible, duty, total, materials, factory } = summary;
    const data = [
      [
        'Scheduled',
        n + ' / ' + sum(qty),
        n === sum(qty) ? 'All orders on time' : sum(qty) - n + ' on hold',
      ],
      [
        'Origin pass',
        n ? eligible + ' / ' + n : '—',
        n ? n - eligible + ' non-qualifying' : 'No shipment',
      ],
      ['Factory cost', euros(factory), 'Before duty'],
      ['Import duty', euros(duty), rate + '% MFN · 0% pref.'],
      [
        'Total incl. duty',
        euros(total),
        n ? euros(Math.round(total / n)) + ' / ' + spec.unit : 'No shipment',
      ],
    ];
    $('indicators').innerHTML = data
      .map(
        ([l, v, note], i) =>
          '<div><small>' +
          l +
          '</small><strong class="' +
          (i === 1 && n ? (eligible === n ? 'saving' : 'extra') : i === 4 ? 'accent' : '') +
          '">' +
          v +
          '</strong><span>' +
          note +
          '</span></div>',
      )
      .join('');
    $('trades').innerHTML = summary.orders
      .map((o, i) => {
        const l = letters[i];
        return (
          '<div class="traderow order' +
          i +
          '"><b><i class="dot"></i>Order ' +
          l +
          ' <small>× ' +
          qty[i] +
          '</small></b>' +
          '<select data-order="' +
          i +
          '" aria-label="Supplier for order ' +
          l +
          '">' +
          names
            .map(
              (name, j) =>
                '<option value="' +
                j +
                '" ' +
                (picked[i] === j ? 'selected' : '') +
                '>' +
                name +
                ' · ' +
                inputProfiles[j].source +
                '</option>',
            )
            .join('') +
          '</select>' +
          '<span class="resultFlag ' +
          (o ? (o.pass ? 'saving' : 'extra') : '') +
          '">' +
          (o ? (o.pass ? '✓ Pass' : '× Fail') : 'On hold') +
          '</span>' +
          '<span class="dutyCell">' +
          (o ? euros(o.duty) + ' duty' : 'No shipment') +
          '</span>' +
          '<span class="rowMoney">' +
          (o ? euros(o.total) : '—') +
          '</span>' +
          '<button data-trace="' +
          i +
          '" aria-label="Origin details for order ' +
          l +
          '">Details ↗</button></div>'
        );
      })
      .join('');
    $('breakdown').textContent =
      euros(materials) + ' materials + ' + euros(record[1]) + ' shifts + ' + euros(duty) + ' duty';
  }
  function showOrigin(i) {
    focusTree(i);
    inspectTree();
    const o = summary.orders[i],
      v = picked[i],
      p = inputProfiles[v];
    $('whyTitle').textContent = 'Order ' + letters[i] + ' · ' + names[v];
    const parts = [
      ['Source', p.source + ' · ' + (v + 1) + (v ? ' days' : ' day')],
      ['Product', spec.title + ' · HS ' + spec.hs],
      ['Quantity', qty[i] + ' ' + spec.plural],
    ];
    if (o)
      parts.push(
        [spec.label + ' per ' + spec.unit, euros(spec.prices[v])],
        ['Non-originating value', euros(p.counted) + ' / ' + euros(spec.value)],
        ['Recorded origin test', status(o) + ' · ' + ((p.counted * 100) / spec.value).toFixed(2) + '%'],
        ['Materials + shifts', euros(o.materials) + ' + ' + euros(o.shifts)],
        [
          'Import duty',
          o.count + ' × ' + euros(spec.value) + ' × ' + (o.pass ? 0 : rate) + '% = ' + euros(o.duty),
        ],
        ['Order total', euros(o.total)],
        ['Delivery', dates[delivery(i)] + ' Jun'],
      );
    const explanation = !o
      ? 'This order is held. No origin result or duty is booked. Check the deadline, line capacity and available supply.'
      : spec.reasons[v];
    $('whyBody').innerHTML =
      '<p>' +
      spec.agreement +
      ' · ' +
      spec.route +
      ' · 18 Jun 2026</p><dl>' +
      parts.map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>').join('') +
      '</dl><p>' +
      explanation +
      '</p><p>Illustrative rates and classification. ' +
      euros(spec.value) +
      ' customs value per unit. No VAT, freight or other charges. No customs ruling.</p>';
    $('whyOrigin').showModal();
  }
  $('whyClose').onclick = () => $('whyOrigin').close();
  $('trades').onclick = (e) => {
    const b = e.target.closest('[data-trace]');
    if (b) showOrigin(+b.dataset.trace);
  };
  $('trades').onchange = (e) => {
    const i = +e.target.dataset.order,
      v = +e.target.value;
    focusTree(i);
    picked[i] = v;
    load(
      key(mask | (1 << v)),
      'Supplier selected. The schedule and order costs have been updated.',
      picked.join(''),
    );
    if (record[i + 2]) select(i * 3, true);
    $('trades')
      .querySelector('[data-order="' + i + '"]')
      .focus({ preventScroll: true });
  };
  $('rate').onchange = (e) => {
    rate = +e.target.value;
    refresh(summary);
    vendors();
    totals();
    inspectTree();
    rankForDisplay();
    say(
      'Illustrative duty changed. The current supplier assignments and production times are unchanged.',
    );
  };
  function cell(s, offset, span) {
    const label = letters[s.i] + '<em> · ' + s.len + 'm</em>',
      desc =
        'Order ' +
        letters[s.i] +
        ', ' +
        lines[s.line] +
        ', ' +
        dates[s.d] +
        ', ' +
        time(s.start) +
        '–' +
        time(s.start + s.len) +
        ', ' +
        s.setup +
        ' min setup';
    return (
      '<button class="op order' +
      s.i +
      '" data-op="' +
      s.id +
      '" aria-label="' +
      desc +
      '" title="' +
      desc +
      '" aria-pressed="' +
      (s.id === selected) +
      '" style="left:' +
      (100 * (s.start - offset)) / span +
      '%;width:' +
      (100 * s.len) / span +
      '%"><i style="width:' +
      (100 * s.setup) / s.len +
      '%"></i><span>' +
      label +
      '</span></button>'
    );
  }
  function timeline() {
    $('scale').textContent = day ? 'Local time' : 'Each cell = one shift';
    for (const b of $('zoom').children)
      b.setAttribute('aria-pressed', String(+b.dataset.view === Number(!!day)));
    let html =
      '<div class="axis"><div>June 2026</div>' +
      days
        .map(
          (d) =>
            '<button data-day="' + d + '" aria-pressed="' + (d === day) + '">' + dates[d] + '</button>',
        )
        .join('') +
      '</div>';
    if (!day) {
      html += '<div class="lane incoming"><div><b>Arrival</b><small>' + spec.label + '</small></div>';
      for (const d of days) {
        const arrivals = letters
          .map((l, i) =>
            record[i + 2] && picked[i] + 1 === d
              ? '<button class="order' +
                i +
                '" data-arrival="' +
                i +
                '" aria-label="Review supplier for order ' +
                l +
                '">' +
                l +
                '<span> · ' +
                names[picked[i]] +
                '</span></button>'
              : '',
          )
          .join('');
        html += '<div class="slot">' + arrivals + '</div>';
      }
      html += '</div>';
    }
    if (day)
      html +=
        '<div class="ticks"><span></span><div>' +
        ['08:00', '11:00', '14:00', '17:00'].map((t) => '<span>' + t + '</span>').join('') +
        '</div></div>';
    for (let line = 0; line < 3; line++) {
      const from = starts[line],
        span = spans[shift][line];
      html +=
        '<div class="lane"><div><b>' +
        lines[line] +
        '</b><small>' +
        time(from) +
        '–' +
        time(from + span) +
        '</small></div>';
      for (const d of day ? [day] : days) {
        const closed = d >= due - 1;
        const ops = slots.filter((s) => s.line === line && s.d === d);
        html +=
          '<div data-line="' +
          line +
          '" data-date="' +
          d +
          '" class="slot ' +
          (closed ? 'closed' : '') +
          '">' +
          (day
            ? '<div class="window" style="left:' +
              (100 * (from - 480)) / 540 +
              '%;width:' +
              (100 * span) / 540 +
              '%"></div>'
            : '') +
          ops.map((s) => cell(s, day ? 480 : from, day ? 540 : span)).join('') +
          (!ops.length ? '<small>' + (closed ? 'Transit' : 'Open') + '</small>' : '') +
          '</div>';
      }
      html += '</div>';
    }
    html +=
      '<div class="deliveries">' +
      letters
        .map(
          (l, i) =>
            '<div class="order' +
            i +
            '"><b>' +
            l +
            '</b> ' +
            (record[i + 2] ? names[record[i + 2][0]] + ' → ' + dates[delivery(i)] + ' Jun' : 'On hold') +
            '</div>',
        )
        .join('') +
      '</div>';
    $('schedule').innerHTML = html;
  }
  function inspector() {
    const s = slots.find((t) => t.id === selected);
    $('edit').innerHTML = s
      ? '<div class="opInfo"><b>Order ' +
        letters[s.i] +
        ' · ' +
        lines[s.line] +
        '</b><span>' +
        dates[s.d] +
        ' · ' +
        time(s.start) +
        '–' +
        time(s.start + s.len) +
        '</span><small>' +
        s.setup +
        ' min setup + ' +
        (s.len - s.setup) +
        ' min run · ' +
        (product === 'motor' && s.line === 0 ? qty[s.i] * 2 : qty[s.i]) +
        ' ' +
        spec.output[s.line] +
        '</small></div><div class="move"><select aria-label="Move operation to day" id="moveDay">' +
        days
          .map(
            (d) =>
              '<option value="' +
              d +
              '" ' +
              (d === s.d ? 'selected' : '') +
              '>' +
              dates[d] +
              '</option>',
          )
          .join('') +
        '</select><button data-step="-5" aria-label="Move five minutes earlier">−5m</button><button data-step="5" aria-label="Move five minutes later">+5m</button></div>'
      : slots.length
        ? '<b>No operations on this day</b>'
        : '<b>No production scheduled</b>';
    $('undo').disabled = $('restore').disabled = !history.length;
    $('planState').textContent = history.length
      ? 'Edited schedule · local changes only'
      : 'Recorded schedule · 1 day in transit';
  }
  function say(msg = '', bad = false) {
    $('notice').classList.toggle('warning', bad);
    $('notice').textContent =
      msg ||
      (!slots.length
        ? 'Enable a faster supplier or extend the deadline.'
        : day && !slots.some((s) => s.d === day)
          ? 'No operations on this day. Select another day or return to Week.'
          : 'Select or drag a bar. Use the controls for precise changes.');
  }
  function paint(msg = '', bad = false) {
    timeline();
    inspector();
    inspectTree();
    if (duo.hidden) rankForDisplay();
    say(msg, bad);
  }
  function reason(s, d, start) {
    if (d < s.v + 1) return names[s.v] + ' supply arrives on ' + dates[s.v + 1] + '.';
    if (d >= due - 1) return 'Delivery would be late. Reserve one day for transit.';
    if (start < starts[s.line] || start + s.len > starts[s.line] + spans[shift][s.line])
      return 'This move falls outside the available shift.';
    for (const other of slots) {
      if (other.id === s.id) continue;
      if (
        other.d === d &&
        other.line === s.line &&
        start < other.start + other.len &&
        other.start < start + s.len
      )
        return 'This machine is occupied by order ' + letters[other.i] + '.';
      if (other.i !== s.i) continue;
      const when = d * 1440 + start,
        then = other.d * 1440 + other.start;
      if (other.line < s.line && then + other.len > when)
        return lines[other.line] + ' must finish first.';
      if (other.line > s.line && when + s.len > then)
        return 'Finish this operation before ' + lines[other.line].toLowerCase() + '.';
    }
    return '';
  }
  function move(s, d, start) {
    const error = reason(s, d, start);
    if (error) {
      paint(error, true);
      return;
    }
    if (d === s.d && s.start === start) {
      paint('Operation already in this position.');
      return;
    }
    history.push({ ...s });
    s.d = d;
    s.start = start;
    if (day) day = d;
    paint(lines[s.line] + ' moved to ' + dates[d] + ', ' + time(start) + '. Costs are unchanged.');
  }
  function select(id, keepTree = false) {
    const op = slots.find((s) => s.id === id);
    if (op && !keepTree) {
      const tree = treeFor(op.i);
      if (view === 'tree') focusTree(op.i, tree.focus[op.line]);
      else focusTree(op.i, tree.leaves.find((n) => n.line === op.line)?.id);
      inspectTree();
    }
    selected = id;
    for (const b of $('schedule').querySelectorAll('[data-op]'))
      b.setAttribute('aria-pressed', String(+b.dataset.op === id));
    inspector();
    say();
  }
  function ranking() {
    $('rankSummary').textContent =
      sum(qty) +
      ' ' +
      spec.plural +
      ' · Due ' +
      dates[due - 1] +
      ' June · ' +
      rate +
      '% illustrative MFN';
    const rows = options(7);
    $('rows').innerHTML =
      '<div><span>Order A / B</span><span>Pass / made</span><span>Duty</span><span>Total</span></div>' +
      rows
        .map((row, i) => {
          const label = Array.from(row.pair, (v) => names[v]).join(' / ');
          return (
            '<button data-load="' +
            row.pair +
            '" aria-pressed="' +
            (picked.join('') === row.pair) +
            '"><span>' +
            label +
            '<small>' +
            (i === 0 ? 'Best total · ' : '') +
            row.orders.map(status).join(' / ') +
            '</small></span><span>' +
            row.eligible +
            ' / ' +
            row.units +
            '</span><span>' +
            euros(row.duty) +
            '</span><span>' +
            euros(row.total) +
            '</span></button>'
          );
        })
        .join('');
    $('ranking').showModal();
  }
  $('rank').onclick = ranking;
  $('rankClose').onclick = () => $('ranking').close();
  $('rows').onclick = (e) => {
    const b = e.target.closest('[data-load]');
    if (b) {
      const pair = b.dataset.load;
      $('ranking').close();
      load(key(mask | (1 << pair[0]) | (1 << pair[1])), 'Recorded supplier pair loaded.', pair);
    }
  };
  $('optimize').onclick = () => {
    const best = options(7)[0],
      available = options()[0];
    const expand = available.units < best.units || available.total > best.total;
    const chosen = expand ? best : available;
    load(
      key(expand ? 7 : mask),
      (expand ? 'All suppliers enabled. ' : '') + 'Lowest total for the maximum scheduled volume.',
      chosen.pair,
    );
  };
  $('factory').onclick = () => load(key(mask), 'Recorded minimum factory cost before duty.');
  for (const b of document.querySelectorAll('[data-scene]')) b.onclick = () => load(b.dataset.scene);
  $('resetPlan').onclick = () => {
    focusTree(1);
    view = 'tree';
    objectives.delete(product);
    rate = 10;
    $('rate').value = '10';
    load('45507', '', '', false);
  };
  for (const id of ids)
    $(id).onchange = () => load(ids.map((i) => $(i).value).join('') + mask, '', manual);
  $('vendors').onchange = (e) => {
    const i = +e.target.dataset.v;
    const m = mask ^ (1 << i);
    if (m) load(key(m), 'Available suppliers changed. Factory-cost allocation reloaded.');
    else {
      e.target.checked = true;
      say('Keep at least one supplier enabled.', true);
    }
    $('vendors')
      .querySelector('[data-v="' + i + '"]')
      .focus({ preventScroll: true });
  };
  $('zoom').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (!+b.dataset.view && selected == null) selected = slots[0]?.id;
    day = +b.dataset.view ? slots.find((s) => s.id === selected)?.d || day || 1 : 0;
    paint();
  };
  $('schedule').onclick = (e) => {
    const arrival = e.target.closest('[data-arrival]');
    if (arrival) {
      showOrigin(+arrival.dataset.arrival);
      return;
    }
    const b = e.target.closest('[data-day]');
    if (b) {
      day = +b.dataset.day;
      selected = slots.find((s) => s.d === day)?.id;
      paint();
      return;
    }
    const op = e.target.closest('[data-op]');
    if (op) select(+op.dataset.op);
  };
  $('edit').onchange = (e) => {
    const s = slots.find((s) => s.id === selected);
    move(s, +e.target.value, s.start);
  };
  $('edit').onclick = (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    const s = slots.find((s) => s.id === selected);
    move(s, s.d, s.start + Number(b.dataset.step));
    $('edit')
      .querySelector('[data-step="' + b.dataset.step + '"]')
      .focus({ preventScroll: true });
  };
  $('undo').onclick = () => {
    const old = history.pop();
    if (!old) return;
    selected = old.id;
    focusTree(old.i, treeFor(old.i).focus[old.line]);
    Object.assign(
      slots.find((s) => s.id === selected),
      old,
    );
    if (day) day = old.d;
    paint('Last move undone.');
  };
  $('restore').onclick = () => load(key(mask), 'Original schedule restored.', manual, false);
  const chart = $('schedule');
  chart.onpointerdown = (e) => {
    const bar = e.target.closest('[data-op]');
    if (!bar || e.button !== 0 || !e.isPrimary) return;
    const s = slots.find((t) => t.id === +bar.dataset.op);
    select(s.id);
    const box = bar.getBoundingClientRect();
    drag = { s, bar, pid: e.pointerId, x: e.clientX, grip: e.clientX - box.left, top: box.top };
    bar.setPointerCapture(e.pointerId);
  };
  chart.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    const { s, bar, grip } = drag;
    if (!drag.moved && Math.abs(e.clientX - drag.x) < 4) return;
    drag.moved = true;
    const cells = Array.from(chart.querySelectorAll('[data-line="' + s.line + '"]'));
    const target = cells.find((c) => {
      const r = c.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right;
    });
    if (!target) {
      drag.error = 'Drop inside a production day.';
      say(drag.error, true);
      return;
    }
    const rect = target.getBoundingClientRect(),
      span = day ? 540 : spans[shift][s.line],
      base = day ? 480 : starts[s.line];
    const d = +target.dataset.date;
    const start =
      s.start +
      Math.round((((e.clientX - grip - rect.left) * span) / rect.width + base - s.start) / 5) * 5;
    drag.d = d;
    drag.start = start;
    drag.error = reason(s, d, start);
    const left = rect.left + ((start - base) * rect.width) / span;
    bar.style.transform = 'translateX(' + (left - (drag.x - grip)) + 'px)';
    bar.classList.add('moving');
    bar.classList.toggle('blocked', !!drag.error);
    say(
      drag.error || dates[d] + ' · ' + time(start) + '–' + time(start + s.len) + ' · Release to move',
      !!drag.error,
    );
  };
  chart.onpointerup = (e) => {
    if (!drag || drag.pid !== e.pointerId) return;
    const { s, d, start, error, moved } = drag;
    drag = null;
    if (moved) {
      if (error) paint(error, true);
      else move(s, d, start);
    }
  };
  chart.onpointercancel = chart.onlostpointercapture = () => {
    if (drag) {
      drag = null;
      paint('Move cancelled.');
    }
  };
  $('csv').onclick = () => {
    const rows = [
      [
        'OriginDAG research preview',
        history.length ? 'Manual schedule' : 'Recorded schedule',
        key(mask),
        'June 2026',
      ],
      ['Enabled suppliers', vendorNames(mask)],
      ['Delivery deadline', dates[due - 1]],
      ['Shifts', shift ? 'Extended' : 'Standard'],
      ['Planned units', summary.units],
      ['Supplier assignments', picked.map((i) => names[i]).join(' / ')],
      ['Product', spec.title, spec.agreement],
      ['Route', spec.route, 'HS ' + spec.hs, '18 June 2026', 'Illustrative duty only'],
      ['Customs value EUR per unit', spec.value / 100, 'MFN percent', rate, 'Preferential percent', 0],
      ['Material EUR', 'Shift EUR', 'Factory EUR', 'Import duty EUR', 'Total EUR'],
      [summary.materials, record[1], summary.factory, summary.duty, summary.total].map((n) =>
        (n / 100).toFixed(2),
      ),
      [],
      [
        'Order',
        'Units requested',
        'Supplier',
        spec.label + ' source',
        'Delivery',
        'Origin test',
        'Rate percent',
        'Duty EUR',
        'Factory EUR',
        'Total EUR',
      ],
    ];
    for (const i of [0, 1]) {
      const o = summary.orders[i];
      rows.push([
        letters[i],
        qty[i],
        names[picked[i]],
        inputProfiles[picked[i]].source,
        dates[delivery(i)] || '',
        status(o),
        o ? (o.pass ? 0 : rate) : '',
        o ? (o.duty / 100).toFixed(2) : '',
        o ? ((o.total - o.duty) / 100).toFixed(2) : '',
        o ? (o.total / 100).toFixed(2) : '',
      ]);
    }
    rows.push([], ['Order', 'Operation', 'Day', 'Start', 'Setup minutes', 'Run minutes', 'Finish']);
    for (const s of slots)
      rows.push([
        letters[s.i],
        lines[s.line],
        dates[s.d],
        time(s.start),
        s.setup,
        s.len - s.setup,
        time(s.start + s.len),
      ]);
    rows.push(
      [],
      [
        'Order',
        'Input',
        'HS (text)',
        'Source',
        'Vendor',
        'Status',
        'Requested quantity',
        'Unit',
        'Booked EUR',
        'Counted EUR per finished unit',
      ],
    );
    for (const i of [0, 1]) {
      const tree = treeFor(i);
      for (const n of tree.leaves) {
        rows.push([
          letters[i],
          n.name,
          'HS ' + n.hs,
          n.place,
          n.vendor,
          n.state,
          (n.grams || n.count) * qty[i],
          n.grams ? 'g' : 'pcs',
          tree.order ? ((n.price * n.count * qty[i]) / 100).toFixed(2) : '',
          tree.order ? (n.amount / 100).toFixed(2) : '',
        ]);
      }
    }
    rows.push([], ['Illustrative schedule only. No purchase or production order.']);
    const a = document.createElement('a');
    a.download =
      'OriginDAG-' + product + '-' + key(mask) + '-' + picked.join('') + '-' + rate + 'pct.csv';
    a.href = URL.createObjectURL(
      new Blob(['\uFEFF' + rows.map((row) => row.join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    );
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const advice = $('advice'),
    objectives = new Map();
  let choice;
  const shipmentLabel = (p) =>
    planNames(p)
      .map((name, i) => letters[i] + ' · ' + name)
      .join('  /  ');
  function rankForDisplay() {
    const comparison = !duo.hidden;
    if (!spec || !record) return;
    const input = comparison
      ? ctx
      : {
          spec,
          product,
          prefix: prefix(),
          qty,
          active: { pair: picked.join(''), record, slots, edited: !!history.length },
        };
    const pct = comparison ? draft.rate : rate;
    const scope = mask;
    const current = comparison ? plans[0] : readScenario(input, picked.join(''), pct);
    const priority = objectives.get(product) || 'origin';
    $('objective').value = priority;
    const result = rankRecorded(input, scope, pct, priority);
    const { best, rows, fields } = result;
    choice = best;
    const target = comparison ? $('compareAdvice') : $('singleAdvice');
    if (advice.parentNode !== target) target.append(advice);
    const ref = comparison ? 'plan 1' : 'current plan';
    const identical = best?.pair === current.pair;
    const reference = rows.find((p) => p.pair === current.pair);
    const opponent = identical || !reference ? rows[1] : reference;
    const pool =
      rows.length +
      (rows.length === 1 ? ' pair' : ' pairs') +
      ' · enabled suppliers' +
      ' · ' +
      pct +
      '% MFN';
    const label = best ? shipmentLabel(best) : 'No feasible shipment';
    const full = best && best.units === sum(qty);
    const amount = best ? best.total - current.total : 0;
    const comparable = best && scenarioDifference(current, best).comparable;
    const tradeoff = !best
      ? ''
      : identical
        ? 'Already selected in ' + ref + '.'
        : comparable
          ? amount === 0
            ? 'Same total as ' + ref + '.'
            : euros(Math.abs(amount)) + (amount < 0 ? ' less' : ' more') + ' than ' + ref + '.'
          : 'Different shipments. Compare volume before cost.';
    const reason = recommendationReason(result, opponent, euros, dates);
    const relative = identical || !reference ? (opponent ? shipmentLabel(opponent) : '') : ref;
    const intro = best && opponent ? 'Compared with ' + relative + ' · ' : '';
    const impact = [];
    if (comparable && !identical) {
      const deltaDuty = best.duty - current.duty;
      if (deltaDuty) impact.push('Duty ' + signed(deltaDuty));
      best.deliveries.forEach((d, i) => {
        const delta = d - current.deliveries[i];
        if (delta)
          impact.push(
            'Order ' +
              letters[i] +
              ' arrives ' +
              Math.abs(delta) +
              ' day' +
              (Math.abs(delta) === 1 ? '' : 's') +
              (delta < 0 ? ' earlier' : ' later'),
          );
      });
    }
    if (comparison && best)
      impact.push(
        best.pair === plans[0].pair
          ? 'Plan 1 matches'
          : best.pair === plans[1].pair
            ? 'Plan 2 matches'
            : 'Outside the two displayed plans',
      );
    if (!comparison && history.length && best && !best.current)
      impact.push('Applying replaces your edited times');

    const metrics = best
      ? [
          ['Origin pass', best.eligible + ' / ' + best.units],
          ['Import duty', euros(best.duty)],
          ['Total incl. duty', euros(best.total)],
          [
            'Delivery',
            best.deliveries.map((d, i) => letters[i] + ' ' + (d ? dates[d] : 'held')).join(' · '),
          ],
        ]
      : [];
    const marked = !best
      ? 'No shipment'
      : full
        ? 'All orders on time'
        : best.units + ' / ' + sum(qty) + ' scheduled · partial plan';
    $('adviceResult').innerHTML =
      `<div class="advLead"><strong>${label}</strong><span class="${full ? 'saving' : 'extra'}">${marked}</span></div>
      <div class="advMetrics">${metrics.map(([k, v]) => '<div><small>' + k + '</small><b>' + v + '</b></div>').join('')}</div>
      <p>${intro}${reason} ${reference && !identical && comparable && result.reason(opponent) === 'total' ? '' : tradeoff}</p>${impact.length ? '<div class="advImpact">' + impact.join(' · ') + '</div>' : ''}`;
    const details = best
      ? best.trees
          .map(
            (t, i) =>
              `<p><b>Order ${letters[i]} · ${t.order ? t.vendor + ' · ' + t.root.state : 'Held'}</b> ${t.order ? t.root.info : 'The recorded plan cannot fit this order. It contributes no cost, duty or origin result.'}</p>`,
          )
          .join('')
      : '';
    const schedule = (p) => p.deliveries.map((d) => (d ? dates[d] : 'Held')).join(' / ');
    const sameOrders = (a, b) => a.orders.every((o, i) => !!o === !!b.orders[i]);
    const rivals = best ? rows.filter((p) => sameOrders(p, best)) : [];
    const cheap = rivals.slice().sort((a, b) => a.total - b.total)[0];
    const fast = rivals.slice().sort((a, b) => a.last - b.last || a.days - b.days)[0];
    const differences = [];
    if (best && best.total > cheap.total)
      differences.push(
        shipmentLabel(cheap) +
          ' costs ' +
          euros(best.total - cheap.total) +
          ' less. ' +
          recommendationReason(result, cheap, euros, dates),
      );
    if (best && best.last > fast.last)
      differences.push(
        shipmentLabel(fast) +
          ' completes delivery on ' +
          dates[fast.last] +
          ', ahead of ' +
          dates[best.last] +
          '.',
      );

    $('adviceNotes').innerHTML =
      `<p><b>${pool}</b></p><p>${fields.map((k) => criteria[k]).join(' → ')}.</p>
      ${details}${differences.map((s) => '<p>' + s + '</p>').join('')}
      <div class="advTable" tabindex="0" role="region" aria-label="Supplier ranking"><table><thead><tr><th>Supplier A / B</th><th>Scheduled</th><th>Pass</th><th>Duty</th><th>Total</th><th>Delivery A / B</th></tr></thead><tbody>${rows.map((p) => `<tr class="${p === best ? 'leader' : ''}"><td>${p.trees.map((t) => t.vendor).join(' / ')}${p.edited ? ' · edited' : ''}</td><td>${p.units} / ${sum(qty)}</td><td>${p.units ? p.eligible : '—'}</td><td>${p.units ? euros(p.duty) : '—'}</td><td>${p.units ? euros(p.total) : '—'}</td><td>${schedule(p)}</td></tr>`).join('')}</tbody></table></div>
      <p>Recorded examples only. Duty is already included in total cost. A held order has no booked charges. A new assignment loads its recorded schedule and replaces manual edits.</p>`;
    $('reviewBest').textContent = comparison ? 'Show as plan 2' : 'Compare with current';
    $('reviewBest').disabled = !best || (comparison ? plans[1].pair === best.pair : identical);
    $('applyBest').textContent = comparison
      ? 'Apply to production'
      : identical
        ? 'Current plan selected'
        : 'Use recommendation';
    $('applyBest').disabled = !best || (best.current && pct === rate);
    $('adviceNotes').hidden = !$('advExplain').open;
  }
  $('advExplain').ontoggle = () => {
    $('adviceNotes').hidden = !$('advExplain').open;
  };
  $('objective').onchange = (e) => {
    objectives.set(product, e.target.value);
    rankForDisplay();
  };
  $('reviewBest').onclick = () => {
    if (!choice) return;
    const target = choice.pair;
    $('advExplain').open = false;
    if (duo.hidden) openComparison();
    draft.pairs[1] = target;
    draft.i = draft.pairs[0][1] !== target[1] ? 1 : 0;
    draft.node = '';
    draft.line = 0;
    renderDuo();
    $('duoBody').scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  $('applyBest').onclick = () => {
    const chosen = choice;
    if (!chosen) return;
    const previous = picked.join('');
    if (!duo.hidden) closeComparison();
    rate = chosen.rate;
    $('rate').value = String(rate);
    focusTree(previous[1] !== chosen.pair[1] ? 1 : 0);
    if (chosen.current) {
      refresh(summary);
      vendors();
      totals();
      paint('Recommendation applied. The schedule is unchanged.');
    } else {
      const next = mask | (1 << chosen.pair[0]) | (1 << chosen.pair[1]);
      load(key(next), 'Recommended suppliers and schedule applied.', chosen.pair);
    }
    $('singleMode').scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const drafts = new Map();
  const compactDuo = matchMedia('(max-width: 1030px)');
  const narrowDuo = matchMedia('(max-width: 680px)');
  const duo = $('dual');
  let draft, ctx, plans, diff;
  const signed = (n, unit = euros) => (n < 0 ? '−' : n > 0 ? '+' : '') + unit(Math.abs(n));
  const moneyTone = (n) => (!diff.comparable || n === 0 ? '' : n < 0 ? 'saving' : 'extra');
  const orderTone = (o) => (o ? (o.pass ? 'saving' : 'extra') : '');
  function setMode(on) {
    duo.hidden = !on;
    $('singlePlan').hidden = on;
    $('singleMode').setAttribute('aria-pressed', String(!on));
    $('dualMode').setAttribute('aria-pressed', String(on));
    $('planning').classList.toggle('comparing', on);
    $('modeTip').textContent = on
      ? 'Choose suppliers in either plan. Changes stay here until you apply them.'
      : 'Compare two supplier plans for the same orders.';
  }
  function freshDraft() {
    const v = picked.slice();
    v[treeOrder] = v[treeOrder] === 0 ? 2 : 0;
    return { pairs: [picked.join(''), v.join('')], rate, i: treeOrder, node: '', mode: 'tree', line: 0 };
  }
  function openComparison() {
    setMode(true);
    ctx = {
      spec,
      product,
      prefix: prefix(),
      qty: qty.slice(),
      active: { pair: picked.join(''), record, slots, edited: !!history.length },
    };
    draft = drafts.get(product) || freshDraft();
    drafts.set(product, draft);
    $('duoProduct').textContent = spec.title + ' · ' + spec.route + ' · HS ' + spec.hs;
    $('duoFacts').textContent =
      spec.agreement +
      ' · A × ' +
      qty[0] +
      ' / B × ' +
      qty[1] +
      ' · Due ' +
      dates[due - 1] +
      ' Jun 2026 · ' +
      (shift ? 'Extended' : 'Standard') +
      ' shifts';
    renderDuo();
  }
  function closeComparison() {
    drafts.clear();
    setMode(false);
    rankForDisplay();
    $('singleMode').focus({ preventScroll: true });
  }
  $('dualMode').onclick = openComparison;
  $('singleMode').onclick = closeComparison;
  const two = (fn) => plans.map(fn).join('');
  function planCard(p, k) {
    const sourcing = p.trees
      .map(
        (t, i) => `<label><span><i class="dot order${i}"></i>Order ${letters[i]} × ${qty[i]}</span>
      <select data-side="${k}" data-index="${i}" aria-label="Plan ${k + 1} supplier for order ${letters[i]}">${names.map((n, j) => `<option value="${j}" ${+p.pair[i] === j ? 'selected' : ''}>${n} · ${inputProfiles[j].source}</option>`).join('')}</select>
      <small><b class="${orderTone(t.order)}">${t.root.state}</b> ${t.order ? ' · ' + dates[p.deliveries[i]] + ' · ' + euros(t.order.total) : ' · No shipment'}</small></label>`,
      )
      .join('');
    const costs = [
      ['Materials', p.materials],
      ['Shifts', p.shifts],
      ['Factory', p.factory],
      ['Import duty', p.duty],
    ];
    return `<section class="duoPlan p${k}" aria-label="Plan ${k + 1} totals">
     <div class="duoLabel"><strong>Plan ${k + 1}</strong><small>${p.current ? (p.edited ? 'Edited times' : 'Current pair') : 'Alternative'}</small></div>
     <div class="duoPick">${sourcing}</div>
     <div class="duoCost"><div><small>Total incl. duty</small><strong>${euros(p.total)}</strong><small>${p.units} / ${sum(qty)} scheduled</small><small>${p.units ? p.eligible + ' / ' + p.units + ' pass' : 'No shipment'}</small></div>
     <dl>${costs.map(([name, value]) => `<div><dt>${name}</dt><dd>${euros(value)}</dd></div>`).join('')}</dl></div></section>`;
  }
  function comparisonBanner() {
    const d = diff.delta;
    let note = diff.comparable ? 'Same scheduled orders' : 'Different shipments · compare volume first';
    if (!plans[0].units && !plans[1].units) note = 'No shipments in either plan';
    if (plans[0].units && plans[0].pair === plans[1].pair) note = 'Same suppliers in both plans';
    const changes = diff.orders.map(({ delivery }, i) => {
      const label =
        delivery === null
          ? plans[0].orders[i]
            ? 'now held'
            : plans[1].orders[i]
              ? 'now scheduled'
              : 'held in both'
          : delivery === 0
            ? 'same date'
            : Math.abs(delivery) + 'd ' + (delivery > 0 ? 'later' : 'earlier');
      return letters[i] + ' ' + label;
    });
    const stats = [
      ['Scheduled', signed(d.units, String)],
      ['Origin pass', signed(d.eligible, String)],
      ['Factory', signed(d.factory), moneyTone(d.factory)],
      ['Duty', signed(d.duty), moneyTone(d.duty)],
      ['Total', signed(d.total), moneyTone(d.total)],
    ];
    return `<div class="duoDelta" role="status"><div><b>Plan 2 − Plan 1</b><small class="${diff.comparable ? '' : 'extra'}">${note}</small></div>${stats.map(([n, v, t]) => `<div><small>${n}</small><strong class="${t || ''}">${v}</strong></div>`).join('')}</div><div class="duoDelivery">Delivery in plan 2 · ${changes.join(' · ')}</div>`;
  }
  function comparisonBOM(p, k) {
    const i = draft.i,
      t = p.trees[i],
      o = t.order,
      change = diff.orders[i],
      node = t.nodes.find((n) => n.id === draft.node);
    const tree = draft.mode === 'tree' && !narrowDuo.matches;
    const drawing = tree
      ? bomDiagram(t, node.id, demoIcons, euros, compactDuo.matches)
      : t.leaves
          .map((n) => {
            const altered = change.changed.includes(n.id);
            return `<button class="duoRow ${altered ? 'altered' : ''}" data-part-id="${n.id}" aria-pressed="${n.id === node.id}"><span>${n.name}<small>${n.vendor} ${n.place} · ${n.grams ? n.grams * t.q + ' g' : '×' + n.count * t.q}</small></span><span>${o ? euros(n.count * t.q * n.price) : '—'}<small class="${n.state === 'Originating' ? 'saving' : 'extra'}">${n.state}</small></span></button>`;
          })
          .join('');
    const why = o
      ? t.root.info
      : 'No scheduled shipment. The proposed inputs have no booked cost, duty or final decision.';
    return `<div class="duoBill p${k}" data-bill-side="${k}">
    <div class="duoLabel"><strong>Plan ${k + 1} · ${t.vendor}</strong><b class="${orderTone(o)}">${t.root.state}</b></div>
    <div class="${tree ? 'duoMap' : 'duoList'}">${drawing}</div>
    <div class="duoExplain"><b>${node.name} · ${node.place}${node.hs ? ' · HS ' + node.hs : ''}</b>
    <small>${node.kind === 'input' ? node.state + (o ? ' · ' + euros(node.amount) + ' counted per ' + spec.unit : '') : node.state}</small>
    ${node.kind !== 'output' && o ? '<p>' + node.info + '</p>' : ''}</div>
    <div class="duoVerdict"><b>Order ${letters[i]} · ${t.root.state}</b>
    <p>${why}</p><small>${o ? euros(t.root.amount) + ' non-originating / ' + euros(spec.value) + ' per ' + spec.unit : 'No shipment'}</small>
    <small>${o ? euros(o.materials) + ' materials · ' + euros(o.duty) + ' duty' : ''}</small></div></div>`;
  }
  function comparisonTimeline(p, k) {
    const i = draft.i,
      t = p.trees[i],
      ops = p.stages[i],
      arrive = +p.pair[i] + 1;
    const header = days.map((d) => '<span>' + dates[d] + '</span>').join('');
    const mark = days
      .map((d) => '<span>' + (d === arrive && ops.length ? '◆' : '') + '</span>')
      .join('');
    const rows = lines
      .map((name, j) => {
        const op = ops[j];
        const cells = days
          .map((d) => {
            if (!op || op.d !== d) return '<span></span>';
            const width = (100 * op.len) / spans[shift][j],
              left = (100 * (op.start - starts[j])) / spans[shift][j];
            return `<span><i style="left:${left}%;width:${width}%"><em style="width:${(100 * op.setup) / op.len}%"></em></i></span>`;
          })
          .join('');
        return `<button data-op-side="${k}" data-line-pick="${j}" aria-label="Plan ${k + 1} ${name} timing" aria-pressed="${draft.line === j}"><b>${name}</b><div>${cells}</div></button>`;
      })
      .join('');
    const s = ops[draft.line];
    return `<div class="duoTime p${k}"><div class="duoLabel"><strong>Plan ${k + 1} · ${t.vendor}</strong><small>${ops.length ? 'Delivery ' + dates[p.deliveries[i]] : 'Held'}</small></div>
    <div class="duoChart"><div><b>June</b><div>${header}</div></div><div><b>Arrival</b><div>${mark}</div></div>${rows}</div>
    <div class="duoClock"><b>${lines[draft.line]}</b><small>${s ? dates[s.d] + ' · ' + time(s.start) + '–' + time(s.start + s.len) : 'No operation'}</small><small>${s ? s.setup + 'm setup · ' + (s.len - s.setup) + 'm run' : ''}</small></div></div>`;
  }
  function renderDuo() {
    if (duo.hidden) return;
    $('duoRate').value = String(draft.rate);
    plans = draft.pairs.map((p) => readScenario(ctx, p, draft.rate));
    diff = scenarioDifference(...plans);
    rankForDisplay();
    const i = draft.i,
      t = plans[0].trees[i],
      change = diff.orders[i];
    const tree = draft.mode === 'tree' && !narrowDuo.matches;
    if (!(tree ? t.nodes : t.leaves).some((n) => n.id === draft.node)) draft.node = t.primary;
    const deltaNames = t.leaves
      .filter((n) => change.changed.includes(n.id))
      .map((n) => n.name)
      .join(', ');
    const shifts = change.stageDelta[draft.line];
    const offset =
      shifts == null
        ? 'No shared operation'
        : shifts === 0
          ? 'Same start'
          : (Math.abs(shifts) >= 1440 ? Math.floor(Math.abs(shifts) / 1440) + 'd ' : '') +
            (Math.abs(shifts) % 1440 ? (Math.abs(shifts) % 1440) + 'm ' : '') +
            (shifts < 0 ? 'earlier' : 'later');
    const deliveryText =
      change.delivery == null
        ? 'Delivery unavailable'
        : change.delivery === 0
          ? 'Same delivery date'
          : 'Delivery ' +
            Math.abs(change.delivery) +
            ' day' +
            (Math.abs(change.delivery) === 1 ? '' : 's') +
            (change.delivery < 0 ? ' earlier' : ' later');
    $('duoBody').innerHTML = `<div class="duoGrid">${two(planCard)}</div>${comparisonBanner()}
    <div class="duoSelection"><h3>Order details</h3><div class="scenes">${letters.map((l, j) => `<button data-duo-order="${j}" aria-pressed="${j === i}"><i class="dot order${j}"></i>Order ${l}</button>`).join('')}</div><small>${qty[i]} ${spec.plural} · ${spec.label}</small></div>
    <div class="duoSection"><h3>BOM &amp; origin</h3>${narrowDuo.matches ? '' : `<div class="scenes"><button data-duo-view="tree" aria-pressed="${tree}">Origin trees</button><button data-duo-view="list" aria-pressed="${!tree}">Materials</button></div>`}<small>${tree ? 'Per ' + spec.unit : 'Order quantities'} · ${deltaNames ? deltaNames + ' changed' : 'Same inputs'}</small></div>
    <div class="duoGrid">${two(comparisonBOM)}</div>
    <div class="duoFoot">Plan 2 − Plan 1 · ${change.materials == null ? 'No matching shipments' : signed(change.materials) + ' order materials · ' + signed(change.counted) + ' non-originating per ' + spec.unit}</div>
    <div class="duoSection"><h3>Production Gantt · Order ${letters[i]}</h3><small>One cell per shift · Stripes show setup</small></div>
    <div class="duoGrid">${two(comparisonTimeline)}</div>
    <div class="duoFoot">Plan 2 · ${lines[draft.line]} · ${offset} · ${deliveryText}</div>
    <div class="duoGrid duoApply">${two((p, k) => `<button data-use-plan="${k}">Use plan ${k + 1} · ${euros(p.total)}</button>`)}</div>`;
    for (const n of $('duoBody').querySelectorAll('.bomNode'))
      n.classList.toggle('changedInput', change.changed.includes(n.dataset.partId));
  }
  function redrawAt(selector) {
    const prev = duo.querySelector(selector)?.getBoundingClientRect().top;
    renderDuo();
    const next = duo.querySelector(selector);
    if (next) {
      next.focus({ preventScroll: true });
      if (prev != null)
        window.scrollBy({ top: next.getBoundingClientRect().top - prev, behavior: 'instant' });
    }
  }
  duo.onchange = (e) => {
    const target = e.target;
    if (target.id === 'duoRate') {
      draft.rate = +target.value;
      renderDuo();
      return;
    }
    const { side, index } = target.dataset;
    if (side == null) return;
    const pair = [...draft.pairs[side]];
    pair[index] = target.value;
    draft.pairs[side] = pair.join('');
    draft.i = +index;
    draft.node = '';
    draft.line = 0;
    redrawAt(`[data-side="${side}"][data-index="${index}"]`);
  };
  duo.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.duo === 'csv') {
      const a = document.createElement('a');
      a.download =
        'OriginDAG-compare-' +
        product +
        '-' +
        ctx.prefix +
        '-' +
        draft.pairs.join('-') +
        '-' +
        draft.rate +
        'pct.csv';
      a.href = URL.createObjectURL(
        new Blob(['\uFEFF' + scenarioCSV(ctx, plans, diff)], { type: 'text/csv;charset=utf-8' }),
      );
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return;
    }
    if (d.duo === 'swap') draft.pairs.reverse();
    else if (d.duo === 'reset') {
      draft = freshDraft();
      drafts.set(product, draft);
    } else if (d.usePlan != null) {
      const p = plans[+d.usePlan];
      focusTree(draft.i, draft.node);
      closeComparison();
      rate = p.rate;
      $('rate').value = String(rate);
      if (p.current) {
        refresh(summary);
        vendors();
        totals();
        paint('Kept the active schedule and applied the comparison rate.');
      } else {
        load(
          key(mask | (1 << p.pair[0]) | (1 << p.pair[1])),
          'Plan ' + (+d.usePlan + 1) + ' applied.',
          p.pair,
        );
      }
      $('singleMode').scrollIntoView({ block: 'start', behavior: 'instant' });
      return;
    } else if (d.duoOrder != null) {
      draft.i = +d.duoOrder;
      draft.node = '';
      draft.line = 0;
      return redrawAt(`[data-duo-order="${draft.i}"]`);
    } else if (d.duoView) {
      draft.mode = d.duoView;
      return redrawAt(`[data-duo-view="${d.duoView}"]`);
    } else if (d.partId) {
      draft.node = d.partId;
      draft.line = plans[0].trees[draft.i].nodes.find((n) => n.id === d.partId).line;
      return redrawAt(
        `[data-bill-side="${b.closest('[data-bill-side]').dataset.billSide}"] [data-part-id="${d.partId}"]`,
      );
    } else if (d.linePick != null) {
      draft.line = +d.linePick;
      draft.node = plans[0].trees[draft.i].focus[draft.line];
      return redrawAt(`[data-op-side="${d.opSide}"][data-line-pick="${d.linePick}"]`);
    } else return;
    renderDuo();
  };
  compactDuo.addEventListener('change', renderDuo);
  narrowDuo.addEventListener('change', renderDuo);

  const stored = new Map();
  function switchProduct(id) {
    if (id === product) return;
    if (product)
      stored.set(product, {
        k: key(mask),
        manual,
        rate,
        selected,
        day,
        slots,
        history,
        treeOrder,
        part,
        view,
      });
    product = id;
    spec = catalog[id];
    ({ lines, starts, spans, names, cap: caps, profiles: inputProfiles } = spec);
    for (const b of document.querySelectorAll('[data-product]'))
      b.setAttribute('aria-pressed', String(b.dataset.product === id));
    $('productTitle').textContent = spec.title;
    $('productRoute').textContent = spec.route;
    $('productHS').textContent = 'HS ' + spec.hs;
    $('treatyTitle').textContent = spec.agreement + ' · HS ' + spec.hs + ' · 18 Jun 2026';
    $('materialLabel').textContent = spec.label + ' suppliers';
    $('recipeText').textContent = spec.recipe;
    $('basis').textContent =
      'The customs value and ex-works price are each assumed to be ' +
      euros(spec.value) +
      ' per ' +
      spec.unit +
      '.';
    for (const q of ['qtyA', 'qtyB'])
      for (const o of $(q).options) o.textContent = o.value + ' ' + spec.plural;
    const saved = stored.get(id);
    focusTree(saved?.treeOrder ?? 1, saved?.part ?? '');
    view = saved?.view ?? 'tree';
    rate = saved?.rate ?? 10;
    $('rate').value = String(rate);
    load(saved?.k ?? '45507', '', saved?.manual ?? '', false);
    if (saved) {
      ({ slots, history, day, selected } = saved);
      paint('Restored your ' + spec.title.toLowerCase() + ' scenario.');
    }
    if (!$('dual').hidden) openComparison();
  }
  for (const b of document.querySelectorAll('[data-product]'))
    b.onclick = () => switchProduct(b.dataset.product);
  // A shared case opens the recorded example without replacing edits on repeat visits.
  function openBicycleCase() {
    if (!objectives.has('bike') && !stored.has('bike') && product !== 'bike')
      objectives.set('bike', 'cost');
    switchProduct('bike');
  }
  if (location.hash === '#bicycles') openBicycleCase();
  else switchProduct('motor');
  window.addEventListener('hashchange', () => {
    if (location.hash === '#bicycles') openBicycleCase();
  });
  document.querySelector('a[href="#bicycles"]').addEventListener('click', openBicycleCase);
})();
