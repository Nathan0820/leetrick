// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], down = v => ['down', v], m = v => `${v}`.replace('-', '−'), range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i), val = (n, v) => `<span>${c(n)} ${b(m(v))}</span>`, sum = l => l.reduce((x, y) => x + y, 0);
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };
  // Arrows on top, from some blocks to one other. All the old ones are gone.
  const arrows = (S, from, to) => { S.forget(); for (const k in S.now.to) S.now.to[k] = null; for (const k of from) S.now.to[k] = to; };

  // ---------- houses in a row ----------
  // The street above, and the best sum up to every house below it. Two zeros stand before the first house.
  const street = (S, A) => { S.shelf('houses', -.55, A.length - .4, 1.5); S.shelf('best', -2.55, A.length - .4); S.row(A.map((_, i) => `h${i}`), 0, 1.5, { link: 0, w: .8, h: .6, labels: A }); A.forEach((_, i) => S.mark(`m${i}`, '🏠', i, 1.5)); S.row(A.map((_, i) => `r${i}`), 0, 0, { link: 0, o: 0, w: .8, h: .56, labels: A.map(() => '') }); S.row(['z0', 'z1'], -2, 0, { link: 0, w: .8, h: .56, c: 'dummy', labels: [0, 0] }); S.mark('houses', 'money', -1.3, 1.85); };
  const plan = (A, from, to) => { const best = [[0, []], [0, []]]; for (let i = from; i <= to; i++) { const [x, y] = best.slice(-2), t = x[0] + A[i]; best.push(t > y[0] ? [t, [...x[1], i]] : y); } return best.slice(2); };

  // ---------- palindromes ----------
  const letters = (S, s) => { S.shelf('s', -.55, s.length - .4); S.row(s.map((_, i) => `h${i}`), 0, 0, { link: 0, w: .8, h: .72, labels: s }); s.forEach((_, i) => S.mark(`m${i}`, `${i}`, i)); S.put('win', 0, -.12, { h: .92, o: 0, w: .9, d: .8, c: 'window' }); };
  const around = (S, l, r) => { S.show('win'); Object.assign(S.now.block.win, { x: (l + r) / 2, w: r - l + .92 }); };

  // A sign between two blocks: +, < or =.
  const signs = (S, ids, x, s) => ids.forEach((id, i) => { S.put(id, x[i], 0, { s, c: 'sign', o: 0, w: .4, h: .56 }); });

  return {
  // ---------- The basics ----------
  'basics': { cam: [-.55, 6.6], high: 2.15, tilt: .02, slim: 1, pad: 56, head: 10, room: 270, pins: {},
    set(S) { S.shelf('answers', -.55, 6.55); S.row(range(0, 6).map(i => `h${i}`), 0, 0, { link: 0, w: .8, h: .4, labels: [0, 1, '', '', '', '', ''] }); S.size('h1', .8, .55); S.color('dim', ...range(2, 6).map(i => `h${i}`)); range(0, 6).forEach(i => S.mark(`m${i}`, `${i}`, i)); },
    run(S) {
      const A = [0, 1], look = (i, o) => { paint(S, 7, { dim: range(i + 1, 6), ...o }); }, more = ['We only read them.', 'Again, just look back.', 'No old sum is done again.', 'Without the row, we’d work out number 2 again and again.', 'That’s the last one.'];
      S.step(); S.beat(3, 'The first two', `Every place keeps ${b('one answer')}. The first two are given: 0 and 1. All the others are still empty.`, () => look(1, { a: [0, 1] }));
      for (let i = 2; i <= 6; i++) {
        const [x, y] = [A[i - 2], A[i - 1]], v = x + y; A.push(v); S.step();
        S.beat([4, 5], `Number ${i}`, `Look at the two before it: ${x} + ${y} = ${b(v)}. ${more[i - 2]}`, [() => { look(i, { now: i, a: [i - 2, i - 1] }); arrows(S, [`h${i - 2}`, `h${i - 1}`], `h${i}`); }, ...S.sum([[`h${i - 2}`, 'a', x], '+', [`h${i - 1}`, 'a', y], '=', v], { to: `h${i}`, then: () => { S.size(`h${i}`, .8, .4 + v * .15); S.label(`h${i}`, v); } })]);
      }
      S.step(); S.beat(6, 'Return', `Number 6 is ${b(8)}. That took only five small sums. Without a memory, it would take 25 calls. 🎉`, () => { arrows(S, [], null); look(6, { done: 6 }); });
    } },

  // ---------- Days, not tickets ----------
  'days-not-tickets': { cam: [-.55, 10.55], high: 2.55, tilt: .015, slim: 1, pad: 40, head: 6, room: 265, pins: {},
    // Above, a pink block for every day with a trip. Below, the lowest price up to each day.
    set(S) { this.D = [1, 3, 4, 5, 6, 10]; S.shelf('price', -.55, 10.55); S.row(range(0, 10).map(i => `h${i}`), 0, 0, { link: 0, w: .84, h: .7, c: 'dim', labels: range(0, 10).map(() => '') }); this.D.forEach(d => { S.put(`t${d}`, d, 0, { s: 1.5, label: '🐴', c: 'b', w: .8, h: .7 }); }); range(0, 10).forEach(i => S.mark(`m${i}`, `${i}`, i)); S.tray(`<span>1 day: ${b('$2')}</span> <span>7 days: ${b('$7')}</span> <span>30 days: ${b('$15')}</span>`); },
    run(S) {
      const { D } = this, P = [0], look = (d, o = {}) => () => { paint(S, 11, { dim: range(d + 1, 10), now: d, ...o }); D.forEach(x => S.color(x < d ? 'dim' : x === d ? 'now' : 'b', `t${x}`)); }, set = (d, v) => { S.label(`h${d}`, v); S.color('now', `h${d}`); };
      S.step(); S.beat([1, 2], 'Before day 1', `A horse means: we travel on this day. On day 0, nothing is paid yet: ${b('$0')}.`, () => { look(0)(); S.label('h0', 0); });
      for (let d = 1; d <= 10; d++) {
        S.step(); if (!D.includes(d)) { P[d] = P[d - 1]; S.beat([3, 4, 5, 6], 'No trip', `Day ${b(d)}: we stay at home. So the price stays at ${b(`$${P[d]}`)}.`, [() => { look(d, { a: d - 1 })(); arrows(S, [`h${d - 1}`], `h${d}`); }, () => set(d, P[d])]); continue; }
        const w = Math.max(0, d - 7), one = P[d - 1] + 2, week = P[w] + 7, v = P[d] = Math.min(one, week);
        S.beat([3, 4, 7, 8, 9], 'For 1 day', `Day ${b(d)}, and we travel. With a ticket for ${b('1 day')}, we add $2 to the price of day ${d - 1}: ${b(`$${one}`)}.`, [() => { look(d, { a: d - 1 })(); arrows(S, [`h${d - 1}`], `h${d}`); }, ...S.sum([[`h${d - 1}`, 'a'], '+', 2, '=', one])]);
        S.beat([7, 8, 9], 'For 7 days', `With a ticket for ${b('7 days')}, ${w ? `the price of day ${w} is enough` : 'nothing before it has to be paid'}, plus $7: ${b(`$${week}`)}.`, [() => { look(d, { a: w })(); arrows(S, [`h${w}`], `h${d}`); }, ...S.sum([[`h${w}`, 'a'], '+', 7, '=', week])]);
        S.beat([7, 8, 9], 'The cheapest', `A month would be $15. So the cheapest is ${b(`$${v}`)}${week < one ? `, with the ticket for ${b('7 days')}` : ''}.`, S.sum([[null, 'a', one], one < week ? '<' : '>', [null, 'a', week]], { bad: one < week ? 1 : 0, first: () => { arrows(S, []); look(d)(); }, then: () => set(d, v) }));
      }
      S.step(); S.beat(10, 'Return', `All the trips cost ${b('$9')}: one ticket for the first 7 days, and one for day 10. We asked every day, not every ticket. 🎉`, () => { arrows(S, []); paint(S, 11, { done: 10 }); D.forEach(x => S.color('b', `t${x}`)); });
    } },

  // ---------- Hold or not ----------
  'hold-or-not': { cam: [-1.4, 5.65], high: 3.35, tilt: .02, slim: 1, pad: 40, head: 6, room: 295, pins: {},
    set(S) { const A = this.A = [1, 3, 2, 8, 4, 9]; S.shelf('price', -.55, 5.6, 2.5); [['cash', 1.25], ['stock', 0]].forEach(([n, s]) => { S.shelf(n, -.55, 5.6, s); S.mark(n, n, -1.05, s + .38); S.row(A.map((_, i) => n[0] + i), 0, s, { link: 0, o: 0, w: .84, h: .56, labels: A.map(() => '') }); }); S.mark('price', 'price', -1.05, 2.88); S.row(A.map((_, i) => `p${i}`), 0, 2.5, { link: 0, w: .84, h: .56, c: 'dummy', labels: A }); S.tray('how much money you’d have, every evening'); },
    run(S) {
      const { A } = this, plain = i => { for (const n of ['c', 's']) paint(S, 6, {}, n); A.forEach((_, q) => S.color(q === i ? 'now' : 'dummy', `p${q}`)); }, put = (id, v) => { S.show(id); S.label(id, m(v)); S.color('now', id); }; let cash = 0, stock = -1;
      S.step(); S.beat([0, 1], 'Without a stock', `Every evening, we either have a stock or not. On the first evening ${b('without')} one, we did nothing: ${b(0)}.`, () => { plain(0); put('c0', 0); }); S.beat(1, 'With a stock', `And ${b('with')} one, we bought it for 1. So we have ${b('−1')}.`, () => { plain(0); put('s0', -1); });
      for (let i = 1; i < 6; i++) {
        const p = A[i], q = i - 1, sell = stock + p - 2, buy = cash - p, [c0, s0] = [cash, stock], from = (...x) => { plain(i); S.color('a', ...x.map(n => n + q)); arrows(S, []); };
        cash = Math.max(cash, sell); stock = Math.max(stock, buy); const [c1, s1] = [cash, stock], win = sell > c0, get = buy > s0;
        S.step(); S.beat([2, 3], 'Sell?', `The price is ${b(p)}. If we sell, we have ${m(s0)} + ${p}, minus the fee of 2: ${b(m(sell))}.`, S.sum([[`s${q}`, 'a'], '+', [`p${i}`, 'now'], '−', 2, '=', m(sell)], { first: () => from('s') }));
        S.beat(5, win ? 'Sell it' : 'Just wait', win ? `That’s better than ${m(c0)}. So ${b('sell')}, and we have ${b(m(c1))} without a stock.` : `Waiting still gives us ${b(m(c0))}. ${sell === c0 ? 'That’s the same, so nothing changes.' : 'That’s better, so we don’t sell.'}`, S.sum([[null, 'now', m(sell)], win ? '>' : sell === c0 ? '==' : '<', [`c${q}`, 'a']], { bad: win ? 1 : sell === c0 ? [] : 0, to: `c${i}`, then: () => { from(win ? 's' : 'c'); put(`c${i}`, c1); S.now.to[(win ? 's' : 'c') + q] = `c${i}`; } }));
        S.step(); S.beat(4, 'Buy?', `If we buy now, we have ${m(c0)} − ${p} = ${b(m(buy))}, and a stock.`, S.sum([[`c${q}`, 'a'], '−', [`p${i}`, 'now'], '=', m(buy)], { first: () => from('c') }));
        S.beat(6, get ? 'Buy it' : 'Keep it', get ? `That’s better than ${m(s0)}. So ${b('buy')}, and we have ${b(m(s1))} with a stock.` : `The old stock leaves us with ${b(m(s0))}. That’s better, so we ${b('keep')} it.`, S.sum([[null, 'now', m(buy)], get ? '>' : '<', [`s${q}`, 'a']], { bad: get ? 1 : 0, to: `s${i}`, then: () => { from(get ? 'c' : 's'); put(`s${i}`, s1); S.now.to[(get ? 'c' : 's') + q] = `s${i}`; } }));
      }
      S.step(); S.beat(7, 'Return', `The most money is ${b(8)}: buy for 1, sell for 8, buy for 4, sell for 9. And we pay the fee twice. 🎉`, () => { plain(-1); arrows(S, []); S.color('done', 's0', 's1', 's2', 'c3', 's4', 'c5'); });
    } },

  // ---------- Order, or no order ----------
  'order-or-no-order': { cam: [-.55, 4.75], high: 3.75, tilt: .03, slim: 1, pad: 40, head: 6, room: 300, pins: {},
    set(S) { S.shelf('nums', .45, 3.55, 2.85); S.row(['n1', 'n2', 'n3'], 1, 2.85, { link: 0, w: .8, h: .56, c: 'dummy', labels: [1, 2, 3] }); S.shelf('ways', -.55, 4.6, 1.3); S.row(range(0, 4).map(i => `h${i}`), 0, 1.3, { link: 0, w: .84, h: .62, c: 'dim', labels: [1, 0, 0, 0, 0] }); range(0, 4).forEach(i => S.mark(`m${i}`, `${i}`, i, 1.3)); S.shelf('swap', -.55, 4.6, 0, 0); S.row(range(0, 4).map(i => `k${i}`), 0, 0, { link: 0, o: 0, w: .84, h: .56, c: 'b', labels: [1, 1, 2, 3, 4] }); S.tray('the ways to make each sum'); },
    run(S) {
      const W = [1], look = (t, o = {}, n) => { paint(S, 5, { dim: range(t + 1, 4), now: t, ...o }); for (const x of [1, 2, 3]) S.color(x === n ? 'now' : 'dummy', `n${x}`); }, how = [, ['1'], ['1+1', '2'], ['1+1+1', '2+1', '1+2', '3'], ['1+1+1+1', '2+1+1', '1+2+1', '3+1', '1+1+2', '2+2', '1+3']];
      S.step(); S.beat(1, 'Start', `The sum 0 can be made in ${b(1)} way: take nothing at all.`, () => look(0));
      for (let t = 1; t <= 4; t++) {
        W[t] = 0; S.step();
        for (let n = 1; n <= Math.min(3, t); n++) { const was = W[t], add = W[t - n], v = W[t] = was + add; S.beat([...(n === 1 ? [2] : []), 3, 4, 5], `Last: ${n}`, `${n === 1 ? `The sum ${b(t)}. ` : ''}If the last number is a ${b(n)}, the rest is ${t - n}. There ${add === 1 ? `is ${b('1 way')}` : `are ${b(`${add} ways`)}`} for that.${n > 1 ? ` Now we have ${b(v)}.` : ''}`, [() => { look(t, { a: t - n }, n); arrows(S, [`h${t - n}`], `h${t}`); }, ...S.sum([[`h${t}`, 'now', was], '+', [`h${t - n}`, 'a'], '=', v], { to: `h${t}`, then: () => S.label(`h${t}`, v) })]); }
        S.beat(2, 'All of them', `So the sum ${t} has ${b(W[t] === 1 ? '1 way' : `${W[t]} ways`)}: ${how[t].length > 1 ? `${how[t].slice(0, -1).join(', ')} and ${how[t].at(-1)}` : how[t][0]}.${t === 3 ? ' 2+1 and 1+2 count as two.' : ''}`, () => { arrows(S, []); look(t); }, .6);
      }
      S.step(); S.beat([2, 3], 'Swap the loops?', `What if the loop over the numbers was ${b('outside')}? Then all the 1s come first, then the 2s, then the 3s. So 2+1 can’t happen.`, () => { S.now.shelf.swap.o = 1; look(4); range(0, 4).forEach(i => S.show(`k${i}`)); }); S.beat([2, 3], 'Without the order', `That gives only ${b(4)} ways: 1+1+1+1, 1+1+2, 2+2 and 1+3. It counts what we take, and ${b('not the order')}.`, () => S.color('now', 'k4'));
      S.step(); S.beat(6, 'Return', `In this problem, the order counts. So the sum is outside, and the answer is ${b(7)}. 🎉`, () => { paint(S, 5, { done: 4 }); S.color('dim', ...range(0, 4).map(i => `k${i}`)); });
    } },

  // ---------- Climbing Stairs ----------
  'lc-70': { cam: [-.5, 6.6], high: 2.5, tilt: .02, slim: 1, pad: 100, head: 12, room: 290, pins: { before: down('lo'), now: down('mid') },
    set(S) { S.shelf('stairs', -.55, 6.6); S.row(range(0, 6).map(i => `h${i}`), 0, 0, { link: 0, w: .92, labels: [1, 1, '?', '?', '?', '?', '?'] }); range(0, 6).forEach(i => { S.size(`h${i}`, .94, .36 + i * .26); S.mark(`m${i}`, `${i}`, i); }); S.color('dim', ...range(2, 6).map(i => `h${i}`)); },
    run(S) {
      const W = [1, 1]; const look = (i, o = {}) => { paint(S, 7, { dim: range(i + 1, 6), ...o }); };
      S.step(); S.beat(1, 'Start', `Every step of the stairs shows ${b('how many ways')} lead to it. For the ground and stair 1, that’s one way.`, () => { look(1, { now: 1, a: 0 }); S.pin({ before: 'h0', now: 'h1' }); });
      range(2, 6).forEach(i => { W[i] = W[i - 1] + W[i - 2]; S.step(); S.beat([2, 3], 'Two last steps', `The last step to stair ${i} came from stair ${b(i - 1)} or from stair ${b(i - 2)}. There’s no other way.`, () => { look(i - 1, { a: [i - 2, i - 1] }); arrows(S, [`h${i - 2}`, `h${i - 1}`], `h${i}`); }); S.beat(3, 'Add', `So add their ways: ${W[i - 1]} + ${W[i - 2]} = ${b(W[i])}.`, [...S.sum([[`h${i - 1}`], '+', [`h${i - 2}`], '=', W[i]], { to: `h${i}`, then: () => { S.label(`h${i}`, W[i]); look(i, { a: [i - 2, i - 1], now: i }); } }), () => S.pin({ before: `h${i - 1}`, now: `h${i}` })]); });
      S.step(); S.beat(4, 'Return', `There are ${b(13)} ways to the top. We only needed the last two numbers each time. 🎉`, () => { arrows(S, []); S.hide(); paint(S, 7, { done: 6 }); });
    } },

  // ---------- Min Cost Climbing Stairs ----------
  'lc-746': { cam: [-2.5, 5.75], high: 3.35, tilt: .02, slim: 1, pad: 78, head: 4, room: 305, pins: { two_back: down('lo'), one_back: down('hi') },
    set(S) {
      const A = this.A = [10, 15, 20, 5, 10]; S.shelf('stairs', -.55, 5.65, 1.4); S.shelf('total', -2.55, 5.65); S.row(range(0, 4).map(i => `h${i}`), 0, 1.4, { link: 0, labels: A }); range(0, 4).forEach(i => S.size(`h${i}`, .92, .42 + i * .22)); S.row(['top'], 5, 1.4, { link: 0, w: .92, h: 1.62, c: 'dummy', labels: ['top'] });
      S.row(['z0', 'z1'], -2, 0, { link: 0, w: .84, h: .56, c: 'dummy', labels: [0, 0] }); S.row(range(0, 4).map(i => `r${i}`), 0, 0, { link: 0, o: 0, w: .84, h: .56, labels: A.map(() => '') }); S.mark('p', 'price', -1.2, 1.75); S.tray('Below: what you’ve paid in total, if you step on it');
    },
    run(S) {
      const { A } = this, T = []; let x = 'z0', y = 'z1'; const v = k => +S.now.block[k].label, look = (o = {}) => { S.color('dummy', 'z0', 'z1', 'top'); paint(S, 5); paint(S, 5, {}, 'r'); for (const k in o) S.color(k, ...[o[k]].flat()); };
      S.step(); S.beat(1, 'Start', `You pay the price of every stair that you step on. Before the first stair, you’ve paid ${b(0)}.`, () => S.pin({ two_back: x, one_back: y }));
      A.forEach((p, i) => {
        const from = Math.min(v(x), v(y)), cheap = v(x) <= v(y) ? x : y; T[i] = p + from; S.step(); S.beat([2, 3], 'The cheaper way', i ? `You come from one or two stairs below: ${b(v(x))} or ${b(v(y))}. ${i === 1 ? 'You may also begin here, for 0.' : `${b(from)} is cheaper.`}` : `You may begin here. So before it, you’ve paid ${b(0)}.`, [() => look({ now: `h${i}`, a: x, b: y }), ...(v(x) === v(y) ? [] : S.sum([[x, 'a'], v(x) < v(y) ? '<' : '>', [y, 'b']], { bad: cheap === x ? 1 : 0 }))]);
        S.beat(3, 'Pay', `Then you pay the ${b(p)} of this stair: ${from} + ${p} = ${b(T[i])}.`, S.sum([[cheap, cheap === x ? 'a' : 'b'], '+', [`h${i}`, 'now'], '=', T[i]], { to: `r${i}`, then: () => { S.show(`r${i}`); S.label(`r${i}`, T[i]); S.color('now', `r${i}`); } }));
        S.beat(4, 'Step on', `Now the last two totals are ${b(v(y))} and ${b(T[i])}.`, () => { x = y; y = `r${i}`; S.pin({ two_back: x, one_back: y }); look({ now: `r${i}` }); }, .7);
      });
      S.step(); S.beat(5, 'Return', `To the top, you come from one of the last two stairs. The cheaper one costs ${b(20)}. 🎉`, S.sum([[x, 'a'], v(x) < v(y) ? '<' : '>', [y, 'b']], { first: () => look({ a: x, b: y }), bad: v(x) < v(y) ? 1 : 0, then: () => look({ done: [v(x) < v(y) ? x : y, 'top'] }) }));
    } },

  // ---------- House Robber ----------
  'lc-198': { cam: [-2.6, 4.75], high: 3.3, tilt: .03, slim: 1, pad: 76, head: 2, room: 310, pins: { before: down('lo'), best: down('hi') },
    set(S) {
      street(S, this.A = [2, 7, 9, 3, 1]); delete S.now.mark.houses; S.shelf('duel', -2.62, -.74, 1.5); S.mark('take', 'take', -2.25, 1.5); S.mark('skip', 'skip', -1.05, 1.5);
      // Two towers. How high they are shows how much money it is.
      S.row(['ta', 'tb', 'sk'], 0, 1.5, { link: 0, o: 0, w: .5 }); signs(S, ['sg'], [-1.58], 1.6); for (const k of ['ta', 'tb', 'sk']) S.now.block[k].d = .36; S.tray(`${c('take')} ${b('–')}`);
    },
    run(S) {
      const { A } = this, P = plan(A, 0, 4), TAKE = -2.25, SKIP = -1.05, low = 1.5, tall = n => Math.max(.05, n * .13); let x = 'z0', y = 'z1'; const v = k => +S.now.block[k].label, show = l => paint(S, 5, { done: l });
      S.step(); S.beat(1, 'Start', `You mustn’t take from ${b('two neighbors')}. Below, we write the best sum up to every house.`, () => S.pin({ before: x, best: y }));
      A.forEach((money, i) => {
        const was = v(x), take = was + money, skip = v(y), ok = take > skip, old = i > 1 ? P[i - 2][1] : [], X = x, Y = y; S.step();
        S.beat([2, 3], 'Take it?', `Take the ${b(money)}. The house before it is out then, so put the ${money} on top of ${c('before')}: ${was} + ${money} = ${b(take)}.`, [() => { paint(S, 5, { done: old, now: i, ...(i ? { dim: i - 1 } : {}) }); S.color('dummy', 'z0', 'z1'); S.color('a', X); }, () => S.copy('ta', X, TAKE, low, { c: 'a', h: tall(was), w: .5, label: was || '' }), () => { S.copy('tb', `h${i}`, TAKE, low + tall(was), { c: 'now', h: tall(money), w: .5 }); S.tray(val('take', take)); }]);
        S.beat(4, 'Skip it?', `Skip it. Then we just keep ${c('best')}: ${b(skip)}.`, () => { S.color('b', Y); S.copy('sk', Y, SKIP, low, { c: 'b', h: tall(skip), w: .5, label: skip || '' }); });
        S.beat(4, 'The higher one', ok ? `The tower of ${b('take')} is higher: ${take} > ${skip}. So take it, and write down the ${b(take)}.` : `The tower of ${b('skip')} is higher: ${take} < ${skip}. So skip it, and write down the ${b(skip)}.`, [() => { S.label('ta', take); S.size('ta', .5, tall(take)); S.color('now', 'ta'); S.show('tb', 0); S.label('sg', ok ? '>' : '<'); S.show('sg'); }, () => S.color('bad', ok ? 'sk' : 'ta'), () => {
          S.copy(`r${i}`, ok ? 'ta' : 'sk', i, 0, { c: 'now', h: .56, w: .8, label: Math.max(take, skip) }); for (const k of ['ta', 'sk', 'sg']) S.show(k, 0);
          S.color(X[0] === 'z' ? 'dummy' : '', X); S.color(Y[0] === 'z' ? 'dummy' : '', Y); show(P[i][1]); if (!ok) S.color('dim', `h${i}`); x = y; y = `r${i}`;
        }, () => S.pin({ before: x, best: y })]);
      });
      S.step(); S.beat(5, 'Return', `The best is ${b(12)}: 2 + 9 + 1. 🎉`, () => { S.hide(); paint(S, 5, {}, 'r'); S.color('done', 'r4'); show(P[4][1]); });
    } },

  // ---------- House Robber II ----------
  'lc-213': { cam: [-2.5, 4.7], high: 2.4, tilt: .03, slim: 1, pad: 100, head: 4, room: 290, pins: { before: down('lo'), best: down('hi') },
    ran: { 1: '2,3,4,5|1', 4: '3,4,5,6|', 5: '2,3,4,5|1' },
    set(S) { street(S, this.A = [4, 1, 2, 7, 5]); S.show('z0', 0); S.show('z1', 0); S.tray(`a round street`); },
    run(S) {
      const { A } = this; let x, y, done = ''; const v = k => +S.now.block[k].label, tray = t => S.tray(`${done}${t ? val('take', t) : ''}` || '&nbsp;');
      S.step(); S.beat(9, 'A circle', `The street is ${b('round')}. So the first and the last house are neighbors, and you can’t take both.`, () => S.color('bad', 'h0', 'h4')); S.beat(9, 'Two streets', `So we solve two normal streets: one ${b('without the last')} house, and one ${b('without the first')}.`, null, .7);
      const go = (from, to, name) => {
        const P = plan(A, from, to), out = from ? 0 : 4; range(from, to).forEach((i, n) => {
          const money = A[i]; S.step(); if (!n) S.beat(2, 'New street', `This is the street ${b(name)}. Here, it’s the same as House Robber.`, () => { x = 'z0'; y = 'z1'; range(0, 4).forEach(q => { S.show(`r${q}`, 0); S.lift(`h${q}`, 0); }); S.move('z0', from - 2, 0); S.move('z1', from - 1, 0); S.show('z0'); S.show('z1'); S.color('dummy', 'z0', 'z1'); paint(S, 5, { dim: out }); S.show(`h${out}`, 0); S.show(`h${4 - out}`); S.pin({ before: x, best: y }); tray(); });
          const take = v(x) + money, skip = v(y), ok = take > skip; S.beat([3, 4], 'Take it?', `Take the ${b(money)}, and add ${c('before')}: ${v(x)} + ${money} = ${b(take)}.`, S.sum([[x, 'a'], '+', [`h${i}`, 'now'], '=', take], { first: () => paint(S, 5, { done: n > 1 ? P[n - 2][1] : [], now: i, ...(n ? { dim: i - 1 } : {}) }), then: () => tray(take) }), .8);
          S.beat(5, ok ? 'Take' : 'Skip', ok ? `That’s more than ${b(skip)}. So ${b('take it')}.` : `Skipping it leaves ${b(skip)}, and that’s more. So ${b('skip it')}.`, [...S.sum([[`h${i}`, 'now', take], ok ? '>' : '<', [y, 'a']], { bad: ok ? 1 : 0, to: `r${i}`, then: () => { S.show(`r${i}`); S.label(`r${i}`, Math.max(take, skip)); paint(S, 5, {}, 'r'); S.color('now', `r${i}`); paint(S, 5, { done: P[n][1] }); if (!ok) S.color('dim', `h${i}`); } }), () => { x = y; y = `r${i}`; S.pin({ before: x, best: y }); }], .8);
          if (i === to) S.beat(6, 'The best here', `This street brings ${b(P[n][0])}.`, () => { done += `<span>${name}: ${b(P[n][0])}</span> `; tray(); S.color('done', `r${i}`); }, .6);
        });
      };
      go(0, 3, 'without the last'); go(1, 4, 'without the first');
      S.step(); S.beat(9, 'Return', `11 or 8? The better street brings ${b(11)}: 4 + 7. 🎉`, [...S.sum([11, '>', 8], { bad: 1 }), () => { S.hide(); S.show('h0'); S.show('h4'); paint(S, 5, { done: [0, 3] }); range(0, 4).forEach(q => S.show(`r${q}`, 0)); S.show('z0', 0); S.show('z1', 0); }]);
    } },

  // ---------- Longest Palindromic Substring ----------
  'lc-5': { cam: [-.5, 5.7], high: 1.05, tilt: .05, slim: 1, pad: 100, head: 4, room: 235, pins: { left: down('lo'), right: down('hi') },
    ran: { 1: '3,4,5,6,7,8|2', 2: '3,4,5,6,7,8,9,10|2', 3: '3,4,5,6,7,8|2,9', 5: '5,6,7,8|', 6: '5,6|', 8: '3,4,5,6,7,8|2,9', 9: '3,4,5,6,7,8|2,9', 10: '3,4,5,6,7,8|2,9', 4: '3,4,5,6,7,8|9' },
    said: { 1: [['i', '', '0'], ['left', '', '−1'], ['right', '', '1']], 2: [['best', '', 'c'], ['i', '0', '1'], ['left', '−1', '0'], ['right', '1', '2']], 3: [['i', '1', '2'], ['left', '0', '1'], ['right', '2', '3']], 4: [['j', '2', '3'], ['left', '', '1'], ['right', '', '4']], 5: [['left', '1', '0'], ['right', '4', '5']], 6: [], 8: [['i', '2', '3'], ['left', '0', '2'], ['right', '5', '4']], 9: [['i', '3', '4'], ['left', '2', '3'], ['right', '4', '5']], 10: [['i', '4', '5'], ['left', '3', '4'], ['right', '5', '6']] },
    set(S) { letters(S, this.s = [...'cabbad']); S.tray(`no palindrome yet`); },
    run(S) {
      const { s } = this, n = s.length, pins = (l, r) => S.pin({ left: l < 0 ? null : `h${l}`, right: r >= n ? null : `h${r}` }), look = (o = {}) => paint(S, n, o);
      const single = (i, end) => { S.beat([2, 3, 4], 'Middle', `The middle is the letter ${b(s[i])}.`, () => { look({ now: i }); around(S, i, i); pins(i, i); }, .8); S.beat([5, 6, 7, 8], 'One letter', `One letter is always a palindrome. So look at both of its neighbors.`, () => pins(i - 1, i + 1), .7); const red = () => look({ now: i, bad: [i - 1, i + 1].filter(q => q >= 0 && q < n) }); S.beat([5, 6], 'The same?', end, i && i < n - 1 ? S.sum([[`h${i - 1}`], '≠', [`h${i + 1}`]], { bad: [0, 1], then: red }) : red, .8); };
      S.step(); S.beat(1, 'Start', `Every palindrome has a ${b('middle')}. So we try every middle, and grow from there.`);
      S.step(); single(0, `On the left, the text ends. So it can’t grow.`);
      S.step(); S.beat([9, 10], 'Best so far', `“${b('c')}” has one letter. That’s our first one.`, () => S.tray(val('best', 'c')), .7); single(1, `The c and the b are ${b('different')}. Stop.`); S.step(); single(2, `The a and the b are ${b('different')}. Stop.`);
      S.step(); S.beat([3, 4], 'Middle', `The middle can also be a ${b('gap')}. The gaps before this one had two different letters. Here, there are two b’s.`, () => { look(); pins(2, 3); S.show('win', 0); }); S.beat([5, 6, 7, 8], 'The same?', `${b('Yes!')} So “bb” is a palindrome, and we can grow.`, [...S.sum([['h2'], '==', ['h3']], { then: () => { look({ done: [2, 3] }); around(S, 2, 3); } }), () => pins(1, 4)]);
      S.step(); S.beat([5, 6], 'The same?', `${b('Yes')}, there’s an a on both sides.`, S.sum([['h1'], '==', ['h4']], { then: () => look({ done: range(1, 4) }) })); S.beat([7, 8], 'Grow', `So now it’s “abba”. Go one step further on both sides.`, () => { around(S, 1, 4); pins(0, 5); });
      S.step(); S.beat([5, 6], 'The same?', `${b('No')}, c and d are different. So it stops growing.`, S.sum([['h0'], '≠', ['h5']], { bad: [0, 1], then: () => look({ done: range(1, 4), bad: [0, 5] }) }));
      S.step(); S.beat([9, 10], 'Best so far', `“${b('abba')}” has 4 letters, more than “c”. So it’s the new best.`, S.sum([[null, 'now', 4], '>', 1], { first: () => look({ done: range(1, 4) }), bad: 1, then: () => S.tray(val('best', 'abba')) }));
      S.step(); single(3, `The b and the a are ${b('different')}. Stop.`); S.step(); single(4, `The b and the d are ${b('different')}. Stop.`); S.step(); single(5, `On the right, the text ends. So it can’t grow.`);
      S.step(); S.beat(11, 'Return', `The longest one is ${b('“abba”')}. 🎉`, () => { S.hide(); look({ done: range(1, 4) }); around(S, 1, 4); });
    } },

  // ---------- Palindromic Substrings ----------
  'lc-647': { cam: [-.5, 3.7], high: 1.15, tilt: .06, slim: 1, pad: 100, head: 4, room: 250, pins: { left: down('lo'), right: down('hi') },
    ran: { 3: '3,4,5,6,7,8,9|', 5: '4,5,6,7,8,9|2,3', 6: '4,5,6,7,8,9|2,3' }, said: { 3: [['count', '2', '3'], ['j', '1', '2'], ['left', '0', '0'], ['right', '2', '3']] },
    set(S) { letters(S, this.s = [...'abba']); S.tray(val('count', 0)); },
    run(S) {
      const { s } = this, n = 4; let count = 0; const pins = (l, r) => S.pin({ left: l < 0 ? null : `h${l}`, right: r >= n ? null : `h${r}` });
      const found = (l, r, how) => { const w = s.slice(l, r + 1).join(''); count++; const k = count; S.beat([5, 6, 7], 'Count it', `${how} So “${b(w)}” is number ${b(k)}.`, () => { paint(S, n, { done: range(l, r) }); around(S, l, r); S.tray(val('count', k)); }); S.beat([8, 9], 'Look further', l - 1 < 0 || r + 1 >= n ? `One step further, the text ends. So this one ${b('can’t grow')}.` : `Now compare the next two letters: ${b(s[l - 1])} and ${b(s[r + 1])}. ${s[l - 1] === s[r + 1] ? 'They’re the same!' : 'They’re different, so it stops.'}`, l - 1 < 0 || r + 1 >= n ? () => pins(l - 1, r + 1) : [() => pins(l - 1, r + 1), ...S.sum([[`h${l - 1}`, ''], s[l - 1] === s[r + 1] ? '==' : '≠', [`h${r + 1}`, '']], s[l - 1] === s[r + 1] ? {} : { bad: [0, 1], then: () => S.color('bad', `h${l - 1}`, `h${r + 1}`) })], .8); };
      const middle = i => S.beat([2, 3, 4], 'Middle', `The middle is the letter ${b(s[i])} at place ${i}.`, () => { paint(S, n, { now: i }); S.show('win', 0); pins(i, i); }, .7);
      S.step(); S.beat(1, 'Start', `Every palindrome has a ${b('middle')}: a letter, or the gap between two letters. We try them all.`);
      S.step(); middle(0); found(0, 0, 'One letter is always a palindrome.'); S.step(); middle(1); found(1, 1, 'One letter always counts.');
      S.step(); S.beat([3, 4], 'Middle', `Now the ${b('gap')} between the two b’s. (The gap before it, between a and b, counts nothing: they’re different.)`, () => { paint(S, n, { now: [1, 2] }); S.show('win', 0); pins(1, 2); }, .7); found(1, 2, 'They’re the same.'); S.step(); found(0, 3, 'An a on both sides.');
      S.step(); middle(2); found(2, 2, 'One letter always counts.'); S.step(); middle(3); found(3, 3, 'One letter always counts.');
      S.step(); S.beat(10, 'Return', `There are ${b(6)} palindromes in “abba”. 🎉`, () => { S.hide(); S.show('win', 0); paint(S, n); });
    } },

  // ---------- Decode Ways ----------
  'lc-91': { cam: [-.5, 4.7], high: 3.05, tilt: .04, slim: 1, subs: 1, pad: 100, head: 4, room: 305, pins: { before: down('lo'), now: down('mid') }, ran: { 5: '9|2' },
    set(S) { const s = this.s = [2, 2, 6, 1]; S.shelf('digits', .45, 4.6, 1.3); S.shelf('ways', -.55, 4.6); S.row(s.map((_, i) => `h${i + 1}`), 1, 1.3, { link: 0, w: .82, h: .84, labels: s }); S.row(range(0, 4).map(i => `r${i}`), 0, 0, { link: 0, o: 0, w: .82, h: .6, labels: [1, '', '', '', ''] }); S.row(['pair'], 1.5, 2.2, { link: 0, o: 0, w: 1.82, h: .62, c: 'done', labels: [''] }); S.tray(val('ways', '–')); },
    run(S) {
      const { s } = this, W = [1], L = x => String.fromCharCode(64 + x), tray = w => S.tray(val('ways', w));
      S.step(); S.beat(1, 'Start', `1 is A, 2 is B, up to 26 for Z. For the ${b('empty text')}, there’s one way: do nothing.`, () => { S.show('r0'); S.color('now', 'r0'); S.pin({ now: 'r0' }); });
      s.forEach((d, j) => {
        const i = j + 1, two = j ? s[j - 1] * 10 + d : 0, ok = two >= 10 && two <= 26; let w = W[j]; S.step();
        S.beat([2, 3, 4, 5], 'One digit', `The ${b(d)} alone is ${b(L(d))}. Then the rest before it has ${b(W[j])} ${W[j] === 1 ? 'way' : 'ways'}.`, () => { S.show('pair', 0); paint(S, 5, { a: j }, 'r'); s.forEach((x, q) => { S.color('', `h${q + 1}`); S.label(`h${q + 1}`, x); }); S.color('now', `h${i}`); S.label(`h${i}`, d, L(d)); tray(w); });
        if (j) S.beat(ok ? [6, 7] : 6, 'Two digits', ok ? `${b(two)} together is ${b(L(two))}. The rest before that has ${b(W[j - 1])} ${W[j - 1] === 1 ? 'way' : 'ways'}. So ${w} + ${W[j - 1]} = ${b(w + W[j - 1])}.` : `${b(two)} together is larger than 26. There’s ${b('no letter')} for it.`, [() => { S.show('pair'); S.now.block.pair.x = j + .5; S.label('pair', two, ok ? L(two) : 'nothing'); S.color(ok ? 'now' : 'bad', 'pair'); paint(S, 5, { a: ok ? [j - 1, j] : [] }, 'r'); if (!ok) S.color('a', `r${j}`); }, ...(ok ? S.sum([[`r${j}`, 'a'], '+', [`r${j - 1}`, 'a'], '=', W[j] + W[j - 1]], { then: () => { w += W[j - 1]; tray(w); } }) : [])]);
        else S.beat(6, 'Two digits', `Before it, there’s no other digit.`, null, .5);
        S.beat(8, 'Write it down', `So up to here, there ${w === 1 ? 'is' : 'are'} ${b(w)} ${w === 1 ? 'way' : 'ways'}.`, (() => { const put = () => { W[i] = w; S.show('pair', 0); S.show(`r${i}`); S.label(`r${i}`, w); paint(S, 5, { now: i }, 'r'); }, pin = () => S.pin({ before: `r${j}`, now: `r${i}` }); return [w === W[j] ? () => { put(); S.copy(`r${i}`, `r${j}`, i, 0, { h: .6 }); } : S.land(`r${i}`, put), pin]; })(), .8);
      });
      S.step(); S.beat(9, 'Return', `There are ${b(3)} ways: BBFA, VFA and BZA. 🎉`, () => { S.hide(); paint(S, 5, { done: 4 }, 'r'); });
    } },

  // ---------- Coin Change ----------
  'lc-322': { cam: [-.5, 6.65], high: 2.85, tilt: .03, slim: 1, pad: 80, head: 4, room: 285, pins: { total: down('mid') },
    set(S) { S.shelf('coins', 1.35, 4.65, 1.95); S.shelf('fewest', -.55, 6.6); [1, 3, 4].forEach((x, j) => S.row([`c${x}`], 2 + j, 1.95, { link: 0, w: .74, h: .56, c: 'dummy', labels: [x] })); S.row(range(0, 6).map(i => `h${i}`), 0, 0, { link: 0, w: .8, h: .62, labels: [0, '∞', '∞', '∞', '∞', '∞', '∞'] }); S.color('dim', ...range(1, 6).map(i => `h${i}`)); S.mark('coins', 'coins', .85, 2.3); range(0, 6).forEach(i => S.mark(`m${i}`, `${i}`, i)); S.tray('Below: the fewest coins for every amount'); },
    run(S) {
      const F = [0], C = [1, 3, 4], look = (i, o = {}) => { paint(S, 7, { dim: range(i + 1, 6), now: i, ...o }); C.forEach(x => S.color('dummy', `c${x}`)); };
      S.step(); S.beat(1, 'Start', `For the amount 0, we need ${b(0)} coins. For all the others, we don’t know yet.`, () => look(0));
      for (let t = 1; t <= 6; t++) {
        F[t] = Infinity; S.step(); C.filter(x => x <= t).forEach((x, j) => { const w = F[t - x] + 1, better = w < F[t], old = F[t]; if (better) F[t] = w; const f = F[t]; S.beat([...(j ? [] : [2]), 3, 4, 5, 6], `Coin ${x}`, `${j ? '' : `Amount ${b(t)}. `}With a ${b(x)} as the last coin, ${t - x} ${t - x === 1 ? 'is' : 'are'} left. That’s ${F[t - x]} + 1 = ${b(w)}.${j ? better ? ` Better than ${old}!` : ` Not better than ${old}.` : ''}`, [() => { look(t); S.color('now', `c${x}`); S.pin({ total: `h${t}` }); arrows(S, [`h${t - x}`], `h${t}`); S.color('a', `h${t - x}`); }, ...S.sum([[`h${t - x}`, 'a'], '+', [`c${x}`, 'now', 1], '=', w], j ? {} : { to: `h${t}`, then: () => S.label(`h${t}`, f) }), ...(j ? S.sum([[`c${x}`, 'now', w], better ? '<' : w === old ? '==' : '>', [`h${t}`, '']], better ? { bad: 1, to: `h${t}`, then: () => S.label(`h${t}`, f) } : { bad: 0 }) : [])]); });
      }
      S.step(); S.beat(7, 'Return', `For the amount 6, we need ${b(2)} coins: 3 + 3. Always taking the largest coin would need three. 🎉`, () => { S.hide(); arrows(S, []); look(6); paint(S, 7, { done: 6 }); });
    } },

  // ---------- Maximum Product Subarray ----------
  'lc-152': { cam: [-1.8, 5.7], high: 3.85, tilt: .02, slim: 1, pad: 66, head: 24, room: 315, pins: { num: up('mid') },
    set(S) {
      const A = this.A = [2, -3, 4, -1, 0, 3]; [['nums', 3.15], ['large', 2.1], ['small', 1.05]].forEach(([id, s]) => S.shelf(id, -.55, 5.6, s)); S.shelf('three', .95, 4.05); S.row(A.map((_, i) => `h${i}`), 0, 3.15, { link: 0, w: .82, h: .54, labels: A.map(m) }); for (const [p, s] of [['l', 2.1], ['s', 1.05]]) S.row(A.map((_, i) => p + i), 0, s, { link: 0, o: 0, w: .82, h: .54, labels: A.map(() => '') });
      S.row(['o0', 'o1', 'o2'], 1.5, 0, { link: 0, o: 0, w: .86, h: .54, labels: ['', '', ''] }); S.mark('large', 'largest', -1.1, 2.45); S.mark('small', 'smallest', -1.1, 1.4); S.mark('three', 'options', .4, .35); S.tray(val('best', '–'));
    },
    run(S) {
      const { A } = this; let l = 2, s = 2, best = 2; const look = i => { paint(S, 6, { now: i }); paint(S, 6, { a: i }, 'l'); paint(S, 6, { b: i }, 's'); };
      const say = ['', `The minus turns everything around. So the 2 becomes −6.`, `Starting new with the 4 is ${b('better')} than −12.`, `The minus turns the ${b('smallest')} one, −24, into the ${b('largest')}!`, `The 0 deletes everything before it.`, `Starting new with the 3 is better than 0.`];
      S.step(); S.beat(1, 'Start', `At every place, we keep ${b('two')} products that end there: the largest and the smallest. At first, both are 2.`, () => { for (const p of ['l', 's']) { S.show(`${p}0`); S.label(`${p}0`, 2); } look(0); S.pin({ num: 'h0' }); S.tray(val('best', 2)); });
      A.slice(1).forEach((x, j) => {
        const i = j + 1, O = [x, x * l, x * s].map(v => v === 0 ? 0 : v), hi = Math.max(...O), lo = Math.min(...O), a = O.indexOf(hi), z = O.lastIndexOf(lo) === a ? O.indexOf(lo) : O.lastIndexOf(lo), [L, M] = [l, s]; S.step();
        S.beat([2, 3], 'Three options', `Begin new: ${b(m(x))}. Or go on with one of the two: ${m(x)} · ${m(L)} = ${b(m(O[1]))}, and ${m(x)} · ${m(M)} = ${b(m(O[2]))}.`, [() => { paint(S, 6, { now: i }); paint(S, 6, { a: i - 1 }, 'l'); paint(S, 6, { b: i - 1 }, 's'); S.pin({ num: `h${i}` }); O.forEach((v, q) => { S.color('', `o${q}`); S.move(`o${q}`, 1.5 + q, 0); }); }, () => S.copy('o0', `h${i}`, 1.5, 0, { h: .54, w: .86 }), ...[['l', 1], ['s', 2]].flatMap(([p, q]) => S.sum([[`h${i}`, 'now'], '·', [`${p}${i - 1}`], '=', m(O[q])], { to: `o${q}`, then: () => { S.show(`o${q}`); S.label(`o${q}`, m(O[q])); } }))]);
        S.beat(4, 'Keep two', `The largest is ${b(m(hi))}, and the smallest is ${b(m(lo))}. ${say[i]}`, [() => { S.color('b', `o${z}`); S.color('a', `o${a}`); }, () => { S.move(`o${z}`, i, 1.05); S.move(`o${a}`, i, 2.1); if (a === z) S.show(`s${i}`), S.label(`s${i}`, m(lo)); }, () => { for (const [p, v] of [['l', hi], ['s', lo]]) { S.show(p + i); S.label(p + i, m(v)); } range(0, 2).forEach(q => S.show(`o${q}`, 0)); look(i); }]); l = hi; s = lo; const P = best; best = Math.max(best, l); const B = best;
        S.beat(5, 'Best', B === hi ? `${b(B)} is the best product so far.` : `The best product stays ${b(B)}.`, S.sum([[`l${i}`, 'a'], hi > P ? '>' : hi === P ? '==' : '<', P], { bad: hi > P ? 1 : hi === P ? [] : 0, then: () => S.tray(val('best', B)) }), .8);
      });
      S.step(); S.beat(6, 'Return', `The largest product is ${b(24)} = 2 · −3 · 4 · −1. 🎉`, () => { S.hide(); paint(S, 6, { done: range(0, 3) }); paint(S, 6, { done: 3 }, 'l'); paint(S, 6, {}, 's'); });
    } },

  // ---------- Word Break ----------
  'lc-139': { cam: [-.5, 7.65], high: 2.75, tilt: .02, slim: 1, pad: 40, head: 6, room: 285, pins: {},
    ran: { 1: '3,4,5|2', 2: '3,4,5|2', 3: '3,4,5,6|2', 4: '3,4,5,6|2', 5: '3,4,5|2', 6: '3,4,5|2', 7: '3,4,5,6|2', 8: '7|' }, said: { 1: [['i', '', '1']], 2: [['i', '1', '2']], 3: [['i', '2', '3'], ['can_build[3]', 'False', 'True']], 4: [['i', '3', '4'], ['can_build[4]', 'False', 'True']], 5: [['i', '4', '5']], 6: [['i', '5', '6']], 7: [['i', '6', '7'], ['can_build[7]', 'False', 'True']] },
    set(S) {
      const s = [...'catsand'], W = this.W = ['cat', 'cats', 'and', 'sand']; S.shelf('text', .45, 7.6, 1.25); S.shelf('ticks', -.55, 7.6); S.row(s.map((_, i) => `h${i + 1}`), 1, 1.25, { link: 0, w: .84, h: .62, labels: s }); S.row(range(0, 7).map(i => `t${i}`), 0, 0, { link: 0, o: 0, w: .78, h: .5, labels: ['✓', ...s.map(() => '')] });
      W.forEach((w, j) => S.row([`w${j}`], 1 + (w.length - 1) / 2, 1.9, { link: 0, o: 0, w: w.length - .12, h: .54, labels: [w] })); S.mark('ticks', 'can we cut here?', 3.4); S.tray(`words: ${W.map(b).join(', ')}`);
    },
    run(S) {
      const { W } = this, s = 'catsand', ok = [1], look = (o = {}) => { for (let i = 0; i <= 7; i++) S.color(ok[i] === undefined ? '' : ok[i] ? 'done' : 'dim', `t${i}`); W.forEach((_, j) => S.show(`w${j}`, 0)); for (let i = 1; i <= 7; i++) S.color('', `h${i}`); for (const k in o) S.color(k, ...[o[k]].flat()); };
      const lay = (j, i, color) => { const n = W[j].length; W.forEach((_, q) => S.show(`w${q}`, 0)); S.show(`w${j}`); S.move(`w${j}`, i - (n - 1) / 2, 1.9); S.color(color, `w${j}`); };
      S.step(); S.beat(1, 'Start', `A tick (✓) says: up to here, the text can be cut into words. The ${b('empty text')} always gets one.`, () => { S.show('t0'); look(); });
      for (let i = 1; i <= 7; i++) {
        const fit = W.map((_, j) => j).filter(j => W[j].length <= i), hit = fit.find(j => s.slice(0, i).endsWith(W[j]) && ok[i - W[j].length]), part = s.slice(0, i); S.step();
        const tries = hit === undefined ? fit : fit.filter(j => j <= hit); S.beat([2, 3, 4, 5], 'Lay the words', hit === undefined ? `Which word ends right after “${part}”? ${fit.length ? `${b('None')} of them fits here.` : `They’re all ${b('too long')}.`}` : `Which word ends right after “${part}”? ${b(W[hit])} fits!${i === 7 ? ' (So does “sand”, but one is enough.)' : ''}`, tries.length ? tries.map(j => () => { look({ now: `h${i}` }); lay(j, i, j === hit ? 'done' : 'bad'); }) : () => look({ now: `h${i}` }));
        if (hit !== undefined) { const from = i - W[hit].length; ok[i] = 1; S.beat([5, 6], 'A tick before it?', `${b('Yes')}, ${from ? `after “${s.slice(0, from)}”, there’s a tick` : 'the text begins here'}. So this place gets a ${b('✓')}, too.`, [() => { S.color('now', `t${from}`); S.hop(`t${from}`); }, () => { S.show(`t${i}`); S.label(`t${i}`, '✓'); S.color('done', `t${i}`, `t${from}`); }]); }
        else { ok[i] = 0; S.beat([5], 'No cut here', `So this place gets a ${b('✗')}.`, () => { look(); S.show(`t${i}`); S.label(`t${i}`, '✗'); S.color('dim', `t${i}`); }, .7); }
      }
      S.step(); S.beat(7, 'Return', `The last place has a ✓, so the answer is ${b('True')}: cats + and. 🎉`, () => { look(); lay(1, 4, 'a'); S.show('w2'); S.move('w2', 6, 1.9); S.color('done', 'w2'); });
    } },

  // ---------- Longest Increasing Subsequence ----------
  'lc-300': { cam: [-.5, 5.7], high: 3.3, tilt: .03, slim: 1, pad: 66, head: 26, room: 300, pins: { i: up('mid'), j: up('lo') },
    ran: { 1: '3|2', 2: '3,4|2', 3: '3,4,5|2', 7: '6|2,3,4,5' }, said: { 1: [['i', '', '0']], 2: [['i', '0', '1'], ['j', '', '0']], 3: [['best[2]', '1', '2'], ['i', '1', '2'], ['j', '0', '1']] },
    set(S) { const A = this.A = [5, 2, 3, 7, 4, 6]; S.shelf('nums', -.55, 5.6, 1.2); S.shelf('best', -.55, 5.6); S.row(A.map((_, i) => `h${i}`), 0, 1.2, { link: 0, w: .82, labels: A }); A.forEach((v, i) => S.size(`h${i}`, .82, .28 + v * .22)); S.row(A.map((_, i) => `r${i}`), 0, 0, { link: 0, o: 0, w: .82, h: .56, labels: A.map(() => 1) }); S.mark('best', 'best', 2.5); },
    run(S) {
      const { A } = this, B = A.map(() => 1), n = 6;
      S.step(); S.beat(1, 'Start', `Below every number, we write the longest chain that ${b('ends there')}. Alone, every number is a chain of 1.`, () => A.forEach((_, i) => S.show(`r${i}`)));
      A.forEach((v, i) => {
        const small = range(0, i - 1).filter(j => A[j] < v); S.step(); if (!i) { S.beat([2, 3], 'Look back', `Before the ${b(v)}, there’s nobody. So its chain stays ${b(1)}.`, () => { paint(S, n, { now: 0 }); paint(S, n, { now: 0 }, 'r'); S.pin({ i: 'h0' }); }); return; }
        const top = small.reduce((x, j) => B[j] > B[x] ? j : x, small[0]), names = small.map(j => A[j]), list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0], seen = [];
        S.beat([2, 3, 4], 'Look back', small.length ? `Who’s smaller than the ${b(v)}, and stands before it? ${names.length > 1 ? 'The' : 'Only the'} ${b(list)}.` : `Nobody before the ${b(v)} is smaller. So it begins a new chain, and stays ${b(1)}.`,
          [...range(0, i - 1).flatMap(j => S.sum([[`h${j}`, 'a'], A[j] < v ? '<' : '>', [`h${i}`, 'now']], { quick: 1, bad: A[j] < v ? [] : 0, first: () => { const ok = A[j] < v; if (ok) seen.push(j); paint(S, n, { now: i, a: [...seen], ...(ok ? {} : { bad: j }) }); paint(S, n, { now: i, a: [...seen] }, 'r'); S.pin({ i: `h${i}`, j: `h${j}` }); } })), () => { S.pin({ j: null }); paint(S, n, { now: i, a: small }); paint(S, n, { now: i, a: small }, 'r'); }], 1.1);
        if (small.length) { const v1 = B[i] = B[top] + 1; S.beat(5, 'Join the best', `The longest of these chains ends at the ${b(A[top])}, with ${B[top]}. The ${v} joins it: ${B[top]} + 1 = ${b(v1)}.`, [() => { paint(S, n, { now: i, a: top }); paint(S, n, { now: i, a: top }, 'r'); }, ...S.sum([[`r${top}`, 'a'], '+', 1, '=', v1], { to: `r${i}`, then: () => S.label(`r${i}`, v1) })]); }
      });
      S.step(); S.beat(6, 'Return', `The longest chain has ${b(4)} numbers: 2, 3, 4, 6. 🎉`, () => { S.hide(); paint(S, n, { done: [1, 2, 4, 5] }); paint(S, n, { done: [1, 2, 4, 5] }, 'r'); });
    } },

  // ---------- Partition Equal Subset Sum ----------
  'lc-416': { cam: [-.5, 12.65], high: 2.6, tilt: .015, slim: 1, pad: 72, head: 4, room: 265, pins: { half: down('hi') },
    set(S) { const A = this.A = [1, 5, 3, 3]; S.shelf('nums', 3.1, 8.9, 1.55); S.shelf('sums', -.55, 12.6); S.row(A.map((_, i) => `n${i}`), 3.9, 1.55, { link: 0, w: 1.05, h: .8, gap: 1.4, labels: A }); S.row(range(0, 12).map(i => `h${i}`), 0, 0, { link: 0, w: .86, h: .74, c: 'dim', labels: range(0, 12) }); range(0, 12).forEach(i => S.row([`k${i}`], i, 0, { link: 0, o: 0, w: .86, h: .74, c: 'now', labels: [i] })); S.mark('nums', 'nums', 2.3, 2); S.tray('Green: the sums that we can reach'); },
    run(S) {
      const { A } = this, reach = [0], look = (fresh = []) => { paint(S, 13, { dim: range(0, 12), done: reach, now: fresh }); };
      S.step(); S.beat([1, 2], 'Half', `All together, that’s 12. So each group needs ${b(6)}.`, [...S.sum([['n0'], '+', ['n1'], '+', ['n2'], '+', ['n3'], '=', 12]), () => S.pin({ half: 'h6' })]); S.beat(4, 'Start', `With no number at all, we reach the ${b(0)}.`, () => look([0]));
      A.forEach((x, i) => {
        const old = [...reach], fresh = old.map(v => v + x).filter(v => !old.includes(v)).sort((p, q) => p - q); reach.push(...fresh); const now = [...reach]; S.step();
        S.beat([5, 6], `Add the ${x}`, `Every green sum may take the ${b(x)}, or not. So copy them all, and move the copies ${b(`${x} to the right`)}.`, [() => { paint(S, 13, { dim: range(0, 12), done: old }); paint(S, 4, { now: i }, 'n'); range(0, 12).forEach(q => S.show(`k${q}`, 0)); old.forEach(v => { S.now.block[`k${v}`].x = v; S.now.block[`k${v}`].z = 0; S.label(`k${v}`, v); }); }, () => old.forEach(v => { S.show(`k${v}`); S.lift(`k${v}`, .8); }), () => old.forEach(v => { S.now.block[`k${v}`].x = v + x; S.label(`k${v}`, v + x); }), () => old.forEach(v => S.lift(`k${v}`, 0))], 1);
        S.beat(6, 'New sums', `New: ${b(fresh.length > 1 ? `${fresh.slice(0, -1).join(', ')} and ${fresh.at(-1)}` : fresh[0])}.${fresh.includes(6) ? ` The ${b(6)} is there! This simple code still goes through the other numbers.` : ''}`, () => { range(0, 12).forEach(q => S.show(`k${q}`, 0)); paint(S, 13, { dim: range(0, 12).filter(q => !now.includes(q)), done: now, now: fresh }); }, .7);
      });
      S.step(); S.beat(7, 'Return', `We can reach the ${b(6)}: 1 + 5 on one side, and 3 + 3 on the other. 🎉`, () => { paint(S, 13, { dim: range(0, 12), done: reach }); paint(S, 4, { a: [0, 1], b: [2, 3] }, 'n'); });
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
