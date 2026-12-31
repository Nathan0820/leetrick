// The stories of the pictures made of blocks (book/blocks.js), one for each page. The steps are the same as in classics.js, and in lessons.js for the tricks.
// S.beat(lines of code from 0, name of the move, what happens, what changes). A list of changes runs one after the other.
const STORIES = (() => {
  const c = t => `<code>${t}</code>`, b = t => `<b>${t}</b>`, m = v => `${v}`.replace('-', '−'), range = (a, z) => Array.from({ length: Math.max(0, z - a + 1) }, (_, i) => a + i), val = (n, v) => `<span>${c(n)} ${b(m(v))}</span>`;
  const name = ([a, z]) => `${a}–${z}`, same = (p, q) => name(p) === name(q);
  // An interval is a bar: the longer it takes, the longer the bar. Time goes to the right.
  const H = .92, bar = (S, id, [a, z], s, o = {}) => S.row([id], (a + z) / 2, s, { link: 0, w: z - a - .06, h: H, labels: [name([a, z])], ...o });
  const reach = (S, id, [a, z]) => { S.now.block[id].x = (a + z) / 2; S.size(id, z - a - .06, H); S.label(id, name([a, z])); };
  const hours = (S, a, z, s, by = 1) => { for (let t = a; t <= z; t += by) S.mark(`t${t}`, `${t}`, t, s); };
  // Many bars, one below the other. The rows go from the top to the bottom.
  const LOW = 1.75, UP = 1.04, lane = (r, n) => LOW + (n - 1 - r) * UP;
  const LINE = { slim: 1, tilt: 0, pad: 46, head: 6, pins: {} };

  return {
  // ---------- The basics ----------
  // Below, every hour has its own place. An hour that the room is in use gets a block.
  'basics': { ...LINE, cam: [.3, 8.7], high: 4.5, room: 285,
    set(S) {
      const A = this.A = [[6, 8], [1, 4], [3, 5]]; this.y = r => 1.5 + (2 - r) * .96; S.shelf('hours', .4, 8.6); hours(S, 1, 8, 0); A.forEach((p, i) => bar(S, `n${i}`, p, this.y(i), { h: .74 })); for (let t = 1; t < 8; t++) S.row([`u${t}`], t + .5, 0, { link: 0, w: .94, h: .5, o: 0, c: 'done', labels: [''] }); S.tray(`${val('total', 0)} ${val('end', 0)}`);
    },
    run(S) {
      const { A } = this, L = [1, 2, 0]; let total = 0, end = 0;
      S.step(); S.beat(1, 'Sort', `Every bar is a meeting, and time goes to the right. Sort them by their ${b('start')}.`, () => L.forEach((i, r) => S.move(`n${i}`, (A[i][0] + A[i][1]) / 2, this.y(r)))); S.beat(2, 'Start', `Below, we’ll note every hour that the room is ${b('in use')}. We haven’t counted anything yet.`);
      L.forEach((i, r) => {
        const [a, z] = A[i], id = `n${i}`, was = end, from = Math.max(a, was), n = z - from; S.step(); const look = () => { L.slice(0, r).forEach(j => S.color('dim', `n${j}`)); S.color('now', id); };
        S.beat([3, 4], 'New hours?', !r ? `The first meeting goes from ${b(a)} to ${b(z)}. We’ve counted nothing so far, so ${b('all of it')} is new.` : a < was ? `It ends at ${z}, so there’s something new. But we’ve already counted ${b(`until ${was}`)}. So only the part after ${was} counts.` : `This one begins at ${b(a)}, after the last end. So ${b('all of it')} is new.`, [look, ...S.sum([[id, 'now', z], '>', [null, 'a', was]], { quick: 1 })]);
        total += n; end = z; const [t, e] = [total, end]; S.beat([5, 6], `Add ${n}`, `From ${from} to ${z}, that’s ${b(n)} ${n > 1 ? 'hours' : 'hour'}. Now we’ve counted until ${b(z)}.`, [...S.sum([[null, 'now', z], '−', from, '=', n]), ...range(from, z - 1).map(h => () => S.show(`u${h}`)), () => S.tray(`${val('total', t)} ${val('end', e)}`)], .7);
      });
      S.step(); S.beat(7, 'Return', `The room is in use for ${b(6)} hours. We compared each meeting only with the ${b('last end')}. 🎉`, () => S.uncolor('n0', 'n1', 'n2'));
    } },

  // ---------- My Calendar III ----------
  'plus-one-minus-one': { ...LINE, cam: [.35, 12.65], high: 5.95, room: 300,
    set(S) {
      const w = .84; this.P = [[2, 4], [10, 12], [2, 8], [1, 3], [1, 2], [5, 11]]; this.L = [0, 0, 1, 2, 0, 2]; this.y = r => 3.38 + (2 - r) * .8;
      S.shelf('once', .4, 12.6, 0); S.shelf('change', .4, 12.6, 2.05); hours(S, 1, 12, 2.05); S.mark('at', 'at the same time', 6.5, 0);
      for (const t of range(1, 12)) { S.row([`c${t}`], t, 2.05, { link: 0, w, h: .6, o: 0, labels: [''] }); S.row([`r${t}`], t, 0, { link: 0, w, h: .5, o: 0, c: 'a', labels: [''] }); }
      this.P.forEach((p, i) => bar(S, `n${i}`, p, this.y(this.L[i]), { h: .66, o: 0, ...(S.narrow && p[1] - p[0] < 2 ? { labels: [''] } : {}) })); S.tray(`${val('most', 0)}`);
    },
    run(S) {
      const { P } = this, change = {}, sign = v => v > 0 ? `+${v}` : m(v), tone = v => v > 0 ? 'done' : 'b', T = range(1, 12); let most = 0;
      const put = (t, v) => () => { S.label(`c${t}`, sign(v)); S.show(`c${t}`); S.color('now', `c${t}`); };
      const plain = () => { const now = { ...change }; return () => { for (const t in now) S.color(tone(now[t]), `c${t}`); }; };
      S.step(); S.beat([1, 2], 'Two notes', `We only note ${b('changes')}: +1 where a booking begins, and −1 where it ends. Nothing in between.`);
      P.forEach(([a, z], i) => {
        S.step(); const calm = plain(), busy = change[a] !== undefined;
        change[a] = (change[a] ?? 0) + 1; const va = change[a]; const calm2 = plain();
        S.beat([4, 5], 'It begins', `The booking ${b(name([a, z]))}. At time ${b(a)}, one more comes in: ${b('+1')}.${busy ? ` So now it’s ${sign(va)} there.` : ''}`, [() => { for (const t of T) S.show(`r${t}`, 0); P.forEach((_, j) => S.uncolor(`n${j}`)); S.show(`n${i}`); S.color('now', `n${i}`); calm(); }, put(a, va)]);
        const met = change[z] !== undefined; change[z] = (change[z] ?? 0) - 1; const vz = change[z], calm3 = plain();
        S.beat(6, 'It ends', met ? `At time ${b(z)}, it goes out: ${b('−1')}. But two came in there, so ${b(sign(vz))} is left.` : `At time ${b(z)}, it goes out again: ${b('−1')}.`, [() => { calm2(); }, put(z, vz)]);
        S.step(); let running = 0; const K = Object.keys(change).map(Number).sort((p, q) => p - q), R = K.map(t => running += change[t]), top = Math.max(...R), at = K.filter((_, k) => R[k] === top), old = most; most = Math.max(most, top);
        S.beat([7, 8, 9], 'Add them up', `Go from left to right, and add up all the changes. That’s how many run ${b('at the same time')}.`, [() => { calm3(); S.uncolor(`n${i}`); }, ...K.map((t, k) => () => { if (k) S.color('a', `r${K[k - 1]}`); S.size(`r${t}`, .84, .5 + R[k] * .19); S.label(`r${t}`, R[k]); S.color('now', `r${t}`); S.show(`r${t}`); })], .5);
        const now = most;
        S.beat([10, 11], 'The most', `The highest one is ${b(top)}. ${now > old ? `That’s a new record!` : `So the most stays ${b(now)}.`}`, () => { S.color('a', `r${K.at(-1)}`); S.color(now > old ? 'done' : 'now', ...at.map(t => `r${t}`)); S.tray(val('most', now)); });
      });
      S.step(); S.beat(11, 'All answers', `After each booking, the most was ${b('1, 1, 2, 3, 3, 3')}. We never compared two bookings. 🎉`, () => { P.forEach((_, i) => S.uncolor(`n${i}`)); S.color('done', 'r2'); });
    } },

  // ---------- Count Days Without Meetings ----------
  'the-furthest-end': { ...LINE, cam: [.3, 10.7], high: 4.6, room: 285, pins: { end: ['down', 'lo'] }, pad: 74,
    set(S) {
      const A = this.A = [[8, 9], [2, 6], [3, 4]]; this.y = r => 1.4 + (2 - r) * .96; S.shelf('days', .4, 10.6, 0);
      S.row(range(1, 10).map(d => `d${d}`), 1, 0, { link: 0, w: .88, h: .66, labels: range(1, 10) });
      A.forEach(([a, z], i) => S.row([`n${i}`], (a + z) / 2, this.y(i), { link: 0, w: z - a + .88, h: .72, labels: [name([a, z])] })); S.tray(`${val('free', 0)} ${val('end', 0)}`);
    },
    run(S) {
      const { A } = this, order = [1, 2, 0]; let free = 0, end = 0; const tray = () => { const t = `${val('free', free)} ${val('end', end)}`; return () => S.tray(t); };
      S.step(); S.beat(0, 'The meetings', `10 days, and 3 meetings. On which days is there ${b('no meeting')}?`);
      S.beat([1, 2], 'Sort', `Sort the meetings by their ${b('start')}. We remember the ${b('furthest end')} so far. At first, that’s 0.`, () => order.forEach((i, r) => S.move(`n${i}`, (A[i][0] + A[i][1]) / 2, this.y(r))));
      order.forEach((i, r) => {
        const [a, z] = A[i], id = `n${i}`, hole = a - end - 1, was = end, days = range(end + 1, a - 1); S.step(); free += Math.max(0, hole); const t = tray();
        S.beat([2, 3], hole > 0 ? 'A hole' : 'No hole', hole > 0 ? `This meeting begins on day ${b(a)}, and before it, we were busy until day ${b(was)}. So day ${b(days.join(', '))} is free.` : `This one begins on day ${b(a)}, but we’re busy until day ${b(was)} anyway. A minus counts as 0: ${b('no hole')}.`,
          [() => { if (r) S.color('dim', `n${order[r - 1]}`); S.color('now', id); }, ...S.sum([[id, 'now', a], '−', [null, 'a', was], '−', 1, '=', m(hole)]), () => { if (hole > 0) S.color('done', ...days.map(d => `d${d}`)); t(); }]);
        end = Math.max(end, z); const e = end, u = tray();
        S.beat(4, z > was ? 'New end' : 'Same end', z > was ? `It goes until day ${b(z)}. So that’s the furthest end now.` : `It ends on day ${z}, but the first one goes until day ${b(was)}. So the furthest end ${b('stays')}.`, [...S.sum([[id, 'now', z], z > was ? '>' : '<', [null, 'a', was]], { bad: z > was ? 1 : 0 }), () => { S.color('a', ...range(a, e).map(d => `d${d}`)); S.pin({ end: `d${e}` }); u(); }]);
      });
      S.step(); S.beat(5, 'The last days', `After the furthest end, ${b('day 10')} is left. That one is free, too.`, [() => S.color('dim', 'n0'), ...S.sum([10, '−', [null, 'a', 9], '=', 1]), () => { S.color('done', 'd10'); free = 3; S.tray(`${val('free', 3)} ${val('end', 9)}`); }]);
      S.beat(5, 'Return', `So ${b(3)} days are free: 1, 7 and 10. 🎉`, () => { S.hide(); S.uncolor('n0', 'n1', 'n2'); S.color('done', 'd1', 'd7', 'd10'); });
    } },

  // ---------- Merge Intervals ----------
  'lc-56': { ...LINE, cam: [.3, 13.7], high: 6.2, room: 285, ran: { 6: '7|2' },
    set(S) { const A = this.A = [[8, 10], [1, 4], [2, 6], [9, 13]]; S.shelf('result', .4, 13.6); hours(S, 1, 13, 0); A.forEach((p, i) => bar(S, `n${i}`, p, lane(i, 4))); S.tray('one bar for every interval'); },
    run(S) {
      const { A } = this, order = [1, 2, 0, 3], tray = p => S.tray(`${val('start', p[0])} ${val('end', p[1])}`); let last, R;
      S.step(); S.beat([], 'As they come', `Every bar is one interval, and time goes to the right. ${b('Bars that overlap')} have to become one.`);
      S.step(); S.beat([1, 2], 'Sort', `Sort them by their ${b('start')}. Now bars that overlap are neighbors.`, () => order.forEach((i, r) => S.move(`n${i}`, (A[i][0] + A[i][1]) / 2, lane(r, 4))));
      order.forEach((i, r) => {
        const p = A[i], id = `n${i}`, x = (p[0] + p[1]) / 2; S.step();
        if (!r) S.beat(3, 'Overlap?', `The first one is ${b(name(p))}. The result is still ${b('empty')}, so there’s nothing to overlap.`, () => { S.color('now', id); tray(p); });
        const hit = r && p[0] <= R[1]; if (r) S.beat([2, 3], 'Overlap?', hit ? `The next one begins at ${b(p[0])}, and the last bar ends at ${b(R[1])}. So ${b('they overlap')}.` : `The next one begins at ${b(p[0])}, but the last bar already ended at ${b(R[1])}. ${b('No overlap')}.`, [() => { S.color('now', id); S.color('a', last); tray(p); }, ...S.sum([[id, 'now', p[0]], hit ? '<' : '>', [last, 'a', R[1]]]), ...(hit ? [() => S.move(id, x, 0, H)] : [])]);
        if (hit) { const end = Math.max(R[1], p[1]), old = R[1]; R = [R[0], end]; S.beat(4, 'Melt', `Melt them into one bar. It ends at the ${b('later')} end: ${old} or ${p[1]}, so at ${b(end)}.`, [...S.sum([[last, 'a', old], old < p[1] ? '<' : '>', [id, 'now', p[1]]], { bad: old < p[1] ? 0 : 1 }), () => { S.show(id, 0); reach(S, last, R); S.color('done', last); }]); }
        else { S.beat(6, 'New bar', r ? `So it’s a ${b('new bar')} in the result.` : `So put it into the result.`, () => { S.move(id, x, 0); S.color('done', id); if (last) S.color('done', last); }); last = id; R = p; }
      });
      S.step(); S.beat(7, 'Return', `Two bars are left: ${b('1–6')} and ${b('8–13')}. 🎉`);
    } },
  'lc-56/wrong': { ...LINE, cam: [.3, 9.7], high: 5.2, room: 285,
    set(S) { const A = this.A = [[2, 4], [1, 9], [6, 8]]; S.shelf('result', .4, 9.6); hours(S, 1, 9, 0); bar(S, 'lost', [4, 9], 0, { o: 0, c: 'glass' }); S.label('lost', 'lost'); A.forEach((p, i) => bar(S, `n${i}`, p, lane(i, 3))); S.tray('one bar for every interval'); },
    run(S) {
      const { A } = this, order = [1, 0, 2], mid = p => (p[0] + p[1]) / 2, tray = p => S.tray(`${val('start', p[0])} ${val('end', p[1])}`), next = (i, d) => () => { S.color('now', `n${i}`); S.color(d, 'n1'); tray(A[i]); }, over = i => () => S.move(`n${i}`, mid(A[i]), 0, H);
      S.step(); S.beat([1, 2], 'Sort', `Sort them by their ${b('start')}, just like in the better way.`, () => order.forEach((i, r) => S.move(`n${i}`, mid(A[i]), lane(r, 3))));
      S.step(); S.beat(3, 'Overlap?', `The first one is ${b('1–9')}. The result is still ${b('empty')}, so there’s nothing to overlap.`, () => { S.color('now', 'n1'); tray(A[1]); }); S.beat(6, 'New bar', 'So put it into the result.', () => { S.move('n1', 5, 0); S.color('done', 'n1'); });
      S.step(); S.beat([2, 3], 'Overlap?', `The next one begins at ${b(2)}, and the last bar ends at ${b(9)}. So ${b('they overlap')}.`, [next(0, 'a'), ...S.sum([['n0', 'now', 2], '<', ['n1', 'a', 9]]), over(0)]);
      S.beat(4, 'Melt', `Here’s the mistake: the code takes the ${b('new end')}, the 4. So the bar shrinks from 9 to 4!`, [() => S.color('bad', 'n1'), () => { S.show('n0', 0); reach(S, 'n1', [1, 4]); S.show('lost'); }]);
      S.step(); S.beat([2, 3], 'Overlap?', `The next one begins at ${b(6)}, but the bar ends at ${b(4)} now. So the code thinks there’s ${b('no overlap')}.`, [() => { S.show('lost', 0); }, next(2, 'a'), ...S.sum([['n2', 'now', 6], '>', ['n1', 'a', 4]])]);
      S.beat(6, 'New bar', `So the 6–8 becomes a ${b('new bar')}. But it was ${b('inside')} the big one!`, () => { S.move('n2', 7, 0); S.color('bad', 'n2', 'n1'); });
      S.step(); S.beat(7, 'Return', `The code returns ${b('1–4')} and ${b('6–8')}. But the right answer is one bar, ${b('1–9')}. There was no error. 💥`, S.sum([[null, 'bad', '2 bars'], '≠', [null, 'done', '1 bar']], { first: () => S.tray(`<span>returned ${b('1–4, 6–8')}</span> <span>right answer ${b('1–9')}</span>`) }));
      S.step(); S.beat([], 'Rewind', `Let’s go back. The big bar still ends at ${b(9)}, and the 2–4 comes.`, () => { reach(S, 'n1', A[1]); S.color('a', 'n1'); S.show('n0'); S.move('n0', 3, 0, H); S.color('now', 'n0'); S.move('n2', 7, lane(2, 3)); S.color('', 'n2'); tray(A[0]); });
      S.beat([], 'Later end', `Which end is ${b('later')}: 9 or 4? The 9. So the bar stays as long as it is.`, [...S.sum([['n1', 'a', 9], '>', ['n0', 'now', 4]], { bad: 1 }), () => { S.show('n0', 0); S.color('done', 'n1'); }]);
      S.step(); S.beat([], 'Overlap?', `The 6–8 begins at ${b(6)}, and the bar ends at ${b(9)}. Now the code sees that ${b('they overlap')}.`, [next(2, 'a'), ...S.sum([['n2', 'now', 6], '<', ['n1', 'a', 9]]), over(2)]);
      S.beat([], 'Later end', `The 9 is later than the 8 too. So only ${b('one bar')} is left: ${b('1–9')}. 🎉`, [...S.sum([['n1', 'a', 9], '>', ['n2', 'now', 8]], { bad: 1 }), () => { S.show('n2', 0); S.color('done', 'n1'); }]);
    } },

  // ---------- Insert Interval ----------
  'lc-57': { ...LINE, cam: [.3, 14.7], high: 4.6, room: 260,
    set(S) { const A = this.A = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 14]]; S.shelf('old', .4, 14.6, 1.75); S.shelf('result', .4, 14.6); hours(S, 1, 14, 0); A.forEach((p, i) => bar(S, `n${i}`, p, 1.75)); bar(S, 'new', [4, 8], 3.2, { c: 'b' }); S.tray(`${val('new_start', 4)} ${val('new_end', 8)}`); },
    run(S) {
      const { A } = this; let N = [4, 8]; const mid = p => (p[0] + p[1]) / 2, tray = () => S.tray(`${val('new_start', N[0])} ${val('new_end', N[1])}`);
      S.step(); S.beat([1, 2], 'Start', `The pink bar ${b('4–8')} is new. The others are sorted, and they don’t overlap. The result comes below.`, () => tray());
      A.forEach((p, i) => {
        const id = `n${i}`; S.step();
        if (p[1] < N[0]) { S.beat([3, 4], 'Over before?', `${b(name(p))} ends at ${p[1]}, ${b('before')} the new one begins at ${N[0]}. They don’t touch.`, S.sum([[id, 'now', p[1]], '<', ['new', 'b', N[0]]], { first: () => S.color('now', id) })); S.beat(5, 'Copy', `So it stays as it is.`, () => { S.move(id, mid(p), 0); S.color('done', id); }); }
        else if (p[0] > N[1]) { const E = [...N]; S.beat([3, 4, 6], 'After it?', `${b(name(p))} begins at ${p[0]}, ${b('after')} the new one ends at ${E[1]}. They don’t touch.`, S.sum([[id, 'now', p[0]], '>', ['new', 'b', E[1]]], { first: () => S.color('now', id) })); S.beat(7, 'Copy', `So it stays as it is, too.`, () => { S.move(id, mid(p), 0); S.color('done', id); }); }
        else { const old = N; N = [Math.min(N[0], p[0]), Math.max(N[1], p[1])]; const E = N; S.beat([3, 4, 6], 'Touch?', `${b(name(p))} isn’t over before ${old[0]}, and it doesn’t begin after ${old[1]}. So ${b('they touch')}.`, [...S.sum([[id, 'now', p[1]], p[1] === old[0] ? '==' : '>', ['new', 'b', old[0]], 'and', [id, 'now', p[0]], p[0] === old[1] ? '==' : '<', ['new', 'b', old[1]]], { first: () => S.color('now', id) }), () => S.move(id, mid(p), 3.2, H)]); S.beat([9, 10], 'Melt', same(old, E) ? `It lies fully inside the new bar. So the new bar stays ${b(name(E))}.` : `Take the earlier start and the later end. So the new bar grows to ${b(name(E))}.`, () => { S.show(id, 0); reach(S, 'new', E); S.tray(`${val('new_start', E[0])} ${val('new_end', E[1])}`); }); }
      });
      S.step(); S.beat(11, 'Return', `Now the new bar goes between the others. Three old bars melted into it. 🎉`, () => { S.move('new', mid(N), 0); S.color('done', 'new'); });
    } },

  // ---------- Meeting Rooms ----------
  'lc-252': { ...LINE, cam: [7.3, 18.7], high: 6.1, room: 285, ran: { 2: '3|2' },
    set(S) { const A = this.A = [[13, 15], [8, 10], [9, 12], [16, 18]]; S.shelf('day', 7.4, 18.6); hours(S, 8, 18, 0); A.forEach((p, i) => bar(S, `n${i}`, p, lane(i, 4))); S.put('both', 9.5, 0, { w: 1, h: 2 * H + .12, o: 0, c: 'window', label: '' }); S.tray('one person, four meetings'); },
    run(S) {
      const { A } = this, order = [1, 2, 0, 3], mid = p => (p[0] + p[1]) / 2;
      S.step(); S.beat([], 'As they come', `Every bar is a meeting. Can ${b('one person')} go to all of them?`);
      S.step(); S.beat(1, 'Sort', `Sort them by their ${b('start')}. Now it’s enough to compare neighbors.`, () => order.forEach((i, r) => S.move(`n${i}`, mid(A[i]), lane(r, 4))));
      S.step(); S.beat([2, 3], 'The first one', `The first meeting goes from ${b(8)} to ${b(10)}. Put it into the day. When does the next one begin?`, [() => { S.color('a', 'n1'); S.move('n1', 9, 0); }, () => S.color('now', 'n2')]);
      S.step(); S.beat(3, 'Overlap?', `It begins at ${b(9)}. But the first one ends at ${b(10)}. From 9 to 10, there would be ${b('two meetings')}.`, [...S.sum([['n2', 'now', 9], '<', ['n1', 'a', 10]], { bad: 0 }), () => S.move('n2', 10.5, 0, H), () => { S.show('both'); S.color('bad', 'n2'); }]);
      S.beat(4, 'Return', `Nobody can be in two meetings. So the answer is ${b('False')}. 🎉`, () => { S.color('dim', 'n0', 'n3'); });
    } },

  // ---------- Meeting Rooms II ----------
  'lc-253': { ...LINE, cam: [-.6, 9.6], high: 6.75, room: 330,
    set(S) {
      const A = this.A = [[0, 6], [1, 3], [2, 5], [5, 8], [7, 9]]; S.shelf('time', -.5, 9.5, 1.95); S.shelf('rooms', -.5, 9.5); hours(S, 0, 9, 1.95); A.forEach((p, i) => S.row([`n${i}`], (p[0] + p[1]) / 2, 1.95 + (4 - i) * .84, { link: 0, w: p[1] - p[0] - .06, h: .72, labels: [name(p)] }));
      A.forEach((_, i) => { S.now.block[`n${i}`].over = 1; }); range(0, 2).forEach(k => S.row([`r${k}`], 1.5 + k * 3, 0, { link: 0, o: 0, w: 2.7, h: .72, labels: [`room ${k + 1}`] })); S.put('line', 0, 0, { s: 1.95, w: .1, h: 4.3, d: .2, o: 0, c: 'window' }); S.tray(`${val('running', 0)} ${val('rooms', 0)}`);
    },
    run(S) {
      const { A } = this; let running = 0, rooms = 0;
      S.step(); S.beat([1, 2, 3], 'Moments', `Every meeting gives two moments. It ${b('begins')}: one more is running (+1). It ${b('ends')}: one less (−1).`); S.beat(4, 'Start', `Now walk through the day, from moment to moment. Nothing is running yet.`, () => S.show('line'), .7);
      for (const t of [0, 1, 2, 3, 5, 6, 7, 8, 9]) {
        const out = A.map((p, i) => i).filter(i => A[i][1] === t), into = A.map((p, i) => i).filter(i => A[i][0] === t); S.step();
        out.forEach(i => { running--; const k = running, w = rooms; S.beat([5, 6, 7], 'One ends', `At ${b(t)}, the meeting ${b(name(A[i]))} is over. So a room is free again.`, S.sum([k + 1, '−', 1, '=', k], { first: () => { S.now.block.line.x = t; S.color('dim', `n${i}`); range(0, 2).forEach(q => S.color(q < k ? 'now' : '', `r${q}`)); S.tray(`${val('running', k)} ${val('rooms', w)}`); } })); });
        into.forEach(i => { running++; const more = running > rooms; rooms = Math.max(rooms, running); const k = running, w = rooms; S.beat([5, 6, 7], 'One begins', `At ${b(t)}, the meeting ${b(name(A[i]))} begins. ${more ? `Every room is taken, so we need ${b(k === 1 ? 'a room' : 'one more')}.` : `There’s a ${b('free room')} for it.`}`, [...S.sum([k - 1, '+', 1, '=', k], { first: () => { S.now.block.line.x = t; S.color('now', `n${i}`); } }), () => { if (more) S.show(`r${k - 1}`); range(0, 2).forEach(q => S.color(q < k ? 'now' : '', `r${q}`)); S.tray(`${val('running', k)} ${val('rooms', w)}`); }]); });
      }
      S.step(); S.beat(8, 'Return', `We need ${b(3)} rooms, because at 2 o’clock, three meetings are running at once. 🎉`, () => { S.now.block.line.x = 2; S.uncolor(); S.color('window', 'line'); S.color('done', 'r0', 'r1', 'r2'); S.color('now', 'n0', 'n1', 'n2'); });
    } },

  // ---------- Non-overlapping Intervals ----------
  'lc-435': { ...LINE, cam: [.3, 9.7], high: 6.35, room: 320,
    set(S) { const A = this.A = [[1, 5], [2, 4], [4, 6], [5, 9], [7, 8]]; S.shelf('keep', .4, 9.6); hours(S, 1, 9, 0); A.forEach((p, i) => S.row([`n${i}`], (p[0] + p[1]) / 2, 1.6 + (4 - i) * .84, { link: 0, w: p[1] - p[0] - .06, h: .72, labels: [name(p)] })); S.put('line', 1, 0, { w: .1, h: 5.7, d: .2, o: 0, c: 'window' }); S.tray(`${val('removed', 0)} ${val('last_end', '-∞')}`); },
    run(S) {
      const { A } = this, order = [1, 0, 2, 4, 3], mid = p => (p[0] + p[1]) / 2; let end = null, removed = 0, kept = null;
      S.step(); S.beat(1, 'Sort', `Sort them by their ${b('end')}. Whoever ends first leaves the most room for the others.`, () => order.forEach((i, r) => S.move(`n${i}`, mid(A[i]), 1.6 + (4 - r) * .84))); S.beat(2, 'Start', `Nothing is removed yet, and nothing is kept.`, null, .5);
      const say = { 1: `It ends first, so we ${b('keep')} it.`, 2: `So we ${b('keep')} it.`, 4: `So we ${b('keep')} it.` };
      order.forEach(i => {
        const p = A[i], id = `n${i}`, ok = end === null || p[0] >= end, was = end; S.step();
        S.beat([3, 4], 'Does it fit?', was === null ? `${b(name(p))} is the first one. There’s nothing before it.` : ok ? `${b(name(p))} begins at ${p[0]}. The last one we kept is over at ${was}. ${b('It fits.')}` : `${b(name(p))} begins at ${p[0]}, but the last one we kept ends at ${was}. ${b('They overlap.')}`, was === null ? () => S.color('now', id) : S.sum([[id, 'now', p[0]], p[0] > was ? '>' : p[0] === was ? '==' : '<', [kept, 'a', was]], { bad: ok ? [] : 0, first: () => S.color('now', id) }));
        if (ok) { end = p[1]; kept = id; const k = removed; S.beat(5, 'Keep it', `${say[i]} From now on, the next one mustn’t begin before ${b(p[1])}.`, [() => { S.move(id, mid(p), 0); S.color('done', id); }, () => { S.show('line'); S.now.block.line.x = p[1]; S.tray(`${val('removed', k)} ${val('last_end', p[1])}`); }]); }
        else { removed++; const k = removed; S.beat(7, 'Remove it', `One of the two has to go. This one ends ${b('later')}, so it’s the worse one.`, () => { S.color('bad', id); S.tray(`${val('removed', k)} ${val('last_end', was)}`); }); }
      });
      S.step(); S.beat(8, 'Return', `We remove ${b(2)} and keep 3. Now nothing overlaps anymore. 🎉`, () => { S.show('line', 0); S.show('n0', 0); S.show('n3', 0); });
    } },
  'lc-435/wrong': { ...LINE, cam: [.3, 9.7], high: 5.5, room: 320,
    set(S) { const A = this.A = [[2, 4], [1, 9], [6, 8], [4, 6]]; S.shelf('keep', .4, 9.6); hours(S, 1, 9, 0); A.forEach((p, i) => S.row([`n${i}`], (p[0] + p[1]) / 2, 1.6 + (3 - i) * .84, { link: 0, w: p[1] - p[0] - .06, h: .72, labels: [name(p)] })); S.put('line', 1, 0, { w: .1, h: 4.9, d: .2, o: 0, c: 'window' }); S.tray(`${val('removed', 0)} ${val('last_end', '-∞')}`); },
    run(S) {
      const { A } = this, mid = p => (p[0] + p[1]) / 2, sort = order => order.forEach((i, r) => { S.move(`n${i}`, mid(A[i]), 1.6 + (3 - r) * .84); S.color('', `n${i}`); }), tray = (k, e) => S.tray(`${val('removed', k)} ${val('last_end', e)}`);
      const keep = (i, k) => [() => { S.move(`n${i}`, mid(A[i]), 0); S.color('done', `n${i}`); }, () => { S.show('line'); S.now.block.line.x = A[i][1]; tray(k, A[i][1]); }], ask = (i, last, ok) => S.sum([[`n${i}`, 'now', A[i][0]], ok ? (A[i][0] === A[last][1] ? '==' : '>') : '<', [`n${last}`, 'a', A[last][1]]], { bad: ok ? [] : 0, first: () => S.color('now', `n${i}`) });
      S.step(); S.beat(1, 'Sort', `Here’s the mistake: this code sorts by the ${b('start')}. So the long 1–9 comes first.`, () => sort([1, 0, 3, 2])); S.beat(2, 'Start', 'Nothing is removed yet, and nothing is kept.', null, .5);
      S.step(); S.beat([3, 4], 'Does it fit?', `${b('1–9')} is the first one. There’s nothing before it.`, () => S.color('now', 'n1')); S.beat(5, 'Keep it', `So we ${b('keep')} it. From now on, the next one mustn’t begin before ${b(9)}.`, keep(1, 0));
      S.step(); S.beat([3, 4], 'Does it fit?', `${b('2–4')} begins at 2, but the 1–9 ends at 9. ${b('They overlap.')}`, ask(0, 1)); S.beat(7, 'Remove it', `So the 2–4 has to go, although it’s ${b('short')}.`, () => { S.color('bad', 'n0'); tray(1, 9); });
      S.step(); S.beat([3, 4, 7], 'Remove 4–6', `${b('4–6')} begins at 4. That’s before 9 too, so it has to go.`, [...ask(3, 1), () => { S.color('bad', 'n3'); tray(2, 9); }]); S.beat([3, 4, 7], 'Remove 6–8', `${b('6–8')} begins at 6. That’s before 9 again, so it has to go as well.`, [...ask(2, 1), () => { S.color('bad', 'n2'); tray(3, 9); }]);
      S.step(); S.beat(8, 'Return', `The code removes ${b(3)}, and only the 1–9 is left. But it’s enough to remove ${b(1)}. There was no error. 💥`, S.sum([[null, 'bad', 3], '≠', [null, 'done', 1]], { first: () => S.tray(`<span>returned ${b(3)}</span> <span>right answer ${b(1)}</span>`) }));
      S.step(); S.beat([], 'Rewind', `Let’s begin again, and sort by the ${b('end')}. Now the long one comes last.`, () => { S.show('line', 0); sort([0, 3, 2, 1]); tray(0, '-∞'); });
      S.step(); S.beat([], 'Keep 2–4', `${b('2–4')} ends first. So it leaves the ${b('most room')} for the others.`, [() => S.color('now', 'n0'), ...keep(0, 0)]);
      S.beat([], 'Two more fit', `${b('4–6')} begins when the 2–4 is over, and ${b('6–8')} begins when the 4–6 is over. So both stay.`, [...ask(3, 0, 1), ...keep(3, 0), ...ask(2, 3, 1), ...keep(2, 0)]);
      S.beat([], 'Remove one', `Only the long ${b('1–9')} doesn’t fit. We remove ${b(1)} and keep 3. 🎉`, [...ask(1, 2), () => { S.color('bad', 'n1'); tray(1, 8); }]);
    } },

  // ---------- Minimum Interval to Include Each Query ----------
  'lc-1851': { ...LINE, cam: [.1, 6.8], high: 4.75, room: 325, subs: 1,
    set(S) {
      const A = this.A = [[1, 4], [2, 4], [3, 6], [4, 4]]; S.shelf('time', .35, 6.65, 1.6); S.shelf('heap', .35, 6.65); hours(S, 1, 6, 1.6); A.forEach(([a, z], i) => { S.row([`n${i}`], (a + z) / 2, 1.6 + (3 - i) * .6, { link: 0, w: z - a + .92, h: .5, labels: [name([a, z])] }); S.row([`k${i}`], 1 + i * 1.3, 0, { link: 0, o: 0, w: 1.15, h: .74, labels: [z - a + 1] }); S.label(`k${i}`, `${z - a + 1} long`, `to ${z}`); });
      S.put('line', 2, 0, { s: 1.6, w: .98, h: 2.5, d: .75, o: 0, c: 'window' }); S.mark('heap', 'heap: the shortest is in front', 3.5); S.tray('questions: 5, 2, 4');
    },
    run(S) {
      const { A } = this, len = i => A[i][1] - A[i][0] + 1, got = []; let H = []; const tray = q => S.tray(`${val('query', q)} <span>answers: ${b(got.length ? got.join(', ') : '–')}</span>`);
      const lay = () => { H.sort((p, q) => len(p) - len(q) || A[p][1] - A[q][1]); H.forEach((i, r) => S.move(`k${i}`, 1.05 + r * 1.44, 0)); };
      S.step(); S.beat([1, 2, 3], 'Sort', `Sort the intervals by their start. We answer the questions from small to large: ${b('2, 4, 5')}.`, () => { S.show('line'); tray(2); });
      let opened = 0; const steps = { 2: 1, 4: 1, 5: 1 };
      for (const q of [2, 4, 5]) {
        const fresh = []; while (opened < 4 && A[opened][0] <= q) fresh.push(opened++); S.step();
        if (q > 2) S.beat(3, 'Next question', `Now the question is ${b(q)}: which is the shortest bar over the ${q}?`, () => { S.now.block.line.x = q; tray(q); S.color('', ...H.map(i => `k${i}`)); }, .8);
        if (fresh.length) S.beat([4, 5, 6, 7, 8], 'Into the heap', `${b(fresh.map(i => name(A[i])).join(' and '))} ${fresh.length > 1 ? 'have' : 'has'} begun by now. So they go into the heap, with their ${b('length')} and their end.`, fresh.map(i => () => { S.color('a', `n${i}`); H.push(i); lay(); S.show(`k${i}`); }));
        else S.beat([4, 5], 'Into the heap?', `All the bars are already in. ${b('No new one')}.`, null, .5);
        const over = H.filter(i => A[i][1] < q); if (over.length) { S.step(); S.beat([9, 10], 'It’s over', `In front, there are three bars that end at 4. That’s ${b('before the 5')}. So throw them out.`, over.flatMap(i => [...S.sum([[`k${i}`, 'a', A[i][1]], '<', [null, 'now', q]], { bad: 0, quick: 1 }), () => { S.color('dim', `n${i}`); H = H.filter(j => j !== i); S.show(`k${i}`, 0); lay(); }]), .9); }
        S.step(); S.beat([9, 11], 'The shortest', `In front is the bar ${b(name(A[H.sort((p, r) => len(p) - len(r) || A[p][1] - A[r][1])[0]]))}, and it isn’t over yet. So the answer is ${b(len(H[0]))}.`, [...S.sum([[`k${H[0]}`, 'a', A[H[0]][1]], '≥', [null, 'now', q]], { quick: 1 }), () => { const top = H[0]; S.color('done', `k${top}`); got.push(`${q} → ${len(top)}`); tray(q); }]); void steps;
      }
      S.step(); S.beat(12, 'Return', `At the end, give the answers in the old order 5, 2, 4: ${b('4, 3, 1')}. 🎉`, () => { S.show('line', 0); });
    } },
  };
})();
if (typeof module !== 'undefined') module.exports = { STORIES };
