// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v];
  return {
  // ---------- The basics ----------
  'basics': { cam: [-.45, 6.85], high: 2.15, tilt: .06, slim: 1, pad: 62, head: 12, room: 260, pins: { letter: up('mid') },
    set(S) { this.W = [...'abbac']; S.shelf('word', -.5, 4.6); S.shelf('stack', 5.3, 6.7); S.row(this.W.map((_, i) => `q${i}`), 0, 0, { link: 0, labels: this.W }); S.mark('word', 'word', 2); S.mark('stack', 'stack', 6); },
    run(S) {
      const { W } = this, pile = [], q = i => `q${i}`;
      S.step(); S.beat(1, 'Empty stack', `Nothing stands on the ${c('stack')} yet. You can only see and take what’s ${b('on top')}.`);
      W.forEach((x, i) => {
        const top = pile.at(-1), n = pile.length, twin = n && W[top] === x; S.step(); const calm = [...pile], look = () => { S.color('a', ...calm.map(q)); S.pin({ letter: q(i) }); S.color('now', q(i)); };
        S.beat([2, 3], 'Look at the top', !n ? `The next letter is ${b(x)}. The stack is empty, so there’s nothing to compare.` : twin ? `The next letter is ${b(x)}. And on top, there’s also ${b(x)}!` : `The next letter is ${b(x)}. On top is the ${W[top]}, so they’re ${b('different')}.`, n ? [look, ...S.sum([[q(i), 'now', x], twin ? '==' : '≠', [q(top), 'a', W[top]]], { quick: 1 })] : look);
        if (twin) { S.beat(4, 'Both are gone', `They cancel out: the top goes away, and the new ${x} doesn’t even go in.`, [() => { S.hide(); S.pile(q(i), 6, n, 0, .2); S.color('bad', q(i), q(top)); }, () => { for (const j of [i, top]) { S.show(q(j), 0); S.lift(q(j), .5); } }]); pile.pop(); }
        else { S.beat([5, 6], 'Put it on top', `So the ${b(x)} goes ${b('on top')} of the stack.`, () => { S.hide(); S.pile(q(i), 6, n, 0, 0); S.color('a', q(i)); }); pile.push(i); }
      });
      S.step(); S.beat(7, 'Return', `Only the ${b('c')} is left. After the two b’s were gone, the two a’s met. The stack saw that by itself. 🎉`, () => S.color('done', 'q4'));
    } },

  // ---------- Store positions ----------
  'store-positions': { cam: [-.5, 6.55], high: 3.25, tilt: .045, slim: 1, pad: 50, head: 12, room: 275, pins: { i: up('mid') },
    set(S) {
      const T = this.T = [...'(a))b(c']; S.shelf('text', -.5, 6.6, 1.95); S.shelf('stack', .5, 2.5); S.shelf('remove', 3.5, 5.5); S.row(T.map((_, i) => `h${i}`), 0, 1.95, { link: 0, w: .74, labels: T }); T.forEach((_, i) => S.mark(`m${i}`, `${i}`, i, 1.95));
      S.row(T.map((_, i) => `p${i}`), 0, 1.95, { link: 0, o: 0, w: .74, labels: T.map((_, i) => i) }); S.mark('stack', 'stack', 1.5); S.mark('remove', 'remove', 4.5);
    },
    run(S) {
      const { T } = this, pile = [], look = i => { T.forEach((x, k) => S.color(S.now.block[`h${k}`].c === 'bad' ? 'bad' : k < i ? 'dim' : '', `h${k}`)); pile.forEach(k => S.color('a', `h${k}`)); S.color('now', `h${i}`); S.pin({ i: `h${i}` }); };
      S.step(); S.beat(1, 'Start', `Open brackets wait on the ${c('stack')}. And ${c('remove')} collects the places of the ones that have to go.`, null, .6);
      T.forEach((x, i) => {
        S.step();
        if (x === '(') { S.beat([2, 3], 'Look', `The bracket at place ${b(i)} opens. We don’t know yet if it finds a partner.`, () => look(i)); S.beat(4, 'Push', `So it waits. The stack gets its ${b('place')}, ${b(i)}, because all open brackets look the same.`, [() => { S.show(`p${i}`); S.lift(`p${i}`, .6); }, () => { S.pile(`p${i}`, 1.5, pile.length); pile.push(i); S.color('a', `p${i}`, `h${i}`); }]); return; }
        if (x !== ')') { S.beat([2, 3, 5], 'Look', `The ${b(x)} isn’t a bracket, so it always ${b('stays')}.`, () => look(i)); return; }
        S.beat([2, 5, 6], 'Look', pile.length ? `This one closes. Is anybody waiting on the stack? ${b('Yes')}.` : `This one closes, too. Is anybody waiting? ${b('No')}, the stack is empty.`, () => look(i));
        if (pile.length) S.beat(7, 'Pop', `The top is place ${b(pile.at(-1))}. The two are partners, so both are fine.`, [() => S.color('done', `h${i}`, `h${pile.at(-1)}`, `p${pile.at(-1)}`), () => { const k = pile.pop(); S.show(`p${k}`, 0); S.lift(`p${k}`, .5); }]);
        else S.beat([8, 9], 'No partner', `So nobody can ever open this one. Place ${b(i)} goes into ${c('remove')}.`, [() => { S.color('bad', `h${i}`); S.show(`p${i}`); S.lift(`p${i}`, .6); }, () => { S.move(`p${i}`, 4, 0, 0); S.color('bad', `p${i}`); }]);
      });
      S.step(); S.beat(10, 'The rest', `Place ${b(5)} is still waiting on the stack. Nobody closed it, so it has to go, too.`, () => { S.hide(); S.move('p5', 5, 0, 0); S.color('bad', 'p5', 'h5'); S.color('dim', 'h6'); });
      S.step(); S.beat([11, 12, 13], 'Return', `Leave out places 3 and 5, and move the others together: ${b('(a)bc')}. 🎉`, [() => { S.show('h3', 0); S.lift('h3', .5); S.show('h5', 0); S.lift('h5', .5); }, () => [0, 1, 2, 4, 6].forEach((k, x) => { S.move(`h${k}`, x + 1, 1.95); S.color('done', `h${k}`); T.forEach((_, j) => { S.now.mark[`m${j}`].o = 0; }); })]);
    } },

  // ---------- Save your place ----------
  'save-your-place': { cam: [-.5, 8.55], phone: { high: 3.75 }, high: 3.3, tilt: .03, slim: 1, pad: 50, head: 12, room: 285, pins: { char: up('mid') },
    set(S) {
      const T = this.T = [...'2[a3[b]]c'], s = S.narrow ? 2.35 : 2.05; S.shelf('s', -.5, 8.6, s); S.shelf('text', -.5, 5.5); S.shelf('stack', 6.4, 8.6); S.row(T.map((_, i) => `h${i}`), 0, s, { link: 0, w: .74, labels: T });
      S.row(['f0'], 0, 0, { link: 0, o: 0, w: .56, h: .56, labels: ['a'] }); S.row(Array.from({ length: 14 }, (_, i) => `x${i}`), 0, 0, { link: 0, o: 0, w: .56, h: .56, labels: Array(14).fill('') }); S.row(['k0', 'k1'], 7.5, 0, { link: 0, o: 0, w: 1.6, h: .54, c: 'a', labels: ['“” ×2', '“a” ×3'] }); S.move('k0', 7.5); S.move('k1', 7.5);
      S.mark('text', 'text', 2.5); S.mark('stack', 'stack', 7.5); S.tray(`${c('count')} ${b(0)}`);
    },
    run(S) {
      const { T } = this, X = i => i * .62 - .1; let made = 0, row = []; const pile = [], word = r => `“${r.map(id => S.now.block[id].label).join('')}”`, quote = t => b(`“${t}”`);
      const fresh = (ch, i, o = 1) => { const id = `x${made++}`; Object.assign(S.now.block[id], { x: X(i), label: ch, o }); return id; }, count = n => S.tray(`${c('count')} ${b(n)}`), look = i => { T.forEach((_, k) => S.color(k < i ? 'dim' : '', `h${k}`)); S.color('now', `h${i}`); S.pin({ char: `h${i}` }); row.forEach(id => S.color('', id)); };
      S.step(); S.beat(1, 'Start', `${c('text')} is what we’ve decoded so far. The ${c('stack')} will hold ${b('bookmarks')}.`, null, .6);
      const saved = []; let text = '', level = 0;
      T.forEach((x, i) => {
        S.step();
        if (/\d/.test(x)) S.beat([2, 3, 4], 'A digit', `It’s the number ${b(x)}. ${c('count')} keeps it for the bracket that comes next.`, () => { look(i); count(x); });
        else if (x === '[') { const k = `k${level}`, n = level++, was = text, old = row; saved.push([was, +T[i - 1]]);
          S.beat([5, 6], 'A bookmark', `A bracket opens. Before we go inside, ${b('save everything')}: the text ${quote(was)} and ×${T[i - 1]}.`, [() => look(i), () => { old.forEach(id => S.show(id, 0)); S.show(k); S.lift(k, .8); }, () => S.pile(k, 7.5, n)]); S.beat(7, 'Start fresh', `Inside the bracket, there’s no text and no number yet.`, () => { count(0); }); text = ''; row = []; }
        else if (x === ']') {
          const [before, times] = saved.pop(), k = `k${--level}`, inside = text; text = before + inside.repeat(times);
          S.beat([8, 9], 'Take it back', `The bracket closes. The top bookmark says: before it was ${quote(before)}, and what’s inside comes ${b(`×${times}`)}.`, () => { look(i); S.color('now', k); S.lift(k, .3); });
          S.beat(10, `Times ${times}`, `So ${quote(inside)} is written ${b(times === 3 ? 'three times' : 'twice')}.`, Array.from({ length: times - 1 }, (_, t) => () => { const src = row.slice(0, inside.length); src.forEach((id, j) => { const n = `x${made++}`; S.copy(n, id, X((t + 1) * inside.length + j), 0, { c: 'now' }); row.push(n); }); }));
          S.beat(10, 'Join', before ? `And the ${quote(before)} from the bookmark stands in front: ${quote(text)}.` : `Nothing stood in front of it, so the text is ${quote(text)}.`, () => { S.show(k, 0); if (before) { row.forEach((id, j) => { S.move(id, X(j + before.length)); }); const id = 'f0'; S.show(id); S.move(id, X(0)); S.color('a', id); row.unshift(id); } else row.forEach(id => S.color('', id)); });
        } else S.beat([2, 11, 12], 'A letter', text ? `The ${b(x)} goes to the end of the text.` : `The ${b(x)} begins the text of this level.`, () => { look(i); const id = fresh(x, row.length); S.color('now', id); row.push(id); text += x; });
      });
      S.step(); S.beat(13, 'Return', `Every bookmark was used, and the text is ${b('abbbabbbc')}. 🎉`, () => { S.hide(); T.forEach((_, k) => S.color('dim', `h${k}`)); row.forEach(id => S.color('done', id)); });
    } },

  // ---------- Wait with the plus ----------
  'wait-with-the-plus': { cam: [-.5, 10.55], phone: { high: 4.6 }, high: 4, tilt: .025, slim: 1, pad: 50, head: 10, room: 300, pins: { char: up('mid') },
    set(S) {
      const T = this.T = [...'14−5÷2×3+1+'], s = S.narrow ? 2.9 : 2.5; S.shelf('s', -.5, 10.6, s); S.shelf('now', .6, 5.4); S.shelf('stack', 7.4, 9.6); S.row(T.map((_, i) => `h${i}`), 0, s, { link: 0, w: .78, labels: T }); S.color('dummy', 'h10');
      S.put('sg', 2, 0, { w: 1.1, h: .74, c: 'b', label: '+' }); S.put('nr', 4, 0, { w: 1.1, h: .74, label: '0' }); S.row(['p0', 'p1', 'p2'], 0, 0, { link: 0, o: 0, w: 1.3, h: .54, c: 'a', labels: [14, '−5', 1] }); [0, 1, 2].forEach(i => S.move(`p${i}`, 4)); S.mark('sg', 'sign', 2); S.mark('nr', 'number', 4); S.mark('stack', 'stack', 8.5);
    },
    run(S) {
      const { T } = this, m = v => `${v}`.replace('-', '−'), st = []; let number = 0, sign = '+', made = 0; const look = i => { T.forEach((_, k) => S.color(k < i ? 'dim' : k === 10 ? 'dummy' : '', `h${k}`)); S.color('now', `h${i}`); S.pin({ char: `h${i}` }); st.forEach(([id]) => S.color('a', id)); };
      S.step(); S.beat(1, 'Start', `Imagine a + in front of the first number. And we add ${b('one + at the end')}, so the last number is handled, too.`, () => S.color('now', 'sg'));
      T.forEach((x, i) => {
        S.step();
        if (/\d/.test(x)) { const old = number; number = number * 10 + +x; const n = number; S.beat([2, 3, 4], 'A digit', old ? `Another digit, the ${b(x)}. ${old} × 10 + ${x} = ${b(n)}.` : `It’s the digit ${b(x)}. So the number is ${b(n)}.`, () => { look(i); S.color('b', 'sg'); S.label('nr', n); S.color('now', 'nr'); }); return; }
        const n = number, how = { '+': [5, 6, 7], '−': [5, 8, 9], '×': [5, 10, 11], '÷': [5, 12, 13] }[sign], was = sign;
        if (was === '+' || was === '−') { const id = `p${made++}`, at = st.length; S.beat(how, 'Push', was === '+' ? `The ${b(n)} is complete. The sign before it is +, so it just ${b('waits')} on the stack.` : `The ${b(n)} is complete, and there’s a − before it. So ${b(`−${n}`)} waits, and we subtract later.`, [() => { look(i); S.color('b', 'sg'); }, () => S.copy(id, 'nr', 4, .9, { label: was === '+' ? n : `−${n}` }), () => S.pile(id, 8.5, at)]); st.push([id, was === '+' ? n : -n]); }
        else { const [id, v] = st.at(-1), exact = was === '×' ? v * n : v / n, r = Math.trunc(exact); st.at(-1)[1] = r;
          S.beat(how, 'Can’t wait', `Before the ${b(n)}, there’s a ${was}. That comes ${b('first')}, so do it at once with the top one.`, S.sum([[id, 'now', m(v)], was, [`nr`, 'now', n], '=', m(exact)], { first: () => { look(i); S.color('b', 'sg'); }, ...(was === '×' ? { to: id, then: () => S.label(id, m(r)) } : {}) }));
          if (was === '÷') S.beat(13, 'Cut it off', `${m(exact)} loses its decimals. So the top is ${b(m(r))} now.`, () => { S.label(id, m(r)); S.color('now', id); S.hop(id); }); }
        S.beat(14, 'New sign', i < 10 ? `Now the ${b(x)} is the sign for the ${b('next')} number, and the number starts at 0 again.` : `That was the + we added. There’s no number after it, so we’re through.`, () => { S.label('sg', x); S.label('nr', 0); S.color('now', 'sg'); S.color('', 'nr'); }); number = 0; sign = x;
      });
      S.step(); S.beat(15, 'Add up', `Only plus is left, and that can happen in any order: 14 + (−6) + 1 = ${b(9)}. 🎉`, S.sum([['p0', 'a', 14], '−', ['p1', 'a', 6], '+', ['p2', 'a', 1], '=', 9], { first: () => { S.hide(); S.color('dim', 'h10'); }, then: () => S.color('done', 'p0', 'p1', 'p2') }));
    } },

  // ---------- Throw out the bigger one ----------
  'throw-out-the-bigger': { cam: [-.5, 6.55], phone: { high: 4.4 }, high: 4, tilt: .045, slim: 1, pad: 50, head: 10, room: 310, pins: { digit: up('mid') },
    set(S) {
      const A = this.A = [5, 2, 8, 3, 4, 1, 7], s = 2; S.shelf('num', -.5, 6.6, s); S.shelf('stack', -.5, 6.6); A.forEach((v, i) => S.row([`h${i}`], i, s, { link: 0, w: .74, h: .32 + v * .11, labels: [v] })); S.mark('stack', 'stack: the digits that we keep', 3); S.tray(`${c('k')} ${b(3)}`);
    },
    run(S) {
      const { A } = this, st = []; let k = 3; const look = i => { A.forEach((_, j) => S.color(st.includes(j) ? 'a' : '', `h${j}`)); S.color('now', `h${i}`); S.pin({ digit: `h${i}` }); };
      S.step(); S.beat(1, 'Start', `We may throw out ${b(3)} digits. The ones further ${b('left')} count more, so they should be small.`, null, .6);
      A.forEach((v, i) => {
        while (k && st.length && A[st.at(-1)] > v) { const t = st.at(-1), left = --k; S.step(); S.beat([2, 3], 'Larger?', `The ${b(A[t])} is in front of the ${b(v)}. Is it larger? ${b('Yes')}! With the ${v} in its place, the number gets smaller.`, S.sum([[`h${t}`, 'a', A[t]], '>', [`h${i}`, 'now', v]], { first: () => look(i), bad: 0 })); S.beat([4, 5], 'Throw it out', `So the ${b(A[t])} goes. Now we may throw out ${b(left)} more.`, [() => S.color('bad', `h${t}`), () => { S.show(`h${t}`, 0); S.lift(`h${t}`, .6); st.pop(); S.tray(`${c('k')} ${b(left)}`); }]); }
        const t = st.at(-1), at = st.length, big = t !== undefined && A[t] > v; S.step();
        S.beat([2, 3], 'Larger?', t === undefined ? `Nobody stands in front of the ${b(v)}.` : big ? `The ${b(A[t])} is larger than the ${v}. But ${c('k')} is 0, so we ${b('can’t throw out')} any more.` : `The ${b(A[t])} is in front of the ${b(v)}. It isn’t larger, so it’s ${b('fine')}.`, t === undefined ? () => look(i) : S.sum([[`h${t}`, 'a', A[t]], big ? '>' : '<', [`h${i}`, 'now', v]], { quick: 1, first: () => look(i) }));
        S.beat(6, 'Push', `The ${b(v)} goes on the stack, at the right end.`, () => { S.hide(); S.move(`h${i}`, at, 0, 0); S.color('a', `h${i}`); st.push(i); });
      });
      S.step(); S.beat([7, 9], 'Return', `${c('k')} is used up, so nothing is left to cut off. The smallest number is ${b(2317)}. 🎉`, () => S.color('done', ...st.map(j => `h${j}`)));
    } },

  // ---------- Count the kingdom ----------
  'count-the-kingdom': { cam: [-.5, 6.75], high: 2.45, tilt: .05, slim: 1, pad: 60, head: 14, room: 280, pins: { right: up('mid') },
    set(S) {
      const H = this.H = [2, 4, 3, 1, 0]; S.shelf('arr', -.5, 4.5); S.shelf('stack', 5.35, 6.75); H.forEach((h, i) => { S.row([`h${i}`], i, 0, { link: 0, w: .74, labels: [h], h: h * .42 || .3, c: h ? '' : 'dummy' }); S.mark(`m${i}`, `${i}`, i); S.row([`k${i}`], i, 0, { link: 0, o: 0, w: .8, c: 'a', labels: [i] }); });
      S.put('glass', 0, 0, { c: 'glass', o: 0, w: .8, h: .5 }); S.mark('stack', 'stack', 6.05); S.tray(`${c('total')} ${b(0)}`);
    },
    run(S) {
      const { H } = this, X = 6.05, pile = []; let total = 0; const times = (n, w) => `${b(n)} ${w}${n > 1 ? 's' : ''}`;
      const clean = i => { S.show('glass', 0); H.forEach((_, j) => S.color(j === i ? 'now' : pile.includes(j) ? 'a' : j < i ? 'dim' : j === 4 ? 'dummy' : '', `h${j}`)); pile.forEach(j => S.color('a', `k${j}`)); S.pin({ right: `h${i}` }); };
      S.step(); S.beat(1, 'Start', `For each number: in how many subarrays is it the ${b('smallest')}? The 0 at the end makes sure that everybody gets an answer.`, null, .6);
      H.forEach((h, i) => {
        while (pile.length && H[pile.at(-1)] > h) {
          const q = pile.at(-1), l = pile.length > 1 ? pile.at(-2) : -1, starts = q - l, ends = i - q, add = H[q] * starts * ends; total += add; const sum = total; S.step();
          S.beat([2, 3], 'Smaller', `The ${b(h)} is smaller than the ${b(H[q])} on top. So the kingdom of the ${H[q]} ${b('ends')} before it.`, S.sum([[`h${i}`, 'now', h], '<', [`h${q}`, 'a', H[q]]], { quick: 1, first: () => clean(i), then: () => S.color('bad', `k${q}`) }));
          S.beat([4, 5, 6], 'Starts', `${l < 0 ? 'Nobody is below it on the stack, so it may start anywhere from the left end on' : `Below it is place ${l}, the ${H[l]}. So the subarrays start after that one`}: ${times(starts, 'start')}.`, [() => { S.show(`k${q}`, 0); S.lift(`k${q}`, .5); }, () => { S.color('bad', `h${q}`); for (let j = l + 1; j <= q; j++) S.color('done', `h${j}`); S.show('glass'); S.move('glass', (l + 1 + q) / 2, 0, 0); S.size('glass', q - l - 1 + .84, H[q] * .42); }]);
          S.beat(7, 'Ends', `They end at the ${H[q]} itself${ends > 1 ? ' or later, but before' : ', because right after it comes'} the ${h}: ${times(ends, 'end')}.`, () => { for (let j = 0; j < i; j++) S.color(j >= q ? 'done' : 'dim', `h${j}`); S.move('glass', (q + i - 1) / 2, 0, 0); S.size('glass', i - 1 - q + .84, H[q] * .42); });
          S.beat(8, 'Add', `So the ${H[q]} is the smallest in ${b(starts * ends)} subarray${starts * ends > 1 ? 's' : ''}, and adds ${b(add)}.`, S.sum([[`h${q}`, 'done', H[q]], '×', starts, '×', ends, '=', add], { first: () => { for (let j = l + 1; j < i; j++) S.color('done', `h${j}`); S.move('glass', (l + i) / 2, 0, 0); S.size('glass', i - l - 2 + .84, H[q] * .42); }, then: () => S.tray(`${c('total')} ${b(sum)}`) })); pile.pop();
        }
        if (h) { const top = pile.at(-1), n = pile.length; S.step(); S.beat([2, 3, 9], 'Push', top === undefined ? `Nobody is waiting, so the ${b(h)} goes on the stack with its place, ${b(i)}.` : `The ${b(h)} is larger than the ${H[top]} on top. So it goes on the stack with its place, ${b(i)}.`, [() => { clean(i); S.move(`k${i}`, i, h * .42, 0); S.show(`k${i}`); }, () => { S.pile(`k${i}`, X, n); S.color('a', `h${i}`); pile.push(i); }]); }
      });
      S.step(); S.beat([9, 10], 'Return', `Everybody got an answer: 4 + 6 + 6 + 4 = ${b(20)}. 🎉`, () => { S.hide(); S.show('glass', 0); S.color('done', 'h0', 'h1', 'h2', 'h3'); S.color('dummy', 'h4'); });
    } },

  // ---------- Valid Parentheses ----------
  'lc-20': { cam: [-.35, 7.35], high: 1.9, tilt: .1, slim: 1, pad: 62, head: 12, pins: { char: up('mid') },
    set(S) { S.shelf('text', -.5, 5.65); S.shelf('stack', 6.35, 7.75); S.row(['q0', 'q1', 'q2', 'q3', 'q4', 'q5'], 0, 0, { link: 0, labels: [...'([]{})'] }); S.mark('text', 's', 2.5); S.mark('stack', 'stack', 7); },
    run(S) {
      const text = '([]{})', pile = [], q = i => `q${i}`, partner = { ')': '(', ']': '[', '}': '{' };
      S.step(); S.beat(1, 'Partners', `${c('partner')} knows who belongs to each closing bracket: ( ) and [ ] and { }.`); S.beat(2, 'Empty stack', `Nothing stands on the ${c('stack')} yet.`);
      [...text].forEach((x, i) => {
        S.step(); S.beat(3, 'Next', `${c('char')} is the ${b(x)}.`, () => { S.uncolor(); pile.forEach(j => S.color('a', q(j))); S.pin({ char: q(i) }); S.color('now', q(i)); });
        if (!partner[x]) { const n = pile.length; S.beat([4, 5], 'Push', `The ${b(x)} opens. So it goes ${b('on top')} and waits for its partner.`, () => { S.pile(q(i), 7, n); S.color('a', q(i)); }); pile.push(i); }
        else {
          const top = pile.at(-1), n = pile.length; S.beat([4, 6], 'Look at the top', `The ${b(x)} closes. So it has to fit the one on top, the ${b(text[top])}.`, () => S.pile(q(i), 7, n, 0, .22));
          S.beat(6, 'They fit', `${text[top]} and ${x} are partners, so ${b('both are gone')}.`, [() => S.color('done', q(i), q(top)), () => { S.hide('char'); for (const j of [i, top]) { S.show(q(j), 0); S.lift(q(j), .5); } }]); pile.pop();
        }
      });
      S.step(); S.beat(8, 'Return True', `Nobody is left on the stack, so every bracket found its partner. 🎉`);
    } },

  // ---------- Min Stack ----------
  'lc-155': { cam: [-.6, 4.6], high: 2.2, tilt: .09, slim: 1, pad: 40, pins: {},
    set(S) {
      S.shelf('stack', -.55, 1.35); S.shelf('out', 2.35, 4.75); for (const v of [5, 2, 7]) { S.row([`v${v}`], 0, 0, { o: 0 }); S.row([`m${v}`], .68, 0, { o: 0, labels: [v], c: 'b' }); } S.row(['g0', 'g1'], .68, 0, { link: 0, o: 0, labels: [2, 5], c: 'b' });
      S.mark('stack', 'value, smallest', .36); S.mark('out', 'answers', 3.5); S.tray(['push 5', 'push 2', 'push 7', 'getMin', 'pop', 'pop', 'getMin'].map(t => `<span>${t}</span>`).join(' '));
    },
    run(S) {
      const cmds = ['push 5', 'push 2', 'push 7', 'getMin', 'pop', 'pop', 'getMin'], pile = []; let got = 0;
      const tray = k => S.tray(cmds.map((t, i) => `<span>${i === k ? b(t) : t}</span>`).join(' ')), low = () => pile.at(-1)?.[1];
      S.step(); S.beat(2, 'Empty stack', `Every item will be a ${b('pair')}: the value, and a note in pink. The note is the smallest value from here down.`);
      const push = (k, v) => {
        const old = low(), note = Math.min(v, old ?? v), n = pile.length, both = [`v${v}`, `m${v}`]; S.step();
        S.beat(4, 'New pair', `The value is ${b(v)}. At first, ${c('smallest')} is ${b(v)}, too.`, () => { tray(k); both.forEach((x, i) => { S.pile(x, i * .68, n, 0, .4); S.show(x); }); });
        if (old === undefined) S.beat(5, 'Compare', `The stack is empty, so the note stays ${b(v)}.`, null, .5);
        else S.beat([5, 6, 13], 'Compare', note === v ? `The note on the top says ${old}. The ${b(v)} is smaller, so the note stays ${b(v)}.` : `The note on the top says ${b(old)}, and that’s smaller than ${v}. So the note changes to ${b(old)}.`, S.sum([[`v${v}`, 'now', v], v < old ? '<' : '>', [`m${pile.at(-1)[0]}`, 'b', old]], { bad: v < old ? 1 : 0, to: `m${v}`, then: () => S.label(`m${v}`, note) }));
        S.beat(7, 'Push', `The pair goes on top. From here down, the smallest value is ${b(note)}.`, () => both.forEach(x => S.lift(x, 0))); pile.push([v, note]);
      };
      const min = (k, end = '') => { const g = `g${got}`, at = 3 + got, n = pile.length - 1, v = low(); got++; S.step(); S.beat(13, 'Read the note', `The note on the top says ${b(v)}. That’s the answer, ${b('without any search')}.${end}`, [() => { tray(k); S.pile(g, .68, n); S.show(g); }, () => S.move(g, at, 0, 0)]); };
      const pop = k => { const [v] = pile.pop(); S.step(); S.beat(9, 'Pop', `The ${b(v)} goes, together with its note. Now the note below it counts again: ${b(low())}.`, () => { tray(k); for (const x of [`v${v}`, `m${v}`]) { S.show(x, 0); S.lift(x, .6); } }); };
      push(0, 5); push(1, 2); push(2, 7); min(3); pop(4); pop(5); min(6, ' The old minimum is back! 🎉');
    } },

  // ---------- Evaluate Reverse Polish Notation ----------
  'lc-150': { cam: [-.35, 6.35], high: 2.75, tilt: .09, slim: 1, pad: 62, head: 12, pins: { token: up('mid'), second: up('hi'), first: up('lo') },
    set(S) { S.shelf('tokens', -.5, 6.6, 2.05); S.shelf('stack', -.5, 1); S.shelf('bench', 1.9, 6.6); S.row(['t0', 't1', 't2', 't3', 't4', 't5', 't6'], 0, 2.05, { link: 0, labels: ['4', '3', '+', '2', '×', '9', '−'] }); S.row(['r0', 'r1', 'r2'], 4.2, 0, { link: 0, o: 0, labels: [7, 14, 5] }); for (const r of ['r0', 'r1', 'r2']) S.move(r, 4.2); S.mark('stack', 'stack', .25); S.mark('bench', 'calculate', 4.25); },
    run(S) {
      const T = ['4', '3', '+', '2', '×', '9', '−'], pile = [], P = .2; let done = 0;
      S.step(); S.beat(1, 'Empty stack', `Nothing stands on the ${c('stack')} yet. The numbers will wait there.`);
      T.forEach((t, i) => {
        const id = `t${i}`; S.step(); S.beat(2, 'Next', `${c('token')} is the ${b(t)}.`, () => { S.hide(); S.pin({ token: id }); S.uncolor(); S.color('now', id); pile.forEach(([x]) => S.color('a', x)); });
        if (/\d/.test(t)) { const n = pile.length; S.beat([3, 4], 'Push', `It’s a number, so it goes ${b('on top')} and waits.`, () => { S.pile(id, P, n); S.color('a', id); }); pile.push([id, +t]); return; }
        const [y, second] = pile.pop(), [x, first] = pile.pop(), r = `r${done++}`, v = t === '+' ? first + second : t === '−' ? first - second : first * second;
        S.beat(6, 'Pop two', `The top one comes off first, but it’s the ${b('second')} number. The one below it is the ${b('first')} one.`, [() => { S.move(y, 5.4, 0, 0); S.pin({ second: y }); S.color('b', y); }, () => { S.move(x, 3, 0, 0); S.pin({ first: x }); }, () => { S.hide('token'); S.move(id, 4.2, 0, 0); }]);
        S.beat([7, 8, 9, 10], 'Calculate', `${first} ${t} ${second} = ${b(v)}.${t === '−' ? ' The order matters here: 9 − 14 would be wrong.' : ''}`, S.sum([[x, 'a', first], t, [y, 'b', second], '=', v], { to: r, then: () => { S.hide(); for (const q of [x, y, id]) S.show(q, 0); S.show(r); S.color('now', r); } }));
        S.beat([7, 8, 9, 10], 'Push it back', `The result goes on the stack, like any other number.`, () => S.pile(r, P, pile.length)); pile.push([r, v]);
      });
      S.step(); S.beat(11, 'Return', `One number is left, and that’s the answer: ${b(5)}. 🎉`, () => { S.uncolor(); S.color('done', 'r2'); S.flag('r2', 'the answer'); });
    } },

  // ---------- Daily Temperatures ----------
  'lc-739': { cam: [-.35, 7.35], high: 2.5, tilt: .08, slim: 1, pad: 62, head: 12, pins: { day: up('mid') },
    set(S) {
      S.shelf('temps', -.5, 5.65, 1.75); S.shelf('wait', -.5, 5.65); S.shelf('stack', 6.35, 7.75); S.row(['d0', 'd1', 'd2', 'd3', 'd4', 'd5'], 0, 1.75, { link: 0, labels: [73, 74, 71, 69, 72, 76].map(t => t + '°') }); S.row(['w0', 'w1', 'w2', 'w3', 'w4', 'w5'], 0, 0, { link: 0, o: 0, c: 'dim', labels: Array(6).fill(0) });
      for (let i = 0; i < 6; i++) S.mark(`m${i}`, `${i}`, i, 1.75); S.mark('wait', 'days to wait', 2.5); S.mark('stack', 'stack', 7);
    },
    run(S) {
      const temps = [73, 74, 71, 69, 72, 76], pile = [], d = i => `d${i}`, t = i => b(`${temps[i]}°`);
      S.step(); S.beat(1, 'All zeros', `${c('wait')} has a place for every day. In the beginning, they’re all ${b(0)}.`, () => [0, 1, 2, 3, 4, 5].forEach(i => S.show(`w${i}`))); S.beat(2, 'Empty stack', `The days without an answer will wait on the ${c('stack')}.`, null, .5);
      const next = i => S.beat(3, 'Next day', `Day ${i} has ${t(i)}.`, () => { for (let j = 0; j < i; j++) S.color('dim', d(j)); pile.forEach(j => S.color('a', d(j))); S.pin({ day: d(i) }); S.color('now', d(i)); });
      const push = (i, fresh) => { const n = pile.length, top = pile.at(-1); S.step(); if (fresh) next(i); S.beat(4, 'Compare', top === undefined ? `The stack is empty. Nobody ${i ? 'is waiting anymore' : 'is waiting yet'}.` : `The ${t(top)} on top is warmer. So nobody gets an answer from ${t(i)}.`, top === undefined ? null : S.sum([[d(i), 'now', temps[i]], '<', [d(top), 'a', temps[top]]]), .7); S.beat(7, 'Push', `Day ${i} goes ${b('on top')} and waits for a warmer day.`, () => { S.pile(d(i), 7, n); S.color('a', d(i)); }); pile.push(i); };
      const pop = (i, fresh) => { const top = pile.at(-1); S.step(); if (fresh) next(i); S.beat(4, 'Compare', `${t(i)} is warmer than the top one, ${t(top)}.`, S.sum([[d(i), 'now', temps[i]], '>', [d(top), 'a', temps[top]]], { then: () => S.lift(d(top), .15) })); S.beat(5, 'Pop', `So day ${top} is done with waiting. It goes back to its place.`, () => { S.move(d(top), top, 1.75, 0); S.color('dim', d(top)); }); S.beat(6, 'Write it down', `${i} − ${top} = ${b(i - top)}. Day ${top} waited ${i - top === 1 ? 'one day' : `${i - top} days`}.`, S.sum([[null, 'now', i], '−', top, '=', i - top], { to: `w${top}`, then: () => { S.label(`w${top}`, i - top); S.color('done', `w${top}`); } })); pile.pop(); };
      push(0, 1); pop(1, 1); push(1); push(2, 1); push(3, 1); pop(4, 1); pop(4); push(4); pop(5, 1); pop(5); push(5);
      S.step(); S.beat(8, 'Return', `Day 5 is still waiting, so it keeps its ${b(0)}. 🎉`, () => { S.hide(); S.color('done', 'w5'); });
    } },

  // ---------- Car Fleet ----------
  'lc-853': { cam: [-.35, 7.55], high: 2.95, tilt: .08, slim: 1, pad: 46, pins: {},
    set(S) {
      S.shelf('road', -.5, 7.85, 2.3); S.shelf('stack', 2.9, 4.3); [10, 8, 5, 3, 0].forEach((p, i) => { S.row([`c${i}`], p * .6, 2.3, { labels: [p] }); S.row([`t${i}`], 3.6, 0, { o: 0, w: .95, h: .46, labels: [''] }); }); S.row(['goal'], 7.2, 2.3, { c: 'dummy', labels: ['🏁'] });
      S.mark('road', 'position at the start', 1.2, 2.3); S.mark('goal', '12', 7.2, 2.3); S.mark('stack', 'stack', 3.6); S.tray(`${c('target')} ${b(12)}`);
    },
    run(S) {
      const cars = [[10, 2], [8, 4], [5, 1], [3, 3], [0, 1]], pile = [], hours = t => t === 1 ? '1 hour' : `${t} hours`;
      S.step(); S.beat(1, 'Empty stack', `The ${c('stack')} will have one time for each group. Nobody has arrived yet.`); S.beat(2, 'Sort', `Begin with the car that’s ${b('closest to the goal')}. Nobody can overtake, so only the cars in front matter.`, () => S.color('now', 'c0'));
      cars.forEach(([p, v], i) => {
        const id = `c${i}`, top = `t${i}`, t = (12 - p) / v, n = pile.length, [below, old, head] = pile.at(-1) || [], joins = n && old >= t; S.step(); S.beat(3, 'Next car', `The car at ${b(p)} drives with speed ${b(v)}.`, () => { S.color('now', id); S.lift(id); });
        S.beat(4, 'Its time', `(12 − ${p}) / ${v} = ${b(t)}. On an empty road, it needs ${b(hours(t))}.`, [...S.sum([[null, 'dummy', 12], '−', [id, 'now', p], '=', 12 - p]), ...S.sum([[null, 'now', 12 - p], '/', v, '=', t])]);
        S.beat(5, 'Push', n ? `Its time goes on top. Below it is the time of ${b('the group in front')}.` : `Its time goes on the stack.`, S.land(top, () => { S.label(top, t); S.move(top, 3.6, n * .48); S.show(top); S.color('now', top); }));
        if (!n) S.beat(6, 'Catch up?', `Nobody is in front of it. So its time stays: the ${b('first group')}.`, () => { S.lift(id, 0); S.color('a', id, top); }, .7);
        else if (!joins) S.beat(6, 'Catch up?', `No. The group in front needs only ${hours(old)}, so it’s ${b('gone before')}. This time stays: a ${b('new group')}.`, S.sum([[below, 'a', old], '<', [top, 'now', t]], { then: () => { S.lift(id, 0); S.color('a', id, top); } }));
        else { S.beat(6, 'Catch up?', `Yes. The group in front needs ${b(hours(old))}, so this car ${old === t ? 'reaches it right at the goal' : 'gets stuck behind it'}.`, S.sum([[below, 'a', old], '≥', [top, 'now', t]])); S.beat(7, 'Pop', `It drives with the car from ${b(head)} now. They count as one group, so its own time ${b('goes away')}.`, () => { S.show(top, 0); S.lift(top, .6); S.lift(id, 0); S.color('dim', id); }); }
        if (!joins) pile.push([top, t, p]);
      });
      S.step(); S.beat(8, 'Return', `${b(3)} times are left on the stack: one for each group. 🎉`, () => S.color('done', 'c0', 'c2', 'c4', 't0', 't2', 't4'));
    } },

  // ---------- Largest Rectangle in Histogram ----------
  'lc-84': { cam: [-.35, 8.05], high: 2.35, tilt: .06, slim: 1, pad: 60, head: 14, pins: { i: up('mid') },
    set(S) {
      const H = [2, 1, 5, 6, 2, 3, 0]; S.shelf('bars', -.5, 6.6); S.shelf('stack', 7.1, 8.4); H.forEach((h, i) => { S.row([`h${i}`], i, 0, { labels: [h || ''], h: h * .34 || .06, o: i < 6 ? 1 : 0 }); S.mark(`m${i}`, `${i}`, i); }); S.now.mark.m6.o = 0;
      S.row(['base'], 7.75, 0, { c: 'dummy', o: 0, labels: ['−1'] }); H.forEach((h, i) => S.row([`k${i}`], i, 0, { o: 0, c: 'a', labels: [i] })); S.row(['glass'], 0, 0, { c: 'glass', o: 0, labels: [''] }); S.mark('stack', 'stack', 7.75); S.tray(`${c('best')} ${b(0)}`);
    },
    run(S) {
      const H = [2, 1, 5, 6, 2, 3, 0], pile = [-1], X = 7.75; let best = 0;
      // The glass block covers the bars l to r, up to the height h.
      const glass = (l, r, h) => { S.move('glass', (l + r) / 2, 0, 0); S.size('glass', r - l + .74, h * .34); };
      const clean = i => { S.show('glass', 0); H.forEach((_, j) => S.color(j === i ? 'now' : pile.includes(j) ? 'a' : j < i ? 'dim' : '', `h${j}`)); };
      const next = i => S.beat(3, 'Next bar', H[i] ? `Bar ${i} has the height ${b(H[i])}.` : `Now comes the bar with height ${b(0)}. It finishes everybody.`, () => { clean(i); S.pin({ i: `h${i}` }); });
      const put = i => { const n = pile.length; S.beat(9, 'Push', H[i] ? `Bar ${i} goes on the stack. It can still grow to the right.` : `The bar with height 0 goes on, too. Then the loop ends.`, [() => { clean(i); S.move(`k${i}`, i, H[i] * .34, 0); S.show(`k${i}`); }, () => { S.pile(`k${i}`, X, n); S.color('a', `h${i}`); }]); pile.push(i); };
      const push = (i, fresh, look) => { const top = pile.at(-1); S.step(); if (fresh) next(i); if (look) S.beat([4, 5], 'Compare', top < 0 ? `Only the −1 is there, so no bar is waiting.` : `The top is bar ${top} with height ${H[top]}. That’s lower than ${H[i]}, so it can go on waiting.`, top < 0 ? () => clean(i) : S.sum([[`h${i}`, 'now', H[i]], '>', [`h${top}`, 'a', H[top]]], { first: () => clean(i) }), .7); put(i); };
      const pop = (i, fresh) => {
        S.step(); if (fresh) next(i); const top = pile.pop(), left = pile.at(-1), tall = H[top], width = i - left - 1, area = tall * width, more = area > best, was = best; best = Math.max(best, area); const now = best;
        S.beat([4, 5], 'Compare', `The top is bar ${top} with height ${b(tall)}. ${H[i] === tall ? 'The new bar isn’t higher' : 'The new bar is lower'}, so bar ${top} is stopped here.`, S.sum([[`h${i}`, 'now', H[i]], H[i] === tall ? '==' : '<', [`h${top}`, 'a', tall]], { bad: 1, first: () => clean(i), then: () => S.color('bad', `h${top}`, `k${top}`) }));
        S.beat(6, 'Pop', `Take it off. ${c('tall')} is ${b(tall)}.`, () => { S.show(`k${top}`, 0); S.lift(`k${top}`, .6); glass(top, top, tall); S.show('glass'); });
        S.beat(7, 'Width', `The new top is ${left < 0 ? 'the −1' : `bar ${left}`}. Between it and bar ${i}, there’s room for ${i} − ${left < 0 ? '(−1)' : left} − 1 = ${b(width)} ${width > 1 ? 'bars' : 'bar'}.`, S.sum([[null, 'now', i], '−', [null, 'a', left < 0 ? '−1' : left], '−', 1, '=', width], { then: () => glass(left + 1, i - 1, tall) }), 1.2);
        S.beat(8, 'Area', `${tall} × ${width} = ${b(area)}. ${more ? 'That’s the best one so far.' : `The ${now} is still better.`}`, [...S.sum([[`h${top}`, 'a', tall], '×', width, '=', area]), ...S.sum([[null, 'now', area], more ? '>' : area === now ? '==' : '<', was], { quick: 1, bad: more ? 1 : area === now ? [] : 0, first: () => S.tray(`${c('best')} ${b(now)}`) })], .8);
      };
      S.step(); S.beat(1, 'Set up', `A ${b('−1')} lies at the bottom of the stack. It marks the left edge.`, () => S.show('base')); S.beat(2, 'Add a 0', `Behind the last bar comes one with height ${b(0)}. At the end, it finishes everybody who still waits.`, () => { S.show('h6'); S.now.mark.m6.o = 1; });
      push(0, 1, 1); pop(1, 1); push(1, 0, 1); push(2, 1, 1); push(3, 1, 1); pop(4, 1); pop(4); push(4); push(5, 1, 1); pop(6, 1); pop(6); pop(6); put(6);
      S.step(); S.beat(10, 'Return', `The best one covers the 5 and the 6, both with height 5: ${b(10)}. 🎉`, () => { S.hide(); H.forEach((_, j) => S.color(j === 2 || j === 3 ? 'done' : 'dim', `h${j}`)); glass(2, 3, 5); S.show('glass'); });
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
