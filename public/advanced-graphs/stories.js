// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], val = (n, v) => `<span><code>${n}</code> <b>${v}</b></span>`;
  const show = v => v === Infinity ? '∞' : `${v}`;

  // Blocks in the air, with lines between them. pos: { name: [x, s] }
  const loose = (S, id, x, s, { w = .62, h = .56, c: color = '', label = '', o = 0 } = {}) => { S.row([id], x, s, { link: 0, o, w, h, c: color, labels: [label] }); delete S.now.to[id]; S.sit(id, [x, s]); };
  const net = (S, pos, p = 'n', { w = .62 } = {}) => {
    const all = Object.keys(pos), id = x => p + x; for (const x of all) loose(S, id(x), ...pos[x], { w, label: x, o: 1 });
    return { all, id, pos, paint(o = {}) { S.color('', ...all.map(id)); for (const k in o) S.color(k, ...[o[k]].flat().map(id)); } };
  };
  // A small tag in the middle of a line, with its price.
  const tag = (S, name, pos, from, to, price, at = .43) => { const [p, q] = [pos[from], pos[to]]; loose(S, name, p[0] + (q[0] - p[0]) * at, p[1] + (q[1] - p[1]) * at + .1, { w: .36, h: .36, c: 'dummy', label: price, o: 1 }); };

  // ---------- Network Delay Time ----------
  const ROADS = [[1, 2, 1], [1, 3, 6], [2, 3, 2], [2, 4, 7], [3, 4, 3]], road = (x, y) => `e${x}${y}`;
  // ---------- Min Cost to Connect All Points ----------
  const DOTS = [[0, 0], [2, 2], [3, 9], [5, 2], [7, 0]], far = (p, q) => Math.abs(DOTS[p][0] - DOTS[q][0]) + Math.abs(DOTS[p][1] - DOTS[q][1]), pair = (p, q) => `l${Math.min(p, q)}${Math.max(p, q)}`;
  // ---------- Cheapest Flights ----------
  const FLY = [[0, 1, 1], [0, 2, 5], [1, 2, 1], [2, 3, 1]];

  return {
  // ---------- The basics ----------
  'basics': { cam: [-.35, 7.5], high: 3.35, phone: { cam: [3.35, 8.65], high: 4.95, room: 330 }, tilt: .03, slim: 1, subs: 1, pad: 36, head: 4, room: 300, pins: {}, trees: { heap: { x: 6, s: 0, n: 3, a: .68, b: 0, v: 1.3, w: 1.12, h: .8 } },
    links: { AB: ['nA', 'nB', 1], AC: ['nA', 'nC', 1], CB: ['nC', 'nB', 1], BD: ['nB', 'nD', 1], CD: ['nC', 'nD', 1] },
    set(S) {
      const pos = S.narrow ? { A: [3.85, 3.35], B: [6, 4.3], C: [6, 2.4], D: [8.15, 3.35] } : { A: [0, 1.45], B: [1.75, 2.6], C: [1.75, .45], D: [3.6, 1.45] }; this.T = net(S, pos); this.P = { AB: 4, AC: 1, CB: 2, BD: 1, CD: 6 }; for (const e in this.P) { tag(S, `t${e}`, pos, e[0], e[1], `${this.P[e]}`, .45); S.link('', e); }
      this.V = { h1: ['A', 0], h2: ['B', 4], h3: ['C', 1], h4: ['B', 3], h5: ['D', 7], h6: ['D', 4] }; for (const h in this.V) { const [n, v] = this.V[h]; loose(S, h, ...pos[n], { w: 1.12, h: .8, label: `to ${n}` }); S.label(h, `to ${n}`, v); } S.mark('heap', 'heap', 6); S.tray('final: none yet');
    },
    run(S) {
      const { T, P, V } = this, H = S.heap('heap', id => V[id][1] * 9 + V[id][0].charCodeAt() - 65), done = [], best = {}, look = (now, more = {}, on = []) => { const d = [...done], h = [...H.all]; return () => { T.paint({ done: d, ...(now ? { now } : {}), ...more }); S.color('', ...h); for (const e in P) { S.link(on.includes(e) ? 'now' : '', e); S.color(on.includes(e) ? 'now' : 'dummy', `t${e}`); } }; };
      const push = id => { const r = H.push(id); return [() => { S.show(id); S.color('now', id); }, ...r.moves]; };
      const take = (l, text) => { const o = H.pop(), id = o.top, n = V[id][0], see = look(n); S.beat(l, 'Take the top', text, [() => { see(); S.color('now', id); }, () => { S.sit(id, T.pos[n]); S.show(id, 0); }, ...o.moves]); return id; };
      const fix = (id, text) => { const [n, v] = V[id]; done.push(n); best[n] = v; const t = `final: ${Object.keys(best).map(x => `<span>${x} ${b(best[x])}</span>`).join(' ')}`; S.beat(7, `${n} is final`, text, [look(), () => S.tray(t)]); };
      const road = (id, nid, text) => { const [n, v] = V[id], [to, w] = V[nid], e = n + to; S.beat([8, 9, 10], `Over ${n} to ${to}`, text, [look(n, { a: to }, [e]), ...S.sum([[null, 'done', v], '+', [`t${e}`, 'dummy', P[e]], '=', w]), ...push(nid)]); };
      S.step(); S.beat([1, 2], 'Start', `The small numbers are prices. To be at ${b('A')} costs nothing. So only the A is in the heap, with ${b(0)}.`, [look('A'), ...push('h1')]);
      S.step(); let id = take([3, 4], `Take the cheapest one out of the heap. That’s the ${b('A')}, with 0.`); fix(id, `It can’t get cheaper than 0. So its price is ${b('final')}.`);
      S.step(); road(id, 'h2', `One road goes to the ${b('B')}. That would cost ${b(4)}.`); road(id, 'h3', `The other one goes to the ${b('C')}, for only ${b(1)}. So the C is on top now.`);
      S.step(); id = take([3, 4], `The cheapest one is the ${b('C')}, with 1.`); fix(id, `Every other way begins with 4, so it’s ${b('more expensive')}. The 1 is final.`);
      S.step(); road(id, 'h4', `Over the C, the ${b('B')} costs only 1 + 2 = ${b(3)}. That’s less than 4! The old 4 may stay in the heap.`); road(id, 'h5', `And the ${b('D')} would cost 1 + 6 = ${b(7)}.`);
      S.step(); id = take([3, 4], `The cheapest one is the ${b('B')}, with 3.`); fix(id, `So the B costs ${b(3)}. That’s less than the direct road from A!`);
      S.step(); road(id, 'h6', `Over the B, the ${b('D')} costs 3 + 1 = ${b(4)}, and not 7.`);
      S.step(); id = take([3, 4], `On top is the ${b('B')} again, with the old 4.`); S.beat([5, 6], 'Skip it', `But the B is ${b('final already')}. So throw this one away.`, look(undefined, { bad: 'B' }));
      S.step(); id = take([3, 4], `The cheapest one is the ${b('D')}, with 4.`); fix(id, `So the D costs ${b(4)}.`);
      S.step(); take([3, 4, 5, 6], `One is left: the old 7. But the D is ${b('final already')}, so skip it, too.`); S.beat(11, 'Return', `From A over C and B to D: 1 + 2 + 1 = ${b(4)}. The most steps, but the cheapest way. 🎉`, () => { T.paint({ done: T.all }); S.link('good', 'AC', 'CB', 'BD'); });
    } },

  // ---------- It only gets worse ----------
  'it-only-gets-worse': { cam: [-.35, 7.5], high: 3.35, phone: { cam: [3.35, 8.65], high: 4.95, room: 330 }, tilt: .03, slim: 1, subs: 1, pad: 36, head: 4, room: 300, pins: {}, trees: { heap: { x: 6, s: 0, n: 3, a: .68, b: 0, v: 1.3, w: 1.12, h: .8 } },
    links: { e01: ['n0', 'n1'], e02: ['n0', 'n2'], e12: ['n1', 'n2'], e13: ['n1', 'n3'], e23: ['n2', 'n3'] },
    set(S) {
      const pos = S.narrow ? { 0: [3.85, 3.35], 1: [6, 4.3], 2: [6, 2.4], 3: [8.15, 3.35] } : { 0: [0, 1.45], 1: [1.75, 2.6], 2: [1.75, .45], 3: [3.6, 1.45] }; this.T = net(S, pos); this.P = { e01: .9, e02: .7, e12: .8, e13: .5, e23: .9 }; for (const e in this.P) { const [p, q] = [pos[e[1]], pos[e[2]]]; loose(S, `t${e}`, p[0] + (q[0] - p[0]) * .47, p[1] + (q[1] - p[1]) * .47 + .1, { w: .54, h: .36, c: 'dummy', label: `${this.P[e]}`, o: 1 }); S.link('', e); }
      this.V = { h0: [0, 1], h1: [1, .9], h2: [2, .7], i2: [2, .72], h3: [3, .45], i3: [3, .648] }; for (const h in this.V) { const [n, v] = this.V[h]; loose(S, h, ...pos[n], { w: 1.12, h: .8, label: `to ${n}` }); S.label(h, `to ${n}`, v); } S.mark('heap', 'heap', 6);
    },
    run(S) {
      const { T, P, V } = this, H = S.heap('heap', id => -V[id][1]), done = [], look = (now, more = {}, on = []) => { const d = [...done], h = [...H.all]; return () => { T.paint({ done: d, ...(now === undefined ? {} : { now }), ...more }); S.color('', ...h); for (const e in P) { S.link(on.includes(e) ? 'now' : '', e); S.color(on.includes(e) ? 'now' : 'dummy', `t${e}`); } }; };
      const push = id => { const r = H.push(id); return [() => { S.show(id); S.color('now', id); }, ...r.moves]; };
      const take = text => { const o = H.pop(), id = o.top, n = V[id][0], l = look(n); S.beat([6, 7], 'Take the best', text, [() => { l(); S.color('now', id); }, () => { S.sit(id, T.pos[n]); S.show(id, 0); }, ...o.moves]); return id; };
      const near = (id, e, nid, text) => { const [n, v] = V[id], to = V[nid][0], w = V[nid][1]; S.beat([13, 14, 15], `Push ${to}`, text || `From the ${n} to the ${b(to)}: ${v} × ${P[e]} = ${b(w)}.`, [look(n, { a: to }, [e]), ...S.sum([[null, 'now', v], '×', [`t${e}`, 'dummy', P[e]], '=', w]), ...push(nid)]); };
      const fix = (id, text) => { done.push(V[id][0]); S.beat([8, 10, 12], 'It’s final', text, look()); };
      S.step(); S.beat([0, 5], 'Start', `We’re at the ${b(0)}, and that’s certain: the chance is ${b(1)}. The code writes it with a minus, so Python’s heap has the best one on top.`, [look(0), ...push('h0')]);
      S.step(); let id = take(`Only the ${b(0)} is in the heap.`); fix(id, `Its chance is ${b(1)}. It can’t get any better.`); near(id, 'e01', 'h1'); near(id, 'e02', 'h2');
      S.step(); id = take(`The best one is the way to the ${b(1)}, with 0.9.`); fix(id, `Every other way begins with 0.7, and each road can only make it ${b('worse')}. So 0.9 is final.`); near(id, 'e12', 'i2', `From the 1 to the 2: 0.9 × 0.8 = ${b(.72)}. That’s ${b('better')} than the direct way, with 0.7.`); near(id, 'e13', 'h3');
      S.step(); id = take(`The best one is the way to the ${b(2)}, with 0.72.`); fix(id, `So 0.72 is final for the ${b(2)}.`); near(id, 'e23', 'i3', `From the 2 to the 3: 0.72 × 0.9 = ${b(.648)}. That’s better than 0.45.`);
      S.step(); id = take(`On top is the ${b(2)} again, with 0.7.`); S.beat([10, 11], 'Too late', `But the 2 is ${b('done')} already, with a better chance. So throw this one away.`, look(undefined, { bad: 2 }));
      S.step(); id = take(`The best one is the way to the ${b(3)}, with 0.648.`); S.beat([8, 9], 'The end', `That’s where we want to go: ${b(.648)}, over 0, 1, 2 and 3. The 0.45 in the heap can’t win anymore. 🎉`, () => { T.paint({ done: T.all }); S.link('', 'e02', 'e13'); S.link('good', 'e01', 'e12', 'e23'); });
    } },

  'lc-743': { cam: [-.35, 7.4], high: 3.35, tilt: .03, slim: 1, subs: 1, pad: 36, head: 4, room: 300, pins: {}, trees: { heap: { x: 5.95, s: 0, n: 3, a: .62, b: 0, v: 1.3, w: .95, h: .8 } },
    links: Object.fromEntries(ROADS.map(([x, y]) => [road(x, y), [`n${x}`, `n${y}`, 1]])),
    set(S) {
      const pos = { 1: [0, 1.45], 2: [1.75, 2.6], 3: [1.75, .45], 4: [3.6, 1.45] }; this.T = net(S, pos); for (const [x, y, t] of ROADS) { tag(S, `t${x}${y}`, pos, x, y, t); S.link('', road(x, y)); }
      for (const n of ['01', '12', '63', '33', '84', '64']) loose(S, `h${n}`, ...pos[n[1]], { w: .95, h: .8, label: n[0] }); S.mark('heap', 'heap', 5.95);
    },
    run(S) {
      const T = this.T, H = S.heap('heap', id => +id.slice(1)), t = id => id[1], n = id => id[2], known = [], gone = [];
      const see = now => { T.paint({ done: known, ...(now ? { now } : {}) }); S.color('', ...H.all); for (const [x, y] of ROADS) S.link(gone.includes(`${x}`) ? 'soft' : '', road(x, y)); };
      // The last one fills the gap in the heap, and sinks.
      const pop = (text, lines) => { const r = H.pop(); S.beat(lines, 'Pop', text(r.top), () => { see(); S.color('now', r.top); }); return r; };
      S.step(); S.beat([1, 2, 3], 'The map', `The number on an arrow is the ${b('time')} the signal needs for it.`);
      S.beat(4, 'Start', `The signal starts at node ${b(1)}, at time ${b(0)}. That’s the first one in the ${c('heap')}.`, [() => { S.label('h01', 0, 'to 1'); S.show('h01'); }, ...H.push('h01').moves]);
      const visit = roads => {
        S.step(); const r = pop(id => `The earliest one: at time ${b(t(id))}, the signal is at node ${b(n(id))}.`, [5, 6]), me = n(r.top), [x, s] = T.pos[me], spot = me === '3' ? [x, s - .46] : [x, s + .6];
        S.beat([7, 9], 'Final', `Nothing can get there earlier. So the ${b(t(r.top))} is its time.${me === '4' ? ' No arrows start here.' : ''}`, [() => { S.label(r.top, t(r.top)); S.size(r.top, .5, .4); S.sit(r.top, spot); S.color('a', r.top); known.push(me); T.paint({ done: known, now: me }); }, ...r.moves]);
        for (const [y, d] of roads) { const at = +t(r.top) + d, id = `h${at}${y}`; S.beat([10, 11], `To ${y}`, `To node ${b(y)}, it takes ${d} more: ${t(r.top)} + ${d} = ${b(at)}. Into the heap.`, [...S.sum([[r.top, 'a', t(r.top)], '+', [`t${me}${y}`, 'dummy', d], '=', at], { first: () => { see(me); S.link('now', road(me, y)); }, to: id, then: () => { S.label(id, at, `to ${y}`); S.show(id); S.color('now', id); } }), ...H.push(id).moves]); }
        gone.push(me);
      };
      const skip = old => { S.step(); see(); const r = pop(id => `The next one: at time ${b(t(id))}, a signal gets to node ${b(n(id))}.`, [5, 6]); S.beat([7, 8], 'Skip it', `Node ${n(r.top)} already got it at time ${b(old)}. So this one is ${b('too late')}.`, [...S.sum([[r.top, 'now', t(r.top)], '>', old], { bad: 0, then: () => S.color('bad', r.top) }), () => { S.show(r.top, 0); S.lift(r.top, .5); }, ...r.moves]); };
      visit([[2, 1], [3, 6]]); visit([[3, 2], [4, 7]]); visit([[4, 3]]); skip(3); visit([]); skip(6);
      S.step(); S.beat([5, 12], 'All of them?', `The heap is empty, and all ${b(4)} nodes got the signal.`, () => see()); S.beat(14, 'Return', `The last one got it at time ${b(6)}. 🎉`, () => { S.color('done', 'h64'); });
    } },

  'lc-1584': { cam: [-.4, 5], high: 4.75, tilt: .03, slim: 1, pad: 40, head: 6, room: 330, pins: { nearest: up('mid') },
    links: Object.fromEntries(DOTS.flatMap((_, p) => DOTS.slice(p + 1).map((_, q) => [`l${p}${p + 1 + q}`, [`n${p}`, `n${p + 1 + q}`]]))),
    set(S) {
      this.T = net(S, Object.fromEntries(DOTS.map(([x, y], i) => [i, [x * .66, 1.65 + y * .27]]))); S.shelf('cost', .05, 4.55, 0); S.row(DOTS.map((_, i) => `c${i}`), .5, 0, { link: 0, gap: .9, labels: [0, '∞', '∞', '∞', '∞'] }); DOTS.forEach((_, i) => S.mark(`m${i}`, i, .5 + i * .9)); S.tray(val('total', 0));
    },
    run(S) {
      const T = this.T, cost = [0, ...Array(4).fill(Infinity)], from = [], inside = [], tree = []; let total = 0;
      // Every point that’s still outside has a line to the closest one inside.
      const see = now => { for (let p = 0; p < 5; p++) for (let q = p + 1; q < 5; q++) S.link(tree.includes(pair(p, q)) ? 'good' : [p, q].some(x => !inside.includes(x) && from[x] !== undefined && pair(x, from[x]) === pair(p, q)) ? 'soft' : null, pair(p, q)); T.paint({ done: inside, ...(now === undefined ? {} : { now }) }); S.uncolor(...DOTS.map((_, i) => `c${i}`)); S.color('done', ...inside.map(x => `c${x}`)); if (now !== undefined) S.color('now', `c${now}`); };
      S.step(); S.beat([1, 2, 3], 'Start', `Five points on a map. Below: how much it costs to connect ${b('each of them')}. We begin with point 0, so it costs 0.`);
      while (inside.length < 5) {
        const me = cost.map((v, i) => [v, i]).filter(([, i]) => !inside.includes(i)).sort((x, y) => x[0] - y[0] || x[1] - y[1])[0][1], out = [0, 1, 2, 3, 4].filter(x => x !== me && !inside.includes(x));
        S.step(); S.beat([4, 5], 'The cheapest', !inside.length ? `Point ${b(0)} is the cheapest one, with 0.` : out.length ? `Of all the points outside, point ${b(me)} is the cheapest one, with ${b(cost[me])}.` : `Only point ${b(me)} is left. It costs ${b(cost[me])}.`, () => { see(me); S.pin({ nearest: `c${me}` }); if (from[me] !== undefined) S.link('now', pair(me, from[me])); });
        total += cost[me]; const T0 = total; inside.push(me); if (from[me] !== undefined) tree.push(pair(me, from[me]));
        S.beat(out.length ? [6, 7] : [6, 7, 8], 'Connect it', inside.length === 1 ? `It’s the first one ${b('inside')}. There’s nothing to pay yet.` : `Now it’s ${b('inside')}, too. We pay ${cost[me]}, so that’s ${b(total)} in total.`, [() => see(me), ...(inside.length > 1 ? S.sum([T0 - cost[me], '+', [`c${me}`, 'now'], '=', T0]) : []), () => S.tray(val('total', T0))]);
        if (!out.length) break;
        const old = out.map(x => cost[x]), better = out.filter(x => far(me, x) < cost[x]); 
        S.beat([8, 9, 10, 11, 12], 'Who’s closer?', inside.length === 1 ? `How far is it from here to ${b('each of the others')}? Add the steps to the side and the steps up or down.` : better.length ? `${better.map(x => `From here to point ${b(x)}, it’s only ${b(far(me, x))} instead of ${cost[x]}`).join('. ')}.` : `From here to point ${b(out[0])}, it’s ${far(me, out[0])}. The old ${b(cost[out[0]])} is better, so it stays.`, [() => { S.link('now', ...out.map(x => pair(me, x))); }, ...(inside.length === 1 ? [] : (better.length ? better : [out[0]]).flatMap(x => S.sum([[null, 'now', far(me, x)], far(me, x) < cost[x] ? '<' : far(me, x) > cost[x] ? '>' : '==', [`c${x}`, '', cost[x]]], { quick: 1, bad: far(me, x) < cost[x] ? 1 : far(me, x) > cost[x] ? 0 : [] }))), () => { for (const x of better) { cost[x] = far(me, x); from[x] = me; S.label(`c${x}`, cost[x]); } see(me); S.color('a', ...better.map(x => `c${x}`)); }]);
        if (better.length) for (const x of better) { cost[x] = far(me, x); from[x] = me; }
      }
      S.step(); S.beat([4, 13], 'Return', `Everybody is connected, and we paid ${b(19)}. 🎉`, () => { S.hide(); see(); });
    } },

  'lc-787': { cam: [-.4, 5.4], high: 4.5, tilt: .03, slim: 1, pad: 40, head: 6, room: 330, pins: {},
    links: Object.fromEntries(FLY.map(([x, y]) => [road(x, y), [`n${x}`, `n${y}`, 1]])),
    set(S) {
      const pos = { 0: [0, 2.85], 1: [1.7, 3.8], 2: [3.4, 2.85], 3: [5.1, 2.85] }; this.T = net(S, pos); for (const [x, y, p] of FLY) { tag(S, `t${x}${y}`, pos, x, y, p); S.link('', road(x, y)); }
      this.X = i => 1.75 + i; S.shelf('best', 1.3, 5.2, 1.35); S.shelf('updated', 1.3, 5.2, 0); S.row(['b0', 'b1', 'b2', 'b3'], 1.75, 1.35, { link: 0, labels: [0, '∞', '∞', '∞'] }); S.row(['u0', 'u1', 'u2', 'u3'], 1.75, 1.35, { link: 0, o: 0, labels: [0, '∞', '∞', '∞'] });
      S.mark('best', 'last round', .5, 1.5); S.mark('updated', 'this round', .5, .15); for (let i = 0; i < 4; i++) S.mark(`m${i}`, i, this.X(i));
    },
    run(S) {
      const T = this.T, I = Infinity, best = [0, I, I, I], now = [0, I, I, I], ids = p => [0, 1, 2, 3].map(i => p + i);
      const plain = () => { T.paint(); S.uncolor(...ids('b'), ...ids('u')); S.color('dummy', ...FLY.map(([x, y]) => `t${x}${y}`)); for (const [x, y] of FLY) S.link('', road(x, y)); };
      const copy = (lines, text) => S.beat(lines, 'Copy', text, [() => { plain(); best.forEach((v, i) => { S.label(`b${i}`, show(v)); S.label(`u${i}`, show(v)); }); S.show('b0'); for (const i of ids('b')) S.show(i); for (const i of ids('u')) S.show(i); }, () => ids('u').forEach((u, i) => S.move(u, this.X(i), 0, 0))]);
      const over = (lines, text) => { now.forEach((v, i) => best[i] = v); S.beat(lines, 'Round over', text, () => { plain(); for (const i of ids('b')) S.show(i, 0); ids('u').forEach((u, i) => S.move(u, this.X(i), 1.35, 0)); }); };
      const fly = ([x, y, p], extra = '') => {
        const sum = best[x] + p, good = sum < now[y], old = now[y]; if (good) now[y] = sum; S.step();
        S.beat([5, 6], `From ${x} to ${y}`, `In the last round, ${b(x)} cost ${b(best[x])}. The flight costs ${p} more: ${best[x]} + ${p} = ${b(sum)}.${extra}`, S.sum([[`b${x}`, 'a', best[x]], '+', [`t${x}${y}`, 'now', p], '=', sum], { first: () => { plain(); S.link('now', road(x, y)); T.paint({ a: `${x}`, now: `${y}` }); S.color('a', `b${x}`); S.color('now', `t${x}${y}`); } }));
        S.beat(7, good ? 'Better' : 'Not better', good ? `${sum} is ${b('better')} than ${show(old)}. So write it down in ${b('this round')}.` : `We already have ${b(show(old))}. So nothing changes.`, S.sum([[null, 'now', sum], good ? '<' : sum === old ? '==' : '>', [`u${y}`, '', show(old)]], { bad: good ? 1 : sum === old ? [] : 0, ...(good ? { to: `u${y}` } : {}), then: () => { S.label(`u${y}`, show(now[y])); S.color(good ? 'now' : 'dim', `u${y}`); } }));
      };
      S.step(); S.beat([1, 2], 'Start', `From 0 to 3 with at most ${b('1 stop')}, so with at most ${b('2 flights')}. At the beginning, we’re at 0, and that costs 0.`, () => T.paint({ now: '0' }));
      S.step(); copy([3, 4], `${b('Round 1')}: where can we get with one flight? Begin with a copy of the last round.`);
      fly(FLY[0]); fly(FLY[1]);
      S.step(); S.beat([5, 6, 7], 'The others', `In the last round, nobody could be at ${b(1)} or ${b(2)}. So we can’t fly on from there yet.`, () => { plain(); S.color('dim', 'b1', 'b2'); T.paint({ dim: ['1', '2'] }); });
      over(8, `The first round is over. Its row becomes the ${b('last round')}.`); copy([3, 4], `${b('Round 2')}: where can we get with one more flight? Begin with a copy again.`);
      fly(FLY[0]); fly(FLY[1]); fly(FLY[2]); fly(FLY[3], ` The new 2 would be ${b('one flight too many')}.`); over(8, `The second round is over. Two flights are all we have.`);
      S.step(); S.beat([3, 9], 'Return', `The cheapest way to 3 costs ${b(6)}. The one for 3 would need two stops. 🎉`, () => { S.color('done', 'u3'); T.paint({ done: ['0', '2', '3'] }); S.link('good', 'e02', 'e23'); });
    } },

  'lc-778': { back: [.26, -.78], deep: .92, flat: 1, slim: 1, tilt: 0, pins: {}, cam: [-.55, 6.65], high: 2.75, pad: 36, head: 6, room: 270,
    set(S) {
      const G = this.G = [[0, 1, 4], [8, 7, 2], [6, 5, 3]]; this.h = v => .1 + v * .035; S.floor('ground', -.6, 2.6, -.14, 3.06); this.at = (r, k) => [k, 2 - r];
      G.forEach((w, r) => w.forEach((v, k) => S.put(`g${r}${k}`, ...this.at(r, k), { label: v, h: this.h(v) }))); S.floor('heap', 3.4, 6.25, 1.05, 1.95); S.mark('heap', 'heap', 4.8, 0, 1.05);
      for (const [p, v] of Object.entries({ '00': 0, '01': 1, 10: 8, '02': 4, 11: 7, 12: 4, 22: 4 })) S.put(`h${p}`, ...this.at(+p[0], +p[1]), { s: .3, label: v, c: 'b', o: 0, w: .7, h: .28, d: .66 }); S.tray(val('time', 0));
    },
    run(S) {
      const { G, h, at } = this, X = i => 3.88 + i * .92, W = { '00': 0, '01': 1, 10: 8, '02': 4, 11: 7, 12: 4, 22: 4 }, line = [], wet = [], v = p => G[+p[0]][+p[1]]; let time = 0;
      const see = now => { for (const p of ['00', '01', '02', '10', '11', '12', '20', '21', '22']) S.color(p === now ? 'now' : wet.includes(p) ? 'a' : line.includes(p) ? 'b' : '', `g${p}`); };
      const join = p => { const k = line.length; line.push(p); return [() => { S.show(`h${p}`); S.color('b', `g${p}`); }, () => S.slide(`h${p}`, X(k), 1.17)]; };
      const take = () => { const p = line.reduce((x, y) => W[y] < W[x] ? y : x), up = W[p] > time; time = W[p]; line.splice(line.indexOf(p), 1); const rest = [...line], t = time; S.beat([3, 4], 'The lowest', `The smallest one in the heap is ${b(W[p])}. ${v(p) < W[p] ? `That’s the cell with the ${v(p)}. We can swim there right away, at time ${W[p]}.` : up ? `So we wait until the water is at ${b(W[p])}, and swim there.` : `The water is already there.`}`, [() => S.color('now', `h${p}`), () => { S.slide(`h${p}`, ...at(+p[0], +p[1]), h(Math.max(t, v(p)))); S.tray(val('time', t)); for (const q of [...wet, p]) S.size(`g${q}`, .92, h(Math.max(t, v(q)))); see(p); }, () => { S.show(`h${p}`, 0); rest.forEach((q, k) => S.slide(`h${q}`, X(k), 1.17)); }]); wet.push(p); return p; };
      const look = (near, text) => { S.beat([5, 7, 8, 9, 10, 11, 12, 13, 14], 'Look around', text, near.flatMap(p => [...(v(p) < W[p] ? S.sum([[`g${p}`, 'now', v(p)], '<', [null, 'a', W[p]]], { bad: 0 }) : []), ...join(p)])); };
      S.step(); S.beat([1, 2], 'Start', `The numbers are heights, and the water rises. We start at the top left, so the ${b(0)} goes into the heap.`, join('00'));
      S.step(); take(); look(['10', '01'], `Two neighbors: the ${b(8)} and the ${b(1)}. They go into the heap, with the time when the water gets there.`);
      S.step(); take(); look(['11', '02'], `Two new neighbors: the ${b(7)} and the ${b(4)}. Into the heap.`);
      S.step(); take(); look(['12'], `The ${b(2)} is lower than the water. But to get there, the water had to be at 4. So it goes in with ${b(4)}.`);
      S.step(); take(); look(['22'], `The ${b(3)} is under water, too. So it also goes in with ${b(4)}.`);
      S.step(); take(); S.beat([5, 6], 'The goal!', `That’s the bottom right. The water only had to rise to ${b(4)}. 🎉`, () => { see(); S.color('done', ...wet.map(p => `g${p}`)); });
    } },

  'lc-332': { cam: [-.55, 5.35], high: 4.25, tilt: .03, slim: 1, pad: 40, head: 4, room: 325, pins: {},
    links: { a: ['nJFK', 'nKUL', 1], b: ['nJFK', 'nNRT', 1], c: ['nNRT', 'nSFO', 1], d: ['nSFO', 'nJFK', 1] },
    set(S) {
      this.T = net(S, { KUL: [0, 2.65], JFK: [1.6, 2.65], NRT: [3, 3.6], SFO: [3, 1.7] }, 'n', { w: .86 }); S.link('', 'a', 'b', 'c', 'd'); S.shelf('stack', 4.3, 5.4, 1.45); S.shelf('route', -.5, 4.6, 0); S.mark('stack', 'our way', 4.85, 1.45); S.mark('route', 'written down', 2);
      ['JFK', 'KUL', 'NRT', 'SFO', 'JFK'].forEach((x, i) => loose(S, `w${i}`, ...this.T.pos[x], { w: .86, h: .5, c: 'a', label: x }));
    },
    run(S) {
      const T = this.T, stack = [], route = [], used = [], P = i => 1.45 + i * .51, name = i => ['JFK', 'KUL', 'NRT', 'SFO', 'JFK'][i];
      const see = () => { T.paint(stack.length ? { now: name(stack.at(-1)) } : {}); for (const l of 'abcd') S.link(used.includes(l) ? 'soft' : '', l); };
      const push = i => { const k = stack.length; stack.push(i); return [() => { see(); S.show(`w${i}`); }, () => S.move(`w${i}`, 4.85, P(k), 0)]; };
      const go = (i, l, lines, which, text) => { S.step(); S.beat(lines, 'A ticket?', which, () => { see(); S.link('now', ...(i === 1 ? 'ab' : l)); }); used.push(l); const now = push(i); S.beat(7, `Fly to ${name(i)}`, text, [() => { now[0](); S.link('now', l); }, now[1]]); };
      const stuck = (lines, why, text) => { S.step(); const i = stack.pop(), k = route.length; route.push(i); S.beat(lines, 'Stuck', why, () => { see(); T.paint({ bad: name(i) }); S.color('bad', `w${i}`); }); S.beat(8, 'Write it down', text, [() => { S.move(`w${i}`, k * 1.02, 0, 0); S.color('done', `w${i}`); see(); }]); };
      S.step(); S.beat([1, 2, 3], 'The tickets', `Every arrow is a ${b('ticket')}, and we have to use each one exactly once.`); S.beat(4, 'Start', `We begin in ${b('JFK')}. The pile shows our way.`, push(0));
      go(1, 'a', [5, 6], `From JFK, we have ${b('two')} tickets: to KUL and to NRT.`, `${b('KUL')} comes first in the alphabet. So fly there.`);
      stuck(6, `No ticket starts in KUL, but three are ${b('still left')}! So KUL can only be the ${b('last')} stop.`, `So write down ${b('KUL')} first, and go back to JFK.`);
      go(2, 'b', [5, 6], `From JFK, there’s one ticket left.`, `It goes to ${b('NRT')}.`); go(3, 'c', 6, `From NRT, there’s one ticket.`, `It goes to ${b('SFO')}.`); go(4, 'd', 6, `From SFO, there’s one ticket.`, `It goes back to ${b('JFK')}. Now all the tickets are used.`);
      stuck(6, `No tickets are left from JFK.`, `So ${b('JFK')} comes ${b('right before')} KUL. Write it down, and go back.`); stuck([5, 6], `No tickets are left from SFO.`, `Write down ${b('SFO')}, and go back.`); stuck([5, 6], `No tickets are left from NRT.`, `Write down ${b('NRT')}, and go back.`); stuck([5, 6], `No tickets are left from JFK, where we started.`, `Write down ${b('JFK')}. The pile is empty.`);
      S.step(); S.beat([5, 9], 'Turn around', `We wrote it down from the end. So turn it around: ${b('JFK → NRT → SFO → JFK → KUL')}. 🎉`, () => { route.forEach((i, k) => S.move(`w${i}`, (4 - k) * 1.02, 0, 0)); T.paint({ done: T.all }); S.link('good', 'a', 'b', 'c', 'd'); });
    } },

  'lc-269': { cam: [-.45, 6.9], high: 4.1, tilt: .03, slim: 1, pad: 40, head: 6, room: 325, pins: {},
    links: { tf: ['nt', 'nf', 1], we: ['nw', 'ne', 1], rt: ['nr', 'nt', 1], er: ['ne', 'nr', 1] },
    set(S) {
      this.W = ['wrt', 'wrf', 'er', 'ett', 'rftt']; this.W.forEach((w, i) => { const s = 3.2 - i * .8; S.shelf(`s${i}`, -.35, 2.15, s); S.row([...w].map((_, k) => `a${i}${k}`), 0, s, { link: 0, gap: .59, w: .5, h: .46, labels: [...w] }); });
      this.T = net(S, { t: [4.05, 3.15], r: [5.65, 3.15], f: [3.25, 1.75], w: [4.85, 1.75], e: [6.45, 1.75] }); for (const x of 'wrtfe') { S.show(`n${x}`, 0); loose(S, `o${x}`, ...this.T.pos[x], { label: x, c: 'a' }); if (x !== 'w') loose(S, `k${x}`, this.T.pos[x][0], this.T.pos[x][1] + .57, { w: .56, h: .17, c: 'b' }); }
      S.shelf('order', 2.9, 6.7, 0); S.mark('words', 'words', .9); S.mark('order', 'order', 4.8);
    },
    run(S) {
      const { T, W } = this, X = k => 3.3 + k * .75, all = W.flatMap((w, i) => [...w].map((_, k) => `a${i}${k}`)), done = [], free = [];
      const see = now => { S.uncolor(...all); T.paint({ done, a: free.filter(x => !done.includes(x)), ...(now ? { now } : {}) }); };
      S.step(); S.beat([1, 2], 'The letters', `These words are sorted, but in a ${b('strange alphabet')}. It has five letters. In which order?`, () => { for (const x of T.all) S.show(`n${x}`); });
      const pairs = [[2, 'tf', 'The first two letters are the same. At letter 3, they differ'], [0, 'we', 'They already differ at letter 1'], [1, 'rt', 'The e is the same. At letter 2, they differ'], [0, 'er', 'They already differ at letter 1']];
      pairs.forEach(([k, l, text], i) => {
        const mine = [...all.filter(x => x[1] === `${i}` || x[1] === `${i + 1}`)];
        S.step(); S.beat(3, 'Two words', `“${b(W[i])}” stands before “${b(W[i + 1])}”. Why?`, () => { see(); for (const [, j] of pairs.slice(0, i)) S.link('', j); S.color('dim', ...all.filter(x => !mine.includes(x))); });
        S.beat([4, 5], 'Compare', `${text}: ${b(l[0])} and ${b(l[1])}.`, S.sum([[`a${i}${k}`, 'now'], '≠', [`a${i + 1}${k}`, 'now']], { first: () => { for (let j = 0; j < k; j++) S.color('a', `a${i}${j}`, `a${i + 1}${j}`); S.color('now', `a${i}${k}`, `a${i + 1}${k}`); } }));
        S.beat([6, 7], `${l[0]} before ${l[1]}`, `So ${b(l[0])} comes before ${b(l[1])}. Draw an arrow. The rest of the words tells us nothing.`, () => { T.paint({ now: [...l] }); S.link('now', l); });
      });
      const add = x => { const k = free.length; free.push(x); return [() => S.show(`o${x}`), () => S.move(`o${x}`, X(k), 0, 0)]; };
      S.step(); S.beat([3, 11, 12, 13], 'Count', `That’s all from the words. Every arrow puts a ${b('weight')} on the letter that has to wait.`, [() => { see(); S.color('dim', ...all); S.link('', 'tf', 'we', 'rt', 'er'); }, () => { for (const x of 'ertf') S.show(`k${x}`); }]);
      S.beat([14, 15], 'Who’s free?', `Only the ${b('w')} has no weight. So it must be the ${b('first')} letter.`, [() => T.paint({ now: 'w' }), ...add('w')]);
      ['we', 'er', 'rt', 'tf'].forEach(l => {
        const [x, y] = l; S.step(); S.beat(16, `Take ${x}`, `The next one in the list is the ${b(x)}. Who was waiting for it? Follow its arrow.`, () => { see(x); S.color('dim', ...all); S.color('now', `o${x}`); S.link('now', l); });
        S.beat([17, 18, 19, 20], `Free ${y}`, `The ${b(y)} loses its weight. Now it’s free, and goes to the end of the list.`, [() => { S.link('soft', l); S.lift(`k${y}`, .5); S.show(`k${y}`, 0); }, ...add(y), () => { S.color('done', `o${x}`, `n${x}`); }]); done.push(x);
      });
      S.step(); S.beat(16, 'Take f', `The last one is the ${b('f')}. Nobody was waiting for it.`, () => { see('f'); S.color('dim', ...all); S.color('now', 'of'); });
      S.beat(21, 'All of them?', `Yes, all ${b(5)} letters are in the list. So there’s no ring.`, () => { done.push('f'); T.paint({ done: T.all }); S.color('done', 'of'); }); S.beat(23, 'Return', `The alphabet is ${b('wertf')}. 🎉`, () => { S.uncolor(...all); });
    } },
  };
})();

if (typeof module !== 'undefined') module.exports = { STORIES };
