// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], down = v => ['down', v], m = v => `${v}`.replace('-', '−');
  // Bars whose height is their number. Block h0 is the first one.
  const bars = (S, H, unit, { p = 'h', x = 0, w = .74, label = m } = {}) => H.forEach((h, i) => S.row([p + i], x + i, 0, { link: 0, w, h: h * unit || .06, labels: [h ? label(h) : ''] }));
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };
  const range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i);

  return {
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
