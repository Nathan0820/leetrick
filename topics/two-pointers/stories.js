// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], down = v => ['down', v], m = v => `${v}`.replace('-', '−');
  // Bars whose height is their number. Block h0 is the first one.
  const bars = (S, H, unit, { p = 'h', x = 0, w = .74, label = m } = {}) => H.forEach((h, i) => S.row([p + i], x + i, 0, { link: 0, w, h: h * unit || .06, labels: [h ? label(h) : ''] }));
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };
  const range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i);

  return {
  // ---------- The basics ----------
  'basics': { cam: [-.55, 4.6], high: 1.9, tilt: .04, slim: 1, pad: 74, head: 4, room: 265, pins: { left: down('lo'), right: down('hi') },
    set(S) { const A = this.A = [1, 3, 4, 6, 9]; S.shelf('nums', -.55, 4.55); S.row(A.map((_, i) => `h${i}`), 0, 0, { link: 0, w: .76, labels: A }); A.forEach((v, i) => S.size(`h${i}`, .76, .36 + v * .14)); S.tray(`target: ${b(9)}`); },
    run(S) {
      const { A } = this, n = A.length, gone = []; let l = 0, r = n - 1; const look = (o = {}) => { paint(S, n, { dim: gone, a: l, b: r, ...o }); S.pin({ left: `h${l}`, right: `h${r}` }); };
      const add = () => { const [x, y] = [A[l], A[r]]; S.step(); S.beat([2, 3], 'Add', `Add the two numbers: ${x} + ${y} = ${b(x + y)}.`, [() => look(), ...S.sum([[`h${l}`, 'a', x], '+', [`h${r}`, 'b', y], '=', x + y])]); return x + y; };
      S.step(); S.beat(1, 'Two ends', `The numbers are sorted, like stairs. ${c('left')} begins at the smallest one, and ${c('right')} at the largest one.`, () => look());
      let t = add(); S.step(); S.beat([4, 6, 8], 'Too much', `${t} is ${b('more')} than 9. And the 1 is already the smallest partner. So the 9 can’t be in the pair.`, S.sum([[null, 'now', t], '>', 9], { bad: 0, then: () => S.color('bad', `h${r}`) })); S.beat(9, 'Move right', `So the 9 is out, and ${c('right')} goes one step ${b('to the left')}.`, () => { gone.push(r--); look(); });
      t = add(); S.step(); S.beat([4, 6], 'Too little', `${t} is ${b('less')} than 9. And the 6 is the largest partner that’s left. So the 1 can’t be in the pair.`, S.sum([[null, 'now', t], '<', 9], { bad: 0, then: () => S.color('bad', `h${l}`) })); S.beat(7, 'Move left', `So the 1 is out, and ${c('left')} goes one step ${b('to the right')}.`, () => { gone.push(l++); look(); });
      t = add(); S.step(); S.beat(4, 'The target?', `${b('Yes')}, that’s exactly the 9 we want.`, S.sum([[null, 'now', t], '==', 9], { then: () => S.color('done', `h${l}`, `h${r}`) })); S.beat(5, 'Return', `The 3 and the 6 are a pair. We only looked at ${b(3)} of the 10 pairs. 🎉`);
    } },

  // ---------- One pardon ----------
  'one-pardon': { cam: [-.5, 7.55], phone: { high: 4.45 }, high: 3.75, tilt: .05, slim: 1, pad: 46, head: 16, room: 285, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const T = this.T = [...'eabcbdae'], s = this.s = S.narrow ? 3.3 : 2.6; S.shelf('s', -.5, 7.6, s); S.shelf('try', 1.4, 5.7); S.row(T.map((_, i) => `h${i}`), 0, s, { link: 0, w: .74, labels: T });
      // Copies of the middle. They fall down when we try to leave out one letter.
      S.row(range(2, 5).map(i => `t${i}`), 2, s, { link: 0, o: 0, w: .74, labels: T.slice(2, 6) }); S.mark('try', 'the middle, without one letter', 3.5);
    },
    run(S) {
      const { T, s } = this, n = T.length, met = l => [...range(0, l - 1), ...range(n - l, n - 1)], at = (l, r, p = 'h') => S.pin({ left: p + l, right: p + r });
      const same = (l, r, p, lines, more) => S.beat(lines, 'Compare', `${b(T[l])} and ${b(T[r])}: they’re ${b('the same')}.`, S.sum([[p + l, 'a'], '==', [p + r, 'b']], { first: more, then: () => S.color('done', p + l, p + r) }));
      S.step(); S.beat(9, 'Two ends', `A palindrome reads the same from ${b('both sides')}. So we begin at both ends.`, () => { at(0, 7); paint(S, n, { now: [0, 7] }); });
      for (const l of [0, 1]) { S.step(); same(l, n - 1 - l, 'h', [10, 11]); S.beat([14, 15], 'Move both', `So both go ${b('one step')} to the middle.`, () => { at(l + 1, n - 2 - l); paint(S, n, { done: met(l + 1), now: [l + 1, n - 2 - l] }); }); }
      S.step(); S.beat([10, 11], 'Compare', `${b('b')} and ${b('d')}: they’re ${b('different')}.`, S.sum([['h2', 'a'], '≠', ['h5', 'b']], { bad: [0, 1], then: () => S.color('bad', 'h2', 'h5') }));
      S.beat([12, 13], 'One pardon', `We may delete one letter. The ${b('b')} or the ${b('d')}? There are only two ways, so try both.`, () => S.color('now', 'h2', 'h5'));
      const fork = (skip, l, r) => [() => { for (const i of range(2, 5)) { S.show(`t${i}`, 0); S.move(`t${i}`, i, s, 0); S.color('', `t${i}`); } S.hide(); paint(S, n, { done: met(2), bad: skip, dim: range(l, r) }); }, () => range(l, r).forEach(i => { S.show(`t${i}`); S.move(`t${i}`, i, 0, 0); }), () => { at(l, r, 't'); S.color('now', `t${l}`, `t${r}`); }];
      S.step(); S.beat(12, 'Without b', `First, leave out the ${b('b')}. Then the middle is only ${b('c b d')}.`, fork(2, 3, 5));
      S.step(); S.beat([2, 3, 4], 'Compare', `${b('c')} and ${b('d')} are different, too. But the pardon is ${b('used up')}. So this way fails.`, S.sum([['t3', 'a'], '≠', ['t5', 'b']], { bad: [0, 1], then: () => S.color('bad', 't3', 't5') }));
      S.step(); S.beat(13, 'Without d', `So put the b back, and leave out the ${b('d')}. Then the middle is ${b('b c b')}.`, fork(5, 2, 4));
      S.step(); same(2, 4, 't', [2, 3]); S.beat([5, 6], 'Move both', `Both go one step to the middle. Now they ${b('meet')} at the c.`, () => { at(3, 3, 't'); S.color('now', 't3'); });
      S.step(); S.beat([2, 7], 'They met', `There’s nothing left to compare. Without the d, it’s a palindrome: ${b('True')}. 🎉`, () => { S.color('done', 't3'); paint(S, n, { done: range(0, 7).filter(i => i !== 5), bad: 5 }); });
    } },

  // ---------- Two calendars ----------
  'two-calendars': { cam: [-.2, 7.85], phone: { high: 4.4 }, high: 4, tilt: .03, slim: 1, pad: 44, head: 8, room: 320, pins: { i: up('lo'), j: down('hi') },
    set(S) {
      // One hour is .32 wide, so every block is as long as its time.
      const A = this.A = [[0, 2], [5, 10], [13, 23]], B = this.B = [[1, 5], [8, 12], [15, 24]], U = this.U = .32, q = S.narrow ? 2.35 : 1.98, p = q + 1.04, bar = (id, [x, y], s, c, o = 1) => S.row([id], (x + y) / 2 * U, s, { link: 0, w: Math.max(.16, (y - x) * U - .05), h: .52, c, o, labels: [''] });
      S.shelf('A', -.2, 7.8, p); S.shelf('B', -.2, 7.8, q); S.shelf('both', -.2, 7.8); A.forEach((t, i) => bar(`a${i}`, t, p, 'a')); B.forEach((t, i) => bar(`b${i}`, t, q, 'b')); for (const [i, l] of [A, B].entries()) l.forEach(([x, y], k) => S.label(`${'ab'[i]}${k}`, S.narrow && y < 3 ? '' : `${x}–${y}`));
      this.R = [[1, 2], [5, 5], [8, 10], [15, 23]]; this.R.forEach((t, i) => bar(`r${i}`, t, 0, 'done', 0)); S.label('r3', '15–23');
      S.put('win', 0, -.12, { s: q, h: 1.68, o: 0, w: .3, d: .8, c: 'window' }); S.mark('both', 'both are busy', 4); S.tray(`${c('answer')} –`);
    },
    run(S) {
      const { A, B, U } = this, R = []; let i = 0, j = 0;
      const pane = (x, y) => { S.show('win'); Object.assign(S.now.block.win, { x: (x + y) / 2 * U, w: Math.max(.2, (y - x) * U) }); }, tray = () => S.tray(`${c('answer')} ${R.length ? R.map(([x, y]) => b(`${x}–${y}`)).join(', ') : '–'}`);
      const look = () => { A.forEach((_, k) => S.color(k < i ? 'dim' : k === i ? 'now' : 'a', `a${k}`)); B.forEach((_, k) => S.color(k < j ? 'dim' : k === j ? 'now' : 'b', `b${k}`)); S.pin({ i: A[i] ? `a${i}` : null, j: B[j] ? `b${j}` : null }); };
      S.step(); S.beat(1, 'Start', `Two calendars, and a longer block is a longer time. Compare the ${b('first')} time of both.`, look);
      while (i < A.length && j < B.length) {
        const [p, q] = A[i], [r, t] = B[j], x = Math.max(p, r), y = Math.min(q, t); S.step();
        S.beat([3, 4], 'Later start', `One starts at ${p}, the other at ${r}. ${b('Both')} are there only from the later one on: ${b(x)}.`, S.sum([[null, 'a', p], '<', [null, 'b', r]].map((v, k) => k === 1 && p > r ? '>' : v), { bad: p > r ? 1 : 0, quick: 1, first: look }));
        S.beat(5, 'Earlier end', x <= y ? `One ends at ${q}, the other at ${t}. So it’s over at the earlier one: ${b(y)}.` : `One ends at ${q}, the other at ${t}. The earlier one is ${b(y)}. But they only start at ${x}!`, [...S.sum([[null, 'a', q], q < t ? '<' : '>', [null, 'b', t]], { bad: q < t ? 1 : 0, quick: 1 }), ...(x <= y ? [() => pane(x, y)] : [])]);
        if (x > y) S.beat(6, 'Overlap?', `${x} is after ${y}. So there’s ${b('no moment')} when both are busy.`, S.sum([[null, 'now', x], '>', y], { bad: [0, 1] }));
        else { const k = R.length; S.step(); S.beat([6, 7], 'Write down', x === y ? `They only touch, at ${b(x)}. That counts, too: from 5 to 5.` : `Both are busy from ${b(x)} to ${b(y)}. That’s a part of the answer.`, [() => S.show('win', 0), () => { S.show(`r${k}`); R.push([x, y]); tray(); }]); }
        const first = q < t; S.step();
        S.beat(first ? [8, 9] : [8, 10, 11], 'Who’s over?', `The ${b(first ? 'upper' : 'lower')} one ends first, at ${b(first ? q : t)}. Everything later in the other list starts after that. So go on ${first ? 'above' : 'below'}.`, [...S.sum([[null, 'a', q], first ? '<' : '>', [null, 'b', t]], { quick: 1 }), () => { if (first) i++; else j++; look(); }]);
      }
      S.step(); S.beat([3, 12], 'Return', `The upper list is ${b('used up')}. So nobody can meet anymore, and the answer has ${b(4)} times. 🎉`, () => { S.hide(); B.forEach((_, k) => S.color('dim', `b${k}`)); });
    } },

  // ---------- One reads, one writes ----------
  'read-and-write': { cam: [-.45, 7.6], high: 1.95, tilt: .05, slim: 1, pad: 62, head: 18, room: 265, pins: { num: up('mid'), 'write − 2': up('lo'), read: down('hi'), write: down('lo') },
    set(S) { const N = this.N = [1, 1, 1, 2, 2, 3, 3, 3]; S.shelf('nums', -.5, 7.6); S.row(N.map((_, i) => `h${i}`), 0, 0, { link: 0, w: .74, labels: N }); S.row(['k'], 0, 0, { link: 0, o: 0, w: .74, labels: [''] }); },
    run(S) {
      const { N } = this, A = [...N], n = A.length; let w = 0;
      // Green is kept, faded is left over, and white is new.
      const look = r => { for (let i = 0; i < n; i++) S.color(i < w ? 'done' : i < r ? 'dim' : '', `h${i}`); };
      S.step(); S.beat(1, 'Start', `${c('write')} shows the next free place. Everything before it is kept, so that’s nothing yet.`, () => S.pin({ write: 'h0' }));
      for (let r = 0; r < n; r++) {
        const x = A[r], back = A[w - 2], room = w < 2 || x !== back, at = w; S.step();
        S.beat(2, 'Read', `${c('read')} stands at index ${r}, and picks up a copy of the ${b(x)}. That’s ${c('num')}.`, [() => { look(r); S.hide('num', 'write − 2'); S.pin({ read: `h${r}` }); S.color('now', `h${r}`); S.show('k', 0); S.move('k', r, 0, 0); S.label('k', x); S.color('now', 'k'); }, () => { S.show('k'); S.move('k', r, 0, .95); S.pin({ num: 'k' }); }]);
        if (w < 2) S.beat(3, 'Room?', w ? `Only ${b('one')} number is kept. Two are allowed, so there’s room.` : `Nothing is kept yet, so there’s room.`, S.sum([[null, 'now', w], '<', 2]));
        else S.beat(3, 'Room?', room ? `Two places back is a ${b(back)}, and not a ${x}. So there aren’t two copies of the ${x} yet.` : `Two places back is a ${b(x)}, too. The kept part is sorted, so the one after it is also a ${x}. That’s two copies!`, [() => { S.pin({ 'write − 2': `h${w - 2}` }); S.color('a', `h${w - 2}`); }, ...S.sum([['k', 'now'], room ? '≠' : '==', [`h${w - 2}`, 'a']], { bad: room ? [] : 0 })]);
        if (!room) { S.beat(3, 'Drop it', `The third copy is ${b('dropped')}. Nothing is written, so ${c('write')} waits at index ${w}.`, [() => { S.hide('num', 'write − 2'); S.color('bad', 'k'); }, () => { S.show('k', 0); look(r + 1); }]); continue; }
        A[w] = x; w++;
        S.beat(4, 'Write', at === r ? `${c('write')} stands at index ${at}, too. So the ${x} stays where it was.` : `Put the ${b(x)} down at index ${at}, where ${c('write')} stands. We’ve already read the old ${N[at]} there, so nothing is lost.`, [...(at === r ? [] : [() => { S.hide('num', 'write − 2'); S.color('done', `h${w - 3}`); S.move('k', at, 0, .95); }]), () => { S.hide('num', 'write − 2'); S.move('k', at, 0, 0); }, () => { S.show('k', 0); S.label(`h${at}`, x); look(r + 1); }]);
        S.beat(5, 'Move write', `${c('write')} goes to the next free place, index ${w}.`, () => S.pin({ write: `h${w}` }));
      }
      S.step(); S.beat(6, 'Return', `${c('write')} is ${b(w)}, and that’s how many we kept. What’s behind them is only left over. 🎉`, () => { S.hide('read', 'num', 'write − 2'); look(n); });
    } },

  // ---------- Fix some, squeeze the rest ----------
  'fix-and-squeeze': { cam: [-.45, 5.95], high: 2.85, tilt: .05, slim: 1, pad: 44, head: 14, room: 280, phone: { high: 3.75 }, pins: { first: down('mid'), second: down('mid'), left: up('lo'), right: up('hi') },
    set(S) {
      const N = this.N = [-2, -1, 0, 0, 1, 2], from = [4, 2, 1, 3, 0, 5], s = S.narrow ? 2.8 : 1.85; S.shelf('nums', -.5, 5.6, s); S.shelf('answer', -.5, 5.75);
      // Block h0 will be the first one after sorting, so in the beginning, they stand in another order.
      N.forEach((v, i) => S.row([`h${i}`], from[i], s, { link: 0, w: .74, labels: [m(v)] })); for (const t of [0, 1, 2]) for (const j of [0, 1, 2, 3]) S.row([`q${t}${j}`], 0, 0, { link: 0, o: 0, w: .42, h: .5, labels: [''] }); S.mark('answer', 'answer', 2.6);
    },
    run(S) {
      const { N } = this, n = N.length; let i, j, l, r, found = 0;
      const look = o => () => { paint(S, n, { dim: l === undefined ? [] : range(0, n - 1).filter(k => k !== i && k !== j && (k < l || k > r)), ...(i === undefined ? {} : { now: j === undefined ? i : [i, j] }), ...(l === undefined ? {} : { b: r, a: l }), ...o }); S.pin({ first: i === undefined ? null : `h${i}`, second: j === undefined ? null : `h${j}`, left: l === undefined ? null : `h${l}`, right: r === undefined ? null : `h${r}` }); };
      const add = () => { const t = N[i] + N[j] + N[l] + N[r]; S.beat([10, 11, 12], 'Add up', `The two fixed numbers, plus ${c('left')} and ${c('right')}. That makes ${b(m(t))}.`, S.sum([[`h${i}`, 'now'], '+', [`h${j}`, 'now'], '+', [`h${l}`, 'a'], '+', [`h${r}`, 'b'], '=', m(t)])); return t; };
      const fix = (lines, name, text) => { S.beat(lines, name, text, () => { l = r = undefined; look()(); }); };
      S.step(); S.beat(1, 'Sort', `First, sort the numbers. Then we know who’s larger: it’s always ${b('further right')}.`, () => N.forEach((_, k) => { S.move(`h${k}`, k); S.hop(`h${k}`); }), 1.4); S.beat(2, 'Empty list', `The sets of four will go into the ${c('answer')}.`, null, .5);
      for (let p = 0; p < n - 3; p++) for (let q = p + 1; q < n - 2; q++) {
        S.step(); if (q === p + 1) { i = p; j = undefined; fix(p ? [3, 4] : 3, 'Fix one', `${c('first')} holds the ${b(m(N[p]))}. ${p ? 'It’s a new number, so go on.' : 'It stays here for a while.'}`); } j = q;
        if (q > p + 1 && N[q] === N[q - 1]) { fix(6, 'Next one', `${c('second')} goes on to the next number. That’s a ${b(m(N[q]))} again.`); S.beat([7, 8], 'Skip it', `We’ve just had the pair ${m(N[p])} and ${m(N[q])}. It would only give the ${b('same sets')} again.`, [...S.sum([[`h${q}`, 'now'], '==', [`h${q - 1}`, '']]), look({ now: p, bad: q })]); continue; }
        fix(q > p + 1 ? [6, 7] : 6, 'Fix two', `${c('second')} holds the ${b(m(N[q]))}. Together, that’s ${m(N[p] + N[q])}, so the other two must make ${b(m(-N[p] - N[q]))}.`);
        S.beat(9, 'Two ends', `${c('left')} starts right behind them, and ${c('right')} at the end. From here on, it’s Two Sum on a sorted row.`, () => { l = q + 1; r = n - 1; look()(); });
        for (let first = true; l < r; first = false) {
          S.step(); const t = add(), was = t < 0 ? N[l] : N[r];
          if (t < 0) { S.beat(13, 'Too small?', `${b('Yes')}, it’s below 0. The ${m(was)} already has the largest partner there is. So the ${m(was)} can’t work.`, [...S.sum([[null, 'now', m(t)], '<', 0], { bad: 0 }), look({ bad: l })]); S.beat(14, 'Move left', `So ${c('left')} leaves the ${m(was)} behind, and goes to a larger number.`, () => { l++; look()(); }); }
          else if (t > 0) { S.beat([13, 15], 'Too large?', `${b('Yes')}, it’s above 0. The ${m(was)} already has the smallest partner there is. So the ${m(was)} can’t work.`, [...S.sum([[null, 'now', m(t)], '>', 0], { bad: 0 }), look({ bad: r })]); S.beat(16, 'Move right', `So ${c('right')} leaves the ${m(was)} behind.${l === r - 1 ? ' Now both stand at the same place, so this pair is done.' : ''}`, () => { r--; look()(); }); }
          else {
            const four = [i, j, l, r], at = found++; S.beat([13, 15, 17], 'Exactly 0', `Not too small, and not too large. That’s ${b('a match')}!`, S.sum([[null, 'now', 0], '==', 0], { then: look({ done: four, now: [] }) }));
            S.beat([18, 19], 'Write down', `The four numbers go into the ${c('answer')}.`, four.map((k, x) => () => S.copy(`q${at}${x}`, `h${k}`, -.15 + at * 2.02 + x * .45, 0, { c: 'done', h: .5 })), .6);
            S.beat([20, 21, 22], 'Move both', `Each number has just one fitting partner here, so ${b('both')} move on. Now they’ve met, and this pair is done.`, () => { l++; r--; look()(); });
          }
        }
      }
      S.step(); S.beat(25, 'Return', `${b('Three')} different sets, and no set came twice. 🎉`, () => { S.hide(); paint(S, n, {}); });
    } },

  // ---------- Pair the extremes ----------
  'heaviest-first': { cam: [-.45, 6.6], high: 3.4, tilt: .05, slim: 1, pad: 48, head: 14, room: 290, phone: { high: 4.1, pins: { light: down('lo'), heavy: up('hi') } }, pins: { light: up('lo'), heavy: up('hi') },
    set(S) {
      const N = this.N = [1, 2, 3, 3, 4, 5, 6], from = [5, 0, 2, 6, 4, 1, 3], U = this.U = .23, s = S.narrow ? 2.6 : 1.9; S.shelf('people', -.5, 6.55, s); this.X = [.35, 2.15, 3.95, 5.75]; this.X.forEach((x, i) => { S.shelf(`boat${i}`, x - .6, x + .6, 0); S.mark(`boat${i}`, `boat ${i + 1}`, x); });
      // The pointers stand at the places in the row, not at the people. So they stay when somebody gets into a boat.
      N.forEach((v, i) => { S.row([`p${i}`], i, s, { link: 0, o: 0, w: .74, h: v * U, labels: [''] }); S.row([`h${i}`], from[i], s, { link: 0, w: .74, h: v * U, labels: [v] }); }); S.tray(`<span>${c('limit')} ${b(6)}</span> <span>${c('boats')} ${b(0)}</span>`);
    },
    run(S) {
      const { N, U, X } = this, n = N.length; let l = 0, h = n - 1, boats = 0; const look = () => { paint(S, n, { ...(l <= h ? { a: l, b: h } : {}) }); for (const k of gone) S.color('done', `h${k}`); S.pin({ light: `p${l}`, heavy: `p${h}` }); }, gone = [];
      S.step(); S.beat(1, 'Sort', `Line everyone up by ${b('weight')}.`, () => N.forEach((_, k) => { S.move(`h${k}`, k); S.hop(`h${k}`); }), 1.4); S.beat([2, 3], 'Two ends', `${c('light')} stands at the lightest one, and ${c('heavy')} at the heaviest one.`, look);
      while (l <= h) {
        const [p, q] = [l, h], t = N[p] + N[q], ok = t <= 6, x = X[boats]; S.step(); S.beat([4, 5], 'Weigh', `Try the heaviest one with the lightest one: ${N[p]} + ${N[q]} = ${b(t)}.`, S.sum([[`h${p}`, 'a'], '+', [`h${q}`, 'b'], '=', t]));
        S.beat(5, 'Fits?', ok ? `${b('Yes')}, a boat carries 6. So they can share one.` : `${b('No')}, a boat only carries 6. Even the lightest one is too much. So ${b('nobody')} can go with the ${N[q]}.`, S.sum([[null, 'now', t], ok ? '≤' : '>', [null, 'dummy', 6]], { bad: ok ? [] : 0 }));
        const last = q - p === 1, away = k => S.size(`p${k}`, .74, .06), enter = [() => { S.move(`h${q}`, x, 0); S.color('done', `h${q}`); away(q); }];
        if (ok) { S.beat(6, 'Get in', `Both get into boat ${boats + 1}. So ${c('light')} goes on to the next one${last ? '. But nobody’s left there' : ''}.`, [...enter, () => { S.move(`h${p}`, x, N[q] * U); S.color('done', `h${p}`); away(p); }, () => { gone.push(p, q); l++; look(); }]); S.step(); }
        S.beat(7, ok ? 'Move heavy' : 'Go alone', ok ? (last ? `${c('heavy')} moves on, too. Now the two have ${b('passed each other')}, so everyone has a boat.` : `${c('heavy')} goes to the next one, the ${N[q - 1]}.`) : `The ${N[q]} gets a boat ${b('alone')}, and ${c('heavy')} goes on to the ${N[q - 1]}.`, [...(ok ? [] : [...enter, () => gone.push(q)]), () => { h--; look(); }]); boats++;
        S.beat(8, 'Count it', `That’s boat number ${b(boats)}.`, () => S.tray(`<span>${c('limit')} ${b(6)}</span> <span>${c('boats')} ${b(boats)}</span>`), .6);
      }
      S.step(); S.beat([4, 9], 'Return', `Everyone is across, with ${b(boats)} boats. 🎉`, () => S.hide());
    } },

  // ---------- Fill from the back ----------
  'fill-from-back': { cam: [-.45, 5.6], high: 2.6, tilt: .05, slim: 1, pad: 62, head: 18, room: 285, phone: { high: 2.85 }, pins: { last1: up('lo'), last2: up('hi'), write: down('mid') },
    set(S) { const s = this.s = S.narrow ? 2.1 : 1.85; S.shelf('nums2', 2.5, 5.6, s); S.shelf('nums1', -.5, 5.6); S.row(range(0, 5).map(i => `h${i}`), 0, 0, { link: 0, w: .74, labels: [1, 4, 6, 0, 0, 0] }); S.row(['g0', 'g1', 'g2'], 3, s, { link: 0, w: .74, labels: [2, 3, 7] }); S.row(['k'], 0, 0, { link: 0, o: 0, w: .74, labels: [''] }); S.color('dim', 'h3', 'h4', 'h5'); S.mark('nums2', 'nums2', 2.02, s + .32); S.mark('nums1', 'nums1', 5.2); },
    run(S) {
      const A = [1, 4, 6, 0, 0, 0], B = [2, 3, 7]; let p = 2, q = 2, w = 5;
      // Green is finished, blue and pink are compared, and faded cells are free: we don’t need them anymore.
      const look = () => { paint(S, 6, { dim: range(p + 1, w), done: range(w + 1, 5), a: p }); paint(S, 3, { dim: range(q + 1, 2), b: q < 0 ? [] : q }, 'g'); S.pin({ last1: `h${p}`, last2: q < 0 ? null : `g${q}`, write: `h${w}` }); };
      S.step(); S.beat(1, 'Two ends', `${c('last1')} and ${c('last2')} stand at the last number of each list. That’s the ${b('largest')} one of its list.`, () => { look(); S.pin({ write: null }); }); S.beat(2, 'Write', `${c('write')} stands at the last free cell. The largest number of all belongs there.`, look);
      while (q >= 0) {
        const one = A[p] > B[q], x = one ? A[p] : B[q], src = one ? `h${p}` : `g${q}`, at = w; S.step();
        S.beat([3, 4], 'Compare', `The ${b(A[p])} or the ${b(B[q])}? The ${x} is ${b('larger')}, so it belongs further back.`, S.sum([[`h${p}`, 'a'], one ? '>' : '<', [`g${q}`, 'b']], { bad: one ? 1 : 0 }));
        S.beat(one ? 5 : 8, 'Write', `Write the ${b(x)} into the free cell at index ${at}.${one ? ' Its old cell is free now.' : ''}`, [() => S.copy('k', src, at, 0, { c: 'now' }), () => { S.label(`h${at}`, x); S.color('done', `h${at}`); S.color('dim', src); S.show('k', 0); }]); A[w] = x;
        S.beat(one ? 6 : 9, one ? 'Move last1' : 'Move last2', one ? `The ${x} is done. So ${c('last1')} goes to the next smaller one, the ${A[p - 1]}.` : q ? `The ${x} is done. So ${c('last2')} goes to the next smaller one, the ${B[q - 1]}.` : `The ${x} was the last one. Now ${c('nums2')} is ${b('used up')}.`, () => { one ? p-- : q--; look(); });
        S.beat(10, 'Move write', `And ${c('write')} goes one cell to the left, to index ${w - 1}.`, () => { w--; look(); });
      }
      S.step(); S.beat(3, 'Done', `The ${b(1)} is still there, but it’s ${b('already in its place')}. So everything is sorted, without a second array. 🎉`, () => { S.hide(); paint(S, 6, { done: range(0, 5) }); });
    } },

  // ---------- Start in the right corner ----------
  'right-corner': { back: [.26, -.78], deep: .92, flat: 1, slim: 1, tilt: 0, cam: [-.65, 4.5], high: 3.72, pad: 34, head: 8, room: 300, pins: {},
    set(S) { this.M = [[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]]; S.floor('ground', -.6, 3.6, -.14, 4.06); this.M.forEach((w, y) => w.forEach((v, x) => S.put(`g${y}${x}`, x, 3 - y, { label: v, h: .16 }))); S.tray(`<span>${c('target')} ${b(13)}</span>`); },
    run(S) {
      const { M } = this, T = 13, G = [0, 1, 2, 3], id = (y, x) => `g${y}${x}`; let y = 0, x = 3;
      const look = (bad = []) => { for (const v of G) for (const u of G) S.color(v < y || u > x ? 'dim' : '', id(v, u)); S.color('bad', ...bad); S.color('now', id(y, x)); S.tray(`<span>${c('target')} ${b(T)}</span> <span>${c('row')} ${b(y)}</span> <span>${c('col')} ${b(x)}</span>`); };
      S.step(); S.beat(1, 'Top right', `Begin in this corner. To the left, the numbers get ${b('smaller')}. Down, they get ${b('larger')}. So we always know where to go.`, () => look());
      while (M[y][x] !== T) {
        const v = M[y][x], big = v > T; S.step(); S.beat(big ? [2, 3] : [2, 3, 5], 'Compare', `The ${b(v)} is ${b(big ? 'too large' : 'too small')}. We’re looking for the 13.`, S.sum([[id(y, x), 'now'], big ? '>' : '<', [null, 'dummy', T]], { bad: 0 }));
        if (big) { S.beat(3, 'Who’s out?', y < 3 ? `Everything ${b('below')} the ${v} is even larger. So the whole column is out.` : `Nothing is left below the ${v}. So the whole column is out.`, () => { look(G.filter(u => u > y).map(u => id(u, x))); S.color('bad', id(y, x)); }); S.beat(4, 'Go left', `${c('col')} goes one to the left, to the ${b(M[y][x - 1])}.`, [() => { G.forEach(u => S.color('dim', id(u, x))); }, () => { x--; look(); }]); }
        else { S.beat(5, 'Who’s out?', `Everything ${b('to its left')} is even smaller. So the whole row is out.`, () => { look(G.filter(u => u < x).map(u => id(y, u))); S.color('bad', id(y, x)); }); S.beat(6, 'Go down', `${c('row')} goes one down, to the ${b(M[y + 1][x])}.`, [() => { G.forEach(u => S.color('dim', id(y, u))); }, () => { y++; look(); }]); }
      }
      S.step(); S.beat([2, 3, 5, 7], 'Compare', `Not larger, and not smaller. It’s ${b('the 13')}!`, S.sum([[id(y, x), 'now'], '==', [null, 'dummy', T]], { then: () => S.color('done', id(y, x)) })); S.beat(8, 'Return', `Found, after looking at only ${b(6)} of the 16 numbers. 🎉`);
    } },

  // ---------- Chase a difference ----------
  chase: { cam: [-.45, 7.3], high: 2.35, tilt: .05, slim: 1, pad: 60, head: 6, room: 270, pins: { left: down('lo'), right: down('hi') },
    set(S) {
      const N = this.N = [1, 1, 3, 4, 5], from = [1, 3, 0, 2, 4], U = this.U = .32; S.shelf('nums', -.5, 4.6); S.shelf('gap', 5.2, 7.3); N.forEach((v, i) => S.row([`h${i}`], from[i], 0, { link: 0, w: .74, h: v * U, labels: [v] }));
      S.row(['gap'], 5.7, 0, { link: 0, o: 0, w: .74, h: U, labels: [''] }); S.row(['k'], 6.75, 0, { link: 0, w: .74, h: 2 * U, c: 'dummy', labels: [2] }); S.mark('gap', 'gap', 5.7); S.mark('k', 'k', 6.75); S.tray(`<span>${c('count')} ${b(0)}</span>`);
    },
    run(S) {
      const { N, U } = this, n = N.length; let l = 0, r = 1, count = 0; const look = (o = {}) => { paint(S, n, { dim: range(0, l - 1), b: r < n ? r : [], a: l, ...o }); S.pin({ left: `h${l}`, right: r < n ? `h${r}` : null }); };
      S.step(); S.beat(1, 'Sort', `First, sort the numbers. Now they stand like ${b('stairs')}.`, () => N.forEach((_, k) => { S.move(`h${k}`, k); S.hop(`h${k}`); }), 1.4); S.beat(2, 'Start', `Both pointers begin in front. We want two numbers that are exactly ${b('2 apart')}.`, () => look());
      while (r < n) {
        const g = N[r] - N[l], x = g < 2 ? '<' : g > 2 ? '>' : '=='; S.step();
        S.beat([3, 4], 'Gap', `How far apart are they? ${N[r]} − ${N[l]} = ${b(g)}.`, S.sum([[`h${r}`, 'b'], '−', [`h${l}`, 'a'], '=', g], { to: 'gap', then: () => { S.size('gap', .74, g * U || .05); S.label('gap', g || ''); S.color('now', 'gap'); S.show('gap'); } }));
        S.beat(g < 2 ? 5 : [5, 7], 'Compare', g < 2 ? `The gap is ${b('too small')}. So we need a larger number on the right.` : g > 2 ? `The gap is ${b('too large')}. So the left number has to come closer.` : `Exactly ${b(2)}. That’s what we want!`, S.sum([['gap', 'now', g], x, ['k', 'dummy']], { bad: g === 2 ? [] : 0, then: () => S.color(g === 2 ? 'done' : 'bad', 'gap') }));
        if (g < 2) S.beat(6, 'Move right', `So ${c('right')} runs ahead, to the ${b(N[r + 1])}.`, () => { S.show('gap', 0); r++; look(); });
        else if (g > 2) S.beat(8, 'Move left', `So ${c('left')} follows, to the ${b(N[l + 1])}.`, () => { S.show('gap', 0); l++; look(); });
        else {
          const [p, q] = [l, r]; count++; const k = count; S.beat([9, 10], 'Count it', `The ${N[p]} and the ${N[q]} are ${b(k === 1 ? 'our first pair' : 'another pair')}.`, () => { look({ done: [p, q] }); S.tray(`<span>${c('count')} ${b(k)}</span>`); });
          S.beat([11, 12, 13], 'Move both', q < n - 1 ? `This pair is done, so both go one step on. The ${N[q + 1]} is a new number, so ${c('right')} can stay there.` : `This pair is done, so both go one step on. But ${c('right')} has ${b('left the row')}.`, () => { S.show('gap', 0); l++; r++; look(); });
        }
      }
      S.step(); S.beat([3, 16], 'Return', `One chase found all the pairs: ${b(count)} of them. 🎉`, () => { S.hide(); paint(S, n, {}); });
    } },

  // ---------- Glue a front to a back ----------
  glue: { cam: [-.45, 8.2], high: 2.3, tilt: .03, slim: 1, pad: 62, head: 26, room: 270, pins: { left: up('lo'), right: up('hi') },
    set(S) {
      const N = this.N = [1, 2, 3, 10, 4, 2, 3, 5], tall = v => .28 + v * .13; S.shelf('arr', -.5, 7.6); N.forEach((v, i) => { S.row([`h${i}`], i, 0, { link: 0, w: .74, h: tall(v), labels: [v] }); S.mark(`m${i}`, `${i}`, i); });
      // The place behind the row. Nobody sees it, but right can stand there.
      S.row(['h8'], 8, 0, { link: 0, o: 0, w: .74, h: .4, labels: [''] }); S.put('win', 0, -.12, { h: 1.72, o: 0, w: .9, d: .8, c: 'window' }); S.tray(`<span>${c('best')} ${b('–')}</span>`);
    },
    run(S) {
      const { N } = this, n = N.length; let l = -1, r = n - 1, best = null; const tray = () => S.tray(`<span>${c('best')} ${b(best ?? '–')}</span>`);
      // Blue is the front, pink is the back, and the box of glass is what we take out.
      const look = (o = {}) => { paint(S, n, { ...(best === null ? {} : { dim: range(l + 1, r - 1) }), a: range(0, l), b: range(r, n - 1), ...o }); S.pin({ left: l < 0 ? null : `h${l}`, right: `h${r}` }); if (best === null || r - l < 2) S.show('win', 0); else { S.show('win'); Object.assign(S.now.block.win, { x: (l + r) / 2, w: r - l - 2 + .9 }); } };
      S.step(); S.beat([1, 2], 'Start', `First, find the sorted ${b('back')}. ${c('right')} begins at the last number.`, () => look());
      while (N[r - 1] <= N[r]) { S.step(); S.beat(3, 'Compare', `Is the ${b(N[r - 1])} at most ${N[r]}? ${b('Yes')}, so it still goes up here.`, S.sum([[`h${r - 1}`, 'now'], '≤', [`h${r}`, 'b']])); S.beat(4, 'Move right', `So the ${N[r - 1]} belongs to the back, too.`, () => { r--; look(); }); }
      S.step(); S.beat(3, 'Compare', `Is the ${b(N[r - 1])} at most ${N[r]}? ${b('No')}, it’s larger. So the back ends here.`, S.sum([[`h${r - 1}`, 'now'], '>', [`h${r}`, 'b']], { bad: 0 })); S.beat([5, 7], 'First cut', `We could take out everything before the back: ${b(r)} numbers. That’s our first ${c('best')}.`, () => { best = r; look(); tray(); });
      for (let p = 0; p < n; p++) {
        S.step(); const x = N[p]; S.beat(8, 'Front', `Try to keep a front, too. It goes up to the ${b(x)} at index ${p}.`, () => { S.pin({ left: `h${p}` }); S.color('now', `h${p}`); });
        if (p && x < N[p - 1]) { S.beat([9, 10], 'Up?', `But the ${x} is smaller than the ${N[p - 1]} before it. So the front can’t get any longer. ${b('Stop')}.`, S.sum([[`h${p}`, 'now'], '<', [`h${p - 1}`, 'a']], { bad: 0 })); break; }
        let first = true; const front = () => { l = p; look(); };
        if (p) { S.beat(9, 'Up?', `${b('Yes')}, the ${x} isn’t smaller than the ${N[p - 1]} before it.`, [...S.sum([[`h${p}`, 'now'], '≥', [`h${p - 1}`, 'a']], { quick: 1 }), front]); }
        while (r < n && N[r] < x) {
          if (!first) S.step(); S.beat(11, 'Fit?', `The front ends with ${b(x)}, but the back starts with ${b(N[r])}. That goes ${b('down')}, so it doesn’t fit.`, S.sum([[`h${p}`, 'a'], '>', [`h${r}`, 'b']], { bad: 1, first: front }));
          S.beat(12, 'Move right', r < n - 1 ? `So the ${N[r]} has to go, and the back starts with the ${N[r + 1]}.` : `So the ${N[r]} has to go, too. Now ${b('nothing')} is left of the back.`, () => { r++; look(); }); first = false;
        }
        if (!first) S.step(); const cut = r - p - 1, more = cut < best, old = best;
        S.beat(11, 'Fit?', r < n ? `The front ends with ${b(x)}, and the back starts with ${b(N[r])}. That ${N[r] === x ? 'doesn’t go down' : 'goes up'}, so they ${b('fit')}.` : `${c('right')} is behind the row. There’s no back anymore, so nothing can clash.`, r < n ? S.sum([[`h${p}`, 'a'], '≤', [`h${r}`, 'b']], { first: front }) : front);
        S.beat(13, 'Count', `Between them, ${b(cut)} numbers have to go. ${more ? `That’s less than ${old}, so it’s the new ${c('best')}.` : cut === old ? `That’s just as many as the ${c('best')}.` : `The ${c('best')} only needs ${old}.`}`, S.sum([[null, 'now', cut], more ? '<' : cut === old ? '==' : '>', old], { bad: more ? 1 : cut === old ? [] : 0, then: () => { if (more) { best = cut; tray(); } } }));
      }
      S.step(); S.beat(14, 'Return', `The shortest cut takes out ${b(best)} numbers, for example 10, 4 and 2. The rest never goes down. 🎉`, () => { l = 2; r = 6; look(); S.hide(); });
    } },

  // ---------- Valid Palindrome ----------
  'lc-125': { cam: [-.45, 6.6], high: 3.05, tilt: .06, slim: 1, pad: 26, head: 10, room: 250, pins: { left: up('lo'), right: up('hi') }, ran: { 2: '7,10|2,3,5' },
    set(S) {
      const word = [...'No, on!'].map(x => x === ' ' ? '␣' : x); this.word = word; S.shelf('s', -.5, 6.6, 1.55); S.shelf('low', 1.9, 4.2); S.row(word.map((_, i) => `h${i}`), 0, 1.55, { link: 0, labels: word }); S.mark('low', 'in lowercase', 3.05);
      word.forEach((x, i) => S.row([`k${i}`], i, 1.55, { link: 0, o: 0, labels: [x] })); S.put('eq', 3.05, 0, { c: 'sign', o: 0, w: .4, h: .74, label: '=' });
    },
    run(S) {
      const { word } = this, n = word.length, ok = [], bad = []; let l = 0, r = n - 1; const look = o => () => { paint(S, n, { done: ok, dim: bad, ...o }); S.pin({ left: `h${l}`, right: `h${r}` }); };
      const name = i => word[i] === '␣' ? 'the space' : `the ${b(word[i])}`, cap = t => t[0].toUpperCase() + t.slice(1);
      const both = () => {
        const [i, j] = [l, r], low = word[i].toLowerCase(); S.step(); S.beat([2, 3, 5], 'Two letters?', `Yes, ${name(i)} and ${name(j)} are both letters.`, look({ now: [i, j] }));
        S.beat(7, 'Compare', `In lowercase, that’s ${b(low)} and ${b(word[j].toLowerCase())}. They’re ${b('the same')}.`, [() => { for (const [k, x] of [[i, 2.55], [j, 3.55]]) { S.show(`k${k}`); S.color('now', `k${k}`); } }, () => { for (const [k, x] of [[i, 2.4], [j, 3.7]]) { S.move(`k${k}`, x, 0); S.label(`k${k}`, word[k].toLowerCase()); } }, () => { S.show('eq'); S.color('done', `k${i}`, `k${j}`); }]);
        S.beat(10, 'Move both', `So both pointers go one step ${b('inward')}.`, () => { ok.push(i, j); l++; r--; look()(); S.show('eq', 0); S.show(`k${i}`, 0); S.show(`k${j}`, 0); });
      };
      S.step(); S.beat(1, 'Start', `${c('left')} stands at the first sign, and ${c('right')} at the last one.`, look());
      S.step(); S.beat([2, 3], 'Left?', `${cap(name(0))} on the left is a letter. That’s fine.`, look({ now: 0 })); S.beat([5, 6], 'Skip', `But the ${b('!')} on the right isn’t a letter. So ${c('right')} just walks past it.`, [look({ bad: r }), () => { bad.push(r--); look()(); }]);
      both(); both();
      S.step(); S.beat([2, 3], 'Left?', `The ${b('comma')} isn’t a letter, either.`, look({ bad: l })); S.beat(4, 'Skip', `So ${c('left')} walks past it.`, () => { bad.push(l++); look()(); });
      S.step(); S.beat(2, 'They meet', `Both stand at the same place now. So there’s no pair left to compare.`, look()); S.beat(11, 'Return', `Every pair was the same. So it’s a ${b('palindrome')}. 🎉`, () => { S.hide(); paint(S, n, { done: ok, dim: range(0, n - 1).filter(i => !ok.includes(i)) }); });
    } },

  // ---------- Two Sum II ----------
  'lc-167': { cam: [-.4, 7.3], high: 2.55, tilt: .05, slim: 1, pad: 56, head: 4, room: 265, pins: { left: down('lo'), right: down('hi') },
    set(S) {
      const N = this.N = [2, 4, 6, 9, 13], U = this.U = .14; S.shelf('numbers', -.5, 4.6); S.shelf('sum', 5.2, 7.3); bars(S, N, U); bars(S, N, U, { p: 'k' }); N.forEach((_, i) => S.show(`k${i}`, 0));
      S.row(['goal'], 6.75, 0, { link: 0, w: .74, h: 13 * U, c: 'dummy', labels: ['13'] }); S.mark('total', 'total', 5.7); S.mark('goal', 'target', 6.75);
    },
    run(S) {
      const { N, U } = this, n = N.length, gone = []; let l = 0, r = n - 1; const look = o => () => { paint(S, n, { dim: gone, a: l, b: r, ...o }); S.pin({ left: `h${l}`, right: `h${r}` }); };
      // Copies of the two numbers stand on each other, next to the target.
      const add = () => { const [i, j] = [l, r]; S.beat([2, 3], 'Add', `Put the ${b(N[i])} on top of the ${b(N[j])}. Together, that’s ${b(N[i] + N[j])}.`, [() => { look()(); for (const k of range(0, n - 1)) { S.show(`k${k}`, 0); S.move(`k${k}`, k, 0); } S.show(`k${i}`); S.show(`k${j}`); S.color('a', `k${i}`); S.color('b', `k${j}`); }, () => { S.move(`k${j}`, 5.7, 0); S.move(`k${i}`, 5.7, N[j] * U); }, ...S.sum([[`h${i}`, 'a'], '+', [`h${j}`, 'b'], '=', N[i] + N[j]])]); }, vs = (x, then) => S.sum([[null, 'now', N[l] + N[r]], x, ['goal', 'dummy']], { bad: x === '==' ? [] : 0, then });
      const away = () => { for (const k of range(0, n - 1)) S.show(`k${k}`, 0); };
      S.step(); S.beat(1, 'Start', `The numbers are sorted, like stairs. ${c('left')} begins at the smallest one, and ${c('right')} at the largest one.`, look()); 
      S.step(); add(); S.beat(4, 'Too high', `The tower is ${b('higher')} than the target. We need less, so only the right one can help: on its left are smaller numbers.`, vs('>', () => S.color('bad', `k${l}`, `k${r}`))); S.beat(5, 'Move right', `Even the smallest number is too much for the 13. So nobody fits, and the 13 is ${b('gone')}.`, () => { away(); gone.push(r--); look()(); });
      S.step(); add(); S.beat([4, 6], 'Too low', `Now the tower is ${b('too low')}. We need more, and that’s on the right side of ${c('left')}.`, vs('<', () => S.color('bad', `k${l}`, `k${r}`))); S.beat(7, 'Move left', `The 2 already had the largest number that’s left. So the 2 is ${b('gone')}, too.`, () => { away(); gone.push(l++); look()(); });
      S.step(); add(); S.beat([4, 6, 9], 'Found', `${b('Exactly')} as high as the target! Counted from 1, these are the numbers ${b(l + 1)} and ${b(r + 1)}. 🎉`, vs('==', () => { S.color('done', `k${l}`, `k${r}`, `h${l}`, `h${r}`, 'goal'); }));
    } },

  // ---------- 3Sum ----------
  'lc-15': { cam: [-.45, 6], high: 2.95, tilt: .06, slim: 1, pad: 40, head: 14, room: 265, pins: { i: up('mid'), left: up('lo'), right: up('hi') }, ran: { 3: '6|3,4,7' },
    said: { 2: [['left', '1', '5'], ['total', '', '−1']], 3: [['left', '5', '2'], ['i', '0', '1'], ['first', '−4', '−1']], 4: [['left', '2', '3'], ['result', 0, ['[−1, −1, 2]']], ['total', '−1', '0']] },
    set(S) {
      const A = [-1, 0, 1, 2, -1, -4], order = [5, 0, 4, 1, 2, 3]; this.N = order.map(i => A[i]); S.shelf('nums', -.5, 5.6, 1.6); S.shelf('sum', -.5, 3.05); S.shelf('result', 3.75, 5.75);
      // Block h0 will be the first one after sorting, so in the beginning, they stand in another order.
      this.N.forEach((v, i) => S.row([`h${i}`], order[i], 1.6, { link: 0, labels: [m(v)] })); this.N.forEach((v, i) => S.row([`k${i}`], i, 1.6, { link: 0, o: 0, w: .56, h: .5, labels: [m(v)] }));
      S.row(['total'], 2.55, 0, { link: 0, o: 0, h: .5, labels: ['0'] }); for (const t of [0, 1]) for (const j of [0, 1, 2]) S.row([`t${t}${j}`], .05 + j * .64, 0, { link: 0, o: 0, w: .56, h: .5, c: 'done', labels: [m([[-1, -1, 2], [-1, 0, 1]][t][j])] });
      S.mark('sum', 'three numbers', .69); S.mark('total', 'total', 2.55); S.mark('result', 'result', 4.75);
    },
    run(S) {
      const { N } = this, n = N.length; let i = 0, l, r, found = 0; const slot = j => .05 + j * .64;
      const look = o => () => { paint(S, n, { dim: range(0, i - 1), now: i, a: l ?? [], b: r ?? [], ...o }); S.pin({ i: `h${i}`, left: l === undefined || l >= n ? null : `h${l}`, right: r === undefined ? null : `h${r}` }); };
      const empty = () => { for (const k of range(0, n - 1)) { S.show(`k${k}`, 0); S.move(`k${k}`, k, 1.6); } S.show('total', 0); };
      const three = () => [i, l, r].forEach((k, j) => { S.show(`k${k}`); S.move(`k${k}`, slot(j), 0); S.color(['now', 'a', 'b'][j], `k${k}`); }), sum = () => N[i] + N[l] + N[r];
      const total = () => { S.label('total', m(sum())); S.color(sum() ? 'bad' : 'done', 'total'); S.show('total'); }, all = () => [i, l, r].map((k, j) => j ? `${N[k] < 0 ? '−' : '+'} ${Math.abs(N[k])}` : m(N[k])).join(' ');
      const add = () => S.beat([7, 8], 'Add up', `${all()} = ${b(m(sum()))}. ${sum() ? `That’s ${sum() > 0 ? 'too large' : 'too small'}.` : 'That’s what we want!'}`, [() => { look()(); empty(); for (const k of [i, l, r]) S.show(`k${k}`); }, three, total, ...S.sum([['total', undefined, m(sum())], sum() > 0 ? '>' : sum() ? '<' : '==', 0], { bad: sum() ? 0 : [] })]);
      const hit = more => { const t = found++; S.beat([9, 11, 14, 15], 'A triple', `So the three numbers go into the ${c('result')}.`, [() => { empty(); for (const j of [0, 1, 2]) S.show(`t${t}${j}`); }, () => { for (const j of [0, 1, 2]) S.move(`t${t}${j}`, 4.1 + j * .6, t * .52); }]); S.beat([16, 17, 18], 'Move left', more, () => { l++; look()(); }); };
      S.step(); S.beat(1, 'Sort', `First, sort the numbers. Now equal numbers stand ${b('next to each other')}.`, () => N.forEach((_, k) => { S.move(`h${k}`, k); S.hop(`h${k}`); }), 1.4); S.beat(2, 'Empty list', `The triples will go into the ${c('result')}.`, null, .5);
      const take = more => { S.beat([3, 4], `Take ${m(N[i])}`, `Hold the ${b(m(N[i]))} for now.${more || ''}`, () => { l = r = undefined; empty(); look()(); }); S.beat(6, 'Two pointers', `The other two have to make ${b(m(-N[i]) === '−0' ? '0' : m(-N[i]))}. That’s Two Sum II, on the rest of the row.`, () => { l = i + 1; r = n - 1; look()(); }); };
      S.step(); take();
      S.step(); add(); S.beat([9, 11, 12], 'Move left', `Too small, so ${c('left')} goes to a larger number.`, () => { empty(); l++; look()(); });
      S.beat([7, 8, 9, 11, 12], 'Still too small', `The next sums are −3, −2 and −1. So the −4 finds ${b('no partners')}, and the pointers meet.`, [...[2, 3, 4].flatMap(k => [() => { l = k; empty(); look()(); three(); total(); }]), () => { l = 5; empty(); look()(); }]);
      S.step(); i = 1; take();
      S.step(); add(); hit(`${c('left')} goes on to the 0. That’s another number, so it can stay there.`);
      S.step(); add(); S.beat([9, 10], 'Move right', `Too large, so ${c('right')} goes to a smaller number.`, () => { empty(); r--; look()(); });
      S.step(); add(); hit(`Now the pointers meet, so the −1 is done.`);
      S.step(); S.beat([3, 4], 'Take −1', `The next number is a ${b('−1')} again.`, () => { i = 2; l = r = undefined; look()(); }); S.beat(5, 'Skip it', `It would only give the ${b('same triples')} again. So skip it.`, () => S.color('bad', 'h2'));
      S.step(); i = 3; take();
      S.step(); add(); S.beat([9, 10], 'Move right', `Too large, so ${c('right')} moves. The pointers meet, and the 0 is done.`, () => { empty(); r--; look()(); });
      S.step(); S.beat([3, 4, 6, 7], 'The rest', `The 1 and the 2 don’t have two numbers on their right. So they can’t make a triple.`, [() => { i = 4; l = r = undefined; look()(); }, () => { i = 5; look()(); }]); S.beat(20, 'Return', `Two triples, and ${b('none came twice')}. 🎉`, () => { S.hide(); paint(S, n, {}); });
    } },

  // ---------- Container With Most Water ----------
  'lc-11': { cam: [-.45, 5.6], high: 2.55, tilt: .05, slim: 1, pad: 86, head: 14, room: 270, pins: { left: down('lo'), right: down('hi') }, ran: { 2: '4,5,6,7,8|3' },
    said: { 2: [['left', '1', '2'], ['best', '5', '24'], ['water_level', '1', '6'], ['width', '5', '4']], 3: [['left', '2', '3'], ['water_level', '6', '2'], ['width', '4', '3']] },
    set(S) { this.H = [1, 6, 2, 5, 4, 7]; S.shelf('height', -.5, 5.6); bars(S, this.H, .3, { w: .4 }); S.row(['water'], 2.5, 0, { link: 0, o: 0, w: 4.6, h: .3, c: 'water', labels: [''] }); S.now.block.h5.over = 1; S.tray(`${c('best')} ${b(0)}`); },
    run(S) {
      const { H } = this, n = H.length, dry = []; let l = 0, r = n - 1, best = 0; const low = () => Math.min(H[l], H[r]), look = () => { paint(S, n, { dim: dry, a: l, b: r }); S.pin({ left: `h${l}`, right: `h${r}` }); };
      // The water goes from wall to wall, as high as the lower one.
      const fill = () => { S.move('water', (l + r) / 2, 0); S.size('water', r - l - .4, low() * .3); S.show('water'); }, tray = more => S.tray(`${more ? `<span>${low()} × ${r - l} = ${b(low() * (r - l))}</span> ` : ''}<span>${c('best')} ${b(best)}</span>`);
      S.step(); S.beat([1, 2], 'Start', `We begin with the two ${b('outer walls')}, because they’re the farthest apart.`, look);
      for (let k = 1; k < 6; k++) {
        const area = low() * (r - l), more = area > best; S.step();
        S.beat([3, 4, 5], 'Fill it', `The water gets as high as the ${b('lower wall')}: ${low()}. The walls are ${r - l} apart, so that’s ${low()} × ${r - l} = ${b(area)}.`, [look, () => { fill(); tray(1); }, ...S.sum([[`h${H[l] < H[r] ? l : r}`, H[l] < H[r] ? 'a' : 'b'], '×', r - l, '=', area])]);
        S.beat(6, 'Best?', more ? `That’s ${b('more')} than ${best}, so it’s the new best.` : `The best is still ${b(best)}.`, S.sum([[null, 'now', area], more ? '>' : '<', best], { bad: more ? 1 : 0, then: () => { if (more) best = area; tray(1); } }), .7);
        S.beat([7, 8], 'Move left', k === 1 ? `With the wall ${H[l]}, the water never gets higher than ${H[l]}. And all the other pairs are narrower. So this wall is ${b('done')}.` : k === 5 ? `The ${H[l]} is lower, so it’s done. Now the pointers meet.` : `The ${H[l]} is lower than the ${H[r]}. So it’s done, and ${c('left')} moves.`, [...S.sum([[`h${l}`, 'a'], '<', [`h${r}`, 'b']], { bad: 0 }), () => { S.show('water', 0); dry.push(l++); look(); tray(); }]);
      }
      S.step(); S.beat(11, 'Return', `The best pair is the 6 and the 7, with ${b(24)}. We only looked at 5 pairs, and not at all 15. 🎉`, () => { S.hide(); l = 1; r = 5; paint(S, n, { done: [1, 5] }); fill(); });
    } },
  'lc-11/wrong': { cam: [-.45, 5.6], high: 2.55, tilt: .05, slim: 1, pad: 86, head: 14, room: 270, pins: { left: ['down', 'lo'], right: ['down', 'hi'] },
    set(S) { const H = this.H = [1, 6, 2, 5, 4, 7]; S.shelf('height', -.5, 5.6); H.forEach((h, i) => S.row([`h${i}`], i, 0, { link: 0, w: .4, h: h * .3, labels: [h] })); S.row(['water'], 2.5, 0, { link: 0, o: 0, w: 4.6, h: .3, c: 'water', labels: [''] }); S.now.block.h5.over = 1; S.tray('<code>best</code> <b>0</b>'); },
    run(S) {
      const { H } = this, c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`; let l = 0, r = 5, best = 0, gone = [];
      const look = (o = {}) => { H.forEach((_, i) => { S.color(gone.includes(i) ? 'dim' : i === l ? 'a' : i === r ? 'b' : '', `h${i}`); }); for (const k in o) S.color(k, ...o[k].map(i => `h${i}`)); S.pin({ left: `h${l}`, right: `h${r}` }); };
      const low = () => Math.min(H[l], H[r]), area = () => low() * (r - l), tray = more => S.tray(`${more ? `<span>${low()} × ${r - l} = ${b(area())}</span> ` : ''}<span>${c('best')} ${b(best)}</span>`);
      // The water goes from wall to wall, as high as the lower one. The right wall stands in front of it.
      const fill = () => { H.forEach((_, i) => { delete S.now.block[`h${i}`].over; }); S.now.block[`h${r}`].over = 1; S.move('water', (l + r) / 2, 0); S.size('water', r - l - .4, low() * .3); S.show('water'); }, dry = () => S.show('water', 0);
      const times = (j, o) => S.sum([['h0', 'a'], '×', j, '=', j], o), drop = () => { dry(); gone.push(r--); look(); tray(); };
      S.step(); S.beat([1, 2], 'Start', `We begin with the two ${b('outer walls')}, just like in the better way.`, () => look());
      S.step(); S.beat([3, 4, 5], 'Fill it', `The water gets as high as the ${b('lower wall')}: 1. The walls are 5 apart, so that’s 1 × 5 = ${b(5)}.`, [() => { fill(); tray(1); }, ...times(5)]);
      S.beat(6, 'Best?', `That’s ${b('more')} than 0, so it’s the new best.`, S.sum([[null, 'now', 5], '>', 0], { bad: 1, then: () => { best = 5; tray(1); } }), .7);
      S.beat([7, 10], 'Move right', `Here’s the mistake: the 7 is ${b('taller')}, so this code moves ${c('right')}. The 7 is gone now.`, [...S.sum([['h0', 'a'], '<', ['h5', 'b']], { bad: 1 }), () => S.color('bad', 'h5'), drop]);
      S.step(); S.beat([3, 4, 5, 6], 'Fill it', `The 1 is still there, so the water is still ${b('only 1 high')}. That’s 1 × 4 = ${b(4)}, and the best stays 5.`, [() => { fill(); tray(1); }, ...times(4)]);
      S.beat([7, 10], 'Move right', `The 4 is taller than the 1, so ${c('right')} moves ${b('again')}.`, [...S.sum([['h0', 'a'], '<', ['h4', 'b']], { bad: 1 }), drop]);
      S.step(); for (const say of [`1 × 3 = ${b(3)}. The 5 is taller than the 1, so it has to go.`, `1 × 2 = ${b(2)}. The 2 is taller than the 1, so it has to go too.`, `1 × 1 = ${b(1)}. And even the ${b('6')} has to go. Now the pointers meet.`]) S.beat([3, 4, 5, 6, 7, 10], `Water ${r}`, say, [() => { fill(); tray(1); }, ...times(r, { quick: 1 }), drop]);
      S.step(); S.beat(11, 'Return', `The code returns ${b(5)}. But the best pair holds ${b(24)}. There was ${b('no error')}, just a wrong number. 💥`, S.sum([[null, 'bad', 5], '≠', [null, 'done', 24]], { first: () => { S.hide(); H.forEach((_, i) => S.color('dim', `h${i}`)); S.tray(`<span>returned ${b(5)}</span> <span>right answer ${b(24)}</span>`); } }));
      S.step(); S.beat([], 'Rewind', `Let’s go back to the ${b('first move')}. We had the 1 and the 7, and the code threw away the 7.`, () => { l = 0; r = 5; gone = []; look(); fill(); });
      S.beat([], 'Its best pair', `But the 7 also has other partners. With the ${b('6')}, it holds 6 × 4 = ${b(24)}. That’s the answer!`, [() => { l = 1; dry(); look({ a: [1] }); }, () => { look({ done: [1, 5] }); fill(); }, ...S.sum([['h1', 'done'], '×', 4, '=', [null, 'done', 24]])]);
      S.beat([], 'Lost', `When the 7 goes, this pair goes with it. So ${b('one move')} was enough to lose the answer.`, [() => S.color('bad', 'h5'), () => { dry(); l = 0; r = 4; gone = [5]; look(); }]);
      S.step(); S.beat([], 'The 1 and the 7', `What if the ${b(1)} goes? It holds 5 now. That’s its ${b('widest')} pair.`, [() => { l = 0; r = 5; gone = []; look(); fill(); S.tray(`the best pair of the 1: ${b(5)}`); }, ...times(5)]);
      S.beat([], 'All its pairs', `We’ve just seen its other pairs: they hold 4, 3, 2 and 1. ${b('None')} of them is better than 5.`, [4, 3, 2, 1].flatMap(k => [() => { r = k; look(); fill(); }, ...times(k, { quick: 1 })]));
      S.beat([], 'Safe', `So the 1 can go, and we lose ${b('nothing')}. Now look at the next pair: the 6 and the 7. There’s the ${b(24)}! 🎉`, [() => { dry(); l = 0; r = 5; look(); }, () => { gone = [0]; l = 1; look(); }, () => { look({ done: [1, 5] }); fill(); }]);
    } },

  // ---------- Trapping Rain Water ----------
  'lc-42': { cam: [-1.65, 7.75], high: 2.35, tilt: .03, slim: 1, pad: 86, head: 14, room: 265, pins: { left: down('lo'), right: down('hi'), left_wall: up('lo'), right_wall: up('hi') },
    set(S) {
      const H = this.H = [3, 0, 2, 0, 4, 1, 2], U = this.U = .4; S.shelf('height', -.6, 6.65); S.shelf('L', -1.6, -.95); S.shelf('R', 7, 7.65); bars(S, H, U, { w: .96 }); H.forEach((h, i) => S.row([`w${i}`], i, h * U || .06, { link: 0, o: 0, w: .96, h: .1, c: 'water', labels: [''] })); H.forEach((_, i) => { for (const p of 'hw') S.now.block[p + i].over = i; });
      S.row(['L'], -1.28, 0, { link: 0, w: .5, h: .06, c: 'a', labels: [''] }); S.row(['R'], 7.33, 0, { link: 0, w: .5, h: .06, c: 'b', labels: [''] }); S.tray(`${c('water')} ${b(0)}`);
    },
    run(S) {
      const { H, U } = this, n = H.length, done = []; let l = 0, r = n - 1, L = 0, R = 0, water = 0;
      const look = now => { paint(S, n, { dim: done, ...(now === undefined ? {} : { now }) }); S.pin({ left: l < n ? `h${l}` : null, right: `h${r}` }); }, gauge = (id, v) => { S.size(id, .5, v * U || .06); S.label(id, v || ''); };
      S.step(); S.beat([1, 2], 'Start', `${c('left_wall')} and ${c('right_wall')} remember the ${b('highest wall')} on each side. We haven’t seen any wall yet, so both are 0.`, () => look());
      while (l <= r) {
        const nl = Math.max(L, H[l]), nr = Math.max(R, H[r]), grew = [nl > L && `${c('left_wall')} grows to ${b(nl)}`, nr > R && `${c('right_wall')} grows to ${b(nr)}`].filter(Boolean); L = nl; R = nr; const isL = L <= R, i = isL ? l : r, wall = isL ? L : R, other = isL ? R : L, d = wall - H[i], side = isL ? 'left' : 'right', last = l === r;
        S.step(); S.beat([3, 4, 5], 'Look', grew.length ? `Look at both bars: ${grew.join(', and ')}.` : `Look at both bars. There’s ${b('no higher wall')}, so both stay as they are.`, () => { look(); gauge('L', L); gauge('R', R); S.pin({ left_wall: 'L', right_wall: 'R' }); });
        S.beat(isL ? [6, 7] : [6, 10], d ? 'Fill' : 'No water', `The ${side} wall is ${wall === other ? 'not higher' : 'lower'}, so the water here goes up to ${b(wall)}. ${d ? `The bar is ${H[i]}, so ${wall} − ${H[i]} = ${b(d)} stays on it.` : `The bar is ${b('just as high')}, so nothing stays on it.`}`, [...S.sum([['L', 'a', L], L < R ? '<' : L > R ? '>' : '==', ['R', 'b', R]], { first: () => look(i) }), ...S.sum([[isL ? 'L' : 'R', isL ? 'a' : 'b', wall], '−', [`h${i}`, 'now', H[i]], '=', d], { quick: d ? 0 : 1, ...(d ? { to: `w${i}` } : {}) }), ...(d ? [() => { S.size(`w${i}`, .96, d * U - (H[i] ? 0 : .06)); S.label(`w${i}`, d); S.show(`w${i}`); water += d; S.tray(`${c('water')} ${b(water)}`); }] : [])]);
        S.beat(isL ? 8 : 11, `Move ${side}`, last ? `${c('left')} walks past ${c('right')}. So every bar is done.` : `This bar is done, so ${c(side)} moves on.`, () => { done.push(i); isL ? l++ : r--; look(); }, .8);
      }
      S.step(); S.beat(12, 'Return', `1 + 3 + 1 + 3 = ${b(8)}. That’s all the water. 🎉`, S.sum([['w5', 'a'], '+', ['w1', 'a'], '+', ['w2', 'a'], '+', ['w3', 'a'], '=', [null, 'done', 8]], { first: () => { S.hide(); paint(S, n); } }));
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
