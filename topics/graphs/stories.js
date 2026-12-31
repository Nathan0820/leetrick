// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for a trick.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v];
  const names = l => l.length > 1 ? `${l.slice(0, -1).map(b).join(', ')} and ${b(l.at(-1))}` : b(l[0]);

  // ---------- grids ----------
  // You see them from above, and the height of a block means something. Block g12 is in row 1 and column 2.
  const LAND = { back: [.26, -.78], deep: .92, flat: 1, slim: 1, tilt: 0, pins: {} };
  // look(value, row, column): { label, h: height, c: color }
  const grid = (S, vals, look) => {
    const rows = vals.length, cols = vals[0].length, all = vals.flatMap((w, r) => w.map((_, k) => [r, k])), id = ([r, k]) => `g${r}${k}`, G = vals.map(w => [...w]), at = ([r, k]) => [k, rows - 1 - r];
    S.floor('ground', -.6, cols - .4, -.14, rows + .06);
    for (const p of all) { const v = look(vals[p[0]][p[1]], ...p); S.put(id(p), ...at(p), v); }
    const me = { rows, cols, all, id, at, G, get: ([r, k]) => G[r][k],
      set(p, v) { G[p[0]][p[1]] = v; const o = look(v, ...p); S.size(id(p), .92, o.h); S.label(id(p), o.label); S.color(o.c, id(p)); },
      // Every block gets the color of its value. Then come the special ones: { color: [cells] }
      paint(o = {}) { for (const p of all) { S.color(look(me.get(p), ...p).c, id(p)); S.lift(id(p), 0); } for (const k in o) S.color(k, ...o[k].map(id)); } };
    return me;
  };
  // Small blocks that start at a cell, and go somewhere else later: into a queue, or on a pile.
  const small = (S, T, p, name, label, color, h = .3) => { const [x, y] = T.at(p); S.put(name, x, y, { s: .2, label, c: color, o: 0, w: .66, h, d: .62 }); };

  // ---------- networks ----------
  // Blocks in the air, with lines between them. pos: { name: [x, s] }
  const net = (S, pos, p = 'n', { w = .62, label = x => x } = {}) => {
    const all = Object.keys(pos), id = x => p + x; for (const x of all) { S.row([id(x)], ...pos[x], { link: 0, w, labels: [label(x)] }); delete S.now.to[id(x)]; S.sit(id(x), pos[x]); }
    return { all, id, pos, paint(o = {}) { S.color('', ...all.map(id)); for (const k in o) S.color(k, ...[o[k]].flat().map(id)); } };
  };
  const loose = (S, id, x, s, { w, h, c: color, label = '', o = 0 }) => { S.row([id], x, s, { link: 0, o, w, h, c: color, labels: [label] }); delete S.now.to[id]; S.sit(id, [x, s]); };

  // Course Schedule 1 and 2. Every arrow puts a weight on a course. Without a weight, a course is free.
  const courses = (edges, pos, list, text) => ({
    links: Object.fromEntries(edges.map(([to, from], i) => [`e${i}`, [`n${from}`, `n${to}`, 1]])),
    set(S) {
      this.T = net(S, pos); const load = {}; this.X = k => .1 + k * .95; const n = this.T.all.length;
      edges.forEach(([to], i) => { const k = load[to] = (load[to] ?? -1) + 1, [x, s] = pos[to]; loose(S, `w${i}`, x, s + .57 + k * .19, { w: .56, h: .17, c: 'b' }); });
      S.shelf('list', -.4, this.X(n - 1) + .5, 0); S.mark('list', list, this.X((n - 1) / 2)); for (const x of this.T.all) { loose(S, `f${x}`, ...pos[x], { w: .62, h: .56, c: 'a', label: x }); }
    },
    run(S) {
      const T = this.T, left = {}, free = [], done = [], used = []; for (const [to] of edges) left[to] = (left[to] || 0) + 1;
      const add = x => { const k = free.length; free.push(x); return [() => { T.paint({ done, a: free.filter(y => !done.includes(y) && y !== now), ...(now === undefined ? {} : { now }) }); S.show(`f${x}`); }, () => S.move(`f${x}`, this.X(k), 0, 0)]; }; let now;
      S.step(); S.beat([1, 2, 3, 4, 5], 'Count', text.count, edges.map((_, i) => () => { S.link('', `e${i}`); S.show(`w${i}`); }), .8);
      S.beat([6, 7], 'Free ones', `The ${b(0)} has no weight. It needs nothing, so it goes into the list ${c(list)}.`, add('0'));
      for (let i = 0; i < free.length; i++) {
        const x = now = free[i], mine = edges.map(([to, from], j) => [`${to}`, `${from}`, j]).filter(e => e[1] === x), take = () => { S.link('soft', ...used); S.pin({ course: `f${x}` }); T.paint({ done, now: x, a: free.filter(y => !done.includes(y) && y !== x) }); };
        S.step(); if (!mine.length) { S.beat([8, 9], `Take ${x}`, `Course ${b(x)}. Nobody was waiting for it.`, [take, () => { done.push(x); now = undefined; T.paint({ done }); S.color('done', `f${x}`); }]); continue; }
        S.beat(8, `Take ${x}`, `We take course ${b(x)}. Who was waiting for it? Follow its ${mine.length > 1 ? 'arrows' : 'arrow'}.`, take);
        for (const [to, , j] of mine) {
          const n = --left[to], off = [() => { S.link('soft', ...used); used.push(`e${j}`); S.link('now', `e${j}`); S.lift(`w${j}`, .5); S.show(`w${j}`, 0); if (n) for (const [k, e] of edges.entries()) if (`${e[0]}` === to && k > j) S.sit(`w${k}`, [pos[to][0], pos[to][1] + .57]); }];
          S.beat(n ? [9, 10, 11] : [9, 10, 11, 12], n ? `Help ${to}` : `Free ${to}`, n ? `One weight less for the ${b(to)}. But it still has ${n === 1 ? 'one' : n}, so it has to wait.` : `The ${b(to)} loses its last weight. Now it’s free, and goes to the end of the list.`, n ? off : [...off, ...add(to)]);
        }
        done.push(x); S.color('done', `f${x}`);
      }
      S.step(); S.beat(13, 'Return', text.end, () => { S.link('soft', ...used); S.hide(); T.paint({ done: T.all }); S.color('done', ...T.all.map(x => `f${x}`)); });
    },
  });

  // Union-Find: the small pink block says who's the boss. The same boss means the same group.
  const union = (S, pos, edges) => {
    const T = net(S, pos), boss = Object.fromEntries(T.all.map(x => [x, x])), side = x => [pos[x][0] - .66, pos[x][1] + .2], badge = x => `b${x}`;
    for (const x of T.all) loose(S, badge(x), ...side(x), { w: .4, h: .36, c: 'b', label: x }); loose(S, 'seal', ...side(T.all[0]), { w: .4, h: .36, c: 'b', label: '' });
    edges.forEach((_, i) => S.link('soft', `e${i}`)); const good = [];
    const plain = () => { T.paint(); S.color('b', ...T.all.map(badge)); };
    return { T, boss, plain, show: () => T.all.forEach(x => S.show(badge(x))),
      who: x => boss[x] === `${x}` ? `The ${b(x)} is its own boss` : `The ${b(x)} has the boss ${b(boss[x])}`,
      look: i => [() => { const [p, q] = edges[i].map(String); plain(); S.pin({ a: T.id(p), b: T.id(q) }); S.link('now', `e${i}`); T.paint({ now: [p, q] }); }, ...(([p, q]) => S.sum([[badge(p), 'now', boss[p]], boss[p] === boss[q] ? '==' : '≠', [badge(q), 'now', boss[q]]], { first: () => S.color('now', badge(p), badge(q)) }))(edges[i])],
      // The boss of a becomes the boss of the boss of b. So its name flies over.
      join: i => { const [p, q] = edges[i].map(x => boss[x]); boss[q] = p; return [() => { S.sit('seal', side(p)); S.label('seal', p); S.color('now', 'seal'); S.show('seal'); }, () => { S.sit('seal', side(q)); S.hop('seal'); }, () => { S.show('seal', 0); S.label(badge(q), p); S.hide(); plain(); S.link('good', `e${i}`); }]; } };
  };
  const lines = (edges, p = 'n') => Object.fromEntries(edges.map(([x, y], i) => [`e${i}`, [p + x, p + y]]));

  // The queue of Walls and Gates after each step. The recording took it one room too early.
  const QUEUE = ((cells, turns) => { const one = (i, how = `${cells[i]}`.replace(',', ', ')) => [i + 1, `(${`${cells[i]}`.replace(',', ', ')})`, '', how]; return [{ kind: 'queue', name: 'queue', note: 'cells: row and column', steps: turns.map((now, i) => ({ now: now.map(j => one(j)), ...(i ? { new: now.map(j => j + 1), out: turns[i - 1].map(j => one(j, 'front')) } : {}) })) }]; })([[0, 2], [3, 0], [1, 2], [2, 0], [2, 2], [1, 1], [1, 0], [3, 2], [0, 0]], [[0, 1], [2, 3], [4, 5, 6], [7, 8], []]);

  const TREE = [[0, 1], [0, 2], [0, 3], [1, 4]], GROUPS = [[0, 1], [1, 2], [3, 4], [0, 2]], RING = [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]];
  const WORDS = { w0: ['hot', 'dot'], w1: ['hot', 'lot'], w2: ['dot', 'lot'], w3: ['dot', 'dog'], w4: ['lot', 'log'], w5: ['dog', 'log'], w6: ['dog', 'cog'], w7: ['log', 'cog'], w8: ['hit', 'hot'] };

  return {
  // ---------- The basics ----------
  'basics': { cam: [-.5, 5.2], high: 3.75, tilt: .02, slim: 1, pad: 40, head: 8, room: 295, pins: {}, links: { AB: ['nA', 'nB'], AC: ['nA', 'nC'], BD: ['nB', 'nD'], CD: ['nC', 'nD'], DE: ['nD', 'nE'] },
    set(S) {
      const pos = { A: [0, 2.1], B: [1.55, 2.9], C: [1.55, 1.3], D: [3.1, 2.1], E: [4.6, 2.1] }; this.T = net(S, pos); for (const x in pos) { loose(S, `s${x}`, pos[x][0] + .42, pos[x][1] + .42, { w: .42, h: .38, c: 'b' }); loose(S, `q${x}`, ...pos[x], { w: .62, h: .56, c: 'a', label: x }); }
      for (const e of ['AB', 'AC', 'BD', 'CD', 'DE']) S.link('', e); S.shelf('queue', .9, 3.8); S.mark('queue', 'queue', 2.35);
    },
    run(S) {
      const { T } = this, all = ['AB', 'AC', 'BD', 'CD', 'DE'], steps = { A: 0 }, Q = [], X = k => 1.4 + k * .95; let done = [];
      const look = (now, on = [], more = {}) => { const d = [...done], a = Object.keys(steps).filter(x => !d.includes(x) && x !== now); return () => { T.paint({ dim: d, a, ...(now ? { now } : {}), ...more }); S.link('', ...all); if (on.length) S.link('now', ...on); }; };
      const push = x => { Q.push(x); const k = Q.length - 1, v = steps[x]; return [() => { S.label(`s${x}`, v); S.show(`s${x}`); S.show(`q${x}`); }, () => S.move(`q${x}`, X(k), 0, 0)]; };
      const take = (x, text) => { S.step(); Q.shift(); const rest = [...Q]; S.beat(x === 'E' ? [3, 4] : [3, 4, 5], `Take ${x}`, text, [look(x), () => { S.show(`q${x}`, 0); S.lift(`q${x}`, .5); }, () => rest.forEach((y, k) => S.move(`q${y}`, X(k), 0, 0))]); };
      const add = (from, x, e, text) => { steps[x] = steps[from] + 1; S.beat([7, 8, 9, 10], `New: ${x}`, text, [look(from, [e]), ...push(x)]); };
      const old = (from, e, title, text) => S.beat([7, 8], title, text, look(from, e));
      S.step(); S.beat([1, 2], 'Start', `The pink number says how many steps a node is ${b('away from A')}. A itself is ${b(0)} steps away. It’s the first one in the queue.`, [look('A'), ...push('A')]);
      take('A', `Take the first one out of the queue, the ${b('A')}. Who are its neighbors?`); S.step(); add('A', 'B', 'AB', `The ${b('B')} is new. It’s 0 + 1 = ${b(1)} step away, and goes into the queue.`); add('A', 'C', 'AC', `The ${b('C')} is new, too. It’s also ${b(1)} step away, and stands behind the B.`); done.push('A');
      take('B', `The ${b('B')} has waited the longest. So it’s next.`); S.step(); old('B', ['AB'], 'Seen: A', `The A has a number already. So ${b('leave it alone')}.`); add('B', 'D', 'BD', `The ${b('D')} is new. It’s 1 + 1 = ${b(2)} steps away.`); done.push('B');
      take('C', `Now it’s the ${b('C')}’s turn.`); S.step(); old('C', ['AC', 'CD'], 'Seen: A, D', `Both neighbors have a number already. The first number was the ${b('best one')}, so nothing changes.`); done.push('C');
      take('D', `The ${b('D')} is the only one in the queue.`); S.step(); old('D', ['BD', 'CD'], 'Seen: B, C', `We know the B and the C already.`); add('D', 'E', 'DE', `The ${b('E')} is new. It’s 2 + 1 = ${b(3)} steps away.`); done.push('D');
      take('E', `The ${b('E')} is the last one.`); S.step(); S.beat([5, 6], 'Return', `That’s our goal, and it’s ${b(3)} steps away. We went in rings, so there can’t be a shorter way. 🎉`, () => { T.paint({ dim: 'C', done: ['A', 'B', 'D', 'E'] }); S.link('good', 'AB', 'BD', 'DE'); });
    } },

  // ---------- Walk the arrows backward ----------
  'walk-the-arrows-backward': { cam: [-.5, 4.45], high: 4, tilt: .03, slim: 1, pad: 34, head: 4, room: 295, pins: {}, links: Object.fromEntries([[0, 1], [0, 2], [1, 2], [1, 3], [2, 5], [3, 0], [4, 5]].map(([x, y]) => [`e${x}${y}`, [`n${x}`, `n${y}`, 1]])),
    // The small pink block says how many arrows of a node don't lead to a safe one yet.
    set(S) {
      const pos = { 0: [0, 1.5], 1: [1.65, 2.95], 2: [1.95, 1.5], 3: [0, 2.95], 4: [3.75, 2.95], 5: [3.75, 1.5] }; this.T = net(S, pos); for (const e of ['01', '02', '12', '13', '25', '30', '45']) S.link('', `e${e}`);
      for (const x in pos) { loose(S, `x${x}`, pos[x][0] + .44, pos[x][1] + .46, { w: .38, h: .34, c: 'b', label: [2, 2, 1, 1, 1, 0][x] }); loose(S, `f${x}`, ...pos[x], { w: .62, h: .56, c: 'done', label: x }); } S.shelf('safe', -.4, 2.5); S.mark('safe', 'safe', 1.05);
    },
    run(S) {
      const { T } = this, left = [2, 2, 1, 1, 1, 0], safe = [], X = k => .1 + k * .95, old = [], look = now => { const s = [...safe]; return () => { T.paint({ done: s, ...(now === undefined ? {} : { now }) }); S.color('b', ...T.all.map(x => `x${x}`)); S.link('soft', ...old); }; };
      const add = x => { const k = safe.length; safe.push(x); return [() => { S.color('done', T.id(x)); S.show(`f${x}`); }, () => S.move(`f${x}`, X(k), 0, 0)]; };
      const less = (x, to) => { const n = --left[x], e = `e${x}${to}`, l = look(to), go = [() => { l(); S.link('now', e); S.color('now', `x${x}`); S.label(`x${x}`, n); }]; S.beat(n ? [9, 10, 11] : [9, 10, 11, 12], n ? `Not yet: ${x}` : `Safe: ${x}`, n ? `The ${b(x)} has an arrow to the ${to}. But it still has ${b('another one')}, and we don’t know where that ends.` : `The ${b(x)} has an arrow to the ${to}, and ${b('no other one')} is left. So it’s safe, too.`, n ? go : [...go, ...add(x)]); old.push(e); };
      S.step(); S.beat([0, 1, 2], 'Count the exits', `The pink block says how many arrows of a node don’t lead to a ${b('safe one')} yet. At first, that’s all of them.`, () => T.all.forEach(x => S.show(`x${x}`))); S.beat([3, 4, 5], 'Look backward', `And every node notes ${b('who points to it')}. So later, we can walk the arrows backward.`, null, .6);
      S.step(); S.beat([6, 7], 'Safe: 5', `The ${b(5)} has no arrow at all. Every path ends right there, so it’s ${b('safe')}.`, [() => { S.color('now', 'x5'); T.paint({ now: 5 }); }, ...add(5)]);
      S.step(); S.beat(8, 'Take the 5', `Take the first safe one, the ${b(5)}. Who points to it? The 2 and the 4.`, look(5)); less(2, 5); less(4, 5);
      S.step(); S.beat(8, 'Take the 2', `Next is the ${b(2)}. The 0 and the 1 point to it.`, look(2)); less(0, 2); less(1, 2);
      S.step(); S.beat([8, 9], 'Take the 4', `Next is the ${b(4)}. ${b('Nobody')} points to it, so there’s nothing to do.`, look(4));
      S.step(); S.beat(13, 'Return', `Safe are ${b('2, 4 and 5')}. The 0, the 1 and the 3 run in a circle. We never searched for it: they just kept an arrow. 🎉`, () => { T.paint({ done: safe, bad: [0, 1, 3] }); S.link('soft', 'e02', 'e12', 'e25', 'e45'); S.link('', 'e01', 'e13', 'e30'); });
    } },

  // ---------- Name the islands ----------
  'name-the-islands': { ...LAND, cam: [-.55, 3.2], high: 2.65, pad: 36, head: 8, room: 275,
    set(S) { const col = v => v === 2 ? 'a' : v === 3 ? 'b' : v ? '' : 'dim'; this.T = grid(S, [[1, 1, 0], [1, 0, 0], [0, 1, 0]], v => ({ label: v, h: v ? .3 : .08, c: col(v) })); this.tray = (p, q, best) => S.tray(`<span>island 2: ${b(p)}</span> <span>island 3: ${b(q)}</span> <span>best: ${b(best)}</span>`); this.tray('–', '–', '–'); },
    run(S) {
      const { T, tray } = this, size = { 2: 0, 3: 0 }; let best = 3;
      const flood = (name, cells) => cells.map((p, i) => () => { T.set(p, name); T.paint(); S.hop(T.id(p)); size[name] = i + 1; tray(name === 2 ? i + 1 : 3, name === 3 ? i + 1 : '–', '–'); });
      S.step(); S.beat(1, 'The map', `A 1 is land, and a 0 is water. We may turn ${b('one')} 0 into land. How large can an island get?`); S.beat([8, 9, 10, 11], 'Give names', `First, every island gets a ${b('name')}. We begin with 2, because 0 and 1 are taken.`, () => T.paint({ now: [[0, 0]] }));
      S.step(); S.beat([12, 13, 14, 15, 16, 17, 18, 19, 20, 21], 'Island 2', `Write a ${b(2)} into the first land cell, and flood on to all its neighbors. That’s ${b('3 cells')}.`, flood(2, [[0, 0], [1, 0], [0, 1]]));
      S.step(); S.beat([22, 8, 9, 10], 'Next name', `The next land without a name is down here. It gets the ${b(3)}.`, () => T.paint({ now: [[2, 1]] })); S.beat([12, 13, 14, 15, 16, 17], 'Island 3', `It has no neighbors with land. So its size is ${b(1)}.`, flood(3, [[2, 1]]));
      S.step(); S.beat(24, 'Without a change', `If we change nothing, the largest island has ${b(3)} cells.`, () => tray(3, 1, 3));
      const SIZE = { 2: 3, 3: 1 }, ask = (p, near, names, text, extra) => {
        const total = 1 + names.reduce((n, x) => n + SIZE[x], 0), was = best, more = total > best; best = Math.max(best, total); const now = best; S.step();
        S.beat([25, 26, 27, 28, 29], 'Who’s next to it?', text, () => { T.paint({ now: [p] }); near.forEach(q => S.hop(T.id(q))); });
        S.beat([30, 31], 'Add the sizes', `${extra || (names.length ? `This cell alone is 1. Together, that’s ${b(total)}.` : `So it would be a tiny island of ${b(1)}.`)} ${more ? 'A new best!' : total === was ? 'As good as the best one.' : `The ${was} is better.`}`, names.length ? S.sum([[T.id(p), 'now', 1], ...names.flatMap(x => ['+', [null, x === 2 ? 'a' : 'b', SIZE[x]]]), '=', total], { then: () => tray(3, 1, now) }) : null);
      };
      ask([0, 2], [[0, 1]], [2], `This 0 could become land. It touches only the island ${b(2)}.`); ask([1, 1], [[2, 1], [0, 1], [1, 0]], [3, 2], `This one touches the island ${b(3)}, and the island 2 even ${b('twice')}: above and on the left.`, `The names are in a ${b('set')}, so each island counts only once. That’s ${b(5)}.`);
      ask([1, 2], [], [], `Around this one, there’s only ${b('water')}.`); ask([2, 0], [[1, 0], [2, 1]], [2, 3], `This one touches the island ${b(2)} above, and the island ${b(3)} on the right.`); ask([2, 2], [[2, 1]], [3], `The last one touches only the island ${b(3)}.`);
      S.step(); S.beat(32, 'Return', `The largest possible island has ${b(5)} cells. And we flooded every island only once. 🎉`, () => { T.set([1, 1], 1); T.paint({ done: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 1]] }); });
    } },

  // ---------- The place isn't enough ----------
  'the-place-isnt-enough': { ...LAND, back: [.14, -.78], cam: [-.55, 6.05], high: 4.5, pad: 34, head: 8, room: 300,
    // The same map twice: behind, we still have the hammer. In front, it's gone.
    set(S) {
      this.M = ['010100', '000110']; const id = this.id = (k, r, q) => `${k ? 'h' : 'o'}${r}${q}`; this.y = (k, r) => (k ? 2.75 : 0) + 1 - r;
      for (const k of [1, 0]) { S.floor(`f${k}`, -.6, 5.6, this.y(k, 1) - .14, this.y(k, 0) + 1.06); this.M.forEach((l, r) => [...l].forEach((w, q) => S.put(id(k, r, q), q, this.y(k, r), +w ? { label: '🧱', h: .36, c: 'dim' } : { label: '', h: .1 }))); }
      S.tray(`<span>behind: ${b('1 hammer')}</span> <span>in front: ${b('none left')}</span>`);
    },
    run(S) {
      const { id, M } = this, seen = []; let steps = 0;
      const look = now => () => { for (const k of [1, 0]) for (const r of [0, 1]) for (let q = 0; q < 6; q++) { const x = id(k, r, q); S.color(now.includes(x) ? 'now' : seen.includes(x) && S.now.block[x].label !== '🧱' && S.now.block[x].label !== '' ? 'a' : +M[r][q] ? 'dim' : '', x); } };
      const go = (x, n) => { seen.push(x); return () => { S.label(x, n); S.size(x, .92, .22); S.hop(x); }; }, move = (lines, title, text, cells, n, all = cells) => S.beat(lines, title, text, cells.map((x, i) => { const f = go(x, n); return () => { f(); if (i === cells.length - 1) look(all)(); }; }));
      const from = [18, 19, 20, 21];
      S.step(); S.beat([4, 5], 'Start', `The same map ${b('twice')}. Behind, we still have the hammer. In front, it’s used up. We start behind, with ${b('1 hammer')}.`, () => { go('h00', 0)(); look(['h00'])(); });
      S.step(); move([11, 13, ...from], 'Go down', `Below is a free cell. We ${b('keep')} the hammer, so we stay on the map behind.`, ['h10'], 1); move([12, ...from, 23, 24], 'Break a wall', `On the right is a ${b('wall')}. Breaking it costs the hammer. So we land on the map in front.`, ['o01'], 1, ['h10', 'o01']);
      S.step(); move([12, ...from], 'With the hammer', `Behind, we go on to the right. That’s step ${b(2)}.`, ['h11'], 2, ['h11', 'o01']); move([12, ...from, 23, 24], 'Without it', `In front, too. It’s already at the ${b('third cell')} of the first row.`, ['o02'], 2, ['h11', 'o02']);
      S.step(); move([12, ...from], 'With the hammer', `Behind, we go around the first wall: step ${b(3)}.`, ['h12'], 3, ['h12', 'o02']); S.beat([18, 19, 20], 'Stuck', `In front, the next cell is a wall again. Without a hammer, we’re ${b('stuck')}.`, () => { look(['h12'])(); S.color('bad', 'o02', 'o03'); }, .8);
      S.step(); S.beat([11, 14, 18, 19, 20], 'Here again?', `Above is the third cell. We’ve been there after 2 steps, and now it’s 4. But this time ${b('with a hammer')}!`, S.sum([[null, 'now', 1], '>', [null, 'a', 0]], { first: () => { look(['h12'])(); S.color('now', 'o02'); } })); move([20, 21, 22], 'Not too late', `More hammers are better, so this is ${b('worth it')}. If we only noted the place, we’d never find this way.`, ['h02'], 4, ['h02']); move([12, 18, 19, 21, 23, 24], 'Break a wall', `Another way: break the wall on the right. It leads ${b('nowhere')}, because the next wall is behind it.`, ['o13'], 4, ['h02', 'o13']);
      S.step(); move([12, ...from, 23, 24], 'Break a wall', `From the third cell, the hammer breaks the ${b('second wall')}. Step ${b(5)}, and we land in front.`, ['o03'], 5);
      S.step(); move([12, ...from, 23, 24], 'Free way', `Behind this wall, the way is free. Step ${b(6)}.`, ['o04'], 6);
      S.step(); move([12, ...from, 23, 24], 'Go right', `Step ${b(7)}. The goal is right below.`, ['o05'], 7);
      S.step(); move([8, 9, 10], 'The goal', `Step ${b(8)}, and we’re there. If you use the hammer at the first wall, you never get here. 🎉`, ['o15'], 8, []); S.beat([9, 10], 'Our way', `First around the wall, then through the second one: ${b(8)} steps.`, () => { look([])(); S.color('done', 'h00', 'h10', 'h11', 'h12', 'h02', 'o03', 'o04', 'o05', 'o15'); });
    } },

  // ---------- The bus is a node ----------
  'the-bus-is-a-node': { cam: [-.55, 5.1], high: 2.75, tilt: .03, slim: 1, pad: 34, head: 8, room: 275, pins: {}, links: Object.fromEntries(['A1', 'A2', 'A4', 'B4', 'B5', 'B6', 'C2', 'C5'].map(e => [e, [`n${e[1]}`, `n${e[0]}`]])),
    set(S) { this.T = net(S, { 1: [0, 1.75], 2: [1.13, 1.75], 4: [2.26, 1.75], 5: [3.39, 1.75], 6: [4.52, 1.75] }); for (const [x, p] of [['A', .75], ['C', 2.26], ['B', 3.77]]) loose(S, `n${x}`, p, 0, { w: 1.15, h: .7, c: 'dummy', label: `bus ${x}`, o: 1 }); this.tray = (n, l) => S.tray(`<span>rides: ${b(n)}</span> <span>get in at: ${b(l)}</span>`); this.tray(0, 1); },
    run(S) {
      const { T, tray } = this, R = { A: [1, 2, 4], B: [4, 5, 6], C: [2, 5] }, used = [], seen = [1], all = ['A1', 'A2', 'A4', 'B4', 'B5', 'B6', 'C2', 'C5'];
      const look = (stop, bus, bad) => { const s = [...seen], u = [...used]; return () => { T.paint({ a: s, now: stop ? [stop] : [] }); for (const x of 'ABC') S.color(x === bus ? bad ? 'bad' : 'now' : u.includes(x) ? 'dim' : 'dummy', `n${x}`); S.link('', ...all); if (bus) S.link('now', `${bus}${stop}`); }; };
      const ride = (stop, bus, text) => { S.beat([12, 13, 14, 16], `Bus ${bus}`, text, look(stop, bus)); used.push(bus); }, drive = (stop, bus, fresh, text, n, l) => { S.beat([17, 18, 20, 21, 22], 'New stops', text, [...fresh.map(x => () => { S.link('now', `${bus}${x}`); S.color('now', T.id(x)); S.hop(T.id(x)); }), () => tray(n, l)]); seen.push(...fresh); }, no = (stop, bus) => S.beat([12, 13, 14, 15], 'Used already', `At stop ${b(stop)}, there’s bus ${bus} again. We’ve ${b('ridden it')}, so it can’t show us anything new.`, look(stop, bus, 1));
      S.step(); S.beat([3, 4, 5, 6], 'Who stops here?', `Every stop notes its buses. A line means: this bus ${b('stops here')}.`, () => S.link('', ...all)); S.beat(8, 'Start', `We stand at stop ${b(1)}, and want to go to stop ${b(6)}. The question is only how many buses we need, not how many stops.`, () => T.paint({ now: 1 }));
      S.step(); S.beat([9, 10], 'Ride 1', `Now for the first ride.`, () => tray(1, 1), .6); ride(1, 'A', `At stop 1, there’s only ${b('bus A')}. Get in.`); drive(1, 'A', [2, 4], `It takes us to the stops ${b(2)} and ${b(4)}. We can get out at both of them.`, 1, '2, 4');
      S.step(); S.beat([23, 9, 10], 'Ride 2', `For the second ride, we can get in at stop ${b(2)} or stop ${b(4)}.`, () => { look()(); T.paint({ a: seen, now: [2, 4] }); tray(2, '2, 4'); }, .6); no(2, 'A');
      S.step(); ride(2, 'C', `But ${b('bus C')} also stops at stop 2. Get in.`); drive(2, 'C', [5], `It takes us to stop ${b(5)}. That’s new, but it isn’t the goal.`, 2, '2, 4');
      S.step(); no(4, 'A');
      S.step(); ride(4, 'B', `And ${b('bus B')} stops at stop 4. Get in.`); S.beat([17, 18, 19], 'The goal', `It goes to stop ${b(6)}. We’re there, with ${b(2)} buses: A and then B. 🎉`, () => { look()(); T.paint({ done: [1, 4, 6] }); S.link('', ...all); S.link('good', 'A1', 'A4', 'B4', 'B6'); S.color('done', 'nA', 'nB'); });
    } },

  // ---------- Carry the ratio ----------
  'carry-the-ratio': { cam: [-.35, 4.95], high: 3.3, tilt: .03, slim: 1, pad: 34, head: 8, room: 290, pins: {}, links: { ab: ['na', 'nb', 1], cd: ['nc', 'nd', 1], bd: ['nb', 'nd', 1], ad: ['na', 'nd', 1] },
    set(S) {
      const pos = { a: [.2, 1.05], b: [1.95, 0], c: [4.3, 1.05], d: [2.45, 2.35] }; this.T = net(S, pos); for (const x of 'abcd') S.show(`n${x}`, 0); const mid = (p, q, t = .45) => [pos[p][0] + (pos[q][0] - pos[p][0]) * t, pos[p][1] + (pos[q][1] - pos[p][1]) * t + .1]; this.mid = mid;
      for (const [k, v] of [['ab', 2], ['cd', 4], ['bd', 3]]) loose(S, `t${k}`, ...mid(...k), { w: .54, h: .4, c: 'b', label: `×${v}` }); S.tray(`answers: ${b('none yet')}`);
    },
    run(S) {
      const { T, mid } = this, out = [], tray = () => { const t = out.join(', '); return () => S.tray(`answers: ${b(t)}`); }, root = (o = {}) => () => { T.paint(o); };
      S.step(); S.beat([9, 10, 11, 12], 'a and b', `The first equation: a ÷ b = 2. Both names are new.`, () => { S.show('na'); S.show('nb'); T.paint({ now: ['a', 'b'] }); }); S.beat([13, 14, 15, 16], 'Point to b', `So a is ${b('2 times')} b. We draw an arrow from a to b, and write the ${b('×2')} on it.`, () => { S.link('', 'ab'); S.show('tab'); T.paint({ a: 'b' }); });
      S.step(); S.beat([9, 10, 11, 12], 'c and d', `c ÷ d = 4. Two more new names.`, () => { S.show('nc'); S.show('nd'); T.paint({ now: ['c', 'd'], a: 'b' }); }); S.beat([13, 14, 15, 16], 'Point to d', `c is ${b('4 times')} d. Now there are two groups. Blue is the ${b('root')} of a group.`, () => { S.link('', 'cd'); S.show('tcd'); T.paint({ a: ['b', 'd'] }); });
      S.step(); S.beat([9, 13, 14], 'b and d', `b ÷ d = 3. Both are known, but they’re in ${b('different')} groups.`, () => T.paint({ now: ['b', 'd'] })); S.beat([15, 16], 'Join them', `So the root b now points to the root d, with ${b('×3')}. That’s one large group.`, () => { S.link('', 'bd'); S.show('tbd'); T.paint({ a: 'd' }); });
      S.step(); S.beat([18, 19, 20, 2, 3], 'First question', `What’s a ÷ d? They’re in the same group. So walk from ${b('a')} to the root.`, () => T.paint({ now: 'a', a: 'd' })); S.beat([4, 5], 'Multiply', `On the way, multiply: a is 2 times b, and b is 3 times d. So a is ${b('6 times')} d.`, S.sum([['tab', 'b', 2], '×', ['tbd', 'b', 3], '=', 6], { then: () => { S.link('now', 'ab', 'bd'); T.paint({ now: ['a', 'b'], a: 'd' }); } })); S.beat(6, 'Shorten the way', `Now a points ${b('directly')} to d. Next time, it’s only one step.`, () => { S.link('', 'bd'); S.link(null, 'ab'); S.link('now', 'ad'); S.sit('tab', mid('a', 'd', .5)); S.label('tab', '×6'); T.paint({ now: 'a', a: 'd' }); });
      out.push('6'); S.step(); S.beat([22, 23], 'Divide', `a is 6 times d, and d is 1 times itself. So a ÷ d = ${b(6)}.`, S.sum([['tab', 'b', 6], '÷', ['nd', 'a', 1], '=', 6], { first: () => { S.link('', 'ad'); T.paint({ now: ['a', 'd'] }); }, then: tray() }));
      out.push('1.5'); S.step(); S.beat([18, 19, 20], 'Second question', `What’s a ÷ c? Nobody ever told us. But both are measured ${b('in d')}.`, () => { T.paint({ now: ['a', 'c'], a: 'd' }); S.link('now', 'ad', 'cd'); }); S.beat([22, 23], 'Divide', `a is 6 times d, and c is 4 times d. So a ÷ c = ${b(1.5)}.`, S.sum([['tab', 'b', 6], '÷', ['tcd', 'b', 4], '=', 1.5], { then: tray() }));
      out.push('−1'); S.step(); S.beat([18, 19, 20, 21], 'Third question', `What’s a ÷ x? Nobody ${b('knows x')}. So the answer is ${b('−1')}.`, (t => () => { S.link('', 'ad', 'cd'); T.paint({ now: 'a', a: 'd' }); t(); })(tray()));
      S.step(); S.beat(24, 'Return', `The answers are ${b('6, 1.5 and −1')}. One arrow with a number was enough for each name. 🎉`, () => T.paint({ done: ['a', 'b', 'c', 'd'] }));
    } },

  // ---------- The opposite side ----------
  'the-opposite-side': { cam: [-.65, 4.45], high: 3.7, tilt: .04, slim: 1, pad: 30, head: 4, room: 300, pins: {},
    // A pile is a group: whoever is in the same pile has to be in the same team. “not 1” stands for: everybody who can't be with the 1.
    set(S) { S.shelf('people', -.6, 4.4, 2.85); S.shelf('piles', -.6, 4.4); S.row(['p1', 'p2', 'p3', 'p4'], 0, 2.85, { link: 0, w: 1.02, gap: 1.26, labels: [1, 2, 3, 4] }); S.row(['q1', 'q2', 'q3', 'q4'], 0, 0, { link: 0, o: 0, w: 1.02, gap: 1.26, c: 'dummy', labels: [1, 2, 3, 4].map(x => `not ${x}`) }); this.say(S, -1); },
    pairs: [[1, 2], [3, 4], [2, 4], [2, 3]],
    say(S, i) { S.tray(`<span>${c('dislikes')}</span> ${this.pairs.map(([x, y], j) => `<span>${j === i ? b(`${x}–${y}`) : `${x}–${y}`}</span>`).join(' ')}`); },
    run(S) {
      const group = Object.fromEntries([1, 2, 3, 4].flatMap(x => [[`p${x}`, [`p${x}`]], [`q${x}`, [`q${x}`]]])), root = id => Object.keys(group).find(g => group[g].includes(id)), X = {}; for (const x of [1, 2, 3, 4]) { X[`p${x}`] = [(x - 1) * 1.26, 2.85]; X[`q${x}`] = [(x - 1) * 1.26, 0]; }
      const plain = o => { for (const x of [1, 2, 3, 4]) { S.color('', `p${x}`); S.color('dummy', `q${x}`); } for (const k in o) S.color(k, ...o[k]); };
      // The whole pile of p goes on top of the pile of q.
      const onto = (p, q) => { const g = root(p), h = root(q), l = group[g], n = group[h].length; delete group[g]; const all = [...l]; group[h].push(...l); return [() => { plain({ now: all }); for (const i of all) S.lift(i, .25); }, () => all.forEach((i, k) => S.pile(i, X[h][0], n + k, X[h][1])), () => plain({ now: [p, q] })]; };
      S.step(); S.beat(0, 'Four people', `Four people, and four pairs who ${b('can’t stand each other')}. Are two teams enough?`, null, .5); S.beat(1, 'Opposites', `Everybody also gets an opposite. ${b('“not 1”')} means: the team where the 1 ${b('isn’t')}.`, () => [1, 2, 3, 4].forEach(x => S.show(`q${x}`)));
      const ask = i => { const [x, y] = this.pairs[i]; S.step(); S.beat([8, 9], 'Same?', `${b(`${x} and ${y}`)} don’t like each other. Are they already in the same pile? ${b('No')}, so we can keep them apart.`, () => { this.say(S, i); plain({ now: [`p${x}`, `p${y}`] }); }); return [x, y]; };
      for (const i of [0, 1]) { const [x, y] = ask(i); S.beat(11, `Move ${x}`, `The ${b(x)} can’t be with the ${y}. So it goes to ${b(`“not ${y}”`)}.${i ? '' : ' One pile will always be one team.'}`, onto(`p${x}`, `q${y}`)); S.beat(12, `Move ${y}`, `And the ${b(y)} goes to ${b(`“not ${x}”`)}.`, onto(`p${y}`, `q${x}`)); }
      ask(2); S.beat(11, 'Move 2', `The ${b(2)} goes to ${b('“not 4”')}, and its ${b('whole pile')} comes along.`, onto('p2', 'q4')); S.beat(12, 'Move 4', `And the pile of the ${b(4)} goes to ${b('“not 2”')}. Now there are only two piles left: the two teams.`, onto('p4', 'q2')); S.beat(12, 'Look!', `The ${b('2 and the 3')} are in one pile now! Both are against the 4, so they have to be ${b('together')}.`, () => plain({ done: ['p2', 'p3'] }));
      S.step(); S.beat([8, 9], 'Same?', `${b('2 and 3')} don’t like each other. Are they in the same pile? ${b('Yes!')}`, () => { this.say(S, 3); plain({ now: ['p2', 'p3'] }); }); S.beat(10, 'Return', `They have to be together, but they can’t. So two teams are ${b('not enough')}: False. 🎉`, () => plain({ bad: ['p2', 'p3'] }));
    } },

  // ---------- Number of Islands ----------
  'lc-200': { ...LAND, cam: [-.55, 4.2], high: 2.62, pad: 40, head: 8, room: 255,
    set(S) { this.T = grid(S, [[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]], v => v ? { label: 1, h: .28, c: 'done' } : { label: 0, h: .07, c: 'a' }); S.tray(`Islands ${b(0)}`); },
    run(S) {
      const T = this.T, on = p => () => T.paint({ now: [p] }), sink = p => () => { T.set(p, 0); T.paint({ now: [p] }); }, scan = (from, to) => { const i = p => T.all.findIndex(q => q + '' === p + ''); return T.all.slice(i(from), i(to) + 1).map(on); };
      const Sink = (p, lines, text) => S.beat(lines, 'Sink it', text, sink(p));
      S.step(); S.beat([1, 10], 'Start', `Green blocks are land, and blue is water. We look at the cells one after the other, row by row.`);
      S.step(); S.beat([11, 12, 13], 'Land?', `Yes, right at the first cell. And we don’t know this land yet.`, on([0, 0])); S.beat(14, 'Count', `So that’s ${b('island 1')}.`, () => S.tray(`Islands ${b(1)}`), .6);
      S.step(); Sink([0, 0], [15, 3, 4, 5], `Now the whole island has to go, so we ${b('never count it again')}. This cell sinks first: it becomes water.`);
      S.step(); S.beat([6, 3, 4], 'Go below', `${b('Below')} it is more land.`, on([1, 0])); Sink([1, 0], 5, `Sink it, too.`); S.beat([6, 7, 8, 9], 'Look around', `Around it, there’s only water. So this one is finished.`, null, .5);
      S.step(); S.beat([8, 3, 4], 'Go right', `We go back to the first cell. On its ${b('right')} is land.`, [on([0, 0]), on([0, 1])]); Sink([0, 1], 5, `Sink it. That was the whole first island.`); S.beat([6, 7, 8, 9], 'Look around', `Nothing new around it.`, null, .5);
      S.step(); S.beat([11, 12, 13], 'Land?', `We go on, row by row. Water, water, … here’s land that we don’t know yet!`, scan([0, 1], [1, 3]), .4); S.beat(14, 'Count', `That’s ${b('island 2')}.`, () => S.tray(`Islands ${b(2)}`), .6);
      S.step(); Sink([1, 3], [15, 3, 4, 5], `Sink it. Then look below, above, right and left.`);
      S.step(); S.beat([6, 3, 4], 'Go below', `${b('Below')} is more land.`, on([2, 3])); Sink([2, 3], 5, `Sink it.`);
      S.step(); S.beat([9, 3, 4], 'Go left', `Below and on the right, the grid ends. But on the ${b('left')} is one more.`, on([2, 2])); Sink([2, 2], 5, `Sink it. Now this island is done, too.`); S.beat([6, 7, 8, 9], 'Look around', `Nothing new around it.`, null, .5);
      S.step(); S.beat([11, 12, 13], 'The rest', `We look at the last cells, but everything is water now.`, scan([2, 0], [2, 3]), .4); S.beat(16, 'Return', `We started to sink ${b('2')} times. So there were ${b('2 islands')}. 🎉`, () => T.paint());
    } },

  // ---------- Max Area of Island ----------
  'lc-695': { ...LAND, ran: { 1: '6,7,9,10|3,4,5' }, cam: [-.55, 7.05], high: 2.62, pad: 34, head: 4, room: 255,
    set(S) {
      const T = this.T = grid(S, [[0, 1, 0, 0], [1, 1, 0, 1], [0, 1, 0, 1]], v => v ? { label: 1, h: .28, c: 'done' } : { label: 0, h: .07, c: 'a' });
      S.floor('one', 4.45, 5.35, .5, 1.32); S.floor('two', 5.8, 6.7, .5, 1.32); [[0, 1], [1, 1], [2, 1], [1, 0], [1, 3], [2, 3]].forEach((p, i) => small(S, T, p, `p${i}`, i < 4 ? i + 1 : i - 3, 'b', .28));
      S.mark('one', 'island 1', 4.9, 0, .5); S.mark('two', 'island 2', 6.25, 0, .5);
    },
    run(S) {
      const T = this.T, on = p => () => T.paint({ now: [p] }); let n = 0;
      const take = p => { const i = n++, two = i > 3, k = two ? i - 4 : i; S.beat(6, 'Sink it', `Sink it, so we don’t count it twice.`, () => { T.set(p, 0); T.paint({ now: [p] }); S.show(`p${i}`); }); S.beat(7, 'Count it', `${k ? `That’s cell number ${b(k + 1)} of this island.` : `The pile of this island gets its ${b('first')} block.`}`, () => S.slide(`p${i}`, two ? 6.25 : 4.9, .6, k * .3)); };
      S.step(); S.beat([1, 9, 10], 'Start', `Every island gets its own pile, with one block for each cell. The ${b('highest pile')} wins.`);
      S.step(); S.beat([9, 10, 3, 4], 'Land?', `The second cell is land. A ${b('new island')}!`, [on([0, 0]), on([0, 1])]); take([0, 1]);
      S.step(); S.beat([7, 3, 4], 'Go below', `Below it is more land.`, on([1, 1])); take([1, 1]);
      S.step(); S.beat([7, 3, 4], 'Go below', `And below that, too.`, on([2, 1])); take([2, 1]);
      S.step(); S.beat([8, 3, 4], 'Go left', `Here’s nothing new, so we go back up. On the ${b('left')} is one more.`, [on([1, 1]), on([1, 0])]); take([1, 0]); S.beat([7, 8], 'Add up', `No more land around. All the cells together return 1 + 1 + 1 + 1 = ${b(4)}.`, S.sum([['p0', 'b', 1], '+', ['p1', 'b', 1], '+', ['p2', 'b', 1], '+', ['p3', 'b', 1], '=', 4], { first: () => T.paint() }));
      S.step(); S.beat([9, 10, 3, 4], 'Land?', `We go on, row by row. Here’s a ${b('new island')}, so we begin a new pile.`, [[1, 1], [1, 2], [1, 3]].map(on), .5); take([1, 3]);
      S.step(); S.beat([7, 3, 4], 'Go below', `Below it is more land.`, on([2, 3])); take([2, 3]);
      S.step(); S.beat([9, 10], 'The largest', `4 or 2? The first pile is higher, so the answer is ${b(4)}. 🎉`, S.sum([['p3', 'now', 4], '>', ['p5', 'b', 2]], { bad: 1, first: () => T.paint(), then: () => S.color('done', 'p0', 'p1', 'p2', 'p3') }));
    } },

  // ---------- Clone Graph ----------
  'lc-133': { cam: [-.45, 6.3], high: 2.55, tilt: .04, slim: 1, pad: 56, head: 12, room: 265, pins: { old: up('mid') },
    links: { o12: ['o1', 'o2'], o23: ['o2', 'o3'], o34: ['o3', 'o4'], o14: ['o4', 'o1'], k12: ['k1', 'k2'], k23: ['k2', 'k3'], k34: ['k3', 'k4'], k14: ['k4', 'k1'] }, said: { 6: [['old', '', '3'], ['clone', '↩', '3']] },
    set(S) { const P = { 1: [0, 1.95], 2: [1.75, 1.95], 3: [1.75, .35], 4: [0, .35] }; this.O = net(S, P, 'o'); this.K = net(S, P, 'k', { label: x => `${x}′` }); for (const x of this.K.all) S.show(`k${x}`, 0); S.link('', 'o12', 'o23', 'o34', 'o14'); S.mark('o', 'the original', .9, .1); S.mark('k', 'the copy', 5.1, .1); },
    run(S) {
      const { O, K } = this, made = [], see = (now, known) => { O.paint({ a: made, ...(now ? { now } : {}) }); K.paint({ done: made, ...(known ? { now: known } : {}) }); }, home = x => [K.pos[x][0] + 4.15, K.pos[x][1]];
      const go = (x, from, lines) => S.beat(lines, `Go to ${x}`, from ? `The ${from} has the neighbor ${b(x)}. That one isn’t in ${c('copy')} yet.` : `We begin at the ${b(1)}. It isn’t in ${c('copy')} yet.`, () => { S.pin({ old: `o${x}` }); see(x); });
      const make = x => S.beat(5, 'Copy it', `So make a copy, and write it down ${b('immediately')}.`, [() => { S.show(`k${x}`); S.color('done', `k${x}`); }, () => { made.push(x); S.sit(`k${x}`, home(x)); }]);
      const have = (x, from, l) => S.beat([6, 7, 3, 4], `Ask for ${x}`, `The ${b(from)} asks for its neighbor ${b(x)}. We ${b('already have')} that copy, so just connect it.`, [() => { S.pin({ old: `o${x}` }); see(null, x); }, () => { S.link('good', l); }]);
      S.step(); S.beat(1, 'Start', `The dictionary ${c('copy')} will know the copy of every node. It’s still empty.`);
      S.step(); go('1', 0, [9, 3]); make('1');
      S.step(); go('2', '1', [6, 7, 3]); make('2');
      S.step(); have('1', '2', 'k12');
      S.step(); go('3', '2', [6, 7, 3]); make('3');
      S.step(); have('2', '3', 'k23'); go('4', '3', [6, 7, 3]); make('4');
      S.step(); have('1', '4', 'k14'); have('3', '4', 'k34');
      S.step(); S.beat(8, 'Go back', `Nobody has a new neighbor anymore. So all the calls return their copies.`, () => { S.hide(); see(); }, .6); S.beat(9, 'Return', `All the nodes and all the lines are copied. 🎉`, null, .5);
    } },

  // ---------- Walls and Gates ----------
  'lc-286': { ...LAND, list: QUEUE, cam: [-.55, 7.05], high: 3.5, pad: 30, head: 4, room: 265,
    set(S) {
      const I = Infinity, T = this.T = grid(S, [[I, -1, 0], [I, I, I], [I, -1, I], [0, -1, I]], v => v === -1 ? { label: '🧱', h: .3, c: 'dim' } : v === 0 ? { label: '🚪', h: .08, c: 'done' } : v === I ? { label: '∞', h: .08, c: '' } : { label: v, h: .08 + v * .07, c: 'a' });
      S.floor('queue', 3.95, 6.55, 1.1, 1.95); S.mark('queue', 'queue', 5.25, 0, 1.1); const far = { '02': 0, 30: 0, 12: 1, 20: 1, 22: 2, 11: 2, 10: 2, 32: 3, '00': 3 }; for (const k in far) small(S, T, [+k[0], +k[1]], `q${k}`, far[k], far[k] ? 'a' : 'done');
    },
    run(S) {
      const T = this.T, q = p => `q${p[0]}${p[1]}`, line = [], X = k => 4.4 + k * .82, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const join = p => { const k = line.length; line.push(p); return [() => S.show(q(p)), () => S.slide(q(p), X(k), 1.2)]; };
      const take = p => { line.shift(); const l = [...line]; return [() => { T.paint({ now: [p] }); S.show(q(p), 0); }, () => l.forEach((r, k) => S.slide(q(r), X(k), 1.2))]; };
      S.step(); S.beat([2, 3, 4], 'Both gates', `Both gates go into the ${c('queue')}. So they start ${b('at the same time')}.`, [...join([0, 2]), ...join([3, 0])]);
      const wave = text => {
        S.step(); let first = text; const round = [...line];
        for (const p of round) {
          const v = T.get(p), new_ = D.map(([r, k]) => [p[0] + r, p[1] + k]).filter(n => T.G[n[0]]?.[n[1]] === Infinity), what = v ? `a ${b(v)}` : 'a gate';
          if (!new_.length) { S.beat([6, 7, 8, 9, 10, 11], `Take ${v}`, `${first}We take ${what}. It has no empty room around it.`, take(p)); first = ''; continue; }
          S.beat([6, 7, 8, 9], `Take ${v}`, `${first}We take ${what} from the front of the queue.`, take(p)); first = '';
          S.beat([10, 11, 12, 13, 14], `Write ${v + 1}`, `${new_.length > 1 ? `${new_.length} empty rooms are` : 'One empty room is'} next to it. ${new_.length > 1 ? 'They get' : 'It gets'} ${v} + 1 = ${b(v + 1)}, and ${new_.length > 1 ? 'join' : 'joins'} the queue at the end.`, (js => [...S.sum([[T.id(p), 'now', v], '+', 1, '=', v + 1], { to: new_.map(T.id), then: () => new_.forEach((n, i) => { T.set(n, v + 1); js[i][0](); }) }), ...js.map(j => j[1])])(new_.map(n => { T.G[n[0]][n[1]] = v + 1; return join(n); })));
        }
      };
      wave(`Wave ${b(1)}. `); wave(`Wave ${b(2)}. `); wave(`Wave ${b(3)}. `); wave('');
      S.beat(5, 'Finished', `The queue is empty, and every room knows its nearest gate. 🎉`, () => T.paint(), .6);
    } },

  // ---------- Rotting Oranges ----------
  'lc-994': { ...LAND, cam: [-.55, 3.2], high: 2.65, pad: 40, head: 8, room: 255, ran: { 3: '10,11,12,13,14,15,16,17,18,19,20,21|8,9' },
    said: { 2: [['grid[0][2]', '1', '2'], ['grid[1][1]', '1', '2'], ['wave', '', '[(1, 1), (0, 2)]'], ['fresh', '4', '2']], 3: [['grid[2][1]', '1', '2'], ['wave', '', '[(2, 1)]'], ['fresh', '2', '1'], ['minutes', '2', '3']] },
    set(S) { this.T = grid(S, [[2, 1, 1], [1, 1, 0], [0, 1, 1]], v => v === 2 ? { label: '🦠', h: .3, c: 'bad' } : v ? { label: '🍊', h: .3, c: '' } : { label: '', h: .07, c: 'dim' }); this.tray = (m, f) => S.tray(`Minutes ${b(m)} &nbsp; Fresh ${b(f)}`); this.tray(0, 6); },
    run(S) {
      const T = this.T, D = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let wave = [[0, 0]], fresh = 6;
      S.step(); S.beat([4, 5], 'First wave', `Yellow is the ${c('wave')}: all the oranges that infect others in the next minute. At first, that’s only one.`, () => T.paint({ now: wave })); S.beat([6, 7], 'Count', `And ${b(6)} oranges are still fresh.`, null, .5);
      const say = ['', `The rotten orange infects its fresh neighbors: ${b('below')} and on the ${b('right')}.`, `Both yellow ones infect ${b('at the same time')}. They share the orange in the middle, so only two new ones come.`, `The one in the middle infects the one ${b('below')} it. The other one finds nobody.`, `It infects the last one, on the ${b('right')}.`];
      for (let m = 1; m <= 4; m++) {
        const next = [], moves = [], now = wave; for (const p of now) for (const [r, k] of D) { const n = [p[0] + r, p[1] + k]; if (T.G[n[0]]?.[n[1]] === 1) { T.G[n[0]][n[1]] = 2; next.push(n); const f = --fresh; moves.push(() => { T.set(n, 2); S.hop(T.id(n)); this.tray(m - 1, f); }); } }
        S.step(); S.beat([10, 11, 12, 13, 14, 15, 16, 17, 18, 19], 'Infect', say[m], moves); wave = next; const f = fresh;
        S.beat([20, 21], 'Next minute', `Minute ${b(m)} is over. ${f ? `${next.length > 1 ? 'The new ones are' : 'The new one is'} the next wave.` : 'Nobody is left to infect.'}`, () => { T.paint({ now: next }); this.tray(m, f); }, .8);
      }
      S.step(); S.beat([8, 22], 'Return', `No fresh ones are left. It took ${b(4)} minutes. 🎉`, () => T.paint());
    } },

  // ---------- Pacific Atlantic Water Flow ----------
  'lc-417': { ...LAND, back: [.26, -.88], cam: [-1.05, 4], high: 3.3, below: .5, pad: 30, head: 6, room: 285, ran: { 1: '3,23|4,5,6,7,8,9,10,11', 5: '3,18,23|4,5,6,7,8,9,10,11,12,13,14', 6: '5,6,7,8,9,10,11,12,13,14,15,16,17|4' },
    said: { 1: [['len(seen)', '', '5']], 2: [['row', '', '0'], ['col', '', '2'], ['near_height', '', '4'], ['seen', 0, ['(1, 1)', '(1, 2)']]], 3: [['row', '0', '1'], ['near_height', '4', '5'], ['seen', 0, ['(2, 2)']]], 4: [['row', '1', '2'], ['near_height', '5', '6'], ['seen', 0, ['(2, 1)']]], 5: [['len(seen)', '9', '5']], 6: [['row', '', '2'], ['col', '', '0'], ['near_height', '', '8'], ['seen', 0, ['(1, 1)', '(1, 0)']]] },
    set(S) {
      const T = this.T = grid(S, [[1, 2, 3], [8, 9, 4], [7, 6, 5]], v => ({ label: v, h: .08 + v * .03, c: '' })); S.now.shelf.ground.o = 0;
      const sea = (id, x, y, c, w, d, label = '') => S.put(id, x, y, { label, c, w, d, h: .05 }); sea('p', .71, 3, 'a', 3.5, .5, 'Pacific'); sea('a', 1.29, -.58, 'b', 3.5, .5, 'Atlantic'); for (const y of [0, 1, 2]) { sea(`p${y}`, -.79, y, 'a', .5); sea(`a${y}`, 2.79, y, 'b', .5); }
      for (const p of T.all) for (const [k, dx, color] of [['x', -.3, 'a'], ['y', .3, 'b']]) { const [x, y] = T.at(p); S.put(`${k}${p.join('')}`, x + dx, y, { s: .08 + T.get(p) * .03, c: color, o: 0, w: .24, h: .07, d: .26 }); }
    },
    run(S) {
      const T = this.T, D = [[1, 0], [-1, 0], [0, 1], [0, -1]], got = { a: [], b: [] }, chip = (o, p) => `${o === 'a' ? 'x' : 'y'}${p.join('')}`, name = p => T.get(p);
      // Everything that this ocean has reached. The cell where we stand is yellow, and a little higher.
      const see = (o, now) => { T.paint({ [o]: got[o] }); for (const p of got[o]) S.show(chip(o, p)); for (const q of T.all) S.lift(chip(o, q), 0); if (now) { S.color('now', T.id(now)); S.lift(T.id(now), .1); S.lift(chip(o, now), .1); for (const k of 'ab') if (k !== o) S.lift(chip(k, now), .1); } };
      const clean = () => { for (const p of T.all) for (const k of 'xy') S.lift(`${k}${p.join('')}`, 0); };
      const from = (o, p, find, why) => S.beat(find ? [5, 6, 7, 8, 12, 13, 15, 16, 17] : [5, 6, 7, 8, 12, 13, 14], `From ${name(p)}`, why, [() => { clean(); see(o, p); }, ...(q => S.sum([[T.id(q), 'now', name(q)], name(q) > name(p) ? '>' : '<', [T.id(p), '', name(p)]], { bad: find ? [] : 0 }))(find || [2, 1]), ...(find ? [() => { got[o].push(find); clean(); see(o, p); S.hop(T.id(find)); S.hop(chip(o, find)); }] : [])]);
      S.step(); S.beat([19, 20], 'Pacific', `Every block is as high as its number, and water flows down. The ${b('Pacific')} (blue) touches the top and the left side.`, () => ['p', 'p0', 'p1', 'p2'].forEach(x => S.hop(x))); S.beat([21, 22], 'Atlantic', `The ${b('Atlantic')} (pink) touches the bottom and the right side.`, () => ['a', 'a0', 'a1', 'a2'].forEach(x => S.hop(x)));
      S.step(); S.beat([23, 3], 'Pacific cells', `We go backward: we begin at the ${b('Pacific')}, and only climb ${b('up')}. It touches 5 cells.`, () => { got.a.push([0, 0], [0, 1], [0, 2], [1, 0], [2, 0]); see('a'); });
      S.step(); from('a', [2, 0], null, `Next to the ${b(7)} is the 6. That would be ${b('downhill')}, so we don’t go there.`); from('a', [1, 0], [1, 1], `From the ${b(8)}, we can climb up to the ${b(9)}.`); from('a', [0, 2], [1, 2], `And from the ${b(3)}, up to the ${b(4)}.`);
      S.step(); from('a', [1, 2], [2, 2], `From the ${b(4)}, we climb up to the ${b(5)}.`);
      S.step(); from('a', [2, 2], [2, 1], `From the ${b(5)}, up to the ${b(6)}. Now the Pacific reaches ${b('all')} the cells.`);
      S.step(); S.beat([18, 23, 3], 'Atlantic cells', `Now the same from the ${b('Atlantic')}. It touches 5 cells, too. The small blue blocks remember the Pacific.`, [() => { clean(); T.paint(); }, () => { got.b.push([2, 0], [2, 1], [2, 2], [0, 2], [1, 2]); see('b'); }]);
      S.step(); from('b', [1, 2], [1, 1], `From the ${b(4)}, we climb up to the ${b(9)}. The 3 above it is there already.`); from('b', [2, 0], [1, 0], `And from the ${b(7)}, up to the ${b(8)}. Nobody gets up to the 1 and the 2, because they’re the lowest.`);
      S.step(); S.beat(23, 'Both', `Which cells have a blue ${b('and')} a pink block? These ${b(7)}.`, () => { clean(); T.paint({ a: [[0, 0], [0, 1]], done: got.b }); }); S.beat(24, 'Return', `From 3, 8, 9, 4, 7, 6 and 5, the water reaches both oceans. 🎉`, null, .5);
    } },

  // ---------- Surrounded Regions ----------
  'lc-130': { ...LAND, cam: [-.55, 5.5], high: 3.45, pad: 30, head: 4, room: 265, ran: { 1: '3,4,10,11,12|', 4: '3,4,5,6,7,8,9,13,14,15|10,11,12' }, said: { 4: [['board[2][3]', 'O', 'S'], ['row', '', '2'], ['col', '', '3']] },
    set(S) { this.T = grid(S, ['XXXXX', 'XOOXO', 'XXXOO', 'XXXXX'].map(w => [...w]), v => v === 'X' ? { label: 'X', h: .26, c: 'dim' } : { label: v, h: .07, c: v === 'O' ? 'a' : 'done' }); },
    run(S) {
      const T = this.T, on = p => () => T.paint({ now: [p] }), save = p => () => { T.set(p, 'S'); T.paint({ now: [p] }); };
      S.step(); S.beat(1, 'Start', `The X’s are walls, and the O’s are ponds between them. We have two ponds. Which one is ${b('surrounded')}?`);
      S.step(); S.beat([10, 11, 12, 3, 4], 'The border', `We only walk along the ${b('border')}: X, X, X, and here’s an O, on the right side.`, [[0, 0], [0, 4], [1, 0], [1, 4]].map(on), .7);
      S.step(); S.beat([3, 4, 5], 'Save it', `An O at the border can’t be surrounded. So it’s ${b('safe')}: turn it into an ${b('S')}.`, save([1, 4]));
      S.step(); S.beat([6, 3, 4], 'Go below', `The O ${b('below')} is connected to it.`, on([2, 4])); S.beat(5, 'Save it', `So it’s safe, too.`, save([2, 4]));
      S.step(); S.beat([9, 3, 4], 'Go left', `This O isn’t at the border itself. But it’s ${b('connected')} to a safe one, and that’s enough.`, on([2, 3])); S.beat(5, 'Save it', `So it’s safe.`, save([2, 3])); S.beat([13, 14, 15], 'The rest', `The rest of the border has only X’s.`, () => T.paint(), .5);
      S.step(); S.beat([16, 17, 18], 'Not saved', `Now we look at all the cells. Nobody saved these two, so they’re ${b('surrounded')}.`, () => T.paint({ bad: [[1, 1], [1, 2]] }));
      S.step(); S.beat([18, 19], 'Turn them', `They turn into X’s. And each S becomes an O again. 🎉`, [() => { T.set([1, 1], 'X'); T.paint({ now: [[1, 1]], bad: [[1, 2]] }); }, () => { T.set([1, 2], 'X'); T.paint({ now: [[1, 2]] }); }, () => { for (const p of [[1, 4], [2, 3], [2, 4]]) T.set(p, 'O'); T.paint(); }]);
    } },

  // ---------- Course Schedule ----------
  'lc-207': { cam: [-.35, 5.75], high: 4.05, tilt: .03, slim: 1, pad: 40, head: 4, room: 290, pins: { course: up('mid') },
    ...courses([[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]], { 0: [.1, 2.4], 1: [1.8, 3.1], 2: [1.8, 1.72], 3: [3.55, 2.4], 4: [5.3, 2.4] }, 'free', { count: `An arrow says which course comes first. So every arrow puts a ${b('weight')} on the course that has to wait.`, end: `Are all 5 courses in the list? ${b('Yes!')} So we can finish everything. 🎉` }) },

  // ---------- Course Schedule II ----------
  'lc-210': { cam: [-.35, 4.1], high: 4.05, tilt: .03, slim: 1, pad: 40, head: 4, room: 290, pins: { course: up('mid') },
    ...courses([[1, 0], [2, 0], [3, 1], [3, 2]], { 0: [.1, 2.4], 1: [1.85, 3.1], 2: [1.85, 1.72], 3: [3.6, 2.4] }, 'order', { count: `Like in Course Schedule: every arrow puts a ${b('weight')} on the course that has to wait.`, end: `The list has all ${b(4)} courses. And it’s already in a valid order: 0, 1, 2, 3. 🎉` }) },

  // ---------- Graph Valid Tree ----------
  'lc-261': { cam: [-.85, 4], high: 3.25, tilt: .03, slim: 1, pad: 52, head: 12, room: 285, pins: { a: up('mid'), b: up('mid') }, links: lines(TREE),
    set(S) { this.U = union(S, { 0: [1.75, 2.6], 1: [0, 1.4], 2: [1.75, 1.2], 3: [3.5, 1.4], 4: [0, 0] }, TREE); },
    run(S) {
      const U = this.U, T = U.T;
      S.step(); S.beat(1, 'Count', `A tree with 5 nodes needs exactly 5 − 1 = ${b('4 lines')}. Count them: 1, 2, 3, 4. That fits, so go on.`, [...S.sum([[null, 'dummy', 5], '−', 1, '=', 4]), ...TREE.map((_, i) => () => S.link('now', `e${i}`)), () => S.link('soft', 'e0', 'e1', 'e2', 'e3')], .7);
      S.step(); S.beat(3, 'Bosses', `The small pink block says who’s the ${b('boss')}. At first, everybody is their own boss.`, U.show);
      TREE.forEach(([p, q], i) => {
        const far = U.boss[p] !== `${p}`; S.step(); S.beat(far ? [9, 5, 6, 7] : i ? [9, 5, 7] : [4, 9, 5, 7], `Line ${p}–${q}`, `${U.who(p)}, and the ${b(q)} is its own boss. They’re ${b('different')}, so there’s no ring.`, U.look(i));
        const top = U.boss[p]; S.step(); S.beat([10, 12], 'Join them', `So join them: the ${b(top)} is now the boss of the ${q}.`, U.join(i));
      });
      S.step(); S.beat(13, 'Return', `All 4 lines connected something new, and there was never a ring. So everybody has the same boss, and it’s a ${b('tree')}. 🎉`, () => { S.hide(); T.paint({ done: T.all }); });
    } },

  // ---------- Number of Connected Components ----------
  'lc-323': { cam: [-.85, 5.2], high: 2.75, tilt: .03, slim: 1, pad: 60, head: 14, room: 270, pins: { a: up('mid'), b: up('mid') }, links: lines(GROUPS), ran: { 4: '3,4,5,7,8|6' },
    set(S) { this.U = union(S, { 0: [.95, 2.1], 1: [0, .35], 2: [1.9, .35], 3: [3.35, 2.1], 4: [3.35, .35], 5: [4.85, 1.25] }, GROUPS); this.U.show(); S.tray(`Groups ${b(6)}`); },
    run(S) {
      const U = this.U, T = U.T; let n = 6;
      S.step(); S.beat(1, 'Start', `The small pink block says who’s the ${b('boss')}. Everybody is their own boss, so that’s ${b(6)} groups.`);
      GROUPS.slice(0, 3).forEach(([p, q], i) => {
        const far = U.boss[p] !== `${p}`; S.step(); S.beat(far ? [6, 7, 3, 4, 5] : [6, 7, 3, 5], `Line ${p}–${q}`, `${U.who(p)}, and the ${b(q)} is its own boss.`, U.look(i));
        const top = U.boss[p], k = --n; S.beat([8, 9], 'Join them', `That’s ${b('not the same')}, so the ${b(top)} becomes the boss of the ${q}.`, U.join(i)); S.beat(10, 'Count', `Two groups became one. Now there are ${b(k)}.`, () => S.tray(`Groups ${b(k)}`), .5);
      });
      S.step(); S.beat([6, 7, 3, 4, 5], 'Line 0–2', `${U.who('0')}, and the ${b(2)} has the boss ${b(0)}, too.`, U.look(3)); S.beat(8, 'The same', `They’re already in the same group. So ${b('nothing changes')}.`, () => { S.hide(); U.plain(); S.link('soft', 'e3'); }, .7);
      S.step(); S.beat(11, 'Return', `${b(3)} groups: one with three, one with two, and the 5 alone. 🎉`, () => { T.paint({ a: ['0', '1', '2'], done: ['3', '4'] }); });
    } },

  // ---------- Redundant Connection ----------
  'lc-684': { cam: [-2.6, 2.4], high: 2.8, tilt: .03, slim: 1, pad: 56, head: 12, room: 275, pins: { a: up('mid'), b: up('mid') }, links: lines(RING), ran: { 0: '1|6' },
    set(S) { this.U = union(S, { 1: [0, 2.1], 2: [1.9, 2.1], 3: [1.9, .35], 4: [0, .35], 5: [-1.75, 2.1] }, RING); this.U.show(); },
    run(S) {
      const U = this.U, T = U.T;
      S.step(); S.beat(1, 'Start', `The small pink block says who’s the ${b('boss')}. At first, everybody is alone. Now we add the lines one after the other.`);
      RING.slice(0, 3).forEach(([p, q], i) => {
        const far = U.boss[p] !== `${p}`; S.step(); S.beat(far ? [6, 7, 3, 4, 5] : [6, 7, 3, 5], `Line ${p}–${q}`, `${U.who(p)}, and the ${b(q)} is its own boss.`, U.look(i));
        S.beat([8, 10], 'Join them', `Two ${b('different')} groups. So this line is needed, and the ${b(U.boss[p])} becomes the boss of the ${q}.`, U.join(i));
      });
      S.step(); S.beat([6, 7, 3, 4, 5], 'Line 1–4', `${U.who('1')}. And the ${b(4)} has the boss ${b(1)}, too!`, U.look(3)); S.beat(8, 'The same!', `They’re ${b('already connected')}: over the 2 and the 3. So this line closes a ring.`, () => { S.hide(); U.plain(); S.link('bad', 'e3'); T.paint({ bad: ['1', '4'] }); }); S.beat(9, 'Return', `So the line ${b('1–4')} is the one too many. 🎉`, null, .5);
    } },

  // ---------- Word Ladder ----------
  'lc-127': { cam: [-.6, 7.65], high: 2.9, tilt: .02, slim: 1, pad: 40, head: 6, room: 270, pins: {}, links: Object.fromEntries(Object.entries(WORDS).map(([k, l]) => [k, l.map(x => 'n' + x)])),
    set(S) { this.T = net(S, { hit: [0, 1.15], hot: [1.75, 1.15], dot: [3.5, 2.05], lot: [3.5, .25], dog: [5.25, 2.05], log: [5.25, .25], cog: [7, 1.15] }, 'n', { w: .98 }); S.tray(`Words ${b('–')}`); },
    run(S) {
      const T = this.T, near = x => Object.entries(WORDS).filter(([, l]) => l.includes(x)).map(([k, l]) => [k, l.find(y => y !== x)]); let wave = ['hit'], n = 1; const seen = ['hit'];
      const group = (p, over, words) => () => { S.link('soft', ...Object.keys(WORDS).filter(k => S.now.link[k] !== null)); S.flag(`n${over}`, p); T.paint({ a: words }); S.link('now', ...Object.keys(WORDS).filter(k => WORDS[k].every(x => words.includes(x)))); };
      S.step(); S.beat([5, 6, 3, 4], 'Patterns', `Every word has three patterns. For example, ${b('dot')} fits *ot, d*t and do*.`, () => { S.flag('ndot', '*ot  d*t  do*'); T.paint({ now: 'dot' }); });
      S.beat(7, 'Neighbors', `Words with the ${b('same pattern')} differ in only one letter. So they’re neighbors, and get a line.`, [group('*ot', 'hot', ['hot', 'dot', 'lot']), group('do*', 'dot', ['dot', 'dog']), group('lo*', 'lot', ['lot', 'log']), group('*og', 'cog', ['dog', 'log', 'cog']), () => { S.flag(null); T.paint(); S.link('soft', 'w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7'); }], 1.1);
      S.step(); S.beat(8, 'Start', `Yellow is the ${c('wave')}. It begins at ${b('hit')}, so that’s the first word.`, () => { T.paint({ now: 'hit' }); S.tray(`Words ${b(1)}`); });
      while (!wave.includes('cog')) {
        const from = wave, all = from.flatMap(near), next = [...new Set(all.map(x => x[1]))].filter(x => !seen.includes(x)), old = [...seen], k = ++n; seen.push(...next); wave = next; S.step();
        S.beat([12, 13, 14], 'Neighbors', from[0] === 'hit' ? `Which words are one letter away from ${b('hit')}? With h*t, it’s ${b('hot')}.` : `Which words are one letter away from ${names(from)}?`, () => S.link('now', ...all.map(x => x[0])));
        S.beat([15, 16, 17], 'Next wave', `${from.length > 1 || old.length > 1 ? 'Only words that we don’t know yet: ' : 'So the next wave is '}${names(next)}. That’s one more word on the way.`, () => { S.link('soft', ...all.map(x => x[0])); T.paint({ done: old, now: next }); S.tray(`Words ${b(k)}`); });
      }
      S.step(); S.beat(10, 'Reached?', `Yes, ${b('cog')} is in the wave.`, () => T.paint({ done: seen, now: 'cog' }), .6); S.beat(11, 'Return', `For example hit → hot → dot → dog → cog: that’s ${b(5)} words. 🎉`, () => { T.paint({ done: ['hit', 'hot', 'dot', 'dog', 'cog'] }); S.link('good', 'w8', 'w0', 'w3', 'w6'); });
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
