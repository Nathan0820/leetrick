// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v], val = (n, v) => `<span><code>${n}</code> <b>${`${v}`.replace('-', '−')}</b></span>`;

  // Bits in a row: a 1 is a tall block, and a 0 is a low one. Bit number 0 is the last one, on the right. It costs 1, the next one 2, then 4 ...
  const TALL = .56, FLAT = .3;
  const bits = (S, name, n, x, s, { gap = .8, w = .6, c: color = 'a', value = 0, o = 1 } = {}) => {
    const all = Array.from({ length: n }, (_, i) => i), id = i => `${name}${i}`, X = i => x + (n - 1 - i) * gap; let now = value;
    S.row(all.map(id), 0, s, { link: 0, o, w }); for (const i of all) S.move(id(i), X(i), s);
    const one = (i, v, col) => { S.label(id(i), v); S.size(id(i), w, v ? TALL : FLAT); S.color(col ?? (v ? color : 'dim'), id(i)); };
    const set = (v, col) => { now = v; for (const i of all) one(i, Math.floor(v / 2 ** i) % 2, col); }; set(value);
    return { all, id, X, s, one, set, get value() { return now; }, ids: all.map(id), has: i => Math.floor(now / 2 ** i) % 2, show: (o = 1) => { for (const i of all) S.show(id(i), o); }, home: () => { for (const i of all) S.move(id(i), X(i), s, 0); }, to: t => { for (const i of all) S.move(id(i), X(i), t, 0); } };
  };

  return {
  // ---------- The basics ----------
  'basics': { cam: [-1.3, 4.05], high: 2.95, tilt: .03, slim: 1, pad: 40, head: 8, room: 285, pins: {},
    set(S) {
      this.X = i => 3 - i; S.shelf('n', -.5, 3.55, 1.7); S.shelf('text', -.5, 3.55); const V = this.V = [1, 0, 1, 1]; for (let i = 0; i < 4; i++) { S.row([`x${i}`], this.X(i), 1.7, { link: 0, w: .74, labels: [V[i]] }); S.size(`x${i}`, .74, V[i] ? .74 : .4); S.color(V[i] ? 'a' : 'dim', `x${i}`); S.row([`r${i}`], 3, 1.7, { link: 0, o: 0, w: .74, h: V[i] ? .74 : .4, labels: [V[i]] }); S.mark(`w${i}`, `${2 ** i}`, this.X(i), 1.7); }
      S.mark('n', 'n', -.8, 2); S.mark('text', 'bits', -.88, .3); S.tray(`${val('n', 13)} ${val('bits', '“”')}`);
    },
    run(S) {
      const { V, X } = this; let n = 13, t = ''; const tray = () => { const s = `${val('n', n)} ${val('bits', `“${t}”`)}`; return () => S.tray(s); };
      S.step(); S.beat([0, 1], 'Four switches', `13 is stored as a row of switches: 8 + 4 + 1. A 1 is ${b('on')}, and a 0 is ${b('off')}. We read them from the right.`);
      for (let k = 0; k < 4; k++) {
        const v = V[k], old = n; S.step(); t = v + t; let u = tray(); S.beat([2, 3], `Read a ${v}`, `Look only at the last switch, on the right. It’s ${b(v ? 'on' : 'off')}, so ${n} is ${v ? 'odd' : 'even'}. Write the ${b(v)} ${k ? 'in front of the others' : 'down'}.`, [() => { S.color('now', `x${k}`); S.color('now', `r${k}`); S.show(`r${k}`); }, () => S.move(`r${k}`, X(k), 0, 0), () => { S.color('done', `r${k}`); u(); }]);
        n >>= 1; S.step(); u = tray(); S.beat(4, 'Push it out', n ? `Everybody moves one place to the right, and the last one ${b('falls out')}. So ${old} becomes ${b(n)}, that’s half of it.` : `The last one falls out, too. ${b('Nothing')} is left, so n is 0.`, [() => { for (let i = k; i < 4; i++) { S.move(`x${i}`, X(i) + k + 1, i === k ? 1.35 : 1.7, 0); } S.show(`x${k}`, 0); }, u]);
      }
      S.step(); S.beat(5, 'Return', `13 is ${b('1101')}. We needed only 4 rounds, one for each switch. 🎉`);
    } },

  // ---------- Single Number III ----------
  'split-them-by-one-bit': { cam: [-.65, 5.65], high: 4.75, tilt: .02, slim: 1, pad: 36, head: 6, room: 325, subs: 1, pins: {},
    set(S) {
      this.V = [1, 2, 1, 3, 2, 5]; S.shelf('nums', -.6, 5.6, 3.35); S.row(this.V.map((_, i) => `v${i}`), 0, 3.35, { link: 0, w: .88, h: .86, labels: this.V }); this.B = bits(S, 'x', 3, 1.7, 1.85, { c: 'a', o: 0 });
      S.shelf('no', -.6, 2.4, 0); S.shelf('yes', 2.6, 5.6, 0); S.mark('no', 'middle bit 0', .9); S.mark('yes', 'middle bit 1', 4.1); S.tray(`${val('both', '–')} ${val('bit', '–')} ${val('team', '–')}`);
    },
    run(S) {
      const { V, B } = this, bin = v => v.toString(2).padStart(3, '0'), ids = V.map((_, i) => `v${i}`), at = { 0: [], 1: [] }; let team = 0; const tray = (both, bit, t) => S.tray(`${val('both', both)} ${val('bit', bit)} ${val('team', t)}`);
      S.step(); S.beat(0, 'In binary', `Two numbers have no partner. Write all of them in ${b('binary')}, with three bits.`, () => V.forEach((v, i) => S.label(`v${i}`, v, bin(v))));
      S.step(); S.beat(1, 'XOR all', `XOR all of them. Every pair ${b('cancels out')}, so only the 3 and the 5 are left in it.`, () => { S.color('dim', 'v0', 'v1', 'v2', 'v4'); S.color('now', 'v3', 'v5'); });
      S.beat(1, 'It’s 6', `3 ^ 5 = ${b(6)}, in binary 110. But how do we get the two numbers ${b('out of it')} again?`, [...S.sum([['v3', 'now', 3], '^', ['v5', 'now', 5], '=', 6]), () => { B.set(6); B.show(); tray(6, '–', '–'); }]);
      S.step(); S.beat(2, 'The lowest 1', `A 1 in it means: here, the two numbers are ${b('different')}. Take the lowest 1. That’s the ${b('middle bit')}, with the value 2.`, () => { S.uncolor(...ids); S.color('dim', 'x2', 'x0'); S.color('now', 'x1'); S.lift('x1', .2); tray(6, 2, '–'); });
      V.forEach((v, i) => {
        const yes = (v >> 1) & 1, twin = at[yes].find(j => V[j] === v), k = at[yes].length; at[yes].push(i); const calm = () => { S.uncolor(...ids); S.color('now', 'x1'); S.color('now', `v${i}`); }; S.step();
        S.beat(i ? [4, 5] : [3, 4, 5], yes ? 'To the right' : 'To the left', `The ${b(v)} is ${bin(v)}. Its middle bit is ${b(yes)}, so it goes to the ${yes ? 'right' : 'left'}.${twin === undefined ? '' : ` Its ${b('twin')} is there already.`}`, [calm, () => { S.move(`v${i}`, (yes ? 3.1 : -.1) + k, 0); if (!i) tray(6, 2, 0); }]);
        if (yes) { const old = team; team ^= v; const now = team; S.beat(6, 'Into the team', `XOR it into the ${c('team')}: ${old} ^ ${v} = ${b(now)}.${twin === undefined ? '' : ` The two ${b(`${v}s`)} cancel out!`}`, [...S.sum([[null, 'a', old], '^', [`v${i}`, 'now', v], '=', now]), () => tray(6, 2, now)]); }
      });
      S.step(); S.beat(7, 'The first one', `On the right, the 2s are gone. So the team is ${b(3)}, the first number.`, () => { S.uncolor(...ids); S.color('dim', 'v1', 'v4'); S.color('done', 'v3'); });
      S.beat(7, 'The other one', `Take the 3 out of the 6, and the ${b(5)} is left. Two pairs, two single numbers, and no extra memory. 🎉`, [...S.sum([[null, 'a', 6], '^', ['v3', 'done', 3], '=', 5]), () => { S.color('dim', 'v0', 'v2'); S.color('done', 'v5'); }]);
    } },

  // ---------- Reverse Integer ----------
  'lc-7': { cam: [-.5, 4.5], high: 2.6, tilt: .05, slim: 1, pad: 36, head: 4, room: 275, pins: {},
    set(S) { this.X = i => 1 + i; S.shelf('x', -.45, 4.5, 1.6); S.shelf('result', -.45, 4.5, 0); S.row(['m', 'd1', 'd2', 'd3', 'd0'], 0, 1.6, { link: 0, labels: ['−', 1, 2, 3, 0] }); S.color('b', 'm'); S.mark('x', 'x', 2, 1.6); S.mark('result', 'result', 2); S.tray(val('x', -1230)); },
    run(S) {
      const order = [['d0', 0], ['d3', 3], ['d2', 2], ['d1', 1]], on = []; let x = 1230, result = 0;
      S.step(); S.beat(1, 'The minus', `Take the ${b('minus')} away, and remember it. We go on with ${b(1230)}.`, () => { S.move('m', 0, 0, 0); S.tray(val('x', 1230)); }); S.beat(2, 'Start', `The ${c('result')} is still 0.`, () => S.tray(val('x', 1230) + val('result', 0)));
      for (const [id, d] of order) {
        const old = result, k = [...on]; x = Math.floor(x / 10); result = result * 10 + d; const [u, v] = [x, result]; on.push(id); S.step();
        S.beat([3, 4], `Take the ${d}`, `Divide by 10. The rest is the last digit, the ${b(d)}. And ${x ? `the ${x} stays` : 'nothing else is left'}.`, () => { S.uncolor(...order.map(o => o[0])); S.color('now', id); S.lift(id, .45); S.tray(val('x', u) + val('result', old)); });
        S.beat(5, 'Push it in', `${old} · 10 + ${d} = ${b(result)}. ${old ? 'Times 10 means: everybody moves one place to the left.' : d ? 'Now the first digit is there.' : 'A 0 in front doesn’t count.'}`, [...S.sum([[null, 'a', old], '·', 10, '+', [id, 'now', d], '=', v]), ...(k.length ? [() => k.forEach((o, i) => { S.move(o, this.X(3 - k.length + i), 0, 0); if (o === 'd0') { S.show(o, 0); } })] : []), () => { S.move(id, this.X(3), 0, 0); S.tray(val('x', u) + val('result', v)); }]);
      }
      S.step(); S.beat([3, 6], 'The minus', `Nothing is left of x. So put the ${b('minus')} back: ${b('−321')}.`, () => { S.uncolor(...order.map(o => o[0])); S.move('m', this.X(0), 0, 0); S.tray(val('x', 0) + val('result', -321)); });
      S.beat(7, 'Return', `Does it fit into 32 bits? ${b('Yes')}. 🎉`, () => S.color('done', 'm', 'd1', 'd2', 'd3'));
    } },

  // ---------- Single Number ----------
  'lc-136': { cam: [-1.35, 4.5], high: 3.85, tilt: .03, slim: 1, pad: 58, head: 20, room: 325, pins: { num: up('mid') },
    set(S) { this.V = [4, 1, 2, 1, 2]; S.shelf('nums', -.45, 4.5, 2.75); S.row(['v0', 'v1', 'v2', 'v3', 'v4'], 0, 2.75, { link: 0, labels: this.V }); S.shelf('result', .65, 3.45, 0); this.N = bits(S, 'n', 3, 1.2, 1.4, { c: 'now', o: 0 }); this.R = bits(S, 'r', 3, 1.2, 0, { c: 'a' }); S.mark('nums', 'nums', -1, 2.9); S.mark('num', 'num', -.35, 1.6); S.mark('result', 'result', -.35, .15); for (const [i, v] of [4, 2, 1].entries()) S.mark(`w${v}`, v, 1.2 + i * .8); S.tray(val('result', 0)); },
    run(S) {
      const { N, R, V } = this, gone = [], pair = { 3: [1, 3], 4: [2, 4] };
      S.step(); S.beat(1, 'Start', `The ${c('result')} is 0. We look at every number in ${b('binary')}: a 1 is tall, a 0 is flat.`);
      V.forEach((v, i) => {
        const old = R.value, now = old ^ v, bit = N.all.filter(k => Math.floor(v / 2 ** k) % 2), [k] = bit, on = R.has(k); S.step();
        S.beat(2, `The ${v}`, `The next number is ${b(v)}. In binary, that’s ${b(v.toString(2).padStart(3, '0'))}.`, [() => { S.uncolor(...V.map((_, j) => `v${j}`)); S.color('dim', ...gone); S.pin({ num: `v${i}` }); S.color('now', `v${i}`); N.home(); N.set(v); }, () => N.show()]); R.set(now); const l = R.all.map(R.has), h = R.value; R.set(old);
        S.beat(3, 'Flip', `Where the ${v} has a 1, the bit ${b('flips')}: ${on ? 'the 1 becomes a 0' : 'the 0 becomes a 1'}. ${old} ^ ${v} = ${b(now)}.${pair[i] ? ` The second ${v} takes back the first one!` : ''}`, [...S.sum([[null, 'a', old], '^', [`v${i}`, 'now', v], '=', now], { quick: 1, first: () => { for (const j of N.all) if (!bit.includes(j)) S.show(N.id(j), 0); S.move(N.id(k), N.X(k), .56, .2); } }), () => { R.set(h); N.show(0); S.tray(val('result', h)); if (pair[i]) { for (const j of pair[i]) { gone.push(`v${j}`); S.color('bad', `v${j}`); } } }]);
      });
      S.step(); S.beat([2, 4], 'Return', `Every pair took itself back. Only the ${b(4)} is left. 🎉`, () => { S.hide(); S.color('dim', 'v1', 'v2', 'v3', 'v4'); S.color('done', 'v0'); R.one(2, 1, 'done'); });
    } },

  // ---------- Reverse Bits ----------
  'lc-190': { cam: [-.95, 5.75], high: 2.5, tilt: .03, slim: 1, pad: 36, head: 4, room: 270, pins: {},
    set(S) { const at = { gap: .72, w: .56 }; S.shelf('n', -.4, 5.45, 1.5); S.shelf('result', -.4, 5.45, 0); this.N = bits(S, 'n', 8, 0, 1.5, { ...at, value: 11 }); this.Z = bits(S, 'z', 8, 0, 1.5, { ...at, o: 0 }); S.mark('n', 'the last 8 bits of n', 2.5, 1.5); S.mark('result', 'result', 2.5); S.tray(val('n', 11)); },
    run(S) {
      const N = this.N, X = N.X; let n = 11, result = 0; const vals = () => { const t = val('n', n) + val('result', result); return () => S.tray(t); };
      // The last bit of n goes to the result. Before that, the others in the result make room.
      const drop = k => () => { S.move(N.id(k), X(0), 0, 0); }, room = k => () => { for (let j = 0; j < k; j++) S.move(N.id(j), X(k - j), 0, 0); }, rest = k => () => { for (let j = k + 1; j < 8; j++) S.move(N.id(j), X(j - k - 1), 1.5, 0); };
      S.step(); S.beat(1, 'Start', `11 is ${b('1011')} in binary. A 1 is tall, a 0 is flat. We only show 8 of the 32 bits.`, vals());
      for (let k = 0; k < 4; k++) {
        const d = N.has(k); S.step(); result = result * 2 + d; const t = vals();
        S.beat([2, 3], `The last bit`, `${k ? 'In the result, everybody moves one place to the left. Then the' : 'The'} last bit of n, the ${b(d)}, comes in ${b('from the right')}.`, [...(k ? [room(k)] : []), () => { drop(k)(); S.color('now', N.id(k)); }, t]); n = Math.floor(n / 2); const e = vals();
        S.beat(4, 'n moves on', `What’s left of n moves to the ${b('right')}. So the next bit is the last one now.`, [() => { rest(k)(); S.color(d ? 'a' : 'dim', N.id(k)); }, e]);
      }
      S.step(); result = 208; const t = vals(); S.beat([2, 3, 4], 'Only zeros', `From now on, only ${b('zeros')} come. After 8 rounds, the result is 11010000. That’s ${b(208)}.`, [4, 5, 6, 7].flatMap(k => [() => { room(k)(); drop(k)(); rest(k)(); }]).concat(t));
      S.step(); result = 3489660928; S.beat([2, 3, 4], '24 more', `But the number has 32 bits. So ${b('24 more zeros')} come in, and each one doubles the result.`, vals());
      S.step(); S.beat([2, 5], 'Return', `The first bit is the last one now. The number is ${b(3489660928)}. 🎉`, () => { for (const k of [0, 1, 3]) S.color('done', N.id(k)); });
    } },

  // ---------- Number of 1 Bits ----------
  'lc-191': { cam: [-1.65, 4.5], high: 3.5, tilt: .03, slim: 1, pad: 36, head: 6, room: 315, pins: {},
    set(S) { for (const [n, s] of [['n', 2.6], ['less', 1.3], ['both', 0]]) S.shelf(n, -.45, 4.45, s); this.N = bits(S, 'n', 6, 0, 2.6, { value: 44 }); this.M = bits(S, 'm', 6, 0, 1.3, { c: 'b', o: 0 }); this.R = bits(S, 'r', 6, 0, 0, { c: 'now', o: 0 }); S.mark('n', 'n', -1.05, 2.75); S.mark('less', 'n − 1', -1.05, 1.45); S.mark('both', 'in both', -1.05, .15); S.tray(val('n', 44)); },
    run(S) {
      const { N, M, R } = this; let n = 44, count = 0; S.step(); S.beat(1, 'Start', `44 is ${b('101100')} in binary. How many ones are there? We delete them ${b('one by one')}.`, () => S.tray(val('n', 44) + val('count', 0)));
      // The new n goes up, into the first row.
      const rise = v => [() => { N.show(0); M.show(0); R.to(2.6); }, () => { N.set(v); N.show(); }, () => R.show(0)];
      while (n) {
        const old = n, low = Math.log2(n & -n), less = n - 1, both = n & less; n = both; count++; const [u, v] = [n, count]; S.step();
        if (v > 1) S.beat(2, 'Go on', `n isn’t 0 yet. So the new n, the ${b(old)}, moves up.`, rise(old));
        S.beat(v > 1 ? 3 : [2, 3], 'Minus 1', `${old} − 1 = ${b(less)}. The ${b('last 1')} becomes a 0, and all the zeros behind it become ones. In front of it, nothing changes.`, [...S.sum([[null, 'a', old], '−', 1, '=', less], { quick: 1, first: () => S.color('now', N.id(low)) }), () => { M.set(less); M.show(); }]);
        S.beat(3, 'In both?', `Keep a 1 only where ${b('both')} have a 1. So exactly the last 1 is gone. Now n is ${b(both)}.`, [...S.sum([[null, 'a', old], '&', [null, 'b', less], '=', both], { quick: 1 }), () => { R.home(); R.set(both); R.show(); S.color('bad', N.id(low)); }, () => S.tray(val('n', u) + val('count', v - 1))]);
        S.beat(4, 'Count', `That was one more: ${b(count)}.${both ? '' : ' And n is 0 now.'}`, S.sum([v - 1, '+', 1, '=', v], { then: () => S.tray(val('n', u) + val('count', v)) }));
      }
      S.step(); S.beat([2, 5], 'Return', `It took only ${b('3 rounds')}, one for each 1. So the answer is 3. 🎉`, () => { M.show(0); R.show(0); N.set(44, 'dim'); for (const k of [2, 3, 5]) N.one(k, 1, 'done'); });
    } },

  // ---------- Missing Number ----------
  'lc-268': { cam: [-1.3, 4.55], high: 3.2, tilt: .03, slim: 1, pad: 40, head: 6, room: 300, pins: {},
    set(S) {
      this.V = [3, 0, 4, 1]; S.shelf('nums', .05, 3.95, 1.9); S.shelf('switch', -.45, 4.45, 0); S.row(['v0', 'v1', 'v2', 'v3'], .5, 1.9, { link: 0, labels: this.V }); for (let i = 0; i < 4; i++) S.mark(`p${i}`, i, .5 + i, 1.9);
      S.row(['s0', 's1', 's2', 's3', 's4'], 0, 0, { link: 0, h: FLAT, c: 'dim' }); for (let i = 0; i < 4; i++) { S.row([`i${i}`], .5 + i, 1.45, { link: 0, o: 0, w: .5, h: .4, c: 'b', labels: [i] }); S.row([`c${i}`], .5 + i, 1.9, { link: 0, o: 0, w: .5, h: .4, c: 'now', labels: [this.V[i]] }); } S.mark('nums', 'nums', -.65, 2.05); S.mark('switch', 'an odd number of times: tall', 2); S.tray(val('result', 4));
    },
    run(S) {
      const V = this.V, on = [0, 0, 0, 0, 0]; let r = 4; const flip = k => { on[k] ^= 1; const o = on[k]; return () => { S.size(`s${k}`, .62, o ? TALL : FLAT); S.color(o ? 'a' : 'dim', `s${k}`); }; }, what = k => on[k] ? `The ${b(k)} pops up.` : `The ${b(k)} was there before. The two ${b('cancel out')}, so it goes flat again.`;
      S.step(); S.beat(1, 'Start', `XOR forgets everything that’s there ${b('twice')}. We begin with n = ${b(4)}, because there’s no position 4.`, flip(4));
      V.forEach((v, i) => {
        S.step(); r ^= i ^ v; const now = r, f = flip(i); S.beat([2, 3], `Position ${i}`, `First, take the ${b('position')}: ${i}. ${what(i)}`, [() => { S.uncolor('v0', 'v1', 'v2', 'v3'); S.color('dim', ...V.slice(0, i).map((_, j) => `v${j}`)); S.color('now', `v${i}`); S.show(`i${i}`); }, () => S.move(`i${i}`, i, .6, .1), () => { S.show(`i${i}`, 0); f(); }]);
        const g = flip(v); S.beat(3, `Number ${v}`, `Then take the ${b('number')}: ${v}. ${what(v)}`, [() => S.show(`c${i}`), () => S.move(`c${i}`, v, .6, .1), () => { S.show(`c${i}`, 0); g(); S.tray(val('result', now)); }]);
      });
      S.step(); S.beat([2, 4], 'Return', `All the others came twice: as a position and as a number. Only the ${b(2)} came once. So it’s ${b('missing')}. 🎉`, () => { S.color('dim', 'v3'); S.color('done', 's2'); });
    } },

  // ---------- Counting Bits ----------
  'lc-338': { cam: [-.45, 6.8], high: 3.2, tilt: .03, slim: 1, pad: 38, head: 6, room: 290, pins: {},
    set(S) { this.X = i => i * .8; S.shelf('i', 1.55, 4.85, 2.25); S.shelf('ones', -.45, 6.85, 0); S.row(Array.from({ length: 9 }, (_, i) => `o${i}`), 0, 0, { link: 0, gap: .8, o: 0 }); S.show('o0'); for (let i = 0; i < 9; i++) S.mark(`m${i}`, i, this.X(i)); this.B = bits(S, 'b', 4, 2, 2.25, { o: 0 }); S.mark('i', 'i in binary', 5.8, 2.4); S.tray(val('i', '–')); },
    run(S) {
      const B = this.B, ones = [0], all = Array.from({ length: 9 }, (_, i) => `o${i}`); S.step(); S.beat(1, 'Start', `How many ones does every number have? The ${b(0)} has none. Below, we collect the answers.`, () => S.tray('i: not yet'));
      for (let i = 1; i < 9; i++) {
        const h = i >> 1, last = i % 2; ones[i] = ones[h] + last; const v = ones[i]; S.step();
        S.beat([2, 3], 'Without the last', `In binary, ${i} is ${b(i.toString(2))}. Without the last bit, that’s ${b(h)}, and the ${h} has ${ones[h] === 1 ? 'one 1' : `${ones[h] || 'no'} ones`}. We ${b('already know')} that.`, [() => { S.uncolor(...all); for (const o of all) S.now.to[o] = null; S.forget(); B.set(i); B.show(); S.color('now', 'b0'); for (const j of [1, 2, 3]) if (i < 2 ** j) S.show(B.id(j), 0); S.tray(val('i', i)); }, () => { S.lift('b0', .4); S.color('a', `o${h}`); }]);
        S.beat(3, `The last bit`, `The last bit is ${b(last)}. So the ${i} has ${ones[h]} + ${last} = ${b(v)}.`, S.sum([[`o${h}`, 'a'], '+', ['b0', 'now', last], '=', v], { first: () => S.lift('b0', 0), to: `o${i}`, then: () => { S.label(`o${i}`, v); S.show(`o${i}`); S.color('now', `o${i}`); S.to[`o${h}`] = `o${i}`; } }));
      }
      S.step(); S.beat([2, 4], 'Return', `Every answer took only ${b('one step')}, because a smaller number had done the rest. 🎉`, () => { for (const o of all) S.now.to[o] = null; S.forget(); S.color('done', ...all); });
    } },

  // ---------- Sum of Two Integers ----------
  'lc-371': { cam: [-1.5, 3.6], high: 4.15, tilt: .03, slim: 1, pad: 36, head: 6, room: 330, pins: {},
    set(S) { const H = this.H = [3.3, 2.3, 1.15, 0], N = ['a', 'b', 'carry', 'a ^ b']; N.forEach((n, i) => { S.shelf(`h${i}`, -.45, 3.65, H[i]); S.mark(`h${i}`, n, -.98, H[i] + .15); }); this.A = bits(S, 'a', 5, 0, H[0], { value: 11 }); this.B = bits(S, 'b', 5, 0, H[1], { c: 'b', value: 6 }); this.C = bits(S, 'c', 5, 0, H[2], { c: 'now', o: 0 }); this.R = bits(S, 'r', 5, 0, H[3], { c: 'a', o: 0 }); S.tray(val('a', 11) + val('b', 6)); },
    run(S) {
      const { A, B, C, R, H } = this; let a = 11, x = 6; const up = (u, v) => [() => { A.show(0); B.show(0); R.to(H[0]); C.to(H[1]); }, () => { A.set(u); B.set(v); A.show(); B.show(); }, () => { R.show(0); C.show(0); }]; S.step(); S.beat(1, 'Start', `11 + 6 in binary. We add like on paper, but the ${b('carry')} gets a row of its own.`);
      while (x) {
        const both = a & x, carry = both * 2, sum = a ^ x, k = C.all.filter(i => Math.floor(both / 2 ** i) % 2), first = a === 11 && x === 6; S.step(); if (!first) S.beat(2, 'Once more', `These two are the new ${c('a')} and ${c('b')}. We still have to add the carry, so they move up.`, up(a, x));
        S.beat(first ? [2, 3] : 3, 'The carry', both ? `Where ${b('both')} have a 1, 1 + 1 = 10. So a 1 moves one place ${b('to the left')}: the carry is ${b(carry)}.` : `Nowhere do both have a 1. So there’s ${b('no carry')} anymore.`, both ? [() => { A.set(A.value); B.set(B.value); C.home(); C.set(both); C.show(); for (const i of k) S.color('now', A.id(i), B.id(i)); }, () => { C.show(); for (const i of C.all) if (i < 4) S.move(C.id(i), C.X(i + 1), H[2], 0); else S.show(C.id(i), 0); }, () => { A.set(A.value); B.set(B.value); C.home(); C.set(carry); C.show(); }] : [() => { C.home(); C.set(0); C.show(); }]);
        S.beat(4, 'Without it', `Without the carry: a 1 where ${b('exactly one')} of them has a 1. That’s ${c('a ^ b')} = ${b(sum)}, the new ${c('a')}.`, [() => { R.home(); R.set(sum); R.show(); }, () => S.tray(val('a', sum) + val('b', carry))]); a = sum; x = carry;
      }
      S.step(); S.beat([2, 5], 'Done?', `Yes, ${c('b')} is 0. There’s nothing to carry anymore.`, up(17, 0)); S.beat(7, 'Return', `So 11 + 6 = ${b(17)}, without a single plus. 🎉`, () => { A.set(17, 'dim'); A.one(0, 1, 'done'); A.one(4, 1, 'done'); });
    } },
  };
})();

if (typeof module !== 'undefined') module.exports = { STORIES };
