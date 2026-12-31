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
      const ask = i => { const [x, y] = this.pairs[i]; S.step(); S.beat([8, 9], S.narrow ? 'Same?' : 'Same pile?', `${b(`${x} and ${y}`)} don’t like each other. Are they already in the same pile? ${b('No')}, so we can keep them apart.`, () => { this.say(S, i); plain({ now: [`p${x}`, `p${y}`] }); }); return [x, y]; };
      for (const i of [0, 1]) { const [x, y] = ask(i); S.beat(11, `${x} to not ${y}`, `The ${b(x)} can’t be with the ${y}. So it goes to ${b(`“not ${y}”`)}.${i ? '' : ' One pile will always be one team.'}`, onto(`p${x}`, `q${y}`)); S.beat(12, `${y} to not ${x}`, `And the ${b(y)} goes to ${b(`“not ${x}”`)}.`, onto(`p${y}`, `q${x}`)); }
      ask(2); S.beat(11, '2 to not 4', `The ${b(2)} goes to ${b('“not 4”')}, and its ${b('whole pile')} comes along.`, onto('p2', 'q4')); S.beat(12, '4 to not 2', `And the pile of the ${b(4)} goes to ${b('“not 2”')}. Now there are only two piles left: the two teams.`, onto('p4', 'q2')); S.beat(12, 'Look!', `The ${b('2 and the 3')} are in one pile now! Both are against the 4, so they have to be ${b('together')}.`, () => plain({ done: ['p2', 'p3'] }));
      S.step(); S.beat([8, 9], S.narrow ? 'Same?' : 'Same pile?', `${b('2 and 3')} don’t like each other. Are they in the same pile? ${b('Yes!')}`, () => { this.say(S, 3); plain({ now: ['p2', 'p3'] }); }); S.beat(10, 'Return', `They have to be together, but they can’t. So two teams are ${b('not enough')}: False. 🎉`, () => plain({ bad: ['p2', 'p3'] }));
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
