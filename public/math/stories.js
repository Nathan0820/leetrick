// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], val = (n, v) => `<span><code>${n}</code> <b>${v}</b></span>`;

  // Grids from above. Row 0 is at the back.
  const LAND = { back: [.26, -.78], deep: .92, flat: 1, slim: 1, tilt: 0, pins: {}, pad: 34, head: 8 };
  const grid = (S, vals, h = .16) => {
    const rows = vals.length, cols = vals[0].length, all = vals.flatMap((w, r) => w.map((_, k) => [r, k])), at = ([r, k]) => [k, rows - 1 - r], id = ([r, k]) => `g${r}${k}`;
    S.floor('ground', -.6, cols - .4, -.14, rows + .06); for (const p of all) S.put(id(p), ...at(p), { label: vals[p[0]][p[1]], h });
    return { rows, cols, all, at, id, paint(o = {}) { S.color('', ...all.map(id)); for (const k in o) S.color(k, ...o[k].map(id)); } };
  };

  return {
  // ---------- The basics ----------
  // A number is a bar, and the bar is as long as the number is large. How often does the short one fit below the long one?
  'basics': { cam: [-.35, 6.4], high: 2.45, tilt: 0, slim: 1, pad: 46, head: 8, room: 270, pins: {},
    set(S) { const U = this.U = .125; S.shelf('a', -.15, 6.2, 1.25); S.shelf('b', -.15, 6.2); const one = (id, v, x, s, o, col) => { S.row([id], (x + v / 2) * U, s, { link: 0, o, w: v * U - .05, h: .62, c: col, labels: [v] }); }; one('A', 48, 0, 1.25, 1, ''); one('t0', 18, 0, 0, 1, 'a'); one('t1', 18, 18, 0, 0, 'a'); one('r', 12, 36, 0, 0, 'now'); S.tray(`${val('a', 48)} ${val('b', 18)}`); },
    run(S) {
      const { U } = this, set = (id, v, x, s) => { S.size(id, v * U - .05, .62); S.move(id, (x + v / 2) * U, s, 0); S.label(id, v); };
      S.step(); S.beat(0, 'Two numbers', `Two bars, as long as the numbers ${b(48)} and ${b(18)}. We look for the longest piece that fits into ${b('both')} without a rest.`);
      const round = (a, d) => {
        const q = Math.floor(a / d), rest = a % d; S.step();
        S.beat([1, 2], 'Does it fit?', `Lay the ${b(d)} below the ${b(a)}, as often as it fits: ${b(q === 1 ? 'once' : 'twice')}.`, [() => { S.color('', 'A'); set('t0', d, 0, 0); }, ...(q > 1 ? [() => { set('t1', d, 0, 0); S.show('t1'); }, () => set('t1', d, d, 0)] : [])]);
        S.beat(2, 'The rest', rest ? `A piece of ${b(rest)} is left over. What divides both numbers must also ${b('divide this rest')}.` : `${b('Nothing')} is left over! So the 6 fits exactly.`, [...S.sum([[null, '', a], '%', [null, 'a', d], '=', rest]), ...(rest ? [() => { set('r', rest, q * d, 0); S.show('r'); }] : [])]);
        S.beat(2, 'Go on', rest ? `So we can forget the ${a}. Go on with the smaller numbers ${b(d)} and ${b(rest)}.` : `The ${d} moves up, and b is ${b(0)}.`, [() => { S.show('A', 0); S.show('t1', 0); S.move('t0', d / 2 * U, 1.25, 0); }, ...(rest ? [() => { set('A', d, 0, 1.25); S.show('A'); S.show('t0', 0); S.move('r', rest / 2 * U, 0, 0); }, () => { set('t0', rest, 0, 0); S.show('t0'); S.show('r', 0); }] : []), () => S.tray(`${val('a', d)} ${val('b', rest)}`)]);
      };
      round(48, 18); round(18, 12); round(12, 6);
      S.step(); S.beat([1, 3], 'Return', `b is 0, so the answer is ${b(6)}. It fits 8 times into 48, and 3 times into 18. 🎉`, () => S.color('done', 't0'));
    } },

  // ---------- Count Primes ----------
  'cross-out-from-the-square': { ...LAND, cam: [-.7, 6.65], high: 4.1, room: 285,
    set(S) { this.T = grid(S, Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, k) => r * 6 + k)), .26); S.tray(val('left', 30)); },
    run(S) {
      const { T } = this, at = v => [Math.floor(v / 6), v % 6], id = v => T.id(at(v)), gone = new Set(), all = Array.from({ length: 30 }, (_, i) => i);
      const paint = (old, o = {}) => { S.color('', ...all.map(id)); S.color('dim', ...old.map(id)); for (const k in o) S.color(k, ...o[k].map(id)); }, cross = l => { for (const v of l) { S.size(id(v), S.now.block[id(v)].w, .05); S.color('bad', id(v)); } }, left = () => { const t = val('left', 30 - gone.size); return () => S.tray(t); };
      S.step(); S.beat(1, 'All numbers', `The numbers from 0 to 29. At first, we believe that ${b('all of them')} are primes.`);
      gone.add(0).add(1); const first = left(); S.beat(2, '0 and 1', `The 0 and the 1 are ${b('no primes')}. So cross them out. 28 are left.`, () => { cross([0, 1]); first(); });
      for (const p of [2, 3, 4, 5]) {
        const old = [...gone]; S.step();
        if (gone.has(p)) { S.beat([3, 4], `The ${p}`, `The ${b(p)} is crossed out already. Its multiples went away ${b('with the 2')}, too. So skip it.`, () => paint(old, { bad: [p] })); continue; }
        const list = all.filter(v => v >= p * p && v % p === 0), again = list.filter(v => gone.has(v)), rows = [0, 1, 2, 3, 4].map(r => list.filter(v => at(v)[0] === r)).filter(l => l.length); for (const v of list) gone.add(v); const t = left(), n = 30 - gone.size;
        S.beat([3, 4, 5], `The ${p}`, `${p === 2 ? `The ${b(2)} is still there, so it’s a prime. Its multiples begin at ${b('2 × 2 = 4')}.` : p === 3 ? `The ${b(3)} is a prime. Begin at ${b('3 × 3 = 9')}, because the 6 is gone already. The 2 did that.` : `The ${b(5)} is a prime. 10, 15 and 20 are gone already. So begin at ${b('5 × 5 = 25')}.`}`, [() => paint(old, { now: [p] }), ...S.sum([[id(p), 'now', p], '×', [id(p), 'now', p], '=', p * p]), () => S.color('a', id(p * p))]);
        S.beat(6, 'Cross out', p === 5 ? `Only the ${b(25)} is new. ${n} are left.` : `Cross out every ${b(p === 2 ? 'second' : 'third')} number from there.${again.length ? ` Some were gone already, like the ${again[0]}.` : ''} ${n} are left.`, [...rows.map(l => () => cross(l)), t], .5);
      }
      const old = [...gone], primes = all.filter(v => !gone.has(v)); S.step(); S.beat(3, 'Stop here', `6 × 6 = 36, and that’s ${b('behind the end')}. Smaller multiples of 6 are gone already. So we can stop.`, [() => paint(old, { now: [6] }), ...S.sum([[id(6), 'now', 6], '×', [id(6), 'now', 6], '=', 36])]);
      S.beat(7, 'Return', `What’s left are the ${b(primes.length)} primes. We only needed the 2, the 3 and the 5. 🎉`, () => paint(old, { done: primes }));
    } },

  // ---------- Rotate Image ----------
  'lc-48': { ...LAND, cam: [-.65, 3.4], high: 2.7, room: 265,
    set(S) { this.T = grid(S, [[1, 2, 3], [4, 5, 6], [7, 8, 9]]); this.M = [['g00', 'g01', 'g02'], ['g10', 'g11', 'g12'], ['g20', 'g21', 'g22']]; },
    run(S) {
      const { T, M } = this, V = { g00: 1, g01: 2, g02: 3, g10: 4, g11: 5, g12: 6, g20: 7, g21: 8, g22: 9 }, mid = ['g00', 'g11', 'g22'], paint = (o = {}) => { T.paint(); for (const k in o) S.color(k, ...o[k]); };
      // Two blocks change places. One flies higher than the other.
      const swap = ([r, k], [u, v]) => { const x = M[r][k], y = M[u][v]; M[r][k] = y; M[u][v] = x; return [[x, u, v, .95], [y, r, k, .4]]; }, fly = l => { for (const [id, r, k, bob] of l) { S.slide(id, ...T.at([r, k])); S.now.block[id].bob = bob; } };
      S.step(); S.beat([], 'The diagonal', `A quarter turn is two simple moves. First, we flip everything over the ${b('blue diagonal')}. It stays where it is.`, () => paint({ a: mid }));
      [[1, 0], [2, 0], [2, 1]].forEach(([r, k]) => { const two = [M[r][k], M[k][r]], [x, y] = two.map(i => V[i]); S.step(); S.beat([2, 3], 'Two partners', `The ${b(x)} and the ${b(y)} are on the two sides of the diagonal, like in a mirror.`, () => paint({ a: mid, now: two })); const l = swap([r, k], [k, r]); S.beat([4, 5], 'Swap', `So they change places.`, () => fly(l)); });
      const done = []; [0, 1, 2].forEach(r => { S.step(); const row = [...M[r]], l = swap([r, 0], [r, 2]); S.beat(r ? [6, 7] : 7, `Turn row ${r + 1}`, `${r ? `Row ${r + 1}, too` : `Second, turn every row around`}: ${row.map(i => V[i]).join(' ')} becomes ${b([...row].reverse().map(i => V[i]).join(' '))}.`, [() => paint({ done, now: row }), () => fly(l)]); done.push(...row); });
      S.step(); S.beat(7, 'Look', `The first row was 1 2 3. Now it’s the ${b('right column')}, from top to bottom. That’s a quarter turn. 🎉`, () => paint({ done: ['g00', 'g01', 'g02'] }));
    } },

  // ---------- Spiral Matrix ----------
  'lc-54': { ...LAND, cam: [-.85, 4.6], high: 2.95, room: 275,
    set(S) {
      this.T = grid(S, [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]); S.floor('ground', -.75, 3.75, -.3, 3.24); const o = { c: 'b', h: .22 }; this.Y = r => 2.93 - r; this.Z = k => -.52 + k * 1.01;
      S.put('top', 1.5, this.Y(0), { ...o, w: 4.14, d: .11 }); S.put('bottom', 1.5, -.12, { ...o, w: 4.14, d: .11 }); S.put('left', -.52, -.02, { ...o, w: .1, d: 2.96 }); S.put('right', 3.52, -.02, { ...o, w: .1, d: 2.96 }); S.tray('read so far: nothing yet');
    },
    run(S) {
      const T = this.T, read = [], V = ([r, k]) => r * 4 + k + 1, walls = ['top', 'bottom', 'left', 'right'], paint = now => { T.paint({ dim: read, ...(now ? { now } : {}) }); S.color('b', ...walls); }, tray = () => { const t = `read so far: ${read.map(V).join(', ')}`; return t; };
      const go = (l1, title, text, cells, l2, wall, move, why) => {
        S.step(); S.beat(l1, title, text, cells.map((p, i) => { read.push(p); const t = tray(), l = cells.slice(0, i + 1), old = read.slice(0, -1 - i); return () => { T.paint({ dim: old, now: l }); S.color('b', ...walls); S.tray(t); }; }), .75);
        S.beat(l2, `The ${wall} wall`, why, [() => { paint(); S.color('now', wall); }, () => move()]);
      };
      S.step(); S.beat([1, 2, 3], 'Four walls', `Four ${b('walls')} stand around the grid: top, bottom, left and right. We always walk along them, inside.`);
      go([4, 5], 'To the right', `Walk along the ${b('top')} wall.`, [[0, 0], [0, 1], [0, 2], [0, 3]], 6, 'top', () => S.slide('top', 1.5, this.Y(1)), `We’ve read this row. So the top wall moves ${b('down')}.`);
      go([7, 8], 'Down', `Walk along the ${b('right')} wall.`, [[1, 3], [2, 3]], 9, 'right', () => S.slide('right', 2.5, -.02), `This column is done. So the right wall moves ${b('in')}.`);
      go([10, 11, 12], 'To the left', `Walk back along the ${b('bottom')} wall.`, [[2, 2], [2, 1], [2, 0]], 13, 'bottom', () => S.slide('bottom', 1.5, .93), `This row is done. So the bottom wall moves ${b('up')}.`);
      go([14, 15, 16], 'Up', `Walk along the ${b('left')} wall. Only the 5 is left there.`, [[1, 0]], 17, 'left', () => S.slide('left', .5, -.02), `This column is done. So the left wall moves ${b('in')}.`);
      go([4, 5], 'To the right', `And again from the beginning: along the ${b('top')} wall.`, [[1, 1], [1, 2]], 6, 'top', () => S.slide('top', 1.5, .97), `The top wall moves down, right onto the bottom wall. So ${b('no row')} is left between them.`);
      S.step(); S.beat([7, 9, 10, 14, 15, 17], 'No cells', `Down, left and up: there are no cells between the walls anymore.`, () => paint()); S.beat([4, 18], 'Return', `The walls have met, so ${b('everything')} is read. 🎉`, () => { T.paint({ done: T.all }); S.color('b', ...walls); });
    } },

  // ---------- Set Matrix Zeroes ----------
  'lc-73': { ...LAND, cam: [-.65, 4.45], high: 2.7, room: 265,
    set(S) { this.T = grid(S, [[1, 2, 3, 4], [5, 0, 7, 8], [9, 1, 2, 0]]); for (const p of [[1, 1], [2, 3]]) for (const w of 'lt') S.put(`${w}${p[0]}`, ...this.T.at(p), { s: .16, label: 0, c: 'now', o: 0, w: .7, h: .2, d: .7 }); },
    run(S) {
      const T = this.T, pad = T.all.filter(([r, k]) => !r || !k), zero = [], paint = (o = {}) => T.paint({ a: pad, ...o });
      S.step(); S.beat(1, 'The first row', `The first row and the first column are our ${b('notepad')}. Is there a 0 in this row? ${b('No')}. So later, it doesn’t have to be deleted completely.`, () => T.paint({ a: T.all.filter(([r]) => !r) }));
      S.beat(2, 'The first column', `And in the first column? ${b('No')}, there’s no 0 either.`, () => paint());
      const note = ([r, k], lines) => {
        const p = [r, k], to = (w, q, l, title, text) => S.beat(l, title, text, [() => S.show(`${w}${r}`), () => S.slide(`${w}${r}`, ...T.at(q), .16), () => { S.show(`${w}${r}`, 0); S.label(T.id(q), 0); S.color('bad', T.id(q)); }]);
        S.step(); S.beat(lines, 'A zero!', `In row ${r + 1} and column ${k + 1}, there’s a ${b(0)}. We don’t delete anything yet. We only write it down.`, () => paint({ now: [p] }));
        to('l', [r, 0], 6, 'To the left', `A 0 at the left means: ${b(`row ${r + 1}`)} has to go.`); to('t', [0, k], 7, 'To the top', `A 0 at the top means: ${b(`column ${k + 1}`)} has to go.`);
      };
      note([1, 1], [3, 4, 5]); note([2, 3], [4, 5]);
      S.step(); const known = [[1, 0], [2, 0], [0, 1], [0, 3]];
      for (const r of [1, 2]) S.beat([8, 9, 10, 11], `Row ${r + 1}`, `At the left of row ${r + 1}, there’s a 0 in the notes. So every cell here becomes ${b(0)}.${r === 2 ? ' That also covers columns 2 and 4.' : ''}`, [1, 2, 3].map(k => () => { zero.push([r, k]); paint({ dim: zero, bad: [[r, 0]], now: [[r, k]] }); S.label(`g${r}${k}`, 0); }), .8);
      S.step(); S.beat([12, 14], 'The notepad', `The notes are already right: where they say 0, there has to be a 0 anyway. 🎉`, () => T.paint({ done: [...known, ...T.all.filter(([r, k]) => r && k)] }));
    } },

  // ---------- Happy Number ----------
  'lc-202': { cam: [-.35, 6], high: 1.05, below: .35, tilt: .05, slim: 1, pad: 66, head: 26, room: 240, pins: { slow: up('lo'), fast: up('hi') }, links: { a: ['n0', 'n1', 1], b: ['n1', 'n2', 1], c: ['n2', 'n3', 1], d: ['n3', 'n4', 1] },
    set(S) { S.shelf('ground', -.45, 6.05); S.row(['n0', 'n1', 'n2', 'n3', 'n4'], 0, 0, { link: 0, gap: 1.4, w: .74, o: 0, labels: [19, 82, 68, 100, 1] }); S.show('n0'); S.mark('again', '1² = 1, again and again', 4.95); S.now.mark.again.o = 0; },
    run(S) {
      const sum = ['1² + 9² = 82', '8² + 2² = 68', '6² + 8² = 100', '1² + 0² + 0² = 1', '1² = 1'], next = i => Math.min(i + 1, 4), one = sum.map(t => t.replace(/(\d+)$/, '<b>$1</b>')), wire = ['a', 'b', 'c', 'd'];
      const seen = i => () => { S.show(`n${i}`); if (i) S.link('', wire[i - 1]); }, loop = () => { S.now.mark.again.o = 1; };
      // Every digit squared flies up from its number, and the sum becomes the next one.
      const add = (i, then, quick) => { const [left, right] = sum[i].split(' = '); return S.sum([...left.split(' ').map(t => t === '+' ? t : [`n${i}`, 'now', t]), '=', right], { quick, to: `n${next(i)}`, then }); };
      S.step(); S.beat([1, 2], 'The rule', `From one number to the next: square every digit, and add them up. ${one[0]}.`, add(0, seen(1))); S.beat(3, 'Start', `Two pointers walk along: ${c('slow')} starts at 19, and ${c('fast')} is already one step ahead.`, () => S.pin({ slow: 'n0', fast: 'n1' }));
      let slow = 0, fast = 1;
      for (let turn = 0; turn < 4; turn++) {
        slow++; const s = slow, f1 = next(fast), f2 = next(f1), last = fast === 4; S.step(); S.beat([4, 5, 2], 'Slow: 1 step', `${c('slow')} goes one step, to the ${b([19, 82, 68, 100, 1][s])}.`, () => S.pin({ slow: `n${s}` }));
        S.beat([6, 2], 'Fast: 2 steps', last ? `${c('fast')} walks in a circle: after the 1 always comes ${b('the 1 again')}.` : `${c('fast')} goes two steps: ${one[fast]}, and ${one[f1]}.`, last ? add(4, loop, 1) : [...add(fast, () => { seen(f1)(); S.pin({ fast: `n${f1}` }); }, 1), ...add(f1, () => { if (f1 === 4) loop(); seen(f2)(); S.pin({ fast: `n${f2}` }); }, 1)]); fast = f2;
      }
      S.step(); S.beat(4, 'They meet', `Both are in the circle now, so ${c('slow')} and ${c('fast')} ${b('had to meet')}.`, () => S.color('now', 'n4')); S.beat(7, 'Return', `They meet at the ${b(1)}. So 19 is a happy number. 🎉`, () => { S.color('done', 'n4'); });
    } },

  // ---------- Multiply Strings ----------
  'lc-43': { cam: [-.5, 4.35], high: 3.65, tilt: .03, slim: 1, pad: 62, head: 22, room: 335, pins: { i: up('lo'), j: up('hi') },
    set(S) {
      S.shelf('num1', -.45, 1.4, 2.75); S.shelf('num2', 2.05, 3.9, 2.75); S.row(['a0', 'a1'], 0, 2.75, { link: 0, gap: .95, labels: [4, 6] }); S.row(['b0', 'b1'], 2.5, 2.75, { link: 0, gap: .95, labels: [7, 3] }); S.mark('num1', 'num1', .45, 2.75); S.mark('num2', 'num2', 2.95, 2.75);
      this.X = i => .45 + i; S.shelf('digits', 0, 3.95, 0); S.row(['d0', 'd1', 'd2', 'd3'], .45, 0, { link: 0, labels: [0, 0, 0, 0] }); for (let i = 0; i < 4; i++) S.mark(`m${i}`, i, this.X(i)); S.row(['x', 'y'], .45, 1.35, { link: 0, o: 0, w: .8 });
    },
    run(S) {
      const X = this.X, A = [4, 6], B = [7, 3], D = [0, 0, 0, 0], plain = () => S.uncolor();
      S.step(); S.beat(1, 'Four places', `Two digits times two digits: the result has at most ${b(4)} digits. All of them start at 0.`);
      for (const i of [1, 0]) for (const j of [1, 0]) {
        const p = i + j, old = D[p + 1], mul = A[i] * B[j], total = mul + old, before = D[p]; S.step();
        S.beat(j ? [2, 3, 4, 5] : [3, 4, 5], 'Times', `${A[i]} · ${B[j]} = ${b(mul)}. ${old ? `In place ${p + 1}, there’s already a ${old}. Together, that’s ${b(total)}.` : `We’re at i = ${i} and j = ${j}, and i + j = ${p}. So it belongs to the places ${b(`${p} and ${p + 1}`)}.`}`, [
          () => { plain(); S.pin({ i: `a${i}`, j: `b${j}` }); S.color('a', `a${i}`); S.color('b', `b${j}`); S.move('x', X(p), 1.35, 0); S.move('y', X(p + 1), 1.35, 0); S.label('x', mul / 10 | 0); S.label('y', mul % 10); }, ...S.sum([[`a${i}`, 'a'], '·', [`b${j}`, 'b'], '=', mul]),
          () => { S.show('x'); S.show('y'); S.color('now', 'x', 'y'); }, ...(old ? [...S.sum([[null, 'now', mul], '+', [`d${p + 1}`, 'a', old], '=', total], { first: () => { S.color('a', `d${p + 1}`); S.lift(`d${p + 1}`, .35); } }), () => { S.lift(`d${p + 1}`, 0); S.label('x', total / 10 | 0); S.label('y', total % 10); }] : [])]);
        D[p + 1] = total % 10; D[p] += total / 10 | 0; const now = D[p];
        S.beat(6, `Place ${p + 1}`, `The last digit, the ${b(total % 10)}, falls down to place ${p + 1}.`, [() => S.move('y', X(p + 1), 0, .6), () => { S.show('y', 0); S.label(`d${p + 1}`, total % 10); S.color('now', `d${p + 1}`); }]);
        S.beat(7, `Place ${p}`, `The ${b(total / 10 | 0)} is ${b('added')} to place ${p}: ${before} + ${total / 10 | 0} = ${b(now)}.`, [...S.sum([[`d${p}`, 'a', before], '+', ['x', 'now'], '=', now]), () => S.move('x', X(p), 0, .6), () => { S.show('x', 0); S.label(`d${p}`, now); S.color('now', `d${p}`); }]);
      }
      S.step(); S.beat(8, 'Return', `46 · 73 = ${b(3358)}. Exactly like on paper. 🎉`, () => { S.hide(); plain(); S.color('done', 'd0', 'd1', 'd2', 'd3'); });
    } },

  // ---------- Pow(x, n) ----------
  'lc-50': { cam: [-1.45, 4.35], high: 3.5, tilt: .03, slim: 1, pad: 40, head: 4, room: 325, pins: {},
    set(S) {
      this.X = i => 3.6 - i * 1.12; const L = [0, 1, 2, 3]; S.shelf('n', -.3, 4.2, 2.65); S.shelf('x', -.3, 4.2, 1.3); S.shelf('result', .75, 3.15, 0); L.forEach(i => { S.row([`b${i}`], this.X(i), 2.65, { link: 0, labels: [[1, 0, 1, 1][i]] }); S.mark(`w${i}`, 2 ** i, this.X(i), 2.65); S.row([`p${i}`], this.X(i), 1.3, { link: 0, o: 0, w: .94, c: 'dummy', labels: [3 ** 2 ** i] }); S.mark(`x${i}`, `3${['¹', '²', '⁴', '⁸'][i]}`, this.X(i), 1.3); });
      S.mark('n', '13 =', -.95, 2.8); S.mark('x', 'squares', -.95, 1.45); S.mark('result', 'result', -.95, .15); S.row(['r'], 1.95, 0, { link: 0, w: 1.7, labels: [1] }); S.tray(val('n', 13));
    }, ran: { 1: '4,5,6|', 2: '4,5,7,8|', 3: '4,5,6,7,8|', 4: '4,5,6,7,8|' },
    run(S) {
      const X = this.X, N = [13, 6, 3, 1, 0], P = i => 3 ** 2 ** i; let result = 1;
      const digit = i => S.beat([4, 5], `The ${2 ** i}?`, i === 1 ? `The digit is ${b(0)}. So we ${b('don’t need')} the 9.` : `The ${i ? 'next' : 'last'} digit is ${b(1)}. So we need ${b(P(i))}.`, () => { S.color(i === 1 ? 'dim' : 'now', `b${i}`, `p${i}`); });
      const take = i => { const old = result; result *= P(i); const now = result; S.beat(6, 'Take it', `${old} · ${P(i)} = ${b(now)}.`, S.sum([['r', 'a', old], '·', [`p${i}`, 'now'], '=', now], { to: 'r', then: () => { S.label('r', now); S.color('done', `b${i}`, `p${i}`); } })); };
      const square = i => S.beat([7, 8], 'Square', `${P(i - 1)} · ${P(i - 1)} = ${b(P(i))}. And we go to the next digit of 13.`, [() => { S.color(i === 2 ? 'dim' : 'done', `b${i - 1}`); S.tray(val('n', N[i])); }, ...S.sum([[`p${i - 1}`, 'dummy'], '·', [`p${i - 1}`, 'dummy'], '=', P(i)], { to: `p${i}`, then: () => S.show(`p${i}`) })]);
      S.step(); S.beat([1, 3], 'Start', `In binary, 13 is 1101: that’s ${b('8 + 4 + 1')}. So 3¹³ = 3⁸ · 3⁴ · 3¹. Three numbers are enough!`, () => S.show('p0'));
      S.step(); digit(0); take(0); S.step(); square(1); digit(1); S.step(); square(2); digit(2); take(2); S.step(); square(3); digit(3); take(3);
      S.step(); S.beat([7, 8, 4], 'Nothing left', `No digit of 13 is left, so we stop.`, () => S.tray(val('n', 0))); S.beat(9, 'Return', `3¹³ = ${b(1594323)}, with only a few multiplications. 🎉`, () => S.color('done', 'r'));
    } },

  // ---------- Plus One ----------
  'lc-66': { cam: [-1, 3], high: 1.75, tilt: .05, slim: 1, pad: 92, head: -10, room: 240, pins: { i: ['down', 'mid'] }, ran: { 2: '1,2,5|', 3: '1,2,3,4|' },
    set(S) { S.shelf('digits', -.5, 2.5); S.row(['d0', 'd1', 'd2'], 0, 0, { link: 0, labels: [2, 9, 9] }); S.row(['one'], 2, .95, { link: 0, w: .56, h: .42, c: 'a', o: 0, labels: ['+1'] }); },
    run(S) {
      const at = i => () => { S.uncolor('d0', 'd1', 'd2'); S.pin({ i: `d${i}` }); S.color('now', `d${i}`); }, carry = i => [() => { S.label(`d${i}`, 0); }, () => S.move('one', i - 1, .95, 0)];
      S.step(); S.beat([], 'Plus 1', `299 + 1. Like on paper, the 1 begins ${b('at the back')}.`, () => S.show('one'));
      S.step(); S.beat([1, 2], 'Under 9?', `Is it under 9? ${b('No')}, it’s a 9. And 9 + 1 = 10 has two digits.`, S.sum([['d2', 'now'], '+', ['one', 'a', 1], '=', 10], { first: at(2) })); S.beat(5, 'Carry', `So write a ${b(0)}, and the 1 goes on ${b('to the left')}.`, carry(2));
      S.step(); S.beat([1, 2], 'Under 9?', `Is this one under 9? ${b('No')}, again a 9.`, S.sum([['d1', 'now'], '+', ['one', 'a', 1], '=', 10], { first: at(1) })); S.beat(5, 'Carry', `So again a ${b(0)}, and the 1 goes on.`, carry(1));
      S.step(); S.beat([1, 2], 'Under 9?', `Is this one under 9? ${b('Yes')}, it’s a 2. So there’s room.`, S.sum([['d0', 'now'], '<', 9], { first: at(0) })); S.beat([3, 4], 'Add it', `2 + 1 = ${b(3)}. We’re done: ${b(300)}. 🎉`, [...S.sum([['d0', 'now'], '+', ['one', 'a', 1], '=', 3]), () => S.move('one', 0, 0, .6), () => { S.show('one', 0); S.label('d0', 3); S.uncolor(); S.color('done', 'd0', 'd1', 'd2'); }]);
      S.step(); S.beat([], 'And with 99?', `And what about ${b('99 + 1')}? All the digits become 0, and the 1 is still there.`, [() => { S.hide(); S.uncolor(); S.show('d0', 0); S.label('d1', 9); S.label('d2', 9); S.move('one', 2, .95, 0); S.color('a', 'one'); }, () => S.show('one'), () => { S.label('d2', 0); S.move('one', 1, .95, 0); }, () => { S.label('d1', 0); S.move('one', 0, .95, 0); }]);
      S.beat(6, 'In front', `So put a ${b(1)} in front: ${b(100)}.`, [() => S.move('one', 0, 0, .6), () => { S.show('one', 0); S.label('d0', 1); S.show('d0'); S.color('now', 'd0'); }]);
    } },

  // ---------- Detect Squares ----------
  'lc-2013': { ...LAND, cam: [-1.6, 7.35], high: 5.85, room: 340,
    set(S) {
      S.floor('ground', -1.6, 5.6, -.14, 7.06); for (let y = 5; y >= 0; y--) { S.put(`y${y}`, -1, y + 1, { label: y, c: 'dummy', h: .05 }); for (let x = 0; x < 6; x++) S.put(`t${x}${y}`, x, y + 1, { h: .05 }); } for (let x = 0; x < 6; x++) S.put(`x${x}`, x, 0, { label: x, c: 'dummy', h: .05 });
      for (const p of ['15', '45', '42']) S.put(`p${p}`, +p[0], +p[1] + 1, { s: .05, h: .3, w: .78, d: .78, label: 1, c: 'a', o: 0 }); S.put('twice', 4, 3, { s: .35, h: .3, w: .78, d: .78, label: 2, c: 'a', o: 0 }); for (const p of ['12', '00']) S.put(`q${p}`, +p[0], +p[1] + 1, { s: .05, h: .3, w: .78, d: .78, label: '?', c: 'now', o: 0 }); S.tray('answers: none yet');
    },
    run(S) {
      const pts = ['p15', 'p45', 'p42', 'twice'], tiles = []; for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) tiles.push(`t${x}${y}`);
      const plain = () => { S.color('', ...tiles); S.color('a', ...pts); S.show('q12', 0); S.show('q00', 0); }, ring = tiles.filter(t => { const [x, y] = [+t[1], +t[2]]; return x >= 1 && x <= 4 && y >= 2 && y <= 5 && (x === 1 || x === 4 || y === 2 || y === 5); }), name = p => `(${p[0]}, ${p[1]})`;
      const add = (p, id, text) => { S.step(); S.beat(4, `Add ${name(p)}`, text, () => { plain(); S.show(id); S.color('now', id); }); };
      // The diagonal from the question to a corner: the same number of steps to the side as up.
      const count = (twice, before, now) => {
        S.step(); S.beat([6, 7], 'Count', `How many squares have a corner at ${b('(1, 2)')}, with our points at the others?`, () => { plain(); S.show('q12'); });
        S.beat([8, 9, 10], 'Diagonal?', `(1, 5) is straight above, so no. But ${b('(4, 5)')} is 3 to the right and 3 up. That’s a ${b('diagonal')}!`, [() => S.color('bad', 'p15'), () => { S.color('a', 'p15'); S.color('now', 'p45', 't23', 't34'); }]);
        S.beat([11, 12, 13], 'Corners', twice ? `The corner (4, 2) is there ${b('twice')}. So that’s 1 · 1 · 2 = ${b('2 squares')}.` : `Now we know the other two corners: (1, 5) and (4, 2). Both are there, so that’s ${b('1 square')}.`, S.sum([['p45', 'a', 1], '·', ['p15', 'a', 1], '·', ['p42', 'a', twice ? 2 : 1], '=', twice ? 2 : 1], { first: () => { S.color('', 't23', 't34'); S.color('done', ...ring, ...pts); } }));
        S.beat([8, 9, 10, 14], 'Return', `(4, 2) is straight to the right, so it isn’t on a diagonal. The answer is ${b(now)}.`, () => S.tray(`answers: ${before}${now}`));
      };
      S.step(); S.beat(2, 'A map', `Every point has a place on this map: ${c('x')} goes to the right, and ${c('y')} goes up.`);
      add('15', 'p15', `${b('add (1, 5)')}: 1 to the right, and 5 up.`); add('45', 'p45', `${b('add (4, 5)')}.`); add('42', 'p42', `${b('add (4, 2)')}.`);
      count(0, '', 1); add('42', 'twice', `${b('add (4, 2)')} again. Now this point is there ${b('twice')}.`); count(1, '1, ', 2);
      S.step(); S.beat([6, 7], 'Count', `And how many squares have a corner at ${b('(0, 0)')}?`, () => { plain(); S.show('q00'); });
      S.beat([8, 9, 10], 'Diagonal?', `(1, 5), (4, 5) and (4, 2): the steps to the right and up are ${b('never the same')}.`, [() => S.color('bad', 'p15'), () => S.color('bad', 'p45'), () => S.color('bad', 'p42', 'twice')]);
      S.beat(14, 'Return', `Nobody is on a diagonal. So the answer is ${b(0)}. 🎉`, () => S.tray('answers: 1, 2, 0'));
    } },
  };
})();

if (typeof module !== 'undefined') module.exports = { STORIES };
