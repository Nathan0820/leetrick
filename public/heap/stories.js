// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
// S.heap(name, key) is a real heap: push and pop make the same swaps as heapq in Python.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], list = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : `${l[0]}`;
  // The pointer of a new block. Inside the tree, it would cover the block above. So it only stays if the block is on top.
  const pinned = (S, name, id, H, moves) => { const end = H.all[0] === id, go = [() => { S.hide(name); moves[0](); }, ...moves.slice(1)], last = go.pop(); return [...go, () => { last(); if (end) S.pin({ [name]: id }); }]; };
  return {
  // ---------- The basics ----------
  'basics': { cam: [-2.4, 4.6], high: 2.95, tilt: .04, slim: 1, pad: 34, head: 8, room: 285, pins: {}, trees: { heap: { x: -.4, s: 0, n: 5, a: 1.05, b: .52, v: .98, w: .72, h: .6 } },
    set(S) { this.V = [7, 3, 9, 1, 5]; const t = [[-.4, 1.96], [-1.45, .98], [.65, .98], [-1.97, 0], [-.93, 0]]; this.V.forEach((v, i) => { S.row([`n${v}`], 0, 0, { link: 0, w: .72, h: .6, labels: [v] }); S.sit(`n${v}`, t[i]); }); S.shelf('out', 1.9, 4.6); S.mark('out', 'out', 3.25); S.mark('heap', 'heap', -1.45); },
    run(S) {
      const { V } = this, ids = V.map(v => `n${v}`), H = S.heap('heap', id => +id.slice(1), id => +id.slice(1)), out = []; const put = H.put(ids), calm = () => S.color('', ...H.all);
      const one = H.sink(1), two = H.sink(0);
      S.step(); S.beat(0, 'A mess', `Five numbers in a tree. The rule of a heap: nobody may stand above a ${b('smaller')} one. The 7 and the 3 break it.`, [put, () => S.color('bad', 'n7', 'n3')]);
      S.beat(1, '3 sinks', `Begin below. The 3 stands above the 1, so they ${b('change places')}.`, [() => { calm(); S.color('now', 'n3'); }, ...one.moves]); S.beat(1, '7 sinks', `The 7 always changes places with its ${b('smaller child')}, until the rule holds.`, [() => { calm(); S.color('now', 'n7'); }, ...two.moves]); S.beat(1, 'A heap', `Now the ${b(1)} is on top. The rest isn’t sorted, and that’s fine.`, () => { calm(); S.color('a', 'n1'); });
      for (let i = 0; i < 3; i++) {
        const o = H.pop(), v = o.top.slice(1), last = o.last.slice(1), [first, ...rest] = o.moves, now = H.all[0].slice(1); S.step();
        S.beat([3, 4], `Take the ${v}`, `The smallest one is always ${b('on top')}. So take the ${b(v)} out.`, [() => { calm(); S.color('now', o.top); }, () => S.move(o.top, 2.35 + i * .9, 0, 0), () => S.color('done', o.top)]);
        S.beat(4, 'Fill the hole', `The ${b('last')} number, the ${b(last)}, moves to the top.`, [() => S.color('now', o.last), first]);
        S.beat(4, rest.length && now !== last ? 'It sinks' : 'It stays', now !== last ? `It sinks down until the rule holds again. Now the ${b(now)} is on top.` : `Its child is larger, so it may stay. Now the ${b(now)} is on top.`, [...rest, () => { calm(); S.color('a', H.all[0]); }]); out.push(v);
      }
      S.step(); S.beat(5, 'Return', `We got ${b('1, 3 and 5')}, in order. The 7 and the 9 never had to be sorted. 🎉`, () => S.color('', 'n7', 'n9'));
    } },

  // ---------- Ignore the ghosts ----------
  'ignore-the-ghosts': { cam: [-.72, 7.15], high: 3.35, tilt: .05, slim: 1, subs: 1, pad: 40, head: 8, room: 290, pins: {}, trees: { heap: { x: 5.6, s: 0, n: 4, a: .78, b: .46, v: 1.12, w: 1.2, h: .8 } },
    // On the left, the true ratings. On the right, the heap with all entries. A ghost is an old entry, and it's made of glass.
    set(S) {
      this.E = [['ramen', 8], ['sushi', 9], ['udon', 5], ['sushi', 4], ['ramen', 3], ['sushi', 7]]; this.X = { ramen: 0, sushi: 1.26, udon: 2.52 }; S.shelf('rating', -.67, 3.19, 1.12); S.mark('rating', 'rating (the truth)', 1.26, 1.12); S.mark('heap', 'heap', 5.6); S.tray(`answers: ${b('none yet')}`);
      S.row(['ramen', 'sushi', 'udon'], 0, 1.12, { link: 0, gap: 1.26, w: 1.2, h: .8, o: 0 }); this.E.forEach(([f, r], i) => { S.put(`e${i}`, 0, 0, { label: f, o: 0, w: 1.2, h: .8 }); S.label(`e${i}`, f, r); S.move(`e${i}`, this.X[f], 2.05); });
    },
    run(S) {
      const { E, X } = this, truth = {}, ghosts = [], food = id => E[id.slice(1)][0], rate = id => E[id.slice(1)][1], H = S.heap('heap', id => -rate(id) * 10 + 'rsu'.indexOf(food(id)[0]) / 10), said = [];
      const look = (o = {}) => { const g = [...ghosts], l = [...H.all]; return () => { S.color('', 'ramen', 'sushi', 'udon', ...l); S.color('glass', ...g); for (const k in o) S.color(k, ...o[k]); }; };
      const push = id => { const r = H.push(id); return [() => { S.show(id); S.color('now', id); }, ...r.moves]; };
      const change = (i, was) => { const id = `e${i}`, [f, r] = E[i]; truth[f] = r; S.step(); S.beat(10, 'Note the truth', `The ${b(f)} is now rated ${b(r)}, not ${was[1]} anymore.`, () => { look()(); S.label(f, f, r); S.color('now', f); }); ghosts.push(was[0]); S.beat([10, 11], 'A ghost', `Somewhere in the heap is the old entry with ${was[1]}. We ${b('don’t search')} for it. It just stays there as a ${b('ghost')}.`, look({ now: [f] })); S.beat(12, 'Push it again', `Push a new entry: ${f} with ${b(r)}.`, push(id)); };
      const top = () => H.all[0], check = ok => S.sum([[top(), 'now', rate(top())], ok ? '==' : '≠', [food(top()), 'a', truth[food(top())]]], { bad: ok ? [] : 0, first: look({ now: [top()], a: [food(top())] }) });
      const ghost = () => { S.step(); S.beat([15, 16], 'Is it true?', `The top says: ${b(food(top()))}, ${rate(top())}. But the truth is ${b(truth[food(top())])}. It’s a ghost!`, check(0)); const o = H.pop(); ghosts.splice(ghosts.indexOf(o.top), 1); S.beat(17, 'Pop the ghost', `Throw it away. ${b('Only now')} did we have to care about it.`, [() => { S.move(o.top, 5.6, 2.3, 0); S.show(o.top, 0); }, ...o.moves]); };
      const best = (extra = '') => { S.step(); S.beat([15, 16], 'Is it true?', `The top says: ${b(food(top()))}, ${rate(top())}. That’s ${b('true')}.${extra}`, check(1)); said.push(food(top())); const n = said.length, all = said.join(', '); S.beat(18, 'The best one', `So the best food is ${b(food(top()))}.`, () => { look({ done: [top()] })(); S.tray(`answers: ${b(all)}`); }); };
      S.step(); [0, 1, 2].forEach(i => { const [f, r] = E[i]; truth[f] = r; S.beat([[2, 3, 4, 5, 6, 7], [5, 6, 7], [5, 6, 7]][i], `Add ${f}`, [`Every food gets a true rating, and an entry in the heap. The ${b('best')} one has to be on top. Here’s ${f}, with ${r}.`, `${b('sushi')}, with 9. That’s better than ramen, so it climbs up.`, `And ${b('udon')}, with 5. The code writes the ratings with a minus, because Python’s heap has the smallest on top.`][i], [() => { look()(); S.label(f, f, r); S.show(f); S.color('now', f); }, ...push(`e${i}`)]); });
      change(3, ['e1', 9]); ghost(); best(); change(4, ['e0', 8]); ghost(); best(); change(5, ['e3', 4]); best(` The ghost with 4 is further down, so it doesn’t bother us.`);
      S.step(); S.beat([14, 18], 'Done', `The answers were ${b('ramen, udon, sushi')}. A ghost is still in the heap, and nobody cares. 🎉`, look({ done: [top()] }));
    } },

  // ---------- Invite the neighbors ----------
  'invite-the-neighbors': { cam: [-.55, 6.75], high: 2.95, tilt: .05, slim: 1, subs: 1, pad: 36, head: 8, room: 285, pins: {}, trees: { heap: { x: 5.25, s: 0, n: 3, a: .77, b: 0, v: 1.2, w: 1.22, h: .8 } },
    // On the left, all sums. A ? is a sum that we haven't looked at. On the right, the heap.
    set(S) {
      const A = this.A = [1, 4, 6], B = this.B = [2, 3, 8], at = (i, j) => [.95 + j * .84, 1.42 - i * .66]; const cell = (id, x, s, o) => { S.row([id], 0, 0, { link: 0, w: .76, h: .56, ...o }); S.sit(id, [x, s]); };
      B.forEach((v, j) => cell(`b${j}`, at(0, j)[0], 2.2, { labels: [v], c: 'b' })); A.forEach((v, i) => { cell(`a${i}`, 0, at(i, 0)[1], { labels: [v], c: 'a' }); B.forEach((_, j) => { cell(`g${i}${j}`, ...at(i, j), { labels: ['?'], c: 'dim' }); }); });
      A.forEach((v, i) => B.forEach((w, j) => { S.put(`e${i}${j}`, 0, 0, { label: v + w, o: 0, w: 1.22, h: .8 }); S.label(`e${i}${j}`, v + w, `${v} + ${w}`.replace(/ /g, '\u00a0')); S.sit(`e${i}${j}`, at(i, j)); })); S.mark('heap', 'heap', 5.25); S.tray(`sums: ${b('none yet')}`);
    },
    run(S) {
      const { A, B } = this, sum = id => A[id[1]] + B[id[2]], H = S.heap('heap', id => sum(id) * 10 + +id[1]), taken = [], look = (now, o = {}) => { const t = [...taken], h = [...H.all]; return () => { A.forEach((_, i) => { S.color('a', `a${i}`); S.color('b', `b${i}`); B.forEach((_, j) => S.color(t.includes(`e${i}${j}`) ? 'done' : S.now.block[`g${i}${j}`].label === '?' ? 'dim' : '', `g${i}${j}`)); }); S.color('', ...h); if (now) S.color('now', now); for (const k in o) S.color(k, ...o[k]); }; };
      const enter = (id, x = {}) => { const [, i, j] = id, g = `g${i}${j}`, r = H.push(id), l = look(); return S.sum([[`a${i}`, 'a'], '+', [`b${j}`, 'b'], '=', sum(id)], { to: g, ...x, then: () => { S.label(g, sum(id)); S.color('now', g); } }).concat([() => { S.show(id); S.color('now', id); r.moves[0](); }, ...r.moves.slice(1)]); };
      const take = extra => { const o = H.pop(), id = o.top; taken.push(id); const n = taken.length, t = taken.map(sum).join(', '); S.step(); S.beat([5, 6], 'Pop the top', `The smallest one in the heap is ${b(sum(id))}. So pair number ${n} is ${b(`${A[id[1]]} and ${B[id[2]]}`)}.${extra || ''}`, [() => { S.uncolor(); look()(); S.color('done', id); }, () => { S.sit(id, [.95 + id[2] * .84, 1.42 - id[1] * .66]); S.show(id, 0); S.color('done', `g${id.slice(1)}`); S.tray(`sums: ${b(t)}`); }, ...o.moves]); return id; };
      const next = (id, text) => { const k = `e${id[1]}${+id[2] + 1}`; S.step(); S.beat([7, 8, 9], 'Invite the neighbor', text || `Now its ${b('right neighbor')} may join. In this row, it’s the smallest one that’s left.`, [look(), ...enter(k)]); };
      S.step(); S.beat([0, 1, 2], 'First column', `Both lists are sorted, so every row grows to the ${b('right')}. Its smallest sum is the first one.`, look()); [0, 1, 2].forEach(i => S.beat([1, 2], `Row ${i}`, [`So only the first of each row goes in: ${b(3)}.`, `The next row begins with ${b(6)}.`, `And the last one with ${b(8)}. All the others have to ${b('wait')}.`][i], [look(), ...enter(`e${i}0`)]));
      let id = take(); next(id); id = take(); next(id, `The row of the 1 has one more: the ${b(9)}.`); id = take(` The 9 has to wait.`); next(id); id = take(); next(id); take();
      S.step(); S.beat(10, 'Return', `That’s ${b('5 pairs')}, with the sums 3, 4, 6, 7 and 8. We never even looked at the last two sums. 🎉`, look());
    } },

  // ---------- Free and busy ----------
  'free-and-busy': { cam: [-.6, 6.05], high: 3.75, tilt: .05, slim: 1, subs: 1, pad: 40, head: 10, room: 300, pins: {}, trees: { free: { x: .95, s: 0, n: 2, a: .72, b: 0, v: 1.02, w: 1.3, h: .8 }, busy: { x: 3.55, s: 0, n: 2, a: .72, b: 0, v: 1.02, w: 1.3, h: .8 } },
    set(S) { this.M = [[0, 3], [1, 8], [4, 6], [5, 7], [6, 9]]; S.shelf('meetings', -.55, 6, 2.75); this.M.forEach(([a, z], i) => { S.put(`m${i}`, i * 1.13 + .45, 0, { s: 2.75, label: `${a}–${z}`, w: .98, h: .56 }); }); S.row(['r0', 'r1'], 0, 0, { link: 0, w: 1.3, h: .8, labels: ['room 0', 'room 1'] }); S.mark('free', 'free', .95); S.mark('busy', 'busy', 3.55); S.tray(`<span>room 0: ${b('0 ×')}</span> <span>room 1: ${b('0 ×')}</span>`); },
    run(S) {
      const { M } = this, end = [0, 0], used = [0, 0], F = S.heap('free', id => +id[1]), Q = S.heap('busy', id => end[id[1]] * 10 + +id[1]), tray = () => { const [x, y] = used; return () => S.tray(`<span>room 0: ${b(`${x} ×`)}</span> <span>room 1: ${b(`${y} ×`)}</span>`); };
      const look = i => () => { S.color('', 'r0', 'r1'); M.forEach((_, k) => S.color(k < i ? 'dim' : k === i ? 'now' : '', `m${k}`)); };
      const book = (id, z) => { end[id[1]] = z; used[id[1]]++; const r = Q.push(id), t = tray(); return [() => { S.label(id, `room ${id[1]}`, `to ${z}`); S.color('now', id); r.moves[0](); t(); }, ...r.moves.slice(1)]; };
      const soon = (i, title = 'Anyone done?') => { const [a] = M[i], id = Q.all[0], e = end[id[1]]; S.beat([3, 4], title, `Meeting ${i + 1} begins at ${b(a)}. The first busy room is done at ${b(e)}. ${e <= a ? `So it’s ${b('free again')}.` : 'That’s later, so nobody comes back.'}`, S.sum([[id, 'a', e], e < a ? '<' : e === a ? '==' : '>', [`m${i}`, 'now', a]], { first: look(i) }), .8); };
      const take = (i, text) => { const [, z] = M[i], o = F.pop(), id = o.top; S.beat([6, 7], 'Take a room', text, [() => { look(i)(); S.color('now', id); }]); S.beat([11, 12], 'Now it’s busy', `Room ${id[1]} is busy until ${b(z)}. In this heap, the room that’s done ${b('first')} is on top.`, [() => { o.moves[0](); }, ...book(id, z)]); };
      const wait = (i, text) => { const [a, z] = M[i], o = Q.pop(), id = o.top, e = end[id[1]], to = z + e - a; S.beat([8, 9], 'No room', text, [() => { S.sit(id, [5.3, .5]); S.color('now', id); }, ...o.moves]); return () => { S.beat(10, 'Later, but as long', `The meeting begins at ${e} instead of ${a}. It still takes ${z - a} hours, so it ends at ${b(to)}.`, S.sum([[`m${i}`, 'now', z], '+', [id, 'a', e], '−', [`m${i}`, 'now', a], '=', to], { to: id, then: () => S.label(id, `room ${id[1]}`, `to ${to}`) })); S.beat([11, 12], 'Back in', `Room ${id[1]} goes back into the busy ones, until ${b(to)}.`, book(id, to)); }; };
      S.step(); S.beat([1, 2], 'Two heaps', `Both rooms are free. Among the free ones, the ${b('lowest number')} is on top. The other heap, for the busy ones, is empty.`, (() => { const put = F.put(['r0', 'r1']), t = tray(); return () => { put(); t(); }; })());
      S.step(); take(0, `Meeting 1 goes from 0 to 3. The free room with the lowest number is ${b('room 0')}.`);
      S.step(); soon(1); take(1, `But ${b('room 1')} is still free. It takes meeting 2.`);
      S.step(); soon(2); { const o = Q.pop(), r = F.push(o.top); S.beat(5, 'It moves back', `Room ${b(0)} moves back to the free ones.`, [() => { o.moves[0](); S.label(o.top, 'room 0'); S.color('done', o.top); r.moves[0](); }, ...o.moves.slice(1)]); }
      S.step(); take(2, `So meeting 3 gets ${b('room 0')} again.`);
      S.step(); soon(3); let go = wait(3, `No room is free. So meeting 4 has to wait for the one that’s done first: ${b('room 0')}.`); S.step(); go();
      S.step(); soon(4); go = wait(4, `Again, no room is free. Both are done at 8, so the ${b('lower number')} wins: room 0.`); S.step(); go();
      S.step(); S.beat(13, 'Return', `Room 0 had 4 meetings, and room 1 had only one. So the answer is ${b(0)}. 🎉`, () => { look(9)(); S.color('done', 'r0'); });
    } },

  // ---------- Bench the last one ----------
  'bench-the-last-one': { cam: [-.45, 5.45], high: 3.05, tilt: .06, slim: 1, pad: 50, head: 12, room: 270, pins: {}, trees: { heap: { x: 1.1, s: 0, n: 3, a: .62, b: 0, v: 1, w: .84 } },
    set(S) { S.shelf('result', -.45, 5.45, 2.4); S.shelf('bench', 3.35, 4.65); S.row(['t0', 't1', 't2', 't3', 't4', 't5'], 0, 2.4, { link: 0, o: 0, labels: [...'ababac'] }); S.row(['a', 'b', 'c'], .2, 0, { link: 0, gap: .9, w: .84, o: 0, labels: ['a×3', 'b×2', 'c×1'] }); S.mark('result', 'result', 2.5, 2.4); S.mark('heap', 'heap', 1.1); S.mark('bench', 'bench', 4); },
    run(S) {
      const left = { a: 3, b: 2, c: 1 }, H = S.heap('heap', id => -left[id] * 10 + id.charCodeAt() / 1000); let bench = null, t = 0;
      const clean = () => { const n = t; return () => { S.uncolor('a', 'b', 'c'); for (let i = 0; i < n; i++) S.color('', `t${i}`); }; };
      const take = extra => { S.step(); const r = H.pop(), id = r.top, k = t, wipe = clean(), n = left[id]; S.beat([5, 6, 7], `Take the ${id}`, `The ${b(id)} is on top${H.all.length ? `, with ${n} left` : ''}. So it’s the next letter.${extra || ''}`, [() => { wipe(); S.move(id, k, 2.4, 0); S.color('now', id); }, ...(r.last ? r.moves : [r.moves[0]])]); t++; left[id]--; return id; };
      const swap = (id, text) => {
        const k = t - 1, show = () => { S.show(`t${k}`); S.color('done', `t${k}`); }; S.step();
        if (bench) { const x = bench, r = H.push(x); bench = null; S.beat([8, 9, 10], 'Back into the heap', `The ${b(x)} has rested for one letter. So it ${b('comes back')} from the bench.`, r.moves); }
        const n = left[id]; if (n) { bench = id; S.beat([11, 12], 'On the bench', text || `The ${b(id)} has ${b(n)} left. It must not come again right away, so it sits out one round.`, () => { show(); S.label(id, `${id}×${n}`); S.move(id, 4, 0, 0); S.color('a', id); }); }
        else S.beat(11, 'Used up', `That was the last ${b(id)}. So it doesn’t need the bench.`, () => { show(); S.show(id, 0); });
      };
      S.step(); S.beat([0, 1, 2, 3], 'Count', `Three times a, two times b, one c. The letter with the ${b('most left')} is on top. The code writes the counts with a minus, for Python’s heap.`, (() => { const put = H.put(['a', 'b', 'c']); return () => { put(); for (const x of ['a', 'b', 'c']) S.show(x); }; })()); S.beat(4, 'Empty bench', `The result is empty, and ${b('nobody')} is on the bench.`, () => S.color('now', 'a'), .6);
      let id = take(); swap(id, `The a has ${b(2)} left. But it must not come again right away. So it sits out ${b('one round')} on the bench.`); id = take(` The a would have as many, but it’s resting.`); swap(id); id = take(); swap(id); id = take(); swap(id); id = take(); swap(id); id = take(); swap(id);
      S.step(); S.beat(13, 'Return', `All 6 letters are used: ${b('ababac')}. No two neighbors are equal. 🎉`, () => { S.uncolor(); S.color('done', 't0', 't1', 't2', 't3', 't4', 't5'); });
    } },

  // ---------- Kth Largest Element in a Stream ----------
  'lc-703': { cam: [-.35, 7.95], high: 2.6, tilt: .07, slim: 1, pad: 56, head: 12, room: 255, pins: { val: up('mid') }, trees: { best: { x: 6.75, s: 0, n: 4, a: .75, b: .4, v: 1 } },
    set(S) {
      S.shelf('nums', -.45, 5.1, 1.55); S.shelf('answers', -.45, 2.35); S.row(['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'], 0, 1.55, { link: 0, gap: .78, labels: [4, 5, 8, 2, 3, 5, 10] }); S.row(['g0', 'g1', 'g2'], 6.75, 2, { link: 0, gap: 0, o: 0, c: 'done', labels: [4, 5, 5] });
      S.mark('nums', 'the numbers', 2.3, 1.55); S.mark('answers', 'answers', .95); S.mark('best', 'the best 3', 7.2);
    },
    run(S) {
      const V = [4, 5, 8, 2, 3, 5, 10], v = id => V[id[1]], H = S.heap('best', v, v), top = () => v(H.all[0]);
      const push = (i, lines) => { const id = `n${i}`, r = H.push(id), met = r.met.map(v); S.beat(lines, `Push ${V[i]}`, `The ${b(V[i])} goes in ${b('at the end')}. ${met.length ? `It’s smaller than ${list(met.map(x => `the ${x}`))} above it, so it climbs up.` : H.all.length > 1 ? 'The one above it isn’t larger, so it stays there.' : ''}`, [() => { S.uncolor(...V.map((_, j) => `n${j}`)); S.pin({ val: id }); S.color('now', id); }, ...pinned(S, 'val', id, H, r.moves)]); };
      const pop = () => { const n = H.all.length; S.beat(7, 'Too many?', `Yes, now there are ${b(n)}. Only the best 3 may stay.`, S.sum([[null, 'now', n], '>', 3], { then: () => S.color('bad', H.all[0]) }), .7); const out = v(H.all[0]), r = H.pop(); S.beat(8, 'Pop', `The top one is the smallest, the ${b(out)}. It goes. The last one, the ${v(r.last)}, fills the gap${r.met.length ? ', and sinks until it fits' : ''}.`, [() => { S.hide(); S.move(r.top, 6.75, 2, .7); S.show(r.top, 0); }, ...r.moves]); };
      S.step(); S.beat(2, 'Set up', `${c('best')} is an empty heap. In a heap, no block is smaller than the one ${b('above it')}.`); push(0, [3, 4, 6]); push(1, [3, 4, 6]); push(2, [3, 4, 6]);
      S.step(); push(3, [3, 4, 6]); pop();
      [4, 5, 6].forEach((i, k) => { S.step(); push(i, 6); pop(); S.beat(9, 'Answer', `The top one is the smallest of the best 3. So the 3rd largest is ${b(top())}.`, [() => { S.uncolor(...V.map((_, j) => `n${j}`)); S.show(`g${k}`); }, () => S.move(`g${k}`, k * .95, 0, 0)]); });
      S.step(); S.beat(9, 'The top knows', `Nobody has to sort anything. The top one ${b('always')} is the answer. 🎉`, () => S.color('done', H.all[0]));
    } },

  // ---------- Last Stone Weight ----------
  'lc-1046': { cam: [-1.4, 6.5], high: 2.6, tilt: .07, slim: 1, pad: 54, head: 12, room: 255, pins: { heavy: up('hi'), light: up('lo') }, trees: { heap: { x: 0, s: 0, n: 6, a: .8, b: .4, v: 1 } },
    set(S) { S.shelf('stones', 2.05, 6.6); S.row(['s0', 's1', 's2', 's3', 's4', 's5'], 2.45, 0, { link: 0, gap: .75, labels: [2, 7, 4, 1, 8, 1] }); S.mark('heap', 'heap', 0); S.mark('stones', 'stones', 4.3); S.mark('smash', 'smash', 4.3); S.now.mark.smash.o = 0; },
    run(S) {
      const W = { s0: 2, s1: 7, s2: 4, s3: 1, s4: 8, s5: 1 }, H = S.heap('heap', id => -W[id], id => W[id]), w = id => W[id], X = [3.6, 5];
      S.step(); S.beat(1, 'Line them up', `The stones fill the places from top to bottom. The code writes them with a ${b('minus')}, so the heaviest one counts as the smallest.`, H.put(Object.keys(W)));
      const moves = [2, 1, 0].flatMap(i => H.sink(i).moves); S.beat(2, 'Heapify', `From the bottom to the top, every stone sinks until ${b('no heavier one')} is below it. Now the heaviest is on top.`, moves);
      const go = () => {
        S.step(); S.beat(3, 'Two left?', `Yes, there are ${b(H.all.length)} stones.`, () => { S.uncolor(); S.now.mark.stones.o = 0; S.now.mark.smash.o = 1; }, .5);
        const take = (name, x) => { const r = H.pop(), more = r.last ? `The last one, the ${w(r.last)}, fills the gap${r.met.length ? ' and sinks' : ''}.` : 'The heap is empty now.'; S.beat(4, `Pop ${w(r.top)}`, `The ${name === 'heavy' ? '' : 'next '}heaviest one is the ${b(w(r.top))}. ${more}`, [() => { S.move(r.top, x, 0, 0); S.pin({ [name]: r.top }); S.color(name === 'heavy' ? 'b' : 'a', r.top); }, ...r.moves]); return r.top; };
        const x = take('heavy', X[0]), y = take('light', X[1]), rest = W[x] - W[y]; S.step();
        if (!rest) { S.beat(5, 'The same', `${W[x]} and ${W[y]} weigh the same. So ${b('both are gone')}.`, [...S.sum([[x, 'b'], '==', [y, 'a']]), () => S.move(y, X[0] + .64), () => { S.hide(); for (const s of [x, y]) { S.show(s, 0); S.lift(s, .6); } }]); return; }
        S.beat(5, 'Smash', `${W[x]} is heavier than ${W[y]}. The light one breaks, and ${W[x]} − ${W[y]} = ${b(rest)} is left over.`, [() => S.move(y, X[0] + .64), ...S.sum([[x, 'b'], '−', [y, 'a'], '=', rest], { to: x, then: () => { S.hide(); S.show(y, 0); S.label(x, rest); } })]);
        W[x] = rest; const r = H.push(x); S.beat(6, 'Push it back', `The ${b(rest)} goes in at the end${r.met.length ? `, and climbs over ${list(r.met.map(x => `the ${w(x)}`))}` : H.all.length > 1 ? '. No lighter one is above it, so it stays' : ''}.`, [() => { S.uncolor(); S.color('now', x); r.moves[0](); }, ...r.moves.slice(1)]);
      };
      go(); go(); go(); go();
      S.step(); S.beat(3, 'Two left?', `No, only ${b('one stone')} is left.`, null, .5); S.beat(7, 'Return', `The last stone weighs ${b(1)}. 🎉`, () => { S.color('done', H.all[0]); S.flag(H.all[0], 'the answer'); });
    } },

  // ---------- K Closest Points to Origin ----------
  'lc-973': { cam: [-.65, 7.85], high: 2.15, tilt: .07, slim: 1, pad: 58, head: 12, room: 235, subs: 1, pins: { 'x, y': up('mid') }, trees: { heap: { x: 6.55, s: 0, n: 3, a: .7, b: 0, v: 1.25, w: 1.16, h: .8 } },
    set(S) { S.shelf('points', -.75, 4.75); S.row(['p0', 'p1', 'p2', 'p3'], 0, 0, { link: 0, gap: 1.33, w: 1.16, h: .8, labels: ['3, 3', '5, −1', '−2, 4', '1, 1'] }); S.mark('points', 'points', 2); S.mark('heap', 'the best 2', 6.55); },
    run(S) {
      const P = [[3, 3], [5, -1], [-2, 4], [1, 1]], D = P.map(([x, y]) => x * x + y * y), m = v => `${v}`.replace('-', '−'), name = i => `(${P[i].map(m).join(', ')})`, d = id => D[id[1]], H = S.heap('heap', id => -d(id), d), sq = v => v < 0 ? `(${m(v)})²` : `${v}²`;
      S.step(); S.beat(1, 'Empty heap', `The heap keeps the best 2 points. The ${b('farthest')} one will be on top, because it’s the first one to go.`);
      P.forEach(([x, y], i) => {
        const id = `p${i}`, r = H.push(id); S.step(); S.beat(2, 'Next', `The next point is ${b(name(i))}.`, () => { S.uncolor(); S.pin({ 'x, y': id }); S.color('now', id); });
        S.beat(3, 'Distance', `${sq(x)} + ${sq(y)} = ${b(D[i])}.${i ? '' : ' The real distance would be the root of that, but we only compare, so we don’t need it.'}`, S.sum([[id, 'now', x * x], '+', [id, 'now', y * y], '=', D[i]], { to: id, then: () => S.label(id, `${m(x)}, ${m(y)}`, D[i]) }));
        S.beat(4, 'Push', `It goes in at the end. ${r.met.length ? `${D[i]} is farther than ${list(r.met.map(d))}, so it ${b('climbs up')}.` : H.all.length > 1 ? `The one above it is farther away, so it stays there.` : 'It’s the only one.'}`, pinned(S, 'x, y', id, H, r.moves));
        if (H.all.length < 3) { S.beat(5, 'Too many?', `No, ${H.all.length > 1 ? 'there are' : 'there’s'} only ${b(H.all.length)}.`, S.sum([[null, 'now', H.all.length], '≤', 2], { quick: 1 }), .6); return; }
        S.beat(5, 'Too many?', `Yes, now there are ${b(3)}. One has to go.`, S.sum([[null, 'now', 3], '>', 2], { then: () => S.color('bad', H.all[0]) }), .7);
        const o = H.pop(); S.beat(6, 'Pop', `The farthest one is on top: ${b(name(+o.top[1]))} with ${D[o.top[1]]}. It goes, and ${name(+o.last[1])} fills the gap${o.met.length ? ' and sinks' : ''}.`, [() => { S.hide(); S.move(o.top, 6.55, 1.25, .7); S.show(o.top, 0); }, ...o.moves]);
      });
      S.step(); S.beat(7, 'Return', `Whoever is left is one of the closest 2: ${b('(3, 3)')} and ${b('(1, 1)')}. 🎉`, () => { S.hide(); S.uncolor(); S.color('done', ...H.all); });
    } },

  // ---------- Kth Largest Element in an Array ----------
  'lc-215': { cam: [-.35, 6.05], high: 2.45, tilt: .09, slim: 1, pad: 54, head: 12, room: 235, pins: { pivot: up('mid') },
    set(S) { S.shelf('nums', -.5, 5.6, 1.7); S.shelf('larger', -.5, 4.6); S.shelf('equal', 5.15, 6.45); S.row(['n0', 'n1', 'n2', 'n3', 'n4', 'n5'], 0, 1.7, { link: 0, labels: [3, 2, 8, 5, 6, 4] }); S.mark('nums', 'nums', 2.5, 1.7); S.mark('larger', 'larger', 2); S.mark('equal', 'equal', 5.8); S.tray(`${c('k')} ${b(4)}`); },
    run(S) {
      const V = [3, 2, 8, 5, 6, 4], v = id => V[id[1]]; let nums = V.map((_, i) => `n${i}`), k = 4;
      const near = n => n === 1 ? 'the largest number' : `the ${n}th largest number`, tray = n => S.tray(`${c('k')} ${b(n)}`), gone = ids => () => { for (const id of ids) { S.show(id, 0); S.lift(id, .5); } }, back = ids => () => ids.forEach((id, i) => { S.move(id, i, 1.7, 0); S.color('', id); });
      const round = p => {
        const P = nums.find(id => v(id) === p), L = nums.filter(id => v(id) > p), R = nums.filter(id => v(id) < p), n = k;
        S.step(); if (nums.length === 6) S.beat(1, 'Start', `We want ${b(near(k))}. There’s no need to sort everything.`, null, .5); S.beat(2, 'Pick a pivot', `We want ${near(k)}. By chance, the pivot is the ${b(p)}.`, () => { S.pin({ pivot: P }); S.color('now', P); });
        S.step(); S.beat(3, 'Larger ones', L.length ? `${L.length === 1 ? 'One number is' : `${L.length} numbers are`} larger than ${p}. They go into ${c('larger')}.` : `Nobody is larger than ${p}. So ${c('larger')} stays empty.`, L.length ? [() => S.color('b', ...L), ...(L.length > 3 ? [() => L.forEach((id, i) => S.move(id, i, 0, 0))] : L.map((id, i) => () => S.move(id, i, 0, 0)))] : null);
        S.beat(4, 'Equal ones', `Only the ${b(p)} itself is equal. ${R.length ? `Whoever is still up there is ${b('smaller')}: ${list(R.map(v))}.` : 'Nobody is smaller.'}`, () => { S.move(P, 5.8, 0, 0); if (R.length) S.color('a', ...R); });
        S.step();
        if (k <= L.length) { S.beat(5, 'Larger?', `${c('larger')} has ${b(L.length)} numbers, and we want number ${k}. So the answer is ${b('one of them')}.`, S.sum([[null, 'now', k], '<', [null, 'b', L.length]], { then: () => S.color('now', ...L) })); S.beat(6, 'Keep these', `The larger ones are our new ${c('nums')}. The rest is gone, and ${c('k')} stays ${k}.`, [() => { S.hide(); gone([P, ...R])(); }, back(L)]); nums = L; }
        else if (k <= L.length + 1) { S.beat(5, 'Larger?', `${c('larger')} is empty, and we want number 1. So it isn’t there.`, null, .5); S.beat(7, 'Pivot?', `Nobody is larger than the ${p}, so the pivot itself is ${b('number 1')}.`, () => S.color('done', P)); S.beat(8, 'Return', `The answer is ${b(p)}. 🎉`, () => { S.hide(); S.flag(P, 'the answer'); }); }
        else { S.beat(5, 'Larger?', `${c('larger')} has only ${b(L.length)}, and we want number ${k}. So it isn’t there.`, S.sum([[null, 'now', k], '>', [null, 'b', L.length]], { then: () => S.color('bad', ...L) })); S.beat(7, 'Pivot?', `The pivot is number ${b(L.length + 1)}. That’s not enough, either.`, () => S.color('bad', P), .7); const nk = k - L.length - 1; S.beat(10, 'Count', `These ${L.length + 1} are all in front of our number. So ${k} − ${L.length + 1} = ${b(nk)}: now we want number ${nk}.`, S.sum([k, '−', L.length + 1, '=', nk], { then: () => { S.hide(); gone([...L, P])(); tray(nk); } })); S.beat(11, 'Keep these', `The smaller ones are our new ${c('nums')}.`, back(R)); nums = R; k = nk; }
      };
      round(2); round(5); round(4);
    } },

  // ---------- Task Scheduler ----------
  'lc-621': { cam: [-.3, 6.45], high: 3.1, tilt: .07, slim: 1, pad: 56, head: 12, room: 265, subs: 1, pins: { time: up('mid') }, trees: { ready: { x: 1, s: 0, n: 3, a: .62, b: 0, v: 1, w: .84 } },
    set(S) {
      S.shelf('plan', -.5, 6.6, 2.55); S.shelf('resting', 3.1, 6.1); S.row(['a', 'b', 'c'], .1, 0, { link: 0, gap: .9, w: .84, o: 0, labels: ['A×3', 'B×2', 'C×1'] });
      S.row(['t0', 't1', 't2', 't3', 't4', 't5', 't6'], 0, 2.55, { link: 0, o: 0, labels: [...'ABCAB–A'] }); S.row(['clock'], 0, 2, { o: 0 }); S.show('t5', 0); S.color('dim', 't5');
      for (let i = 0; i < 7; i++) S.mark(`m${i}`, `${i}`, i, 2.55); S.mark('ready', 'ready', 1); S.mark('resting', 'resting', 4.6);
    },
    run(S) {
      const left = { a: 3, b: 2, c: 1 }, H = S.heap('ready', id => -left[id] * 10 + id.charCodeAt() / 1000), rest = [], name = id => id.toUpperCase(), X = i => 3.75 + i * 1.3; let time = 0;
      const queue = () => rest.forEach(([, id], i) => S.move(id, X(i), 0, 0)), clean = () => { S.uncolor('a', 'b', 'c'); for (let i = 0; i < time; i++) if (i !== 5) S.color('', `t${i}`); }, clock = () => { const t = time; return () => { clean(); S.pin({ time: 'clock' }); S.move('clock', t, 1.99, 0); }; };
      S.step(); S.beat([1, 2], 'Count', `A has to be done 3 times, B twice, and C once. The code writes these counts with a ${b('minus')}.`, (() => { const put = H.put(['a', 'b', 'c']); return () => { put(); for (const id of ['a', 'b', 'c']) S.show(id); }; })()); S.beat(3, 'Heapify', `The task with the ${b('most left')} has to be on top, because it’s the most dangerous one. A is there already.`, () => S.color('now', 'a')); S.beat(4, 'Time 0', `Nobody is ${c('resting')} yet, and ${c('time')} is ${b(0)}.`, clock());
      const tick = lines => S.beat(lines, `Time ${time}`, rest.length && rest[0][0] <= time ? `The first one in the queue may come back at ${b(rest[0][0])}. That’s now!` : `The first one in the queue comes back at ${b(rest[0][0])}. That’s later.`, S.sum([[rest[0][1], 'a', rest[0][0]], rest[0][0] <= time ? '==' : '>', [null, 'now', time]], { first: clock() }), .8);
      const back = () => { S.step(); tick([5, 6]); const [, id] = rest.shift(), r = H.push(id); S.beat([7, 8], 'Back again', `So ${b(name(id))} leaves the queue and goes back into the heap.`, [() => { S.label(id, `${name(id)}×${left[id]}`); S.size(id, .84, .56); r.moves[0](); }, () => { queue(); }]); };
      const go = first => {
        S.step(); if (first) tick([5, 6, 13]); const t = time, r = H.pop(), id = r.top; S.beat([9, 10], `Do ${name(id)}`, `${b(name(id))} is on top, so it’s done ${b('now')}, at time ${t}.`, [() => { S.move(id, t, 2.55, 0); S.lift('clock', .56); S.color('now', id); }, ...(r.last ? r.moves : [r.moves[0]])]);
        left[id]--; const n = left[id];
        if (n) { const at = t + 3, i = rest.length; rest.push([at, id]); S.beat([11, 12], 'Let it rest', `It’s needed ${n === 1 ? 'once' : 'twice'} more. It rests for 2 places, so it may come back at ${`${t} + 2 + 1 = `.replace(/ /g, '\u00a0')}${b(at)}.`, S.sum([[null, 'now', t], '+', 2, '+', 1, '=', at], { to: id, then: () => { S.show(`t${t}`); S.color('done', `t${t}`); S.label(id, `${name(id)}×${n}`, `at ${at}`); S.size(id, 1, .8); S.move(id, X(i), 0, 0); S.color('a', id); } })); }
        else S.beat(11, 'Finished', `That was the last ${b(name(id))}. It never has to come back.`, () => { S.show(`t${t}`); S.color('done', `t${t}`); S.show(id, 0); }); time++;
      };
      go(); go(1); go(1); back(); go(); back(); go();
      S.step(); tick([5, 6, 13]); S.beat(9, 'Wait', `The heap is empty, so nobody is ready. This time goes by ${b('without any work')}.`, () => { S.show('t5'); S.lift('clock', .56); }); time++;
      back(); go(); S.step(); S.beat([5, 13], 'All done', `Nobody is ready, and nobody is resting.`, () => { S.hide(); clean(); }, .5); S.beat(14, 'Return', `The plan has ${b(7)} places, from 0 to 6. 🎉`, () => S.color('done', 't0', 't1', 't2', 't3', 't4', 't5', 't6'));
    } },

  // ---------- Design Twitter ----------
  'lc-355': { cam: [-.35, 6.9], high: 2.65, tilt: .07, slim: 1, pad: 44, room: 250, subs: 1, pins: {}, trees: { heap: { x: 2.8, s: .2, n: 2, a: .55, b: 0, v: 1.2, h: .8 } },
    set(S) {
      S.shelf('one', -.5, 1.4, 1.75); S.shelf('two', -.5, 1.4); S.shelf('feed', 3.75, 7.05); const T = { a: 1, b: 2, c: 3, d: 4 };
      S.row(['pa', 'pd'], 0, 1.75, { link: 0, o: 0, gap: .85, h: .8, labels: ['a', 'd'] }); S.row(['pb', 'pc'], 0, 0, { link: 0, o: 0, gap: .85, h: .8, labels: ['b', 'c'] }); for (const x of 'abcd') { S.label(`p${x}`, x, T[x]); S.row([`h${x}`], 0, 0, { o: 0, h: .8, c: 'a' }); S.label(`h${x}`, x, T[x]); }
      S.mark('one', 'person 1', .4, 1.75); S.mark('two', 'person 2', .4); S.mark('heap', 'heap', 2.45, .2); S.mark('feed', 'feed of person 1', 5.4); S.tray(`${c('time')} ${b(0)}`);
    },
    run(S) {
      const T = { a: 1, b: 2, c: 3, d: 4 }, H = S.heap('heap', id => -T[id[1]]), home = { a: [0, 1.75], d: [.85, 1.75], b: [0, 0], c: [.85, 0] }, before = { d: 'a', c: 'b' }, who = { a: 1, d: 1, b: 2, c: 2 }, out = x => () => { S.move(`h${x}`, ...home[x], 0); S.show(`h${x}`); }; let n = 0;
      const post = x => S.beat([6, 7], `Post ${x}`, `Person ${who[x]} posts ${b(x)}. The clock ticks, so it gets the time ${b(T[x])}.`, () => { S.uncolor('pa', 'pb', 'pc', 'pd'); S.show(`p${x}`); S.color('now', `p${x}`); S.tray(`${c('time')} ${b(T[x])}`); });
      const put = (lines, title, text, x) => { const r = H.push(`h${x}`); S.beat(lines, title, text, [out(x), ...r.moves]); };
      const take = () => { const r = H.pop(), x = r.top[1], at = n++; S.beat([16, 17, 18], `Take ${x}`, `The top one is the newest: ${b(x)}, from time ${T[x]}. It goes into the feed.`, [() => { S.move(r.top, 4.2 + at * .82, 0, 0); S.color('done', r.top); }, ...r.moves]); return x; };
      const next = x => { const y = before[x]; if (y) put([19, 20, 21, 22], 'Older', `Person ${who[x]} has an older one, the ${b(y)}. Now it may take the place of ${x} in the heap.`, y); else S.beat(19, 'Older', `The ${x} was the first one of person ${who[x]}. So ${b('nothing older')} comes after it.`, null, .5); };
      S.step(); S.beat([2, 3, 4], 'Set up', `Two people, and nobody has written anything yet. Every block will show a tweet, and its time below.`);
      S.step(); post('a'); post('b'); post('c'); S.step(); S.beat(25, 'Follow', `Person 1 follows person 2. So the feed of person 1 needs ${b('both shelves')}.`, () => S.uncolor('pa', 'pb', 'pc', 'pd')); S.step(); post('d');
      S.step(); S.beat(9, 'Feed', `Both shelves are sorted already: the newest tweet is always on the ${b('right')}.`, () => S.uncolor('pa', 'pb', 'pc', 'pd'), .5); const both = [10, 11, 12, 13, 14]; put(both, 'From 1', `The newest one of person 1 is ${b('d')}. A copy goes into the heap.`, 'd'); put(both, 'From 2', `The newest one of person 2 is ${b('c')}. ${b('One per person')} is enough.`, 'c'); S.beat(15, 'Heapify', `The newest tweet has to be on top. The ${b('d')} is there already.`, null, .5);
      for (let i = 0; i < 4; i++) { S.step(); next(take()); }
      S.step(); S.beat([16, 23], 'Return', `The heap is empty. The feed is ${b('d, c, b, a')}, from new to old.`); S.beat(27, 'Unfollow', `Person 1 doesn’t follow person 2 anymore. The next feed begins from nothing.`, () => { for (const x of 'abcd') S.show(`h${x}`, 0); n = 0; });
      S.step(); S.beat([9, ...both, 15], 'Newest', `This time, only person 1 counts. Their newest one is ${b('d')}.`, (() => { const r = H.push('hd'); return [() => { S.color('a', 'ha', 'hb', 'hc', 'hd'); S.move('hd', ...home.d, 0); }, () => S.show('hd'), ...r.moves]; })()); n = 0; next(take()); take(); S.beat([16, 19], 'Done', `Nothing is left in the heap. This feed is ${b('d, a')}. 🎉`, null, .5);
    } },

  // ---------- Find Median from Data Stream ----------
  'lc-295': { cam: [-.35, 8.3], high: 2.3, tilt: .07, slim: 1, pad: 56, head: 12, room: 240, pins: { num: up('mid') }, trees: { small: { x: 4.5, s: 0, n: 3, a: .72, b: 0, v: 1 }, large: { x: 7.05, s: 0, n: 3, a: .72, b: 0, v: 1 } },
    set(S) {
      S.shelf('nums', -.45, 2.95, 1.55); S.shelf('medians', -.45, 2.95); S.row(['n0', 'n1', 'n2', 'n3'], 0, 1.55, { link: 0, gap: .82, labels: [5, 2, 8, 9] }); S.row(['m0', 'm1'], 5.78, 1.2, { link: 0, gap: 0, o: 0, c: 'done', labels: [5, 6.5] }); S.size('m1', .8, .56);
      S.mark('nums', 'the numbers', 1.25, 1.55); S.mark('medians', 'medians', 1.25); S.mark('small', 'small half', 4.5); S.mark('large', 'large half', 7.05);
    },
    run(S) {
      const V = [5, 2, 8, 9], v = id => V[id[1]], A = S.heap('small', id => -v(id), v), B = S.heap('large', v, v);
      const paint = () => { const a = [...A.all], z = [...B.all]; return () => { S.color('a', ...a); S.color('b', ...z); }; };
      const move = (from, to) => { const r = from.pop(), p = to.push(r.top); return { id: r.top, moves: [() => { S.hide(); if (!r.last) r.moves[0](); p.moves[0](); S.color('now', r.top); }, ...(r.last ? r.moves : []), ...p.moves.slice(1)], end: paint(), climbs: p.met.length }; };
      const add = i => { const id = `n${i}`, r = A.push(id); S.beat(5, 'Into the small half', `We don’t know yet where the ${b(V[i])} belongs. So it goes into the small half first.${r.met.length ? ` It’s larger than ${list(r.met.map(v))}, so it climbs up.` : ''}`, [() => { S.pin({ num: id }); S.color('now', id); }, ...pinned(S, 'num', id, A, r.moves)]); };
      const over = () => { S.step(); const m = move(A, B); S.beat(6, 'Largest one over', `The top of the small half is its ${b('largest')} number, the ${b(v(m.id))}. It moves to the large half${m.climbs ? ', and climbs to its place' : ''}. Now every number is in the half where it belongs.`, m.moves); };
      const bal = () => { S.step(); S.beat(7, 'Too big?', `Yes, the large half has ${b(B.all.length)}, and the small half has only ${A.all.length}.`, S.sum([[null, 'b', B.all.length], '>', [null, 'a', A.all.length]], { first: paint() }), .7); const m = move(B, A); S.beat(8, 'Smallest one back', `The top of the large half is its ${b('smallest')} number, the ${b(v(m.id))}. It comes back.`, m.moves); };
      const fine = () => S.beat(7, 'Too big?', `No, both halves have ${b(A.all.length)}. So nobody has to move.`, S.sum([[null, 'b', B.all.length], '==', [null, 'a', A.all.length]], { first: paint() }), .7);
      const median = (k, moves) => [...moves, () => S.move(`m${k}`, .1 + k * .95, 0, 0)];
      S.step(); S.beat(2, 'Two empty heaps', `The small half has its ${b('largest')} number on top, and the large half its ${b('smallest')} one. So the two in the middle are always the top ones.`);
      S.step(); add(0); over(); bal(); S.step(); S.beat(5, 'Next', `The next number is ${b(2)}.`, paint(), .4); add(1); over(); S.step(); fine(); add(2); over(); bal();
      S.step(); S.beat(10, 'Which half?', `The small half has ${b('one more')}. So the number in the middle is on its top.`, paint(), .5); S.beat(11, 'Median', `The median is ${b(5)}.`, median(0, [() => { S.move('m0', 4.5, 1, 0); S.show('m0'); }]));
      S.step(); add(3); over(); S.step(); fine(); S.beat(10, 'Which half?', `Both halves are ${b('equally large')}. So there are two numbers in the middle: the two top ones.`, () => S.color('now', A.all[0], B.all[0]), .5); S.beat(12, 'Median', `(5 + 8) / 2 = ${b(6.5)}. The two top ones always know the median. 🎉`, median(1, [...S.sum([[A.all[0], 'a'], '+', [B.all[0], 'b'], '=', 13]), ...S.sum([[null, 'now', 13], '/', 2, '=', 6.5], { to: 'm1', then: () => S.show('m1') })]));
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
