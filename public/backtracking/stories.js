// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i), val = (n, v) => `<span>${c(n)} ${b(v)}</span>`, wide = i => ({ link: 0, o: 0, ...i });

  // ---------- the tree of choices ----------
  // Every choice is a branch. We walk down to choose, and back up to undo it. N: { name: [x, row, the block above, label, second line] }
  const choices = (S, N, { v = .95, w = .8, h = .56, c: root = 'dummy' } = {}) => {
    const all = Object.keys(N), rows = Math.max(...all.map(k => N[k][1])), at = k => [N[k][0], (rows - N[k][1]) * v], id = k => `n${k}`, done = new Set(), out = new Set();
    for (const k of all) { const [x, , up, label, sub] = N[k]; S.row([id(k)], x, 0, wide({ w: up === undefined ? Math.max(w, 1) : w, h, labels: [label], o: up === undefined ? 1 : 0, c: up === undefined ? root : '' })); if (sub) S.label(id(k), label, sub); S.sit(id(k), at(k)); if (up !== undefined) S.now.up[id(k)] = id(up); }
    const way = k => { const l = []; for (let q = N[k][2]; q !== undefined; q = N[q][2]) l.push(q); return l; };
    return { id, at, done, out, way,
      // We stand at k: the way to it is blue, results are green, and dead ends are red.
      look(k, color = 'now') { for (const q of all) S.color(done.has(q) ? 'done' : out.has(q) ? 'bad' : N[q][2] === undefined ? root : 'dim', id(q)); if (k === undefined) return; for (const q of way(k)) S.color('a', id(q)); S.color(color, id(k)); },
      add(k) { S.show(id(k)); this.look(k); } };
  };
  const TREE = { slim: 1, tilt: 0, pins: {}, pad: 30, head: 4 };

  // ---------- chess boards and letters ----------
  // You see them from above. Block g12 is in row 1 and column 2.
  const LAND = { back: [.2, -.78], deep: .92, flat: 1, slim: 1, tilt: 0, pins: {} };
  const board = (S, vals, look) => {
    const rows = vals.length, cols = vals[0].length, all = vals.flatMap((l, r) => [...l].map((_, k) => [r, k])), id = ([r, k]) => `g${r}${k}`; S.floor('ground', -.6, cols - .4, -.14, rows + .06);
    for (const [r, k] of all) S.put(id([r, k]), k, rows - 1 - r, look(vals[r][k], r, k)); return { rows, cols, all, id };
  };

  return {
  // ---------- The basics ----------
  'basics': { ...TREE, cam: [-.35, 4.75], high: 2.95, room: 275,
    set(S) { this.T = choices(S, { r: [2.2, 0, undefined, 'start'], 1: [.95, 1, 'r', 1], 2: [2.85, 1, 'r', 2], 3: [4.2, 1, 'r', 3], 12: [.25, 2, '1', '1 2'], 13: [1.55, 2, '1', '1 3'], 23: [2.85, 2, '2', '2 3'] }, { w: 1, h: .62, v: 1.02 }); S.tray(`${val('path', 'empty')} ${val('out', 'empty')}`); },
    run(S) {
      const { T } = this, path = [], out = [], tray = () => { const t = `${val('path', path.length ? path.join(', ') : 'empty')} ${val('out', out.length ? out.join(', ') : 'empty')}`; return () => S.tray(t); }, at = () => path.join('') || 'r';
      const add = (x, text) => { path.push(x); const k = at(), t = tray(); S.step(); S.beat([6, 7, 8], `Choose ${x}`, text, () => { T.add(k); t(); }); };
      const save = text => { const k = at(); out.push(path.join('+')); const t = tray(); S.step(); S.beat([3, 4, 5], 'Save it', text, () => { T.done.add(k); T.look(k, 'done'); t(); }); };
      const undo = text => { const x = path.pop(), k = at(), t = tray(); S.step(); S.beat(9, `Undo ${x}`, text, () => { T.look(k); t(); }); };
      S.step(); S.beat([1, 10], 'Start', `We want two numbers. We begin at the top, and nothing is chosen yet. ${c('path')} is ${b('empty')}.`, () => T.look('r'));
      add(1, `Choose the ${b(1)} first, and go down. Now we need one more number, a larger one.`); add(2, `Now choose the ${b(2)}. That makes two numbers.`); save(`Two numbers, so this way is ${b('complete')}. Save a copy of it.`);
      undo(`Take the 2 off again, and go back up. Now ${c('path')} is ${b('exactly like before')}.`); add(3, `The same place, but ${b('another choice')}: the 3.`); save(`That’s complete, too: ${b('1 and 3')}.`);
      undo(`Back up. After the 3, there’s ${b('no other number')} to try here.`); undo(`Everything with a 1 is done. So take the 1 off, too. We’re ${b('back at the top')}.`);
      add(2, `Now begin with the ${b(2)}. Only a larger number may follow, so 1 and 2 can’t come twice.`); add(3, `That’s only the ${b(3)}.`); save(`The third pair: ${b('2 and 3')}.`); undo(`One step back.`); undo(`And one more. We’re at the top again.`);
      path.push(3); { const t = tray(); S.step(); S.beat([6, 7, 8], 'Choose 3', `Begin with the ${b(3)}. But no larger number is left. It’s a ${b('dead end')}.`, [() => { T.add('3'); t(); }, () => { T.out.add('3'); T.look('3', 'bad'); }]); } undo(`So turn around. Now we’ve tried ${b('everything')}.`);
      S.step(); S.beat(11, 'Return', `Three ways. One single ${c('path')} was enough, because we undid every choice. 🎉`, () => T.look());
    } },

  // ---------- Leave no trace ----------
  'leave-no-trace': { ...LAND, cam: [-.75, 2.75], high: 2.75, pad: 34, head: 8, room: 270,
    set(S) { this.G = [[0, 6, 0], [5, 8, 7], [0, 9, 0]]; this.T = board(S, this.G, x => ({ label: x, h: x ? .26 : .12, c: x ? '' : 'dim' })); S.tray(`your bag: ${b(0)}`); },
    run(S) {
      const { T, G } = this, bag = [], id = p => `g${p}`, V = p => G[p[0]][p[1]], sack = () => { const l = bag.map(V), n = l.reduce((x, y) => x + y, 0); return () => S.tray(`your bag: ${b(l.length > 1 ? `${l.join(' + ')} = ${n}` : n)}`); };
      // The cells of our way hold a 0 now. They're blue.
      const look = (now, more = {}) => { const on = [...bag]; return () => { for (const [r, k] of T.all) { const p = `${r}${k}`, x = G[r][k], used = on.includes(p); S.label(id(p), used ? 0 : x); S.color(used ? 'a' : x ? '' : 'dim', id(p)); S.size(id(p), .92, !used && x ? .26 : .12); } if (now) S.color('now', id(now)); for (const k in more) S.color(k, ...more[k].map(id)); }; };
      const take = (p, lines, title, text) => { S.beat(lines, title, text, look(bag.at(-1), { now: [p] })); bag.push(p); const l = look(p), t = sack(); S.beat([6, 7], 'Take it', `Take the ${b(V(p))} and leave a ${b(0)}.${bag.length > 1 ? '' : ' So we can’t come back to this cell.'}`, () => { l(); S.hop(id(p)); t(); }); };
      const undo = (best, text) => { const p = bag.pop(), l = look(p), v = V(p), t = sack(); S.beat(10, 'Put it back', text, () => { l(); S.hop(id(p)); t(); }); S.beat(11, 'Return', `So from the ${v} on, the best way brings ${b(v + best)}.`, S.sum([[id(p), 'now', v], '+', [null, 'a', best], '=', v + best])); };
      const dead = (p, around, text) => S.beat([8, 9, 3, 4, 5], 'Look around', text, look(p, { bad: around }));
      S.step(); S.beat([12, 13, 3, 4, 5], 'First start', `Every cell can be the start. The first one has ${b('no gold')}, so it brings 0.`, look('00', {})); S.beat([12, 13], 'Next start', `The next cell has gold: the ${b(6)}. Let’s go in there.`, look('01'));
      S.step(); take('01', [3, 4, 6], 'Gold?', `Yes, there’s a ${b(6)}.`);
      S.step(); take('11', [8, 3, 4], 'Go below', `First, we look below. There’s an ${b(8)}.`);
      S.step(); take('21', [8, 3, 4], 'Go below', `Below the 8 is a ${b(9)}.`);
      S.step(); dead('21', ['11', '20', '22'], `Around the 9 are only zeros and the edge of the grid. The ${b('8 is a 0')} now, too.`); undo(0, `So go back, and ${b('put the 9 back')}. Another way might need it.`);
      S.step(); take('12', [8, 9, 3, 4], 'Go right', `Back at the 8. Above it is only our own 0. But on the right is a ${b(7)}.`);
      S.step(); dead('12', ['02', '22', '11'], `Around the 7, there’s ${b('no gold')} left either.`); undo(0, `Put the ${b(7)} back.`);
      S.step(); take('10', [9, 3, 4], 'Go left', `Back at the 8. The last direction is left, and there’s a ${b(5)}.`);
      S.step(); dead('10', ['00', '20', '11'], `Nothing is left around the 5.`); undo(0, `Put the ${b(5)} back.`);
      S.step(); S.beat([8, 9], 'The best of the 8', `The 8 has tried all four directions: 9, 0, 7 and 5. The best one is ${b(9)}.`, look('11', { done: ['21'] })); undo(9, `Put the ${b(8)} back.`);
      S.step(); undo(17, `The 6 had only one way, the one to the 8. Put the ${b(6)} back. Now the grid looks as if we’d ${b('never been there')}.`);
      S.step(); [['10', 22, '5 → 8 → 9'], ['11', 17, '8 → 9'], ['12', 24, '7 → 8 → 9'], ['21', 24, '9 → 8 → 7']].forEach(([p, v, w]) => S.beat([12, 13], `From ${V(p)}`, `The best way from the ${V(p)} is ${w}. It brings ${b(v)}.`, () => { look(p)(); S.tray(`best so far: ${b(Math.max(23, v))}`); }, .7));
      S.step(); S.beat(12, 'Return', `The best walk is 7, 8, 9, or the same one backward: ${b(24)}. 🎉`, look(undefined, { done: ['12', '11', '21'] }));
    } },

  // ---------- Twins stand in line ----------
  'twins-stand-in-line': { ...TREE, cam: [-.55, 4.15], high: 3.85, room: 290,
    set(S) { this.T = choices(S, { r: [1.85, 0, undefined, 'start'], a: [.5, 1, 'r', '1a'], ab: [0, 2, 'a', '1b'], abc: [0, 3, 'ab', '2'], ac: [1, 2, 'a', '2'], acb: [1, 3, 'ac', '1b'], x: [1.95, 1, 'r', '1b'], c: [3.1, 1, 'r', '2'], ca: [2.6, 2, 'c', '1a'], cab: [2.6, 3, 'ca', '1b'], y: [3.6, 2, 'c', '1b'] }, { v: 1.05, w: .78, h: .58 }); S.tray(`found: ${b('nothing yet')}`); },
    run(S) {
      const { T } = this, out = [], tray = () => { const t = out.join(', '); return () => S.tray(`found: ${b(t || 'nothing yet')}`); };
      const back = (up, text) => S.beat([17, 18], 'Take it back', text, up.map(q => () => T.look(q))), pick = (k, text, lines = [14, 15]) => S.beat(lines, 'Pick it', text, () => T.add(k)), full = (k, t) => { out.push(t.replace(/, /g, ' ').replace(/ /g, '\u00a0')); const show = tray(); S.beat([5, 6, 7], 'Write it down', `All three are in: ${b(t)}.`, () => { T.done.add(k); T.look(k, 'done'); show(); }); };
      const twin = (k, up, text) => { S.beat([11, 12], 'A twin?', `Now it’s the turn of ${b('1b')}. Its twin 1a is ${b('still outside')}.`, () => { S.show(T.id(k)); T.look(up); S.color('now', T.id(k)); }); S.beat([12, 13], 'Skip it', text, () => { T.out.add(k); T.look(up); S.hop(T.id(k)); }); };
      S.step(); S.beat(1, 'Sort', `Sorted: 1, 1, 2. So the ${b('twins')} stand side by side. We call them 1a and 1b.`, null, .6); S.beat([2, 3], 'Start', `Three places are free. Every choice will be a ${b('branch')} of this tree. The rule: 1b may only go in ${b('after')} 1a.`);
      S.step(); pick('a', `First place: ${b('1a')}. It has no twin in front of it.`);
      S.step(); S.beat([11, 12], 'A twin?', `Next is 1b. Its twin 1a is ${b('already in')}, so it may go in.`, null, .6); pick('ab', `Second place: ${b('1b')}.`);
      S.step(); pick('abc', `Only the ${b(2)} is left.`); full('abc', '1, 1, 2');
      S.step(); back(['ab', 'a'], `Take back the 2, and then also 1b. Only 1a is in now.`); pick('ac', `Second place: this time the ${b(2)}.`);
      S.step(); pick('acb', `Only ${b('1b')} is left, and 1a is in. So it’s fine.`); full('acb', '1, 2, 1');
      S.step(); back(['ac', 'a', 'r'], `Take back everything. The first place is ${b('free again')}.`); twin('x', 'r', `A 1 in the first place? We’ve ${b('done all of that')} with 1a. It would only give us copies.`);
      S.step(); pick('c', `First place: the ${b(2)}.`);
      S.step(); pick('ca', `Second place: ${b('1a')}.`);
      S.step(); pick('cab', `Then ${b('1b')}. Its twin is in.`); full('cab', '2, 1, 1');
      S.step(); back(['ca', 'c'], `Take back both of the twins. Only the 2 is in now.`); twin('y', 'c', `A 1 behind the 2? We’ve ${b('done that')} with 1a. So skip it.`);
      S.step(); S.beat([19, 20], 'Return', `${b(3)} orders instead of 6. And we never built a copy, so we don’t have to remove any. 🎉`, () => T.look());
    } },

  // ---------- Remember the endings ----------
  'remember-the-endings': { slim: 1, subs: 1, tilt: 0, pins: {}, pad: 40, head: 6, cam: [-.45, 6.05], high: 3.55, room: 290, links: { cat: ['p0', 'p3', 1], cats: ['p0', 'p4', 1], sand: ['p3', 'p7', 1], and: ['p4', 'p7', 1], dog: ['p7', 'p10', 1] },
    // Above, the letters. Below, every position where we get to. An arrow is a word.
    set(S) {
      S.shelf('s', -.4, 6, 2.85); S.row([...'catsanddog'].map((_, i) => `c${i}`), 0, 2.85, { link: 0, gap: .62, w: .56, h: .5, labels: [...'catsanddog'] });
      const P = this.P = { 0: [.08, .75, .92], 3: [2.08, 1.45, 1.65], 4: [2.08, .05, 1.65], 7: [3.88, .75, .92], 10: [5.42, .75, 1.12] }; for (const p in P) { S.row([`p${p}`], 0, 0, { link: 0, o: 0, w: P[p][2], h: .8, labels: [`at ${p}`] }); S.sit(`p${p}`, [P[p][0], P[p][1]]); } S.label('p0', 'at 0', '?');
    },
    run(S) {
      const all = range(0, 9).map(i => `c${i}`), known = [], look = (a, z, now) => () => { S.uncolor(); S.color('dim', ...all.slice(0, a)); if (z) S.color('now', ...all.slice(a, z)); for (const p of known) S.color('done', `p${p}`); if (now !== undefined) S.color('now', `p${now}`); };
      const word = (w, a, z, text, lines = [7, 8, 9]) => S.beat(lines, `“${w}”`, text, [look(a, z, a), () => { S.link('', w); S.show(`p${z}`); if (!known.includes(z)) S.label(`p${z}`, `at ${z}`, '?'); }]), join = (p, w, z, rest, text) => S.beat([11, 12], 'Join them', text, S.sum([[null, 'now', w], '+', [`p${z}`, 'done', rest || '(end)'], '=', [w, rest].filter(Boolean).join(' ')], { to: `p${p}`, then: () => S.label(`p${p}`, `at ${p}`, [w, rest].filter(Boolean).join(' ')) }));
      const keep = (p, text) => { known.push(p); S.beat([2, 13], 'Remember it', text, look(p, 0)); };
      S.step(); S.beat([1, 14], 'Start', `We ask: what are all the endings from position ${b(0)}? “cat” and “cats” both fit. The ${b('short one')} comes first.`, () => { S.show('p0'); look(0, 0, 0)(); });
      S.step(); word('cat', 0, 3, `“cat” is in the dictionary. So now we ask: what are the endings from position ${b(3)}?`);
      S.step(); word('sand', 3, 7, `From there, “sand” fits. What are the endings from position ${b(7)}?`);
      S.step(); word('dog', 7, 10, `And from there, “dog” fits. What are the endings from position ${b(10)}?`);
      S.step(); known.push(10); S.beat([4, 5], 'The end', `The string is used up. There’s exactly one ending: the ${b('empty')} one.`, () => { look(10, 0)(); S.label('p10', 'at 10', '(end)'); });
      S.step(); join(7, 'dog', 10, '', `“dog” plus the empty ending is just “dog”.`); keep(7, `No other word fits at position 7. So its only ending is ${b('dog')}, and ${c('@cache')} remembers that.`);
      S.step(); join(3, 'sand', 7, 'dog', `“sand” goes in front of the ending from position 7.`); keep(3, `So from position 3, the only ending is ${b('sand dog')}. Remember that, too.`);
      S.step(); word('cats', 0, 4, `Back to position 0. “cats” fits as well. What are the endings from position ${b(4)}?`);
      S.step(); word('and', 4, 7, `From there, “and” fits. It leads to position ${b(7)}, and we’ve been there before!`); S.beat([2, 3], 'Known already', `We don’t look at “dog” again. The answer is ready: ${b('dog')}.`, () => { look(7, 0)(); S.hop('p7'); });
      S.step(); join(4, 'and', 7, 'dog', `“and” goes in front of it.`); keep(4, `So from position 4, the only ending is ${b('and dog')}.`);
      S.step(); known.push(0); S.beat([11, 12, 14], 'Return', `${b('cat sand dog')} and ${b('cats and dog')}: 2 sentences. And the end of the string was only looked at once. 🎉`, () => { look(0, 0)(); S.label('p0', 'at 0', '2 ✓'); });
    } },

  // ---------- Letter Combinations of a Phone Number ----------
  'lc-17': { ...TREE, cam: [-.5, 8.5], high: 2.75, room: 255, ran: { 2: '6,7,8|9,10,11', 5: '12,9,10,11|6', 6: '6,7,8|9,10,11', 9: '12,9,10,11|6', 10: '6,7,8|9,10,11' }, said: { 5: [['letter', 'f', 'b']], 9: [['letter', 'f', 'c']], 6: [['result', 0, ['bd']], ['letter', 'b', 'd']], 10: [['result', 0, ['cd']], ['letter', 'c', 'd']] },
    set(S) { const N = { r: [4, 0, undefined, 'start'] }; [...'abc'].forEach((x, i) => { N[x] = [1 + i * 3, 1, 'r', x]; [...'def'].forEach((y, j) => N[x + y] = [i * 3 + j, 2, x, y]); }); this.T = choices(S, N, { v: 1.05, w: .82, h: .6 }); S.tray(`texts: ${b(0)}`); },
    run(S) {
      const { T } = this; let n = 0;
      S.step(); S.beat([1, 2, 3], 'The keys', `The ${b('2')} stands for a, b or c, and the ${b('3')} stands for d, e or f.`, null, .6); S.beat(4, 'Start', `Every choice will be a ${b('branch')}. We begin at the top, with an empty text.`);
      [...'abc'].forEach((x, i) => {
        S.step(); if (i) S.beat(12, 'Go back', `The ${c('3')} has no more letters. So take back the f, and then also the ${'abc'[i - 1]}.`, [() => T.look('abc'[i - 1]), () => T.look('r')]); S.beat([9, 10, 11], 'First letter', `Choose the ${b(x)}, and go one level down.`, () => T.add(x));
        [...'def'].forEach((y, j) => {
          S.step(); if (j) S.beat(12, 'Take it back', `Back to the ${x}. The ${'def'[j - 1]} is gone from the path.`, () => T.look(x), .7); S.beat([9, 10, 11], 'Second letter', `Choose the ${b(y)}.`, () => T.add(x + y), .8);
          S.beat([6, 7, 8], 'Write it down', `Both digits have a letter: ${b(x + y)}.`, () => { T.done.add(x + y); S.label(T.id(x + y), x + y); T.look(x + y, 'done'); n++; S.tray(`texts: ${b(n)}`); }, .8);
        });
      });
      S.step(); S.beat([12, 15], 'Return', `3 · 3 = ${b(9)} texts, one for every way down the tree. 🎉`, () => T.look());
    } },

  // ---------- Combination Sum ----------
  'lc-39': { ...TREE, subs: 1, cam: [-.55, 6.35], high: 4.15, room: 300,
    set(S) {
      const N = { r: [3.1, 0, undefined, 'start', '7 left'], 2: [1.25, 1, 'r'], 22: [.6, 2, '2'], 222: [0, 3, '22'], 223: [1.15, 3, '22'], 23: [2.3, 2, '2'], 3: [3.45, 1, 'r'], 33: [3.45, 2, '3'], 6: [4.65, 1, 'r'], 7: [5.8, 1, 'r'] };
      for (const k in N) if (k !== 'r') { const left = 7 - [...k].reduce((x, y) => x + +y, 0); N[k].push(k.at(-1), `${left} left`); } this.T = choices(S, N, { v: 1.08, w: 1.05, h: .72 }); S.tray(`${val('remaining', 7)} <span>found: ${b('nothing yet')}</span>`);
    },
    run(S) {
      const { T } = this, found = [], left = k => 7 - (k === 'r' ? 0 : [...k].reduce((x, y) => x + +y, 0)), tray = k => S.tray(`${val('remaining', left(k))} <span>found: ${b(found.join(', ') || 'nothing yet')}</span>`);
      const take = (k, back, why) => { const x = k.at(-1), up = k.slice(0, -1) || 'r'; S.step(); if (back) S.beat(12, 'Take it back', `Go one level up. ${b(left(up))} is left again.`, () => { T.look(up); tray(up); }); S.beat([6, 7, 8], 'Does it fit?', why || `The next one is the ${b(x)}. ${b('Yes')}, it fits into ${left(up)}.`, S.sum([[null, 'now', x], +x === left(up) ? '==' : '<', [null, 'a', left(up)]]), .7); S.beat([10, 11], 'Take it', k.at(-2) === x ? `Take another ${b(x)}. We may use a number ${b('again and again')}.` : `Take the ${b(x)}. Then ${left(k)} is left.`, S.sum([[null, 'a', left(up)], '−', [null, 'now', x], '=', left(k)], { to: T.id(k), then: () => { T.add(k); tray(k); } })); };
      const stop = (k, x, back) => { S.step(); if (back) S.beat(12, 'Take it back', `Go one level up. ${b(left(k))} is left again.`, () => { T.look(k); tray(k); }); S.beat([6, 7, 8], 'Does it fit?', `The next one is the ${b(x)}. ${b('No')}, it’s larger than ${left(k)}.`, S.sum([[null, 'now', x], '>', [null, 'a', left(k)]], { bad: 0, then: () => { T.look(k, 'bad'); S.hop(T.id(k)); } })); S.beat(9, 'Stop here', `The numbers are sorted, so all after it are ${b('too large')}, too. This branch ends.`, null, .6); };
      const hit = (k, text) => { S.step(); S.beat([4, 5], 'Write it down', `Exactly 0 is left: ${b(text)}.`, () => { found.push([...k].join(' + ')); T.done.add(k); T.look(k, 'done'); tray(k); }); };
      S.step(); S.beat(1, 'Sort', `Sorted: 2, 3, 6 and 7. So the small numbers come first.`, null, .6); S.beat(2, 'Start', `We need the sum ${b(7)}. Every number that we take is a branch of this tree.`);
      take('2'); take('22'); take('222'); stop('222', 2); take('223', 1); hit('223', '2 + 2 + 3 = 7'); stop('22', 6, 1); take('23', 1); stop('23', 3); stop('2', 6, 1); take('3', 1); take('33', 0, `The next one is the ${b(3)} again, not the 2: we only go ${b('forward')}, or we’d find 2 + 2 + 3 twice. It fits into 4.`); stop('33', 3); stop('3', 6, 1); take('6', 1); stop('6', 6); take('7', 1); hit('7', 'the 7 alone is enough');
      S.step(); S.beat([12, 14], 'Return', `The whole tree is done, and ${b(2)} branches ended with exactly 0. 🎉`, () => { T.look(); tray('r'); });
    } },

  // ---------- Combination Sum II ----------
  'lc-40': { ...TREE, subs: 1, cam: [-.55, 6.8], high: 4.15, room: 300, ran: { 9: '14,12,13|4,6,7,8,10', 7: '14,10,11|6,7,8', 5: '14,10,11|6,7,8,9', 10: '12,13,6,7,8,9|4', 11: '14,10,11|6,7,8', 13: '14,10,11|6,7,8' }, said: { 10: [['start', '', '3'], ['remaining', '', '1']] },
    set(S) {
      const N = { r: [3.3, 0, undefined, 'start', '5 left'], 1: [1.2, 1, 'r', '1', '4 left'], '1a': [.6, 2, '1', '2', '2 left'], '1ab': [0, 3, '1a', '2', '0 left'], '1ac': [1.2, 3, '1a', '2', 'again'], '1b': [2, 2, '1', '2', 'again'], a: [3.9, 1, 'r', '2', '3 left'], ab: [3.4, 2, 'a', '2', '1 left'], ac: [4.6, 2, 'a', '2', 'again'], b: [5.05, 1, 'r', '2', 'again'], 5: [6.32, 1, 'r', '5', '0 left'] };
      this.T = choices(S, N, { v: 1.08, w: 1.08, h: .72 }); S.tray(`${val('remaining', 5)} <span>found: ${b('nothing yet')}</span>`);
    },
    run(S) {
      const { T } = this, L = { r: 5, 1: 4, '1a': 2, '1ab': 0, a: 3, ab: 1, 5: 0 }, found = [], tray = k => S.tray(`${val('remaining', L[k])} <span>found: ${b(found.join(', ') || 'nothing yet')}</span>`), miss = n => `${n} is left`;
      const back = (k, two) => S.beat(14, 'Take it back', `Go ${two ? 'two levels' : 'one level'} up. Now ${miss(L[k])} again.`, [...(two ? [() => T.look(two)] : []), () => { T.look(k); tray(k); }]);
      const take = (k, x, from, extra) => { S.step(); if (from) back(from); S.beat([12, 13], 'Take it', `Take the ${b(x)}. Then ${miss(L[k])}.${extra || ''}`, S.sum([[null, 'a', L[T.way(k)[0]]], '−', [null, 'now', x], '=', L[k]], { to: T.id(k), then: () => { T.add(k); tray(k); } })); };
      const twin = (k, up, two) => { S.step(); back(up, two); S.beat([10, 11], 'A twin', `Here comes ${b('another 2')} for the same place. It would give the same results again, so ${b('skip it')}.`, () => { T.out.add(k); T.look(up); S.show(T.id(k)); }); };
      const stop = k => { S.step(); S.beat([6, 7, 8, 9], 'Too large', `The ${b(5)} is too large for ${L[k]}. So this branch ends.`, S.sum([[null, 'now', 5], '>', [null, 'a', L[k]]], { bad: 0, then: () => T.look(k, 'bad') })); };
      const hit = (k, text, sum = text.split(' = ')[0]) => { S.step(); S.beat([5], 'Write it down', `Exactly 0 is left: ${b(text)}.`, () => { found.push(sum); T.done.add(k); T.look(k, 'done'); tray(k); }); };
      S.step(); S.beat(1, 'Sort', `Sorted: 1, 2, 2, 2, 5. So the three ${b('twins')} stand side by side.`, null, .6); S.beat(2, 'Start', `We need the sum ${b(5)}, and every number may be used only ${b('once')}.`);
      take('1', 1); take('1a', 2); take('1ab', 2, 0, ' This is the next 2, one level deeper. That’s fine.'); hit('1ab', '1 + 2 + 2 = 5'); twin('1ac', '1a'); stop('1a'); twin('1b', '1'); stop('1'); take('a', 2, 'r'); take('ab', 2); S.beat([6, 7, 8, 9], 'Too large', `The third ${b(2)} is too large for 1, and so is everything after it. So this branch ends.`, S.sum([[null, 'now', 2], '>', [null, 'a', 1]], { bad: 0, then: () => T.look('ab', 'bad') })); twin('ac', 'a', 0); stop('a'); twin('b', 'r');
      take('5', 5); hit('5', 'the 5 alone is enough', '5'); S.step(); S.beat([14, 16], 'Return', `${b(2)} combinations, and none of them twice. 🎉`, () => { T.look(); tray('r'); });
    } },

  // ---------- Permutations ----------
  'lc-46': { ...TREE, cam: [-.5, 6.55], high: 3.75, room: 290, ran: { 5: '12,13|6,7,8', 10: '4,5,7,9,10,11|6,8', 12: '4,5,7,8,9,10,11|6', 14: '4,5,7,9,10,11|6,8', 16: '4,5,7,9,10,11|6,8' },
    set(S) { const N = { r: [2.95, 0, undefined, 'start'] }; [...'123'].forEach((x, i) => { N[x] = [.55 + i * 2.4, 1, 'r', x]; [...'123'].filter(y => y !== x).forEach((y, j) => { const z = [...'123'].find(q => q !== x && q !== y); N[x + y] = [i * 2.4 + j * 1.1, 2, x, y]; N[x + y + z] = [i * 2.4 + j * 1.1, 3, x + y, z]; }); }); this.T = choices(S, N, { w: .92, h: .56 }); S.tray(`used: ${b('nobody yet')}`); },
    run(S) {
      const { T } = this; let n = 0; const tray = k => S.tray(`<span>used: ${b(k === 'r' ? 'nobody yet' : [...k].sort().join(', '))}</span> <span>orders: ${b(n)}</span>`), name = ['', 'first', 'second', 'last'];
      const put = k => S.beat([7, 9, 10, 11], `Take ${k.at(-1)}`, k.length === 3 ? `Only the ${b(k[2])} is left for the last place.` : `The ${b(k.at(-1))} is still free. So it goes on the ${name[k.length]} place.`, () => { T.add(k); tray(k); }, k.length === 3 ? .8 : 1);
      const full = k => S.beat([4, 5], 'Write it', `All three places are full: ${b([...k].join(' '))}.`, () => { n++; T.done.add(k); S.label(T.id(k), [...k].join(' ')); T.look(k, 'done'); tray(k); }, .8);
      const back = (k, next) => { S.step(); const now = back.at; S.beat([12, 13], 'Go back', `${now.length - (k === 'r' ? 0 : k.length) === 2 ? 'Two levels up' : 'All the way up'}: these numbers are ${b('free again')}. Next in line is the ${b(next)}.`, range(1, now.length - (k === 'r' ? 0 : k.length)).map(i => () => { const q = now.slice(0, now.length - i) || 'r'; T.look(q); tray(q); })); };
      S.step(); S.beat(1, 'Start', `We fill three places, one after the other. Every way down this tree will be ${b('one order')}.`); S.beat(2, 'All free', `${c('used')} says who’s taken. At first, nobody is.`, null, .5);
      S.step(); put('1'); S.step(); put('12'); S.step(); put('123'); S.step(); full('123'); back.at = '123'; back('1', 3); S.step(); put('13'); S.step(); put('132'); S.step(); full('132'); back.at = '132'; back('r', 2);
      for (const [l, k, next] of [[['2', '21', '213'], '2', 3], [['23', '231'], 'r', 3], [['3', '31', '312'], '3', 2], [['32', '321']]]) { S.step(); l.forEach(put); full(l.at(-1)); back.at = l.at(-1); if (k) back(k, next); }
      S.step(); S.beat([12, 13, 15], 'Return', `3 · 2 · 1 = ${b(6)} orders. 🎉`, () => { T.look(); tray('r'); });
    } },

  // ---------- N-Queens ----------
  'lc-51': { ...LAND, cam: [-1.05, 4.2], high: 3.55, pad: 60, head: 6, room: 290, ran: { 4: '12,13,14,15,16,17,18,19,20|8,9,10,11', 7: '12,13,14,15,16,17,18,19,20|8,9,10,11', 12: '4,5,6,7,12,13,14,15,16,17,18,19,20|8,9,10,11', 1: '8,12,13,14,15,16|4,9,10', 13: '17,18,19,20,8,9,10,12,13,14,15,16|11' },
    set(S) { this.T = board(S, ['....', '....', '....', '....'], () => ({ h: .1 })); for (const i of range(0, 3)) { S.mark(`c${i}`, `${i}`, i); S.mark(`r${i}`, `${i}`, -.85, .3, 3 - i + .15); } S.tray(`solutions: ${b(0)}`); },
    run(S) {
      const { T } = this, Q = []; let found = 0; const id = (r, k) => `g${r}${k}`, hits = (r, k) => Q.find(([y, x]) => x === k || Math.abs(y - r) === Math.abs(x - k)), tray = () => S.tray(`solutions: ${b(found)}`);
      // Red cells are attacked by a queen above them.
      const look = (now, color = 'now') => { for (const [r, k] of T.all) { const q = Q.some(([y, x]) => y === r && x === k), top = Q.length ? Q.at(-1)[0] : -1; S.color(q ? 'a' : r > top && hits(r, k) ? 'bad' : '', id(r, k)); S.size(id(r, k), .92, q ? .34 : .1); S.label(id(r, k), q ? '👑' : ''); } if (now) S.color(color, id(...now)); };
      const put = (r, k, lines = [12, 13, 14, 15, 16], text) => S.beat(lines, 'Put a queen', text || `Column ${b(k)} is safe. Put a queen there. Now it attacks all the ${b('red')} cells below.`, () => { Q.push([r, k]); look([r, k]); S.hop(id(r, k)); });
      const test = (r, k, from = 0) => S.beat([8, 9, 10], 'Which column?', `Row ${b(r)}: ${from === k ? `column ${k} isn’t attacked` : `column${k - from > 1 ? 's' : ''} ${range(from, k - 1).join(k - from > 2 ? ', ' : ' and ')} ${k - from > 1 ? 'are' : 'is'} attacked, but ${b(k)} isn’t`}.`, range(from, k).map(x => () => look([r, x], x === k ? 'now' : 'bad')), .7);
      const stuck = r => { S.step(); S.beat([9, 10, 11], 'All attacked', `Row ${b(r)}: every cell is red. No queen can stand here, so this way is a ${b('dead end')}.`, range(0, 4).map(k => () => { look(); if (k < 4) S.lift(id(r, k), .16); if (k) S.lift(id(r, k - 1), 0); }), .6); };
      const lift = (n, text) => S.beat([17, 18, 19, 20], 'Take it back', text, range(1, n).map(() => () => { T.all.forEach(p => S.lift(T.id(p), 0)); Q.pop(); look(); }));
      S.step(); S.beat([1, 2], 'Start', `One queen per row. We remember every taken ${b('column')}, and both kinds of ${b('diagonals')}.`);
      S.step(); test(0, 0); put(0, 0); S.step(); test(1, 2); put(1, 2); stuck(2);
      S.step(); lift(1, `Take away the queen ${b('above')}. Its red cells are free again.`); S.beat([8], 'Next column', `Move on in row 1. Column ${b(3)} isn’t attacked.`, () => look([1, 3]), .6); put(1, 3); S.step(); test(2, 1); put(2, 1); stuck(3);
      S.step(); lift(3, `The rows 2 and 1 have no other place, either. So take away ${b('all three')}, up to row 0.`); S.beat([8], 'Next column', `In row 0, the next column is ${b(1)}.`, () => look([0, 1]), .6); put(0, 1);
      S.step(); test(1, 3); put(1, 3); S.step(); test(2, 0); put(2, 0); S.step(); test(3, 2); put(3, 2, undefined, `Column ${b(2)} is safe. The last queen stands!`);
      S.step(); S.beat([4, 5, 6, 7], 'Write it down', `Four rows, four queens, and nobody attacks anybody: ${b('the first solution')}.`, () => { found++; tray(); look(); Q.forEach(q => S.color('done', id(...q))); });
      S.step(); lift(4, `Take them back, one after the other, and try the other columns.`); S.beat([12, 13, 14, 15, 16], 'Go on', `With the first queen on column ${b(2)}, it works again.`, [[0, 2], [1, 0], [2, 3], [3, 1]].map(q => () => { Q.push(q); look(q); })); S.beat([4, 5, 6, 7], 'Write it down', `That’s the second solution, the ${b('mirror image')} of the first one.`, () => { found++; tray(); look(); Q.forEach(q => S.color('done', id(...q))); });
      S.step(); lift(4, `Take them back again.`); S.beat([8, 9, 10, 12, 13, 14, 15, 16], 'Column 3', `The last try: the first queen on column ${b(3)}. It leads to ${b('nothing')}, just like the one on column 0.`, () => { Q.push([0, 3]); look([0, 3]); });
      S.step(); S.beat(22, 'Return', `There are ${b(2)} solutions for a 4 × 4 board. Here are both at once: one is blue, and one is green. 🎉`, () => { Q.length = 0; Q.push([0, 1], [1, 3], [2, 0], [3, 2], [0, 2], [1, 0], [2, 3], [3, 1]); look(); T.all.forEach(p => { if (!Q.some(q => id(...q) === T.id(p))) S.color('', T.id(p)); }); Q.slice(0, 4).forEach(q => S.color('done', id(...q))); });
    } },

  // ---------- Subsets ----------
  'lc-78': { ...TREE, cam: [-.5, 7.55], high: 3.65, room: 285, ran: { 8: '4,5,6,7|3', 11: '8,9|3', 12: '4,5,6,7|3', 16: '4,5,6,7|3' },
    set(S) { const N = { r: [3.5, 0, undefined, '∅'] }, X = p => { let x = 3.5; [...p].forEach((q, i) => x += (q === '1' ? -1 : 1) * [2, 1, .5][i]); return x; }; for (const n of [1, 2, 3]) for (const i of range(0, 2 ** n - 1)) { const p = range(1, n).map(j => (i >> (n - j)) & 1 ? 0 : 1).join(''); N[p] = [X(p), n, p.slice(0, -1) || 'r', [...p].map((q, j) => q === '1' ? j + 1 : '').filter(Boolean).join(' ') || '∅']; } this.T = choices(S, N, { w: .84, h: .54 }); S.tray(`subsets: ${b(0)}`); },
    run(S) {
      const { T } = this; let n = 0; const bag = p => [...p].map((q, j) => q === '1' ? j + 1 : 0).filter(Boolean).join(', '), show = p => `[${bag(p)}]`, tray = () => S.tray(`subsets: ${b(n)}`);
      const take = p => S.beat([6, 7], `Take ${p.length}`, `Go left: ${b(`take the ${p.length}`)}. The bag is ${show(p)}.`, () => T.add(p)), leave = p => { const k = p.length; S.beat([8, 9], `Leave ${k}`, `Go back up, and then to the right: ${b(`leave the ${k} out`)}. The bag is ${show(p)}.`, [() => T.look(p.slice(0, -1) || 'r'), () => T.add(p)]); };
      const full = p => S.beat([4, 5], 'Write it down', bag(p) ? `We’ve decided about all three numbers: ${b(show(p))}.` : `Even the ${b('empty one')} counts.`, () => { n++; T.done.add(p); T.look(p, 'done'); tray(); }, .8);
      S.step(); S.beat(1, 'Start', `For every number, there are ${b('two ways')}: take it (left), or leave it out (right).`);
      S.step(); take('1'); S.step(); take('11'); S.step(); take('111'); S.step(); full('111'); S.step(); leave('110'); S.step(); full('110'); S.step(); leave('10'); S.step(); take('101'); full('101'); S.step(); leave('100'); S.step(); full('100');
      S.step(); leave('0'); S.step(); take('01'); take('011'); full('011'); S.step(); leave('010'); S.step(); full('010'); S.step(); leave('00'); S.step(); take('001'); full('001'); S.step(); leave('000'); S.step(); full('000');
      S.step(); S.beat(11, 'Return', `2 · 2 · 2 = ${b(8)} subsets, one for every way down. 🎉`, () => T.look());
    } },

  // ---------- Generate Parentheses ----------
  'lc-22': { cam: [-.35, 7.85], high: 2.6, tilt: .08, slim: 1, pad: 40, pins: {},
    set(S) {
      S.shelf('text', -.5, 5.65); S.shelf('result', 6.2, 8.3); for (let i = 0; i < 6; i++) { S.row([`o${i}`], i, 0, { o: 0, c: 'a', labels: ['('] }); S.row([`z${i}`], i, 0, { o: 0, c: 'b', labels: [')'] }); }
      S.row(['r0', 'r1', 'r2', 'r3', 'r4'], 7.15, 0, { link: 0, o: 0, w: 1.6, h: .5, c: 'done', labels: ['((()))', '(()())', '(())()', '()(())', '()()()'] }); for (let i = 0; i < 5; i++) S.move(`r${i}`, 7.15, i * .5);
      S.mark('text', 'text', 2.5); S.mark('result', 'result', 7.2); S.tray(`${c('opened')} ${b(0)} ${c('closed')} ${b(0)}`);
    },
    run(S) {
      let text = '', found = 0; const words = ['((()))', '(()())', '(())()', '()(())', '()()()'], count = x => [...text].filter(y => y === x).length, id = (x, i) => (x === '(' ? 'o' : 'z') + i, tray = () => S.tray(`${c('opened')} ${b(count('('))} ${c('closed')} ${b(count(')'))}`);
      const put = x => () => { S.show(id(x, text.length)); S.lift(id(x, text.length), 0); text += x; tray(); }, off = () => { const i = text.length - 1; S.show(id(text[i], i), 0); S.lift(id(text[i], i), .6); text = text.slice(0, -1); tray(); };
      const open = () => { S.step(); S.beat([6, 7, 8], 'Put “(”', `${count('(')} of 3 are open, so we may still open one. Put it ${b('at the end')}.`, S.sum([[null, 'a', count('(')], '<', 3], { then: put('(') })); };
      const close = () => { S.step(); S.beat([10, 11, 12], 'Put “)”', `No open ones are left to take. ${count('(')} are open and ${count(')')} ${count(')') === 1 ? 'is' : 'are'} closed, so we may ${b('close one')}.`, S.sum([[null, 'b', count(')')], '<', [null, 'a', count('(')]], { then: put(')') })); };
      const full = () => { const r = `r${found}`, w = words[found++]; S.beat([3, 4, 5], 'Write it down', `All 6 places are full: ${b(w)}. That’s way number ${found}.`, () => { S.show(r); }); };
      const back = k => { const next = words[found], n = text.length - k; S.step(); S.beat([9, 13], 'Go back', `That way is finished. Take off the last ${b(n)}, always from the end, until there’s another choice.`, Array(n).fill(off), .7); S.beat([10, 11], 'Put “)”', `At place ${k + 1}, we already tried “(”. So now it’s ${b('“)”')}.`, put(')'));
        S.step(); S.beat([6, 7, 8, 10, 11, 12], 'Fill it up', `Go on like before: open while we can, and then close.`, [...next.slice(k + 1)].map(put), .8); full(); };
      S.step(); S.beat(1, 'Start', `Three pairs, so six places. ${c('text')} works like a stack that lies on its side: only the ${b('last')} one can go.`); S.beat([2, 14], 'Build', `Nothing is open, and nothing is closed yet.`, null, .5);
      open(); open(); open(); close(); close(); close(); S.step(); full(); back(2); back(3); back(1); back(3);
      S.step(); S.beat([9, 13], 'Go back', `Take everything off. At the first place, “)” isn’t allowed, because nothing is open.`, Array(6).fill(off), .6); S.beat(15, 'Return', `Every way was tried once. There are ${b(5)}. 🎉`);
    } },

  // ---------- Word Search ----------
  'lc-79': { ...LAND, cam: [-.55, 4.2], high: 2.75, pad: 34, head: 8, room: 270, ran: { 4: '5,6,7,9,10,11,12|3', 5: '13,14|9,10,11,12,5,6,7' },
    set(S) { this.T = board(S, ['XCAT', 'OAES', 'DOGE'], x => ({ label: x, h: .14 })); S.tray(`the word: ${b('CATS')}`); },
    run(S) {
      const { T } = this, W = 'CATS', path = [], id = p => `g${p}`, tray = () => S.tray(`<span>found: ${b(path.length ? W.slice(0, path.length) : 'nothing yet')}</span> <span>next: ${b(W[path.length] || 'nothing')}</span>`);
      // The cells of our path stand up, and they're blue: they're used.
      const look = (now, bad = []) => { for (const p of T.all) { const i = path.includes(T.id(p).slice(1)); S.color(i ? 'a' : '', T.id(p)); S.size(T.id(p), .92, i ? .4 : .14); } bad.forEach(p => S.color('bad', id(p))); if (now) S.color('now', id(now)); };
      const same = (p, o) => S.sum([[id(p), 'now'], S.now.block[id(p)].label === W[path.length] ? '==' : '≠', [null, 'dummy', W[path.length]]], o), step = (p, text, lines = [8]) => S.beat(lines, 'Mark it', text, () => { path.push(p); look(p); S.hop(id(p)); tray(); });
      S.step(); S.beat(1, 'Start', `We look for ${b('CATS')}, going from cell to cell: down, up, right or left. No cell may be used twice.`, tray);
      S.step(); S.beat([15, 16], 'First cell', `Could the word begin here?`, () => look('00'), .6); S.beat([5, 6, 7], 'Right letter?', `${b('No')}, that’s an X, and the word begins with a C.`, same('00', { then: () => look(undefined, ['00']) }));
      S.step(); S.beat([15, 16, 5, 6], 'Next cell', `Here’s a ${b('C')}!`, same('01', { first: () => look('01') }), .7); step('01', `Mark it, so our path can’t use it ${b('twice')}. Next, we need an A.`); S.beat([9], 'Look around', `We ask the neighbors in this order: ${b('below')}, above, right, left.`, null, .5);
      S.step(); S.beat([5, 6], 'Go below', `${b('Below')} is an A. That fits.`, same('11', { first: () => look('11') }), .7); step('11', `Mark it, too. Next, we need a ${b('T')}.`); S.beat([9], 'Look around', `Now this cell asks its own neighbors.`, null, .5);
      S.step(); S.beat([5, 6, 7, 9, 10, 11, 12], 'Dead end', `Around it are an O, the C that we’ve used, an E and another O. ${b('No T!')}`, ['21', '01', '12', '10'].flatMap((p, i, l) => same(p, { quick: 1, bad: 0, first: () => look('11', l.slice(0, i + 1)) })));
      S.step(); S.beat([13, 14], 'Remove the mark', `So go back to the C. The A gets ${b('free again')}, because another path might need it.`, () => { path.pop(); look('01'); tray(); });
      S.step(); S.beat([10, 5, 6, 7], 'Go up?', `Above the C, the grid ends.`, null, .5); S.beat([11, 5, 6], 'Go right', `On the ${b('right')} is another A.`, same('02', { first: () => look('02') }), .7); step('02', `Mark it. Next, we need a T.`);
      S.step(); S.beat([5, 6, 7], 'Go below?', `Below is an E. That’s not it.`, same('12', { bad: 0, first: () => look('02', ['12']) }), .8); S.beat([11, 5, 6], 'Go right', `But on the right is a ${b('T')}!`, same('03', { first: () => look('03') }), .7); step('03', `Mark it. Only the S is missing.`);
      S.step(); S.beat([9, 5, 6], 'Go below', `And below the T is an ${b('S')}.`, same('13', { first: () => look('13') }), .7); step('13', `Mark it.`);
      S.step(); S.beat([3, 4], 'Return', `No letter is left over: ${b('the word is there')}. 🎉`, () => { look(); S.color('done', ...path.map(id)); });
    } },

  // ---------- Subsets II ----------
  'lc-90': { ...TREE, subs: 1, cam: [-.6, 4.75], high: 4, room: 295, ran: { 3: '4,8,9|5,6', 5: '6,7,10|5', 8: '6,7,10|5', 7: '4,8,9|5,6' }, said: { 3: [['result', 0, ['[1, 2]']], ['start', '', '2'], ['i', '', '1']], 7: [['result', 0, ['[2, 2]']], ['start', '', '3'], ['i', '', '2']], 6: [['result', 0, ['[2]']], ['start', '', '2'], ['i', '0', '1']] },
    set(S) { const N = { r: [2.2, 0, undefined, '∅'], 1: [.6, 1, 'r', '1'], 12: [0, 2, '1', '1 2'], 122: [0, 3, '12', '1 2 2'], '1x': [1.3, 2, '1', '1 2', 'again'], 2: [2.8, 1, 'r', '2'], 22: [2.8, 2, '2', '2 2'], x: [4.15, 1, 'r', '2', 'again'] }; this.T = choices(S, N, { v: 1.04, w: 1.1, h: .66, c: '' }); S.tray(`subsets: ${b(0)}`); },
    run(S) {
      const { T } = this; let n = 0; const names = { 1: '1', 12: '1, 2', 122: '1, 2, 2', 2: '2', 22: '2, 2' }, tray = () => S.tray(`subsets: ${b(n)}`);
      const add = (k, x, from, extra = '') => { S.step(); if (from) S.beat(10, 'Take it back', `Go back up, to the ${b('empty')} bag.`, () => T.look(from), .8); S.beat([8, 9], `Take the ${x}`, `Take the ${b(x)}, and go one level down.${extra}`, () => T.add(k)); S.beat(4, 'Write it down', `Here, every ${b('stop')} on the way is a subset: ${b(`[${names[k]}]`)}.`, () => { n++; T.done.add(k); T.look(k, 'done'); tray(); }, .8); };
      const twin = (k, up, result) => { S.step(); S.beat(10, 'Take it back', up === 'r' ? `Go back up, to the empty bag.` : `Go back up, to [${names[up]}].`, () => T.look(up), .8); S.beat([6, 7], 'A twin', `The other 2 would make ${b(result)} ${b('again')}, at the same place. So skip it.`, () => { T.out.add(k); T.look(up); S.show(T.id(k)); }); };
      S.step(); S.beat(1, 'Sort', `Sorted: 1, 2, 2. So the ${b('twins')} stand side by side.`, null, .6); S.beat(2, 'Start', `We begin with an empty bag. Every number that we take is a branch.`);
      S.step(); S.beat(4, 'Write it down', `The empty bag is a subset, too.`, () => { n++; T.done.add('r'); T.look('r', 'done'); tray(); });
      add('1', 1); add('12', 2); add('122', 2, 0, ' That’s fine: it’s one level deeper.'); twin('1x', '1', '[1, 2]'); add('2', 2, 'r'); add('22', 2); twin('x', 'r', '[2]');
      S.step(); S.beat(12, 'Return', `${b(6)} subsets, and none of them twice. 🎉`, () => T.look());
    } },

  // ---------- Palindrome Partitioning ----------
  'lc-131': { ...TREE, cam: [-.6, 6.35], high: 4.15, room: 300, ran: { 9: '3,4,7,8,9,10|5,6' },
    set(S) { const N = { r: [2.6, 0, undefined, 'aabb'], a: [.7, 1, 'r', 'a'], aa: [.7, 2, 'a', 'a'], aab: [0, 3, 'aa', 'b'], aabb: [0, 4, 'aab', 'b'], aaB: [1.4, 3, 'aa', 'bb'], A: [3.2, 1, 'r', 'aa'], Ab: [2.6, 2, 'A', 'b'], Abb: [2.6, 3, 'Ab', 'b'], AB: [3.95, 2, 'A', 'bb'], x: [4.5, 1, 'r', 'aab'], y: [5.75, 1, 'r', 'aabb'] }; this.T = choices(S, N, { v: .88, w: 1, h: .56 }); S.tray(`ways: ${b(0)}`); },
    run(S) {
      const { T } = this; let n = 0; const ends = x => x.length < 2 ? null : S.sum([[null, 'now', x[0]], x[0] === x.at(-1) ? '==' : '≠', [null, 'now', x.at(-1)]]), tray = p => S.tray(`<span>pieces: ${b(p || 'none yet')}</span> <span>ways: ${b(n)}</span>`), back = (up, p, text) => S.beat(10, 'Undo the cuts', text, up.map((q, i) => () => { T.look(q); tray(p[i]); }));
      const cut = (k, x, p, from) => { S.step(); if (from) back(...from); S.beat(7, 'A palindrome?', `${from ? `Try one more letter: ` : ''}“${b(x)}” is the same from both sides. ${b('Yes')}.`, ends(x), .7); S.beat([8, 9], 'Cut it off', `So cut it off, and go on with ${p[1] ? `the rest, “${p[1]}”` : 'nothing left over'}.`, () => { T.add(k); tray(p[0]); }); };
      const full = (k, p) => S.beat([3, 4], 'Write it down', `Nothing is left over, so that’s one way: ${b(p)}.`, () => { n++; T.done.add(k); T.look(k, 'done'); tray(p); });
      const no = (k, x, from) => { S.step(); if (from) back(...from); S.beat(7, 'A palindrome?', `“${b(x)}” isn’t the same from both sides. ${b('No cut')} here.`, [...ends(x), () => { T.out.add(k); T.look('r'); S.show(T.id(k)); }]); };
      S.step(); S.beat(1, 'Start', `Where do we cut ${b('aabb')} first? Every cut is a branch of this tree.`, () => tray());
      cut('a', 'a', ['a', 'abb']); cut('aa', 'a', ['a | a', 'bb']); cut('aab', 'b', ['a | a | b', 'b']); cut('aabb', 'b', ['a | a | b | b', '']); S.step(); full('aabb', 'a | a | b | b');
      cut('aaB', 'bb', ['a | a | bb', ''], [['aab', 'aa'], ['a | a | b', 'a | a'], `Go back up, to the last place with another choice.`]); S.step(); full('aaB', 'a | a | bb');
      cut('A', 'aa', ['aa', 'bb'], [['aa', 'a', 'r'], ['a | a', 'a', ''], `Go all the way back up. The first piece can also be longer.`]);
      S.step(); S.beat([7, 8, 9], 'Two more cuts', `The rest is “bb”. Cut off a “b”, and then the other “b”.`, [() => { T.add('Ab'); tray('aa | b'); }, () => { T.add('Abb'); tray('aa | b | b'); }]); full('Abb', 'aa | b | b');
      cut('AB', 'bb', ['aa | bb', ''], [['Ab', 'A'], ['aa | b', 'aa'], `Go back up, to the place after “aa”.`]); S.step(); full('AB', 'aa | bb');
      no('x', 'aab', [['A', 'r'], ['aa', ''], `Go all the way back up again.`]); no('y', 'aabb'); S.step(); S.beat(12, 'Return', `There are ${b(4)} ways. 🎉`, () => T.look());
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
