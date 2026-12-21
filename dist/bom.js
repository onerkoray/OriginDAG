'use strict';
// Display data for four specific recipes. All values are cents per finished unit.
// A material appears once with its extended quantity, even when two paths use it.
function orderTree(product, s, v, q, order) {
  const p = s.profiles[v],
    vendor = s.names[v],
    source = p.source;
  const leaves = [],
    nodes = [],
    links = [];
  function node(id, name, hs, place, x, y, line, info) {
    const n = {
      id,
      name,
      hs,
      place,
      x,
      y,
      line,
      info,
      kind: 'assembly',
      state: 'Pass',
      amount: 0,
      count: 1,
    };
    nodes.push(n);
    return n;
  }
  function input(id, name, hs, place, x, y, line, count, price, orig, amount, info, grams = 0) {
    const n = node(id, name, hs, place || source, x, y, line, info);
    Object.assign(n, {
      kind: 'input',
      state: orig ? 'Originating' : 'Non-originating',
      count,
      price,
      amount,
      grams,
      vendor: place ? '' : vendor,
    });
    leaves.push(n);
  }
  const cost = s.prices[v];
  // Flags below describe the declarations bundled with the examples.
  const declared = v !== 2;
  let primary,
    cols = 3,
    rows = 3,
    focus,
    stages;
  const output = (id, name, place, x, y) => {
    const n = node(id, name, s.hs, place, x, y, 2, s.reasons[v]);
    Object.assign(n, {
      kind: 'output',
      state: order ? (order.pass ? 'Pass' : 'Fail') : 'Held',
      amount: p.counted,
    });
    return n;
  };
  switch (product) {
    case 'motor': {
      cols = 4;
      input(
        'steel',
        'Steel',
        '720810',
        '',
        0,
        0,
        0,
        4,
        (cost - 3100) / 4,
        declared,
        0,
        declared
          ? 'The kit includes four originating steel units. Each core uses two.'
          : 'Four units of steel feed two qualifying cores. Their steel value is absorbed at the core stage.',
      );
      const core = node(
        'core',
        'Core',
        '850300',
        'TR',
        1,
        0,
        0,
        'Two cores pass the recorded test. One enters the stator and one goes directly to assembly.',
      );
      core.count = 2;
      input(
        'wire',
        'Wire',
        '740811',
        'GB',
        1,
        1,
        1,
        2,
        600,
        true,
        0,
        'Two units of British wire are wound onto one core. This supply stays fixed when the kit changes.',
      );
      node(
        'stator',
        'Stator',
        '850300',
        'TR',
        2,
        1,
        1,
        'The stator combines one core and two wire units. It qualifies separately in all three recorded plans.',
      );
      input(
        'base',
        'Motor blank',
        '850110',
        '',
        2,
        2,
        2,
        1,
        3100,
        declared,
        p.counted,
        declared
          ? 'The unfinished motor arrives with the steel. Its €31 value is covered by the kit’s originating evidence.'
          : 'The unfinished motor shares the final heading. Its full €31 reaches the value test.',
      );
      output('motor', 'Motor', 'TR', 3, 1);
      links.push(
        ['steel', 'core'],
        ['core', 'motor'],
        ['core', 'stator'],
        ['wire', 'stator'],
        ['stator', 'motor'],
        ['base', 'motor'],
      );
      primary = 'base';
      focus = ['core', 'stator', 'motor'];
      stages = ['Core press', 'Winding', 'Assembly'];
      break;
    }
    case 'bike': {
      input(
        'steel',
        'Steel',
        '721399',
        'CN',
        0,
        0,
        0,
        2,
        800,
        false,
        0,
        'Each wheel uses €8 of steel. Both wheels qualify, so none of the steel reaches the bicycle’s final value test.',
      );
      input(
        'hub',
        'Hub',
        '871493',
        'DE',
        0,
        1,
        0,
        2,
        500,
        true,
        0,
        'Each wheel takes one German hub with originating evidence.',
      );
      node(
        'wheel',
        'Wheel',
        '871499',
        'GB',
        1,
        0,
        0,
        'Both wheels pass their own test. Their €26 of combined inputs is included once in purchasing cost.',
      ).count = 2;
      input(
        'frame',
        'Frame',
        '871491',
        '',
        1,
        1,
        1,
        1,
        cost,
        declared,
        p.counted,
        declared
          ? 'The frame has originating evidence. Its purchase price stays in cost but contributes zero to the final non-originating value.'
          : 'The full frame price counts against the final product limit.',
      );
      input(
        'drive',
        'Drive',
        '871499',
        'GB',
        1,
        2,
        1,
        1,
        1000,
        true,
        0,
        'The British drive has originating evidence. It adds €10 to material cost.',
      );
      output('bike', 'Bicycle', 'GB', 2, 1);
      links.push(
        ['steel', 'wheel'],
        ['hub', 'wheel'],
        ['wheel', 'bike'],
        ['frame', 'bike'],
        ['drive', 'bike'],
      );
      primary = 'frame';
      focus = ['wheel', 'frame', 'bike'];
      stages = ['Wheel builds', 'Assembly', 'Brake test'];
      break;
    }
    case 'trshirt': {
      rows = 1;
      input(
        'jersey',
        'Jersey',
        '600622',
        '',
        0,
        0,
        0,
        1,
        cost,
        declared,
        p.counted,
        [
          'One allocation of Turkish cotton jersey supplies each shirt.',
          'The EU supplier declaration is part of this recorded input.',
          'The full fabric value is non-originating. The sample has no knitting step in Türkiye.',
        ][v],
      );
      const panels = node(
        'panels',
        'Cut panels',
        '',
        'TR',
        1,
        0,
        1,
        'Cut panels move from the cutting table to stitching. This process marker has no separate origin decision or purchase price.',
      );
      Object.assign(panels, { kind: 'process', state: 'Process' });
      output('shirt', 'T-shirt', 'TR', 2, 0);
      links.push(['jersey', 'panels'], ['panels', 'shirt']);
      primary = 'jersey';
      focus = ['jersey', 'panels', 'shirt'];
      stages = ['Cutting', 'Stitching', 'Pressing'];
      break;
    }
    case 'chocolate': {
      cols = 2;
      input(
        'sugar',
        'Sugar',
        '170199',
        '',
        0,
        0,
        0,
        1,
        cost,
        declared,
        p.counted - 2400,
        declared
          ? 'Sugar accounts for 41% of net weight. Originating sugar is excluded from the restricted share.'
          : 'All 410 g enter the sugar weight test. The value alternative uses sugar alone, separate from cocoa.',
        410,
      );
      input(
        'milk',
        'Milk',
        '040210',
        'EU',
        0,
        1,
        0,
        1,
        1600,
        true,
        0,
        'The 150 g milk allocation has originating evidence. Its status stays fixed across suppliers.',
        150,
      );
      input(
        'powder',
        'Cocoa',
        '180500',
        'GH',
        0,
        2,
        0,
        1,
        2400,
        false,
        2400,
        'The 440 g of cocoa contributes €24 of non-originating value. It is outside the sugar-specific tests.',
        440,
      );
      output('bar', 'Chocolate', 'GB', 1, 1);
      links.push(['sugar', 'bar'], ['milk', 'bar'], ['powder', 'bar']);
      primary = 'sugar';
      focus = ['sugar', 'bar', 'bar'];
      stages = ['Mixing', 'Tempering', 'Moulding'];
      break;
    }
    default:
      throw Error('Unknown sample');
  }
  if (!order) for (const n of nodes) if (n.kind === 'assembly') n.state = 'Held';
  return {
    nodes,
    leaves,
    links,
    primary,
    cols,
    rows,
    focus,
    stages,
    q,
    order,
    root: nodes.at(-1),
    vendor,
    source,
  };
}

// Only follow outbound links. Unrelated inputs keep their own status.
function traceLinks(tree, id) {
  const path = new Set([id]);
  for (const [from, to] of tree.links) if (path.has(from)) path.add(to);
  return path;
}

function bomDiagram(tree, selected, icons, euros, vertical) {
  const { cols, rows, nodes, links } = tree;
  const path = traceLinks(tree, selected);
  const at = (n) => [((n.x + 0.5) * 100) / cols, ((n.y + 0.5) * 100) / rows];
  const point = (x, y) => (vertical ? y + ',' + x : x + ',' + y);
  const get = (id) => nodes.find((n) => n.id === id);
  const edges = links
    .map(([a, b]) => {
      const [x, y] = at(get(a)),
        [X, Y] = at(get(b));
      const mid = (x + X) / 2;
      const bypass = b === 'motor' && a === 'core';
      const segment = bypass
        ? ' L' + point(X, y) + ' L' + point(X, Y)
        : ' L' +
          point(mid - 1, y) +
          ' C' +
          point(mid + 1, y) +
          ' ' +
          point(mid - 1, Y) +
          ' ' +
          point(mid + 1, Y) +
          ' L' +
          point(X, Y);
      return (
        '<path class="' +
        (path.has(a) || selected === tree.root.id ? 'lit' : '') +
        '" d="M' +
        point(x, y) +
        segment +
        '"/>'
      );
    })
    .join('');
  const boxes = nodes
    .map((n) => {
      const [x, y] = at(n);
      const label = n.vendor
        ? n.vendor + ' · ' + n.place
        : n.place + (n.hs ? ' · ' + n.hs : ' · Process');
      const foot =
        n.kind === 'input'
          ? (n.grams ? n.grams + ' g' : '×' + n.count) + ' · ' + euros(n.price * n.count)
          : n.kind === 'process'
            ? 'Stitching'
            : (n.count > 1 ? '×' + n.count + ' · ' : '') + n.state;
      const tone =
        n.state === 'Non-originating' || n.state === 'Fail'
          ? 'warn'
          : n.state === 'Held' || n.kind === 'process'
            ? 'neutral'
            : 'good';
      return `<button type="button" class="bomNode ${tone} ${path.has(n.id) ? 'onPath' : ''}" data-part-id="${n.id}" aria-pressed="${n.id === selected}" aria-label="${n.name}, ${label}, ${n.state}, ${foot}" style="left:${vertical ? y : x}%;top:${vertical ? x : y}%">
    <b><svg viewBox="0 0 24 24" aria-hidden="true">${icons[n.id]}</svg>${n.name}<i></i></b>
    <small>${label}</small><span>${foot}</span></button>`;
    })
    .join('');
  const layers = vertical ? cols : rows;
  return `<div class="partsMap ${vertical ? 'vertical' : ''}" style="--width:${100 / (vertical ? rows : cols)}%;height:${layers * (vertical ? 105 : 92) + (layers === 1 ? 65 : 0)}px"><svg class="linksMap" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>${boxes}</div>`;
}

function materialTable(tree, selected, euros) {
  const { leaves, q, order } = tree;
  return (
    `<div class="billTable"><div><span>Input · HS</span><span>Source</span><span>Qty</span><span>Cost</span></div>` +
    leaves
      .map(
        (n) =>
          `<button type="button" data-part-id="${n.id}" aria-pressed="${selected === n.id}"><span>${n.name}<small>${n.hs}</small></span><span>${n.vendor} ${n.place}<small class="${n.state === 'Originating' ? 'saving' : 'extra'}">${n.state === 'Originating' ? 'Originating' : 'Non-origin.'}</small></span><span>${n.grams ? n.grams * q + ' g' : q * n.count}</span><span>${order ? euros(n.price * q * n.count) : '—'}</span></button>`,
      )
      .join('') +
    `<div><b>Materials</b><span></span><span></span><b>${order ? euros(order.materials) : 'Held'}</b></div></div>`
  );
}
