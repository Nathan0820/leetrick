// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for a trick.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, m = v => `${v}`.replace('-', '−'), range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i), val = (n, v) => `<span>${c(n)} ${b(m(v))}</span>`;
  // The colors of a row: { color: [places] }. All the others are plain.
  const paint = (S, n, o = {}, p = 'h') => { for (let i = 0; i < n; i++) S.color('', p + i); for (const k in o) S.color(k, ...[o[k]].flat().map(i => p + i)); };
  const arrows = (S, from, to) => { S.forget(); for (const k in S.now.to) S.now.to[k] = null; for (const k of from) S.now.to[k] = to; };

  // ---------- tables ----------
  // You see them from above. A cell that we don't know yet lies flat. Cell g12 is in row 1 and column 2. The letters stand above (u) and on the left (l).
  const LAND = { back: [.26, -.78], deep: .92, flat: 1, slim: 1, tilt: 0, pins: {}, pad: 34, head: 8 }, LOW = .1, UP = .3;
  const table = (S, R, C, { top, left } = {}) => {
    const ox = left ? 1 : 0, id = ([r, k]) => `g${r}${k}`, at = ([r, k]) => [k + ox, R - 1 - r], all = range(0, R - 1).flatMap(r => range(0, C - 1).map(k => [r, k])), known = new Set(), heads = [];
    S.floor('ground', -.6, C + ox - .4, -.14, R + (top ? 1 : 0) + .06);
    if (top) top.forEach((t, k) => { heads.push(`u${k}`); S.put(`u${k}`, k + ox, R, { label: t, h: UP, c: 'dummy' }); });
    for (const p of all) { if (left && !p[1]) { heads.push(`l${p[0]}`); S.put(`l${p[0]}`, 0, R - 1 - p[0], { label: left[p[0]], h: UP, c: 'dummy' }); } S.put(id(p), ...at(p), { label: '', h: LOW, c: 'dim' }); }
    for (const f of ['fly', 'fly2', 'fly3']) S.put(f, 0, 0, { s: .42, label: '', h: .22, w: .66, d: .62, c: 'a', o: 0 });
    const T = { id, at, all, known,
      fill(p, v) { known.add(id(p)); S.size(id(p), .92, UP); S.label(id(p), v); },
      // { color: [cells, or names of letters] }. A tick is green, and a cross is gray.
      paint(o = {}) { for (const p of all) { const t = S.now.block[id(p)].label; S.color(!known.has(id(p)) || t === '✗' ? 'dim' : t === '✓' ? 'done' : '', id(p)); } S.color('dummy', ...heads); for (const k in o) S.color(k, ...o[k].map(x => typeof x === 'string' ? x : id(x))); },
      // A copy of a cell flies to another one. Two moves: get ready, and go.
      // side: it only takes the left (-1) or the right half (1), so two copies stand next to each other.
      copy(from, to, f = 'fly', side = 0) { const t = S.now.block[id(from)].label, w = side ? .44 : .66; return [() => { const [x, y] = at(from); Object.assign(S.now.block[f], { x, y, w, s: .42 }); S.label(f, t); S.show(f); }, () => { const [x, y] = at(to); Object.assign(S.now.block[f], { x: x + side * .23, y }); }, ...(side ? [() => { S.now.block[f].s = LOW; }] : [])]; },
      land() { for (const f of ['fly', 'fly2', 'fly3']) S.show(f, 0); } };
    return T;
  };
  const together = (...l) => range(0, Math.max(...l.map(x => x.length)) - 1).map(i => () => l.forEach(x => x[i]?.()));

  return {
  // ---------- The basics ----------
  // Two plates: the prices stand behind, and the best sums in front.
  'basics': { ...LAND, back: [.2, -.78], cam: [-.55, 3.35], high: 4.05, room: 305,
    set(S) {
      const G = this.G = [[1, 3, 1], [2, 1, 4]]; S.floor('prices', -.6, 2.6, 2.31, 4.51); S.floor('best', -.6, 2.6, -.14, 2.06);
      G.forEach((w, r) => w.forEach((v, k) => { S.put(`p${r}${k}`, k, 3.45 - r, { label: v, h: .16, c: 'dummy' }); S.put(`g${r}${k}`, k, 1 - r, { label: '', h: .1, c: 'dim' }); })); S.tray(`<span>behind: ${b('price')}</span> <span>in front: ${b('best sum')}</span>`);
    },
    run(S) {
      const { G } = this, B = [[], []], all = G.flatMap((w, r) => w.map((_, k) => [r, k])), known = new Set(), g = (r, k) => `g${r}${k}`;
      const look = o => { for (const [r, k] of all) { S.color('dummy', `p${r}${k}`); S.color(known.has(g(r, k)) ? '' : 'dim', g(r, k)); } for (const k in o) S.color(k, ...o[k]); };
      S.step(); S.beat(2, 'An empty table', `In front, every box will say: what’s the ${b('cheapest way')} from the start to me? Nobody knows it yet.`, () => look({}));
      for (const [r, k] of all) {
        const price = G[r][k], me = g(r, k), a = r ? B[0][k] : null, l = k ? B[r][k - 1] : null, two = a !== null && l !== null, came = two ? Math.min(a, l) : a ?? l ?? 0, v = B[r][k] = came + price, from = a !== null && came === a ? g(0, k) : l !== null ? g(r, k - 1) : null; S.step();
        const fill = () => { known.add(me); S.size(me, .92, .3); S.label(me, v); S.color('now', me); };
        if (two) S.beat([5, 6, 7], 'Which way?', `We could come from above, with ${b(a)}, or from the left, with ${b(l)}. The ${b(came)} is cheaper.`, [() => look({ now: [me], a: [g(0, k), g(r, k - 1)] }), ...S.sum([[g(0, k), 'a', a], a > l ? '>' : '<', [g(r, k - 1), 'a', l]], { bad: a > l ? 0 : 1 })]);
        S.beat(two ? 8 : r || k ? [5, 6, 7, 8] : [3, 4, 7, 8], two ? 'Add the price' : from ? r ? 'From above' : 'From the left' : 'The start', from ? `${two ? '' : `We can only come from ${r ? 'above' : 'the left'}. `}${came} plus the price, ${price}, is ${b(v)}.` : `The start costs ${b(1)}, and nothing comes before it.`,
          from ? [() => look({ now: [me, `p${r}${k}`], a: [from] }), ...S.sum([[from, 'a', came], '+', [`p${r}${k}`, 'dummy', price], '=', v], { to: me, then: fill })] : [() => look({ now: [me, 'p00'] }), fill]);
      }
      S.step(); S.beat(9, 'Return', `The answer is in the corner: ${b(8)}. We looked at each box only once, for all the ways together. 🎉`, () => look({ done: [g(0, 0), g(1, 0), g(1, 1), g(1, 2)] }));
    } },

  // ---------- The smallest of three ----------
  'the-smallest-of-three': { ...LAND, cam: [-.65, 4.2], high: 2.75, room: 270,
    set(S) { this.M = [[0, 1, 1, 1], [1, 1, 1, 1], [0, 1, 1, 1]]; this.T = table(S, 3, 4); for (const [r, k] of this.T.all) S.label(this.T.id([r, k]), this.M[r][k]); S.tray(`squares: ${b(0)}`); },
    run(S) {
      const { T, M } = this; let total = 0; const add = v => { total += v; const n = total; return () => S.tray(`squares: ${b(n)}`); }, square = ([r, k], n) => range(0, n - 1).flatMap(i => range(0, n - 1).map(j => [r - i, k - j]));
      S.step(); S.beat([1, 2, 3], 'The plan', `Each cell asks: how large is the largest square that ${b('ends here')}, with this cell as its bottom right corner?`);
      S.step(); S.beat([4, 8], 'First row', `In the first row, there’s no room above. So no square is larger than 1. The numbers stay, and that’s ${b(3)} squares.`, [0, 1, 2, 3].map(k => { const t = add(M[0][k]); return () => { T.fill([0, k], M[0][k]); T.paint({ now: [[0, k]] }); t(); }; }));
      const edge = (p, text) => { const v = M[p[0]][p[1]], t = add(v); S.step(); S.beat([4, 8], 'Left edge', text, () => { T.fill(p, v); T.paint({ now: [p] }); t(); }); };
      const cell = (r, k, text) => {
        const p = [r, k], L = [r, k - 1], A = [r - 1, k], D = [r - 1, k - 1], [l, a, d] = [M[r][k - 1], M[r - 1][k], M[r - 1][k - 1]], low = Math.min(l, a, d), v = M[r][k] = low + 1; S.step();
        S.beat([4, 6, 7], 'Three neighbors', `Left ${b(l)}, above ${b(a)}, and diagonal ${b(d)}. The ${b('smallest')} is ${b(low)}.`, () => T.paint({ a: [L, A, D], now: [p] }));
        S.beat([5, 6, 7], 'Plus one', text || `${low ? `Three squares of size ${low} fit together. With this corner, that’s a square of size ${b(v)}.` : `There’s a hole next to it. So only the small square of size ${b(1)} fits.`}`, S.sum([[null, 'a', low], '+', 1, '=', v], { to: T.id(p), then: () => T.fill(p, v) }));
        const t = add(v); S.beat(8, 'Count them', v === 1 ? `That’s ${b('1 more')} square.` : `${v === 2 ? 'The sizes 1 and 2 both' : 'The sizes 1, 2 and 3 all'} end here. So that’s ${b(`${v} more`)}.`, () => { T.paint({ done: square(p, v) }); t(); }, .8);
      };
      edge([1, 0], `At the left edge, there’s no room on the left. So this 1 stays a ${b(1)}.`); cell(1, 1); cell(1, 2); cell(1, 3, `The 2 on the left doesn’t help, because above, there’s only a 1. So it’s a square of size ${b(2)}.`); edge([2, 0], `Here’s a 0. So ${b('no square')} ends in this cell.`); cell(2, 1); cell(2, 2); cell(2, 3);
      S.step(); S.beat(9, 'Return', `Together, there are ${b(15)} squares. Each number says how many squares end in its cell. 🎉`, () => T.paint());
    } },

  // ---------- Short pieces first ----------
  'short-pieces-first': { ...LAND, cam: [-.65, 6.9], high: 5, room: 310,
    set(S) { this.T = table(S, 5, 5, { top: [...'mbadm'], left: [...'mbadm'] }); S.tray('every cell: the cost of one piece'); },
    run(S) {
      const { T } = this, s = 'mbadm', C = range(0, 4).map(() => Array(5).fill(0));
      S.step(); S.beat([1, 2], 'One letter', `The row is the first letter of a piece, and the column is its last one. A ${b('single letter')} is a palindrome already. So the diagonal is 0.`, () => { for (const i of range(0, 4)) T.fill([i, i], 0); T.paint({ a: range(0, 4).map(i => [i, i]) }); });
      for (let n = 2; n <= 5; n++) for (let l = 0; l + n <= 5; l++) {
        const r = l + n - 1, p = [l, r], w = s.slice(l, r + 1), same = s[l] === s[r], D = [l + 1, r], L = [l, r - 1], I = [l + 1, r - 1], [x, y] = [C[l + 1][r], C[l][r - 1]], v = C[l][r] = same ? C[l + 1][r - 1] : 1 + Math.min(x, y); S.step();
        S.beat([...(l ? [] : [3]), 4, 5, 6], `“${w}”`, `The piece “${b(w)}”. Are both ends the same? ${same ? b('Yes!') : `${b('No')}, ${s[l]} and ${s[r]} are different.`}`, S.sum([[`l${l}`], same ? '==' : '≠', [`u${r}`]], { quick: 1, first: () => T.paint({ [same ? 'done' : 'bad']: [`l${l}`, `u${r}`], now: [p] }) }));
        if (same) S.beat([6, 7], 'Only the inside', `So the ends cost nothing. Only the ${b('inside')} counts, “${w.slice(1, -1)}”: ${b(v)}.`, [() => T.paint({ a: [I], done: [`l${l}`, `u${r}`], now: [p] }), () => { T.fill(p, v); T.paint({ a: [I], now: [p] }); }]);
        else S.beat([8, 9, 10, 11], 'Insert a letter', `Without the first letter, it costs ${b(x)} (below). Without the last one, ${b(y)} (left). ${n === 2 ? '' : 'They’re the same. '}Plus one letter: ${b(v)}.`, [() => T.paint({ a: [D, L], now: [p] }), ...S.sum([1, '+', [T.id(D), 'a'], '=', v], { to: T.id(p), then: () => T.fill(p, v) })]);
      }
      S.step(); S.beat(12, 'Return', `For the whole string, ${b(2)} letters are enough. For example: ${b('mbdadbm')}. 🎉`, () => T.paint({ done: [[0, 4]] }));
    } },

  // ---------- The star stays ----------
  'the-star-stays': { ...LAND, cam: [-.65, 8.15], high: 5.15, room: 315,
    set(S) { this.T = table(S, 5, 6, { top: ['–', ...'adceb'], left: ['–', ...'a*?b'] }); S.tray('✓: the pattern up to here fits the text up to here'); },
    run(S) {
      const { T } = this, text = 'adceb', put = (v, ...l) => () => { T.land(); for (const p of l) T.fill(p, v); }, heads = (r, ...k) => [`l${r}`, ...k.map(x => `u${x}`)];
      // The value of a cell comes from another one.
      const take = (from, to, v = '✓') => [...T.copy(from, to), () => { put(v, to)(); T.paint({ a: [from], now: [to] }); }];
      const empty = (r, x, why) => S.beat([2, 3], 'No text', why, [() => T.paint({ a: heads(r, 0), now: [[r, 0]] }), () => { put('✗', [r, 0])(); T.paint({ a: heads(r, 0) }); }]);
      S.step(); S.beat(1, 'Start', `The text is ${b('on top')}, and the pattern is on the left. An ${b('empty')} pattern fits an empty text: ✓. But it fits no letter: ✗.`, [() => { put('✓', [0, 0])(); T.paint({ now: [[0, 0]] }); }, () => { put('✗', ...range(1, 5).map(k => [0, k]))(); T.paint({ now: range(1, 5).map(k => [0, k]) }); }]);
      S.step(); empty(1, 'a', `The pattern “${b('a')}” needs an a. But without text, there’s none. ✗`);
      S.beat([4, 5, 7, 8], 'Fits', `The text “a” ends with an ${b('a')}, and so does the pattern. ${b('They fit.')}`, S.sum([['l1'], '==', ['u1']], { quick: 1, first: () => T.paint({ done: heads(1, 1), now: [[1, 1]] }) }));
      S.beat(9, 'Diagonal', `So leave out both, and look at the ${b('diagonal')} cell: ✓. It moves down here.`, [() => T.paint({ done: heads(1, 1), now: [[0, 0]] }), ...take([0, 0], [1, 1])]);
      S.beat([4, 5, 7, 8, 9], 'Others', `The letters ${b('d, c, e, b')} are no a. So they don’t fit. ✗`, [() => T.paint({ bad: heads(1, 2, 3, 4, 5), now: range(2, 5).map(k => [1, k]) }), () => { put('✗', ...range(2, 5).map(k => [1, k]))(); T.paint(); }]);
      S.step(); empty(2, '*', `Now the ${b('star')}. Without text, it needs a ✓ above. There’s a ✗, so it’s a ✗ here, too.`);
      S.beat([4, 5, 6], 'Above', `The star can stand for ${b('nothing')}. Then it’s like the row above, and there’s a ✓. Take it.`, [() => T.paint({ a: heads(2, 1), now: [[1, 1]] }), ...take([1, 1], [2, 1])]);
      S.step(); S.beat([4, 5, 6], 'Above?', `Next, the text “ad”. Above, there’s a ${b('✗')}. So “nothing” doesn’t work here.`, () => T.paint({ a: heads(2, 2), bad: [[1, 2]], now: [[2, 2]] })); S.beat(6, 'Left', `But the star can also ${b('eat the d')}, and stay. Then look to the ${b('left')}, at the text without the d: ✓.`, [() => T.paint({ a: heads(2, 2), now: [[2, 1]] }), ...take([2, 1], [2, 2])]);
      S.step(); for (const k of [3, 4, 5]) S.beat([4, 5, 6], `Eat ${text[k - 1]}`, `${k === 3 ? 'The star is ' : k === 4 ? 'And it’s ' : 'It’s '}${b('still there')}, so it eats the ${b(text[k - 1])}, too. The ✓ comes from the left again.`, [() => T.paint({ a: heads(2, k), now: [[2, k - 1]] }), ...take([2, k - 1], [2, k])]);
      S.step(); empty(3, '?', `The ${b('?')} needs exactly one letter. Without text, there’s none. ✗`);
      S.beat([4, 5, 7, 8], 'Fits', `The ? fits on ${b('every')} letter. So only the diagonal cell counts.`, () => T.paint({ done: heads(3, 1, 2, 3, 4, 5), now: range(1, 5).map(k => [3, k]) }));
      S.beat([4, 9], 'The a', `The ${b('diagonal')} cell has a ✗. That’s right: the a of the pattern takes the only letter, and nothing is left for the ?.`, [() => T.paint({ a: heads(3, 1), now: [[2, 0]] }), ...take([2, 0], [3, 1], '✗')]);
      S.beat([4, 9], 'Others', `For ${b('d, c, e, b')}, there’s always a ✓ on the diagonal. Each one moves ${b('one down and one to the right')}.`, range(2, 5).flatMap(k => take([2, k - 1], [3, k])));
      S.step(); empty(4, 'b', `The pattern needs a ${b('b')} at the end. Without text, there’s none. ✗`);
      S.beat([4, 5, 7, 8, 9], 'No b', `The letters ${b('a, d, c, e')} are no b. ✗`, [() => T.paint({ bad: heads(4, 1, 2, 3, 4), now: range(1, 4).map(k => [4, k]) }), () => { put('✗', ...range(1, 4).map(k => [4, k]))(); T.paint(); }]);
      S.beat([4, 5, 7, 8], 'Fits', `But the last letter ${b('is a b')}.`, S.sum([['l4'], '==', ['u5']], { quick: 1, first: () => T.paint({ done: heads(4, 5), now: [[4, 5]] }) })); S.beat(9, 'Diagonal', `So look at the ${b('diagonal')} cell: ✓. It moves down here.`, [() => T.paint({ done: heads(4, 5), now: [[3, 4]] }), ...take([3, 4], [4, 5])]);
      S.step(); S.beat(11, 'Return', `The last corner has a ✓: the whole pattern fits the whole text. The star ate “dc”, and the ? took the e. ${b('True')}! 🎉`, () => T.paint({ now: [[4, 5]] }));
    } },

  // ---------- Unique Paths ----------
  'lc-62': { ...LAND, cam: [-.65, 4.6], high: 3.15, room: 260,
    set(S) { this.T = table(S, 3, 4); S.tray('every cell: how many ways lead to it'); },
    run(S) {
      const { T } = this, W = range(0, 2).map(() => Array(4).fill(1));
      S.step(); S.beat(1, 'The edges', `You may only go right or down. So along the top and along the left edge, there’s just ${b('one way')}.`, () => { for (const p of T.all) if (!p[0] || !p[1]) T.fill(p, 1); T.paint({ a: T.all.filter(p => !p[0] || !p[1]) }); });
      for (const r of [1, 2]) for (const k of [1, 2, 3]) {
        const x = W[r - 1][k], y = W[r][k - 1], p = [r, k], A = [r - 1, k], L = [r, k - 1]; W[r][k] = x + y; S.step();
        S.beat([...(k === 1 ? [2] : []), 3, 4, 5], 'Where from?', `Into this cell, you come from ${b('above')}, in ${b(x)} ${x === 1 ? 'way' : 'ways'}, or from the ${b('left')}, in ${b(y)}.`, () => T.paint({ a: [A, L], now: [p] }), .8);
        S.beat(6, 'Add', `So there are ${x} + ${y} = ${b(x + y)} ways.`, S.sum([[T.id(A), 'a'], '+', [T.id(L), 'a'], '=', x + y], { to: T.id(p), then: () => { T.fill(p, x + y); T.paint({ a: [A, L], now: [p] }); } }));
      }
      S.step(); S.beat(7, 'Return', `At the bottom right, there are ${b(10)} ways. 🎉`, () => T.paint({ done: [[2, 3]] }));
    } },

  // ---------- Longest Common Subsequence ----------
  'lc-1143': { ...LAND, cam: [-.65, 7.95], high: 4.15, room: 285,
    set(S) { this.T = table(S, 4, 6, { top: ['–', ...'abcde'], left: ['–', ...'ace'] }); S.tray('every cell: the longest common text up to here'); },
    run(S) {
      const { T } = this, X = 'ace', Y = 'abcde', B = range(0, 3).map(() => Array(6).fill(0));
      S.step(); S.beat(2, 'The edges', `If one of the texts is still ${b('empty')}, there’s nothing in common. So the edges are 0.`, () => { for (const p of T.all) if (!p[0] || !p[1]) T.fill(p, 0); T.paint({ a: T.all.filter(p => !p[0] || !p[1]) }); });
      for (const i of [1, 2, 3]) for (const j of [1, 2, 3, 4, 5]) {
        const x = X[i - 1], y = Y[j - 1], p = [i, j], D = [i - 1, j - 1], A = [i - 1, j], L = [i, j - 1], same = x === y, [u, l] = [B[i - 1][j], B[i][j - 1]], v = B[i][j] = same ? B[i - 1][j - 1] + 1 : Math.max(u, l), S1 = [...(j === 1 ? [3] : []), 4, 5]; S.step();
        S.beat(S1, 'Compare', `Compare the last letters: ${b(x)} and ${b(y)}. ${same ? 'They’re the same!' : 'They’re different.'}`, S.sum([[`l${i}`], same ? '==' : '≠', [`u${j}`]], { quick: 1, first: () => T.paint({ [same ? 'done' : 'bad']: [`u${j}`, `l${i}`], now: [p] }) }));
        if (same) S.beat(6, 'Diagonal + 1', `So take this letter. Before it, ${b(v - 1)} from the ${b('diagonal')}, where both texts are one shorter. Now it’s ${b(v)}.`, [() => T.paint({ a: [D], done: [`u${j}`, `l${i}`], now: [p] }), ...S.sum([[T.id(D), 'a'], '+', 1, '=', v], { to: T.id(p), then: () => T.fill(p, v) })]);
        else S.beat([8, 9], 'The better one', `Leave out one letter. Without the ${x}, that’s ${b(u)} (above). Without the ${y}, it’s ${b(l)} (left). ${u === l ? 'Both are the same.' : `So take the ${b(v)}.`}`, [() => T.paint({ a: [A, L], now: [p] }), ...S.sum([[T.id(A), 'a'], u === l ? '==' : u > l ? '>' : '<', [T.id(L), 'a']], { bad: u === l ? [] : u > l ? 1 : 0, to: T.id(p), then: () => T.fill(p, v) })]);
      }
      S.step(); S.beat(10, 'Return', `The longest one has ${b(3)} letters: “ace”. The green cells are the three diagonal steps. 🎉`, () => T.paint({ done: [[1, 1], [2, 3], [3, 5], 'u1', 'u3', 'u5', 'l1', 'l2', 'l3'] }));
    } },

  // ---------- Coin Change II ----------
  'lc-518': { cam: [-.5, 5.7], high: 2.85, tilt: .03, slim: 1, pad: 44, head: 12, room: 285, pins: {},
    set(S) { S.shelf('coins', .9, 4.1, 1.95); S.shelf('ways', -.55, 5.6); [1, 2, 5].forEach((x, j) => S.row([`c${x}`], 1.5 + j, 1.95, { link: 0, w: .74, h: .56, c: 'dummy', labels: [x] })); S.row(range(0, 5).map(i => `h${i}`), 0, 0, { link: 0, w: .8, h: .62, labels: [1, 0, 0, 0, 0, 0] }); S.mark('coins', 'coins', .4, 2.3); range(0, 5).forEach(i => S.mark(`m${i}`, `${i}`, i)); S.tray('Below: how many ways for every amount'); },
    run(S) {
      const W = [1, 0, 0, 0, 0, 0], coin = x => { [1, 2, 5].forEach(y => S.color('dummy', `c${y}`)); S.color('now', `c${x}`); };
      S.step(); S.beat(1, 'Start', `For the amount ${b(0)}, there’s one way: take no coin at all.`, () => { paint(S, 6, { now: 0 }); });
      S.step(); S.beat([2, 3, 4], 'Coin 1', `First, only the ${b(1)}. For every amount, there’s just one way: only 1s.`, range(1, 5).map(t => () => { coin(1); W[t] = 1; S.label(`h${t}`, 1); paint(S, 6, { a: t - 1, now: t }); arrows(S, [`h${t - 1}`], `h${t}`); }), .8);
      for (const [x, t] of [[2, 2], [2, 3], [2, 4], [2, 5], [5, 5]]) {
        const old = W[t], add = W[t - x], v = W[t] = old + add; S.step(); if (t === x) S.beat(2, `Coin ${x}`, `Now the ${b(x)} may be used, too. The old ways ${b('stay')}, and new ones come along.`, () => { arrows(S, []); coin(x); paint(S, 6); }, .7);
        S.beat([3, 4], `Amount ${t}`, `Without a ${x}: ${b(old)}. With a last ${x}, the amount ${t - x} is left: ${b(add)} more. Together: ${b(v)}.`, [() => { paint(S, 6, { a: t - x, now: t }); arrows(S, [`h${t - x}`], `h${t}`); }, ...S.sum([[`h${t}`, 'now'], '+', [`h${t - x}`, 'a'], '=', v], { to: `h${t}`, then: () => S.label(`h${t}`, v) })]);
      }
      S.step(); S.beat(5, 'Return', `There are ${b(4)} ways for the amount 5: 5, 2+2+1, 2+1+1+1, and only 1s. 🎉`, () => { arrows(S, []); [1, 2, 5].forEach(y => S.color('dummy', `c${y}`)); paint(S, 6, { done: 5 }); });
    } },

  // ---------- Target Sum ----------
  'lc-494': { ran: { 4: '2,3,4,5,6,7|' }, cam: [-5.55, 5.65], high: 4.55, tilt: .01, slim: 1, pad: 44, head: 6, room: 320, pins: {},
    set(S) {
      this.A = [1, 1, 2, 1]; S.shelf('nums', -2.3, 2.45, 3.45); S.shelf('sums', -5.6, 5.6); S.row(this.A.map((_, i) => `n${i}`), -1.65, 3.45, { link: 0, w: .95, h: .74, gap: 1.12, labels: this.A }); const one = (id, v, o, col) => S.row([id], v, 0, { link: 0, o, w: .86, h: .5, c: col, labels: [''] });
      range(-5, 5).forEach(v => { one(`s${v}`, v, 0, ''); S.mark(`m${v}`, m(v), v); }); for (const k of ['p', 'q']) range(-5, 5).forEach(v => one(k + v, v, 0, k === 'p' ? 'a' : 'b')); S.mark('nums', 'nums', -2.95, 3.85); S.tray('every tower: how many ways lead to this sum');
    },
    run(S) {
      const { A } = this, H = n => .16 + n * .34; let W = { 0: 1 }; const tower = (id, n) => { S.show(id); S.size(id, .86, H(n)); S.label(id, n); };
      S.step(); S.beat(1, 'Start', `Every number gets a ${b('+')} or a ${b('−')}. Before the first one, the sum is 0, in one way.`, () => { tower('s0', 1); S.color('now', 's0'); });
      A.forEach((x, i) => {
        const old = W, next = {}; for (const k in old) { next[+k + x] = (next[+k + x] || 0) + old[k]; next[+k - x] = (next[+k - x] || 0) + old[k]; } W = next; const keys = Object.keys(old).map(Number); S.step();
        S.beat([2, 3, 4, 5, 6], `+${x} or −${x}`, `Every tower goes ${b(`${x} to the right`)} (+${x}), and a copy of it goes ${b(`${x} to the left`)} (−${x}).`, [() => { S.uncolor(); S.color('now', `n${i}`); keys.forEach(v => { for (const k of ['p', 'q']) { Object.assign(S.now.block[k + v], { x: v, z: 0, s: 0 }); tower(k + v, old[v]); } S.show(`s${v}`, 0); S.color('a', `p${v}`); S.color('b', `q${v}`); }); }, () => keys.forEach(v => { for (const k of ['p', 'q']) S.lift(k + v, k === 'p' ? .3 : .3); S.now.block[`p${v}`].x = v + x; S.now.block[`q${v}`].x = v - x; }), () => keys.forEach(v => { S.lift(`p${v}`, 0); S.lift(`q${v}`, 0); S.now.block[`q${v}`].s = old[v - 2 * x] ? H(old[v - 2 * x]) : 0; })], 1.1);
        const n = Object.values(next).reduce((p, q) => p + q, 0); S.beat(7, 'Together', i === 1 ? `Two of them meet at ${b(0)}. So that’s ${b(2)} ways: +1 −1 and −1 +1.` : `${i ? 'Where two meet, add them. ' : ''}Now there are ${b(n)} ways all together.`, () => { keys.forEach(v => { S.show(`p${v}`, 0); S.show(`q${v}`, 0); }); for (const v in next) { tower(`s${v}`, next[v]); S.color('', `s${v}`); } }, .8);
      });
      S.step(); S.beat(8, 'Return', `The tower at the sum 3 says ${b(3)}. So there are 3 ways. 🎉`, () => { S.uncolor(); S.color('done', 's3'); });
    } },

  // ---------- Edit Distance ----------
  'lc-72': { ...LAND, cam: [-.65, 6.9], high: 5.55, room: 325,
    set(S) { this.T = table(S, 6, 4, { top: ['–', ...'ros'], left: ['–', ...'horse'] }); S.tray('every cell: the fewest steps up to here'); },
    run(S) {
      const { T } = this, X = 'horse', Y = 'ros', D = range(0, 5).map(i => range(0, 3).map(j => i + j));
      S.step(); S.beat([2, 3], 'The edges', `From “horse” to nothing: ${b('delete')} every letter. From nothing to “ros”: ${b('insert')} every letter. So the edges just count.`, () => { for (const p of T.all) if (!p[0] || !p[1]) T.fill(p, p[0] + p[1]); T.paint({ a: T.all.filter(p => !p[0] || !p[1]) }); });
      for (const i of [1, 2, 3, 4, 5]) for (const j of [1, 2, 3]) {
        const x = X[i - 1], y = Y[j - 1], p = [i, j], from = [[i - 1, j - 1], [i - 1, j], [i, j - 1]], w = from.map(q => D[q[0]][q[1]]), same = x === y, best = Math.min(...w), v = D[i][j] = same ? w[0] : 1 + best, k = w.indexOf(best), how = [`replace the ${b(x)} with ${b(y)}`, `delete the ${b(x)}`, `insert the ${b(y)}`][k]; S.step();
        S.beat([...(j === 1 ? [4] : []), 5, 6], 'Compare', `Compare the last letters: ${b(x)} and ${b(y)}. ${same ? 'They’re the same!' : 'They’re different.'}`, S.sum([[`l${i}`], same ? '==' : '≠', [`u${j}`]], { quick: 1, first: () => T.paint({ [same ? 'done' : 'bad']: [`u${j}`, `l${i}`], now: [p] }) }));
        if (same) S.beat(7, 'For free', `So there’s nothing to do. Take the ${b(v)} from the ${b('diagonal')}.`, [() => T.paint({ a: [from[0]], done: [`u${j}`, `l${i}`], now: [p] }), ...T.copy(from[0], p), () => { T.land(); T.fill(p, v); }]);
        else { if (i === 1 && j === 1) S.beat(9, 'Three ways', `Three neighbors help us: from the ${b('diagonal')}, we replace. From ${b('above')}, we delete. From the ${b('left')}, we insert.`, () => T.paint({ a: from, now: [p] })); S.beat([9, 10, 11], 'The cheapest', `Replace: ${w[0]}, delete: ${w[1]}, insert: ${w[2]}. The cheapest is to ${how}: ${best} + 1 = ${b(v)}.`, [() => T.paint({ a: from, now: [p] }), ...S.sum([[T.id(from[0]), 'a'], ',', [T.id(from[1]), 'a'], ',', [T.id(from[2]), 'a']], { bad: [0, 1, 2].filter(q => q !== k), then: () => T.paint({ a: [from[k]], now: [p] }) }), ...S.sum([[T.id(from[k]), 'a'], '+', 1, '=', v], { to: T.id(p), then: () => T.fill(p, v) })]); }
      }
      S.step(); S.beat(12, 'Return', `It takes ${b(3)} steps: horse → rorse → rose → ros. 🎉`, () => T.paint({ done: [[5, 3]] }));
    } },

  // ---------- Interleaving String ----------
  'lc-97': { ...LAND, ran: { 2: '6,7,8,9,10,11,12|', 4: '6,7,8,9,10,11|', 5: '6,7,8,9,11|' }, cam: [-.65, 6.2], high: 4.15, room: 290,
    set(S) { this.T = table(S, 4, 4, { top: ['–', ...'axy'], left: ['–', ...'aab'] }); this.say = k => S.tray(`third text: ${[...'aaxaby'].map((x, i) => i === k ? b(`[${x}]`) : x).join(' ')}`); this.say(-1); },
    run(S) {
      const { T, say } = this, X = 'aab', Y = 'axy', Z = 'aaxaby', F = {}; F['0,0'] = 1;
      S.step(); S.beat([4, 5], 'Start', `Down: take a letter of “aab”. Right: take one of “axy”. The code goes row by row, but we look at it ${b('letter by letter')}.`, () => { T.fill([0, 0], '✓'); T.paint({ now: [[0, 0]] }); });
      for (let k = 1; k <= 6; k++) {
        const x = Z[k - 1], cells = T.all.filter(p => p[0] + p[1] === k), yes = [], ways = []; for (const [i, j] of cells) { const d = i && F[[i - 1, j]] && X[i - 1] === x, r = j && F[[i, j - 1]] && Y[j - 1] === x; if (d || r) { yes.push([i, j]); F[[i, j]] = 1; } if (d) ways.push([[i - 1, j], [i, j]]); if (r) ways.push([[i, j - 1], [i, j]]); }
        const before = T.all.filter(p => p[0] + p[1] === k - 1 && F[p]), heads = [...new Set(ways.map(([p, q]) => p[0] === q[0] ? `u${q[1]}` : `l${q[0]}`))]; S.step();
        S.beat([6, 7, 8], 'Next letter', `Letter number ${k} of the third text is ${b(x)}. From ${before.length > 1 ? 'the green cells' : 'the green cell'} before, can we take ${'ax'.includes(x) ? 'an' : 'a'} ${x}?`, () => { say(k - 1); T.paint({ now: before }); }, .8);
        S.beat(k === 5 ? [9, 11] : k === 4 ? [9, 10, 11] : [9, 10, 11, 12], 'Take it', `${{ 1: `${b('Yes')}, from the left text or from the top one. Both are possible.`, 2: `${b('Yes')}: from (0, 1) down, and from (1, 0) right or down.`, 3: `Only the ${b('top')} text has an x next. So go right.`, 4: `Only the ${b('left')} text has an a next. So go down.`, 5: `Only the ${b('left')} text has a b next. So go down.`, 6: `Only the ${b('top')} text has a y next. So go right.` }[k]}`, [() => T.paint({ now: before, a: heads }), ...together(...ways.slice(0, 3).map(([p, q], n) => T.copy(p, q, ['fly', 'fly2', 'fly3'][n]))), () => { T.land(); for (const p of cells) T.fill(p, F[p] ? '✓' : '✗'); T.paint({ now: yes }); }]);
      }
      S.step(); S.beat(13, 'Return', `The last cell has a ✓. All the letters are used, so the answer is ${b('True')}. 🎉`, () => { say(-1); T.paint(); });
    } },

  // ---------- Best Time to Buy and Sell Stock with Cooldown ----------
  'lc-309': { cam: [-1.35, 4.7], high: 4.35, tilt: .015, slim: 1, pad: 40, head: 6, room: 315, pins: {},
    set(S) { const A = this.A = [1, 2, 3, 0, 2]; S.shelf('price', -.55, 4.6, 3.55); [['hold', 2.3], ['sold', 1.15], ['free', 0]].forEach(([n, s]) => { S.shelf(n, -.55, 4.6, s); S.mark(n, n, -1.05, s + .38); S.row(A.map((_, i) => n[0] + i), 0, s, { link: 0, o: 0, w: .82, h: .56, labels: A.map(() => '') }); }); S.mark('price', 'price', -1.05, 3.95); S.row(A.map((_, i) => `p${i}`), 0, 3.55, { link: 0, w: .82, h: .56, c: 'dummy', labels: A }); S.tray('how much money you’d have, every evening'); },
    run(S) {
      const { A } = this, inf = -Infinity, l = v => v === inf ? '–' : m(v); let [H, D, F] = [inf, 0, 0];
      const plain = i => { for (const n of ['h', 's', 'f']) paint(S, 5, {}, n); A.forEach((_, q) => S.color(q === i ? 'now' : 'dummy', `p${q}`)); }, put = (id, v) => { S.show(id); S.label(id, l(v)); S.color('now', id); };
      S.step(); S.beat(1, 'Start', `Every evening, you’re in one of three states: you ${b('hold')} the stock, you’ve just ${b('sold')} it, or you’re ${b('free')}.`);
      A.forEach((p, i) => {
        const [h, d, f] = [H, D, F], q = i - 1; H = Math.max(h, f - p); D = h + p; F = Math.max(f, d); const [nh, nd, nf] = [H, D, F], buy = f - p > h; S.step(); const from = (...x) => { plain(i); if (i) S.color('a', ...x.map(n => n + q)); arrows(S, []); };
        S.beat([2, 3, 4], 'Hold', !i ? `Price ${b(p)}. To hold the stock, buy it: 0 − 1 = ${b('−1')}.` : buy ? `Price ${b(p)}. Buy it when you’re free: ${m(f)} − ${p} = ${b(m(nh))}. That’s better than keeping the old one, ${m(h)}.` : `Price ${b(p)}. ${b('Keep')} the old one: ${m(h)}. Buying now would only leave ${m(f - p)}.`, i ? [() => from('f', 'h'), ...S.sum([[`f${q}`, 'a'], '−', [`p${i}`, 'now'], '=', m(f - p)]), ...S.sum([[`p${i}`, 'now', m(f - p)], buy ? '>' : f - p === h ? '==' : '<', [`h${q}`, 'a']], { bad: buy ? 1 : 0, to: `h${i}`, then: () => { from(buy ? 'f' : 'h'); put(`h${i}`, nh); S.now.to[(buy ? 'f' : 'h') + q] = `h${i}`; } })] : S.sum([0, '−', ['p0', 'now'], '=', '−1'], { first: () => from(), to: 'h0', then: () => put('h0', nh) }));
        S.beat(5, 'Sold', !i ? `Selling isn’t possible yet. There’s ${b('nothing to sell')}.` : `Sell the one you held: ${m(h)} + ${p} = ${b(m(nd))}.`, i ? S.sum([[`h${q}`, 'a'], '+', [`p${i}`, 'now'], '=', m(nd)], { first: () => from('h'), to: `s${i}`, then: () => { put(`s${i}`, nd); S.now.to[`h${q}`] = `s${i}`; } }) : () => { from('h'); put('s0', nd); });
        S.beat(6, 'Free', !i ? `Or do nothing. Then you stay at ${b(0)}.` : d > f ? `Yesterday you ${b('sold')}, so today you ${b('rest')}: ${b(m(nf))}. That’s the cooldown.` : `Do nothing, and stay free: ${b(m(nf))}.`, i && d === inf ? () => { from('f'); put(`f${i}`, nf); S.now.to[`f${q}`] = `f${i}`; } : i ? S.sum([[`f${q}`, 'a'], d > f ? '<' : d === f ? '==' : '>', [`s${q}`, 'a']], { first: () => from('f', 's'), bad: d > f ? 0 : d === f ? [] : 1, to: `f${i}`, then: () => { from(d > f ? 's' : 'f'); put(`f${i}`, nf); S.now.to[(d > f ? 's' : 'f') + q] = `f${i}`; } }) : () => { from(); put('f0', nf); });
      });
      S.step(); S.beat(7, 'Return', `The best is ${b(3)}: buy at 1, sell at 2, rest, buy at 0, sell at 2. 🎉`, () => { plain(-1); arrows(S, []); S.color('done', 'h0', 's1', 'f2', 'h3', 's4'); });
    } },

  // ---------- Distinct Subsequences ----------
  'lc-115': { cam: [-.5, 6.7], high: 2.75, tilt: .02, slim: 1, pad: 46, head: 10, room: 280, pins: {},
    set(S) { this.s = [...'rabbbit']; S.shelf('s', -.55, 6.6, 1.6); S.shelf('ways', -.55, 6.6); S.row(this.s.map((_, i) => `s${i}`), 0, 1.6, { link: 0, w: .82, h: .62, labels: this.s }); S.row(range(0, 6).map(i => `h${i}`), 0, 0, { link: 0, w: .82, h: .62, labels: [1, 0, 0, 0, 0, 0, 0] }); ['–', ...'rabbit'].forEach((x, i) => S.mark(`m${i}`, x, i)); S.tray('Below: how many ways to get each beginning of “rabbit”'); },
    run(S) {
      const { s } = this, t = 'rabbit', W = [1, 0, 0, 0, 0, 0, 0];
      S.step(); S.beat(1, 'Start', `For “nothing”, there’s one way: ${b('leave everything out')}. For all the others, there’s none yet.`, () => paint(S, 7, { now: 0 }));
      s.forEach((x, i) => {
        const fit = range(1, 6).filter(j => t[j - 1] === x).reverse(), show = fit.filter(j => W[j - 1]), parts = [], say = []; for (const j of show) { const old = W[j], v = W[j] = old + W[j - 1]; say.push(`“${t.slice(0, j)}”: ${old} + ${v - old} = ${b(v)}`); parts.push(...S.sum([[`h${j}`, 'now'], '+', [`h${j - 1}`, 'a'], '=', v], { quick: show.length > 1, first: () => { paint(S, 7, { a: j - 1, now: j }); arrows(S, [`h${j - 1}`], `h${j}`); }, to: `h${j}`, then: () => S.label(`h${j}`, v) })); }
        S.step(); S.beat([2, 3, 4], `The ${x}`, `The next letter is ${b(x)}. In “rabbit”, it’s at ${fit.length > 1 ? 'two places. Go from the back to the front, or this one b would be used twice' : 'one place'}.`, () => { arrows(S, []); paint(S, 7, { a: fit }); paint(S, 7, { now: i, dim: range(0, i - 1) }, 's'); }, .8);
        S.beat([3, 4, 5], 'Add', `${say.join('. ')}. The old ways stay, and the ways from the left get ${x === 'r' || x === 'a' || x === 'i' ? 'an' : 'a'} ${x} more.`, parts);
      });
      S.step(); S.beat(6, 'Return', `There are ${b(3)} ways: leave out any one of the three b’s. 🎉`, () => { arrows(S, []); paint(S, 7, { done: 6 }); paint(S, 7, { a: [2, 3, 4] }, 's'); });
    } },

  // ---------- Longest Increasing Path in a Matrix ----------
  'lc-329': { ...LAND, cam: [-.75, 8.2], high: 3.95, room: 275, subs: 1,
    set(S) {
      const A = this.A = [[9, 9, 4], [6, 6, 8], [2, 1, 1]]; S.floor('ground', -.6, 2.6, -.14, 3.06); S.floor('ground2', 3.8, 7, -.14, 3.06); this.all = range(0, 2).flatMap(r => range(0, 2).map(k => [r, k])); for (const [r, k] of this.all) { S.put(`g${r}${k}`, k, 2 - r, { label: A[r][k], h: .12 + A[r][k] * .05 }); S.put(`p${r}${k}`, k + 4.4, 2 - r, { label: '', h: LOW, c: 'dim' }); } S.tray('left: the numbers as mountains, right: the longest path from here');
    },
    run(S) {
      const { A, all } = this, P = {}, id = p => `g${p[0]}${p[1]}`, look = (o = {}) => { for (const p of all) { S.color('', id(p)); S.color(P[p] ? '' : 'dim', `p${p[0]}${p[1]}`); } for (const k in o) S.color(k, ...o[k]); }, right = p => `p${p[0]}${p[1]}`, near = ([r, k]) => [[r + 1, k], [r - 1, k], [r, k + 1], [r, k - 1]].filter(([x, y]) => A[x]?.[y] > A[r][k]);
      const answer = p => { const v = P[p] = 1 + Math.max(0, ...near(p).map(q => P[q])); return () => { S.size(right(p), .92, UP); S.label(right(p), v); look({ now: [id(p), right(p)], a: near(p).flatMap(q => [id(q), right(q)]) }); }; }, V = p => A[p[0]][p[1]];
      // The best neighbor, plus this cell.
      const grow = p => { const up = near(p), top = Math.max(...up.map(q => P[q])), k = up.findIndex(q => P[q] === top), f = answer(p); return [...(up.length > 1 ? S.sum(up.flatMap((q, n) => [...(n ? [','] : []), [right(q), 'a']]), { quick: 1, bad: up.map((_, n) => n).filter(n => P[up[n]] < top) }) : []), ...S.sum([[right(up[k]), 'a'], '+', 1, '=', P[p]], { to: right(p), then: f })]; };
      const list = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0];
      const round = (p, first) => { const up = near(p), v = 1 + Math.max(0, ...up.map(q => P[q] || 0)); S.step();
        S.beat([...first, 5, 6, 7, 8, 9, 10], 'Higher ones?', up.length ? `From the ${b(V(p))}, we may only climb. Higher neighbors: ${b(list(up.map(V)))}. ${up.length > 1 ? 'We already know their paths' : 'We already know its path'}.` : `From the ${b(V(p))}, we may only climb. But ${b('nothing')} around it is higher.`, () => look({ now: [id(p)], a: up.flatMap(q => [id(q), right(q)]) }));
        S.beat(up.length ? [12, 13] : 13, up.length ? 'Best + 1' : 'Just itself', up.length ? `${up.length > 1 ? `They say ${list(up.map(q => P[q]))}. So the best one is ${Math.max(...up.map(q => P[q]))}` : `It says ${P[up[0]]}`}. Plus this cell: ${b(v)}.` : `So the path is just this cell: ${b(1)}.`, up.length ? grow(p) : answer(p)); };
      round([0, 0], [4]); round([0, 1], [4]);
      S.step(); S.beat([4, 5, 6, 7, 8, 9, 10], 'Higher ones?', `From the ${b(4)}, we could climb to the ${b(8)}. But we don’t know its path yet.`, () => look({ now: ['g02'], a: ['g12'] })); S.beat(11, 'Ask the 8', `So the 4 has to ${b('wait')}, and asks the 8 first.`, () => { look({ a: ['g02'], now: ['g12'] }); S.hop('g12'); }, .8);
      const p = [1, 2]; S.step(); S.beat([4, 5, 6, 7, 8, 9, 10], 'Higher ones?', `Around the ${b(8)}, nothing is higher. The 4 is still waiting.`, () => look({ a: ['g02'], now: ['g12'] })); { const f = answer(p); S.beat(13, 'Just itself', `So its path is just this cell: ${b(1)}. It tells the 4.`, () => { f(); S.color('a', 'g02'); }); }
      S.step(); S.beat([5, 6, 7, 8, 9, 10], 'Higher ones?', `Back at the ${b(4)}. The 8 says 1. And on the ${b('left')}, there’s a 9. It says 1, too.`, () => look({ now: ['g02'], a: ['g12', 'p12', 'g01', 'p01'] })); S.beat([12, 13], 'Best + 1', `The best one is 1. Plus this cell: ${b(2)}.`, grow([0, 2]));
      for (const q of [[1, 0], [1, 1], [2, 0], [2, 1], [2, 2]]) round(q, [4]);
      S.step(); S.beat([14], 'Return', `The longest path has ${b(4)} cells: 1 → 2 → 6 → 9. 🎉`, () => look({ done: ['g21', 'g20', 'g10', 'g00', 'p21', 'p20', 'p10', 'p00'] }));
    } },

  // ---------- Burst Balloons ----------
  'lc-312': { cam: [-.55, 4.75], high: 4.25, tilt: .015, slim: 1, pad: 44, head: 6, room: 320, pins: {},
    set(S) {
      this.A = [1, 3, 1, 5, 1]; S.shelf('coins', -.55, 4.6, 3.05); S.row(this.A.map((_, i) => `h${i}`), 0, 3.05, { link: 0, w: .8, h: .8, labels: this.A }); S.color('dummy', 'h0', 'h4'); S.show('h0', 0); S.show('h4', 0);
      for (const [l, r, s] of [[0, 2, 2.1], [1, 3, 2.1], [2, 4, 2.1], [0, 3, 1.4], [1, 4, .7], [0, 4, 0]]) S.row([`r${l}${r}`], (l + r) / 2, s, { link: 0, o: 0, w: r - l - 1.08, h: .54, labels: [''] }); S.shelf('best', .4, 3.6); S.mark('best', 'best for these balloons', 2); S.tray(`<span>${c('total')} ${b('–')}</span>`);
    },
    run(S) {
      const { A } = this, B = {}, get = (l, r) => B[`${l}${r}`] || 0, names = (l, r) => range(l + 1, r - 1).map(i => A[i]);
      S.step(); S.beat([1, 3], 'The borders', `Put a ${b(1)} on both sides. These two never burst. Below, we write the best result for ${b('some balloons in a row')}.`, () => { S.show('h0'); S.show('h4'); });
      for (const [l, r] of [[0, 2], [1, 3], [2, 4], [0, 3], [1, 4], [0, 4]]) for (let k = l + 1; k < r; k++) {
        const key = `${l}${r}`, single = r - l === 2, x = get(l, k), y = get(k, r), part = A[l] * A[k] * A[r], t = x + y + part, old = get(l, r), more = t > old; if (more) B[key] = t; const best = B[key]; S.step();
        const others = [...names(l, k), ...names(k, r)], src = [x && `r${l}${k}`, y && `r${k}${r}`].filter(Boolean); const first = k === l + 1, L = first ? [6, 7] : [7];
        S.beat(L, 'The last one?', single ? `Only the ${b(A[k])} is between the borders ${A[l]} and ${A[r]}. So it’s the last one.` : `What if the ${b(A[k])} bursts ${b('last')}? Then the ${b(others.join(' and the '))} ${others.length > 1 ? 'are' : 'is'} already gone.`, () => { A.forEach((_, i) => { const id = `h${i}`; S.show(id, i > l && i < r && i !== k ? .18 : 1); S.color(i === k ? 'now' : i === l || i === r ? 'a' : i > l && i < r ? '' : 'dim', id); }); for (const q in B) S.color('', `r${q}`); });
        S.beat([8, 9], 'Count', single ? `Next to it are only the borders: ${A[l]} · ${b(A[k])} · ${A[r]} = ${b(t)}.` : `The others bring ${b(x + y)}. Then only the borders are left: ${A[l]} · ${b(A[k])} · ${A[r]} = ${part}. Together: ${b(t)}.`, (() => { const all = () => S.tray(`<span>${c('total')} ${b(t)}</span>`), row = [[`h${l}`, 'a'], '·', [`h${k}`, 'now'], '·', [`h${r}`, 'a'], '=', part]; return single ? S.sum(row, { then: all }) : [...S.sum(row, { quick: 1, first: () => S.color('a', ...src) }), ...S.sum([...src.flatMap(q => [[q, 'a'], '+']), [`h${k}`, 'now', part], '=', t], { then: all })]; })());
        S.beat(10, 'The best', !old ? `So for ${b(names(l, r).join(', '))}, the best so far is ${b(t)}.` : more ? `${t} is ${b('better')} than ${old}. So write down the ${b(t)}.` : `${t} isn’t better than ${old}. So the ${b(old)} stays.`, (() => { const put = () => { S.show(`r${key}`); S.label(`r${key}`, best); S.color(more ? 'now' : '', `r${key}`); }; return old ? S.sum([[`h${k}`, 'now', t], more ? '>' : t === old ? '==' : '<', [`r${key}`, '']], { bad: more ? 1 : 0, ...(more ? { to: `r${key}` } : {}), then: put }) : S.land(`r${key}`, put); })(), .8);
      }
      S.step(); S.beat(11, 'Return', `The most is ${b(35)}: first the 1, then the 3, and the 5 last. 🎉`, () => { A.forEach((_, i) => { S.show(`h${i}`); S.color(i % 4 ? '' : 'dummy', `h${i}`); }); for (const q in B) S.color('', `r${q}`); S.color('done', 'r04'); });
    } },

  // ---------- Regular Expression Matching ----------
  'lc-10': { ...LAND, cam: [-.65, 7.95], high: 4.15, room: 290,
    set(S) { this.T = table(S, 4, 6, { top: ['–', ...'c*a*b'], left: ['–', ...'aab'] }); S.tray('✓: the text up to here fits the pattern up to here'); },
    run(S) {
      const { T } = this, yes = p => () => { T.land(); T.fill(p, '✓'); }, no = (...l) => () => { for (const p of l) T.fill(p, '✗'); };
      const none = (lines, p, title, text) => { S.step(); S.beat(lines, title, text, [() => T.paint({ bad: [`u${p[1]}`, `l${p[0]}`], now: [p] }), () => { no(p)(); T.paint({ bad: [`u${p[1]}`, `l${p[0]}`] }); }]); };
      const many = (lines, cells, text) => { S.step(); S.beat(lines, 'No', text, [() => T.paint({ now: cells }), () => { no(...cells)(); T.paint(); }]); };
      const star = (p, zero, more, x) => { S.step(); const Z = [p[0], p[1] - 2], A = [p[0] - 1, p[1]], h = [`u${p[1]}`, `u${p[1] - 1}`]; S.beat([5, 6], 'A star', `${b(`${x}*`)} means: ${x === 'a' ? 'an' : 'a'} ${x} as often as you like, even ${b('zero times')}.`, () => T.paint({ a: h, now: [p] }), .8);
        if (zero) { S.beat([7, 8], 'Zero times', `Use it zero times. Then it’s like ${b('two columns to the left')}, and there’s a ✓.`, [() => T.paint({ a: h, now: [Z] }), ...T.copy(Z, p), () => { yes(p)(); T.paint({ a: [...h, Z], now: [p] }); }]); return; }
        S.beat([7], 'Zero times?', `Zero times? Two columns to the left, there’s a ${b('✗')}. So that doesn’t work.`, () => T.paint({ a: h, bad: [Z], now: [p] }), .8); S.beat([8, 9], 'Once more', `But the text ends with an ${b(x)}. So use the star once more, and look ${b('above')}, at the text without this ${x}: ✓.`, [() => T.paint({ a: [...h, `l${p[0]}`], now: [A] }), ...T.copy(A, p), () => { yes(p)(); T.paint({ a: [...h, A], now: [p] }); }]); void more; };
      const one = (p, x) => { S.step(); const D = [p[0] - 1, p[1] - 1]; S.beat([5, 6, 11], 'Compare', `The text ends with ${b(x)}, and the pattern, too. ${b('They fit.')}`, S.sum([[`l${p[0]}`], '==', [`u${p[1]}`]], { quick: 1, first: () => T.paint({ done: [`u${p[1]}`, `l${p[0]}`], now: [p] }) })); S.beat(12, 'Diagonal', `So leave out both, and look at the ${b('diagonal')}: there’s a ✓.`, [() => T.paint({ done: [`u${p[1]}`, `l${p[0]}`], now: [D] }), ...T.copy(D, p), () => { yes(p)(); T.paint({ a: [D], now: [p] }); }]); };
      S.step(); S.beat(3, 'Start', `The empty text fits the empty pattern: ✓. The pattern is ${b('on top')}, and the text is on the left.`, () => { T.fill([0, 0], '✓'); T.paint({ now: [[0, 0]] }); });
      none([4, 5, 6, 11], [0, 1], 'No', `The pattern “c” needs a ${b('c')}, but the text is empty. ✗`); star([0, 2], 1, 0, 'c'); none([5, 6, 11], [0, 3], 'No', `Now the pattern needs an ${b('a')} at the end, but the text is empty. ✗`); star([0, 4], 1, 0, 'a'); none([5, 6, 11], [0, 5], 'No', `Now the pattern needs a ${b('b')} at the end, but the text is empty. ✗`);
      many([4, 5, 6], [[1, 0], [1, 1], [1, 2]], `Now the text is “${b('a')}”. The first patterns only know a c. So they don’t fit.`); one([1, 3], 'a'); star([1, 4], 0, 1, 'a'); none([5, 6, 11], [1, 5], 'No', `The pattern needs a ${b('b')} at the end, but “a” ends with an a. ✗`);
      many([4, 5, 6], [[2, 0], [2, 1], [2, 2], [2, 3]], `Now the text is “${b('aa')}”. There’s no c in it, and ${b('one')} a in the pattern isn’t enough.`); star([2, 4], 0, 1, 'a'); none([5, 6, 11], [2, 5], 'No', `The pattern needs a ${b('b')} at the end, but “aa” ends with an a. ✗`);
      many([4, 5, 6], [[3, 0], [3, 1], [3, 2], [3, 3], [3, 4]], `Now the text is “${b('aab')}”. None of these patterns can end with a ${b('b')}.`); one([3, 5], 'b');
      S.step(); S.beat(13, 'Return', `The last cell has a ✓: the whole text fits the whole pattern. So the answer is ${b('True')}. 🎉`, () => { T.paint({ now: [[3, 5]] }); });
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
