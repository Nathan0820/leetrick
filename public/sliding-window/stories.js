// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], m = v => `${v}`.replace('-', '−'), range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i), val = (n, v) => `<span>${c(n)} ${b(v)}</span>`;
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };
  // The window is a box of glass around the blocks l to r of the upper row. It's a bit deeper than they are.
  const pane = (S, s, h = .68) => S.put('win', 0, -.12, { s, h, o: 0, w: .86, d: .8, c: 'window' });
  const frame = (S, l, r) => { if (r < l) { S.show('win', 0); return; } S.show('win'); S.now.block.win.x = (l + r) / 2; S.now.block.win.w = r - l + .86; };
  // A letter falls from the upper row onto a pile. Afterwards, the pile has no holes.
  const settle = (S, ids, x, s, h) => ids.forEach((id, i) => { const u = S.now.block[id], y = s + i * h; if (u.x === x && u.s === y) return; const down = u.x === x; S.move(id, x, y, 0); if (down) u.bob = 1e-6; });

  return {
  // ---------- The basics ----------
  // On the right, the numbers in the window stand on top of each other. The board behind them is the limit.
  'basics': { cam: [-.55, 6.9], high: 3.05, tilt: .03, slim: 1, pad: 70, head: 6, room: 300, pins: { left: ['down', 'lo'], right: ['down', 'hi'] },
    set(S) {
      const U = this.U = .36, A = this.A = [2, 1, 4, 1, 1], X = this.X = 6.1; S.shelf('nums', -.55, 4.55); S.shelf('tower', 5.5, 6.7); S.shelf('limit', 5.15, 7, 6 * U);
      S.row(A.map((_, i) => `h${i}`), 0, 0, { link: 0, w: .74, labels: A }); S.row(A.map((_, i) => `k${i}`), 0, 0, { link: 0, w: .74, o: 0, labels: A }); A.forEach((v, i) => { S.size(`h${i}`, .74, v * U); S.size(`k${i}`, .74, v * U - .01); }); pane(S, 0, 1.62); S.mark('limit', 'limit 6', 4.3, 6 * U, 6 * U + .12); S.mark('tower', 'sum', X); S.tray(`${val('total', 0)} ${val('best', 0)}`);
    },
    run(S) {
      const { A, U, X } = this, n = A.length; let l = 0, total = 0, best = 0; const tray = () => { const t = `${val('total', total)} ${val('best', best)}`; return () => S.tray(t); };
      const look = r => { paint(S, n, { dim: range(0, l - 1), a: range(l, r) }); frame(S, l, r); S.pin({ left: `h${l}`, right: `h${r}` }); }, stack = r => { let s = 0; for (let i = l; i <= r; i++) { S.move(`k${i}`, X, s, 0); s += A[i] * U; } };
      const fits = () => { const t = total, ok = t <= 6; S.beat(4, 'Too much?', ok ? `The sum is ${b(t)}. That’s ${b('fine')}.` : `The sum is ${b(t)}. That’s ${b('over the limit')}!`, S.sum([[null, 'now', t], ok ? '≤' : '>', 6], { quick: 1, bad: ok ? [] : 0 })); return ok; };
      const length = r => { const w = r - l + 1, old = best; best = Math.max(best, w); const t = tray(); S.beat(7, 'How long?', w > old ? `This window has ${b(w)} ${w > 1 ? 'numbers' : 'number'}. That’s a new best!` : `This window has ${w} numbers. The best is still ${b(best)}.`, [...S.sum([[null, 'now', w], w > old ? '>' : w === old ? '==' : '<', old], { quick: 1, bad: w > old ? 1 : w === old ? [] : 0 }), t]); };
      S.step(); S.beat(1, 'Start', `The window is a frame around some neighbors. Their sum may be ${b('at most 6')}. How long can it get?`);
      A.forEach((x, r) => {
        S.step(); total += x; const t = tray(); S.beat([2, 3], `Take ${x}`, `${c('right')} moves on, and the ${b(x)} comes into the window. It also goes onto the pile.`, [() => { look(r); S.color('now', `h${r}`, `k${r}`); S.show(`k${r}`); }, () => { stack(r); t(); }, () => S.color('a', `k${r}`, `h${r}`)]);
        const ok = fits(); S.step(); if (ok) { length(r); return; }
        const i = l; total -= A[i]; l++; const u = tray(), first = l; S.beat([5, 6], `Drop ${A[i]}`, `So ${c('left')} moves on, and the ${b(A[i])} leaves. The pile gets lower.`, [() => S.color('bad', `h${i}`, `k${i}`), () => { S.show(`k${i}`, 0); l = first; look(r); stack(r); u(); }]); l = first; fits(); length(r);
      });
      S.step(); S.beat(8, 'Return', `The longest window has ${b(3)} numbers. Every number came in once, and left at most once. 🎉`, () => { S.hide(); paint(S, n, { done: range(2, 4) }); S.color('done', 'k2', 'k3', 'k4'); });
    } },

  // ---------- Two baskets ----------
  'two-baskets': { cam: [-.5, 7.55], high: 3.35, tilt: .04, slim: 1, pad: 46, head: 14, room: 310, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const A = this.A = [1, 2, 1, 3, 3, 1, 3, 2], F = this.F = { 1: '🍎', 2: '🍌', 3: '🍇' }, s = this.s = 2.25; S.shelf('trees', -.5, 7.6, s); S.shelf('kinds', .9, 6.1); S.row(A.map((_, i) => `h${i}`), 0, s, { link: 0, w: .74, labels: A.map(x => F[x]) }); S.row(A.map((_, i) => `k${i}`), 0, s, { link: 0, o: 0, w: .74, h: .46, labels: A.map(x => F[x]) }); pane(S, s); S.mark('kinds', 'only two piles are allowed', 3.5); S.tray(val('best', 0));
    },
    run(S) {
      const { A, F, s } = this, n = A.length, P = { 1: [], 2: [], 3: [] }, X = { 1: 1.7, 2: 3.5, 3: 5.3 }; let l = 0, best = 0;
      const kinds = () => Object.values(P).filter(q => q.length).length, tidy = () => { for (const x in P) settle(S, P[x], X[x], 0, .46); }, look = r => { paint(S, n, { dim: range(0, l - 1), a: range(l, r) }); frame(S, l, r); S.pin({ left: `h${l}`, right: `h${r}` }); }, fit = r => {
        const w = r - l + 1, more = w > best, old = best; best = Math.max(best, w);
        S.beat(10, 'Length', more ? `From ${c('left')} to ${c('right')}, that’s ${b(w)} ${w > 1 ? 'fruits' : 'fruit'}. A ${b('new best')}!` : `From ${c('left')} to ${c('right')}, that’s ${w} fruits. ${w === old ? 'The best is' : 'But the best is still'} ${b(best)}${w === old ? ', too' : ''}.`, S.sum([[null, more ? 'done' : 'now', w], more ? '>' : w === old ? '==' : '<', old], { bad: more || w === old ? [] : 0, then: () => S.tray(val('best', best)) }));
      };
      S.step(); S.beat(1, 'Start', `Two baskets, so at most ${b('two kinds')} of fruit. How long can the stretch get?`, null, .6);
      A.forEach((x, r) => {
        const old = P[x].length; S.step(); S.beat([2, 3], `Take ${F[x]}`, `The window takes the ${F[x]}. ${old ? 'It goes on its pile.' : `That’s ${b('a new kind')}, so it begins a new pile.`}`, [() => { look(r); S.color('now', `h${r}`); S.show(`k${r}`); }, () => { P[x].push(`k${r}`); tidy(); }]);
        const k = kinds(), many = k > 2; S.beat(4, 'Kinds?', many ? `Now there are ${b('three')} piles. That’s one too many!` : `${k > 1 ? 'Two piles' : 'One pile'}, so that’s ${b('fine')}.`, S.sum([[null, 'now', k], many ? '>' : '≤', 2], { quick: 1, bad: many ? 0 : [] }));
        while (kinds() > 2) { const y = A[l], i = l; S.step(); const last = P[y].length === 1; S.beat([4, 5, 6, 7, ...(last ? [8] : []), 9], `Drop ${F[y]}`, last ? `The ${F[y]} on the left leaves, and that was the ${b('last one')} of its kind. So this pile is gone.` : `The ${F[y]} on the left leaves. But there’s ${b('another')} ${F[y]} in the window, so the pile is still there.`, [() => S.color('bad', `h${i}`, `k${i}`), () => { S.show(`k${i}`, 0); P[y] = P[y].filter(q => q !== `k${i}`); l++; tidy(); look(r); }]); }
        // The page has no step of its own for a length that isn't new.
        if (many || r - l + 1 > best) S.step(); fit(r);
      });
      S.step(); S.beat(11, 'Return', `The longest stretch has ${b(best)} fruits. 🎉`, () => { S.hide(); paint(S, n, { done: range(2, 6) }); frame(S, 2, 6); });
    } },

  // ---------- Count by the right end ----------
  'count-by-end': { cam: [-.5, 4.6], high: 3, tilt: .045, slim: 1, pad: 46, head: 14, room: 290, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const A = this.A = [2, 5, 3, 4, 1], s = 1.75; S.shelf('nums', -.5, 4.6, s); S.shelf('answer', -.5, 4.6); S.row(A.map((_, i) => `h${i}`), 0, s, { link: 0, w: .74, labels: A }); S.row(A.map((_, i) => `t${i}`), 0, 0, { link: 0, o: 0, w: .74, labels: A.map(() => '') }); pane(S, s); S.mark('answer', 'how many end here', 2); S.tray(this.say(1, 0));
    },
    say: (p, a) => `<span>${c('product')} ${b(p)}</span> <span>${c('answer')} ${b(a)}</span>`,
    run(S) {
      const { A, say } = this, n = A.length; let l = 0, p = 1, all = 0; const look = (r, o) => { paint(S, n, { dim: range(0, l - 1), a: range(l, r), ...o }); frame(S, l, r); S.pin({ left: `h${l}`, right: `h${r}` }); }, tray = () => S.tray(say(p, all));
      S.step(); S.beat([1, 3], 'Start', `We count the subarrays whose product is ${b('below 30')}. For each number, we ask: how many end here?`, null, .6);
      A.forEach((x, r) => {
        const was = p; p *= x; const now = p; S.uncolor(...A.map((_, i) => `t${i}`)); S.step(); S.beat([4, 5], 'Take', `The window takes the ${b(x)}. The product goes from ${was} to ${b(p)}.`, S.sum([was, '×', [`h${r}`, 'now'], '=', p], { first: () => look(r, { now: r }), then: () => S.tray(say(now, all)) }));
        S.beat(6, 'Below 30?', p < 30 ? `${p} is below 30. ${b('Fine')}!` : `${p} isn’t below 30. So the window is ${b('too large')}.`, S.sum([[null, 'now', p], p < 30 ? '<' : p === 30 ? '==' : '>', 30], { quick: 1, bad: p < 30 ? [] : 0 }));
        while (p >= 30) { const y = A[l], q = p; S.step(); p /= y; const z = p; S.beat([7, 8], `Drop ${y}`, `The ${b(y)} on the left leaves, and the product falls to ${b(p)}.`, [() => S.color('bad', `h${l}`), ...S.sum([q, '/', y, '=', p], { then: () => { S.tray(say(z, all)); } }), () => { l++; look(r); }]); S.beat(6, 'Below 30?', `${p} is below 30. ${b('Fine')} again.`, S.sum([[null, 'now', p], '<', 30], { quick: 1 })); }
        const k = r - l + 1, from = l; all += k; const sum = all; S.step();
        S.beat(9, 'Count', k > 1 ? `Which ones end at the ${b(x)}? One for each start inside the window: ${b(k)}. Each of them is even smaller, so all are fine.` : `Only the ${b(x)} alone ends here. That’s ${b(1)}.`, [...range(from, r).map(i => () => { paint(S, n, { dim: range(0, from - 1), done: range(i, r), a: range(from, i - 1) }); }), () => { S.show(`t${r}`); S.size(`t${r}`, .74, .3 + k * .22); S.label(`t${r}`, k); S.color('now', `t${r}`); S.tray(say(p, sum)); }]);
      });
      S.step(); S.beat(10, 'Return', `1 + 2 + 2 + 2 + 3 = ${b(all)}. So there are ${all} of them. 🎉`, () => { S.hide(); S.show('win', 0); paint(S, n); S.color('done', ...A.map((_, i) => `t${i}`)); });
    } },

  // ---------- Exactly = at most − at most ----------
  'exactly-k': { cam: [-.5, 7.35], high: 2.95, tilt: .045, slim: 1, pad: 46, head: 12, room: 275, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const A = this.A = [1, 2, 1, 3, 1], s = 1.75; S.shelf('nums', -.5, 4.6, s); S.shelf('total', -.5, 4.6); S.shelf('both', 5.15, 6.95); S.row(A.map((_, i) => `h${i}`), 0, s, { link: 0, w: .74, labels: A }); pane(S, s);
      // Below every number: how many subarrays end there. In the end, they all go into one block on the right.
      S.row(A.map((_, i) => `t${i}`), 0, 0, { link: 0, o: 0, w: .7, labels: A.map(() => '') }); S.row(['r2', 'r1'], 5.6, 0, { link: 0, o: 0, w: .74, gap: .92, labels: ['', ''] }); S.mark('total', 'how many end here', 2); S.mark('r2', '≤ 2', 5.6); S.mark('r1', '≤ 1', 6.52); S.tray(`<span>${c('k')} ${b(2)}</span> <span>${c('total')} ${b(0)}</span>`);
    },
    run(S) {
      const { A } = this, n = A.length, tall = v => .34 + (v - 1) * .22, all = {};
      const pass = k => {
        let l = 0, total = 0; const T = [], kinds = r => new Set(A.slice(l, r + 1)).size, word = v => `${b(v)} ${v > 1 ? 'different numbers' : 'number'}`, tray = () => S.tray(`<span>${c('k')} ${b(k)}</span> <span>${c('total')} ${b(total)}</span>`), look = (r, o = {}) => { paint(S, n, { a: range(l, r), ...o }); S.pin({ left: `h${l}`, right: r < 0 ? null : `h${r}` }); frame(S, l, r); };
        S.step(); S.beat([13, 1, 2], k > 1 ? 'First count' : 'Second count', k > 1 ? `“Exactly 2” is hard to count, but “at most” is easy. So first, count the subarrays with ${b('at most 2')} different numbers.` : `Now everything again, but with ${b('at most 1')} different number.`, () => { if (k < 2) { S.color('', 'r2'); for (let i = 0; i < n; i++) S.now.block[`t${i}`].x = i; } tray(); look(-1); });
        A.forEach((x, r) => {
          const count = () => S.beat([5, 11], 'Count', r > l ? `Which ones end at this ${b(x)}? One for each start inside the window: ${b(r - l + 1)} more.` : `Only one subarray ends here: the ${b(x)} alone. So ${b(1)} more.`, [...range(l, r).map((i, j) => () => { look(r, { a: [], done: range(i, r) }); if (!j) { S.show(`t${r}`); S.color('now', `t${r}`); } S.size(`t${r}`, .7, tall(j + 1)); S.label(`t${r}`, j + 1); }), () => { T.push(r - l + 1); total += r - l + 1; tray(); look(r); S.color('', `t${r}`); }]);
          const many = kinds(r) > k; S.step(); S.beat([3, 4], 'Next', `The window takes the ${b(x)}.`, () => look(r, { now: r })); S.beat(5, 'Kinds?', many ? `Now it holds ${word(kinds(r))}. ${b('Too many')}: only ${k} ${k > 1 ? 'are' : 'is'} allowed.` : `Now it holds ${word(kinds(r))}. At most ${k} ${k > 1 ? 'are' : 'is'} allowed, so that’s ${b('fine')}.`, S.sum([[null, many ? 'a' : 'now', kinds(r)], many ? '>' : '≤', k], { bad: many ? 0 : [] }));
          if (many) { while (kinds(r) > k) { const y = A[l], i = l; l++; const ok = kinds(r) <= k; l--; S.beat([5, 6, 7, ...(ok ? [8, 9] : [8]), 10], `Drop ${y}`, ok ? `The ${b(y)} on the left leaves, and there’s no other ${y} in the window. So one kind is ${b('gone')}.` : `The ${b(y)} on the left leaves. But there’s ${b(`another ${y}`)} in the window, so it’s still too many.`, [() => look(r, { bad: i, a: range(i + 1, r) }), () => { l++; look(r); }]); } S.step(); }
          count();
        });
        all[k] = total; S.step(); S.beat(12, 'Add up', `${T.join(' + ')} = ${b(total)}. So there are ${total} subarrays with at most ${k} different ${k > 1 ? 'numbers' : 'number'}.`, [() => { S.hide(); paint(S, n); S.show('win', 0); S.color('now', ...T.map((_, i) => `t${i}`)); }, () => T.forEach((_, i) => { S.move(`t${i}`, k > 1 ? 5.6 : 6.52, 0, 0); }), () => { T.forEach((_, i) => S.show(`t${i}`, 0)); S.show(`r${k}`); S.size(`r${k}`, .74, k > 1 ? 1.2 : .6); S.label(`r${k}`, total); S.color('now', `r${k}`); }]);
      };
      pass(2); pass(1); S.step(); S.beat(13, 'Subtract', `The ${b(all[2])} also has the subarrays with only ${b('one')} kind. Take those ${all[1]} away, and exactly 2 kinds are left: ${b(all[2] - all[1])}. 🎉`, S.sum([['r2', 'a'], '−', ['r1', 'b'], '=', all[2] - all[1]], { first: () => { S.color('a', 'r2'); S.color('b', 'r1'); } }));
    } },

  // ---------- Best Time to Buy and Sell Stock ----------
  'lc-121': { cam: [-.45, 5.6], high: 3, tilt: .04, slim: 1, pad: 54, head: 16, room: 265, pins: { cheapest: ['down', 'lo'], price: up('mid') },
    set(S) {
      const A = this.A = [7, 2, 5, 1, 6, 4], U = this.U = .3; S.shelf('prices', -.5, 5.6); S.row(A.map((_, i) => `h${i}`), 0, 0, { link: 0, w: .74, labels: A }); A.forEach((p, i) => S.size(`h${i}`, .74, p * U));
      // On every bar lies a flat lid. When we sell, the lid is the profit.
      S.row(A.map((_, i) => `p${i}`), 0, 0, { link: 0, w: .74, h: .001, labels: A.map(() => '') }); A.forEach((p, i) => S.move(`p${i}`, i, p * U)); S.tray(`${c('best')} ${b(0)}`);
    },
    run(S) {
      const { A, U } = this, n = A.length; let low = 0, best = 0, best0 = 0, at = [];
      const look = now => { const o = { dim: range(0, now - 1).filter(k => k !== low), now, ...(low === now ? {} : { a: low }) }; paint(S, n, o); paint(S, n, o, 'p'); };
      const lid = (i, s, h, text) => { S.sit(`p${i}`, [i, s * U], 1e-6); S.size(`p${i}`, .74, h * U || .001); S.label(`p${i}`, text); };
      const low0 = i => range(0, i - 1).reduce((m, k) => A[k] < A[m] ? k : m, 0), whole = () => A.forEach((p, i) => { S.size(`h${i}`, .74, p * U); S.label(`h${i}`, p); lid(i, p, 0, ''); });
      const split = (i, color = 'now') => { const from = A[low]; S.size(`h${i}`, .74, from * U); S.label(`h${i}`, from); lid(i, from, A[i] - from, `+${A[i] - from}`); S.color('a', `h${i}`); S.color(color, `p${i}`); };
      S.step(); S.beat(1, 'Start', `The first price, ${b(7)}, is the ${c('cheapest')} one so far. And there’s no profit yet.`, () => { S.color('a', 'h0', 'p0'); S.pin({ cheapest: 'h0' }); });
      A.forEach((p, i) => {
        const old = A[low], lower = p < old; S.step(); S.beat(2, 'Next day', `On day ${i + 1}, the ${c('price')} is ${b(p)}.`, () => { whole(); look(i); S.pin({ price: `p${i}` }); });
        S.beat(3, 'Cheapest?', lower ? `Yes, ${p} is lower than ${old}. So ${c('cheapest')} ${b('jumps')} here: buying earlier would only cost more.` : i ? `No, ${p} isn’t lower than ${old}. So ${c('cheapest')} stays.` : `It’s the only price so far, so ${c('cheapest')} stays.`, [...(i ? S.sum([[`h${i}`, 'now', p], lower ? '<' : '>', [`h${low0(i)}`, 'a', old]], { bad: lower ? 1 : [] }) : []), () => { if (lower) low = i; look(i); S.pin({ cheapest: `h${low}` }); }]);
        const w = p - A[low], more = w > best; if (more) at = [low, i];
        S.beat(4, 'Sell today?', w ? `We paid ${A[low]} of the ${p}. So the rest is the profit: ${b(w)}. ${more ? 'That’s a new best!' : `But the best is ${best}.`}` : `Buying and selling on the same day brings ${b(0)}.`, [...(w ? [] : S.sum([[`h${i}`, 'now', p], '−', [`h${i}`, 'a', p], '=', 0], { quick: 1 })), ...(w ? S.sum([[`h${i}`, 'now', p], '−', [`h${low0(i + 1)}`, 'a', p - w], '=', w], { to: `p${i}`, then: () => split(i) }) : []), ...(w ? S.sum([[null, 'now', w], more ? '>' : '<', best0], { bad: more ? 1 : 0 }) : []), () => { if (more) best = w; S.tray(`${c('best')} ${b(best)}`); }]); if (more) best0 = w;
      });
      S.step(); S.beat(5, 'Return', `Buy at ${b(A[at[0]])}, and sell at ${b(A[at[1]])}. The best profit is ${b(best)}. 🎉`, () => { S.hide(); whole(); low = at[0]; paint(S, n, { a: low }); paint(S, n, { a: low }, 'p'); split(at[1], 'done'); });
    } },

  // ---------- Longest Substring Without Repeating Characters ----------
  'lc-3': { cam: [-.55, 6.6], high: 3, tilt: .05, slim: 1, pad: 40, head: 12, room: 265, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const T = this.T = [...'abcbade']; S.shelf('s', -.55, 6.65, 1.5); S.shelf('inside', 1, 5.95); S.row(T.map((_, i) => `h${i}`), 0, 1.5, { link: 0, labels: T }); S.row(T.map((_, i) => `k${i}`), 0, 1.5, { link: 0, o: 0, w: .56, h: .5, labels: T }); pane(S, 1.5);
      // Every letter has its own place in the set.
      S.row(['ask'], 1, 0, { link: 0, o: 0, w: .56, h: .5, c: 'glass', labels: [''] }); [...'abcde'].forEach((x, i) => S.mark(`m${x}`, x, 1.45 + i)); S.mark('inside', 'inside', .3, .3); S.tray(`${c('best')} ${b(0)}`);
    },
    run(S) {
      const { T } = this, n = T.length, at = x => 1.45 + 'abcde'.indexOf(x); let l = 0, best = 0, end = -1;
      const look = r => { paint(S, n, { dim: range(0, l - 1), ...(r === undefined ? {} : { now: r }) }); for (const i of range(l, end)) S.color('a', `k${i}`); S.pin({ left: `h${l}`, right: r === undefined ? null : `h${r}` }); frame(S, l, end); };
      const next = r => S.beat(2, 'Next letter', `The ${b(T[r])} comes.`, () => look(r));
      const drop = (r, again) => { const old = l + T.slice(l, r).indexOf(T[r]), gone = l; S.beat(3, again ? 'Still inside?' : 'Inside?', `${b('Yes')}, the place of the ${T[r]} is ${again ? 'still ' : ''}taken. Two of them aren’t allowed.`, S.sum([[`h${r}`, 'now'], '==', [`k${old}`, 'a']], { bad: 1, then: () => S.color('bad', `k${old}`, `h${old}`) })); S.beat([4, 5], 'Shrink', `So the ${b(T[gone])} on the left goes out, and ${c('left')} moves.${gone === old ? ' Now the place is free!' : ''}`, [() => S.show(`k${gone}`, 0), () => { l++; look(r); }]); };
      const add = (r, again) => {
        S.beat(3, again ? 'Still inside?' : 'Inside?', `${b('No')}, the place of the ${T[r]} is free.`, () => { S.show('ask'); S.move('ask', at(T[r]), 0); }, .7); S.beat(6, 'Add', `So the ${T[r]} goes in, and the window ${b('stretches')}.`, [() => { S.show(`k${r}`); S.color('now', `k${r}`); }, () => { S.show('ask', 0); S.move(`k${r}`, at(T[r]), 0); end = r; look(r); }]);
        const size = r - l + 1, more = size > best; S.beat(7, 'Best?', more ? `The window has ${b(size)} ${size > 1 ? 'letters' : 'letter'}. That’s a new best!` : `The window has ${size} letters. The best is still ${b(best)}.`, S.sum([[null, 'now', size], more ? '>' : size === best ? '==' : '<', best], { bad: more ? 1 : size === best ? [] : 0, then: () => { if (more) best = size; S.tray(`${c('best')} ${b(best)}`); } }), .7);
      };
      S.step(); S.beat(1, 'Start', `The window is empty. Below, every letter has its ${b('own place')}. So we see at once if it’s inside.`, () => look());
      for (let r = 0; r < n; r++) { let again = false; S.step(); next(r); while (T.slice(l, r).includes(T[r])) { drop(r, again); again = true; S.step(); } add(r, again); }
      S.step(); S.beat(8, 'Return', `The longest piece is “cbade”, with ${b(5)} letters. 🎉`, () => { S.hide(); paint(S, n, { done: range(l, 6), dim: range(0, l - 1) }); S.color('done', ...range(l, 6).map(i => `k${i}`)); });
    } },
  'lc-3/wrong': { cam: [-.55, 5.05], high: 3, tilt: .05, slim: 1, pad: 40, head: 12, room: 265, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const T = this.T = [...'abcbd']; S.shelf('s', -.55, 4.65, 1.5); S.shelf('inside', 1, 5); S.row(T.map((_, i) => `h${i}`), 0, 1.5, { link: 0, labels: T }); S.row(T.map((_, i) => `k${i}`), 0, 1.5, { link: 0, o: 0, w: .56, h: .5, labels: T }); pane(S, 1.5);
      [...'abcd'].forEach((x, i) => S.mark(`m${x}`, x, 1.45 + i)); S.mark('inside', 'inside', .3, .3); S.tray(`${c('best')} ${b(0)}`);
    },
    run(S) {
      const { T } = this, at = x => 1.45 + 'abcd'.indexOf(x); let l = 0, best = 0, end = -1, twice = false;
      const look = r => { paint(S, 5, { dim: range(0, l - 1), ...(r === undefined ? {} : { now: r }), ...(twice ? { bad: [1, 3] } : {}) }); for (let i = 0; i < 5; i++) S.color(twice && i === 1 ? 'bad' : 'a', `k${i}`); S.pin({ left: `h${l}`, right: r === undefined ? null : `h${r}` }); frame(S, l, end); };
      const add = r => [() => { look(r); S.show(`k${r}`); S.color('now', `k${r}`); }, () => { S.move(`k${r}`, at(T[r]), 0); end = r; look(r); }], out = r => [() => S.show(`k${l}`, 0), () => { l++; look(r); }];
      const count = (size, more) => S.sum([[null, 'now', size], more ? '>' : '==', best], { bad: more ? 1 : [], then: () => { if (more) best = size; S.tray(`${c('best')} ${b(best)}`); } });
      S.step(); S.beat(1, 'Start', `The window is empty. Below, every letter has its ${b('own place')}.`, () => look());
      S.step(); for (const r of [0, 1, 2]) S.beat([2, 3, 6, 7], `Add ${T[r]}`, `The ${b(T[r])} is new, so it goes in. The window has ${b(r + 1)} ${r ? 'letters' : 'letter'} now.`, [...add(r), () => { best = r + 1; S.tray(`${c('best')} ${b(best)}`); }]);
      S.step(); S.beat(2, 'Next', `The ${b('second b')} comes.`, () => look(3));
      S.beat(3, 'Inside?', `${b('Yes')}, the place of the b is taken. Two of them aren’t allowed.`, S.sum([['h3', 'now'], '==', ['k1', 'a']], { bad: 1, then: () => S.color('bad', 'k1', 'h1') }));
      S.beat([4, 5], 'Shrink', `Here’s the mistake: only ${b('one letter')} goes out, and that’s the a. The b is still inside!`, [...out(3), () => S.color('bad', 'k1', 'h1')]);
      S.beat(6, 'Add', `The code doesn’t ask again. In the set, the place is taken, so ${b('nothing changes')} there. But the window stretches.`, [() => { S.show('k3'); S.color('now', 'k3'); }, () => S.move('k3', at('b'), .62), () => { S.show('k3', 0); end = 3; twice = true; look(3); }]);
      S.beat(7, 'Best?', `The code counts “bcb” as ${b(3)} letters. The best is 3 too, so nobody notices.`, count(3));
      S.step(); S.beat([2, 3, 6], 'Add d', `The ${b('d')} is new, so it goes in.`, add(4));
      S.beat(7, 'Best?', `The code counts ${b(4)} letters, a new best. But look at the window: “bcbd” has ${b('two b’s')}!`, count(4, 1));
      S.step(); S.beat(8, 'Return', `The code returns ${b(4)}. But the longest piece without a repeat has ${b(3)} letters. There was no error. 💥`, S.sum([[null, 'bad', 4], '≠', [null, 'done', 3]], { first: () => { S.hide(); S.tray(`<span>returned ${b(4)}</span> <span>right answer ${b(3)}</span>`); } }));
      S.step(); S.beat([], 'Rewind', `Let’s go back to the ${b('second b')}. The window is “abc”, and the b is already inside.`, () => { l = 0; end = 2; twice = false; S.show('k0'); S.show('k4', 0); S.move('k3', 3, 1.5); S.move('k4', 4, 1.5); look(3); S.color('bad', 'k1', 'h1'); S.tray(`${c('best')} ${b(3)}`); });
      S.beat([], 'Shrink', `The a goes out, like before.`, [...out(3), () => S.color('bad', 'k1', 'h1')]);
      S.beat([], 'Ask again', `Now ${c('while')} asks again: is the b still inside? ${b('Yes!')}`, S.sum([['h3', 'now'], '==', ['k1', 'a']], { bad: 1 }));
      S.beat([], 'Shrink again', `So the first b goes out too. Now its place is ${b('free')}.`, out(3));
      S.step(); S.beat([], 'Add b', `The second b goes in. The window is “cb”, and every letter is there ${b('once')}.`, add(3));
      S.beat([], 'Add d', `With the d, it’s “cbd”: ${b('3 letters')}, and 3 places are taken. So the right answer is ${b(3)}. 🎉`, [...add(4), () => { S.color('done', 'h2', 'h3', 'h4', 'k2', 'k3', 'k4'); }]);
    } },

  // ---------- Longest Repeating Character Replacement ----------
  'lc-424': { phone: { air: .55 }, cam: [-.55, 6.6], high: 3.2, tilt: .05, slim: 1, pad: 40, head: 12, room: 275, pins: { l: up('lo'), r: up('hi') }, ran: { 1: '4,5,6,9|3', 2: '4,5,6,9|3', 3: '4,5,6,9|3', 4: '4,5,6,9|3', 5: '4,5,6|3', 6: '7,8,6,9|', 7: '4,5,6|3', 8: '7,8,6,9|', 9: '4,5,6|3', 10: '7,8,6,9|' },
    set(S) {
      const T = this.T = [...'ABAABBB']; this.H = .38; S.shelf('s', -.55, 6.65, 1.75); S.shelf('window', -.3, 2.3); S.shelf('most', 3.1, 4.3); S.shelf('res', 5.1, 6.3); S.row(T.map((_, i) => `h${i}`), 0, 1.75, { link: 0, labels: T }); S.row(T.map((_, i) => `k${i}`), 0, 1.75, { link: 0, o: 0, h: this.H, labels: T }); pane(S, 1.75);
      S.row(['most'], 3.7, 0, { link: 0, h: .06, c: 'dummy', labels: [''] }); S.row(['res'], 5.7, 0, { link: 0, c: 'dummy', labels: [0] }); S.mark('A', 'A', .3); S.mark('B', 'B', 1.6); S.mark('most', 'most', 3.7); S.mark('res', 'res', 5.7); S.tray(`${c('k')} ${b(1)}`);
    },
    run(S) {
      const { T, H } = this, n = T.length, pile = { A: [], B: [] }, X = { A: .3, B: 1.6 }; let l = 0, most = 0, best = 0; const all = () => { for (const x in pile) settle(S, pile[x], X[x], 0, H); };
      const look = (r, o = {}) => { paint(S, n, { dim: range(0, l - 1), ...(r < 0 ? {} : { now: r }), ...o }); for (const x in pile) S.color('a', ...pile[x]); S.pin({ l: `h${l}`, r: r < 0 ? null : `h${r}` }); frame(S, l, r); }, tray = (size, change) => S.tray(`<span>${size} − ${most} = ${b(change)} to change</span> <span>${c('k')} ${b(1)}</span>`);
      const compare = r => { const size = r - l + 1, old = best, more = size > old; best = Math.max(best, size); S.beat(9, 'Best?', more ? `This window is fine, and it has ${b(size)} ${size > 1 ? 'letters' : 'letter'}. That’s a ${b('new best')}.` : `The window is fine now. But ${b(size)} letters are no new best, so ${c('res')} stays.`, S.sum([[null, 'a', size], more ? '>' : '==', ['res', 'dummy', old]], more ? { first: () => S.color('dummy', 'most'), bad: 1, to: 'res', then: () => { S.label('res', size); S.color('done', 'res'); } } : { first: () => S.color('dummy', 'most') }), .7); };
      S.step(); S.beat(1, 'Count', `${c('window')} counts the letters. Each kind of letter gets a ${b('pile')}, and its height is the count.`, null, .5); S.beat(2, 'Start', `${c('most')} will be as high as the highest pile, and ${c('res')} is the best length. ${c('k')} says that we may change ${b('one')} letter.`, () => look(-1));
      for (let r = 0; r < n; r++) {
        const x = T[r]; S.step(); S.beat(3, 'Next', `The window stretches over the next letter, ${b(x)}.`, () => { look(r); S.color('dummy', 'most', 'res'); S.tray(`${c('k')} ${b(1)}`); });
        const h = pile[x].length + 1, was = most, higher = h > was; S.beat(4, 'Count', `It goes on the pile of the ${x}s. Now that’s ${b(h)}.`, [() => { S.show(`k${r}`); S.color('now', `k${r}`); }, () => { pile[x].push(`k${r}`); all(); }]);
        S.beat(5, 'Most?', higher ? `That’s higher than before, so ${c('most')} grows to ${b(h)}.` : `${c('most')} stays at ${b(most)}.`, [...S.sum([[`k${r}`, 'now', h], higher ? '>' : h === was ? '==' : '<', [null, 'dummy', was]], { quick: 1, bad: higher ? 1 : [] }), ...(higher ? [() => { most = h; S.size('most', .62, h * H); S.label('most', h); }] : [])], .7);
        const size = r - l + 1, change = size - most, common = pile.A.length === most ? 'A' : 'B', other = range(l, r).filter(i => T[i] !== common), bad = change > 1;
        S.beat(6, 'Too many?', b(bad ? 'Yes' : 'No') + (bad ? `, we’d have to change ${change} letters, but only one is allowed.` : change ? `. We only have to change the ${T[other[0]]}, and that’s allowed.` : '. There’s nothing to change.'), [() => { look(r, { [bad ? 'bad' : 'b']: other }); tray(size, change); }, ...S.sum([[null, 'a', size], '−', ['most', 'dummy'], '=', change]), ...S.sum([[null, 'now', change], bad ? '>' : '≤', 1], { quick: 1, bad: bad ? 0 : [] })]);
        if (!bad) { compare(r); continue; }
        const gone = T[l], left = l; S.step(); S.beat(7, 'Take out', `So the ${b(gone)} on the left goes out. Its pile gets lower.`, [() => { look(r); frame(S, left, r); S.color('bad', `h${left}`, `k${left}`); }, () => { S.show(`k${left}`, 0); pile[gone].shift(); all(); }]);
        S.beat(8, 'Move l', `${c('l')} moves on, so the window has 4 letters again.`, () => { l++; look(r); tray(r - l + 1, r - l + 1 - most); });
        if (left === 0) S.beat(6, 'Most stays', `Why isn’t ${c('most')} lowered to 2? Because only a pile ${b('higher than 3')} could give us a longer window.`, () => S.color('now', 'most'));
        else S.beat(6, 'Fine now?', `${b('Yes')}. 4 − 3 = 1, and one change is allowed. So the loop ends.`, S.sum([[null, 'now', 1], '≤', 1], { quick: 1 }));
        compare(r);
      }
      S.step(); S.beat(10, 'Return', `${c('res')} is ${b(4)}. The last window is that long, too: change its A, and you get BBBB. 🎉`, () => { S.hide(); S.tray(''); paint(S, n, { done: range(l, 6), dim: range(0, l - 1) }); S.color('done', 'res'); S.color('dummy', 'most'); });
    } },

  // ---------- Permutation in String ----------
  'lc-567': { cam: [-.5, 6.15], high: 3.25, tilt: .05, slim: 1, pad: 40, head: 12, room: 270, pins: { right: up('hi') },
    set(S) {
      const T = this.T = [...'cbdbaa']; S.shelf('s2', -.05, 5.95, 1.75); S.shelf('need', -.5, 1.5); S.shelf('window', 2.2, 6.2); S.row(T.map((_, i) => `h${i}`), .5, 1.75, { link: 0, labels: T }); S.row(T.map((_, i) => `k${i}`), .5, 1.75, { link: 0, o: 0, h: .5, labels: T }); pane(S, 1.75);
      S.row(['n0', 'n1'], 0, 0, { link: 0, o: 0, h: .5, c: 'dummy', labels: ['a', 'b'] }); S.mark('need', 'need', .5); S.mark('window', 'window', 4.2);
    },
    run(S) {
      const { T } = this, n = T.length, pile = { a: [], b: [], c: [], d: [] }, X = x => 2.7 + 'abcd'.indexOf(x); let l = 0, r = 1; const all = () => { for (const x in pile) settle(S, pile[x], X(x), 0, .5); };
      const look = (o = {}) => { paint(S, n, { dim: range(0, l - 1), ...o }); for (const x in pile) S.color('a', ...pile[x]); frame(S, l + .5, r + .5); }, fall = (...is) => [() => is.forEach(i => { S.show(`k${i}`); S.color('now', `k${i}`); }), () => { is.forEach(i => pile[T[i]].push(`k${i}`)); all(); }];
      S.step(); S.beat(1, 'Count', `We need one ${b('a')} and one ${b('b')}. So every window has ${b(2)} letters.`, () => { S.show('n0'); S.show('n1'); }); S.beat(2, 'First window', `The first window is “cb”. Its letters go to ${b('their places')}: a, b, c, d.`, [() => look({ now: [0, 1] }), ...fall(0, 1)]);
      const odd = ['the a is missing, and the c is one too many', 'the a is missing, and the d is one too many', 'the a is still missing, and the d is one too many'];
      for (const s of [0, 1, 2]) {
        S.step(); S.beat(3, 'Next', `${c('right')} stands at the letter ${b('after')} the window.`, () => { look(); S.pin({ right: `h${r + 1}` }); }); S.beat(4, 'The same?', `${b('No')}, ${odd[s]}.`, [...S.sum([['n0', 'dummy'], ',', ['n1', 'dummy'], '≠', [`h${l}`, 'a'], ',', [`h${r}`, 'a']], { bad: [0, s === 1 ? 3 : 2] }), () => { S.color('bad', 'n0', ...(s < 2 ? pile['cd'[s]] : pile.d)); }]);
        const came = T[r + 1], went = T[l]; S.beat([6, 7], 'One in', `The ${b(came)} comes in on the right.`, [() => { S.color('dummy', 'n0'); r++; look({ now: r }); }, ...fall(r + 1)]);
        S.beat(8, 'One out', `And the ${b(went)} on the left goes out.${came === went ? ' So there’s one b, as before.' : ''}`, [() => { S.show(pile[went][0], 0); S.color('dim', `h${l}`); }, () => { pile[went].shift(); l++; all(); look(); }]);
      }
      S.step(); S.beat(3, 'Next', `${c('right')} stands after the window again.`, () => S.pin({ right: `h${r + 1}` })); S.beat(4, 'The same?', `${b('Yes!')} One a and one b, exactly what we need.`, [...S.sum([['n0', 'dummy'], ',', ['n1', 'dummy'], '==', [`h${r}`, 'a'], ',', [`h${l}`, 'a']]), () => { S.color('done', 'n0', 'n1', ...pile.a, ...pile.b, `h${l}`, `h${r}`); }]); S.beat(5, 'Return', `So “ba” is a shuffled “ab”. We always changed only ${b('two counts')}. 🎉`, () => S.hide());
    } },

  // ---------- Judge the outside ----------
  'look-outside': { cam: [-.55, 7.6], high: 3.4, tilt: .045, slim: 1, pad: 40, head: 12, room: 285, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const T = this.T = [...'WWEQRQQW'], P = this.P = .44, s = 2.05; S.shelf('s', -.55, 7.65, s); S.shelf('outside', 1.4, 5.6); S.row(T.map((_, i) => `h${i}`), 0, s, { link: 0, w: .74, labels: T }); pane(S, s);
      // The letters outside of the window stand in piles. The one that leaves first is on top. The box of glass is as high as the limit.
      const K = this.K = { Q: [], W: [], E: [], R: [] }; T.forEach((x, i) => K[x].unshift(i)); [...'QWER'].forEach((x, j) => { K[x].forEach((i, y) => S.row([`p${i}`], 2 + j, y * P, { link: 0, w: .6, h: .4, labels: [x] })); S.mark(x, x, 2 + j); });
      S.put('lim', 3.5, -.12, { h: 2 * P, w: 3.86, d: .8, c: 'window' }); S.tray(`<span>${c('limit')} ${b(2)}</span> <span>${c('best')} ${b(8)}</span>`);
    },
    run(S) {
      const { T, P, K } = this, n = T.length, col = x => 2 + 'QWER'.indexOf(x), pile = Object.fromEntries(Object.entries(K).map(([x, l]) => [x, [...l]])); let l = 0, best = 8; const over = () => 'QWER'.split('').filter(x => pile[x].length > 2);
      const heaps = () => { for (const x in pile) { pile[x].forEach((i, y) => S.color(y > 1 ? 'bad' : '', `p${i}`)); settle(S, pile[x].map(i => `p${i}`), col(x), 0, P); } }, look = (r, o = {}) => { paint(S, n, { a: range(l, r), ...o }); S.pin({ left: `h${l}`, right: r < 0 ? null : `h${r}` }); frame(S, l, r); };
      const judge = () => { const v = over(); return v.length ? `${b('No')}, outside, there are still three ${v.map(x => b(`${x}s`)).join(' and three ')}. That’s too many.` : `${b('Yes')}, outside, no letter is there more than two times. This window works!`; };
      S.step(); S.beat(3, 'Count', `Eight letters, so each should be there ${b('two times')}. The glass box shows this limit. W and Q stick out.`, heaps); S.beat(4, 'Start', `The window is empty, so all letters are ${b('outside')}. The worst case is to replace all 8.`, () => look(-1));
      for (let r = 0; r < n; r++) {
        const x = T[r]; S.step(); S.beat(5, 'Next letter', `The window stretches over the ${b(x)}. We may replace what’s inside.`, () => look(r, { now: r })); S.beat(6, 'Off its pile', `So this ${x} isn’t outside anymore. It leaves its pile.`, [() => { S.lift(`p${r}`, .3); S.color('now', `p${r}`); }, () => { S.show(`p${r}`, 0); pile[x] = pile[x].filter(i => i !== r); heaps(); }]);
        S.beat([7, 8], 'Outside fine?', judge(), over().length || pile[x].length > 3 ? () => look(r) : () => look(r, over().length ? {} : { done: range(l, r), a: [] }));
        for (let go = !over().length; go; go = !over().length) {
          const size = r - l + 1, more = size < best, old = best, y = T[l], i = l; if (more) best = size; S.step();
          S.beat(9, more ? 'New best' : 'Best?', more ? `Only these ${b(size)} letters have to be replaced. That’s less than ${old}, so it’s the new ${c('best')}.` : `This window has ${b(size)} letters. The ${c('best')} one ${size === old ? 'has just as many' : `only has ${old}`}.`, S.sum([[null, 'now', size], more ? '<' : size === old ? '==' : '>', old], { bad: more ? 1 : size === old ? [] : 0, then: () => { if (more) S.tray(`<span>${c('limit')} ${b(2)}</span> <span>${c('best')} ${b(size)}</span>`); } })); pile[y] = [...pile[y], i]; const h = pile[y].length;
          S.beat(10, 'Give it back', `Can it be shorter? The ${b(y)} on the left goes back to its pile. ${h > 2 ? `Now there are ${b('three')}, and that’s too many.` : 'It still fits into the glass box.'}`, [() => { S.color('bad', `h${i}`); Object.assign(S.now.block[`p${i}`], { x: i, s: 2.05, z: 0 }); S.show(`p${i}`); S.color('now', `p${i}`); }, () => heapsAt(y, i, h)]);
          S.beat(11, 'Move left', h > 2 ? `${c('left')} moves on. This window ${b('doesn’t work')} anymore, so it has to stretch again.` : `${c('left')} moves on. This window ${b('still works')}, so we’ll try an even shorter one.`, () => { l = i + 1; look(r, h > 2 ? {} : { done: range(l, r), a: [] }); });
        }
      }
      function heapsAt(y, i, h) { S.move(`p${i}`, col(y), (h - 1) * P, 0); S.color(h > 2 ? 'bad' : '', `p${i}`); }
      S.step(); S.beat(12, 'Return', `It’s enough to replace ${b(best)} letters. If QW becomes ER, every letter is there two times. 🎉`, () => { S.hide(); paint(S, n, { done: [6, 7] }); l = 6; frame(S, 6, 7); });
    } },

  // ---------- Minimum Window Substring ----------
  'lc-76': { cam: [-.55, 7.6], high: 3.3, tilt: .045, slim: 1, pad: 40, head: 12, room: 275, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const T = this.T = [...'adobecba'], P = this.P = .3; S.shelf('s', -.55, 7.65, 1.8); S.shelf('need', -.55, 2.6); S.shelf('best', 3.35, 7.65); S.row(T.map((_, i) => `h${i}`), 0, 1.8, { link: 0, labels: T }); S.row(T.map((_, i) => `e${i}`), 0, 1.8, { link: 0, o: 0, w: .54, h: .5, c: 'done', labels: T }); S.row(T.map((_, i) => `k${i}`), 0, 1.8, { link: 0, o: 0, w: .56, h: .46, labels: T }); pane(S, 1.8);
      // The plates: how many of each letter we still need. The letters fall on them.
      S.row(['na', 'nb', 'nc'], 0, 0, { link: 0, w: .8, h: P, c: 'dummy', labels: [1, 1, 1] }); [...'abc'].forEach((x, i) => S.mark(x, x, i)); S.mark('best', 'best', 5.5); S.tray(`${c('missing')} ${b(3)}`);
    },
    run(S) {
      const { T, P } = this, n = T.length, pile = { a: [], b: [], c: [] }, need = { a: 1, b: 1, c: 1 }; let l = 0, missing = 3, best = null; const all = () => { for (const x in pile) settle(S, pile[x], 'abc'.indexOf(x), P, .46); };
      const look = (r, o = {}) => { paint(S, n, { dim: range(0, l - 1), ...(r < 0 ? {} : { now: r }), ...o }); S.pin({ left: `h${l}`, right: r < 0 ? null : `h${r}` }); frame(S, l, r); };
      const plates = () => { for (const x in need) { S.label(`n${x}`, m(need[x])); S.color(need[x] > 0 ? 'dummy' : '', `n${x}`); S.color('a', ...pile[x]); } S.tray(`${c('missing')} ${b(missing)}`); };
      S.step(); S.beat(1, 'Count', `We need one a, one b and one c. The plates show ${b('how many we still need')}, so ${b(3)} letters are ${c('missing')}.`, null, .5); S.beat(2, 'Start', `The window is empty, and there’s no ${c('best')} yet.`, () => look(-1));
      for (let r = 0; r < n; r++) {
        const x = T[r], mine = x in need, want = mine && need[x] > 0; S.step(); S.beat(3, 'Next letter', `The window stretches over the ${b(x)}.`, () => look(r)); if (want) missing--; const left = missing;
        const fall = () => { need[x]--; pile[x].push(`k${r}`); all(); plates(); };
        if (mine) S.beat(want ? [4, 5, 6] : [4, 6], want ? 'Needed' : 'One too many', want ? `We need it, so it falls on its plate. ${left ? `${b(left)} ${left > 1 ? 'are' : 'is'} still missing.` : `Now ${b('nothing is missing')}!`}` : `We already have a ${x}. So its plate shows ${b('−1')}: we could ${b('do without')} one of them.`, [() => { S.show(`k${r}`); S.color('now', `k${r}`); }, fall]);
        else S.beat([4, 6], 'Not needed', `There’s no plate for the ${x}, because we don’t need it. It may stay.`, () => S.color('dim', `h${r}`), .6);
        while (!missing) {
          const y = T[l], own = y in need, from = l, size = r - l + 1, old = best && best[1] - best[0] + 1, more = !best || size < old, word = T.slice(l, r + 1).join(''); S.step(); S.beat(7, 'Valid', `“${word}” has ${b('everything we need')}. Can it be shorter?`, () => look(r, { a: range(l, r).filter(i => T[i] in need), now: [] }));
          S.beat(more ? [8, 9, 10] : [8, 9], more ? 'New best' : 'Best?', more ? `It has ${b(size)} letters${old ? `, and that’s less than ${old}` : ''}. So it’s the ${old ? 'new ' : 'first '}${c('best')}.` : size === old ? `It has ${b(size)} letters, just like the best one. So the best one stays.` : `It has ${size} letters, but the best one only has ${b(old)}.`, [...(old ? S.sum([[null, 'now', size], more ? '<' : size === old ? '==' : '>', old], { bad: more ? 1 : size === old ? [] : 0 }) : []), ...(more ? [() => range(from, r).forEach(i => S.show(`e${i}`)), () => { range(0, n - 1).forEach(i => { if (i < from || i > r) { S.show(`e${i}`, 0); } else { S.move(`e${i}`, 3.8 + (i - from) * .68, 0); } }); }] : [])], more ? 1 : .8); if (more) best = [l, r];
          const lost = own && need[y] === 0; S.beat(lost ? [11, 12, 13] : [11, 12], 'Give it back', own ? (lost ? `The ${b(y)} on the left goes out, and now it’s ${b('missing')}.` : `The ${b(y)} on the left goes out. We had ${b('one too many')}, so nothing is missing.`) : `The ${b(y)} on the left goes out. We don’t need it, so nothing is missing.`, [() => { S.color('bad', `h${from}`); if (own) S.color('bad', pile[y][0]); }, ...(own ? [() => S.show(pile[y][0], 0), () => { need[y]++; pile[y].shift(); if (lost) missing = 1; all(); plates(); }] : [])]);
          S.beat(14, 'Move left', lost ? `The window isn’t valid anymore. So ${b('stretch')} it again.` : `The window is still valid, so go on ${b('shrinking')}.`, () => { l++; look(r, { now: [] }); }); if (lost) break;
        }
      }
      S.step(); S.beat(15, 'Return', `The shortest valid piece is ${b('cba')}. 🎉`, () => { S.hide(); paint(S, n, { done: [5, 6, 7], dim: range(0, 4) }); frame(S, 5, 7); });
    } },

  // ---------- Sliding Window Maximum ----------
  'lc-239': { cam: [-.55, 6], high: 3.4, tilt: .05, slim: 1, pad: 40, head: 12, room: 280, pins: { i: up('mid') },
    set(S) {
      const A = this.A = [5, 3, 1, 2, 6, 4], U = this.U = .15; S.shelf('nums', -.55, 5.75, 1.86); S.shelf('candidates', -.5, 2.5); S.shelf('result', 3.05, 6.05); for (const p of 'hk') { S.row(A.map((_, i) => p + i), 0, 1.86, { link: 0, o: p === 'h' ? 1 : 0, labels: A }); A.forEach((v, i) => S.size(p + i, .62, .1 + v * U)); } pane(S, 1.86, 1.08);
      S.row(['r0', 'r1', 'r2', 'r3'], 0, 0, { link: 0, o: 0, w: .56, h: .5, c: 'done', labels: [5, 3, 6, 6] }); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i, 1.86)); S.mark('candidates', 'candidates', 1); S.mark('result', 'result', 4.55);
    },
    run(S) {
      const { A } = this, n = A.length, line = []; let done = 0; const all = () => line.forEach((j, k) => { const u = S.now.block[`k${j}`], x = k * .9 + .1, slide = u.s === 0; S.move(`k${j}`, x, 0, 0); if (slide) u.bob = 1e-6; });
      const look = i => { paint(S, n, { dim: range(0, i - 3), now: i }); for (const j of line) S.color('a', `k${j}`); S.pin({ i: `h${i}` }); frame(S, Math.max(0, i - 2), i); }, list = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and the ${l.at(-1)}` : `${l[0]}`;
      S.step(); S.beat(1, 'Start', `The window will have ${b(3)} numbers. Nobody stands in the line of ${c('candidates')} yet.`, null, .6);
      for (let i = 0; i < n; i++) {
        const v = A[i], out = []; let k = line.length; while (k && A[line[k - 1]] <= v) out.push(line[--k]);
        S.step(); S.beat(2, 'Next number', `The ${b(v)} comes in${i > 2 ? ', and the window moves along' : ''}.`, () => look(i));
        if (out.length) S.beat([3, 4], 'Throw out', `The ${list(out.map(j => A[j]))} at the back ${out.length > 1 ? 'are' : 'is'} smaller and will leave ${b('earlier')}. ${out.length > 1 ? 'They' : 'It'} can never be the largest one anymore.`, out.flatMap(j => [...S.sum([[`k${j}`, 'a', A[j]], '<', [`h${i}`, 'now', v]], { bad: 0, quick: 1, first: () => S.color('bad', `k${j}`) }), () => { line.pop(); S.show(`k${j}`, 0); }]));
        else S.beat(3, 'Compare', line.length ? `The ${A[line.at(-1)]} at the back is larger, so it stays. But it leaves earlier, so the ${v} may ${b('still get its turn')}.` : `The line is empty, so there’s nobody to throw out.`, line.length ? S.sum([[`k${line.at(-1)}`, 'a'], '>', [`h${i}`, 'now']]) : null, .7);
        S.beat(5, 'Line up', `The ${v} goes to the ${b('back of the line')}. So the line always goes down, like stairs.`, [() => { S.show(`k${i}`); S.color('now', `k${i}`); }, () => { line.push(i); all(); }]);
        if (line[0] === i - 3) { const o = line[0]; S.step(); S.beat(6, 'Too old?', `The ${A[o]} in front comes from place ${o}. But the window begins at ${i - 2}, so it’s ${b('too old')}.`, S.sum([[null, 'a', o], '<', i - 2], { bad: 0, then: () => S.color('bad', `k${o}`, `h${o}`) })); S.beat(7, 'Take it away', `So it leaves at the ${b('front')}. Now the ${A[line[1]]} is the first one.`, [() => { S.show(`k${o}`, 0); S.color('dim', `h${o}`); }, () => { line.shift(); all(); look(i); }]); }
        if (i > 1) { const f = line[0], d = done++; S.step(); S.beat([8, 9], 'Write it down', `The largest one is always ${b('in front')}: ${b(A[f])}. We don’t have to search.`, [() => { S.color('done', `k${f}`, `h${f}`); S.move(`r${d}`, .1, 0); S.now.block[`r${d}`].z = 0; S.show(`r${d}`); }, () => { S.move(`r${d}`, 3.5 + d * .7, 0); S.hop(`r${d}`); }]); }
      }
      S.step(); S.beat(10, 'Return', `Every window has its largest number. And every number went into the line only ${b('once')}. 🎉`, () => { S.hide(); S.show('win', 0); paint(S, n, {}); });
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
