// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, up = v => ['up', v];
  return {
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

  // ---------- Generate Parentheses ----------
  'lc-22': { cam: [-.35, 7.85], high: 2.6, tilt: .08, slim: 1, pad: 40, pins: {},
    set(S) {
      S.shelf('text', -.5, 5.65); S.shelf('result', 6.2, 8.3); for (let i = 0; i < 6; i++) { S.row([`o${i}`], i, 0, { o: 0, c: 'a', labels: ['('] }); S.row([`z${i}`], i, 0, { o: 0, c: 'b', labels: [')'] }); }
      S.row(['r0', 'r1', 'r2', 'r3', 'r4'], 7.15, 0, { link: 0, o: 0, w: 1.6, h: .5, c: 'done', labels: ['((()))', '(()())', '(())()', '()(())', '()()()'] }); for (let i = 0; i < 5; i++) S.move(`r${i}`, 7.15, i * .5);
      S.mark('text', 'text', 2.5); S.mark('result', 'result', 7.2); S.tray(`${c('opened')} ${b(0)} ${c('closed')} ${b(0)}`);
    },
    run(S) {
      let text = '', found = 0; const words = ['((()))', '(()())', '(())()', '()(())', '()()()'], count = x => [...text].filter(y => y === x).length, id = (x, i) => (x === '(' ? 'o' : 'z') + i, tray = () => S.tray(`${c('opened')} ${b(count('('))} ${c('closed')} ${b(count(')'))}`);
      const put = x => () => { S.show(id(x, text.length)); S.lift(id(x, text.length), 0); text += x; tray(); }, off = () => { const i = text.length - 1; S.show(id(text[i], i), 0); S.lift(id(text[i], i), .6); text = text.slice(0, -1); tray(); };
      const open = () => { S.step(); S.beat([6, 7, 8], 'Put “(”', `${count('(')} of 3 are open, so we may still open one. Put it ${b('at the end')}.`, S.sum([[null, 'a', count('(')], '<', 3], { then: put('(') })); };
      const close = () => { S.step(); S.beat([10, 11, 12], 'Put “)”', `No open ones are left to take. ${count('(')} are open and ${count(')')} ${count(')') === 1 ? 'is' : 'are'} closed, so we may ${b('close one')}.`, S.sum([[null, 'b', count(')')], '<', [null, 'a', count('(')]], { then: put(')') })); };
      const full = () => { const r = `r${found}`, w = words[found++]; S.beat([3, 4, 5], 'Write it down', `All 6 places are full: ${b(w)}. That’s way number ${found}.`, () => { S.show(r); }); };
      const back = k => { const next = words[found], n = text.length - k; S.step(); S.beat([9, 13], 'Go back', `That way is finished. Take off the last ${b(n)}, always from the end, until there’s another choice.`, Array(n).fill(off), .7); S.beat([10, 11], 'Put “)”', `At place ${k + 1}, we already tried “(”. So now it’s ${b('“)”')}.`, put(')'));
        S.step(); S.beat([6, 7, 8, 10, 11, 12], 'Fill it up', `Go on like before: open while we can, and then close.`, [...next.slice(k + 1)].map(put), .8); full(); };
      S.step(); S.beat(1, 'Start', `Three pairs, so six places. ${c('text')} works like a stack that lies on its side: only the ${b('last')} one can go.`); S.beat([2, 14], 'Build', `Nothing is open, and nothing is closed yet.`, null, .5);
      open(); open(); open(); close(); close(); close(); S.step(); full(); back(2); back(3); back(1); back(3);
      S.step(); S.beat([9, 13], 'Go back', `Take everything off. At the first place, “)” isn’t allowed, because nothing is open.`, Array(6).fill(off), .6); S.beat(15, 'Return', `Every way was tried once. There are ${b(5)}. 🎉`);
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
  'lc-853': { cam: [-.35, 7.55], high: 2.65, tilt: .08, slim: 1, pad: 46, pins: {},
    set(S) {
      S.shelf('road', -.5, 7.85, 2.05); S.shelf('groups', -.5, 7.85); [10, 8, 5, 3, 0].forEach((p, i) => { S.row([`c${i}`], p * .6, 2.05, { labels: [p] }); }); S.row(['goal'], 7.2, 2.05, { c: 'dummy', labels: ['🏁'] });
      S.mark('road', 'position at the start', 3, 2.05); S.mark('goal', '12', 7.2, 2.05); [1, 2, 3].forEach((n, i) => { S.mark(`g${n}`, `group ${n}`, .9 + i * 2.6); S.now.mark[`g${n}`].o = 0; }); S.tray(`Five cars drive to ${b(12)}`);
    },
    run(S) {
      const cars = [[10, 2], [8, 4], [5, 1], [3, 3], [0, 1]], X = n => .9 + (n - 1) * 2.6; let fleets = 0, slowest = 0, inside = 0, front = '';
      const tray = () => S.tray(`${c('fleets')} ${b(fleets)} ${c('slowest')} ${b(slowest)}`), hours = t => t === 1 ? '1 hour' : `${t} hours`;
      S.step(); S.beat(1, 'Sort', `Begin with the car that’s ${b('closest to the goal')}. Nobody can overtake, so only the cars in front matter.`, () => S.color('now', 'c0')); S.beat(2, 'Start at 0', `There’s no group yet.`, tray, .5);
      cars.forEach(([p, v], i) => {
        const id = `c${i}`, t = (12 - p) / v, later = t > slowest, old = slowest; S.step(); S.beat(3, 'Next car', `The car at ${b(p)} drives with speed ${b(v)}.`, () => { S.color('now', id); S.lift(id); });
        S.beat(4, 'Its time', `(12 − ${p}) / ${v} = ${b(t)}. On an empty road, it needs ${b(hours(t))}.`, [...S.sum([[null, 'dummy', 12], '−', [id, 'now', p], '=', 12 - p]), ...S.sum([[null, 'now', 12 - p], '/', v, '=', t], { to: id, then: () => S.label(id, `${t}h`) })]);
        if (later) {
          const head = front; fleets++; slowest = t; inside = 0; front = id; const n = fleets, s = slowest; S.beat(5, 'Later?', old ? `Yes, ${t} is more than ${old}. It ${b('never catches up')} with the group in front.` : `Yes, there’s nobody in front of it.`, old ? S.sum([[id, 'now', t], '>', [head, 'a', old]]) : null, .7);
          S.beat([6, 7], 'New group', `So it begins ${b(`group ${n}`)}, and ${c('slowest')} is ${b(s)} now.`, () => { S.now.mark[`g${n}`].o = 1; S.pile(id, X(n), 0); S.color('a', id); S.tray(`${c('fleets')} ${b(n)} ${c('slowest')} ${b(s)}`); });
        } else { inside++; const n = fleets, k = inside; S.beat(5, 'Later?', `No, ${t} isn’t more than ${old}. So it catches up and joins ${b(`group ${n}`)}. They arrive together, after ${hours(old)}.`, S.sum([[id, 'now', t], t === old ? '==' : '<', [front, 'a', old]], { then: () => { S.pile(id, X(n), k); S.color('dim', id); } })); }
      });
      S.step(); S.beat(8, 'Return', `${b(3)} groups arrive. The car at the bottom of each pile is the slow one in front. 🎉`, () => S.color('done', 'c0', 'c2', 'c4'));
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
