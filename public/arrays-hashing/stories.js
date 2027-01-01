// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], m = v => `${v}`.replace('-', '−'), range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i), val = (n, v) => `<span>${c(n)} ${b(v)}</span>`;
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };

  return {
  // ---------- The basics ----------
  'basics': { cam: [-.55, 4.6], high: 3.15, tilt: .04, slim: 1, pad: 44, head: 8, room: 290, pins: { letter: up('mid') },
    set(S) {
      const W = this.W = [...'abcab'], X = this.X = { a: .7, b: 2, c: 3.3 }, s = 2.15; S.shelf('word', -.55, 4.55, s); S.shelf('count', .1, 3.9);
      S.row(W.map((_, i) => `h${i}`), 0, s, { link: 0, w: .74, h: .62, labels: W }); S.row(W.map((_, i) => `k${i}`), 0, s, { link: 0, w: .74, h: .5, o: 0, labels: W }); W.forEach((_, i) => S.mark(`m${i}`, `${i}`, i, s)); for (const x in X) S.mark(`x${x}`, x, X[x]); S.tray('count: empty');
    },
    run(S) {
      const { W, X } = this, n = W.length, count = {}, tray = () => { const t = `count: ${Object.keys(count).map(x => `<span>${x} ${b(count[x])}</span>`).join(' ')}`; return () => S.tray(t); };
      S.step(); S.beat(1, 'Empty map', `Below is the map. Every letter gets ${b('its own place')} there, and the pile says how often we’ve seen it.`);
      W.forEach((x, i) => {
        const old = count[x] || 0; count[x] = old + 1; const t = tray(); S.step();
        S.beat([2, 3], `Count ${x}`, old ? `Another ${b(x)}! The map finds its place at once. Now the pile is ${b(old + 1)} high.` : `The ${b(x)} isn’t in the map yet. So it gets a new place, with a count of ${b(1)}.`, [() => { paint(S, n, { now: i, dim: range(0, i - 1) }); S.pin({ letter: `h${i}` }); S.show(`k${i}`); S.color('now', `k${i}`); }, () => S.move(`k${i}`, X[x], old * .5), () => { S.color('a', `k${i}`); t(); }]);
      });
      ['a', 'b', 'c'].forEach((x, i) => {
        const v = count[x], mine = W.map((y, j) => y === x ? `k${j}` : 0).filter(Boolean); S.step();
        S.beat([4, 5], `Look up ${x}`, `${i ? '' : 'Now go through the word again. '}How high is the pile of the ${b(x)}? ${v > 1 ? `It’s ${b(v)}, so the ${x} isn’t the only one.` : `It’s only ${b(1)}!`}`, [() => { paint(S, n, { now: i, dim: range(0, i - 1) }); S.pin({ letter: `h${i}` }); S.color('a', ...W.map((_, j) => `k${j}`)); S.color('now', ...mine); }, ...S.sum([[null, 'now', v], v > 1 ? '≠' : '==', 1], { bad: v > 1 ? 0 : [] })]);
      });
      S.beat(6, 'Return', `The ${b('c')} comes only once. It’s at index ${b(2)}. 🎉`, () => { S.hide(); paint(S, n, { done: 2 }); S.color('a', 'k0', 'k1', 'k3', 'k4'); S.color('done', 'k2'); });
    } },

  // ---------- Prefix sums in a map ----------
  'prefix-map': { cam: [-.5, 6.55], high: 2.7, tilt: .04, slim: 1, pad: 46, head: 14, room: 275, pins: { num: up('mid') },
    set(S) {
      // Below each number: the total up to there. The very first total is the 0 before the row.
      const A = this.A = [1, -1, 3, 1, 2, -3], s = 1.72; S.shelf('nums', .5, 6.6, s); S.shelf('totals', -.5, 6.6); S.row(A.map((_, i) => `h${i}`), 1, s, { link: 0, w: .74, labels: A.map(m) }); S.row(['t0', ...A.map((_, i) => `t${i + 1}`)], 0, 0, { link: 0, w: .74, o: 0, labels: [0, ...A.map(() => '')] });
      S.put('win', 0, -.12, { s, h: .68, o: 0, w: .86, d: .8, c: 'window' }); S.mark('totals', 'the totals that we remember', 3); S.tray(`${val('k', 3)} ${val('count', 0)}`);
    },
    run(S) {
      const { A } = this, T = [0]; let count = 0; const tray = () => S.tray(`${val('k', 3)} ${val('count', count)}`), times = n => n === 1 ? 'once' : 'twice';
      const frame = (l, r) => { S.show('win'); Object.assign(S.now.block.win, { x: (l + r) / 2 + 1, w: r - l + .86 }); };
      S.step(); S.beat([1, 2], 'Start', `Before the first number, the total is ${b(0)}. ${c('sums_seen')} remembers it.`, () => S.show('t0'));
      A.forEach((x, i) => {
        const was = T[i], t = was + x, need = t - 3, hits = range(0, i).filter(p => T[p] === need), old = T.filter(v => v === t).length;
        S.step(); S.beat([3, 4], 'Add', `The next number is ${b(m(x))}. So the total goes from ${m(was)} to ${b(m(t))}.`, S.sum([[`t${i}`, ''], x < 0 ? '−' : '+', [`h${i}`, 'now', Math.abs(x)], '=', m(t)], { first: () => { S.show('win', 0); S.uncolor(...A.map((_, k) => `h${k}`), ...range(0, i).map(k => `t${k}`)); S.color('now', `h${i}`); S.pin({ num: `h${i}` }); }, to: `t${i + 1}`, then: () => { S.label(`t${i + 1}`, m(t)); S.show(`t${i + 1}`); S.color('now', `t${i + 1}`); } }));
        S.step(); S.beat(5, 'Needed', `Which stretch ending here makes 3? The total before it must have been ${m(t)} − 3 = ${b(m(need))}.`, S.sum([[`t${i + 1}`, 'now'], '−', 3, '=', m(need)]));
        S.beat(5, 'Seen?', hits.length ? `${b('Yes')}, ${m(need)} was there ${b(times(hits.length))}. Everything ${b('after')} ${hits.length > 1 ? 'each of them' : 'it'} makes 3. That’s ${hits.length} more.` : `${b('No')}, the total was never ${m(need)}. So no stretch that ends here makes 3.`, hits.length ? [() => S.color('done', ...hits.map(p => `t${p}`)), ...hits.map(p => () => { S.uncolor(...A.map((_, k) => `h${k}`)); S.color('done', ...range(p, i).map(k => `h${k}`)); frame(p, i); count++; tray(); })] : null);
        S.step(); S.beat(6, 'Remember', old ? `${c('sums_seen')} also gets the ${b(m(t))}. Now it was there ${b(times(old + 1))}.` : `${c('sums_seen')} also gets the ${b(m(t))}. Maybe a later number needs it.`, () => { S.show('win', 0); S.uncolor(...A.map((_, k) => `h${k}`), ...range(0, i).map(k => `t${k}`)); S.color('a', `t${i + 1}`, ...range(0, i).filter(p => T[p] === t).map(p => `t${p}`)); S.hop(`t${i + 1}`); }); T.push(t);
      });
      S.step(); S.beat(7, 'Return', `${b(count)} stretches make 3, and we walked through the numbers just ${b('once')}. 🎉`, () => { S.hide(); S.uncolor(); });
    } },

  // ---------- Only the changes ----------
  'difference': { cam: [-.5, 5.6], high: 3.45, tilt: .04, slim: 1, pad: 36, head: 8, room: 310, pins: {},
    set(S) {
      S.shelf('book', -.5, 5.6, 2.78); S.shelf('change', -.5, 5.6, 1.5); S.shelf('answer', -.5, 4.6); S.row(range(0, 5).map(i => `c${i}`), 0, 1.5, { link: 0, w: .84, labels: Array(6).fill(0) }); S.row(range(0, 4).map(i => `a${i}`), 0, 0, { link: 0, w: .84, h: .06, o: 0, labels: Array(5).fill('') });
      this.B = [[1, 2, 10], [2, 3, 20], [2, 5, 25]]; this.B.forEach(([f, l, n], i) => S.row([`b${i}`], (f + l) / 2 - 1, 2.78, { link: 0, o: 0, w: l - f + .84, h: .5, c: 'now', labels: [`${n} seats`] })); S.mark('change', 'changes', 5, 1.5); range(1, 5).forEach(i => S.mark(`f${i}`, `flight ${i}`.slice(S.narrow ? 7 : 0), i - 1)); S.tray(`${c('total')} ${b('–')}`);
    },
    run(S) {
      const { B } = this, D = Array(6).fill(0), sign = v => v > 0 ? `+${v}` : m(v), nth = ['first', 'second', 'third'];
      const put = (i, v, color) => () => { D[i] += v; S.label(`c${i}`, sign(D[i])); S.color(color, `c${i}`); S.hop(`c${i}`); }, calm = () => S.uncolor(...D.map((_, i) => `c${i}`));
      S.step(); S.beat(1, 'Zeros', `One place for each flight, and a spare one. They only remember where something ${b('changes')}.`, null, .6);
      B.forEach(([f, l, n], i) => {
        S.step(); S.beat([2, 3], 'It starts', `The ${nth[i]} booking takes ${n} seats from flight ${f} to ${l}. So from flight ${f} on, there are ${b(`${n} more`)}.`, [() => { calm(); if (i) S.show(`b${i - 1}`, 0); S.show(`b${i}`); }, put(f - 1, n, 'done')]);
        S.step(); S.beat(4, 'It ends', l < 5 ? `Flight ${l} is the last one. So from flight ${l + 1} on, there are ${b(`${n} fewer`)} again.` : `Flight 5 is the last one, so it ends in the ${b('spare place')}. Nobody will read that one.`, [calm, put(l, -n, 'bad')]);
      });
      let total = 0;
      range(0, 4).forEach(i => {
        const old = total; total += D[i]; S.step();
        S.beat(i ? [6, 7] : [5, 6, 7], 'Add up', D[i] ? `At flight ${i + 1}, the change is ${b(sign(D[i]))}. So the total goes from ${old} to ${b(total)}.` : `At flight 5, ${b('nothing changes')}. So the total stays at ${b(total)}.`, S.sum([old, D[i] < 0 ? '−' : '+', [`c${i}`, 'now', Math.abs(D[i])], '=', total], { first: () => { calm(); S.show('b2', 0); S.color('now', `c${i}`); S.uncolor(...range(0, 4).map(k => `a${k}`)); }, to: `a${i}`, then: () => S.tray(`${c('total')} ${b(total)}`) }));
        S.beat(8, 'Write down', `So ${b(total)} seats are taken on flight ${i + 1}.`, () => { S.show(`a${i}`); S.size(`a${i}`, .84, .34 + total / 55 * .66); S.label(`a${i}`, total); S.color('done', `a${i}`); }, .7);
      });
      S.step(); S.beat(9, 'Return', `Each booking cost only ${b('two writes')}, no matter how many flights it has. 🎉`, () => { calm(); S.color('done', ...range(0, 4).map(k => `a${k}`)); });
    } },

  // ---------- Three zones ----------
  'three-zones': { cam: [-.5, 7.55], high: 1.75, tilt: .05, slim: 1, pad: 56, head: 14, room: 260, below: .35, pins: { i: up('mid'), zero_end: ['down', 'lo'], two_start: ['down', 'hi'] },
    set(S) { this.A = [1, 2, 0, 1, 2, 0, 1, 0]; S.shelf('nums', -.5, 7.6); S.row(this.A.map((_, i) => `h${i}`), 0, 0, { link: 0, w: .74, labels: this.A }); },
    run(S) {
      const A = [...this.A], id = A.map((_, i) => `h${i}`), n = A.length; let z = 0, i = 0, t = n - 1;
      // Blue is 0, green is 1, and pink is 2. White is still unknown.
      const look = o => { id.forEach((h, k) => S.color(k < z ? 'a' : k > t ? 'b' : k < i ? 'done' : '', h)); if (o) S.color('now', id[i]); S.pin({ zero_end: id[z], i: id[i], two_start: id[t] }); };
      const swap = k => () => { const [p, q] = [id[k], id[i]]; [A[k], A[i]] = [A[i], A[k]]; id[k] = q; id[i] = p; S.move(p, i); S.move(q, k); S.now.block[q].bob = .85; S.pin({ zero_end: id[z], i: id[i], two_start: id[t] }); };
      S.step(); S.beat([1, 2], 'Start', `The 0s will gather on the ${b('left')}, and the 2s on the ${b('right')}. White is what we don’t know yet, so that’s everything.`, () => look());
      while (i <= t) {
        const x = A[i]; S.step(); S.beat(x === 0 ? [3, 4] : x === 2 ? [3, 4, 8] : [3, 4, 8, 11], 'Look', x === 0 ? `It’s a ${b(0)}. That belongs on the ${b('left')}.` : x === 2 ? `It’s a ${b(2)}. That belongs on the ${b('right')}.` : `It’s a ${b(1)}. That’s fine ${b('in the middle')}.`, () => look(1)); S.step();
        if (x === 1) { S.beat(12, 'Go on', `So it stays here, and ${c('i')} goes on.`, () => { i++; look(); }); continue; }
        const k = x ? t : z, back = A[k]; S.beat(x ? 9 : 5, 'Swap', x ? `It changes places with the last unknown number. The ${b(back)} comes here.` : `It changes places with the ${b(back)} at ${c('zero_end')}.`, [swap(k), () => { S.color(x ? 'b' : 'a', id[k]); }]);
        if (x) S.beat(10, 'Right zone', `The pink zone grows. But nobody has looked at the ${b(back)} yet, so ${c('i')} ${b('stays here')}.`, () => { t--; look(); S.color('now', id[i]); });
        else S.beat([6, 7], 'Left zone', `The blue zone grows. We already know the 1 that came back, so ${c('i')} ${b('goes on')}, too.`, () => { z++; i++; look(); });
      }
      S.step(); S.beat(3, 'Finished', `${c('i')} has passed ${c('two_start')}, so nothing is unknown anymore. Sorted in ${b('one walk')}! 🎉`, () => look());
    } },

  // ---------- The next larger order ----------
  'next-order': { cam: [-.5, 5.55], high: 2.65, tilt: .05, slim: 1, pad: 44, head: 14, room: 290, pins: { pivot: up('lo'), bigger: up('hi'), left: up('lo'), right: up('hi') },
    set(S) { const A = this.A = [2, 3, 6, 5, 4, 1]; S.shelf('nums', -.5, 5.6); A.forEach((x, i) => S.row([`h${i}`], i, 0, { link: 0, w: .74, h: x * .32, labels: [x] })); },
    run(S) {
      const A = [...this.A], id = A.map((_, i) => `h${i}`), n = 6; let p = 4;
      const look = o => { id.forEach(h => S.color('', h)); for (const k in o) S.color(k, ...[o[k]].flat().map(i => id[i])); }, swap = (i, j) => () => { [id[i], id[j]] = [id[j], id[i]]; [A[i], A[j]] = [A[j], A[i]]; S.move(id[i], i); S.move(id[j], j); S.now.block[id[i]].bob = .9; for (const k in S.now.pin) if (S.now.pin[k]) S.now.pin[k] = k === 'left' || k === 'pivot' ? id[i] : id[j]; };
      S.step(); S.beat(1, 'Start', `The next larger number changes as far ${b('to the right')} as possible. So we begin there.`, () => { look({ now: 4 }); S.pin({ pivot: id[4] }); });
      while (A[p] >= A[p + 1]) { const x = A[p], y = A[p + 1]; S.step(); S.beat(2, 'Goes down?', `${b(x)}, then ${b(y)}: that goes down. So these places are already as ${b('large')} as possible.`, S.sum([[id[p], 'now'], '>', [id[p + 1], 'dim']], { first: () => look({ now: p, dim: range(p + 1, 5) }) })); S.beat(3, 'Go left', `Nothing to gain here, so ${c('pivot')} goes one step left.`, () => { p--; look({ now: p, dim: range(p + 1, 5) }); S.pin({ pivot: id[p] }); }); }
      S.step(); S.beat([2, 4], 'Goes up!', `${b(3)}, then ${b(6)}: that goes ${b('up')}. So a larger number fits here. The 3 is our pivot.`, S.sum([[id[1], 'now'], '<', [id[2], 'dim']]));
      let q = 5; S.step(); S.beat(5, 'Who’s next?', `Who takes the place of the 3? The ${b('smallest')} one that’s larger. So search from the right.`, () => { look({ now: p, dim: range(2, 4), a: q }); S.pin({ bigger: id[q] }); });
      S.step(); S.beat(6, 'Larger?', `Is ${b(1)} larger than 3? ${b('No')}.`, S.sum([[id[5], 'a'], '<', [id[1], 'now']], { bad: 0 })); S.beat(7, 'Go left', `So ${c('bigger')} goes one step left.`, () => { q--; look({ now: p, dim: [2, 3, 5], a: q }); S.pin({ bigger: id[q] }); });
      S.step(); S.beat(6, 'Larger?', `Is ${b(4)} larger than 3? ${b('Yes')}. The others are even larger, so it’s the smallest that works.`, S.sum([[id[4], 'a'], '>', [id[1], 'now']]));
      S.step(); S.beat(8, 'Swap', `They change places. Everything behind the ${b(4)} still goes ${b('down')}.`, [swap(1, 4), () => look({ done: 1, dim: range(2, 5) })]);
      S.step(); S.beat(9, 'The rest', `But now the rest should be as ${b('small')} as possible, so it has to go up. Just turn it around!`, () => { S.hide(); look({ done: [0, 1], now: [2, 5] }); S.pin({ left: id[2], right: id[5] }); });
      for (const l of [2, 3]) { const r = 7 - l; S.step(); S.beat([10, 11], 'Swap', `The ${b(A[l])} and the ${b(A[r])} change places.`, swap(l, r)); S.beat([12, 13], 'Move both', l === 2 ? `Both go one step to the middle.` : `Both move on, and they’ve ${b('passed')} each other. So the rest is turned around.`, () => { look({ done: [...range(0, l), ...range(r, 5)], ...(l === 2 ? { now: [3, 4] } : {}) }); S.pin(l === 2 ? { left: id[3], right: id[4] } : { left: null, right: null }); }); }
      S.step(); S.beat(10, 'Finished', `After 2 3 6 5 4 1 comes ${b('2 4 1 3 5 6')}, and there’s nothing in between. 🎉`, () => look({ done: range(0, 5) }));
    } },

  // ---------- Fill the hole with the last one ----------
  'swap-delete': { cam: [-.5, 4.6], phone: { high: 3.45 }, high: 2.95, tilt: .05, slim: 1, subs: 1, pad: 62, head: 18, room: 290, pins: { hole: up('f'), last: up('mid') },
    set(S) {
      S.shelf('items', -.55, 4.6, 1.75); S.shelf('position', -.55, 4.6); S.row(range(0, 3).map(i => `c${i}`), 0, 1.75, { link: 0, o: 0, w: .8, h: .6, labels: ['', '', '', ''] }); S.row([10, 20, 30, 40, 50].map(v => `p${v}`), 0, 0, { link: 0, o: 0, w: .84, h: .84, c: 'a', labels: [10, 20, 30, 40, 50] });
      S.row(['fly'], 0, 1.75, { link: 0, o: 0, w: .8, h: .6, labels: [''] }); range(0, 3).forEach(i => S.mark(`m${i}`, `${i}`, i, 1.75)); S.mark('items', 'items', 4.1, 1.75); S.mark('position', 'position', 2); S.tray(c('RandomizedSet()'));
    },
    run(S) {
      const L = [], P = {}, call = t => S.tray(c(t)), back = (t, v) => S.tray(`${c(t)} → ${b(v)}`), calm = () => { S.uncolor(...range(0, 3).map(i => `c${i}`)); S.color('a', ...[10, 20, 30, 40, 50].map(v => `p${v}`)); S.hide(); S.show('fly', 0); };
      const insert = v => {
        const at = L.length, t = `insert(${v})`; S.step(); S.beat(7, 'New?', `Is ${b(v)} in ${c('position')}? ${b('No')}, so it’s new.`, () => { calm(); call(t); });
        S.beat([9, 10, 11], 'Add it', `It goes to the ${b('end')} of ${c('items')}. And ${c('position')} remembers its place: ${b(at)}.`, [() => { L.push(v); S.label(`c${at}`, v); S.color('now', `c${at}`); S.show(`c${at}`); S.lift(`c${at}`, .7); }, () => S.lift(`c${at}`, 0), () => { P[v] = at; S.label(`p${v}`, v, `at ${at}`); S.color('now', `p${v}`); S.show(`p${v}`); back(t, 'True'); }]);
      };
      const remove = v => {
        const h = P[v], e = L.length - 1, last = L[e], t = `remove(${v})`, same = v === last; S.step();
        S.beat([14, 16], 'Find it', `${c('position')} knows at once: the ${b(v)} is at place ${b(h)}.`, [() => { calm(); call(t); S.color('now', `p${v}`); }, () => { S.color('bad', `c${h}`); S.pin({ hole: `c${h}` }); }]);
        S.beat(16, 'The last', same ? `And the last one is the ${b(v)} itself. The same moves ${b('still work')}.` : `The last one is the ${b(last)}. Nobody stands behind it, so it’s ${b('easy to move')}.`, () => { S.pin({ last: `c${e}` }); if (!same) S.color('now', `c${e}`); });
        S.step(); S.beat(17, 'Fill it', same ? `The ${v} is written over itself. So ${b('nothing changes')}.` : `Write the ${b(last)} into the hole. For a moment, it’s there twice.`, same ? () => S.hop(`c${h}`) : [() => S.copy('fly', `c${e}`, h, 1.75 + .75, { c: 'now' }), () => { S.move('fly', h, 1.75, 0); }, () => { L[h] = last; S.show('fly', 0); S.label(`c${h}`, last); S.color('now', `c${h}`); }]);
        S.step(); S.beat(18, 'New place', `${c('position')} has to know it, too: the ${b(last)} is ${same ? 'still ' : 'now '}at place ${b(h)}.`, () => { P[last] = h; S.label(`p${last}`, last, `at ${h}`); S.color('now', `p${last}`); S.hop(`p${last}`); if (!same) S.color('a', `p${v}`); });
        S.step(); S.beat(19, 'Drop the end', same ? `Take off the last one. That was the ${v}.` : `Take off the last one. ${b('Nobody had to move up')}.`, [() => { S.hide(); S.color('bad', `c${e}`); }, () => { L.pop(); S.show(`c${e}`, 0); }]);
        S.beat([20, 21], `Forget ${v}`, `The ${b(v)} also leaves ${c('position')}. Now it’s really gone.`, [() => S.color('bad', `p${v}`), () => { delete P[v]; S.show(`p${v}`, 0); back(t, 'True'); }]);
      };
      S.step(); S.beat(4, 'Start', `Two memories for one set: ${c('items')} is a row without holes, and ${c('position')} knows everybody’s place.`, null, .6);
      [10, 20, 30, 40].forEach(insert);
      S.step(); S.beat([7, 8], 'New?', `Is ${b(20)} in ${c('position')}? ${b('Yes')}, at place 1. A set has everything only once, so nothing happens.`, [() => { calm(); call('insert(20)'); }, () => { S.color('done', 'p20', 'c1'); back('insert(20)', 'False'); }]);
      remove(20);
      S.step(); S.beat([14, 15], 'There?', `Is ${b(20)} in ${c('position')}? ${b('No')}, not anymore. So there’s nothing to remove.`, [() => { calm(); call('remove(20)'); }, () => back('remove(20)', 'False')]);
      insert(50); remove(50);
      S.step(); S.beat(24, 'Pick one', `Take any place from 0 to 2, say ${b(1)}. There are no holes, so everybody has the ${b('same chance')}. 🎉`, [() => { calm(); call('getRandom()'); }, () => { S.color('done', 'c1'); S.lift('c1', .3); back('getRandom()', 40); }]);
    } },

  // ---------- Every number has a seat ----------
  'seats': { cam: [-.5, 6.55], high: 1.75, tilt: .05, slim: 1, pad: 60, head: 20, room: 265, pins: { i: up('mid'), seat: up('lo') },
    set(S) { this.A = [4, 1, 7, -2, 3, 2, 1]; S.shelf('nums', -.5, 6.6); S.row(this.A.map((_, i) => `h${i}`), 0, 0, { link: 0, w: .74, labels: this.A.map(m) }); this.A.forEach((_, i) => S.mark(`s${i}`, `${S.narrow ? '' : 'seat '}${i + 1}`, i)); },
    run(S) {
      const A = [...this.A], n = 7, id = A.map((_, i) => `h${i}`), look = (i, seat, o = {}) => { id.forEach((h, k) => S.color(A[k] === k + 1 ? 'done' : '', h)); S.color('now', id[i]); for (const k in o) S.color(k, id[o[k]]); S.pin({ i: id[i], seat: seat === undefined ? null : id[seat] }); };
      S.step(); S.beat(1, 'Seven seats', `The ${b(1)} belongs in seat 1, the ${b(2)} in seat 2, and so on. Green means: it sits in the right seat.`, () => id.forEach((h, k) => S.color(A[k] === k + 1 ? 'done' : '', h)));
      for (let i = 0; i < n; i++) for (;;) {
        const x = A[i], fits = x >= 1 && x <= n, s = x - 1, y = A[s], first = `${c('i')} stands at the ${b(m(x))}. `; S.step();
        if (!fits) { S.beat([2, 3], 'Look', `This is the ${b(m(x))}. There’s ${b('no seat')} for it, so it may stay here. Go on.`, () => look(i)); break; }
        if (s === i) { S.beat([2, 3], 'Look', `${first}That’s already in ${b('its own seat')}. Go on.`, () => look(i, undefined, { done: i })); break; }
        if (y === x) { S.beat(3, 'Look', `This is a ${b(x)}. But in seat ${x}, there’s ${b(`already a ${x}`)}. So leave it, or we’d swap them forever.`, S.sum([[id[i], 'now'], '==', [id[s], 'done']], { quick: 1, first: () => look(i, s) })); break; }
        S.beat([2, 3], 'Look', `This is the ${b(x)}. It belongs in ${b(`seat ${x}`)}, but there’s the ${m(y)}.`, S.sum([[id[i], 'now'], '≠', [id[s], 'a']], { quick: 1, first: () => look(i, s, { a: s }) }));
        S.step(); S.beat([4, 5], 'Swap', `They change places. Now the ${b(x)} is ${b('home')} for good. And the ${m(y)} came to us, so look at that one next.`, [() => { const [p, q] = [id[i], id[s]]; id[i] = q; id[s] = p; A[s] = x; A[i] = y; S.move(p, s); S.move(q, i); S.now.block[p].bob = .9; S.pin({ i: q, seat: p }); }, () => look(i, s)]);
      }
      for (const i of [0, 1, 2, 3]) { S.step(); S.beat([6, 7], `Seat ${i + 1}`, `${i ? '' : 'Now walk through the seats once more. '}In seat ${i + 1}, there’s the ${b(i + 1)}. ${b('Fine')}.`, () => { look(i, undefined, { done: i }); S.hop(id[i]); }, .7); }
      S.step(); S.beat([7, 8], 'Seat 5', `In seat 5, there’s a 1. So nobody has the ${b(5)}, and that’s the first missing number. 🎉`, () => look(4, undefined, { bad: 4 }));
    } },

  // ---------- Two Sum ----------
  'lc-1': { cam: [-.5, 5.35], high: 3, tilt: .05, slim: 1, subs: 1, pad: 62, head: 22, room: 280, pins: { i: up('mid') },
    set(S) {
      const A = this.A = [3, 8, 2, 7]; S.shelf('nums', -.55, 3.65, 1.85); S.shelf('dict', -.55, 3.05); S.shelf('need', 3.95, 5.35); S.row(range(0, 3).map(i => `h${i}`), 0, 1.85, { link: 0, w: .8, h: .62, labels: A }); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i, 1.85));
      A.slice(0, 3).forEach((x, i) => { S.row([`d${i}`], i, 1.85, { link: 0, o: 0, w: .8, h: .62, c: 'a', labels: [x] }); }); S.row(['need'], 4.65, 0, { link: 0, o: 0, w: .84, h: .84, c: 'glass', labels: [''] }); S.row(['ask'], 0, 0, { link: 0, o: 0, w: .8, h: .84, c: 'glass', labels: [''] }); S.mark('dict', 'index_of', 1); S.mark('need', 'needed', 4.65); S.tray(`${c('target')} ${b(9)}`);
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
  'lc-1/wrong': { cam: [-.5, 4.45], high: 3, tilt: .05, slim: 1, subs: 1, pad: 62, head: 22, room: 280, pins: { i: up('mid') },
    set(S) {
      const A = this.A = [3, 2, 4]; S.shelf('nums', -.55, 2.65, 1.85); S.shelf('dict', -.55, 2.05); S.shelf('need', 3.05, 4.45); S.row(range(0, 2).map(i => `h${i}`), 0, 1.85, { link: 0, w: .8, h: .62, labels: A }); A.forEach((_, i) => S.mark(`m${i}`, `${i}`, i, 1.85));
      A.slice(0, 2).forEach((x, i) => { S.row([`d${i}`], i, 1.85, { link: 0, o: 0, w: .8, h: .62, c: 'a', labels: [x] }); }); S.row(['need'], 3.75, 0, { link: 0, o: 0, w: .84, h: .84, c: 'glass', labels: [''] }); S.row(['ask'], 0, 0, { link: 0, o: 0, w: .8, h: .84, c: 'glass', labels: [''] }); S.mark('dict', 'index_of', .75); S.mark('need', 'needed', 3.75); S.tray(`${c('target')} ${b(6)}`);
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
      S.step(); S.beat([], 'Rewind', `Let’s go back to the 3. This time, we ${b('look first')}.`, () => { S.show('d0', 0); S.move('d0', 0, 1.85); S.size('d0', .8, .62); S.label('d0', 3); S.color('a', 'd0'); now(0); S.color('glass', 'need'); S.show('need'); });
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
