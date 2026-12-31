// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], down = v => ['down', v], range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i);
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };
  // A box of glass around everything that's still possible: the blocks l to r, which stand `gap` apart.
  const pane = (S, s, h, thin) => S.put('win', 0, thin ? -.02 : -.12, { s, h, o: 0, w: .9, d: thin ? .6 : .8, c: 'window' });
  const frame = (S, l, r, { x = 0, gap = 1, w = .86 } = {}) => { if (r < l) { S.show('win', 0); return; } S.show('win'); Object.assign(S.now.block.win, { x: x + (l + r) / 2 * gap, w: (r - l) * gap + w }); };
  // Bars whose height shows how large the number is.
  const bars = (S, A, tall, p = 'h') => { S.row(A.map((_, i) => p + i), 0, 0, { link: 0, w: .76, labels: A }); A.forEach((v, i) => S.size(p + i, .76, tall(v))); };
  const possible = n => `<span>still possible: ${b(n)}</span>`, middle = (l, r) => `(${l} + ${r}) // 2 = ${b((l + r) >> 1)}`;

  // A sign between two blocks: +, < or =.
  const signs = (S, ids, x, s) => ids.forEach((id, i) => { S.put(id, x[i], 0, { s, c: 'sign', o: 0, w: .4, h: .56 }); });

  return {
  // ---------- Binary Search ----------
  'lc-704': { cam: [-.5, 9.5], high: 2.35, tilt: .03, slim: 1, pad: 64, head: 26, room: 265, pins: { low: up('lo'), mid: up('mid'), high: up('hi') }, ran: { 1: '4,6|2,3', 2: '7|', 3: '4,6|2,3', 4: '9|' },
    said: { 1: [['mid', '', '3']], 2: [['low', '0', '4']], 3: [['mid', '3', '5']], 4: [['high', '6', '4']] },
    set(S) {
      const A = this.A = [2, 5, 8, 12, 16, 23, 38], tall = this.tall = v => .3 + v * .036; S.shelf('nums', -.55, 6.65); S.shelf('side', 6.95, 9.5); bars(S, A, tall); bars(S, A, tall, 'k'); A.forEach((_, i) => { S.show(`k${i}`, 0); S.size(`k${i}`, .7, tall(A[i])); S.mark(`m${i}`, `${i}`, i); }); pane(S, 0, 1.78);
      S.row(['goal'], 9.02, 0, { link: 0, w: .7, h: tall(16), c: 'dummy', labels: ['16'] }); signs(S, ['sg'], [8.36], .12); S.mark('goal', 'target', 9.02); S.mark('mid', 'mid', 7.45); S.tray(possible(7));
    },
    run(S) {
      const { A } = this, n = A.length; let l = 0, r = n - 1; const look = (o = {}, mid) => { paint(S, n, { dim: [...range(0, l - 1), ...range(r + 1, n - 1)], ...o }); S.pin({ low: `h${l}`, high: `h${r}`, mid: mid === undefined ? null : `h${mid}` }); frame(S, l, r); };
      const mid = () => { const i = (l + r) >> 1; S.beat([2, 3], 'Middle', `${middle(l, r)}. So look at the ${b(A[i])}, and put it next to the ${b(16)}.`, [() => look({ now: i }, i), () => S.copy(`k${i}`, `h${i}`, 7.45, 0, { c: 'now', w: .7 })]); return i; }, says = t => () => { S.label('sg', t); S.show('sg'); };
      // The color runs from the middle to the end, one block after the other. Then these stairs fall flat.
      const spread = (from, to) => { const d = Math.sign(to - from) || 1, out = []; for (let j = from; j !== to + d; j += d) { const seen = range(Math.min(from, j), Math.max(from, j)); out.push(() => look({ now: [], bad: seen }, from)); } return out; };
      const flat = (a, z) => () => { range(a, z).forEach(j => { S.size(`h${j}`, .76, .3); S.color('dim', `h${j}`); }); S.hide('mid'); }, away = i => { S.show(`k${i}`, 0); S.show('sg', 0); };
      S.step(); S.beat(1, 'Start', `The numbers are sorted, like stairs. The ${b('16')} could be anywhere, so all 7 places are possible.`, () => look());
      S.step(); let i = mid(); S.beat(4, 'Equal?', `No, 12 isn’t 16.`, says('≠'), .7); S.beat(6, 'Too small?', `${b('Yes')}, 12 < 16. And everything on its left is even lower!`, [says('<'), ...spread(i, l)], .7);
      S.step(); S.beat(7, 'Move low', `So ${b('4 numbers')} are out at once. ${c('low')} goes to the place after the middle.`, [flat(l, i), () => { away(i); l = i + 1; look(); S.tray(possible(3)); }]);
      S.step(); i = mid(); S.beat(4, 'Equal?', `No, 23 isn’t 16.`, says('≠'), .7); S.beat(6, 'Too small?', `${b('No')}, 23 > 16. And everything on its right is even higher!`, [says('>'), ...spread(i, r)], .7);
      S.step(); S.beat(9, 'Move high', `So these two are out. ${c('high')} goes to the place before the middle, and only ${b('one')} is left.`, [flat(i, r), () => { away(i); r = i - 1; look(); S.tray(possible(1)); }]);
      S.step(); i = mid(); S.beat(4, 'Equal?', `${b('Yes!')} 16 = 16.`, [says('='), () => { look({ done: i }, i); S.color('done', `k${i}`, 'goal'); }]); S.beat(5, 'Return', `It’s at place ${b(4)}. We only looked at 3 of the 7 numbers. 🎉`);
    } },

  // ---------- When duplicates blind you ----------
  duplicates: { cam: [-.5, 5.68], high: 2, tilt: .04, slim: 1, pad: 60, head: 26, room: 265, pins: { low: up('lo'), mid: up('mid'), high: up('hi') },
    set(S) { const A = this.A = [2, 2, 2, 0, 1, 2]; S.shelf('nums', -.55, 5.65); bars(S, A, v => .34 + v * .38); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i)); pane(S, 0, 1.3); S.tray(possible(6)); },
    run(S) {
      const { A } = this, n = A.length; let l = 0, r = n - 1; const look = (o = {}, mid) => { paint(S, n, { dim: [...range(0, l - 1), ...range(r + 1, n - 1)], ...o }); S.pin({ low: `h${l}`, high: `h${r}`, mid: mid === undefined ? null : `h${mid}` }); frame(S, l, r); S.tray(possible(r - l + 1)); };
      const vs = (i, x, o) => S.sum([[`h${i}`, 'now'], x, [`h${r}`, 'a']], o);
      S.step(); S.beat(1, 'Start', `The minimum can be anywhere. Look at the 2s: they stand at ${b('both ends')}. That will be a problem.`, () => look());
      while (l < r) {
        const i = (l + r) >> 1; S.step(); S.beat([2, 3], 'Middle', `${middle(l, r)}. There’s a ${b(A[i])}. We’ll compare it with the last one, the ${b(A[r])}.`, () => look({ a: r, now: i }, i)); S.step();
        if (A[i] > A[r]) { S.beat(4, 'Compare', `The ${A[i]} is ${b('larger')} than the ${A[r]}. So it goes down somewhere behind the middle, and there’s the minimum.`, vs(i, '>', { then: () => look({ bad: range(l, i), a: r }, i) })); S.step(); S.beat(5, 'Move low', `The middle isn’t the minimum. So ${c('low')} goes to the place ${b('after')} it.`, () => { l = i + 1; look(); }); }
        else if (A[i] < A[r]) { S.beat([4, 6], 'Compare', `The ${A[i]} is ${b('smaller')} than the ${A[r]}. So from here on it only goes up, and the minimum is here or further left.`, vs(i, '<', { then: () => look({ bad: range(i + 1, r), now: i }, i) })); S.step(); S.beat(7, 'Move high', `The ${A[i]} could be the minimum. So ${c('high')} goes ${b('exactly here')}, and not past it.`, () => { r = i; look(); }); }
        else {
          S.beat([4, 6, 8], 'A tie', `Two times a ${b(A[i])}: not larger, and not smaller.`, vs(i, '==')); S.beat(8, 'Which side?', `The minimum could be on the ${b('left')} or on the ${b('right')} of the middle. This tie doesn’t tell us.`, [() => look({ now: range(l, i - 1), a: r }, i), () => look({ now: range(i + 1, r - 1), a: r }, i), () => look({ now: [...range(l, i - 1), ...range(i + 1, r - 1)], a: r }, i)]);
          S.beat(9, 'Drop one', `But the last ${A[r]} isn’t needed: the middle is a ${A[r]}, too. So ${c('high')} goes ${b('one step')} to the left, and we try again.`, [() => look({ bad: r }, i), () => { r--; look(); }]);
        }
      }
      S.step(); S.beat([2, 10], 'Return', `Only one place is left, so the minimum is ${b(A[l])}. 🎉`, () => { look({ done: l }); S.hide(); });
    } },

  // ---------- Patience ----------
  patience: { cam: [-.5, 7.6], high: 2.45, tilt: .03, slim: 1, pad: 108, head: 0, room: 310, pins: { low: down('lo'), mid: down('mid'), high: down('hi') },
    set(S) {
      const A = this.A = [10, 9, 2, 5, 3, 7, 101, 18], s = 1.7; S.shelf('nums', -.5, 7.6, s); S.shelf('tails', -.5, 4.6); S.row(A.map((_, i) => `h${i}`), 0, s, { link: 0, w: .74, labels: A }); S.row(['k'], 0, s, { link: 0, o: 0, w: .74, labels: [''] });
      // The free place behind the tails is an empty glass box. low and high can stand there, too.
      S.row(range(0, 3).map(i => `t${i}`), 0, 0, { link: 0, o: 0, w: .74, labels: ['', '', '', ''] }); S.row(['new'], 0, 0, { link: 0, w: .74, c: 'glass', labels: [''] }); S.mark('nums', 'nums', 6.9, s); S.mark('tails', 'tails', 5.35, .25); S.tray(`<span>longest run: ${b(0)}</span>`);
    },
    run(S) {
      const { A } = this, T = [], at = i => i < T.length ? `t${i}` : 'new'; const look = (k, l, r, mid) => { paint(S, 8, { dim: range(0, k - 1), now: k }); if (T.length) paint(S, T.length, l === undefined ? {} : { dim: range(0, T.length - 1).filter(i => i < l || i > r) }, 't'); S.pin({ low: l === undefined ? null : at(l), high: r === undefined ? null : at(r), mid: mid === undefined ? null : at(mid) }); if (mid !== undefined) S.color('a', at(mid)); };
      S.step(); S.beat(1, 'Start', `Below, we’ll note the ${b('smallest end')} of a run for each length: length 1, length 2, and so on. Nothing yet.`, null, .5);
      A.forEach((x, k) => {
        let l = 0, r = T.length; S.step(); S.beat(2, 'Next number', `The next number is the ${b(x)}. Which place below is its own?`, () => look(k)); S.beat(3, 'Low and high', r ? `Look for the first end that’s ${b('at least')} ${x}. If there’s none, it’s the free place.` : `There are no ends yet. So ${c('low')} and ${c('high')} both stand at the free place.`, () => look(k, l, r));
        while (l < r) {
          const i = (l + r) >> 1, ok = T[i] >= x; S.step(); S.beat([4, 5], 'Middle', `${middle(l, r)}. There’s the ${b(T[i])}.`, () => look(k, l, r, i)); S.beat(6, 'Compare', ok ? `Is it at least ${x}? ${b('Yes')}. So our place is here, or further left.` : `Is it at least ${x}? ${b('No')}, it’s smaller. So our place is further right.`, S.sum([[at(i), 'a'], ok ? '≥' : '<', [`h${k}`, 'now']], { bad: ok ? [] : 0 }));
          if (ok) S.beat(7, 'Move high', `So ${c('high')} goes to the middle, and keeps it.`, () => { r = i; look(k, l, r); }); else S.beat([8, 9], 'Move low', `So ${c('low')} goes to the place ${b('after')} the middle.`, () => { l = i + 1; look(k, l, r); });
        }
        const fall = then => [() => S.copy('k', `h${k}`, l, 0, { c: 'now' }), () => { S.label(`t${l}`, x); then(); S.color('done', `t${l}`); S.show('k', 0); }]; S.step();
        if (l === T.length) { S.beat([4, 10], 'The free place', `${c('low')} and ${c('high')} meet at the ${b('free place')}. ${l ? `So all the ends are smaller than ${x}.` : ''}`, () => look(k, l, r)); S.beat(11, 'Add it', `The ${b(x)} goes ${l ? `behind the ${T[l - 1]}. That makes` : 'there. That’s'} a run of length ${b(l + 1)}.`, fall(() => { T.push(x); S.show(`t${l}`); S.move('new', l + 1); S.hide(); S.tray(`<span>longest run: ${b(T.length)}</span>`); })); }
        else { const old = T[l]; S.beat([4, 10, 12], 'An old place', `${c('low')} and ${c('high')} meet at the ${b(old)}. That’s the end of the runs with length ${l + 1}.`, () => look(k, l, r)); S.beat(13, 'Replace it', `The ${b(x)} takes its place. A smaller end is better: ${b('more numbers')} can still follow it.`, fall(() => { T[l] = x; S.hide(); })); }
      });
      S.step(); S.beat([2, 14], 'Return', `Four places are filled, so the longest run has length ${b(4)}, for example 2, 3, 7, 18. 🎉`, () => { S.hide(); S.show('new', 0); paint(S, 8, {}); paint(S, 4, { done: range(0, 3) }, 't'); });
    } },

  // ---------- Search a 2D Matrix ----------
  'lc-74': { cam: [-.4, 6.6], high: 3.85, tilt: .03, slim: 1, pad: 100, head: 4, room: 315, pins: { low: down('lo'), mid: down('mid'), high: down('hi') }, ran: { 1: '5,6,8,9|3,4', 2: '5,6,8,11|3,4', 3: '5,6,7|3,4' },
    said: { 1: [['low', '0', '6'], ['num', '', '11'], ['mid', '', '5']], 2: [['high', '11', '7'], ['num', '11', '23'], ['mid', '5', '8']], 3: [['num', '23', '16'], ['mid', '8', '6'], ['searchMatrix', '↩', 'True']] },
    set(S) {
      const M = this.M = [1, 3, 5, 7, 10, 11, 16, 20, 23, 30, 34, 60], G = this.G = .565; [0, 1, 2].forEach(r => { const s = 3.2 - r * .85; S.shelf(`r${r}`, 1.1, 5.4, s); S.row(range(0, 3).map(k => `h${r * 4 + k}`), 1.65, s, { link: 0, w: .72, h: .5, labels: M.slice(r * 4, r * 4 + 4) }); S.mark(`r${r}`, `row ${r}`, .45, s + .32); });
      range(0, 3).forEach(k => S.mark(`c${k}`, `col ${k}`, 1.65 + k, 1.5)); S.shelf('line', -.4, 6.6); S.row(M.map((_, i) => `p${i}`), 0, 0, { link: 0, w: .47, h: .42, gap: G, labels: M.map((_, i) => i) }); pane(S, 0, .5, 1); S.tray(`<span>${c('target')} ${b(16)}</span> ${possible(12)}`);
    },
    run(S) {
      const { M, G } = this, n = M.length; let l = 0, r = n - 1; const tray = () => S.tray(`<span>${c('target')} ${b(16)}</span> ${possible(r - l + 1)}`);
      const look = (o = {}, mid) => { const all = { dim: [...range(0, l - 1), ...range(r + 1, n - 1)], ...o }; paint(S, n, all); paint(S, n, all, 'p'); S.pin({ low: `p${l}`, high: `p${r}`, mid: mid === undefined ? null : `p${mid}` }); frame(S, l, r, { gap: G, w: .5 }); };
      const mid = () => { const i = (l + r) >> 1, y = i >> 2, x = i % 4; S.beat([3, 4], 'Middle', `${middle(l, r)}. That’s a place in the ${b('long line')}.`, () => { look(); S.color('now', `p${i}`); S.pin({ mid: `p${i}` }); }); S.beat(5, 'Translate', `${i} // 4 = ${b(y)} is the row, and ${i} % 4 = ${b(x)} is the column. There stands the ${b(M[i])}.`, [...S.sum([[`p${i}`, 'now'], '//', 4, '=', y]), ...S.sum([[`p${i}`, 'now'], '%', 4, '=', x], { then: () => { S.color('now', `h${i}`); S.hop(`h${i}`); } })]); return i; }, vs = (i, x, o = {}) => S.sum([[`h${i}`, 'now'], x, [null, 'dummy', 16]], o);
      S.step(); S.beat(1, 'Size', `The table has 3 rows and 4 columns. Every row ${b('goes on')} where the one above it ends.`, null, .6); S.beat(2, 'Start', `So read it like a book: that’s ${b('one long sorted line')}, with the places 0 to 11.`, () => look());
      S.step(); let i = mid(); S.beat(6, 'Equal?', `No, 11 isn’t 16.`, vs(i, '≠'), .7); S.beat([8, 9], 'Move low', `11 is ${b('too small')}, so everything up to here is out.`, [...vs(i, '<', { bad: 0, quick: 1 }), () => look({ bad: range(l, i) }, i), () => { l = i + 1; look(); tray(); }]);
      S.step(); i = mid(); S.beat(6, 'Equal?', `No, 23 isn’t 16.`, vs(i, '≠'), .7); S.beat([8, 11], 'Move high', `23 is ${b('too large')}, so everything from here on is out.`, [...vs(i, '>', { bad: 0, quick: 1 }), () => look({ bad: range(i, r) }, i), () => { r = i - 1; look(); tray(); }]);
      S.step(); i = mid(); S.beat(6, 'Equal?', `${b('Yes!')} That’s the 16.`, vs(i, '==', { then: () => look({ done: i }, i) })); S.beat(7, 'Return', `Found, after only ${b('3')} of the 12 numbers. 🎉`);
    } },

  // ---------- Koko Eating Bananas ----------
  'lc-875': { cam: [-.35, 6.05], high: 4.05, tilt: .03, slim: 1, pad: 100, head: 4, room: 320, pins: { low: down('lo'), speed: down('mid'), high: down('hi') },
    set(S) {
      const P = this.P = [3, 6, 7, 11], U = this.U = .22; S.shelf('piles', .2, 5.7, 1.45); S.shelf('speed', -.4, 6.1); P.forEach((p, j) => { S.mark(`m${j}`, `${p} 🍌`, .85 + j * 1.35, 1.45); range(0, 3).forEach(t => { S.row([`b${j}${t}`], .85 + j * 1.35, 1.45 + (t ? p * U : 0), { link: 0, c: 'now', w: .84, h: t ? .001 : p * U, labels: [t ? '' : p] }); }); });
      S.row(range(1, 11).map(v => `h${v - 1}`), 0, 0, { link: 0, w: .47, h: .42, gap: .565, labels: range(1, 11) }); pane(S, 0, .5, 1); S.tray(`${c('h')} ${b('8 hours')}`);
    },
    run(S) {
      const { P, U } = this, n = 11; let l = 1, r = 11; const yes = [], no = [];
      const look = speed => { paint(S, n, { a: yes.map(v => v - 1), dim: no.map(v => v - 1), ...(speed ? { now: speed - 1 } : {}) }); S.pin({ low: `h${l - 1}`, high: `h${r - 1}`, speed: speed ? `h${speed - 1}` : null }); frame(S, l - 1, r - 1, { gap: .565, w: .5 }); };
      // Cuts every pile into the parts that Koko eats in one hour. With 0, the piles are whole again.
      const cut = speed => P.forEach((p, j) => range(0, 3).forEach(t => { const id = `b${j}${t}`, k = speed || p, part = Math.max(0, Math.min(k, p - t * k)), below = Math.min(p, t * k), gaps = part ? t : Math.ceil(p / k) - 1; S.sit(id, [.85 + j * 1.35, 1.45 + below * U + (speed ? gaps * .07 : 0)], 1e-6); S.size(id, .84, part * U || .001); S.label(id, part || ''); }));
      S.step(); S.beat(1, 'Start', `The ${c('speed')} is between 1 and ${b(11)}, the largest pile. More doesn’t help: Koko eats from only one pile per hour.`, () => look());
      for (const speed of [6, 3, 5, 4]) {
        const hours = P.map(p => Math.ceil(p / speed)), sum = hours.reduce((x, y) => x + y), ok = sum <= 8; S.step(); S.beat([2, 3], 'Middle', `${middle(l, r)}. Is ${b(speed)} bananas per hour fast enough?`, () => { cut(0); look(speed); S.tray(`${c('h')} ${b('8 hours')}`); });
        S.beat(4, 'Count hours', `Cut the piles into parts of ${speed}. Every part takes ${b('one hour')}, also a smaller one: ${hours.join(' + ')} = ${b(sum)}.`, S.sum([...hours.flatMap((x, j) => [...(j ? ['+'] : []), [`b${j}0`, 'now', x]]), '=', sum], { first: () => { cut(speed); S.tray(`<span>${c('hours')} ${b(sum)}</span> <span>${c('h')} ${b('8 hours')}</span>`); } }), 1.2);
        if (ok) S.beat([5, 6], 'Enough', `${b('Yes')}, so every faster speed is enough, too. ${speed === 4 ? `${c('high')} moves here.` : 'Maybe a slower one works as well?'}`, [...S.sum([[null, 'now', sum], sum === 8 ? '==' : '<', 8]), () => { yes.push(...range(speed, r).filter(v => !yes.includes(v))); look(speed); }, () => { r = speed; look(); }]);
        else S.beat([5, 8], 'Too slow', `${b('No')}, and every slower speed is too slow, too. So these ${speed} are out.`, [...S.sum([[null, 'now', sum], '>', 8], { bad: 0 }), () => S.color('bad', ...range(l, speed).map(v => `h${v - 1}`)), () => { no.push(...range(l, speed)); l = speed + 1; look(); }]);
      }
      S.step(); S.beat(2, 'They meet', `${c('low')} and ${c('high')} stand at the same speed. So there’s nothing left to try.`, null, .5); S.beat(9, 'Return', `${b(4)} is the slowest speed that’s fast enough. We only tested 4 of the 11. 🎉`, () => { S.hide('speed'); S.color('done', 'h3'); });
    } },

  // ---------- Find Minimum in Rotated Sorted Array ----------
  'lc-153': { cam: [-.5, 6.68], high: 2.45, tilt: .03, slim: 1, pad: 60, head: 26, room: 265, pins: { low: up('lo'), mid: up('mid'), high: up('hi') },
    set(S) {
      const A = this.A = [4, 5, 6, 7, 0, 1, 2], tall = v => .3 + v * .22; S.shelf('nums', -.55, 6.65); bars(S, A, tall); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i)); pane(S, 0, 1.98);
      // The water stands behind the bars, as high as the last number.
      S.put('sea', 3.02, .1, { w: 6.95, h: tall(2), d: .44, c: 'water', o: 0 }); S.tray(possible(7));
    },
    run(S) {
      const { A } = this, n = A.length; let l = 0, r = n - 1; const look = (o = {}, mid) => { paint(S, n, { dim: [...range(0, l - 1), ...range(r + 1, n - 1)], ...o }); S.pin({ low: `h${l}`, high: `h${r}`, mid: mid === undefined ? null : `h${mid}` }); frame(S, l, r); S.tray(possible(r - l + 1)); };
      const mid = () => { const i = (l + r) >> 1; S.beat([2, 3], 'Middle', `${middle(l, r)}. There’s the ${b(A[i])}.`, () => look({ now: i }, i)); return i; }, sea = (i, x, then) => S.sum([[`h${i}`, 'now'], x, ['h6', 'a']], { then });
      S.step(); S.beat(1, 'Start', `Fill in water, as high as the ${b('last number')}, 2. The left part sticks out, and the right part doesn’t. We’re looking for the ${b('edge')}.`, [() => look(), () => S.show('sea')]);
      S.step(); let i = mid(); S.beat(4, 'Above water?', `${b('Yes')}, 7 is larger than 2. So we’re in the left part, and the edge is further right.`, sea(i, '>', () => look({ bad: range(l, i) }, i))); S.beat(5, 'Move low', `The minimum can’t be here. So ${c('low')} goes to the place ${b('after')} the middle.`, () => { l = i + 1; look(); });
      S.step(); i = mid(); S.beat([4, 7], 'Above water?', `${b('No')}, 1 isn’t larger than 2. So we’re in the right part. The minimum is here or further left.`, sea(i, '<', () => look({ bad: range(i + 1, r), now: i }, i))); S.beat(7, 'Move high', `The 1 could be the minimum. So ${c('high')} goes ${b('exactly here')}, and not past it.`, () => { r = i; look(); });
      S.step(); i = mid(); S.beat([4, 7], 'Above water?', `${b('No')}, 0 isn’t larger than 2. So again, it’s here or further left.`, sea(i, '<', () => look({ bad: range(i + 1, r), now: i }, i))); S.beat(7, 'Move high', `${c('high')} comes here, too.`, () => { r = i; look(); });
      S.step(); S.beat(2, 'They meet', `Only ${b('one')} place is left.`, null, .5); S.beat(8, 'Return', `So the minimum is ${b(0)}, right after the edge. 🎉`, () => { look({ done: l }); S.hide(); });
    } },

  // ---------- Search in Rotated Sorted Array ----------
  'lc-33': { cam: [-.5, 8.65], high: 2.75, tilt: .03, slim: 1, pad: 60, head: 26, room: 265, pins: { low: up('lo'), mid: up('mid'), high: up('hi') },
    set(S) { const A = this.A = [6, 7, 8, 9, 1, 2, 3, 4, 5]; S.shelf('nums', -.55, 8.65); bars(S, A, v => .25 + v * .2); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i)); pane(S, 0, 2.2); S.tray(`<span>${c('target')} ${b(2)}</span> ${possible(9)}`); },
    run(S) {
      const { A } = this, n = A.length; let l = 0, r = n - 1; const look = (o = {}, mid) => { paint(S, n, { dim: [...range(0, l - 1), ...range(r + 1, n - 1)], ...o }); S.pin({ low: `h${l}`, high: `h${r}`, mid: mid === undefined ? null : `h${mid}` }); frame(S, l, r); S.tray(`<span>${c('target')} ${b(2)}</span> ${possible(r - l + 1)}`); };
      const mid = not => { const i = (l + r) >> 1; S.beat(not ? [2, 3, 4] : [2, 3], 'Middle', `${middle(l, r)}. There’s the ${b(A[i])}${not ? ', and that isn’t 2' : ''}.`, not ? S.sum([[`h${i}`, 'now'], '≠', [null, 'dummy', 2]], { first: () => look({ now: i }, i) }) : () => look({ now: i }, i)); return i; };
      S.step(); S.beat(1, 'Start', `The stairs have ${b('one break')}. So when we cut them in the middle, one half has no break, and it’s normally sorted.`, () => look());
      S.step(); let i = mid(1); S.beat(6, 'Sorted?', `Is the left half sorted? ${b('No')}, it goes from 6 to 1, so the break is there. Then the ${b('right half')} is sorted.`, S.sum([[`h${l}`, 'a'], '>', [`h${i}`, 'now']], { bad: 0, then: () => look({ now: i, a: range(i + 1, r), bad: range(l, i - 1) }, i) }));
      S.beat(12, 'Inside?', `The right half goes from 1 to 5. ${b('Yes')}, the 2 has to be in there.`, S.sum([[`h${i}`, 'now'], '<', [null, 'dummy', 2], '<', [`h${r}`, 'a']], { first: () => look({ now: i, a: range(i + 1, r) }, i) })); S.beat(13, 'Move low', `So the left half and the middle are out.`, () => { l = i + 1; look(); });
      S.step(); i = mid(1); S.beat(6, 'Sorted?', `Is the left half sorted? ${b('Yes')}, it goes up, from 2 to 3.`, S.sum([[`h${l}`, 'a'], '<', [`h${i}`, 'now']], { then: () => look({ now: i, a: range(l, i - 1) }, i) })); S.beat(7, 'Inside?', `The left half goes from 2 to 3. ${b('Yes')}, the 2 has to be in there.`, S.sum([[`h${l}`, 'a'], '==', [null, 'dummy', 2], '<', [`h${i}`, 'now']]), .7); S.beat(8, 'Move high', `So the right half and the middle are out.`, () => { r = i - 1; look(); });
      S.step(); i = mid(); S.beat(4, 'Equal?', `${b('Yes!')} There’s the 2.`, S.sum([[`h${i}`, 'now'], '==', [null, 'dummy', 2]], { then: () => look({ done: i }, i) })); S.beat(5, 'Return', `It’s at place ${b(5)}. We only looked at 3 of the 9 numbers. 🎉`);
    } },

  // ---------- Time Based Key-Value Store ----------
  'lc-981': { cam: [-.65, 6.45], high: 3.1, tilt: .04, slim: 1, pad: 46, head: 22, room: 290, subs: 1, pins: { low: up('lo'), mid: up('mid'), high: up('hi') },
    said: { 11: [['get', '↩', '""']] },
    set(S) {
      const T = this.T = [1, 4, 7], V = this.V = ['happy', 'tired', 'awake'], X = this.X = t => t * .6; S.shelf('entries', -.7, 6.45, 1.25); S.shelf('time', -.7, 6.45); T.forEach((t, i) => { S.row([`h${i}`], X(t), 1.25, { link: 0, o: 0, w: 1.15, h: .84, labels: [t] }); S.label(`h${i}`, t, V[i]); });
      S.row(['h3'], X(9.4), 1.25, { link: 0, o: 0, w: .7, h: .4, c: 'dummy', labels: ['end'] }); for (const t of range(0, 9)) S.mark(`t${t}`, `${t}`, X(t)); for (const t of [5, 0]) S.row([`q${t}`], X(t), 0, { link: 0, o: 0, w: .54, h: .5, c: 'dummy', labels: [t] }); S.mark('time', 'time', 6); S.tray(`${c('mood')} is still empty`);
    },
    run(S) {
      const { T, V } = this, out = []; let l = 0, r = 3; const tray = () => S.tray(out.length ? `answers: ${out.map(x => b(`“${x}”`)).join(', ')}` : `${c('mood')} has ${b(3)} entries`);
      const look = (o = {}, mid) => { paint(S, 3, { dim: [...range(0, l - 1), ...range(r + 1, 2)], ...o }); S.pin({ low: `h${l}`, high: `h${r}`, mid: mid === undefined ? null : `h${mid}` }); };
      S.step(); S.beat(2, 'Start', `Every key gets its own list. Below, you see the ${b('time')}.`, null, .5);
      T.forEach((t, i) => { S.step(); S.beat(4, 'Append', `At time ${b(t)}, the mood is “${V[i]}”. It goes to the end of the list${i ? ', so the times stay ' + b('sorted') : ''}.`, () => { S.show(`h${i}`); paint(S, 3, { now: i }); S.tray(`${c('mood')} has ${b(i + 1)} ${i ? 'entries' : 'entry'}`); }); });
      const ask = (t, first) => { S.step(); S.beat(6, 'The question', `What was the mood at time ${b(t)}? ${first ? 'Nobody wrote anything at that time.' : 'That’s before the first entry.'}`, () => { S.show('q5', 0); S.show(`q${t}`); paint(S, 3); tray(); }); S.beat(7, 'Start', `Look for the first entry that’s ${b(`later than ${t}`)}. If none is later, it’s the end.`, () => { l = 0; r = 3; S.show('h3'); look(); }); };
      const test = t => { const i = (l + r) >> 1, late = T[i] > t; S.step(); S.beat([8, 9], 'Middle', `${middle(l, r)}. That’s the entry of time ${b(T[i])}.`, () => look({ now: i }, i)); S.beat(10, `Later than ${t}?`, late ? `${b('Yes')}, ${T[i]} is later than ${t}. So the first later one is here, or further left.` : `${b('No')}, ${T[i]} isn’t later than ${t}. So the first later one is further right.`, S.sum([[`h${i}`, 'now', T[i]], late ? '>' : '<', [`q${t}`, 'dummy', t]], { then: () => look({ now: i, bad: late ? range(i + 1, r - 1) : range(l, i) }, i) })); S.beat(late ? 11 : 13, late ? 'Move high' : 'Move low', late ? `${c('high')} comes ${b('exactly here')}, because this could be the one.` : `${c('low')} goes to the place ${b('after')} it.`, () => { if (late) r = i; else l = i + 1; look(); }); };
      ask(5, 1); test(5); test(5);
      S.step(); S.beat(8, 'They meet', `The first entry that’s later than 5 is the one of time ${b(7)}.`, () => look({ dim: [] })); S.beat(14, 'One before it', `So the entry ${b('just before it')} still counts at time 5: “tired”.`, () => { out.push('tired'); look({ dim: [], done: 1 }); tray(); });
      ask(0); test(0); test(0);
      S.step(); S.beat(8, 'They meet', `Even the ${b('very first')} entry is later than 0.`, () => look({ dim: [] })); S.beat(14, 'Nothing before', `There’s nothing before it, so the answer is an ${b('empty text')}. 🎉`, () => { out.push(''); tray(); });
    } },

  // ---------- Median of Two Sorted Arrays ----------
  partition: { cam: [-.95, 8.85], high: 3.05, tilt: .025, slim: 1, pad: 100, head: 4, room: 300, pins: { l: down('lo'), i: down('mid'), r: down('hi') },
    set(S) {
      const A = this.A = [1, 3, 8, 15, 18], B = this.B = [7, 9, 12, 19, 21, 25], C = this.C = 3.95; S.shelf('A', -.5, 8.75, 2.35); S.shelf('B', -.5, 8.75, 1.4); S.shelf('line', 1.25, 6.65); S.row(A.map((_, i) => `a${i}`), C - 2, 2.35, { link: 0, w: .8, h: .5, labels: A }); S.row(B.map((_, i) => `b${i}`), C - 2.5, 1.4, { link: 0, w: .8, h: .5, labels: B });
      // The knife stands still, and the rows slide. So both cuts are always in the middle.
      S.put('knife', C, -.14, { s: 1.28, h: 1.88, w: .05, d: .84, c: 'now', o: 0 }); S.row(range(0, 5).map(i => `h${i}`), 1.7, 0, { link: 0, w: .7, h: .42, gap: .9, labels: range(0, 5) }); pane(S, 0, .5, 1); S.mark('A', 'A', -.85, 2.7); S.mark('B', 'B', -.85, 1.75); S.mark('left', 'left side', .45, 1.4); S.mark('right', 'right side', 7.75, 1.4); S.now.mark.left.o = S.now.mark.right.o = 0; S.tray(`${b(11)} numbers`);
    },
    run(S) {
      const { A, B, C } = this, half = 6; let l = 0, r = 5, first = 1; const look = cut => { paint(S, 6, { dim: [...range(0, l - 1), ...range(r + 1, 5)], ...(cut === undefined ? {} : { now: cut }) }); S.pin({ l: `h${l}`, r: `h${r}`, i: cut === undefined ? null : `h${cut}` }); frame(S, l, r, { x: 1.7, gap: .9, w: .78 }); };
      const sides = i => { A.forEach((_, k) => S.color(k < i ? 'a' : '', `a${k}`)); B.forEach((_, k) => S.color(k < half - i ? 'a' : '', `b${k}`)); };
      const slide = i => { A.forEach((_, k) => S.move(`a${k}`, C + (k - i) * .92 + (k < i ? .32 : .68), 2.35)); B.forEach((_, k) => S.move(`b${k}`, C + (k - half + i) * .92 + (k < half - i ? .32 : .68), 1.4)); for (const id of [...A.map((_, k) => `a${k}`), ...B.map((_, k) => `b${k}`)]) S.now.block[id].bob = 1e-6; S.show('knife'); S.now.mark.left.o = S.now.mark.right.o = 1; sides(i); S.tray(`<span>left side: ${i} + ${half - i} = ${b(half)}</span>`); };
      S.step(); S.beat([1, 3], 'Count', `${b('A')} is shorter, so we search there. Together, there are ${b(11)} numbers.`, null, .6); S.beat(4, 'Half', `The left side gets ${b('6')} of them, always the smaller ones. Then the ${b('largest on the left')} is the median.`, () => S.tray(`left side: ${b(half)}`), .6);
      for (;;) {
        const i = (l + r) >> 1, j = half - i, [la, ra, lb, rb] = [A[i - 1], A[i], B[j - 1], B[j]], [LA, RA, LB, RB] = [`a${i - 1}`, `a${i}`, `b${j - 1}`, `b${j}`], many = la > rb, few = !many && lb > ra;
        S.step(); if (first) S.beat(5, 'Start', `How many come from A? ${b('0 to 5')} are possible.`, () => look()); first = 0;
        S.beat([6, 7, 8], 'Try a cut', `${middle(l, r)}. We take ${b(i)} from A. Then B has to give ${half} − ${i} = ${b(j)}.`, [() => look(i), ...S.sum([half, '−', [`h${i}`, 'now'], '=', j]), () => slide(i)]);
        S.step(); S.beat([9, 10, 11, 12], 'Neighbors', `Four numbers stand at the cut: ${b(la)} and ${b(ra)} in A, ${b(lb)} and ${b(rb)} in B. We compare them ${b('across')}.`, () => S.color('now', LA, RA, LB, RB));
        // One comparison across the cut. The color says how it went.
        const across = (name, x, X, y, Y, yes, no) => S.beat(13, name, x <= y ? yes : no, S.sum([[X, 'now', x], x <= y ? '≤' : '>', [Y, 'now', y]], { bad: x <= y ? [] : [0, 1], then: () => S.color(x <= y ? 'done' : 'bad', X, Y) }));
        across('leftA fits?', la, LA, rb, RB, `${b('Yes')}. The ${la} on the left isn’t larger than the ${rb} on the right.`, `${b('No')}. The ${la} is on the left, but it’s ${b('larger')} than the ${rb} on the right.`);
        if (!many) across('leftB fits?', lb, LB, ra, RA, `${b('Yes')}. The ${lb} isn’t larger than the ${ra}. So nothing on the left is larger than anything on the right.`, `${b('No')}. The ${lb} is on the left, but it’s ${b('larger')} than the ${ra} on the right.`);
        S.step();
        if (many) S.beat([17, 18], 'Move r', `${c('leftA')} is too large, so ${b(i)} from A are ${b('too many')}. ${c('r')} goes to ${b(i - 1)}.`, () => { r = i - 1; sides(i); look(); });
        else if (few) S.beat([17, 20], 'Move l', `${c('leftA')} was fine, so ${b(i)} from A are ${b('too few')}. ${c('l')} goes to ${b(i + 1)}.`, () => { l = i + 1; sides(i); look(); });
        else {
          S.beat(14, 'Odd?', `Yes, 11 numbers have ${b('one')} in the middle. It’s the largest one on the left.`, () => { sides(i); S.hide(); }, .7);
          S.beat(15, 'Largest left', `On the left, A ends with the ${la}, and B ends with the ${lb}. The ${b(Math.max(la, lb))} is larger.`, S.sum([[LA, 'now', la], '<', [LB, 'now', lb]], { bad: 0, first: () => S.color('now', LA, LB), then: () => S.color('a', LA) }));
          S.beat(15, 'Return', `So the median is ${b(Math.max(la, lb))}. We never had to merge the lists. 🎉`, () => S.color('done', LB)); return;
        }
      }
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
