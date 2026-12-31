// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], down = v => ['down', v], m = v => `${v}`.replace('-', '−');
  // A tree from its values, row by row. Block n4 is the one at place 4, and below it are 9 and 10.
  const grow = (S, t, vals, p = 'n', more = {}) => {
    const id = i => p + i, has = i => vals[i] !== undefined && vals[i] !== null, all = vals.map((_, i) => i).filter(has), kids = i => [2 * i + 1, 2 * i + 2], above = i => (i - 1) >> 1;
    S.tree(vals.map((v, i) => v === null ? null : id(i)), t, { labels: vals.map(m), ...more });
    return { t, id, has, all, kids, above, leaf: i => !kids(i).some(has), v: i => m(vals[i]), n: i => vals[i], at: i => S.place(t, i), paint(o) { S.color('', ...all.map(id)); for (const k in o) S.color(k, ...[o[k]].flat().map(id)); } };
  };
  // Answers are small blocks. r4 is the answer of the block at place 4: first it stands on top of it, and then it goes up to the side of its parent. An empty place answers right there.
  const answers = (S, T) => {
    const r = i => `r${i}`, slot = i => { const [x, s] = T.at(T.above(i)); return [x + (i % 2 ? -.78 : .66), s + .1]; }, top = i => { const [x, s] = T.at(i); return [x, s + .56]; };
    for (const i of new Set([0, ...T.all.flatMap(T.kids)])) { S.row([r(i)], 0, 0, { o: 0, w: .42, h: .36, c: 'a', labels: ['0'] }); delete S.now.to[r(i)]; S.sit(r(i), i ? slot(i) : top(0)); }
    const me = { r,
      empty: i => () => { for (const k of T.kids(i)) if (!T.has(k)) S.show(r(k)); },
      // The larger answer of the two sides, plus one for the block itself.
      up(i, v, l, r2) { const K = T.kids(i).map(r), [first, ...rest] = me.give(i, v); return [...(l === r2 ? [] : S.sum([[K[0], 'a'], l > r2 ? '>' : '<', [K[1], 'a']], { bad: l > r2 ? 1 : 0 })), ...S.sum([1, '+', [K[l >= r2 ? 0 : 1], 'a'], '=', v], { to: r(i), then: first }), ...rest]; },
      give: (i, v, color = 'a') => [() => { S.hide(); for (const k of T.kids(i)) { S.show(r(k), 0); S.sit(r(k), top(i)); } S.sit(r(i), top(i)); S.label(r(i), m(v)); S.color(color, r(i)); S.show(r(i)); }, ...(i ? [() => S.sit(r(i), slot(i))] : [])],
    }; return me;
  };
  // Visits the leaves first. way: the blocks from the last one to this one.
  const order = T => { const out = []; let last = null; const go = i => { if (!T.has(i)) return; const [l, r] = T.kids(i); go(l); go(r); const way = [i]; if (last === null) while (way[0]) way.unshift(T.above(way[0])); else if (T.above(last) !== i) while (T.above(way[0]) !== T.above(last)) way.unshift(T.above(way[0])); out.push({ i, way }); last = i; }; go(0); return out; };
  const to = (T, way) => way.length > 1 ? `The ${T.v(way.at(-2))} asks its left side first, the ${b(T.v(way.at(-1)))}. ` : '', walk = (S, T, name, way) => way.map(j => () => S.pin({ [name]: T.id(j) })), side = i => i % 2 ? 'left' : 'right';
  // The longest arm below a block, as a list of places.
  const arm = (T, i, len) => { if (!T.has(i)) return []; const [l, r] = T.kids(i).map(k => arm(T, k, len)); return [i, ...(len(l) >= len(r) ? l : r)]; };

  // A sign between two blocks: +, < or =.
  const signs = (S, ids, x, s) => ids.forEach((id, i) => { S.put(id, x[i], 0, { s, c: 'sign', o: 0, w: .4, h: .56 }); });

  return {
  // ---------- The basics ----------
  'basics': { cam: [-3.1, 2.4], high: 2.75, tilt: .03, slim: 1, pad: 50, head: 12, room: 275, pins: {},
    set(S) { this.T = grow(S, { x: 0, s: 1.95, a: [1.35, .72] }, [4, 2, 7, 1, 3]); this.A = answers(S, this.T); },
    run(S) {
      const { T, A } = this, sum = {}, done = [], both = (l, r) => l === r ? `Both sides are empty, so they say ${b(0)}.` : '';
      for (const { i, way } of order(T)) {
        const K = T.kids(i), [l, r] = K.map(k => sum[k] || 0), v = sum[i] = T.n(i) + l + r, d = [...done]; S.step();
        if (i === 3) S.beat([0, 3], 'Down to the left', `Every node asks its ${b('left child')} first: “What’s your sum?” So we go all the way down, to the 1.`, way.map(j => () => T.paint({ now: j })));
        if (T.leaf(i)) S.beat(i === 3 ? [1, 2, 3, 4] : [3, 4, 1, 2], 'Nobody there', `The ${b(T.v(i))} asks its two sides. But nobody is there, and an ${b('empty tree')} has the sum 0.`, () => { T.paint({ now: i, dim: d }); A.empty(i)(); });
        else S.beat([3, 4], 'Both answers', `Both children of the ${b(T.v(i))} have answered: ${b(l)} and ${b(r)}. How they did it doesn’t matter.`, () => { T.paint({ now: i, dim: d }); });
        if (i === 3) S.step();
        const [first, ...rest] = A.give(i, v); S.beat(5, 'Add', `${T.v(i)} + ${l} + ${r} = ${b(v)}. ${i ? `That’s its answer for the ${T.v(T.above(i))}.` : 'Each node did only one small sum. 🎉'}`, [...S.sum([[T.id(i), 'now', T.v(i)], '+', [A.r(K[0]), 'a', l], '+', [A.r(K[1]), 'a', r], '=', v], { to: A.r(i), then: first }), ...rest, ...(i ? [] : [() => { T.paint({ done: 0 }); S.color('done', 'r0'); }])]); done.push(i);
      }
    } },

  // ---------- Return two answers ----------
  'return-two-answers': { cam: [-2.75, 2.75], high: 3.7, tilt: .04, slim: 1, pad: 30, head: 6, room: 290, pins: {},
    // On top of every finished node stand its two answers: take (blue) and skip (pink).
    set(S) {
      this.T = grow(S, { x: 0, s: 2.6, v: 1.3, a: [1.35, .75] }, [3, 4, 5, 1, 3, null, 1]);
      for (const i of this.T.all) { const [x, s] = this.T.at(i); for (const [k, d, col] of [['t', -.23, 'a'], ['s', .23, 'b']]) { S.row([k + i], 0, 0, { o: 0, w: .42, h: .36, c: col, labels: ['0'] }); delete S.now.to[k + i]; S.sit(k + i, [x + d, s + .56]); } }
      S.tray(`<span>blue: ${b('take')} it</span> <span>pink: ${b('skip')} it</span>`);
    },
    run(S) {
      const { T } = this, V = [3, 4, 5, 1, 3, null, 1], done = [], got = {}, look = (now, o = {}) => () => T.paint({ dim: done, ...(now === undefined ? {} : { now }), ...o }), put = (id, v) => ({ to: id, then: () => { S.label(id, v); S.show(id); } });
      const kids = i => T.kids(i).filter(T.has), sum = (parts, v, id) => S.sum([...parts.flatMap((p, k) => k ? ['+', p] : [p]), '=', v], put(id, v));
      const leaf = i => { S.step(); S.beat([4, 5, 2, 3], 'A leaf', `Down to the ${b(V[i])}. Nothing is below it, so its two sides both answer ${b('0 and 0')}.`, look(i)); S.beat(6, 'Take it', `If we take the ${V[i]}, we have ${b(V[i])}.`, sum([[T.id(i), 'now'], [null, 'dim', 0], [null, 'dim', 0]], V[i], `t${i}`)); S.beat([7, 8, 9], 'Skip it', `If we skip it, we have ${b(0)}. Both answers go up to the ${V[T.above(i)]}.`, () => { S.label(`s${i}`, 0); S.show(`s${i}`); }); got[i] = [V[i], 0]; done.push(i); };
      const both = i => {
        const K = kids(i), v = V[i] + K.reduce((n, k) => n + got[k][1], 0), best = K.map(k => Math.max(...got[k])), w = best.reduce((n, x) => n + x, 0); S.step();
        S.beat(6, 'Take it', `If we take the ${b(V[i])}, its children must be ${b('skipped')}. So we add their pink ${K.length > 1 ? 'numbers' : 'number'}.`, [look(i), ...sum([[T.id(i), 'now'], ...K.map(k => [`s${k}`, 'b'])], v, `t${i}`)]);
        S.step(); for (const k of K) { const [t, s] = got[k]; S.beat([7, 8], `Best of the ${V[k]}`, `If we skip the ${V[i]}, the ${b(V[k])} is free. ${t === s ? `Both of its answers are ${b(t)}.` : `Its better answer is ${b(Math.max(t, s))}.`}`, S.sum([[`t${k}`, 'a'], t > s ? '>' : t < s ? '<' : '==', [`s${k}`, 'b']], { bad: t === s ? [] : t > s ? 1 : 0 })); }
        S.beat([7, 8, 9], 'Skip it', K.length > 1 ? `Together, that’s ${b(w)} without the ${V[i]}.` : `So without the ${V[i]}, we have ${b(w)}.`, K.length > 1 ? sum(K.map((k, n) => [got[k][0] >= got[k][1] ? `t${k}` : `s${k}`, got[k][0] >= got[k][1] ? 'a' : 'b', best[n]]), w, `s${i}`) : () => { S.label(`s${i}`, w); S.show(`s${i}`); });
        got[i] = [v, w]; done.push(i);
      };
      S.step(); S.beat([1, 10], 'Two answers', `Every node answers ${b('two')} questions. How much is there below, if we ${b('take')} it? And if we ${b('skip')} it?`);
      leaf(3); leaf(4); both(1); leaf(6); both(2); both(0);
      S.step(); S.beat(10, 'The better one', `At the root, the better answer is ${b(9)}: skip the 3, and take the 4 and the 5. 🎉`, S.sum([['t0', 'a'], '<', ['s0', 'b']], { bad: 0, then: () => T.paint({ dim: [0, 3, 4, 6], done: [1, 2] }) }));
    } },

  // ---------- Who hears both? ----------
  'who-hears-both': { cam: [-2.5, 2.5], high: 3.5, tilt: .04, slim: 1, pad: 36, head: 8, room: 290, pins: {},
    set(S) { this.T = grow(S, { x: 0, s: 2.85, a: [1.4, .7, .5] }, [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]); this.A = answers(S, this.T); this.T.paint({ b: [3, 10] }); },
    run(S) {
      const { T, A } = this, V = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], done = [], look = now => T.paint({ dim: done, b: [3, 10], now }), go = way => way.map(j => () => look(j));
      const say = (i, v) => { const [first, ...rest] = A.give(i, v ?? '–', v ? 'a' : 'dim'); return [first, ...rest]; };
      const none = (way, text) => { const i = way.at(-1); S.step(); S.beat([3, 4], `Ask the ${V[i]}`, text, go(way)); S.beat([1, 7], 'Nothing', `It isn’t the 6 or the 4, and nothing is below it. So it answers ${b('None')}.`, say(i)); done.push(i); };
      const found = (way, name, text) => { const i = way.at(-1); S.step(); S.beat([3, 4], `Ask the ${V[i]}`, text, go(way)); S.beat([1, 2], 'Found one', `That’s ${c(name)}! It answers with ${b('its own name')}, and it doesn’t look any further down.`, say(i, V[i])); };
      S.step(); S.beat(0, 'Two nodes', `We look for ${c('p')} and ${c('q')}, the pink ones. Every node reports to its parent what it has ${b('heard from below')}.`);
      found([0, 1, 3], 'p', `Down the left side: the 3 asks the 5, and the 5 asks the ${b(6)}.`); none([1, 4, 9], `The 5 also asks its right side, the 2. And the 2 asks the ${b(7)}.`); found([4, 10], 'q', `Then the 2 asks its right side, the ${b(4)}.`);
      S.step(); S.beat([5, 7], 'Only one', `The 2 hears nothing from the left, and ${b(4)} from the right. So it ${b('passes the 4 on')}.`, [() => look(4), ...say(4, 4)]); done.push(4);
      S.step(); S.beat([5, 6], 'Both!', `The 5 hears ${b(6)} from the left and ${b(4)} from the right. The two paths meet here, so it answers with ${b('its own name')}.`, [() => look(1), ...say(1, 5)]); done.push(1);
      none([0, 2, 5], `Now the right side of the root: the 3 asks the 1, and the 1 asks the ${b(0)}.`); none([2, 6], `Then the 1 asks the ${b(8)}.`);
      S.step(); S.beat([5, 7], 'Nothing', `The 1 hears nothing from both sides. So it answers ${b('None')}, too.`, [() => look(2), ...say(2)]); done.push(2);
      S.step(); S.beat([5, 7], 'Only one', `The root hears ${b(5)} from the left, and nothing from the right. So it ${b('passes the 5 on')}.`, [() => look(0), A.give(0, 5)[0]]);
      S.step(); S.beat(7, 'Return', `The answer is the ${b(5)}: the lowest node with the 6 and the 4 below it. 🎉`, () => T.paint({ dim: done, b: [3, 10], done: 1 }));
    } },

  // ---------- Undo on the way out ----------
  'undo-on-the-way-out': { cam: [-2.5, 4.05], high: 3.5, tilt: .04, slim: 1, pad: 36, head: 8, room: 300, pins: {},
    set(S) {
      this.T = grow(S, { x: 0, s: 2.85, a: [1.15, .55, .45] }, [10, 5, -3, 3, null, null, 11, 3, null, null, null, null, null, 5]);
      S.shelf('seen', 2.75, 3.95); S.row(['s0', 's1', 's2', 's3', 's4'], 0, 0, { link: 0, o: 0, w: .8, labels: [0, 0, 0, 0, 0] }); for (let i = 0; i < 5; i++) S.pile(`s${i}`, 3.35, i); S.mark('seen', 'seen', 3.35); S.tray(`paths: ${b(0)}`);
    },
    run(S) {
      const { T } = this, way = [], pile = [0]; let n = 0; const id = k => `s${k}`, tidy = () => { pile.forEach((_, k) => S.uncolor(id(k))); }, look = () => { const w = [...way]; return () => { tidy(); T.paint({ a: w.slice(0, -1), now: w.slice(-1) }); }; };
      const go = (i, extra) => {
        way.push(i); const was = pile.at(-1), v = T.n(i), total = was + v, want = total - 8, at = pile.indexOf(want), k = pile.length, m = x => `${x}`.replace('-', '−'), w = [...way]; S.step();
        S.beat(5, 'New total', `${way.length > 1 ? `Go down to the ${b(m(v))}.` : `We begin at the root, the ${b(v)}.`} The total from the root to here is now ${b(total)}.`, [look(), ...S.sum([[id(k - 1), 'a'], '+', [T.id(i), 'now'], '=', total])]);
        if (at >= 0) n++; const now = n;
        S.beat(6, `Is there a ${m(want)}?`, at >= 0 ? `${b('Yes!')} Up to there, it was ${want}. So everything after it adds up to ${b(8)}: ${pathOf(w, at).map(j => m(T.n(j))).join(' + ')}.` : extra || `A path of 8 would need an earlier total of ${b(m(want))}. There’s none.`, [...S.sum([[null, 'now', total], '−', 8, '=', m(want)]), ...(at >= 0 ? [() => { S.color('done', id(at)); S.hop(id(at)); T.paint({ a: w, done: pathOf(w, at) }); S.tray(`paths: ${b(now)}`); }] : [])]);
        S.beat(7, 'Write it down', `Now the ${b(total)} goes on the pile, for the nodes ${b('below')}.`, () => { look()(); S.label(id(k), total); S.color('now', id(k)); S.show(id(k)); }); pile.push(total);
      };
      const pathOf = (w, at) => w.slice(at), back = text => { const i = way.pop(), k = pile.length - 1, v = pile.pop(), up = [...way]; S.step(); S.beat([10, 11], 'Undo', text(b(v)), [() => { tidy(); S.color('bad', id(k)); T.paint({ a: up, bad: i }); }, () => { S.lift(id(k), .5); S.show(id(k), 0); }, () => { S.lift(id(k), 0); look()(); }]); };
      S.step(); S.beat([1, 12], 'Before the root', `${c('seen')} holds the totals on the way to us. Before the root, the total is ${b(0)}.`, () => { S.show('s0'); S.color('now', 's0'); });
      go(0); go(1); go(3); go(7); back(v => `Nothing is below the 3. So we leave it, and take the ${v} ${b('off the pile')}.`); back(v => `This 3 is done, too. Take the ${v} off.`); back(v => `The 5 is done. Take the ${v} off. Now the pile looks as if we’d ${b('never been')} on this side.`);
      go(2); go(6); go(13, `The left side had a ${b(15)}, but we ${b('took it off')}. That’s good, because it isn’t on our path.`); back(v => `Nothing is below the 5. Take the ${v} off.`); back(v => `The 11 is done. Take the ${v} off.`); back(v => `The −3 is done. Take the ${v} off.`);
      S.step(); S.beat(12, 'Return', `The root is done as well. We found ${b(2)} paths: 5 + 3 and −3 + 11. 🎉`, () => { tidy(); S.show('s1', 0); T.paint({ done: [1, 3, 2, 6] }); });
    } },

  // ---------- Walk in all directions ----------
  'walk-in-all-directions': { cam: [-2.5, 2.5], high: 4, tilt: .04, slim: 1, pad: 30, head: 6, room: 300, pins: {},
    // On top of every node that we reach, a small block says how far it is.
    set(S) { this.T = grow(S, { x: 0, s: 3.06, v: 1.02, a: [1.4, .7, .5] }, [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]); for (const i of this.T.all) { S.row([`d${i}`], 0, 0, { o: 0, w: .4, h: .34, c: 'dummy', labels: ['0'] }); delete S.now.to[`d${i}`]; const [x, s] = this.T.at(i); S.sit(`d${i}`, [x, s + .56]); } S.tray(`neighbors of the 5: ${b('none yet')}`); },
    run(S) {
      const { T } = this, V = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], seen = [1], near = t => S.tray(`neighbors of the 5: ${b(t)}`), ring = (d, l) => S.tray(`<span>ring ${b(d)}:</span> ${b(l.map(i => V[i]).join(', ') || '…')}`);
      const reach = (d, from, to, l) => () => { T.paint({ a: seen.filter(i => !l.includes(i)), done: l.filter(i => !to.includes(i)), now: to }); for (const i of to) { S.label(`d${i}`, d); S.show(`d${i}`); } if (!to.length) S.color('now', T.id(from)); ring(d, l); };
      S.step(); S.beat([0, 1], 'Only downward', `A tree only knows the way ${b('down')}. From the 5, we see the 6 and the 2. But the 3 above it is just as near!`, () => T.paint({ now: 1, a: [3, 4] }));
      S.step(); S.beat([5, 6, 7], 'Its parent', `So the 5 notes its ${b('parent')}, the 3. And the 3 notes the 5.`, () => { T.paint({ now: [0, 1] }); near('3'); }); S.beat([8, 9, 5, 6, 7], 'Its children', `The 6 and the 2 do the same with ${b('their')} parent. Now the 5 has three neighbors.`, [() => { T.paint({ now: [1, 3] }); near('3, 6'); }, () => { T.paint({ now: [1, 4] }); near('3, 6, 2'); }]); S.beat([8, 9, 10], 'All others', `The same for every node. Now each line works in ${b('both directions')}.`, () => T.paint({ a: T.all }));
      S.step(); S.beat(11, 'Drop a stone', `The target is the ${b(5)}. It’s 0 steps away from itself. Now the rings spread from here.`, () => { T.paint({ now: 1 }); S.label('d1', 0); S.show('d1'); ring(0, [1]); });
      S.step(); S.beat([13, 14, 15], 'Go up', `From the 5, one step ${b('up')} is the 3.`, reach(1, 1, [0], [0])); S.beat([13, 14, 15, 16], 'Go down', `And one step ${b('down')} are the 6 and the 2. That’s ring 1.`, reach(1, 1, [3, 4], [0, 3, 4])); seen.push(0, 3, 4);
      S.step(); S.beat([13, 14, 15], 'From the 3', `The 5 is a neighbor of the 3, but we’ve ${b('seen')} it. So only the 1 is new.`, reach(2, 0, [2], [2])); S.beat([13, 14, 15, 16], 'From the 6 and the 2', `The 6 has nothing new. The 2 leads down to the 7 and the 4.`, reach(2, 4, [9, 10], [2, 9, 10])); seen.push(2, 9, 10);
      S.step(); S.beat([13, 14, 15, 16], 'From the 1', `The 1 leads down to the 0 and the 8. The 7 and the 4 have nothing new. That’s ${b('ring 3')}.`, reach(3, 2, [5, 6], [5, 6])); seen.push(5, 6);
      S.step(); S.beat(17, 'Return', `We wanted 3 steps, so we stop. The ${b(0)} and the ${b(8)} are exactly 3 steps away. 🎉`, () => T.paint({ dim: [0, 1, 2, 3, 4, 9, 10], done: [5, 6] }));
    } },

  // ---------- Invert Binary Tree ----------
  'lc-226': { cam: [-2.85, 2.85], high: 2.46, tilt: .05, slim: 1, pad: 54, head: 14, room: 245, pins: { root: up('mid') }, ran: { 1: '2|1', 2: '2,3|1' },
    set(S) { this.T = grow(S, { x: 0, s: 1.9, a: [1.7, .85] }, [4, 2, 7, 1, 3, 6, 9]); },
    run(S) {
      const T = this.T, now = {}; for (const i of T.all) now[i] = i;
      // The two branches below place p change places. now: which place every block has.
      const swap = p => () => { const [l, r] = T.kids(p), move = (from, into, bob) => { const all = T.all.filter(i => { let j = now[i]; while (j > from) j = T.above(j); return j === from; }); return all.map(i => { let j = now[i]; const path = []; while (j !== from) { path.unshift(j % 2); j = T.above(j); } let k = into; for (const odd of path) k = 2 * k + (odd ? 1 : 2); return [i, k, bob]; }); }; for (const [i, k, bob] of [...move(l, r, .42), ...move(r, l, -.42)]) { now[i] = k; S.sit(T.id(i), T.at(k), bob); } };
      S.step(); S.beat([], 'The plan', `We want the mirror image. At every node, we do only ${b('one thing')}: swap its two children.`);
      S.step(); S.beat(1, 'A node?', `Yes, the ${b(4)}. We begin at the top.`, () => { S.pin({ root: 'n0' }); T.paint({ now: 0 }); }); S.beat(2, 'Swap', `The 2 and the 7 change places. Their ${b('whole branches')} come along.`, () => { T.paint({ now: 0, a: [1, 2] }); swap(0)(); }, 1.5);
      S.step(); S.beat([3, 1], 'Go left', `Now the left side. That’s the ${b(7)} now.`, () => { S.pin({ root: 'n2' }); T.paint({ now: 2, dim: 0 }); }); S.beat(2, 'Swap', `The 6 and the 9 change places.`, () => { T.paint({ now: 2, dim: 0, a: [5, 6] }); swap(1)(); }, 1.3);
      S.step(); S.beat([5, 4, 1], 'Go right', `The 7 is finished, so the 4 goes on with its right side, the ${b(2)}.`, () => { S.pin({ root: 'n1' }); T.paint({ now: 1, dim: [0, 2, 5, 6] }); }); S.beat(2, 'Swap', `The 1 and the 3 change places.`, () => { T.paint({ now: 1, dim: [0, 2, 5, 6], a: [3, 4] }); swap(2)(); }, 1.3); S.beat([3, 4], 'Below it', `The 1 and the 3 are leaves. They have nothing to swap.`, null, .5);
      S.step(); S.beat(5, 'Return', `Every node has swapped its children. The tree is ${b('mirrored')}. 🎉`, () => { S.hide(); T.paint({ done: T.all }); });
    } },

  // ---------- Maximum Depth of Binary Tree ----------
  'lc-104': { cam: [-2.3, 3.05], high: 2.5, tilt: .05, slim: 1, pad: 54, head: 14, room: 250, pins: { root: up('mid') },
    set(S) { this.T = grow(S, { x: 0, s: 1.9, a: [1.3, .95] }, [3, 9, 20, null, null, 15, 7]); this.A = answers(S, this.T); },
    run(S) {
      const { T, A } = this, depth = {}, done = []; S.step(); S.beat([], 'The plan', `Every node asks both sides: “How deep are you?” Then it adds ${b('one')} for itself.`);
      for (const { i, way } of order(T)) {
        const [l, r] = T.kids(i).map(k => depth[k] || 0), v = depth[i] = 1 + Math.max(l, r); S.step();
        if (T.leaf(i)) S.beat([3, 4, 1, 2], 'Both sides', `${to(T, way)}Both sides of the ${T.v(i)} are empty, so they say ${b(0)}.`, [...walk(S, T, 'root', way), () => { T.paint({ now: i, dim: done }); A.empty(i)(); }]);
        else S.beat([3, 4], 'Both sides', `Now the ${b(T.v(i))} has both answers: ${b(l)} from the left, and ${b(r)} from the right.`, () => { S.pin({ root: T.id(i) }); T.paint({ now: i, dim: done }); });
        S.beat(5, 'Answer', `1 + the larger one of ${l} and ${r} = ${b(v)}. ${i ? `It goes up to the ${T.v(T.above(i))}, as its ${side(i)} answer.` : 'That’s the depth of the whole tree. 🎉'}`, [...A.up(i, v, l, r), ...(i ? [] : [() => S.color('done', 'r0')])]); done.push(i);
      }
    } },

  // ---------- Diameter of Binary Tree ----------
  'lc-543': { cam: [-4.2, 2.4], high: 3.45, tilt: .04, slim: 1, pad: 50, head: 14, room: 285, pins: { node: up('mid') },
    set(S) { this.T = grow(S, { x: 0, s: 2.85, a: [1.4, 1, .85] }, [1, 2, 3, 4, 5, null, null, 6]); this.A = answers(S, this.T); S.tray(`${c('best')} ${b(0)}`); },
    run(S) {
      const { T, A } = this, len = {}, done = []; let best = 0, line = []; const tray = n => () => S.tray(`${c('best')} ${b(n)}`);
      S.step(); S.beat([1, 2, 9], 'Start', `Every node tells its parent only one number: how long its ${b('longer arm')} is. The best path so far goes into ${c('best')}.`);
      for (const { i, way } of order(T)) {
        const [l, r] = T.kids(i).map(k => len[k] || 0), v = len[i] = 1 + Math.max(l, r), more = l + r > best; S.step();
        if (T.leaf(i)) S.beat([6, 4, 5], 'Both arms', `${way.length > 1 ? `We go down to the ${b(T.v(i))} first. ` : `Next comes the ${b(T.v(i))}. `}Nothing is below it, so both arms are ${b(0)} long.`, [...walk(S, T, 'node', way), () => { T.paint({ now: i, dim: done, done: line.filter(j => j !== i) }); A.empty(i)(); }]);
        else S.beat(T.kids(i).every(T.has) ? 6 : [6, 4, 5], 'Both arms', `Now the ${b(T.v(i))} knows both arms: ${b(l)} on the left, and ${b(r)} on the right.`, () => { S.pin({ node: T.id(i) }); T.paint({ now: i, dim: done, done: line.filter(j => j !== i) }); A.empty(i)(); });
        const was = best; if (more) { best = l + r; line = [...T.kids(i).flatMap(k => arm(T, k, x => x.length)), i]; } const n = best, on = [...line];
        S.beat(7, 'Join them', `The path through here has ${l} + ${r} = ${b(l + r)} ${l + r === 1 ? 'line' : 'lines'}. ${more ? 'That’s the longest one so far.' : n ? `The ${n} is still better.` : 'That’s not a path yet.'}`, [...S.sum([[A.r(T.kids(i)[0]), 'a'], '+', [A.r(T.kids(i)[1]), 'a'], '=', l + r]), ...(more || n ? S.sum([[null, 'now', l + r], more ? '>' : l + r === was ? '==' : '<', was], { bad: more ? 1 : l + r === was ? [] : 0, then: () => { if (more) { tray(n)(); T.paint({ dim: done, done: on }); } } }) : [])]);
        S.beat(8, 'Return', `A parent can use only ${b('one')} arm. So the ${T.v(i)} returns 1 + ${Math.max(l, r)} = ${b(v)}.`, A.up(i, v, l, r)); done.push(i);
      }
      S.step(); S.beat(10, 'The longest path', `It’s 6 → 4 → 2 → 1 → 3, with ${b(4)} lines. 🎉`, () => T.paint({ done: line }));
    } },

  // ---------- Balanced Binary Tree ----------
  'lc-110': { cam: [-4.2, 2.4], high: 3.45, tilt: .04, slim: 1, pad: 50, head: 14, room: 285, pins: { node: up('mid') },
    set(S) { this.T = grow(S, { x: 0, s: 2.85, a: [1.4, 1, .85] }, [1, 2, 2, 3, null, null, null, 4]); this.A = answers(S, this.T); S.tray(`${c('balanced')} ${b('True')}`); },
    run(S) {
      const { T, A } = this, h = {}, done = [], bad = []; S.step(); S.beat([1, 11], 'Start', `So far, nothing is wrong: ${c('balanced')} is ${b('True')}. Every node will measure both sides, and tell its parent its height.`);
      for (const { i, way } of order(T)) {
        const [l, r] = T.kids(i).map(k => h[k] || 0), d = Math.abs(l - r), warn = d > 1, v = h[i] = 1 + Math.max(l, r), name = i === 1 ? 'left 2' : i === 2 ? 'right 2' : T.v(i); S.step();
        const see = () => { S.pin({ node: T.id(i) }); T.paint({ now: i, dim: done, bad }); A.empty(i)(); };
        S.beat(T.leaf(i) ? [6, 7, 4, 5] : T.kids(i).every(T.has) ? [6, 7] : [6, 7, 4, 5], 'Both sides', T.leaf(i) ? `${way.length > 1 && !done.length ? 'We go down first. ' : ''}Nothing is below the ${b(name)}. So both sides have the height ${b(0)}.` : `The ${b(name)} hears ${b(l)} from the left${T.has(T.kids(i)[1]) ? `, and ${b(r)} from the right.` : `. Its right side is empty, so that’s ${b(r)}.`}`, T.leaf(i) ? [...walk(S, T, 'node', way), see] : see);
        S.beat(8, 'Balanced?', warn ? `${l} and ${r} differ by ${b(d)}. More than 1 isn’t allowed!` : `${l} and ${r} differ by ${d}. That’s fine.`, (() => { const [x, y] = T.kids(i).map(A.r); return [...S.sum([[l >= r ? x : y, 'a'], '−', [l >= r ? y : x, 'a'], '=', d]), ...S.sum([[null, 'now', d], warn ? '>' : '≤', 1], { quick: 1, bad: warn ? 0 : [], first: () => { if (warn) T.paint({ dim: done, bad: [...bad, i] }); } })]; })());
        if (warn) S.beat(9, 'Note it', bad.length ? `${c('balanced')} is ${b('False')} already, and it stays like that.` : `${c('balanced')} becomes ${b('False')}. It never goes back to True.`, () => S.tray(`${c('balanced')} ${b('False')}`), bad.length ? .5 : 1);
        S.beat(10, 'Height', `It ${warn ? 'still ' : ''}returns 1 + ${Math.max(l, r)} = ${b(v)}${warn && i ? ', because its parent needs the height' : ''}.`, A.up(i, v, l, r)); (warn ? bad : done).push(i);
      }
      S.step(); S.beat(12, 'Return', `The walk is over, and ${c('balanced')} is ${b('False')}. So the tree ${b('isn’t balanced')}. 🎉`, () => S.hide());
    } },

  // ---------- Same Tree ----------
  'lc-100': { cam: [-1.35, 5.75], high: 1.62, tilt: .06, slim: 1, pad: 62, head: 12, room: 225, pins: { p: up('lo'), q: up('hi') },
    // The lines and values were recorded one pair too early.
    ran: { 0: '1|3', 1: '5,6|1,3', 2: '5,6,7|1,2', 3: '5,7|1,3' }, said: { 0: [['p', '', '1'], ['q', '', '1']], 1: [['p', '1', '2'], ['q', '1', '2']], 2: [['isSameTree', '↩', 'True']], 3: [['p', '2', '3'], ['q', '2', '4'], ['isSameTree', '↩', 'False']] },
    set(S) { this.P = grow(S, { x: 0, s: 1.05, a: [.95], v: 1.05 }, [1, 2, 3], 'p'); this.Q = grow(S, { x: 4.4, s: 1.05, a: [.95], v: 1.05 }, [1, 2, 4], 'q'); S.row(['sign'], 2.2, .55, { o: 0, labels: ['='] }); delete S.now.to.sign; S.sit('sign', [2.2, .55]); S.mark('p', 'first tree', 0); S.mark('q', 'second tree', 4.4); },
    run(S) {
      const { P, Q } = this, both = (o) => { P.paint(o); Q.paint(o); }, same = i => () => { S.label('sign', '='); S.color('done', 'sign'); S.show('sign'); both({ done: i ? [0, i] : [0] }); };
      S.step(); S.beat([1, 3], 'Start', `${c('p')} walks through the first tree, and ${c('q')} through the second one, always ${b('at the same time')}. Nobody is None here.`, () => { S.pin({ p: 'p0', q: 'q0' }); both({ now: 0 }); });
      S.step(); S.beat(5, 'Compare', `${b(1)} and ${b(1)}: the same.`, same(0)); S.beat([6, 1, 3], 'Go left', `Both go to their left side.`, () => { S.show('sign', 0); S.pin({ p: 'p1', q: 'q1' }); both({ done: 0, now: 1 }); });
      S.step(); S.beat(5, 'Compare', `${b(2)} and ${b(2)}: the same.`, same(1)); S.beat([6, 7, 1, 2], 'Below them', `Both have nothing below. ${b('Both empty')} is fine, too.`, null, .5);
      S.step(); S.beat([7, 1, 3], 'Go right', `Back to the 1, and both go to their right side.`, () => { S.show('sign', 0); S.pin({ p: 'p2', q: 'q2' }); both({ done: [0, 1], now: 2 }); }); S.beat(5, 'Compare', `${b(3)} and ${b(4)}: different! So the trees ${b('aren’t the same')}. 🎉`, () => { S.label('sign', '≠'); S.color('bad', 'sign'); S.show('sign'); both({ done: [0, 1], bad: 2 }); });
    } },

  // ---------- Subtree of Another Tree ----------
  'lc-572': { cam: [-2.35, 5.85], high: 2.46, tilt: .05, slim: 1, pad: 62, head: 12, room: 250, pins: { root: up('mid'), p: up('lo'), q: up('hi') }, ran: { 0: '9|7', 1: '4|2', 2: '9,10|7', 3: '4,5|2', 4: '4,5,6|2,3' },
    said: { 0: [['root', '', '3']], 1: [['p', '', '3'], ['q', '', '4'], ['same', '↩', 'False']], 2: [['root', '3', '4']], 3: [['p', '3', '4'], ['q', '', '4']] },
    set(S) { this.L = grow(S, { x: 0, s: 1.9, a: [1.2, .85] }, [3, 4, 5, 1, 2]); this.K = grow(S, { x: 4.65, s: .95, a: [.85] }, [4, 1, 2], 'k'); S.row(['sign'], 2.8, .75, { o: 0, labels: ['='] }); delete S.now.to.sign; S.sit('sign', [2.8, .75]); S.mark('l', 'the large tree', -1.2); S.mark('k', 'sub', 4.65); },
    run(S) {
      const { L, K } = this, sign = (x, color) => { S.label('sign', x); S.color(color, 'sign'); S.show('sign'); }, meet = (p, q, x) => { S.hide('root'); S.pin({ p, q }); S.show('sign', 0); };
      S.step(); S.beat([7, 9], 'Ask here', `At every node, we ask: does the same tree as ${c('sub')} ${b('begin here')}? The first one is the ${b(3)}.`, () => { S.pin({ root: 'n0' }); L.paint({ now: 0 }); });
      S.step(); S.beat([2, 4], 'Compare', `${b(3)} and ${b(4)} are different. So it doesn’t begin here.`, [() => meet('n0', 'k0'), () => { sign('≠', 'bad'); L.paint({ bad: 0 }); K.paint({ bad: 0 }); }]);
      S.step(); S.beat([10, 7], 'Go left', `Go on to the left: the ${b(4)}.`, () => { S.hide(); S.show('sign', 0); S.pin({ root: 'n1' }); L.paint({ dim: 0, now: 1 }); K.paint({}); }); S.beat(9, 'Ask here', `The same question again: does it begin ${b('here')}?`, null, .5);
      S.step(); S.beat([2, 4], 'Compare', `${b(4)} and ${b(4)} are the same.`, [() => meet('n1', 'k0'), () => { sign('=', 'done'); L.paint({ dim: 0, done: 1 }); K.paint({ done: 0 }); }]); S.beat(5, 'Go left', `So both go to their left side.`, () => { meet('n3', 'k1'); L.paint({ dim: 0, done: 1, now: 3 }); K.paint({ done: 0, now: 1 }); });
      S.step(); S.beat([4, 5, 2, 3], 'Left', `${b(1)} and ${b(1)}: the same. Below them, both are empty.`, () => { sign('=', 'done'); L.paint({ dim: 0, done: [1, 3] }); K.paint({ done: [0, 1] }); });
      S.beat([6, 4, 2, 3], 'Right', `${b(2)} and ${b(2)}: the same, too. Below them, both are empty.`, [() => { meet('n4', 'k2'); L.paint({ dim: 0, done: [1, 3], now: 4 }); K.paint({ done: [0, 1], now: 2 }); }, () => { sign('=', 'done'); L.paint({ dim: 0, done: [1, 3, 4] }); K.paint({ done: [0, 1, 2] }); }]);
      S.beat(6, 'Found', `Everything fits, so ${c('sub')} ${b('is in the tree')}. 🎉`, () => S.hide(), .6);
    } },

  // ---------- Lowest Common Ancestor of a Binary Search Tree ----------
  'lc-235': { cam: [-3.65, 3.7], high: 3.41, below: .5, tilt: .04, slim: 1, pad: 40, head: 14, room: 290, pins: { node: up('mid'), p: down('lo'), q: down('lo') },
    set(S) { this.T = grow(S, { x: 0, s: 2.85, a: [2.2, 1.1, .85] }, [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]); },
    run(S) {
      const T = this.T, pq = [9, 10];
      S.step(); S.beat(1, 'Start', `We’re looking for the lowest node above both ${b('3')} and ${b('5')}. ${c('node')} begins at the root.`, () => { S.pin({ node: 'n0', p: 'n9', q: 'n10' }); T.paint({ now: 0, a: pq }); });
      S.step(); S.beat([2, 3], 'Both smaller?', `3 and 5 are both smaller than ${b(6)}. So both must be on the ${b('left')}.`, S.sum([['n9', 'a'], '<', ['n0', 'now'], '>', ['n10', 'a']], { then: () => T.paint({ now: 0, a: pq, dim: [2, 5, 6] }) })); S.beat(4, 'Go left', `${c('node')} goes to the 2. The whole right side is out.`, () => { S.pin({ node: 'n1' }); T.paint({ now: 1, a: pq, dim: [0, 2, 5, 6] }); });
      S.step(); S.beat([2, 3], 'Both smaller?', `Are 3 and 5 both smaller than ${b(2)}? No.`, S.sum([['n9', 'a'], '>', ['n1', 'now'], '<', ['n10', 'a']]), .8); S.beat(5, 'Both larger?', `Yes, 3 and 5 are both larger than 2. So both must be on the ${b('right')}.`, S.keep(() => T.paint({ now: 1, a: pq, dim: [0, 2, 5, 6, 3] }))); S.beat(6, 'Go right', `${c('node')} goes to the 4.`, () => { S.pin({ node: 'n4' }); T.paint({ now: 4, a: pq, dim: [0, 1, 2, 5, 6, 3] }); });
      S.step(); S.beat([2, 3], 'Both smaller?', `Are both smaller than ${b(4)}? The 3 is, but the 5 isn’t.`, S.sum([['n9', 'a'], '<', ['n4', 'now'], '<', ['n10', 'a']]), .8); S.beat(5, 'Both larger?', `Are both larger than 4? The 5 is, but the 3 isn’t.`, S.keep(), .5); S.beat(8, 'They part ways', `One goes left, and one goes right. So the ${b(4)} is the last node above both. 🎉`, S.keep(() => T.paint({ done: 4, a: pq, dim: [0, 1, 2, 5, 6, 3] })));
    } },

  // ---------- Binary Tree Level Order Traversal ----------
  'lc-102': { cam: [-.35, 8.85], high: 2.5, tilt: .05, slim: 1, pad: 58, head: 12, room: 255, pins: { node: up('mid') },
    set(S) {
      this.T = grow(S, { x: 1.3, s: 1.9, a: [1.15, .95] }, [3, 9, 20, null, null, 15, 7]); S.shelf('queue', 4.05, 6.75, 1.5); S.shelf('floors', 4.05, 8.5); for (const i of this.T.all) { S.row([`q${i}`], 0, 0, { o: 0, c: 'a', labels: [this.T.v(i)] }); delete S.now.to[`q${i}`]; S.sit(`q${i}`, this.T.at(i)); }
      S.mark('queue', 'queue', 5.4, 1.5); S.mark('floors', 'floors', 6.4);
    },
    run(S) {
      const T = this.T, X = { 0: 4.45, 1: 5.45, 2: 6.12, 5: 7.12, 6: 7.8 }, q = i => `q${i}`, line = [], gone = [];
      const lineUp = l => () => l.forEach((j, k) => S.move(q(j), 4.45 + k * .85, 1.5, 0));
      const join = j => { line.push(j); const k = line.length - 1; return () => { S.show(q(j)); S.move(q(j), 4.45 + k * .85, 1.5, 0); }; };
      const take = i => { line.shift(); const rest = [...line], before = [...gone]; gone.push(i); return [() => { S.pin({ node: T.id(i) }); T.paint({ done: before, a: rest, now: i }); S.move(q(i), X[i], 0, 0); S.color('done', q(i)); }, lineUp(rest)]; };
      S.step(); S.beat(1, 'Start', `Only the root is in the ${c('queue')}. The first one in is the ${b('first one out')}.`, (() => { const f = join(0); return () => { f(); T.paint({ a: 0 }); }; })());
      const floor = (nodes, text) => {
        S.step(); S.beat([2, 3, 4], 'Count', text, () => S.hide(), .6);
        for (const i of nodes) { const kids = T.kids(i).filter(T.has), t = take(i); if (!kids.length) { S.beat([5, 6, 7, 9], `Take ${T.v(i)}`, `The ${b(T.v(i))} leaves the queue and joins its floor. It has no children.`, t); continue; } S.beat([5, 6], `Take ${T.v(i)}`, `The ${b(T.v(i))} leaves the queue and joins its floor.`, t); const names = kids.map(T.v); S.beat([7, 8, 9, 10], 'Children', `Its children, ${b(names.join(' and '))}, go to the ${b('end')} of the queue. They belong to the next floor.`, kids.map(k => { const f = join(k), l = [...line], g = gone.slice(0, -1); return () => { f(); T.paint({ done: g, a: l, now: i }); }; })); }
        S.beat(11, 'Done', `This floor is complete: ${b(`[${nodes.map(T.v).join(', ')}]`)}.`, (() => { const g = [...gone], l = [...line]; return () => { S.hide(); T.paint({ done: g, a: l }); }; })(), .5);
      };
      floor([0], `${b('1 node')} is in the queue. So this floor takes exactly one.`); floor([1, 2], `Now ${b('2 nodes')} are in the queue. That’s the whole floor, so this round takes exactly two.`); floor([5, 6], `Again ${b('2 nodes')}. So this round takes two.`);
      S.step(); S.beat([2, 12], 'Return', `The queue is empty. We have ${b('three floors')}. 🎉`);
    } },

  // ---------- Binary Tree Right Side View ----------
  'lc-199': { cam: [.2, 8.15], high: 3.41, tilt: .04, slim: 1, pad: 46, head: 12, room: 285, pins: {},
    set(S) {
      this.T = grow(S, { x: 1.8, s: 2.85, a: [1.15, .85, .85] }, [1, 2, 3, null, 5, null, 4, null, null, 6]); S.shelf('queue', 4.95, 6.95, 2); S.shelf('view', 4.95, 7.9, .3); for (const i of this.T.all) for (const p of 'qw') { S.row([p + i], 0, 0, { o: 0, c: p === 'q' ? 'a' : 'done', labels: [this.T.v(i)] }); delete S.now.to[p + i]; S.sit(p + i, this.T.at(i)); }
      S.mark('queue', 'queue', 5.95, 2); S.mark('view', 'what we see', 6.4, .3);
    },
    run(S) {
      const T = this.T, q = i => `q${i}`, X = k => 5.35 + k * .8; let line = [0], seen = [], hid = [];
      S.step(); S.beat(1, 'Start', `We look at the tree ${b('from the right')}. The queue always holds one whole floor. In the beginning, that’s only the root.`, () => { S.show('q0'); S.move('q0', X(0), 2, 0); T.paint({ a: 0 }); });
      for (let n = 0; line.length; n++) {
        const last = line.at(-1), now = [...line], before = [...seen], names = now.map(T.v), old = [...hid]; hid = [...old, ...now.slice(0, -1)]; const out = hid; seen.push(last); S.step();
        S.beat([2, 3], 'See the last', `${now.length > 1 ? `This floor is ${names.join(' and ')}. The ${b('last one')} hides the others, so we see the ${b(T.v(last))}.` : `The ${b(T.v(last))} is alone on its floor${n > 1 ? '. It’s on the left, but nobody hides it' : ''}. So we see it.`}`, [() => T.paint({ done: before, dim: old, a: now.slice(0, -1), now: last }), () => { S.sit(`w${last}`, [X(now.length - 1), 2]); S.show(`w${last}`); }, () => S.move(`w${last}`, 5.35 + n * .72, .3, 0)]);
        const moves = [], next = []; for (const i of now) { const rest = now.slice(now.indexOf(i) + 1), kids = T.kids(i).filter(T.has); const old = [...next]; next.push(...kids); const l = [...rest, ...next]; moves.push(() => { S.show(q(i), 0); [...rest, ...old].forEach((j, k) => S.move(q(j), X(k), 2, 0)); }); if (kids.length) moves.push(() => { l.forEach((j, k) => { S.show(q(j)); S.move(q(j), X(k), 2, 0); }); }); }
        moves.push(() => T.paint({ done: [...before, last], dim: out, a: next }));
        const usesLeft = now.some(i => T.has(2 * i + 1)), usesRight = now.some(i => T.has(2 * i + 2)); S.beat([4, 5, 6, ...(usesLeft ? [7] : []), 8, ...(usesRight ? [9] : [])], 'Next floor', next.length ? `${now.length > 1 ? 'Everybody leaves' : `The ${T.v(last)} leaves`}, and ${now.length > 1 ? 'their' : 'its'} children come: ${b(next.map(T.v).join(' and '))}. Now the queue holds the next floor.` : `The ${T.v(last)} leaves, and it has no children. So the queue is empty.`, moves); line = next;
      }
      S.step(); S.beat([2, 10], 'Return', `One node per floor: ${b('1, 3, 4, 6')}. 🎉`, () => T.paint({ done: seen, dim: hid }));
    } },

  // ---------- Count Good Nodes in Binary Tree ----------
  'lc-1448': { cam: [-3.1, 2.4], high: 2.46, tilt: .05, slim: 1, pad: 56, head: 14, room: 250, pins: { node: up('mid') },
    // The lines and values were recorded one node too early.
    ran: { 0: '8|1', 1: '4,5|2', 2: '4,5|2,6', 3: '4,5|2,6', 4: '4,5|2,3,6,7', 5: '4,5|2,6', 6: '4,5|2,3,6,7', 7: '8|2,3,6,7' },
    said: { 0: [['largest', '', '3']], 1: [['node', '', '3'], ['good', '', 'True']], 2: [['node', '3', '1'], ['good', 'True', 'False']], 3: [['node', '1', '3'], ['good', 'False', 'True']], 4: [['node', '3', '4'], ['largest', '3', '4'], ['good', '', 'True']], 5: [['node', '4', '1'], ['good', 'True', 'False']], 6: [['node', '1', '5'], ['largest', '4', '5'], ['good', 'False', 'True']] },
    set(S) { this.T = grow(S, { x: 0, s: 1.9, a: [1.3, .85] }, [3, 1, 4, 3, null, 1, 5]); S.row(['big'], 0, 0, { o: 0, w: .42, h: .36, c: 'b', labels: [3] }); delete S.now.to.big; S.sit('big', this.pos(0)); S.tray(`Good nodes: ${b(0)}`); }, pos(i) { const [x, s] = this.T.at(i); return [x - .78, s + .1]; },
    run(S) {
      const T = this.T, good = [], bad = [], ways = { 1: [[6], 'Go left', 'We go to the left. The pink block comes along.'], 3: [[6], 'Go left', 'And to the left again.'], 2: [[2, 3, 6, 7], 'Go right', 'Below the 3, there’s nothing. So we go back to the root, and then to its right side. Up there, the largest value was 3.'], 5: [[6], 'Go left', 'To the left, with the 4.'], 6: [[2, 3, 6, 7], 'Go right', 'Below the 1, there’s nothing. So we go back to the 4, and to its right side.'] };
      S.step(); S.beat([8, 1], 'Start', `The ${b('pink')} block is ${c('largest')}: the largest value on the way from the root. We carry it down with us.`, () => { S.pin({ node: 'n0' }); S.show('big'); });
      const go = (i, big) => {
        if (!T.has(i)) return; const v = T.n(i), ok = v >= big, next = Math.max(v, big); S.step(); if (i) { const [lines, title, text] = ways[i], g = [...good], d = [...bad]; S.beat(lines, title, text, [...(i === 2 ? [() => { S.pin({ node: 'n0' }); S.sit('big', this.pos(0)); S.label('big', 3); }] : i === 6 ? [() => { S.pin({ node: 'n2' }); S.sit('big', this.pos(2)); }] : []), () => { S.pin({ node: T.id(i) }); S.sit('big', this.pos(i)); S.label('big', big); T.paint({ done: g, dim: d, now: i }); }]); }
        (ok ? good : bad).push(i); const n = good.length, g = [...good], d = [...bad];
        S.beat(next > big ? [2, 4] : [2, 4, 5], 'Good?', ok ? `${b(v)} is at least as large as ${big}. So it’s ${b('good')}.` : `${b(v)} is smaller than ${big}. So it isn’t good, and ${c('largest')} stays ${big}.`, S.sum([[T.id(i), 'now'], v > big ? '>' : v === big ? '==' : '<', ['big', 'b']], { bad: ok ? [] : 0, then: () => { T.paint({ done: g, dim: d }); S.tray(`Good nodes: ${b(n)}`); } }));
        if (next > big) S.beat(5, 'New largest', `From here down, the largest value is ${b(next)}.`, S.land('big', () => S.label('big', next), 0)); go(2 * i + 1, next); go(2 * i + 2, next);
      };
      go(0, 3); S.step(); S.beat(8, 'Count', `There are ${b(4)} good nodes. 🎉`, () => { S.hide(); S.show('big', 0); });
    } },

  // ---------- Validate Binary Search Tree ----------
  'lc-98': { cam: [-2.15, 3.5], high: 3.25, tilt: .05, slim: 1, pad: 48, head: 14, room: 285, subs: 1, pins: { node: up('mid') }, ran: { 1: '4|2', 2: '4,6|2', 3: '4,7|2,3,6', 4: '4,5,6|2' },
    set(S) { this.T = grow(S, { x: 0, s: 2.45, a: [1.5, 1.35], v: 1.22 }, [5, 2, 8, null, null, 4, 9], 'n', { w: 1.2, h: .8 }); },
    run(S) {
      const T = this.T, lim = { 0: ['−∞', '∞'], 1: ['−∞', 5], 2: [5, '∞'], 5: [5, 8] }, sub = i => () => S.label(T.id(i), T.v(i), `${lim[i][0]}…${lim[i][1]}`), enter = (i, done) => [() => { S.pin({ node: T.id(i) }); T.paint({ done, now: i }); }, sub(i)];
      S.step(); S.beat([8, 1], 'Start', `The root may be anything. So its limits are ${b('−∞')} and ${b('∞')}. They stand below its value.`, enter(0, []));
      const fits = (i, done) => S.beat([2, 4], 'Between?', `Is ${b(T.v(i))} between ${lim[i][0]} and ${lim[i][1]}? Yes.`, S.sum([lim[i][0] === 5 ? ['n0', 'a'] : lim[i][0], '<', [T.id(i), 'now'], '<', lim[i][1] === 5 ? ['n0', 'a'] : lim[i][1]], { then: () => T.paint({ done: [...done, i] }) }));
      S.step(); fits(0, []); S.step(); S.beat(6, 'Go left', `Everything on the left must be ${b('smaller than 5')}. So the 5 is the new upper limit.`, enter(1, [0])); fits(1, [0]);
      S.step(); S.beat([6, 2, 3, 7], 'Go right', `Everything on the right must be ${b('larger than 5')}. So the 5 is the new lower limit.`, enter(2, [0, 1])); fits(2, [0, 1]);
      S.step(); S.beat(6, 'Go left', `The upper limit is the 8 now, and the ${b('5 still counts')}.`, enter(5, [0, 1, 2])); S.beat([2, 4], 'Between?', `Is ${b(4)} between 5 and 8? ${b('No!')} It fits its parent, but not the 5 above.`, [...S.sum([['n5', 'now'], '<', ['n2', 'a']]), ...S.sum([['n5', 'now'], '<', ['n0', 'a']], { bad: 0, then: () => T.paint({ done: [1, 2], a: 0, bad: 5 }) })]); S.beat(5, 'Return False', `So it’s ${b('not a valid')} search tree. 🎉`, S.keep(), .5);
    } },
  'lc-98/wrong': { cam: [-2.15, 3.5], high: 3.25, tilt: .05, slim: 1, pad: 48, head: 14, room: 285, subs: 1, pins: { node: up('mid') },
    set(S) { this.T = grow(S, { x: 0, s: 2.45, a: [1.5, 1.35], v: 1.22 }, [5, 2, 8, null, null, 4, 9], 'n', { w: 1.2, h: .8 }); },
    run(S) {
      const T = this.T, lim = { 0: ['−∞', '∞'], 1: ['−∞', 5], 2: [5, '∞'], 5: ['−∞', 8], 6: [8, '∞'] }, from = { 1: 'n0', 2: 'n0', 5: 'n2', 6: 'n2' }, sub = i => () => S.label(T.id(i), T.v(i), `${lim[i][0]}…${lim[i][1]}`), enter = (i, done) => [() => { S.pin({ node: T.id(i) }); T.paint({ done, now: i }); }, sub(i)];
      const fits = (i, done) => S.sum([typeof lim[i][0] === 'number' ? [from[i], 'a'] : lim[i][0], '<', [T.id(i), 'now'], '<', typeof lim[i][1] === 'number' ? [from[i], 'a'] : lim[i][1]], { then: () => T.paint({ done: [...done, i] }) });
      S.step(); S.beat([8, 1], 'Start', `The root may be anything. So its limits are ${b('−∞')} and ${b('∞')}. They stand below its value.`, enter(0, []));
      S.step(); S.beat([2, 4], 'The 5', `Is ${b(5)} between −∞ and ∞? Yes.`, fits(0, [])); S.beat([6, 1, 2, 4], 'The 2', `Go left. The 2 must be ${b('smaller than 5')}, and it is.`, [...enter(1, [0]), ...fits(1, [0])]); S.beat([7, 1, 2, 4], 'The 8', `Go right. The 8 must be ${b('larger than 5')}, and it is.`, [...enter(2, [0, 1]), ...fits(2, [0, 1])]);
      S.step(); S.beat([6, 1], 'Go left', `Here’s the mistake: only the ${b('parent')}, the 8, sets a limit. The lower limit is −∞ again, so the 5 is ${b('forgotten')}.`, enter(5, [0, 1, 2]));
      S.beat([2, 4], 'Between?', `Is ${b(4)} between −∞ and 8? “Yes”, says the code.`, fits(5, [0, 1, 2]));
      S.step(); S.beat([7, 1], 'Go right', `The 9 only has to be larger than its parent, the ${b(8)}.`, enter(6, [0, 1, 2, 5])); S.beat([2, 4], 'Between?', `Is ${b(9)} between 8 and ∞? Yes.`, fits(6, [0, 1, 2, 5]));
      S.step(); S.beat([6, 7], 'Return', `Every node fits its parent, so the code returns ${b('True')}. But the right answer is ${b('False')}. There was no error. 💥`, S.sum([[null, 'bad', 'True'], '≠', [null, 'done', 'False']], { first: () => S.hide() }));
      S.step(); S.beat([], 'The way', `Let’s go back to the 4. How did we get there? At the 5, we went ${b('right')}.`, [() => { T.paint({}); S.pin({ node: 'n0' }); S.color('a', 'n0'); }, () => S.pin({ node: 'n2' }), () => { S.pin({ node: 'n5' }); S.color('now', 'n5'); }]);
      S.beat([], 'Larger?', `Everything on this side must be ${b('larger than 5')}. But the 4 is smaller!`, S.sum([['n5', 'now'], '<', ['n0', 'a']], { bad: 0, then: () => S.color('bad', 'n5') }));
      S.step(); S.beat([], 'Both limits', `At the 8, the limits are ${b('5 and ∞')}. Going left, only the upper one changes. So for the 4, they’re ${b('5 and 8')}.`, [() => { T.paint({ a: [0, 2] }); S.pin({ node: 'n2' }); }, () => { S.pin({ node: 'n5' }); S.color('now', 'n5'); S.label('n5', 4, '5…8'); }]);
      S.beat([], 'Between?', `Is 4 between 5 and 8? ${b('No!')} So the right answer is ${b('False')}. 🎉`, S.sum([['n0', 'a'], '<', ['n5', 'now'], '<', ['n2', 'a']], { bad: 1, then: () => S.color('bad', 'n5') }));
    } },

  // ---------- Kth Smallest Element in a BST ----------
  'lc-230': { cam: [-1.2, 7.2], high: 3.41, tilt: .04, slim: 1, pad: 50, head: 14, room: 285, pins: { node: up('mid') },
    set(S) { this.T = grow(S, { x: 2.7, s: 2.85, a: [1.25, 1.08, .92] }, [5, 3, 6, 2, 4, null, null, 1]); S.shelf('stack', 5.45, 6.95, .2); for (const i of this.T.all) { S.row([`c${i}`], 0, 0, { o: 0, c: 'a', labels: [this.T.v(i)] }); delete S.now.to[`c${i}`]; S.sit(`c${i}`, this.T.at(i)); } S.mark('stack', 'stack', 6.2, .2); S.tray(`${c('k')} ${b(3)}`); },
    run(S) {
      const T = this.T, pile = [], out = []; let k = 3; const paint = now => { const p = [...pile], o = [...out]; return () => T.paint({ a: p, done: o, ...(now === undefined ? {} : { now }) }); };
      S.step(); S.beat(1, 'Start', `The smallest value is ${b('as far left as possible')}. On the way there, everybody waits on a stack.`, () => { S.pin({ node: 'n0' }); T.paint({ now: 0 }); });
      const push = i => { const n = pile.length; pile.push(i); const f = paint(); return () => { S.pin({ node: T.id(i) }); S.show(`c${i}`); S.move(`c${i}`, 6.2, .2 + n * .58, 0); f(); }; };
      S.step(); S.beat([2, 3, 4, 5], 'Push, go left', `The ${b('5')} and the ${b('3')} go on the stack. Each time, ${c('node')} steps to the left.`, [push(0), push(1), () => S.pin({ node: 'n3' })]); S.beat([3, 4, 5], 'Push, go left', `The ${b('2')} and the ${b('1')}, too. Behind the 1, there’s nothing on the left.`, [push(3), push(7), () => S.hide()]);
      const pop = () => { const i = pile.pop(), f = paint(i); S.beat(6, `Pop ${T.v(i)}`, `The top one is the ${b('next smallest')}: the ${b(T.v(i))}.`, () => { S.sit(`c${i}`, T.at(i)); S.show(`c${i}`, 0); S.pin({ node: T.id(i) }); f(); }); k--; const n = k; S.beat(7, 'Count', `So ${c('k')} is ${b(n)} now.${n ? ' We’re not there yet.' : ''}`, S.sum([n + 1, '−', 1, '=', n], { then: () => S.tray(`${c('k')} ${b(n)}`) }), .7); out.push(i); };
      const right = (v, lines) => S.beat(lines, 'Go right', `Nothing is to the right of the ${b(v)}. So the next one is on the stack again.`, (() => { const f = paint(); return () => { S.hide(); f(); }; })(), .7);
      S.step(); S.beat(3, 'Go left?', `${c('node')} is None, so we can’t go further to the left.`, null, .5); pop(); S.step(); right(1, [8, 10, 2, 3]); pop(); S.step(); right(2, [10, 2, 3]); pop(); S.beat([8, 9], 'Return', `${c('k')} is 0, so the ${b(3)} is the answer. 🎉`, () => T.paint({ a: pile, done: out }), .7);
    } },

  // ---------- Construct Binary Tree from Preorder and Inorder ----------
  'lc-105': { cam: [-.6, 7.75], high: 2.5, tilt: .05, slim: 1, pad: 58, head: 12, room: 255, phone: { high: 2.8 }, pins: { mid: up('mid') },
    set(S) {
      const top = S.narrow ? 2.25 : 1.95; this.t = { x: 5.65, s: 1.9, a: [1, .8] }; S.shelf('pre', -.45, 3.55, top); S.shelf('in', -.45, 3.55); S.row(['p0', 'p1', 'p2', 'p3', 'p4'], 0, top, { link: 0, gap: .76, labels: [3, 9, 20, 15, 7] }); S.row(['i0', 'i1', 'i2', 'i3', 'i4'], 0, 0, { link: 0, gap: .76, labels: [9, 3, 15, 20, 7] });
      for (let i = 0; i < 5; i++) S.now.up[`p${i}`] = null; S.mark('pre', 'preorder', 1.5, top); S.mark('in', 'inorder', 1.5);
    },
    run(S) {
      const at = [0, 1, 2, 5, 6], above = [null, 'p0', 'p0', 'p2', 'p2'], V = [3, 9, 20, 15, 7], IN = [9, 3, 15, 20, 7], all = [0, 1, 2, 3, 4], ids = l => l.map(i => `i${i}`), name = l => l.length > 1 ? `${l.slice(0, -1).map(i => b(IN[i])).join(', ')} and ${b(IN[l.at(-1)])}` : b(IN[l[0]]);
      const see = (part, o = {}) => () => { S.color('dim', ...ids(all)); S.color('', ...ids(part)); for (const k in o) S.color(k, ...ids(o[k])); }, root = k => () => { S.uncolor('p0', 'p1', 'p2', 'p3', 'p4'); S.color('now', `p${k}`); S.sit(`p${k}`, S.place(this.t, at[k])); S.now.up[`p${k}`] = above[k]; };
      S.step(); S.beat(1, 'Look-up table', `${c('index_of')} knows where each value stands in inorder. So we never have to search.`, () => S.color('now', 'i0', 'i1', 'i2', 'i3', 'i4')); S.beat(2, 'The roots', `Preorder names the roots, ${b('one after the other')}. We just take the next one.`, () => { S.uncolor(); S.color('now', 'p0'); });
      const build = (k, part, first, lines) => {
        const mid = IN.indexOf(V[k]), L = part.filter(i => i < mid), R = part.filter(i => i > mid), leaf = part.length === 1; S.step(); S.beat(first[0], first[1], first[2], () => { S.hide(); S.uncolor('p0', 'p1', 'p2', 'p3', 'p4'); see(part)(); }, .7);
        S.beat(6, 'Next root', `The next one in preorder is the ${b(V[k])}. ${k ? `It goes below the ${V[+above[k][1]]}.` : 'It’s the root of the whole tree.'}`, root(k)); S.beat(7, 'Find it', leaf ? `In inorder, it’s the only one in its part.` : `In inorder, the ${b(V[k])} splits its part: ${name(L)} on the left (blue), and ${name(R)} on the right (pink).`, () => { S.pin({ mid: `i${mid}` }); see(part, { now: [mid], a: L, b: R })(); });
        if (leaf) S.beat(lines, 'A leaf', `Nothing is left for its two sides. So it’s a ${b('leaf')}.`, null, .5);
      };
      build(0, all, [[11, 3, 4], 'Whole part', `The first part is the ${b('whole')} inorder list.`]); build(1, [0], [[8, 4], 'Left part', `First, build the left side of the 3. Its part is only the ${b(9)}.`], [8, 9, 10, 5]); build(2, [2, 3, 4], [[9, 4], 'Right part', `Then the right side of the 3. Its part is ${b('15, 20 and 7')}.`]); build(3, [2], [[8, 4], 'Left part', `The left side of the 20. Its part is only the ${b(15)}.`], [8, 9, 10, 5]); build(4, [4], [[9, 4], 'Right part', `The right side of the 20. Its part is only the ${b(7)}.`], [8, 9, 10, 5]);
      S.step(); S.beat([10, 11], 'Return', `All the parts are used up. The tree is ${b('complete')}. 🎉`, () => { S.hide(); S.uncolor(); S.color('done', 'p0', 'p1', 'p2', 'p3', 'p4'); });
    } },

  // ---------- Binary Tree Maximum Path Sum ----------
  'lc-124': { cam: [-3.65, 3.65], high: 2.7, tilt: .05, slim: 1, pad: 54, head: 14, room: 260, pins: { node: up('mid') },
    set(S) {
      const T = this.T = grow(S, { x: 0, s: 1.9, a: [1.3, .95] }, [-10, 9, 20, null, null, 15, 7]), A = this.A = answers(S, T); for (const i of [0, ...T.all.flatMap(T.kids)]) if (S.now.block[A.r(i)]) S.color('a', A.r(i));
      // On the bench, the numbers of one path come together. The best one so far has its own shelf.
      S.shelf('bench', -3.65, -1.08); S.shelf('best', 2, 3.65, 1.95); S.row(['q0', 'q1', 'q2'], 0, 0, { link: 0, o: 0, w: .44, h: .5 }); S.row(['top'], 3.24, 1.95, { link: 0, w: .44, h: .5, c: 'dummy', labels: ['−∞'] }); signs(S, ['s0', 's1', 'vs'], [-2.78, -1.86, 2.86], 0); S.now.block.vs.s = 1.95; for (const q of ['q0', 'q1', 'q2', 'top']) S.now.block[q].d = .28; S.mark('best', 'best', 2.85, 1.95); S.mark('bench', 'one path', -2.38);
    },
    run(S) {
      const { T, A } = this, worth = {}, done = [], X = [-3.3, -2.38, -1.46], Q = ['q0', 'q1', 'q2'], small = { w: .44, h: .5 }; let best = -Infinity, line = [];
      // Green is only the best path so far. Yellow is the node we’re at, and the other finished ones are beige.
      const look = now => { const g = [...line], d = done.filter(i => !g.includes(i)); return () => T.paint({ dim: d, done: g, ...(now === undefined ? {} : { now }) }); }, plus = (...ids) => ids.forEach(id => { S.label(id, '+'); S.show(id); });
      const melt = (id, others, v) => () => { for (const k of others) { S.move(k, S.now.block[id].x, 0, 0); S.show(k, 0); } S.show('s0', 0); S.show('s1', 0); S.label(id, m(v)); };
      S.step(); S.beat([1, 2, 10], 'Start', `Every node tells its parent only one number: how much its ${b('better arm')} is worth. The best path so far stands on its own shelf.`);
      for (const { i, way } of order(T)) {
        const K = T.kids(i), [l, r] = K.map(k => worth[k] || 0), v = T.n(i), sum = v + l + r, out = worth[i] = v + Math.max(l, r), more = sum > best, was = best, leaf = T.leaf(i), here = look(i); S.step();
        if (leaf) S.beat([6, 7, 4, 5], 'Arms', `${!done.length ? `First the left side: we go down to the ${b(T.v(i))}. ` : way.length > 1 ? `Then the right side: we go down to the ${b(T.v(i))}. ` : `Next comes the ${b(T.v(i))}. `}Nothing is below it, so both arms are worth ${b(0)}.`, [...walk(S, T, 'node', way), () => { here(); A.empty(i)(); }]);
        else S.beat([6, 7], 'Arms', `The ${b(T.v(i))} knows both arms: ${b(l)} on the left, and ${b(r)} on the right. An arm below 0 would count as 0.`, () => { S.pin({ node: T.id(i) }); here(); });
        S.beat(8, 'Join', `Left arm, node and right arm make one path: ${l} + ${v < 0 ? `(${m(v)})` : v} + ${r} = ${b(sum)}.`, [() => { S.copy('q0', A.r(K[0]), X[0], 0, { c: 'a', ...small }); S.copy('q1', T.id(i), X[1], 0, { c: 'now', ...small }); S.copy('q2', A.r(K[1]), X[2], 0, { c: 'a', ...small }); }, () => plus('s0', 's1'), melt('q1', ['q0', 'q2'], sum)]);
        if (more) { best = sum; line = leaf ? [i] : [i, ...K]; } const after = look(more ? undefined : i);
        S.beat(8, 'Better?', more ? `${was < 0 ? `It’s the first path, so it’s the ${b('best')} one` : `${sum} > ${was}, so it’s the ${b('new best')} one`}. This path turns green.` : `No, ${sum} < ${was}. So the ${b(was)} stays the best one.`, [() => { S.move('q1', 2.38, 1.95, 0); }, () => { S.label('vs', more ? '>' : '<'); S.show('vs'); }, () => S.color('bad', more ? 'top' : 'q1'), () => { S.show('vs', 0); S.show('q1', 0); if (more) { S.copy('top', 'q1', 3.24, 1.95, { c: 'done', ...small }); after(); } else S.color('done', 'top'); }], .9);
        const spot = [S.now.block[A.r(i)].x, S.now.block[A.r(i)].s], give = from => () => { S.hide(); S.copy(A.r(i), from, ...spot, { c: 'a', w: .42, h: .36, label: m(out) }); S.now.block[A.r(i)].air = 1; for (const k of K) S.show(A.r(k), 0); for (const q of Q) S.show(q, 0); }, end = () => { done.push(i); look()(); done.pop(); };
        if (leaf) S.beat(9, 'Return', `A parent can use only ${b('one')} arm. Here, both are 0, so the ${T.v(i)} just returns ${b(out)}.`, [give(T.id(i)), end]);
        else {
          const w = l > r ? 0 : 2, o = 2 - w; S.beat(9, 'One arm', `A path can’t split. So the parent can use only ${b('one')} arm, the better one: ${b(Math.max(l, r))}.`, [() => { S.copy('q0', A.r(K[0]), X[0], 0, { c: 'a', ...small }); S.copy('q2', A.r(K[1]), X[1], 0, { c: 'a', ...small }); }, () => { S.label('s0', l > r ? '>' : '<'); S.show('s0'); }, () => S.color('bad', Q[o]), () => { S.show(Q[o], 0); S.show('s0', 0); }]);
          S.beat(9, 'Return', `So the ${T.v(i)} returns ${T.v(i)} + ${Math.max(l, r)} = ${b(m(out))}.`, [() => { S.move(Q[w], X[0], 0, 0); S.copy('q1', T.id(i), X[1], 0, { c: 'now', ...small }); plus('s0'); }, melt('q1', [Q[w]], out), give('q1'), end]);
        }
        done.push(i);
      }
      S.step(); S.beat(11, 'The best path', `It’s 15 → 20 → 7, with ${b(42)}. The −10 stays out. 🎉`, () => { S.show('r0', 0); look()(); });
    } },

  // ---------- Serialize and Deserialize Binary Tree ----------
  'lc-297': { cam: [-.55, 7.35], high: 3.85, tilt: .04, slim: 1, pad: 40, room: 290, pins: {}, ran: { 0: '1,3|' },
    set(S) {
      const T = this.T = grow(S, { x: 3.1, s: 3.3, a: [1.6, .9], v: .93 }, [1, 2, 3, null, null, 4, 5]); this.src = [0, 1, 3, 4, 2, 5, 11, 12, 6, 13, 14]; this.word = [1, 2, '#', '#', 3, 4, '#', '#', 5, '#', '#']; this.X = k => k * .66;
      this.from = k => { const i = this.src[k]; if (T.has(i)) return T.at(i); const [x, s] = T.at(T.above(i)); return [x + (i % 2 ? -.34 : .34), s - .48]; }; S.shelf('text', -.45, 7.05);
      this.word.forEach((w, k) => { for (const p of 'te') if (p === 't' || w === '#') { S.row([p + k], 0, 0, { o: 0, w: .5, h: p === 'e' ? .36 : .5, c: w === '#' ? 'dim' : '', labels: [w] }); delete S.now.to[p + k]; if (p === 't') S.sit(p + k, this.from(k)); else S.sit(p + k, [this.X(k), 0]); } }); S.mark('text', 'the text', 3.3);
    },
    run(S) {
      const { T, src, word } = this, done = [], write = k => [() => { S.show(`t${k}`); }, () => { S.move(`t${k}`, this.X(k), 0, 0); }], value = (k, lines, title, text) => { const i = src[k], d = [...done]; done.push(i); const [show, go] = write(k); S.beat(lines, title, text, [() => { T.paint({ done: d, now: i }); show(); }, go]); }, empty = (k, text, lines = [1, 2]) => S.beat(lines, 'Empty: #', text, [...write(k), ...write(k + 1)], .8);
      S.step(); value(0, [1, 3], 'Write 1', `First, write down the root itself, the ${b(1)}. Then comes its left side, and then its right side.`);
      S.step(); value(1, 3, 'Write 2', `The left side of the 1 begins with the ${b(2)}.`); empty(2, `Below the 2, two places are empty. Each one gets a ${b('#')}, so nobody can mix them up later.`, [1, 2, 3, 4]);
      S.step(); value(4, [4, 1, 3], 'Write 3', `The left side of the 1 is finished. Its right side begins with the ${b(3)}.`); S.step(); value(5, 3, 'Write 4', `The left side of the 3 is the ${b(4)}.`); empty(6, `Both places below it are ${b('empty')}.`, [1, 2, 3, 4]); S.step(); value(8, 4, 'Write 5', `The right side of the 3 is the ${b(5)}.`); empty(9, `Both places below it are empty, too. Now the whole tree is ${b('one text')}.`, [1, 2, 3, 4]);
      const places = T.all; S.step(); S.beat(7, 'Only the text', `Now the way back. We forget the tree, and have ${b('only the text')}.`, [() => { for (const i of places) S.show(T.id(i), 0); }, () => { places.forEach(i => { const k = src.indexOf(i); S.sit(T.id(i), [this.X(k), 0]); }); T.paint({}); }]);
      const at = k => { for (let j = 0; j < 11; j++) S.color(j < k ? 'dim' : j === k ? 'now' : '', `t${j}`); };
      const read = (k, lines, text, after) => { const i = src[k]; S.step(); S.beat(lines, 'Next word', `The next word is the ${b(word[k])}. It’s not a #.`, () => { T.paint({}); at(k); }); S.beat(12, 'A new node', text, [() => S.show(T.id(i)), () => { S.sit(T.id(i), T.at(i)); S.color('now', T.id(i)); }]); S.beat(13, 'Go left', after, null, .5); };
      const hash = k => { const i = src[k - 1]; S.step(); [0, 1].forEach(d => S.beat([9, 10, 11], d ? 'Right: #' : 'Left: #', d ? `And another ${b('#')}: the right side is empty, too.` : `The next word is a ${b('#')}. So the left side of the ${word[k - 1]} is empty.`, [() => { if (!d) T.paint({ now: i }); at(k + d); S.show(`e${k + d}`); }, () => S.sit(`e${k + d}`, this.from(k + d))])); S.beat(14, 'Finished', `The ${b(word[k - 1])} has both sides now. We go back up.`, () => T.paint({ done: i }), .5); };
      read(0, [15, 8, 9, 10], `The first one is the ${b('root')}.`, `Its left side comes next in the text.`); read(1, [9, 10], `It’s the ${b('left')} side of the 1.`, `Again, its left side comes next.`); hash(2); read(4, [9, 10], `The left side of the 1 is finished, so it’s the ${b('right')} side.`, `Its left side comes next.`); read(5, [9, 10], `It’s the ${b('left')} side of the 3.`, `Its left side comes next.`); hash(6); read(8, [9, 10], `It’s the ${b('right')} side of the 3.`, `Its left side comes next.`); hash(9);
      S.step(); S.beat([14, 15], 'Return', `The text is used up. It’s the ${b('same tree')} as before. 🎉`, () => { word.forEach((w, k) => { S.color('dim', `t${k}`); if (w === '#') S.show(`e${k}`, 0); }); T.paint({ done: T.all }); });
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
