// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i), val = (n, v) => `<span>${c(n)} ${b(v)}</span>`;
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };

  return {
  // ---------- Two Sum ----------
  'lc-1': { cam: [-.5, 5.35], high: 2.75, tilt: .05, slim: 1, subs: 1, pad: 62, head: 22, room: 280, pins: { i: up('mid') },
    set(S) {
      const A = this.A = [3, 8, 2, 7]; S.shelf('nums', -.55, 3.65, 1.6); S.shelf('dict', -.55, 3.05); S.shelf('need', 3.95, 5.35); S.row(range(0, 3).map(i => `h${i}`), 0, 1.6, { link: 0, w: .8, h: .62, labels: A }); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i, 1.6));
      A.slice(0, 3).forEach((x, i) => { S.row([`d${i}`], i, 1.6, { link: 0, o: 0, w: .8, h: .62, c: 'a', labels: [x] }); }); S.row(['need'], 4.65, 0, { link: 0, o: 0, w: .84, h: .84, c: 'glass', labels: [''] }); S.row(['ask'], 0, 0, { link: 0, o: 0, w: .8, h: .84, c: 'glass', labels: [''] }); S.mark('dict', 'index_of', 1); S.mark('need', 'needed', 4.65); S.tray(`${c('target')} ${b(9)}`);
    },
    run(S) {
      const { A } = this;
      S.step(); S.beat(1, 'Start', `The shelf below is our ${b('memory')}. It will keep every number that we’ve passed, with its place.`);
      A.forEach((x, i) => {
        S.step(); S.beat(2, 'Next', `At place ${i}, there’s the ${b(x)}.`, () => { paint(S, 4, { dim: range(0, i - 1), now: i }); S.pin({ i: `h${i}` }); S.show('need', 0); });
        S.beat(3, 'Needed', `9 − ${x} = ${b(9 - x)}. That’s the number we need.`, S.sum([[null, 'dummy', 9], '−', [`h${i}`, 'now'], '=', 9 - x], { to: 'need', then: () => { S.color('glass', 'need'); S.label('need', 9 - x); S.show('need'); } }));
        if (i < 3) {
          S.beat(4, 'There?', `${b('No')}, ${i ? `we haven’t passed a ${9 - x} yet` : 'the memory is still empty'}.`, [() => { S.move('ask', 4.65, 0, 0); S.label('ask', `${9 - x}?`); }, () => { S.show('ask'); S.move('ask', i, 0); }, () => S.color('bad', 'need')]);
          S.beat(6, 'Remember', `So the ${x} goes into the memory, and its place ${i} goes with it. Maybe a later number needs it.`, () => { S.show('ask', 0); S.show(`d${i}`); S.move(`d${i}`, i, 0); S.size(`d${i}`, .8, .84); S.label(`d${i}`, x, `at ${i}`); });
        } else {
          S.beat(4, 'There?', `${b('Yes!')} We passed the 2 at place 2. No second walk through the list was needed.`, [...S.sum([['need', 'now'], '==', ['d2', 'a', 2]]), () => { S.color('done', 'd2', 'h2', 'h3', 'need'); S.hop('d2'); }]);
          S.beat(5, 'Return', `2 + 7 = 9, so the answer is ${b('[2, 3]')}. 🎉`);
        }
      });
    } },
  'lc-1/wrong': { cam: [-.5, 4.45], high: 2.75, tilt: .05, slim: 1, subs: 1, pad: 62, head: 22, room: 280, pins: { i: up('mid') },
    set(S) {
      const A = this.A = [3, 2, 4]; S.shelf('nums', -.55, 2.65, 1.6); S.shelf('dict', -.55, 2.05); S.shelf('need', 3.05, 4.45); S.row(range(0, 2).map(i => `h${i}`), 0, 1.6, { link: 0, w: .8, h: .62, labels: A }); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i, 1.6));
      A.slice(0, 2).forEach((x, i) => { S.row([`d${i}`], i, 1.6, { link: 0, o: 0, w: .8, h: .62, c: 'a', labels: [x] }); }); S.row(['need'], 3.75, 0, { link: 0, o: 0, w: .84, h: .84, c: 'glass', labels: [''] }); S.row(['ask'], 0, 0, { link: 0, o: 0, w: .8, h: .84, c: 'glass', labels: [''] }); S.mark('dict', 'index_of', .75); S.mark('need', 'needed', 3.75); S.tray(`${c('target')} ${b(6)}`);
    },
    run(S) {
      const { A } = this, now = i => { paint(S, 3, { dim: range(0, i - 1), now: i }); S.pin({ i: `h${i}` }); S.show('need', 0); };
      const need = i => S.sum([[null, 'dummy', 6], '−', [`h${i}`, 'now'], '=', 6 - A[i]], { to: 'need', then: () => { S.color('glass', 'need'); S.label('need', 6 - A[i]); S.show('need'); } });
      const store = i => () => { S.show('ask', 0); S.show(`d${i}`); S.move(`d${i}`, i, 0); S.size(`d${i}`, .8, .84); S.label(`d${i}`, A[i], `at ${i}`); };
      const no = i => [() => { S.move('ask', 3.75, 0, 0); S.label('ask', `${6 - A[i]}?`); }, () => { S.show('ask'); S.move('ask', i, 0); }, () => S.color('bad', 'need')];
      S.step(); S.beat(1, 'Start', `The shelf below is our ${b('memory')}. Nothing is in it yet.`);
      S.step(); S.beat(2, 'Next', `At place 0, there’s the ${b(3)}.`, () => now(0));
      S.beat(3, 'Remember', `Here’s the mistake: the 3 goes into the memory ${b('right away')}, before we look.`, store(0));
      S.beat(4, 'Needed', `6 − 3 = ${b(3)}. So we need ${b('another')} 3.`, need(0));
      S.beat(5, 'There?', `“Yes”, says the memory. But it’s ${b('the same 3')}! We put it there a moment ago.`, [...S.sum([['need', 'now'], '==', ['d0', 'a', 3]]), () => { S.color('bad', 'd0', 'h0', 'need'); S.hop('d0'); }]);
      S.step(); S.beat(6, 'Return', `The code returns ${b('[0, 0]')}. But the answer is ${b('[1, 2]')}, for the 2 and the 4. There was no error. 💥`, S.sum([[null, 'bad', '[0, 0]'], '≠', [null, 'done', '[1, 2]']], { first: () => S.color('bad', 'd0', 'h0', 'need') }));
      S.step(); S.beat([], 'Rewind', `Let’s go back to the 3. This time, we ${b('look first')}.`, () => { S.show('d0', 0); S.move('d0', 0, 1.6); S.size('d0', .8, .62); S.label('d0', 3); S.color('a', 'd0'); now(0); S.color('glass', 'need'); S.show('need'); });
      S.beat([], 'There?', `${b('No')}, the memory is still empty. So the 3 can’t find itself.`, no(0));
      S.beat([], 'Remember', `Only ${b('now')}, the 3 goes into the memory.`, store(0));
      S.step(); S.beat([], 'The 2', `The 2 needs a ${b(4)}. That’s not there, so the 2 goes into the memory too.`, [() => now(1), ...need(1), ...no(1), store(1)]);
      S.beat([], 'The 4', `The 4 needs a ${b(2)}. Yes, and it’s ${b('another number')}, at place 1. So the answer is ${b('[1, 2]')}. 🎉`, [() => now(2), ...need(2), ...S.sum([['need', 'now'], '==', ['d1', 'a', 2]]), () => { S.color('done', 'd1', 'h1', 'h2', 'need'); S.hop('d1'); }]);
    } },

  // ---------- Valid Sudoku ----------
  'lc-36': { cam: [-.5, 8.62], high: 7.05, back: [.03, -.78], deep: .9, flat: 1, slim: 1, tilt: 0, pad: 22, head: 2, room: 320, pins: {},
    set(S) {
      const B = this.B = ['83..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419..5', '....8..79']; for (const r of [0, 1, 2]) for (const k of [0, 1, 2]) S.floor(`f${r}${k}`, k * 3 - .54, k * 3 + 2.48, (2 - r) * 3 - .08, (2 - r) * 3 + 2.98);
      B.forEach((l, r) => [...l].forEach((x, k) => S.put(`g${r}${k}`, k, 8 - r, { label: x === '.' ? '' : x, h: x === '.' ? .05 : .2, w: .88 }))); S.tray(`names in ${c('seen')}: ${b(0)}`);
    },
    run(S) {
      const { B } = this, all = range(0, 80).map(i => [i / 9 | 0, i % 9]); let n = 0;
      // The row is blue, the column is pink, and the box is violet.
      const look = (r, k, o = {}) => { for (const [y, x] of all) { S.color((y / 3 | 0) === (r / 3 | 0) && (x / 3 | 0) === (k / 3 | 0) ? 'dummy' : y === r ? 'a' : x === k ? 'b' : '', `g${y}${x}`); S.lift(`g${y}${x}`, 0); } S.color('now', `g${r}${k}`); S.lift(`g${r}${k}`, .12); for (const q in o) S.color(q, ...o[q]); };
      const place = (r, k) => `row ${r}, column ${k}, box (${r / 3 | 0}, ${k / 3 | 0})`, tray = p => S.tray(`${p ? `<span>${p}</span> ` : ''}<span>names in ${c('seen')}: ${b(n)}</span>`);
      S.step(); S.beat(1, 'Start', `No digit may be twice in a row, a column or a box. So for each digit, we write down ${b('three names')}.`);
      const digits = all.filter(([r, k]) => B[r][k] !== '.').slice(0, 9);
      digits.forEach(([r, k], i) => {
        const x = B[r][k]; S.step(); S.beat([4, 5], 'Next digit', `There’s ${x === '8' ? 'an' : 'a'} ${b(x)}. Its row is blue, its column pink, and its box violet.`, () => { look(r, k); tray(); });
        if (i < 8) { S.beat([7, 8, 9], 'Three names', `The ${x} is in ${place(r, k)}.`, () => tray(place(r, k)), .7); S.beat(12, 'New?', i === 7 ? `There was a 9 before, but in ${b('another')} row, column and box. So all three names are new.` : `Nobody has these names with ${x === '8' ? 'an' : 'a'} ${x} yet. So write them down.`, () => { if (i === 7) S.color('now', 'g14'); n += 3; tray(place(r, k)); }, .8); }
        else { S.beat(10, 'New?', `${b('No!')} The box (0, 0) already has an 8, right in its corner.`, [...S.sum([['g22', 'now'], '==', ['g00', 'dummy']]), () => { tray(place(r, k)); S.color('bad', 'g00', 'g22'); S.lift('g00', .12); }]); S.beat(11, 'Return', `So the board ${b('isn’t valid')}. We can stop here. 🎉`); }
      });
    } },

  // ---------- Group Anagrams ----------
  'lc-49': { cam: [-.5, 6.15], high: 3.6, tilt: .04, slim: 1, subs: 1, pad: 60, head: 22, room: 300, pins: { word: up('mid') },
    set(S) {
      const W = this.W = ['eat', 'tan', 'tea', 'ant', 'bat']; S.shelf('words', -.6, 6.2, 2.35); S.shelf('groups', -.6, 6.2); S.row(range(0, 4).map(i => `h${i}`), .1, 2.35, { link: 0, w: 1.06, h: .66, gap: 1.34, labels: W });
      ['aet', 'ant', 'abt'].forEach((k, j) => S.row([`k${j}`], .75 + j * 2.05, 0, { link: 0, o: 0, w: 1.14, h: .52, c: 'dummy', labels: [k] })); S.tray(`${c('groups')} is empty`);
    },
    run(S) {
      const { W } = this, keys = [], size = {}; const sort = w => [...w].sort().join('');
      S.step(); S.beat(1, 'Start', `Anagrams have the ${b('same letters')}. So when we sort their letters, they look exactly the same.`);
      W.forEach((w, i) => {
        const k = sort(w), fresh = !keys.includes(k); S.step(); S.beat(2, 'Next word', `Here’s ${b(w)}.`, () => { S.uncolor(); keys.forEach((_, j) => S.color('dummy', `k${j}`)); S.pin({ word: `h${i}` }); S.color('now', `h${i}`); }, .7);
        S.beat(3, 'Sort it', `Sort the letters of ${w}: that’s ${b(k)}, the name of its group.`, () => { S.label(`h${i}`, w, k); S.size(`h${i}`, 1.06, .84); S.hop(`h${i}`); });
        if (fresh) keys.push(k); const j = keys.indexOf(k), n = size[k] = (size[k] || 0) + 1;
        const go = () => { S.hide(); S.move(`h${i}`, .75 + j * 2.05, .52 + (n - 1) * .6); S.label(`h${i}`, w); S.size(`h${i}`, 1.06, .58); S.color('done', `h${i}`); S.tray(`<span>groups: ${b(keys.length)}</span>`); };
        S.beat(4, fresh ? 'New group' : 'Join it', fresh ? `There’s ${b('no')} group with this name yet. So it starts one.` : `This group ${b('exists')} already. So ${w} goes on top of it.`, fresh ? [() => { S.show(`k${j}`); S.color('dummy', `k${j}`); }, go] : go);
      });
      S.step(); S.beat(5, 'Return', `Every word went straight to its group. We never compared two words. 🎉`, () => S.color('done', ...W.map((_, i) => `h${i}`)));
    } },

  // ---------- Longest Consecutive Sequence ----------
  'lc-128': { cam: [-.55, 8.8], high: 2.35, tilt: .03, slim: 1, pad: 96, head: 4, room: 285, pins: { num: ['down', 'mid'], end: ['down', 'hi'] }, ran: { 5: '6,8|' },
    set(S) {
      const A = this.A = [10, 4, 20, 1, 3, 2], X = this.X = { 1: 1, 2: 2, 3: 3, 4: 4, 10: 6, 20: 8 }; S.shelf('nums', .95, 6.65, 1.5); S.shelf('set', -.6, 8.65); S.row(A.map(v => `n${v}`), 1.3, 1.5, { link: 0, w: .8, h: .6, labels: A }); A.forEach(v => S.row([`s${v}`], 1.3 + A.indexOf(v), 1.5, { link: 0, o: 0, w: .84, h: .64, labels: [v] }));
      S.row(['ask'], 0, 0, { link: 0, o: 0, w: .84, h: .64, c: 'glass', labels: ['0?'] }); S.mark('nums', 'nums', .3, 1.75); S.tray(val('best', 0));
    },
    run(S) {
      const { A, X } = this, look = (o = {}) => { A.forEach(v => S.color('', `s${v}`)); for (const k in o) S.color(k, ...[o[k]].flat().map(v => `s${v}`)); }, ask = v => { S.show('ask'); S.label('ask', `${v}?`); S.move('ask', { 0: 0, 5: 5, 9: 5, 11: 7, 19: 7, 21: 9 }[v] ?? X[v], 0); }, best = n => S.tray(val('best', n));
      S.step(); S.beat(1, 'Make a set', `All the numbers go into a set, the shelf below. There, we can ask “is it there?” in ${b('one step')}.`, () => A.forEach(v => { S.show(`s${v}`); S.move(`s${v}`, X[v], 0); S.color('dim', `n${v}`); }), 1.2); S.beat(2, 'Start', `We only drew the set in order to see the chains. The code ${b('doesn’t sort')}. The longest chain so far: 0.`, null, .5);
      S.step(); S.beat([3, 4], 'A start?', `Is there a ${b(0)}, right before the 1? ${b('No')}. So the 1 starts a chain.`, () => { look({ now: 1 }); S.pin({ num: 's1' }); ask(0); });
      S.step(); S.beat(5, 'Begin', `The chain begins and ends at the 1.`, () => { S.show('ask', 0); look({ done: 1 }); S.pin({ end: 's1' }); }, .7);
      for (const v of [2, 3, 4]) { if (v > 2) S.step(); S.beat([6, 7], 'One more', `Is there a ${b(v)}? ${b('Yes')}, so the chain grows.`, () => { look({ done: range(1, v) }); S.pin({ end: `s${v}` }); S.hop(`s${v}`); }); }
      S.step(); S.beat(6, 'One more?', `Is there a ${b(5)}? ${b('No')}, so the chain ends here.`, () => ask(5)); S.beat(8, 'Best', `4 − 1 + 1 = ${b(4)} numbers. That’s the best so far.`, S.sum([['s4'], '−', ['s1'], '+', 1, '=', 4], { first: () => S.show('ask', 0), then: () => best(4) }));
      S.step(); S.beat([3, 4], 'Skip them', `The 2, the 3 and the 4 have somebody ${b('right before them')}. They’re no starts, so we don’t count this chain again.`, [2, 3, 4].map(v => () => { look({ dim: range(1, v - 1), now: v }); S.pin({ num: `s${v}`, end: null }); }));
      for (const v of [10, 20]) { S.step(); S.beat([3, 4], 'A start?', `There’s no ${b(v - 1)}. So the ${v} starts a chain.`, () => { look({ dim: v === 10 ? range(1, 4) : [1, 2, 3, 4, 10], now: v }); S.pin({ num: `s${v}`, end: null }); ask(v - 1); }); S.beat([5, 6, 8], 'And it ends', `But there’s no ${b(v + 1)} either. That’s only ${b(1)} number.`, () => { S.pin({ end: `s${v}` }); if (v === 10) ask(11); else S.show('ask', 0); }); }
      S.step(); S.beat(9, 'Return', `The longest chain has ${b(4)} numbers: 1, 2, 3 and 4. 🎉`, () => { S.hide(); S.show('ask', 0); look({ done: range(1, 4) }); });
    } },

  // ---------- Contains Duplicate ----------
  'lc-217': { cam: [-.5, 3.65], high: 2.45, tilt: .06, slim: 1, pad: 60, head: 24, room: 270, pins: { num: up('mid') },
    set(S) { const A = this.A = [4, 1, 7, 1]; S.shelf('nums', -.6, 3.65, 1.5); S.shelf('seen', -.6, 3.65); S.row(range(0, 3).map(i => `h${i}`), 0, 1.5, { link: 0, w: .8, h: .62, labels: A }); S.row(range(0, 3).map(i => `d${i}`), 0, 1.5, { link: 0, o: 0, w: .8, h: .62, c: 'a', labels: A }); S.row(['ask'], 0, 0, { link: 0, o: 0, w: .8, h: .62, c: 'glass', labels: [''] }); S.mark('seen', 'seen', 1.5); },
    run(S) {
      const { A } = this;
      S.step(); S.beat(1, 'Start', `The shelf below is a ${b('set')}. It remembers every number that we’ve seen.`);
      A.forEach((x, i) => {
        S.step(); S.beat(2, 'Next', `Here’s ${i === 3 ? 'another' : 'the'} ${b(x)}.`, () => { paint(S, 4, { dim: range(0, i - 1), now: i }); S.pin({ num: `h${i}` }); }, .7);
        if (i < 3) { S.beat(3, 'Seen it?', `${b('No')}, ${i ? `there’s no ${x} in the set` : 'the set is still empty'}.`, [() => { S.move('ask', i, 1.5, 0); S.label('ask', `${x}?`); }, () => { S.show('ask'); S.move('ask', i, 0); }]); S.beat(5, 'Remember', `So the ${x} goes into the set.`, () => { S.show('ask', 0); S.show(`d${i}`); S.move(`d${i}`, i, 0); }); }
        else { S.beat(3, 'Seen it?', `${b('Yes!')} The 1 is already in the set.`, S.sum([['h3', 'now'], '==', ['d1', 'a']], { then: () => { S.color('bad', 'd1', 'h3'); S.hop('d1'); } })); S.beat(4, 'Return', `So there’s a duplicate, and we can stop. 🎉`); }
      });
    } },

  // ---------- Product of Array Except Self ----------
  'lc-238': { ran: { 9: '9,10|7' }, said: { 8: [['result[0]', '1', '60'], ['right_product', '20', '60']], 9: [['right_product', '60', '120'], ['productExceptSelf', '↩', '[60, 40, 30, 24]']] }, cam: [-.6, 4.75], high: 3.05, tilt: .05, slim: 1, pad: 58, head: 22, room: 290, pins: { i: up('mid') },
    set(S) {
      const A = this.A = [2, 3, 4, 5]; S.shelf('nums', -.6, 3.65, 2.2); S.shelf('mid', -.6, 3.65, 1.1); S.shelf('result', -.6, 3.65); S.row(range(0, 3).map(i => `h${i}`), 0, 2.2, { link: 0, w: .8, h: .56, labels: A }); S.row(range(0, 3).map(i => `r${i}`), 0, 0, { link: 0, o: 0, w: .8, h: .56, labels: [1, 1, 1, 1] });
      S.row(['L'], 0, 1.1, { link: 0, o: 0, w: .86, h: .5, c: 'a', labels: [1] }); S.row(['R'], 3, 1.1, { link: 0, o: 0, w: .86, h: .5, c: 'b', labels: [1] }); range(0, 3).forEach(i => S.row([`k${i}`], i, 1.1, { link: 0, o: 0, w: .86, h: .5, c: 'a', labels: [''] }));
      S.mark('nums', 'nums', 4.55, 2.62); S.mark('mid', 'product', 4.55, 1.5); S.mark('result', 'result', 4.55, .42); S.tray(`${val('left_product', 1)} ${val('right_product', 1)}`);
    },
    run(S) {
      const { A } = this, R = [1, 1, 1, 1]; let l = 1, r = 1; const tray = () => S.tray(`${val('left_product', l)} ${val('right_product', r)}`), look = (i, side, o = []) => { paint(S, 4, { [side]: o, ...(i === undefined ? {} : { now: i }) }); paint(S, 4, {}, 'r'); S.pin({ i: i === undefined ? null : `h${i}` }); };
      S.step(); S.beat([1, 2], 'All ones', `The result starts with ones.`, () => A.forEach((_, i) => S.show(`r${i}`))); S.beat(3, 'Two products', `One product comes from the ${b('left')}, and one from the ${b('right')}. Both start with 1.`, () => S.show('L'));
      A.forEach((x, i) => {
        S.step(); const old = l; S.beat([4, 5], 'Write', i === 1 ? `The blue block has everything on the ${b('left')} of the 3. That’s only the ${b(2)}. Write it down.` : i ? `The blue block has everything on the ${b('left')} of the ${x}: ${A.slice(0, i).join(' · ')} = ${b(l)}. Write it down.` : `There’s nothing on the left of the 2. So the product is still ${b(1)}.`, [() => look(i, 'a', range(0, i - 1)), () => { R[i] = old; S.show(`k${i}`); S.label(`k${i}`, old); S.move(`k${i}`, i, 0); S.size(`k${i}`, .8, .56); }, () => { S.show(`k${i}`, 0); S.label(`r${i}`, old); S.color('now', `r${i}`); }]); l *= x; const L = l;
        S.beat(6, 'Multiply', `Take the ${x} with it: ${old} · ${x} = ${b(l)}.${i < 3 ? ' So it’s ready for the next one.' : ''}`, [...S.sum([['L', 'a', old], '·', [`h${i}`, 'now'], '=', L], { to: 'L', then: () => { S.label('L', L); tray(); } }), ...(i < 3 ? [() => S.move('L', i + 1, 1.1)] : [])]);
      });
      range(0, 3).reverse().forEach(i => {
        S.step(); if (i < 3) { const old = r; r *= A[i + 1]; S.beat(9, 'Multiply', `Take the ${A[i + 1]} with it: ${old} · ${A[i + 1]} = ${b(r)}.`, [...S.sum([['R', 'b', old], '·', [`h${i + 1}`, 'now'], '=', r], { to: 'R', then: () => { S.label('R', r); tray(); } }), () => S.move('R', i, 1.1)]); }
        const was = R[i], now = R[i] = was * r; S.beat([7, 8], i === 3 ? 'Now back' : 'Multiply in', i === 3 ? `Now from the right. There’s nothing on the right of the 5, so ${was} · 1 stays ${b(now)}.` : `The pink block has everything on the ${b('right')} of the ${A[i]}. So ${was} · ${r} = ${b(now)}.`, [() => { look(i, 'b', range(i + 1, 3)); S.show('L', 0); S.show('R'); }, ...S.sum([[`r${i}`, 'a', was], '·', ['R', 'b', r], '=', now], { to: `r${i}`, then: () => { S.label(`r${i}`, now); S.color('done', `r${i}`); } })]);
      });
      S.step(); S.beat([9, 10], 'Return', `Every place has left times right, and we never divided. 🎉`, () => { r *= 2; tray(); look(); S.show('R', 0); S.color('done', ...range(0, 3).map(i => `r${i}`)); });
    } },

  // ---------- Valid Anagram ----------
  'lc-242': { cam: [-.55, 7.75], high: 2.75, tilt: .04, slim: 1, pad: 58, head: 24, room: 270, pins: { letter: up('mid') },
    set(S) {
      const s = this.s = [...'tea'], t = this.t = [...'eat']; S.shelf('s', -.6, 2.65, 1.75); S.shelf('t', 4.35, 7.6, 1.75); S.shelf('count', 1.35, 5.65); S.row(range(0, 2).map(i => `h${i}`), 0, 1.75, { link: 0, w: .82, h: .62, labels: s }); S.row(range(0, 2).map(i => `t${i}`), 4.95, 1.75, { link: 0, w: .82, h: .62, labels: t });
      this.X = { t: 2.1, e: 3.5, a: 4.9 }; S.mark('s', 's', 1, 1.75); S.mark('t', 't', 5.95, 1.75); for (const x in this.X) S.mark(`c${x}`, `${x}`, this.X[x]); S.tray(`counts: none yet`);
    },
    run(S) {
      const { s, t, X } = this, n = {}, tray = () => S.tray(`counts: ${Object.keys(n).map(x => `<span>${x} ${b(n[x])}</span>`).join(' ')}`);
      S.step(); S.beat(1, 'Same length?', `${b('Yes')}, both words have three letters.`, S.sum([[null, '', 3], '==', [null, '', 3]], { quick: 1 }), .6); S.beat(3, 'Start', `Below, every letter has its own place. The height of its pile is its ${b('count')}.`);
      s.forEach((x, i) => { S.step(); S.beat([4, 5], 'Count up', `The first word has ${x === 't' ? 'a' : 'an'} ${b(x)}. It lands on its place, so its count goes up to 1.`, [() => { S.pin({ letter: `h${i}` }); S.color('now', `h${i}`); if (i) S.color('a', `h${i - 1}`); }, () => { S.hide(); S.move(`h${i}`, X[x], 0); n[x] = 1; tray(); }]); });
      t.forEach((x, i) => { const j = s.indexOf(x); S.step(); S.beat([6, 7], 'Count down', `The second word has ${x === 't' ? 'a' : 'an'} ${b(x)}. It meets its partner, and ${b('both are gone')}. The count goes down to 0.`, [() => { S.color('a', ...s.map((_, q) => `h${q}`)); S.pin({ letter: `t${i}` }); S.color('now', `t${i}`); }, () => { S.hide(); S.move(`t${i}`, X[x], .62); }, () => { S.color('done', `t${i}`, `h${j}`); n[x] = 0; tray(); }, () => { for (const q of [`t${i}`, `h${j}`]) S.show(q, 0); }]); });
      S.step(); S.beat(8, 'All zero?', `${b('Yes')}, the shelf is empty. Every letter found its partner, so it’s an anagram. 🎉`);
    } },

  // ---------- Encode and Decode Strings ----------
  'lc-271': { cam: [-.5, 12.6], high: 2.35, tilt: .015, slim: 1, pad: 62, head: 26, room: 250, pins: { start: up('lo'), mark: up('mid') },
    set(S) {
      const s = this.s = [...'2#we2#4#3#say']; S.shelf('s', -.55, 12.55, 1.35); S.shelf('words', 1.25, 10.75); S.row(s.map((_, i) => `h${i}`), 0, 1.35, { link: 0, w: .84, h: .74, labels: s }); S.row(s.map((_, i) => `k${i}`), 0, 1.35, { link: 0, o: 0, w: .84, h: .74, c: 'done', labels: s }); for (const i of [0, 1, 4, 5, 8, 9]) S.show(`h${i}`, 0);
      S.put('win', 2, -.12, { s: 1.35, h: .92, o: 0, w: 2, d: .8, c: 'window' }); S.mark('words', 'words', 6); S.tray('three words');
    },
    run(S) {
      const W = [['we', 0, 2], ['4#', 4, 2], ['say', 8, 3]], X = { 0: 2, 4: 5, 8: 8 }, heads = [0, 1, 4, 5, 8, 9]; let n = 0; const tray = size => S.tray(size ? val('size', size) : `words back: ${b(n)}`);
      const look = (o = {}) => { paint(S, 13, { a: heads, ...o }); };
      S.step(); S.beat(1, 'Three words', `We want to send three words as ${b('one')} text: “we”, “4#” and “say”.`, null, .8); S.beat(1, 'Lengths in front', `Each word gets a small ${b('label')} in front: its length, and a #. Then everything becomes one text.`, () => { heads.forEach(i => S.show(`h${i}`)); look(); S.tray(`one text of ${b(13)} letters`); }, 1.2);
      S.step(); S.beat(4, 'Now back', `Another computer only gets this one text. We start at the ${b('front')}.`, () => { S.pin({ start: 'h0' }); tray(); });
      W.forEach(([w, at, size]) => {
        S.step(); S.beat([5, 6], 'Find the #', `Go to the next ${b('#')}. It ends the label.`, () => { look({ dim: range(0, at - 1), now: [at, at + 1] }); S.pin({ start: `h${at}`, mark: `h${at + 1}` }); }); S.beat(7, 'Size', `In front of it, there’s a ${b(size)}. So the next word has ${size} letters.`, () => { tray(size); S.show('win'); Object.assign(S.now.block.win, { x: at + 1.5 + size / 2, w: size + .02 }); });
        S.step(); S.beat([8, 9], 'Take the word', w === '4#' ? `Take 2 letters: ${b(w)}. The # inside is no problem, because we only ${b('count')} letters here.` : `Take ${size} letters: ${b(w)}.`, () => { range(at + 2, at + 1 + size).forEach((i, j) => { S.show(`k${i}`); S.move(`k${i}`, X[at] + j * .92, 0); }); n++; });
        const next = at + 2 + size; S.beat(10, next < 13 ? 'Jump behind it' : 'The end', next < 13 ? `The next label begins right ${b('behind')} the word.` : `Behind this word, the text ends.`, () => { look({ dim: range(0, next - 1) }); S.show('win', 0); S.pin({ start: next < 13 ? `h${next}` : null, mark: null }); tray(); });
      });
      S.step(); S.beat(11, 'Return', `All three words are back, exactly as before. 🎉`);
    } },

  // ---------- Top K Frequent Elements ----------
  'lc-347': { cam: [-.55, 6.55], high: 3.45, tilt: .04, slim: 1, pad: 40, head: 8, room: 300, pins: {},
    set(S) {
      const A = this.A = [5, 5, 5, 2, 2, 9]; S.shelf('nums', -.6, 6.6, 1.55); S.shelf('buckets', -.6, 6.6); S.row(range(0, 5).map(i => `h${i}`), .5, 1.55, { link: 0, w: .8, h: .54, labels: A }); range(0, 6).forEach(i => S.mark(`m${i}`, `${i}`, i)); [5, 2, 9].forEach((v, j) => S.row([`k${v}`], 1 + j * 2, 1.55, { link: 0, o: 0, w: .8, h: .54, c: 'a', labels: [v] })); S.row(['ask'], 6, 0, { link: 0, o: 0, w: .8, h: .54, c: 'glass', labels: ['–'] }); S.mark('count', 'count', -.25, 1.55); S.tray(val('k', 2));
    },
    run(S) {
      const N = [[5, 3, 0], [2, 2, 3], [9, 1, 5]], best = [], tray = () => S.tray(`${val('k', 2)} <span>best: ${best.length ? best.map(b).join(', ') : 'nobody yet'}</span>`);
      S.step(); S.beat(1, 'Count', `Equal numbers go on one pile. The ${b('height')} of a pile is its count.`, () => { N.forEach(([, n, at], j) => range(0, n - 1).forEach(q => S.move(`h${at + q}`, 1 + j * 2, 1.55 + q * .58))); tray(); }, 1.3);
      S.step(); S.beat(2, 'Buckets', `Below, there’s a bucket for ${b('every possible count')}: from 0 to 6, because there are six numbers.`);
      N.forEach(([v, n, at], j) => { S.step(); S.beat([3, 4], 'Into its bucket', `The ${b(v)} has a pile of ${n}. So it goes into bucket ${b(n)}.`, [() => { S.uncolor(); [5, 2, 9].forEach(q => S.color('a', `k${q}`)); S.color('now', ...range(at, at + n - 1).map(q => `h${q}`)); }, () => { S.show(`k${v}`); S.move(`k${v}`, n, 0); }]); });
      S.step(); S.beat([5, 6], 'From the top', `Now we read the buckets from the ${b('highest count')} down.`, () => { S.color('', ...range(0, 5).map(q => `h${q}`)); }, .6); S.beat([7, 8], 'Empty ones', `Nobody has the count 6, 5 or 4.`, [6, 5, 4].map(q => () => { S.color('glass', 'ask'); S.show('ask'); S.move('ask', q, 0); }), .7);
      for (const [v, n] of N.slice(0, 2)) { S.step(); S.beat([6, 7], 'Take it', `Bucket ${n} has the ${b(v)}. Take it.`, () => { S.show('ask', 0); best.push(v); S.color('done', `k${v}`); S.hop(`k${v}`); tray(); }); if (best.length < 2) S.beat(8, 'Enough?', `One number is ${b('not enough')} yet, because ${c('k')} is 2.`, S.sum([[null, 'now', 1], '<', 2], { quick: 1 }), .6); else { S.beat(8, 'Enough?', `${b('Yes')}, now we have two.`, S.sum([[null, 'now', 2], '==', 2], { quick: 1 }), .6); S.beat(9, 'Return', `The two most frequent ones are ${b('5 and 2')}. We never sorted anything. 🎉`); } }
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
