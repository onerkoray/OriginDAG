'use strict';
const demoIcons = {
  core: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v4m0 10v4M3 12h4m10 0h4"/>',
  wire: '<path d="M3 17c0-16 7-16 7-7s-4 10-4 3 8-12 8-3-4 10-4 3 8-12 8-3-4 10-4 3 8-12 8-3"/>',
  base: '<path d="M3 7h14v10H3zM17 10h5v4h-5M7 7v10"/>',
  stator: '<circle cx="12" cy="12" r="9"/><path d="M7 7h10v10H7zM10 7v10m4 0V7"/>',
  motor:
    '<rect x="2" y="6" width="16" height="12" rx="3"/><path d="M18 10h4v4h-4M6 9v6m4-6v6m4-6v6M4 21h12"/>',
  jersey: '<path d="m4 8 10-5 7 3v10l-10 5-7-3zM4 8l7 3 10-5m-10 5v10M4 13l7 3"/>',
  panels: '<path d="M5 3h12v15H5zM8 21h12V6M8 7h6m-6 4h6"/>',
  shirt: '<path d="M8 3 2 7l3 5 2-1v10h10V11l2 1 3-5-6-4a4 4 0 0 1-8 0Z"/>',
  steel: '<path d="M4 6h16L16 3H7L4 6v12l3 3h9l4-3V6M7 21V9h10v11M7 9 4 6m13 3 3-3"/>',
  hub: '<ellipse cx="8" cy="12" rx="5" ry="8"/><path d="M8 4h8a5 8 0 0 1 0 16H8"/><ellipse cx="8" cy="12" rx="1.5" ry="3"/>',
  wheel:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7m0 4v7M3 12h7m4 0h7M6 6l5 5m2 2 5 5m-12 0 5-5m2-2 5-5"/>',
  drive:
    '<path d="M4 13v-2l2-1 1-2-1-2 2-1 2 1 2-1 1-2h2l1 3 2 1h2l1 2-2 2v2l2 2-1 2h-2l-2 2-1 2h-2l-2-2-2-1-2 1-1-2 1-2z"/><circle cx="13" cy="12" r="3"/>',
  frame: '<path d="M3 18 9 7h9l-6 11H3Zm9 0L7 4M5 4h5m10 14L17 4h-3"/>',
  bike: document.querySelector('[data-case=bike] svg').innerHTML,
  sugar: '<path d="m4 8 8-5 8 5v9l-8 4-8-4Zm0 0 8 4 8-4m-8 4v9"/>',
  milk: '<path d="M9 3h6v6l3 5v7H6v-7l3-5ZM9 6h6M6 15h12"/>',
  powder: '<path d="M5 17C-1 5 18 1 19 6c5 12-11 17-14 11ZM5 17C7 8 15 13 19 6"/>',
  bar: document.querySelector('[data-case=chocolate] svg').innerHTML,
  slab: '<path d="m2 12 13-7 7 4-13 7-7-4v4l7 4 13-7V9M9 16v4"/>',
  coil: document.querySelector('[data-case=steelold] svg').innerHTML,
};
(() => {
  const el = (id) => document.getElementById(id);
  const money = (n) => '€' + (n / 100).toFixed(2);
  const percent = (n) => Number(n.toFixed(2)) + '%';
  const icon = demoIcons;
  const item = (id, title, hs, origin, x, y, desc) => ({ id, title, hs, origin, x, y, desc });
  const cases = {
    bike: {
      name: 'Bicycle',
      treaty: 'EU–UK TCA',
      date: '30 Jun 2026',
      route: 'GB → EU',
      hs: '871200',
      base: 6,
      focus: 'frame',
      control: 'Frame value',
      units: 'EUR',
      limit: '45%',
      nodes: (v) => [
        item(
          'steel',
          'Steel',
          '721399',
          'CN',
          16,
          21,
          'The wheel contains €8.00 of non-originating steel.',
        ),
        item(
          'hub',
          'Hub',
          '871493',
          'DE',
          16,
          51,
          'The €5.00 German hub is declared originating in this example.',
        ),
        item(
          'wheel',
          'Wheel ×2',
          '871499',
          'GB',
          50,
          21,
          'The wheel passes its own rule. Its steel is not counted again in the bicycle test.',
        ),
        item(
          'frame',
          'Frame',
          '871491',
          'TW',
          50,
          51,
          'This Taiwanese frame accounts for ' +
            money(v) +
            ' of non-originating material in the bicycle.',
        ),
        item(
          'drive',
          'Drive',
          '871499',
          'GB',
          50,
          81,
          'The British drive is a separate originating input worth €10.00.',
        ),
        item(
          'bike',
          'Bicycle',
          '871200',
          'GB',
          84,
          51,
          'Two wheels, one frame and one drive form the bicycle. Its ex-works price stays at €100.00.',
        ),
      ],
      edges: [
        [0, 2],
        [1, 2],
        [2, 5],
        [3, 5],
        [4, 5],
      ],
      value: money,
      metric: (v) => percent(v / 100),
      label: 'Non-originating value',
      why: (v, pass) =>
        v === 4500
          ? 'The frame is exactly at the 45% limit. The wheels qualify separately.'
          : money(Math.abs(4500 - v)) +
            (pass ? ' below' : ' above') +
            ' the allowance on a €100.00 bicycle. The frame is the only counted input.',
      trace: (v) => [
        'The wheel assembly meets its own rule, so the steel inside it is not counted twice.',
        'The frame contributes ' + money(v) + ' against the bicycle’s fixed €100.00 ex-works price.',
        'The example compares ' + percent(v / 100) + ' with the inclusive 45% maximum.',
      ],
    },
    chocolate: {
      name: 'Chocolate',
      treaty: 'EU–UK TCA',
      date: '30 Jun 2026',
      route: 'GB → EU',
      hs: '180632',
      base: 6,
      focus: 'sugar',
      control: 'Sugar weight',
      units: 'g',
      limit: '40%',
      nodes: (v) => [
        item(
          'sugar',
          'Sugar',
          '170199',
          'BR',
          24,
          21,
          'The sugar weighs ' + v + ' g. Its value stays fixed at €31.00.',
        ),
        item(
          'milk',
          'Milk',
          '040210',
          'EU',
          24,
          51,
          'This recipe includes 150 g of milk with a wholly obtained declaration.',
        ),
        item(
          'powder',
          'Cocoa',
          '180500',
          'GH',
          24,
          81,
          'Cocoa powder accounts for ' + (850 - v) + ' g of this 1,000 g batch.',
        ),
        item(
          'bar',
          'Chocolate',
          '180632',
          'GB',
          76,
          51,
          'This 1 kg batch has a fixed €100.00 ex-works price.',
        ),
      ],
      edges: [
        [0, 3],
        [1, 3],
        [2, 3],
      ],
      value: (v) => v + ' g',
      metric: (v) => percent(v / 10),
      label: 'Sugar by weight',
      why: (v, pass) =>
        v === 400
          ? 'Sugar is exactly at the weight limit. The alternative value test fails at 31%.'
          : Math.abs(v - 400) +
            ' g ' +
            (pass ? 'below' : 'above') +
            ' the weight limit. The alternative value test fails at 31%.',
      trace: (v) => [
        'The milk has the required declaration, and the tariff heading changes.',
        'Sugar is valued at €31.00 against €100.00. That exceeds the alternative 30% value limit.',
        'The remaining route compares ' +
          v +
          ' g of sugar per 1,000 g with the inclusive 40% weight limit.',
      ],
    },
    steelold: {
      name: 'Steel coil',
      treaty: 'PEM 2012',
      date: '30 Jun 2025',
      route: 'TR → EU',
      hs: '720825',
      base: 2,
      focus: 'slab',
      control: 'Steel input HS code',
      units: 'HS6',
      limit: '7206',
      nodes: (v) => [
        item(
          'slab',
          v.startsWith('7206') ? 'Raw steel' : 'Slab',
          v,
          'CN',
          24,
          51,
          'The selected input represents €66.00 of the coil’s €100.00 price.',
        ),
        item(
          'coil',
          'Steel coil',
          '720825',
          'TR',
          76,
          51,
          'The final product is a Turkish hot-rolled steel coil with HS code 720825.',
        ),
      ],
      edges: [[0, 1]],
      value: (v) => v,
      metric: (v) => v.slice(0, 4),
      label: 'Input heading',
      why: (v, pass) =>
        pass
          ? 'This input falls under the required heading 7206.'
          : 'Heading 7207 is outside the selected route. At 66%, this input exceeds the 10% tolerance.',
      trace: (v) => [
        'The output is classified as HS 720825.',
        'The recorded production route requires steel from heading 7206. The selected input is ' +
          v +
          '.',
        'The non-originating input accounts for 66% of the ex-works price. The 10% tolerance cannot rescue a heading mismatch.',
      ],
    },
  };
  let key = 'bike',
    index = 6,
    focus = 'frame';
  function state() {
    const c = cases[key],
      [v, pass] = samples[key][index];
    return { c, v, pass, text: pass ? 'Pass' : 'Fail', nodes: c.nodes(v) };
  }
  function inspect() {
    const { nodes } = state();
    const n = nodes.find((x) => x.id === focus);
    for (const button of el('diagram').querySelectorAll('button'))
      button.setAttribute('aria-pressed', String(button.dataset.id === focus));
    for (const edge of el('diagram').querySelectorAll('path[data-edge]'))
      edge.classList.toggle('lit', edge.dataset.edge.split(' ').includes(focus));
    el('inspect').innerHTML = '<b>' + n.title + ' · ' + n.origin + '</b><span>' + n.desc + '</span>';
  }
  function diagram() {
    const { c, nodes } = state();
    let lines = '';
    for (const [a, b] of c.edges) {
      const s = nodes[a],
        e = nodes[b],
        mid = (s.x + e.x) * 5;
      const x = s.x * 10,
        y = s.y * 3,
        xx = e.x * 10,
        yy = e.y * 3;
      lines +=
        '<path data-edge="' +
        s.id +
        ' ' +
        e.id +
        '" d="M' +
        x +
        ' ' +
        y +
        ' H' +
        (mid - 25) +
        ' Q' +
        mid +
        ' ' +
        y +
        ' ' +
        mid +
        ' ' +
        (y + Math.sign(yy - y) * 10) +
        ' V' +
        (yy - Math.sign(yy - y) * 10) +
        ' Q' +
        mid +
        ' ' +
        yy +
        ' ' +
        (mid + 25) +
        ' ' +
        yy +
        ' H' +
        xx +
        '"/>';
    }
    el('diagram').innerHTML =
      '<svg class="wires" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">' +
      lines +
      '</svg>';
    for (const n of nodes) {
      const btn = document.createElement('button');
      btn.className = 'part';
      btn.style.left = n.x + '%';
      btn.style.top = n.y + '%';
      btn.dataset.id = n.id;
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        icon[n.id] +
        '</svg><span>' +
        n.title +
        '<small>' +
        n.hs +
        ' · ' +
        n.origin +
        '</small></span>';
      btn.onclick = () => {
        focus = n.id;
        inspect();
      };
      el('diagram').append(btn);
    }
    inspect();
  }
  function composition(v) {
    const weight = key === 'chocolate';
    const total = weight ? 1000 : 10000;
    const fmt = weight ? cases.chocolate.value : money;
    const rows =
      key === 'bike'
        ? [
            ['Frame', v],
            ['Wheels ×2', 4000],
            ['Drive', 1000],
            ['Balance', 5000 - v],
          ]
        : weight
          ? [
              ['Sugar', v],
              ['Cocoa', 850 - v],
              ['Milk', 150],
            ]
          : [
              ['Steel input', 6600],
              ['Balance', 3400],
            ];
    const hues = ['var(--a)', 'var(--amber)', 'var(--ok)', 'var(--m)'];
    const bar = rows
      .map(([, n], i) => '<i style="width:' + (100 * n) / total + '%;background:' + hues[i] + '"></i>')
      .join('');
    const legend = rows
      .map(
        ([name, n], i) =>
          '<span><i style="background:' + hues[i] + '"></i>' + name + ' <b>' + fmt(n) + '</b></span>',
      )
      .join('');
    return (
      '<div class="composition"><h4>' +
      (weight ? 'Batch weight · 1,000 g' : 'Ex-works price · €100.00') +
      '</h4><div class="stack" aria-hidden="true">' +
      bar +
      '</div><div class="legend">' +
      legend +
      '</div></div>'
    );
  }

  function render() {
    const { c, v, pass, nodes, text } = state(),
      steel = key === 'steelold';
    for (const btn of document.querySelectorAll('[data-case]'))
      btn.setAttribute('aria-pressed', String(key === btn.dataset.case));
    for (const prop of ['treaty', 'route', 'date']) el(prop).textContent = c[prop];
    el('count').textContent = nodes.length + ' nodes';
    el('verdict').className = pass ? 'pass' : 'fail';
    el('verdict').innerHTML =
      '<svg viewBox="0 0 20 20"><path d="' +
      (pass ? 'M3 10l5 5L17 5' : 'M5 5l10 10M5 15 15 5') +
      '"/></svg>Rule ' +
      (pass ? 'passed' : 'failed');
    el('measure').innerHTML =
      '<strong>' +
      c.metric(v) +
      '</strong><div>' +
      c.label +
      '<small>' +
      (steel ? 'Required heading ' : 'Limit ') +
      c.limit +
      '</small></div>';
    el('caption').textContent = c.control;
    el('caption').htmlFor = steel ? '' : 'range';
    el('amount').textContent = c.value(v);
    el('amount').hidden = steel;
    el('adjuster').hidden = steel;
    el('choices').hidden = !steel;
    strip();
    const r = el('range');
    r.max = samples[key].length - 1;
    r.value = index;
    r.setAttribute('aria-valuetext', c.value(v));
    r.style.setProperty('--fill', (100 * index) / Number(r.max) + '%');
    el('less').disabled = index === 0;
    el('more').disabled = index === Number(r.max);
    for (const [i, btn] of Array.from(el('choices').children).entries())
      btn.setAttribute('aria-pressed', String(i === index));
    el('reason').textContent = c.why(v, pass);
    el('trace').innerHTML =
      '<h3>' +
      c.name +
      ' · HS ' +
      c.hs +
      '</h3>' +
      composition(v) +
      '<ol>' +
      c
        .trace(v)
        .map((s) => '<li>' + s + '</li>')
        .join('') +
      '</ol><p>Recorded result · ' +
      text +
      ' · OriginDAG 0.15.1-preview.1</p>';
    diagram();
  }
  function choose(k, i = cases[k].base) {
    key = k;
    index = i;
    focus = cases[k].focus;
    render();
  }
  for (const btn of document.querySelectorAll('[data-case]'))
    btn.onclick = () => choose(btn.dataset.case);
  el('range').oninput = (e) => choose(key, Number(e.target.value));
  el('less').onclick = () => choose(key, index - 1);
  el('more').onclick = () => choose(key, index + 1);
  el('reset').onclick = () => choose(key);
  for (const [i, [value]] of samples.steelold.entries()) {
    const btn = document.createElement('button');
    btn.textContent = value;
    btn.onclick = () => choose('steelold', i);
    el('choices').append(btn);
  }
  el('showTrace').onclick = () => {
    const open = el('trace').hidden;
    el('trace').hidden = !open;
    el('showTrace').setAttribute('aria-expanded', String(open));
    el('showTrace').firstChild.nodeValue = open ? 'Hide decision trace ' : 'View decision trace ';
    if (open) el('trace').scrollIntoView({ block: 'nearest' });
  };
  el('save').onclick = () => {
    const { c, v, pass, text } = state();
    const report = [
      'OriginDAG 0.15.1-preview.1',
      'Illustrative decision trace',
      c.name + ' · HS ' + c.hs,
      c.treaty + ' · ' + c.route + ' · ' + c.date,
      c.control + ' = ' + c.value(v),
      'Outcome = ' + text,
      '',
      ...c.trace(v).map((s, i) => i + 1 + '. ' + s),
      '',
      c.why(v, pass),
      '',
      'Recorded example only. This is not a certificate of origin or a customs decision.',
    ].join('\n');
    download(report, c.hs + '-' + text);
  };
  function download(report, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
    a.download = 'OriginDAG-' + name + '.txt';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  // Display only the selected records. Neither the chart nor the controls interpolate decisions.
  function counterpart() {
    const rows = samples[key],
      target = !rows[index][1];
    return target ? rows.map((r) => r[1]).lastIndexOf(true) : rows.findIndex((r) => !r[1]);
  }
  function strip() {
    const { c } = state();
    const track = el('track');
    if (track.dataset.product !== key) {
      track.replaceChildren();
      track.dataset.product = key;
      samples[key].forEach(([v, pass], i) => {
        const b = document.createElement('button');
        b.title = c.value(v) + ' · ' + (pass ? 'Pass' : 'Fail');
        b.setAttribute('aria-label', b.title);
        b.className = pass ? 'yes' : 'no';
        b.onclick = () => choose(key, i);
        track.append(b);
      });
    }
    Array.from(track.children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    el('jump').textContent = 'Try ' + c.value(samples[key][counterpart()][0]) + ' →';
    el('instruction').textContent =
      key === 'steelold'
        ? 'Change input heading'
        : key === 'bike'
          ? 'Test the value limit'
          : 'Test the weight limit';
  }
  el('jump').onclick = () => choose(key, counterpart());
  for (const a of document.querySelectorAll('[data-part]')) {
    a.onclick = () => {
      choose('bike', key === 'bike' ? index : cases.bike.base);
      focus = a.dataset.part;
      inspect();
    };
  }
  const modal = el('compareDialog'),
    left = el('pickA'),
    right = el('pickB');
  function compare() {
    const c = cases[key],
      rows = samples[key];
    const [a, pa] = rows[left.selectedIndex],
      [b, pb] = rows[right.selectedIndex];
    for (const [out, v, p] of [
      [el('summaryA'), a, pa],
      [el('summaryB'), b, pb],
    ]) {
      out.className = p ? 'yes' : 'no';
      out.innerHTML =
        '<strong>' +
        c.metric(v) +
        '</strong><b>' +
        (p ? '✓ Passed' : '× Failed') +
        '</b><small>' +
        c.label +
        '</small><p>' +
        c.why(v, p) +
        '</p>';
    }
    const delta =
      key === 'steelold'
        ? 'HS ' + a + ' → ' + b
        : (b === a ? '' : b > a ? '+' : '−') + c.value(Math.abs(b - a));
    const effect = pa === pb ? 'Same outcome' : pb ? 'Fail → Pass' : 'Pass → Fail';
    el('difference').innerHTML = '<b>' + delta + '</b><span>' + effect + '</span>';
  }
  el('compare').onclick = () => {
    const { c } = state();
    el('caseRef').textContent =
      c.name + ' · HS ' + c.hs + ' · ' + c.treaty + ' · ' + c.date + ' · ' + c.control;
    for (const menu of [left, right]) {
      menu.replaceChildren(...samples[key].map(([v], i) => new Option(c.value(v), String(i))));
    }
    left.selectedIndex = index;
    right.selectedIndex = counterpart();
    compare();
    modal.showModal();
  };
  left.onchange = right.onchange = compare;
  el('dismiss').onclick = () => modal.close();
  el('apply').onclick = () => {
    choose(key, right.selectedIndex);
    modal.close();
    el('measure').scrollIntoView({ block: 'nearest' });
  };
  el('swap').onclick = () => {
    const temp = left.selectedIndex;
    left.selectedIndex = right.selectedIndex;
    right.selectedIndex = temp;
    compare();
  };
  el('savePair').onclick = () => {
    const c = cases[key];
    const records = [left, right].map((menu, i) => {
      const [v, pass] = samples[key][menu.selectedIndex];
      return [
        'Scenario ' + (i ? 'B' : 'A'),
        c.control + ' = ' + c.value(v),
        c.label + ' = ' + c.metric(v),
        pass ? 'Pass' : 'Fail',
        c.why(v, pass),
        ...c.trace(v),
      ].join('\n');
    });
    download(
      [
        'OriginDAG 0.15.1-preview.1 · ' + c.route,
        el('caseRef').textContent,
        ...records,
        el('difference').innerText,
        'Recorded examples only. No certificate or customs decision.',
      ].join('\n\n'),
      c.hs + '-comparison',
    );
  };

  function theme(mode) {
    document.documentElement.dataset.theme = mode;
    const label = 'Switch to ' + (mode === 'light' ? 'dark' : 'light') + ' theme';
    el('theme').title = label;
    el('theme').setAttribute('aria-label', label);
  }
  try {
    if (localStorage.getItem('od-preview-theme') === 'light') theme('light');
  } catch {}
  el('theme').onclick = () => {
    const m = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    theme(m);
    try {
      localStorage.setItem('od-preview-theme', m);
    } catch {}
  };
  choose('bike');
})();

(() => {
  const dialog = document.getElementById('caseFilm');
  const film = dialog.querySelector('video');
  document.getElementById('watchCase').addEventListener('click', () => {
    dialog.showModal();
    film.play().catch(() => { /* Native controls remain available. */ });
  });
  document.getElementById('closeCase').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => film.pause());
})();
