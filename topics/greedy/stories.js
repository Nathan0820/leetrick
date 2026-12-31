// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], down = v => ['down', v], m = v => `${v}`.replace('-', '−'), range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i), val = (n, v) => `<span>${c(n)} ${b(m(v))}</span>`;
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };
  const line = (S, A, s = 0, o = {}) => { S.row(A.map((_, i) => `h${i}`), 0, s, { link: 0, w: .82, h: .74, labels: A.map(m), ...o }); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i, s)); };
  // One arrow on top, from block to block. The old ones are gone.
  const arrow = (S, from, to) => { S.forget(); for (const k in S.now.to) S.now.to[k] = null; if (from) S.now.to[from] = to; };

  return {
  // ---------- The basics ----------
  'basics': { cam: [-.55, 6.6], high: 3.35, tilt: .02, slim: 1, pad: 48, head: 8, room: 300, pins: {},
    set(S) {
      const P = this.P = [4, 1, 3, 2]; this.X = i => .9 + i * 1.4; S.shelf('prices', -.1, 6.1, 1.7); S.shelf('coins', -.55, 6.55); P.forEach((v, i) => S.row([`h${v}`], this.X(i), 1.7, { link: 0, w: .95, h: .36 + v * .22, labels: [`${v}`] })); S.row(range(1, 7).map(i => `c${i}`), 0, 0, { link: 0, w: .74, h: .54, c: 'now', labels: range(1, 7).map(() => '1') });
      S.mark('prices', 'prices', 3, 1.7); S.mark('coins', 'coins', 3); S.tray(`${val('coins', 7)} ${val('count', 0)}`);
    },
    run(S) {
      const { X } = this; let coins = 7, count = 0; const all = [1, 2, 3, 4].map(v => `h${v}`), look = (id, color) => { for (let v = 1; v <= 4; v++) S.color(v <= count ? 'done' : '', `h${v}`); S.color(color, id); };
      S.step(); S.beat(1, 'Sort', `Sort the prices, the ${b('cheapest first')}. Cheap things leave you the most coins for the others.`, () => all.forEach((id, i) => S.move(id, X(i), 1.7))); S.beat(2, 'Start', `You have ${b('7 coins')}, and nothing in your bag.`);
      for (const v of [1, 2, 3]) {
        const have = coins; S.step(); S.beat([3, 4], 'Enough?', `This one costs ${b(v)}, and you have ${b(have)} coins. That’s ${b('enough')}.`, [() => look(`h${v}`, 'now'), ...S.sum([[`h${v}`, 'now', v], '≤', [null, 'a', have]], { quick: 1 })]);
        coins -= v; count++; const [k, n] = [coins, count]; S.beat([6, 7], 'Buy it', `Pay ${b(v)}. Now you have ${b(n)} ${n > 1 ? 'things' : 'thing'}, and ${b(k)} ${k > 1 ? 'coins' : 'coin'} left.`, [() => range(k + 1, have).forEach(i => S.lift(`c${i}`, .3)), () => { range(k + 1, have).forEach(i => S.show(`c${i}`, 0)); S.color('done', `h${v}`); S.tray(`${val('coins', k)} ${val('count', n)}`); }]);
      }
      S.step(); S.beat([3, 4, 5], 'Too much', `This one costs ${b(4)}, but you only have ${b(1)} coin. Everything after it costs ${b('just as much or more')}. So stop.`, [() => look('h4', 'now'), ...S.sum([['h4', 'now', 4], '>', [null, 'a', 1]], { bad: 0, then: () => S.color('bad', 'h4') })]);
      S.step(); S.beat(8, 'Return', `You can buy ${b(3)} things. If you’d bought the one for 4 first, it would be only two. 🎉`, () => S.color('dim', 'h4'));
    } },

  // ---------- Minimum Initial Energy to Finish Tasks ----------
  // Every task is a tower: below is what has to be left over, and on top is what it costs. The whole tower is the minimum.
  'swap-two-neighbors': { cam: [-.75, 5.75], high: 3.65, tilt: .02, slim: 1, pad: 40, head: 6, room: 290, pins: {},
    set(S) {
      const U = this.U = .4, A = this.A = [[1, 3], [5, 6], [2, 7], [3, 4]]; this.X = r => 1.75 + r * 1.12; S.shelf('tank', -.6, .6); S.shelf('tasks', 1.15, 5.7);
      A.forEach(([cost, least], i) => { const rest = least - cost; S.put(`r${i}`, this.X(i), 0, { s: 0, h: rest * U - .02, w: .9, label: rest, c: 'dummy' }); S.put(`c${i}`, this.X(i), 0, { s: rest * U, h: cost * U - .02, w: .9, label: cost, c: 'b' }); });
      S.put('en', 0, 0, { s: 0, h: U, w: .9, o: 0, c: 'a', label: '' }); S.put('add', 0, 0, { s: 0, h: U, w: .9, o: 0, c: 'now', label: '' }); S.mark('tank', 'energy', 0); S.mark('tasks', 'tasks', 3.43); S.tray(`${val('start', 0)} ${val('energy', 0)}`);
    },
    run(S) {
      const { A, U, X } = this, order = [2, 0, 1, 3], rest = i => A[i][1] - A[i][0]; let start = 0, energy = 0;
      const tray = () => { const t = `${val('start', start)} ${val('energy', energy)}`; return () => S.tray(t); }, tank = v => () => { S.size('en', .9, Math.max(v, .1) * U - .02); S.label('en', v || ''); S.show('en', v ? 1 : 0); };
      const plain = () => A.forEach((_, i) => { S.color('dummy', `r${i}`); S.color('b', `c${i}`); }), done = [];
      S.step(); S.beat(0, 'The tasks', `${b('Pink')} is what a task costs. Below is what must be ${b('left over')}. You may only begin with as much energy as the whole tower.`); S.beat(1, 'Which order?', `Each task leaves you with less energy. So the ${b('order')} matters. But which one is best?`);
      S.step(); S.beat(1, 'One way', `Look at two of them. First the high tower: it costs ${b(2)}, and then the other one needs ${b(6)}. So we’d start with ${b(8)}.`, [() => S.color('now', 'r2', 'c2'), () => S.color('a', 'r1', 'c1'), ...S.sum([['c2', 'now', 2], '+', [null, 'a', 6], '=', 8])]);
      S.beat(1, 'Other way', `Now swap them. This one costs ${b(5)}, and then the high tower still needs ${b(7)}. That’s ${b(12)}!`, S.sum([['c1', 'a', 5], '+', [null, 'now', 7], '=', 12]));
      S.beat(1, 'Compare', `So the task with the ${b('larger rest')} goes first: 5 beats 1. What it leaves over, the next one can use.`, [() => { plain(); S.color('done', 'r2'); S.color('bad', 'r1'); }, ...S.sum([['r2', 'done', 5], '>', ['r1', 'bad', 1]], { bad: 1 })]);
      S.step(); S.beat(1, 'Sort', `Sort all of them by the rest, the ${b('largest first')}: 5, 2, 1, 1. It looks like a staircase.`, [plain, () => order.forEach((i, r) => { S.move(`r${i}`, X(r), 0); S.move(`c${i}`, X(r), rest(i) * U); })]);
      order.forEach((i, r) => {
        const [cost, least] = A[i], have = energy, short = least > have; S.step(); const before = [...done], look = () => { plain(); for (const j of before) S.color('dim', `r${j}`, `c${j}`); S.color('now', `r${i}`, `c${i}`); };
        S.beat([3, 4], short ? 'Enough?' : 'Enough', short ? `This one needs ${b(least)}, but we have ${b(have || 'nothing')}. That’s ${b('not enough')}.` : `This one needs ${b(least)}, and we have ${b(have)}. That’s ${b('enough')}.`, [look, ...S.sum([[null, 'a', have], short ? '<' : '>', [null, 'now', least]], { bad: short ? 0 : [] })]);
        if (short) { const more = least - have; start += more; energy = least; const t = tray(); S.beat([5, 6], `Add ${more}`, `So ${have ? `start with ${b(`${more} more`)}` : `start with ${b(more)}`}, exactly what’s missing. Now the energy is as high as the tower.`, [() => { S.move('add', 0, have * U); S.size('add', .9, more * U - .02); S.label('add', `+${more}`); S.show('add'); }, () => { S.show('add', 0); tank(least)(); t(); }]); }
        if (short) S.step(); energy -= cost; const left = energy, from = left + cost, u = tray(); done.push(i);
        S.beat(7, `Pay ${cost}`, `The task costs ${b(cost)}. So ${b(left)} ${left === 1 ? 'is' : 'are'} left.`, [...S.sum([[null, 'a', from], '−', [`c${i}`, 'b', cost], '=', left]), () => { tank(left)(); u(); S.color('dim', `r${i}`, `c${i}`); }]);
      });
      S.step(); S.beat(8, 'Return', `7, then 2 more, then 3 more: start with ${b(12)}. 🎉`, [...S.sum([7, '+', 2, '+', 3, '=', 12]), () => S.color('done', ...A.flatMap((_, i) => [`r${i}`, `c${i}`]))]);
    } },

  // ---------- Candy ----------
  'once-from-each-side': { cam: [-1.3, 5.6], phone: { cam: [-1.6, 5.6] }, high: 3.6, tilt: .02, slim: 1, pad: 40, head: 6, room: 285, pins: {},
    set(S) {
      const A = this.A = [2, 4, 3, 2, 5, 1]; S.shelf('ratings', -.55, 5.55, 1.85); S.shelf('sweets', -.55, 5.55, 0);
      A.forEach((v, i) => { S.row([`h${i}`], i, 1.85, { link: 0, w: .84, h: .38 + v * .17, labels: [v] }); S.row([`s${i}`], i, 0, { link: 0, w: .84, h: .44, o: 0, c: 'b', labels: [1] }); });
      S.mark('ratings', 'rating', -.98, 2.2); S.mark('sweets', 'candy', -.98, .35);
    },
    run(S) {
      const { A } = this, n = A.length, C = A.map(() => 1); const look = (i, j) => () => { paint(S, n, { now: i, a: j }); paint(S, n, { b: range(0, n - 1) }, 's'); };
      const give = (i, v) => () => { S.size(`s${i}`, .84, v * .44); S.label(`s${i}`, v); S.color('now', `s${i}`); };
      const ask = (i, j, side, l, first) => { const yes = A[i] > A[j]; S.beat(l, 'Better?', `${first}${yes ? `The ${b(A[i])} is better than the ${b(A[j])} on ${side}. So this child must get ${b('more')}.` : `The ${b(A[i])} isn’t better than the ${b(A[j])} on ${side}. So ${b('nothing changes')}.`}`, [look(i, j), ...S.sum([[`h${i}`, 'now', A[i]], yes ? '>' : '<', [`h${j}`, 'a', A[j]]], { bad: yes ? [] : 0 })]); return yes; };
      S.step(); S.beat([1, 2], 'One each', `Six children in a row. Every child gets ${b('one candy')} at first. A child with a better rating than a neighbor must get more.`, () => { for (let i = 0; i < n; i++) S.show(`s${i}`); });
      for (let i = 1; i < n; i++) { S.step(); if (ask(i, i - 1, 'the left', [3, 4], i === 1 ? 'First, from left to right. ' : '')) { const l = C[i - 1]; C[i] = l + 1; S.beat(5, 'One more', `One more than the neighbor: ${l} + 1 = ${b(l + 1)}.`, [...S.sum([[`s${i - 1}`, 'a', l], '+', 1, '=', l + 1]), give(i, l + 1)]); } }
      for (let i = n - 2; i >= 0; i--) {
        S.step(); if (!ask(i, i + 1, 'the right', [6, 7], i === n - 2 ? 'Now back, from right to left. ' : '')) continue;
        const want = C[i + 1] + 1, old = C[i]; C[i] = Math.max(old, want); const q = `s${i}`, p = `s${i + 1}`, from = C[i + 1];
        if (want > old) S.beat([8, 9], 'One more', `It has to be one more than the neighbor: ${from} + 1 = ${b(want)}. It only had ${old}, so ${b('raise it')}.`, [...S.sum([[p, 'a', from], '+', 1, '=', want]), give(i, want)]);
        else S.beat([8, 9], 'Enough', `It needs ${from} + 1 = ${b(want)}, and it already has ${b(old)}. So ${b('it stays')}.`, [...S.sum([[p, 'a', from], '+', 1, '=', want]), () => S.color('done', q)]);
      }
      S.step(); S.beat(10, 'Return', `Add them up: ${C.join(' + ')} = ${b(10)}. One look at each side was enough. 🎉`, () => { paint(S, n); paint(S, n, { done: range(0, n - 1) }, 's'); });
    } },

  // ---------- Jump Game II ----------
  'lc-45': { cam: [-.5, 5.7], high: 1.75, tilt: .04, slim: 1, pad: 100, head: 6, room: 255, pins: { end: down('lo'), far: down('hi') },
    set(S) { this.A = [2, 3, 1, 1, 4, 1]; S.shelf('nums', -.55, 5.6); line(S, this.A); S.tray(val('jumps', 0)); },
    run(S) {
      const { A } = this, n = A.length; let jumps = 0, end = 0, far = 0, start = 0; const pin = () => S.pin({ end: end < n ? `h${end}` : null, far: far < n ? `h${far}` : null }), look = i => paint(S, n, { a: range(start, Math.min(end, n - 1)), b: range(end + 1, Math.min(far, n - 1)), ...(i === undefined ? {} : { now: i }) });
      S.step(); S.beat(1, 'Start', `Every number says how far you may jump. ${b('Blue')} is where we could be now. ${b('Pink')} is what the next jump could reach.`, () => { look(); pin(); });
      A.slice(0, -1).forEach((x, i) => {
        const to = i + x, better = to > far, was = far; S.step(); if (better) far = to; const [e, f] = [end, far];
        S.beat([2, 3], 'How far?', `From place ${b(i)}, we could jump to ${b(to)}. ${to >= n ? 'That’s even behind the end!' : better ? 'That’s farther than before.' : to === f ? 'That’s as far as before.' : `But we already know a way to ${f}.`}`, [...S.sum([i, '+', [`h${i}`, 'now'], '=', to], { first: () => { arrow(S); look(i); }, then: () => arrow(S, `h${i}`, `h${Math.min(to, n - 1)}`) }), ...S.sum([[null, 'now', to], better ? '>' : to === was ? '==' : '<', was], { quick: 1, bad: better ? 1 : to === was ? [] : 0, first: pin })]); void e;
        if (i === end) { S.step(); jumps++; const k = jumps; S.beat(4, 'Round over?', `Place ${b(i)} is the end of the blue places. We’ve looked at ${b('all of them')}.`, () => { arrow(S); }, .7); S.beat([5, 6], 'Jump', `So now we have to jump. That’s jump number ${b(k)}, and ${b('pink becomes blue')}.`, () => { start = end + 1; end = far; look(); pin(); S.tray(val('jumps', k)); range(start, Math.min(end, n - 1)).forEach(q => S.hop(`h${q}`)); }); }
      });
      S.step(); S.beat(7, 'Return', `${b(3)} jumps are enough: from 0 to 1, to 4, and to 5. 🎉`, () => { S.hide(); S.forget(); S.now.to.h0 = 'h1'; S.now.to.h1 = 'h4'; S.now.to.h4 = 'h5'; paint(S, n, { done: [0, 1, 4, 5] }); });
    } },

  // ---------- Maximum Subarray ----------
  'lc-53': { cam: [-1.2, 5.7], high: 2.6, tilt: .02, slim: 1, pad: 44, head: 8, room: 275, pins: {},
    set(S) { const A = this.A = [-2, 3, -1, 4, -6, 2]; S.shelf('nums', -.55, 5.6, 1.5); S.shelf('total', -.55, 5.6); S.row(A.map((_, i) => `h${i}`), 0, 1.5, { link: 0, w: .82, h: .72, labels: A.map(m) }); S.row(A.map((_, i) => `r${i}`), 0, 0, { link: 0, o: 0, w: .82, h: .6, labels: A.map(() => '') }); S.put('win', 0, -.12, { s: 1.5, h: .9, o: 0, w: .94, d: .6, c: 'window' }); S.mark('nums', 'nums', -.95, 1.85); S.mark('total', 'total', -.95, .35); S.tray(`${val('total', 0)} ${val('best', '-∞')}`); },
    run(S) {
      const { A } = this, n = A.length; let t = 0, best = -Infinity, from = 0, top = 0;
      S.step(); S.beat(1, 'Start', `At every number, there’s one question: does the ${b('sum so far')} still help, or do we begin again?`);
      A.forEach((x, i) => {
        const old = t, again = old < 0, was = best; if (again) from = i; t = Math.max(t, 0) + x; const now = t, f = from; S.step();
        S.beat([2, 3], again ? 'Begin again' : i ? 'Go on' : 'Begin', !i ? `Begin with the ${b(m(x))}. So the sum is ${b(m(x))}.` : again ? `The sum so far is ${b(m(old))}. That would only make it ${b('worse')}. So throw it away, and begin again with the ${x}.` : `The sum so far is ${b(old)}. That ${old ? 'helps' : 'doesn’t hurt'}, so go on: ${old} + ${m(x)} = ${b(m(now))}.`, [() => { paint(S, n, { now: i, ...(again ? { dim: range(0, i - 1) } : f ? { dim: range(0, f - 1) } : {}) }); paint(S, n, i ? { [again ? 'bad' : 'a']: i - 1 } : {}, 'r'); }, ...(!i ? [] : again ? S.sum([[`r${i - 1}`], '<', 0], { bad: 0 }) : S.sum([[`r${i - 1}`, 'a'], '+', [`h${i}`, 'now'], '=', now], { to: `r${i}` })), () => { S.show('win'); Object.assign(S.now.block.win, { x: (f + i) / 2, w: i - f + .94 }); S.show(`r${i}`); S.label(`r${i}`, m(now)); S.color('now', `r${i}`); S.tray(`${val('total', now)} ${val('best', was === -Infinity ? '-∞' : was)}`); }]);
        const more = now > best; if (more) { best = now; top = i; } const B = best, T = top; S.beat(4, 'Best', more ? `${b(m(now))} is ${i ? 'a new best' : 'the best one so far'}.` : `The best sum stays ${b(m(B))}.`, [...(i ? S.sum([[`r${i}`, 'now'], more ? '>' : '<', was], { bad: more ? 1 : 0 }) : []), () => { paint(S, n, { done: T, ...(T === i ? {} : { now: i }) }, 'r'); S.tray(`${val('total', now)} ${val('best', B)}`); }], .8);
      });
      S.step(); S.beat(5, 'Return', `The largest sum is ${b(6)} = 3 − 1 + 4. 🎉`, () => { paint(S, n, { done: [1, 2, 3] }); paint(S, n, { done: 3 }, 'r'); Object.assign(S.now.block.win, { x: 2, w: 2.94 }); });
    } },

  // ---------- Jump Game ----------
  'lc-55': { cam: [-.5, 4.7], high: 1.75, tilt: .05, slim: 1, pad: 84, head: 6, room: 245, pins: { reach: down('hi') }, said: { 5: [['i', '3', '4'], ['canJump', '↩', 'False']] },
    set(S) { this.A = [2, 1, 1, 0, 4]; S.shelf('nums', -.55, 4.6); line(S, this.A); S.color('dim', ...range(0, 4).map(i => `h${i}`)); S.tray('Blue: the places that we can reach'); },
    run(S) {
      const { A } = this, n = A.length; let reach = 0; const look = (i, r, o = {}) => paint(S, n, { a: range(0, r), dim: range(r + 1, n - 1), ...(i === undefined ? {} : { now: i }), ...o });
      S.step(); S.beat(1, 'Start', `Every number says how far you may jump. At first, we only reach place ${b(0)}.`, () => { look(undefined, 0); S.pin({ reach: 'h0' }); });
      A.slice(0, 4).forEach((x, i) => {
        const old = reach, to = i + x; reach = Math.max(reach, to); const r = reach; S.step(); S.beat([2, 3], 'Can we be here?', `Place ${b(i)} is ${i === old ? 'just' : ''} in our reach. ${b('Yes')}, so we can jump from here.`.replace('  ', ' '), S.sum([[null, 'now', i], i === old ? '==' : '<', [null, 'a', old]], { first: () => { arrow(S); look(i, old); S.hop(`h${i}`); } }), .8);
        S.beat(5, 'How far?', x ? `We get to ${i} + ${x} = ${b(to)}. ${to > old ? `So now our reach is ${b(r)}.` : `That’s not farther than ${old}.`}` : `The number is ${b(0)}. So from here, there’s no way on.`, S.sum([i, '+', [`h${i}`, 'now'], '=', to], { then: () => { if (x) arrow(S, `h${i}`, `h${to}`); look(i, r); S.pin({ reach: `h${r}` }); } }));
      });
      S.step(); S.beat([2, 3], 'Can we be here?', `Place ${b(4)} is behind our reach, which is ${b(3)}. ${b('No!')}`, S.sum([[null, 'now', 4], '>', [null, 'a', 3]], { bad: 0, first: () => { arrow(S); look(undefined, 3, { bad: 4 }); } })); S.beat(4, 'Return', `All the ways end at the 0. So the answer is ${b('False')}. 🎉`, S.keep());
    } },

  // ---------- Gas Station ----------
  'lc-134': { cam: [-1.2, 4.7], high: 4.25, tilt: .02, slim: 1, pad: 66, head: 26, room: 325, pins: { start: up('hi') },
    set(S) {
      const G = this.G = [1, 5, 2, 3, 4], C = this.C = [4, 1, 3, 4, 2]; S.shelf('gas', -.55, 4.6, 3.1); S.shelf('cost', -.55, 4.6, 2.1); S.shelf('tank', -.55, 4.6); S.row(G.map((_, i) => `h${i}`), 0, 3.1, { link: 0, w: .82, h: .56, c: 'a', labels: G }); S.row(C.map((_, i) => `r${i}`), 0, 2.1, { link: 0, w: .82, h: .56, c: 'b', labels: C });
      S.put('fuel', 0, 0, { w: .8, h: .04, c: 'water', o: 0, label: '' }); S.put('car', 0, 0, { w: .9, h: 1.62, d: .8, c: 'glass', label: '' }); S.now.block.fuel.over = 1; S.mark('gas', 'gas', -.95, 3.45); S.mark('cost', 'road', -.95, 2.45); S.mark('tank', 'tank', -.95, .6); S.tray(val('tank', 0));
    },
    run(S) {
      const { G, C } = this; let tank = 0, start = 0; const fill = v => { S.show('fuel', v > 0 ? 1 : 0); S.size('fuel', .8, Math.max(.04, v * .26)); }, at = i => { S.now.block.car.x = i; S.now.block.fuel.x = i; }, look = i => { range(0, 4).forEach(q => { S.color(q < start ? 'dim' : 'a', `h${q}`); S.color(q < start ? 'dim' : 'b', `r${q}`); }); void i; };
      S.step(); S.beat(1, 'Enough?', `All the stations together have ${b(15)} gas, and all the roads need ${b(14)}. That’s enough, so ${b('there is')} a solution.`); S.beat(3, 'Start', `Let’s try station ${b(0)}, with an empty tank.`, () => S.pin({ start: 'h0' }), .7);
      G.forEach((g, i) => {
        const old = tank, full = old + g; tank = full - C[i]; const t = tank; S.step();
        S.beat([4, 5], 'Fill up, drive', t < 0 ? `At station ${i}, we get ${b(g)}. But the road needs ${b(C[i])}. So we’re ${b(`${-t} short`)}. We’re stuck!` : `At station ${i}, we get ${b(g)}: ${old} + ${g} = ${full}. The road needs ${b(C[i])}. So ${b(t)} ${t === 1 ? 'is' : 'are'} left.`, [...S.sum([old, '+', [`h${i}`], '−', [`r${i}`], '=', t], { bad: t < 0 ? 3 : [], first: () => { at(i); fill(old); }, then: () => { fill(full); S.hop(`h${i}`); } }), () => { fill(t); S.hop(`r${i}`); if (t < 0) S.label('car', m(t)); S.tray(val('tank', t)); }]);
        if (t < 0) { S.step(); start = i + 1; tank = 0; S.beat([6, 7, 8], 'Start again', `So don’t start at ${i}. Begin again ${b('behind it')}, at station ${b(i + 1)}, with an empty tank.`, () => { at(i + 1); fill(0); S.label('car', ''); look(); S.pin({ start: `h${i + 1}` }); S.tray(val('tank', 0)); }); }
      });
      S.step(); S.beat(9, 'Return', `From station ${b(1)}, we never get stuck. With the 4 in the tank, the rest of the circle works, too. 🎉`, () => { S.color('done', 'h1'); S.hop('h1'); });
    } },

  // ---------- Valid Parenthesis String ----------
  'lc-678': { cam: [-.5, 6.65], high: 2.75, tilt: .02, slim: 1, pad: 104, head: 4, room: 300, pins: { min_open: down('lo'), max_open: down('hi') }, said: { 2: [['char', '(', '*'], ['min_open', '1', '0'], ['max_open', '1', '2']] },
    set(S) { const s = this.s = [...'(*)*(*']; S.shelf('s', .05, 6.05, 1.5); S.shelf('open', -.55, 6.6); S.row(s.map((_, i) => `h${i}`), .55, 1.5, { link: 0, w: .82, h: .74, labels: s }); S.row(range(0, 6).map(i => `o${i}`), 0, 0, { link: 0, w: .84, h: .6, c: 'dim', labels: range(0, 6) }); S.tray('Blue: how many ( could be open'); },
    run(S) {
      const { s } = this; let lo = 0, hi = 0; const look = (a, z) => { paint(S, 7, { dim: range(0, 6), a: range(Math.max(0, a), z) }, 'o'); S.pin({ min_open: a < 0 ? null : `o${a}`, max_open: `o${z}` }); };
      S.step(); S.beat(1, 'Start', `A star can be ${b('(')}, ${b(')')} or nothing. So we don’t know one number of open ones, but we know a ${b('range')}. At first, it’s just 0.`, () => look(0, 0));
      s.forEach((x, i) => {
        const a = x === '(' ? lo + 1 : lo - 1, z = x === ')' ? hi - 1 : hi + 1, low = Math.max(0, a); lo = low; hi = z; S.step(); const now = low === z ? `exactly ${b(z)}` : `${b(`${low} to ${z}`)}`;
        S.beat([2, 3, 4], x === '*' ? 'Wider' : x === '(' ? 'One more' : 'One less', x === '(' ? `A ${b('(')}: one more is open for sure. So both ends go up: ${now}.` : x === ')' ? `A ${b(')')} closes one. So both ends go down.` : `A ${b('star')}: maybe one more, maybe one less. So the range grows at both ends${a < 0 ? '' : `: ${now}`}.`, () => { paint(S, 6, { now: i, dim: range(0, i - 1) }); look(a, z); });
        if (a < 0) S.beat([5, 7], 'Not below 0', `But fewer than 0 can’t be open. So the range is ${now}.`, () => look(low, z), .8); else S.beat([5, 7], 'Still possible?', `The top end isn’t below 0. So ${b('it can still work')}.`, S.sum([[`o${z}`, 'a'], '≥', 0], { quick: 1 }), .6);
      });
      S.step(); S.beat(8, 'Return', `At the end, ${b(0)} open ones are possible. So the answer is ${b('True')}. 🎉`, () => { S.hide(); paint(S, 6); paint(S, 7, { dim: range(1, 6), done: 0 }, 'o'); });
    } },

  // ---------- Partition Labels ----------
  'lc-763': { cam: [-.5, 8.5], high: 1.75, tilt: .02, slim: 1, pad: 84, head: 6, room: 250, pins: { end: down('hi') },
    set(S) { const s = this.s = [...'abacdcee']; S.shelf('s', -.55, 8.4); S.row(s.map((_, i) => `h${i}`), 0, 0, { link: 0, w: .84, h: .8, labels: s }); s.forEach((_, i) => S.mark(`m${i}`, `${i}`, i)); S.tray(val('sizes', '[]')); },
    run(S) {
      const { s } = this, last = {}; s.forEach((x, i) => { last[x] = i; }); const sizes = []; let start = 0, end = 0, gap = 0;
      const look = (i, e) => { paint(S, 8, { done: range(0, start - 1), a: range(start, e), now: i }); S.pin({ end: `h${e}` }); };
      S.step(); S.beat(1, 'Last places', `First, write down where every letter comes for the ${b('last time')}: a at 2, b at 1, c at 5, d at 4, e at 7.`, () => { paint(S, 8, { now: Object.values(last) }); for (const x in last) S.hop(`h${last[x]}`); }); S.beat(2, 'Start', `The first piece begins at place ${b(0)}.`, () => S.pin({ end: 'h0' }), .6);
      s.forEach((x, i) => {
        const old = end, to = last[x]; end = Math.max(end, to); const e = end; S.step();
        S.beat([3, 4], `Last ${x}?`, `The last ${b(x)} is at place ${b(to)}. ${to > old ? `So the piece must go on up to ${b(e)}.` : i === e ? `And we’re there: nothing in this piece comes again.` : `That’s still inside the piece.`}`, () => { arrow(S, to === i ? null : `h${Math.min(i, to)}`, `h${Math.max(i, to)}`); look(i, e); });
        if (i === e) { const from = start, n = i - from + 1; sizes.push(n); const list = `[${sizes.join(', ')}]`; S.step(); S.beat([5, 6, 7], 'Cut!', `Cut behind place ${b(i)}. This piece has ${b(n)} letters, and none of them comes again later.`, [() => { start = i + 1; gap++; arrow(S); paint(S, 8, { done: range(0, i) }); }, () => { for (let q = i + 1; q < 8; q++) { S.now.block[`h${q}`].x = q + gap * .45; S.now.mark[`m${q}`].x = q + gap * .45; } S.tray(val('sizes', list)); }]); }
      });
      S.step(); S.beat(8, 'Return', `The pieces have the lengths ${b('3, 3 and 2')}. 🎉`, () => S.hide());
    } },

  // ---------- Hand of Straights ----------
  'lc-846': { cam: [-.5, 8.7], high: 3.55, tilt: .02, slim: 1, pad: 44, head: 6, room: 300, pins: {},
    ran: { 4: '4,5,6,8|2,3', 6: '4,5,6,8|2,3' }, said: { 1: [['first', '', '1'], ['groups', '', '1']], 2: [['count[1]', '1', '0'], ['count[2]', '2', '1'], ['count[3]', '2', '1']], 3: [['first', '1', '2'], ['groups', '1', '1']], 4: [['count[2]', '1', '0'], ['count[3]', '1', '0'], ['count[4]', '1', '0']], 5: [['first', '2', '6'], ['groups', '0', '1']], 6: [['count[6]', '1', '0'], ['count[7]', '1', '0'], ['count[8]', '1', '0']] },
    set(S) { const A = this.A = [1, 2, 3, 6, 2, 3, 4, 7, 8]; S.shelf('hand', -.55, 8.6, 1.55); S.shelf('groups', -.55, 8.6); A.forEach((x, i) => S.row([`c${i}`], i, 1.55, { link: 0, w: .8, h: .66, labels: [x] })); S.tray('nine cards, and groups of 3'); },
    run(S) {
      const V = [1, 2, 3, 4, 6, 7, 8], pos = v => 1 + V.indexOf(v), pile = { 1: ['c0'], 2: ['c4', 'c1'], 3: ['c5', 'c2'], 4: ['c6'], 6: ['c3'], 7: ['c7'], 8: ['c8'] };
      const got = []; const tray = () => S.tray(`groups: ${b(got.length ? got.join(', ') : 'none yet')}`);
      S.step(); S.beat(1, 'Count', `Count the cards: put ${b('the same ones')} on one pile.`, () => { for (const v of V) pile[v].forEach((id, j) => { S.move(id, pos(v), 1.55, j * .68); S.now.block[id].over = j; }); tray(); });
      [1, 2, 6].forEach((first, g) => {
        const three = [first, first + 1, first + 2], top = v => pile[v].at(-1); S.step();
        if (g === 2) S.beat([2, 3, 4], 'Empty piles', `The 3 and the 4 are used up, too. So go on to the next pile.`, null, .5);
        S.beat([2, 3], 'The smallest', `The smallest card is the ${b(first)}. It can’t be in the middle of a group. So it must ${b('begin one')}.`, () => { S.uncolor(); S.color('now', top(first)); });
        S.step(); const ids = three.map(top); three.forEach(v => pile[v].pop()); got.push(three.join(' '));
        S.beat([4, 5, 6, 8], 'Take three', `The group needs ${b(three.join(', '))}. All three are there, so take them away.`, [() => S.color('a', ids[1], ids[2]), () => { ids.forEach((id, j) => { S.move(id, g * 2.95 + .1 + j * .86, 0, 0); S.now.block[id].over = 0; S.color('done', id); }); tray(); }]);
      });
      S.step(); S.beat(9, 'Return', `No card is left over. So the answer is ${b('True')}. 🎉`);
    } },

  // ---------- Merge Triplets to Form Target Triplet ----------
  'lc-1899': { cam: [-.6, 13.3], high: 3.75, tilt: .012, slim: 1, pad: 46, head: 6, room: 290, pins: {},
    ran: { 1: '2,3,4,6,7,8|', 2: '2,3,4,5|6,7', 3: '2,3,4,6,7,8|', 4: '2,3,4,6,7,8|' }, said: { 1: [['triplet', '', '[2, 5, 3]'], ['found', 0, ['1']]], 2: [['triplet', '[2, 5, 3]', '[5, 7, 5]']], 3: [['triplet', '[5, 7, 5]', '[1, 2, 5]'], ['found', 0, ['2']]], 4: [['triplet', '[1, 2, 5]', '[5, 2, 3]'], ['found', 0, ['0']]] },
    set(S) {
      const A = this.A = [[2, 5, 3], [5, 7, 5], [1, 2, 5], [5, 2, 3]]; S.shelf('target', 4.7, 8.3); const at = this.at = (t, i) => t * 3.35 + i * .98; A.forEach((r, t) => { S.shelf(`s${t}`, at(t, 0) - .5, at(t, 2) + .5, 2.1); r.forEach((v, i) => S.row([`c${t}${i}`], at(t, i), 2.1, { link: 0, w: .86, h: .86, labels: [v] })); });
      range(0, 2).forEach(i => { S.row([`t${i}`], 5.45 + i * 1.02, 0, { link: 0, w: .94, h: .94, c: 'dim', labels: [5] }); }); S.mark('target', 'target', 3.7, .45); S.tray(`places that we have: ${b('–')}`);
    },
    run(S) {
      const { A } = this, got = [], tray = () => S.tray(`places that we have: ${b(got.length ? got.join(', ') : '–')}`), key = (t, i) => `c${t}${i}`;
      S.step(); S.beat(1, 'Start', `To merge triplets, take the ${b('largest')} number at every place. We need 5, 5, 5. So a number above 5 is ${b('poison')}.`);
      A.forEach((r, t) => {
        const bad = r.findIndex(v => v > 5), hit = r.findIndex(v => v === 5); S.step(); S.beat([2, 3, 4], 'Poison?', bad < 0 ? `In ${b(r.join(', '))}, no number is above 5. The largest one is ${b(5)}. So we may use it.` : `In ${b(r.join(', '))}, there’s a ${b(r[bad])}. That’s above 5, and you’d never get rid of it.`, S.sum([[key(t, bad < 0 ? hit : bad), 'now'], bad < 0 ? '==' : '>', [`t${bad < 0 ? hit : bad}`, 'dummy', 5]], { bad: bad < 0 ? [] : 0, first: () => r.forEach((_, i) => S.color('now', key(t, i))), then: () => { if (bad >= 0) S.color('bad', key(t, bad)); } }));
        if (bad >= 0) S.beat(5, 'Leave it out', `So leave out the whole triplet, even though it has two 5s.`, () => r.forEach((_, i) => { S.color(i === bad ? 'bad' : 'dim', key(t, i)); }), .8);
        else { got.push(hit); got.sort(); const list = [...got]; S.beat([6, 7, 8], 'What does it bring?', `It brings the 5 for place ${b(hit)}. The smaller numbers do no harm.`, [() => { r.forEach((_, i) => S.color(i === hit ? 'done' : 'dim', key(t, i))); }, () => { S.move(key(t, hit), 5.45 + hit * 1.02, 0); S.size(key(t, hit), .94, .94); S.now.block[key(t, hit)].over = hit + 1; S.now.block.t1.over = 1.5; S.now.block.t2.over = 2.5; S.show(`t${hit}`, 0); S.tray(`places that we have: ${b(list.join(', '))}`); }]); } void tray;
      });
      S.step(); S.beat(9, 'Return', `We have all three places. So the answer is ${b('True')}. 🎉`);
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
