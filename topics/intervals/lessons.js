// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0];
const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------- small parts ----------
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;
const chips = (list, none = 'Nothing yet') => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : `<em>${none}</em>`}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

// ---------- drawings ----------
// bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, bars, room = 0, max = 60 } = {}) {
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
const lab = s => `<p class="lab">${s}</p>`;
// A line of results under the input: cur = the cell we calculate (yellow), from = the cells it comes from (blue). Empty cells are still open.
const line = (vals, label, { cur = -1, from = [], hot = 'now', max = 46, names, cls = () => '' } = {}) => row(vals.map(v => v === undefined || v === null ? '' : num(v)), { label, max, names, cls: i => cls(i) || (i === cur ? hot : from.includes(i) ? 'a' : vals[i] === undefined || vals[i] === null ? 'ghost' : '') });

// Intervals as bars on a line, one row for each. days = every number is a whole day. Otherwise, the numbers are points between the cells.
function time(ivs, hi, { lo = 0, days = 0, label = '', cls = () => '', text = () => '', marks = [], ticks = 1, rowOf = i => i } = {}) {
  const n = hi - lo + (days ? 1 : 0), col = x => x - lo + 1, last = Math.max(0, ...ivs.map((_, i) => rowOf(i))) + 2;
  return `<div class="rowwrap">${label ? lab(label) : ''}<div class="tl ${days ? 'days' : ''}" style="--n:${n}">${ivs.map(([a, b], i) => `<i class="${cls(i)}" style="grid-column:${col(a)}/${col(b) + (days ? 1 : 0)};grid-row:${rowOf(i) + 1}"><b>${text(i)}</b></i>`).join('')}${marks.map(([x, c]) => `<u class="${c}" style="left:${(x - lo) / n * 100}%"></u>`).join('')}${ticks ? range(lo, hi).map(x => `<small class="${!days && x === hi ? 'end' : ''}" style="grid-column:${Math.min(col(x), n)};grid-row:${last}">${x}</small>`).join('') : ''}</div></div>`;
}
// One number per cell, right below the bars.
const below = (vals, label, { lo = 0, cls = () => '', days = 0 } = {}) => time(vals.map((_, i) => [lo + i, lo + i + (days ? 0 : 1)]), lo + vals.length - (days ? 1 : 0), { lo, days, label, ticks: 0, rowOf: () => 0, cls: i => `num ${vals[i] === null || vals[i] === undefined ? 'ghost' : ''} ${cls(i)}`, text: i => vals[i] === null || vals[i] === undefined ? '' : num(vals[i]) });
// Rectangles [x1, y1, x2, y2] on a plane of w × h. y goes up. dots = [x, y, class].
const plane = (rs, w, h, { label = '', cls = () => '', text = () => '', dots = [], marks = [], rows = [], unit = 44 } = {}) => `<div class="rowwrap">${label ? lab(label) : ''}<div class="plane" style="--w:${w};--h:${h};--u:${unit}px">${rs.map(([a, b, c, d], i) => `<i class="${cls(i)}" style="left:${a / w * 100}%;bottom:${b / h * 100}%;width:${(c - a) / w * 100}%;height:${(d - b) / h * 100}%"><b>${text(i)}</b></i>`).join('')}${marks.map(([x, c]) => `<u class="${c}" style="left:${x / w * 100}%"></u>`).join('')}${rows.map(y => `<u class="flat" style="bottom:${y / h * 100}%"></u>`).join('')}${dots.map(([x, y, c]) => `<s class="${c}" style="left:${x / w * 100}%;bottom:${y / h * 100}%"></s>`).join('')}</div></div>`;
const iv = ([a, b]) => `${a}–${b}`;

const LESSONS = [
// ------------------------------------------------------------------ sort first
{
  id: 'the-tie-decides', emoji: '⚖️', name: 'The tie decides', group: 'Sort first',
  signal: 'One interval may lie inside another one', lc: [1288, 'Remove Covered Intervals', 'remove-covered-intervals', 'Medium'],
  idea: ['Nearly every interval problem begins with **sorting**, and usually by the start. After that, you only have to look at the end: everything that comes later begins further right, or at the same place. So half of the work is done.',
    'But what if two of them begin at the **same place**? Then the order depends on luck, and that’s where the bugs are. Here, the longer one should come first, because it can cover the shorter one. The other way around, you’d count both.',
    'So give the sort a second rule: start going up, and end going **down**. In Python, that’s a pair with a minus sign. Whenever you sort intervals, ask yourself: “What should happen when they’re equal?”'],
  sort: 'By start, and with the same start, the longer one first.', keep: 'The furthest end so far.', why: 'Whatever comes later can’t begin earlier. So it’s covered if its end isn’t further right.', cost: 'O(n log n).',
  problem: 'Remove all intervals that lie completely inside another one. How many are left? Here: `[1,4], [3,6], [2,8], [1,6], [7,9]`.',
  trap: 'Only `intervals.sort()` puts [1, 4] **before** [1, 6]. Then you count one too many.',
  code: `def removeCoveredIntervals(intervals):
    intervals.sort(key=lambda pair: (pair[0], -pair[1]))¤sort
    count = far = 0¤sort
    for start, end in intervals:
        if end > far:¤look
            count += 1¤keep
            far = end¤keep
    return count¤done`, jump: 'Next interval ⏭',
  run(add) {
    const U = [[1, 4], [3, 6], [2, 8], [1, 6], [7, 9]], A = [[1, 6], [1, 4], [2, 8], [3, 6], [7, 9]], st = {};
    const view = (L, i = -1, far = 0, n = 0) => time(L, 10, { label: L === U ? 'As they come' : 'Sorted', cls: k => k === i ? st[k] === 'dim' ? 'bad' : 'now' : st[k] || '', text: k => iv(L[k]), marks: far ? [[far, 'line']] : [] }) + facts({ 'Furthest end': far || '–', Count: n || '0' });
    add('sort', 'Five intervals in any order. Which of them lie inside another one?', view(U), '');
    add('sort', 'Sort by the start. [1, 4] and [1, 6] begin at the same place, so the **longer one comes first**.', view(A), '', { g: 1 });
    let far = 0, n = 0; A.forEach(([a, b], i) => { if (b > far) { const o = far; far = b; n++; st[i] = 'hit'; add('keep', o ? `[${a}, ${b}] ends **further right** than ${o}. So nobody covers it, and it stays.` : `[${a}, ${b}] is the first one, so it stays. The furthest end is **${b}**.`, view(A, i, far, n), '', { g: 1 }); } else { st[i] = 'dim'; add('look', `[${a}, ${b}] ends at ${b}, and that’s not further than **${far}**. Something that began before it reaches just as far. **Covered!**`, view(A, i, far, n), '', { g: 1 }); } });
    add('done', `**${n}** intervals are left. 🎉`, view(A, -1, far, n), '', { win: 1 });
    return n;
  }, expect: 3,
  quiz: [['Why is it enough to remember only the **furthest end**?', ['All the starts so far are at least as far left', 'The intervals don’t overlap after sorting', 'The longest interval always comes first'], 0, 'The one with the furthest end also began earlier. So it covers everything that ends before it.'],
    ['A meeting ends at 5, and another one begins at 5. One room is enough. Which event must come first at 5?', ['The start', 'It makes no difference', 'The end'], 2, 'First set the room free, and then use it again. A tie, once more!']],
  practice: [[56, 'Merge Intervals', 'merge-intervals', 'Medium'], [1419, 'Minimum Number of Frogs Croaking', 'minimum-number-of-frogs-croaking', 'Medium'], [2848, 'Points That Intersect With Cars', 'points-that-intersect-with-cars', 'Easy'], [228, 'Summary Ranges', 'summary-ranges', 'Easy']],
},
{
  id: 'two-nails', emoji: '🔨', name: 'As late as possible', group: 'Sort first',
  signal: 'Choose points, so that each interval is hit', lc: [757, 'Set Intersection Size At Least Two', 'set-intersection-size-at-least-two', 'Hard'],
  idea: ['You have to hit each interval with nails, and you want to use as few as possible. Where do you put them? Somewhere in the middle feels right. But there’s a much better place: at the **very end**.',
    'Sort by the end. The first interval needs its nails in any case. And whatever comes later ends later. So a nail as far right as possible still hits it, and has the **best chance** to hit the next ones, too.',
    'Here, each interval needs two nails, so you remember the **last two**. Does the next interval already contain both of them, only one, or none? Add what’s missing, again at its end. With one nail per interval, that’s the balloon problem.'],
  sort: 'By end, and with the same end, the shorter one first.', keep: 'The last two nails.', why: 'Moving a nail to the right, up to the end, never loses a later interval.', cost: 'O(n log n).',
  problem: 'Find the smallest set of numbers, so that each interval contains at least two of them. How large is it? Here: `[1,3], [3,7], [8,9], [2,5]`.',
  trap: 'If one nail is missing, the old **right one** becomes the left one. Don’t forget to move it.',
  code: `def intersectionSizeTwo(intervals):
    intervals.sort(key=lambda pair: (pair[1], -pair[0]))¤sort
    nail1 = nail2 = -1  # the last two, nail1 < nail2¤sort
    count = 0
    for start, end in intervals:
        if start <= nail1:  # both are inside¤both
            continue¤both
        if start <= nail2:¤one
            nail1, nail2 = nail2, end¤one
            count += 1¤one
        else:¤none
            nail1, nail2 = end - 1, end¤none
            count += 2¤none
    return count¤done`, jump: 'Next interval ⏭',
  run(add) {
    const A = [[1, 3], [2, 5], [3, 7], [8, 9]], N = []; let p = -1, q = -1; const st = {};
    const view = (i = -1, neu = []) => time(A, 10, { lo: 1, days: 1, label: 'Sorted by the end', cls: k => k === i ? 'now' : st[k] || '', text: k => iv(A[k]) }) + below(range(1, 10).map(x => N.includes(x) ? '🔨' : ''), 'The nails', { lo: 1, days: 1, cls: k => neu.includes(k + 1) ? 'hit' : N.includes(k + 1) ? 'a' : 'ghost' }) + facts({ Nails: N.length || '0' });
    add('sort', 'Sort by the **end**. Blue nails will be the old ones, and green nails the new ones.', view(), '');
    A.forEach(([a, b], i) => { if (a <= p) add('both', `[${a}, ${b}]: both nails, ${p} and ${q}, are inside. **Nothing to do!**`, view(i), '', { g: 1 }); else if (a <= q) { const o = q; [p, q] = [q, b]; N.push(b); add('one', `[${a}, ${b}]: only the nail at ${o} is inside. Add **one**, at the very end: **${b}**.`, view(i, [b]), '', { g: 1 }); } else { [p, q] = [b - 1, b]; N.push(p, q); add('none', `[${a}, ${b}]: ${i ? 'no nail is inside' : 'there are no nails yet'}. Add **two**, as far right as possible: **${p}** and **${q}**.`, view(i, [p, q]), '', { g: 1 }); } st[i] = 'dim'; });
    add('done', `**${N.length}** nails are enough: ${list(N)}. 🎉`, view(), '', { win: 1 });
    return N.length;
  }, expect: 5,
  quiz: [['You sort by the **start** and still put the nails at the end. What can go wrong?', ['A later interval may already end before the nail', 'The nails would no longer be in order', 'Nothing, it’s only a bit slower'], 0, 'After [1, 9] comes [2, 3]. A nail at 9 doesn’t help it, but one at 3 would hit both.'],
    ['How do you choose the largest number of meetings that don’t overlap?', ['Take the shortest one again and again', 'Take the one that begins first', 'Take the one that ends first'], 2, 'The same idea: whoever ends first leaves the most room for the others.']],
  practice: [[452, 'Minimum Number of Arrows to Burst Balloons', 'minimum-number-of-arrows-to-burst-balloons', 'Medium'], [435, 'Non-overlapping Intervals', 'non-overlapping-intervals', 'Medium'], [646, 'Maximum Length of Pair Chain', 'maximum-length-of-pair-chain', 'Medium'], [2589, 'Minimum Time to Complete All Tasks', 'minimum-time-to-complete-all-tasks', 'Hard']],
},
{
  id: 'cover-the-line', emoji: '🎬', name: 'Reach as far as you can', group: 'Sort first',
  signal: 'Cover a whole line with as few pieces as possible', lc: [1024, 'Video Stitching', 'video-stitching', 'Medium'],
  idea: ['You have a lot of short clips, and you want to put them together into one long film. With as few as possible! It looks like a puzzle with countless combinations. But there’s only **one question** to answer, again and again.',
    'Up to where is the film finished? Say, up to second 5. The next clip must begin **at 5 or earlier**, or there’s a hole. Of all these, take the one that reaches the **furthest**. No other one could ever be better.',
    'So you walk along the line and collect: “How far could I get?” Only when the current clip ends do you really take one. That’s the same as Jump Game II, and it also works for taps in a garden or lamps on a street.'],
  sort: 'By start.', keep: 'Where the film ends now, and how far it could reach.', why: 'Every clip that fits begins early enough. So only its end is important.', cost: 'O(n log n).',
  problem: 'How many clips do you need at least, to cover the time from 0 to 10? Here: `[0,2], [4,6], [8,10], [1,9], [1,5], [5,9]`.',
  trap: 'If the furthest end doesn’t move at all, there’s a **hole**. Return −1, or the loop never ends.',
  code: `def videoStitching(clips, time):
    clips.sort()¤sort
    count = end = far = next_clip = 0¤sort
    while end < time:
        while (next_clip < len(clips)¤look
               and clips[next_clip][0] <= end):¤look
            far = max(far, clips[next_clip][1])¤look
            next_clip += 1¤look
        if far == end:  # a hole¤take
            return -1¤take
        count += 1¤take
        end = far¤take
    return count¤done`, jump: 'Next clip we take ⏭',
  run(add) {
    const A = [[0, 2], [1, 5], [1, 9], [4, 6], [5, 9], [8, 10]], took = []; let end = 0, i = 0, far = 0, w = -1;
    const view = (now = []) => time(A, 10, { label: 'The clips, sorted by start', cls: k => took.includes(k) ? 'hit' : now.includes(k) ? k === w ? 'now' : 'a' : k < i ? 'dim' : '', text: k => iv(A[k]), marks: [[end, 'line']] }) + facts({ 'Finished up to': end || '0', 'Could reach': far || '0', Clips: took.length || '0' });
    add('sort', 'Six clips. The red line shows how much of the film is **finished**: nothing yet.', view(), '');
    while (end < 10) { const s = []; const o = far; while (i < 6 && A[i][0] <= end) { if (A[i][1] > far) { far = A[i][1]; w = i; } s.push(i++); } add('look', `Which clips begin at **${end}** or earlier? New: ${list(s.map(k => `[${A[k]}]`.replace(',', ', ')))}. The best one reaches **${far}**.`, view(s), '', { g: 1 }); took.push(w); end = far; add('take', `Take [${A[w].join(', ')}]. Now the film is finished up to **${end}**.`, view(), ''); }
    add('done', `**${took.length}** clips are enough. 🎉`, view(), '', { win: 1 });
    return took.length;
  }, expect: 3,
  quiz: [['The film is finished up to 5. You can take [3, 7], [5, 8] or [6, 12]. Which one?', ['[3, 7]', '[5, 8]', '[6, 12]'], 1, '[6, 12] begins too late, so there’d be a hole from 5 to 6. Of the other two, [5, 8] reaches further.'],
    ['A tap at place i waters r meters on both sides. Which interval is that?', ['[i, i + 2r]', '[i − r, i + r]', '[0, i + r]'], 1, 'After that, it’s the same problem: cover the garden with as few intervals as possible.']],
  practice: [[1326, 'Minimum Number of Taps to Open to Water a Garden', 'minimum-number-of-taps-to-open-to-water-a-garden', 'Hard'], [45, 'Jump Game II', 'jump-game-ii', 'Medium'], [55, 'Jump Game', 'jump-game', 'Medium'], [2589, 'Minimum Time to Complete All Tasks', 'minimum-time-to-complete-all-tasks', 'Hard']],
},
{
  id: 'grow-until-it-closes', emoji: '🧶', name: 'Grow until it closes', group: 'Sort first',
  signal: 'If you take one, you must also take the others', lc: [1520, 'Maximum Number of Non-Overlapping Substrings', 'maximum-number-of-non-overlapping-substrings', 'Hard'],
  idea: ['Cut pieces out of a string, but with one condition: if a letter is in your piece, then **all** of the same letters must be in it. So a piece can’t stop anywhere. The letters decide how long it must be.',
    'Start at the first place of a letter, and go to its last place. On the way, you meet other letters, and **they** may reach further right. So the end moves. If one of them began further left, then no piece can start here at all.',
    'What’s left are intervals that either don’t touch or lie **inside each other**. And of two like that, the inner one is always better: it’s shorter and blocks less. So if a new one begins inside the last one, simply **replace it**.'],
  sort: 'By start. The string does it for us.', keep: 'The pieces so far, and where the last one ends.', why: 'The first letter pulls in everything that a piece needs. So whoever begins inside also ends inside.', cost: 'O(26 · n).',
  problem: 'Find as many pieces as possible that don’t overlap. If a letter is in a piece, all of the same letters must be in it. If there are several ways, take the shortest one. Here: `adefaddaccc`.',
  trap: 'Look at the **new** letters, too, while the end moves. A normal `for` loop with a fixed end misses them.',
  code: `def maxNumOfSubstrings(s):
    first = {letter: s.index(letter) for letter in set(s)}¤ends
    last = {letter: s.rindex(letter) for letter in set(s)}¤ends
    pieces, end = [], -1
    for start, letter in enumerate(s):
        if first[letter] != start:
            continue
        at, stop = start, last[letter]¤grow
        while at <= stop and first[s[at]] >= start:¤grow
            stop = max(stop, last[s[at]])¤grow
            at += 1¤grow
        if at <= stop:  # it began too far left¤bad
            continue¤bad
        if start > end:¤take
            pieces.append('')¤take
        pieces[-1] = s[start:stop + 1]¤take
        end = stop¤take
    return pieces¤done`, jump: 'Next letter ⏭',
  run(add) {
    const S = 'adefaddaccc', C = [...new Set(S)], F = c => S.indexOf(c), L = c => S.lastIndexOf(c), out = []; let end = -1;
    const view = (l = 99, r = -1, col = 'now', bad = -1) => row([...S], { label: 'The string', max: 34, names: range(0, 10), cls: k => `slim ${k === bad ? 'bad' : k >= l && k <= r ? col : ''}` }) + time(C.map(c => [F(c), L(c)]), 10, { days: 1, ticks: 0, label: 'Each letter, from its first place to its last', cls: k => S[l] === C[k] ? 'now' : '', text: k => C[k] });
    const m = () => panel('🧶', 'The pieces so far', chips(out.map(x => [x])));
    add('ends', 'Each letter is an **interval**: from its first place to its last one.', view(), m());
    for (const c of C) { const l = F(c); let r = L(c), i = l; while (i <= r && F(S[i]) >= l) { r = Math.max(r, L(S[i])); i++; }
      if (i <= r) { add('bad', `Start at the first **${c}**, and go up to the last one, at ${r}. But at ${i}, there’s an **${S[i]}** that began further left. So no piece can start here.`, view(l, r, 'now', i), m(), { g: 1 }); continue; }
      add('grow', `Start at the first **${c}**${r > l ? `, and go up to place **${r}**. All the letters in between are closed in there` : '. There’s only this one, so the piece is already closed'}.`, view(l, r), m(), { g: 1 });
      const t = S.slice(l, r + 1); if (l > end) { out.push(t); add('take', `It begins after the last piece, so it’s **new**: “${t}”.`, view(l, r, 'hit'), m()); } else { const o = out.pop(); out.push(t); add('take', `It lies **inside** “${o}”. The shorter one is better, so replace it.`, view(l, r, 'hit'), m()); } end = r; }
    add('done', `**${out.length}** pieces: ${list(out)}. 🎉`, view() + facts({ Pieces: out.length }), m(), { win: 1 });
    return out;
  }, expect: ['e', 'f', 'ccc'],
  quiz: [['The string is `abab`. Which pieces are allowed?', ['Only the whole string', '“aba” and “bab”', 'None at all'], 0, 'From the first a, the b pulls the end up to 3. And from the first b, there’s an a that began further left.'],
    ['A new piece begins **inside** the last one. What do you know for sure?', ['It has the same length as the last one', 'It ends inside the last one, too', 'It has only a single letter in it'], 1, 'The last piece already holds everything that its letters pull in. And the new piece begins with one of them.']],
  practice: [[3458, 'Select K Disjoint Special Substrings', 'select-k-disjoint-special-substrings', 'Medium'], [763, 'Partition Labels', 'partition-labels', 'Medium'], [3104, 'Find Longest Self-Contained Substring', 'find-longest-self-contained-substring', 'Hard', 1], [2963, 'Count the Number of Good Partitions', 'count-the-number-of-good-partitions', 'Hard']],
},
{
  id: 'everything-is-an-interval', emoji: '🔤', name: 'Everything is an interval', group: 'Sort first',
  signal: 'Equal things must stay together', lc: [2963, 'Count the Number of Good Partitions', 'count-the-number-of-good-partitions', 'Hard'],
  idea: ['Sometimes a problem has no intervals at all, and you have to **find them**. Here, equal numbers must be in the same part. So each number is an interval: from the first place where you see it to the last one.',
    'You mustn’t cut inside of an interval. If two overlap, you can’t cut between them either, so they **melt together** into a block. That’s nothing but Merge Intervals, and you don’t even have to sort, because the array is already in order.',
    'Between two blocks, you’re free: cut, or don’t cut. That’s **two choices** at each border. So the answer is 2 · 2 · 2 …, once for each border. First find the blocks, and then count: this works for many problems with groups.'],
  sort: 'By start. The array does it for us.', keep: 'How far the current block must reach.', why: 'A cut is allowed exactly where no interval is open.', cost: 'O(n).',
  problem: 'Cut the array into parts, so that equal numbers are always in the same part. In how many ways can you do that? Here: `[1, 2, 1, 3, 4, 3, 5]`.',
  trap: 'It’s the number of **borders** that counts, and that’s one less than the number of blocks.',
  code: `def numberOfGoodPartitions(nums):
    last_index = {num: i for i, num in enumerate(nums)}¤last
    ways, end = 1, 0¤last
    for i, num in enumerate(nums):
        if i > end:¤cut
            ways = ways * 2 % (10**9 + 7)¤cut
        end = max(end, last_index[num])¤grow
    return ways¤done`, jump: 'Next border ⏭',
  run(add) {
    const A = [1, 2, 1, 3, 4, 3, 5], V = [1, 2, 3, 4, 5], B = [[0, 2], [3, 5], [6, 6]], F = x => A.indexOf(x), L = x => A.lastIndexOf(x); let e = 0, w = 1;
    const view = (i = -1, cuts = []) => below(A, 'The array', { days: 1, cls: k => k === i ? 'now' : k < i ? 'a' : '' }) + time(V.map(x => [F(x), L(x)]), 6, { days: 1, label: 'Each number, from its first place to its last', cls: k => i >= 0 && A[i] === V[k] ? 'now' : i > L(V[k]) ? 'dim' : '', text: k => V[k], marks: cuts.map(c => [c, 'line']) }) + facts({ 'Block reaches up to': i < 0 ? '–' : e || '0', Ways: w });
    const cuts = []; add('last', 'Each number is an interval. Note its **last place**.', view(), '');
    A.forEach((x, i) => { if (i > e) { w *= 2; cuts.push(i); add('cut', `Place ${i}: the last block ended at ${e}, and **nothing is open** here. Cut or don’t cut: that doubles the ways to **${w}**.`, view(i, cuts), '', { g: 1 }); } const o = e; e = Math.max(e, L(x)); add('grow', e > o ? `The **${x}** comes for the last time at place ${L(x)}. So the block must reach at least up to **${e}**.` : `The **${x}** ends at place ${L(x)}. The block already reaches that far.`, view(i, cuts), ''); });
    add('done', `Three blocks, two borders, so **${w}** ways. 🎉`, view(7, cuts).replace('Block reaches up to <b>6', 'Borders <b>2'), '', { win: 1 });
    return w;
  }, expect: 4,
  quiz: [['The first and the last number of the array are equal. How many ways are there?', ['1', '2', '0'], 0, 'This one interval covers everything, so there’s only one block, and nothing to cut.'],
    ['Partition Labels wants as **many** parts as possible. What do you do at each border?', ['Cut at every second border', 'Cut only if the part is long enough', 'Always cut'], 2, 'It’s the same loop, only that you write down the lengths of the blocks.']],
  practice: [[763, 'Partition Labels', 'partition-labels', 'Medium'], [2580, 'Count Ways to Group Overlapping Ranges', 'count-ways-to-group-overlapping-ranges', 'Medium'], [56, 'Merge Intervals', 'merge-intervals', 'Medium'], [2584, 'Split the Array to Make Coprime Products', 'split-the-array-to-make-coprime-products', 'Hard']],
},
// ------------------------------------------------------------------ gaps
{
  id: 'the-furthest-end', emoji: '🕳️', name: 'Look at the holes', group: 'Look at the gaps',
  signal: 'What’s free, or not covered?', lc: [3169, 'Count Days Without Meetings', 'count-days-without-meetings', 'Medium'],
  idea: ['You’re looking for the days **without** a meeting. You could tick off each day, but there may be a billion of them. So don’t look at the days. Look at the holes between the meetings.',
    'Sort by the start, and always remember the **furthest end** so far. If the next meeting begins later than that, there’s a hole in between. If not, there’s no hole, and you only move the end, if that’s necessary.',
    'Why the furthest end, and not simply the end of the last one? Because a long meeting can **swallow** a short one. After [2, 6] comes [3, 4], but you’re still busy until 6. And don’t forget the two holes at the edge: before the first, and after the last.'],
  sort: 'By start.', keep: 'The furthest end so far.', why: 'Everything up to the furthest end has already been decided.', cost: 'O(n log n), and it doesn’t matter how many days there are.',
  problem: 'You work for a number of days, and each meeting takes some of them, with both ends. How many days are free? Here: 10 days, and `[8,9], [2,6], [3,4]`.',
  trap: 'Between 6 and 8, there’s **one** free day: 8 − 6 − 1. For points in time, there’s no −1.',
  code: `def countDays(days, meetings):
    free, end = 0, 0¤sort
    for start, stop in sorted(meetings):¤sort
        free += max(0, start - end - 1)¤gap
        end = max(end, stop)¤gap
    return free + days - end¤done`, jump: 'Next meeting ⏭',
  run(add) {
    const A = [[2, 6], [3, 4], [8, 9]], st = {}; let f = 0, e = 0; const F = [];
    const view = (i = -1) => time(A, 10, { lo: 1, days: 1, label: 'The meetings, sorted by start', cls: k => k === i ? 'now' : st[k] || '', text: k => iv(A[k]), marks: e ? [[e + 1, 'line']] : [] }) + below(range(1, 10).map(x => F.includes(x) ? '☀️' : ''), 'The free days', { lo: 1, days: 1, cls: k => F.includes(k + 1) ? 'hit' : k + 1 <= e ? 'dim' : 'ghost' }) + facts({ 'Busy up to': e || '0', 'Free days': f || '0' });
    add('sort', 'Sort the meetings by the start. We aren’t busy yet, so the furthest end is **0**.', view(), '');
    A.forEach(([a, b], i) => { const g = Math.max(0, a - e - 1), o = e; f += g; F.push(...range(e + 1, a - 1)); e = Math.max(e, b); add('gap', g ? `[${a}, ${b}] begins after ${o}, so there’s a hole: ${a} − ${o} − 1 = **${g}** free ${g > 1 ? 'days' : 'day'}. Then we’re busy up to **${e}**.` : `[${a}, ${b}] begins before ${o} is over. **No hole**. And we’re still busy up to **${e}**, not only up to ${b}!`, view(i), '', { g: 1 }); st[i] = 'dim'; });
    F.push(...range(e + 1, 10)); f += 10 - e; add('done', `And at the end, there’s ${10 - e} more, so **${f}** free days. 🎉`, view(), '', { win: 1 });
    return f;
  }, expect: 3,
  quiz: [['You write `end = stop` instead of `max(end, stop)`. When is that wrong?', ['When a meeting lies inside a longer one', 'When two meetings begin on the same day', 'When there’s a hole before the first one'], 0, 'After [2, 6] and [3, 4], you’d think that day 5 is free.'],
    ['Several employees each have their own calendar. How do you find the time when **all** are free?', ['Find the holes of each one, and count them', 'Take only the longest calendar', 'Put all the meetings into one list'], 2, 'As soon as anyone is busy, it isn’t free for all. So the holes of the common list are the answer.']],
  practice: [[759, 'Employee Free Time', 'employee-free-time', 'Hard', 1], [163, 'Missing Ranges', 'missing-ranges', 'Easy', 1], [228, 'Summary Ranges', 'summary-ranges', 'Easy'], [2274, 'Maximum Consecutive Floors Without Special Floors', 'maximum-consecutive-floors-without-special-floors', 'Medium']],
},
{
  id: 'three-are-enough', emoji: '🛋️', name: 'Three are enough', group: 'Look at the gaps',
  signal: 'You may move one interval somewhere else', lc: [3440, 'Reschedule Meetings for Maximum Free Time II', 'reschedule-meetings-for-maximum-free-time-ii', 'Medium'],
  idea: ['You may move one meeting to get the longest free time. If you take it out, the hole before it and the hole after it become **one**. And if it fits into another hole, you even win its own length.',
    'So for each meeting, you ask: is there another hole that’s large enough? But it mustn’t be one of the **two next to it**. Searching all the holes for each meeting costs O(n²). Do you have to?',
    'No! Remember only the **three largest** holes. At most two of them are next to your meeting, so at least one is left, and it’s the largest that’s allowed. “The best one, except for these” is always solved with the best k + 1.'],
  sort: 'Nothing. They’re in order already.', keep: 'All the holes, and the three largest ones.', why: 'Only two holes are forbidden. So the best allowed one is among the first three.', cost: 'O(n log n), because of the sorting. With one walk for the three largest gaps, it’s O(n).',
  problem: 'The day goes from 0 to 10. You may move one meeting to a different place, without overlapping. How long can the longest free time be? Here: `[0,1], [3,4], [7,8], [9,10]`.',
  trap: 'If it doesn’t fit anywhere, you can still **push it** to the edge. Then you get both holes, but not its length.',
  code: `def maxFreeTime(eventTime, startTime, endTime):
    n, best = len(startTime), 0
    starts = startTime + [eventTime]¤gaps
    ends = [0] + endTime¤gaps
    gaps = [start - end for start, end in zip(starts, ends)]¤gaps
    largest = sorted(range(n + 1),¤big
                     key=lambda i: gaps[i], reverse=True)¤big
    for i in range(n):
        size = endTime[i] - startTime[i]¤move
        fits = any(gaps[gap] >= size for gap in largest[:3]¤move
                   if gap not in (i, i + 1))¤move
        free = gaps[i] + gaps[i + 1] + size * fits¤move
        best = max(best, free)¤move
    return best¤done`, jump: 'Next meeting ⏭',
  run(add) {
    const A = [[0, 1], [3, 4], [7, 8], [9, 10]], G = [0, 2, 3, 1, 0], big = [2, 1, 3]; let best = 0;
    const view = (i = -1, to = -1, s = 0) => time(A, 10, { label: 'The day', rowOf: () => 0, cls: k => k === i ? 'now' : 'a', text: k => 'ABCD'[k] }) + row(G, { label: `The holes${s ? ', with the three largest ones in color' : ''}`, max: 48, names: ['before A', 'A–B', 'B–C', 'C–D', 'after D'], cls: k => i >= 0 && (k === i || k === i + 1) ? 'bad' : k === to ? 'hit' : s && big.includes(k) ? 'a' : '' }) + facts({ Best: best || '0' });
    add('gaps', 'Four meetings, and **five holes** between them. Two of them are empty.', view(), '');
    add('big', 'The three largest holes have 3, 2 and 1 hours. We only need to know **these**.', view(-1, -1, 1), '', { g: 1 });
    A.forEach((_, i) => { const j = big.find(k => k !== i && k !== i + 1 && G[k] >= 1), fr = G[i] + G[i + 1] + 1; best = Math.max(best, fr); add('move', `Move **${'ABCD'[i]}**. The two red holes next to it are forbidden. The largest of the others has ${s1(G[j], 'hour')}, so it fits: ${G[i]} + ${G[i + 1]} + 1 = **${fr}** free.`, view(i, j, 1), '', { g: 1 }); });
    add('done', `The longest free time is **${best}** hours: move B away. 🎉`, view(-1, -1, 1), '', { win: 1 });
    return best;
  }, expect: 6,
  quiz: [['For each number, you need the largest of all the **other** numbers. How many do you remember?', ['One', 'Two', 'All of them'], 1, 'One is forbidden, so the best two are enough: k + 1.'],
    ['The largest hole is right **next to** your meeting. What then?', ['Then the meeting can’t move at all', 'You simply use this hole anyway', 'You look at the second largest'], 2, 'If that one is next to it as well, you take the third.']],
  practice: [[3439, 'Reschedule Meetings for Maximum Free Time I', 'reschedule-meetings-for-maximum-free-time-i', 'Medium'], [238, 'Product of Array Except Self', 'product-of-array-except-self', 'Medium'], [1014, 'Best Sightseeing Pair', 'best-sightseeing-pair', 'Medium'], [2555, 'Maximize Win From Two Segments', 'maximize-win-from-two-segments', 'Medium']],
},
{
  id: 'the-best-one-thats-over', emoji: '🏆', name: 'The best one that’s over', group: 'Look at the gaps',
  signal: 'Choose two that don’t overlap', lc: [2054, 'Two Best Non-Overlapping Events', 'two-best-non-overlapping-events', 'Medium'],
  idea: ['Choose two events that don’t overlap, with the highest value together. All the pairs would be O(n²). So go through the events by their start, and ask for each one: what’s the best partner that’s **already over**?',
    'The partner must have ended before this one begins. And here’s the nice thing: once an event is over, it stays over, for **all** the later ones, too. So you need only a single number: the best value of everything that’s over.',
    'Events that are still running wait in a **heap**, ordered by their end. When a new one begins, take out everything that has ended by now, and update the best value. So each event goes in once and comes out once.'],
  sort: 'By start.', keep: 'The best value that’s over, and a heap with those still running.', why: 'Later events begin later. So whoever is over stays over.', cost: 'O(n log n).',
  problem: 'Each event has a start, an end and a value. Choose at most two that don’t overlap, not even with their ends. What’s the highest value? Here: `[1,3,4], [2,5,6], [4,6,3], [5,9,8], [6,8,5]`.',
  trap: 'An event that ends at 5 is **not over** when another one begins at 5. So it’s `<`, and not `<=`.',
  code: `def maxTwoEvents(events):
    best = over = 0¤init
    running = []  # (end, value)¤init
    for start, end, value in sorted(events):
        while running and running[0][0] < start:¤over
            over = max(over, heappop(running)[1])¤over
        best = max(best, over + value)¤pair
        heappush(running, (end, value))¤pair
    return best¤done`, jump: 'Next event ⏭',
  run(add) {
    const A = [[1, 3, 4], [2, 5, 6], [4, 6, 3], [5, 9, 8], [6, 8, 5]], H = [], st = {}; let best = 0, over = 0;
    const view = (i = -1) => time(A, 9, { lo: 1, days: 1, label: 'The events with their value, sorted by start', cls: k => k === i ? 'now' : st[k] || '', text: k => A[k][2], marks: i >= 0 ? [[A[i][0], 'line']] : [] }) + facts({ 'Best one that’s over': over || '0', Best: best || '0' });
    const m = () => panel('⏳', 'Still running: the end, and the value', chips([...H].sort((x, y) => x[0] - y[0])));
    add('init', 'Five events, sorted by the start. Nothing is over yet.', view(), m());
    A.forEach(([a, b, v], i) => { const out = H.filter(h => h[0] < a); if (out.length) { out.forEach(h => { over = Math.max(over, h[1]); st[h[2]] = 'dim'; H.splice(H.indexOf(h), 1); }); add('over', `It’s **${a}** o’clock. The event with the value ${list(out.map(h => h[1]))} ended before. So the best one that’s over is **${over}**.`, view(i), m(), { g: 1 }); }
      best = Math.max(best, over + v); H.push([b, v, i]); st[i] = 'a'; add('pair', `The event with the value ${v} begins. Together with the best one that’s over: ${over} + ${v} = **${over + v}**.${over + v < best ? ` That’s not better than ${best}.` : ''}`, view(i), m(), out.length ? {} : { g: 1 }); });
    add('done', `The highest value is **${best}**: 4 and 8. 🎉`, view().replace(/<span>Best one.*?<\/span>/, ''), m(), { win: 1 });
    return best;
  }, expect: 12,
  quiz: [['Now you may choose **three** events. What do you need?', ['A second heap, for the starts and the ends', 'One more: the best pair that’s over', 'Nothing, it’s the same code'], 1, 'Put the best sum that ends with this event into the heap as well. Or use a DP with binary search.'],
    ['Why does the best value never have to be **smaller** again?', ['Whoever is over stays over', 'The values are sorted, so they only go up', 'The heap always keeps the largest value'], 0, 'The starts only go up. So no partner is ever lost.']],
  practice: [[2555, 'Maximize Win From Two Segments', 'maximize-win-from-two-segments', 'Medium'], [1235, 'Maximum Profit in Job Scheduling', 'maximum-profit-in-job-scheduling', 'Hard'], [1751, 'Maximum Number of Events That Can Be Attended II', 'maximum-number-of-events-that-can-be-attended-ii', 'Hard'], [1014, 'Best Sightseeing Pair', 'best-sightseeing-pair', 'Medium']],
},
{
  id: 'start-at-an-edge', emoji: '🪄', name: 'Start at an edge', group: 'Look at the gaps',
  signal: 'Put something of a fixed length anywhere', lc: [2271, 'Maximum White Tiles Covered by a Carpet', 'maximum-white-tiles-covered-by-a-carpet', 'Medium'],
  idea: ['You have a carpet with a fixed length, and may put it anywhere on the line, to cover as many white tiles as possible. There can be **billions of places**. You can’t try them all. Which ones are worth a look?',
    'Imagine that the carpet begins in the middle of a piece. Push it a little to the **left**: you win a tile at the front, and lose at most one at the back. So it never gets worse! Go on until you reach the edge of the piece.',
    'So it’s enough to begin at the **starts of the intervals**, and that’s only n places. What lies under the carpet? Whole pieces, with prefix sums, and the last one may stick out. Always ask: can I push the best solution to an edge?'],
  sort: 'By start.', keep: 'Prefix sums of the lengths.', why: 'Pushing it to the edge never makes it worse.', cost: 'O(n log n).',
  problem: 'The white tiles are given as intervals. You put down one carpet of length 6. How many white tiles can you cover at most? Here: `[1,2], [5,6], [8,11], [14,14]`.',
  trap: 'The last piece can **stick out** at the end of the carpet. Subtract what’s outside.',
  code: `def maximumWhiteTiles(tiles, carpetLen):
    tiles.sort()¤sort
    starts = [left for left, right in tiles]¤sort
    before = [0]  # white tiles before piece i¤sort
    for left, right in tiles:¤sort
        before.append(before[-1] + right - left + 1)¤sort
    best = 0
    for i, left in enumerate(starts):
        end = left + carpetLen - 1¤lay
        last = bisect_right(starts, end) - 1  # last piece¤lay
        cut_off = max(0, tiles[last][1] - end)¤count
        white = before[last + 1] - before[i] - cut_off¤count
        best = max(best, white)¤count
    return best¤done`, jump: 'Next place ⏭',
  run(add) {
    const T = [[1, 2], [5, 6], [8, 11], [14, 14]], B = [0, 2, 4, 8, 9], n = 14; let best = 0;
    const view = (i = -1, e = 0) => time([...T, i < 0 ? [1, 6] : [T[i][0], Math.min(e, 14)]], n, { lo: 1, days: 1, label: 'The white tiles, and the carpet below them', rowOf: k => k < 4 ? 0 : 1, cls: k => k === 4 ? i < 0 ? 'none' : 'bad' : i >= 0 && T[k][0] >= T[i][0] && T[k][0] <= e ? 'hit' : '', text: k => k === 4 ? i === 3 ? '' : 'carpet' : T[k][1] - T[k][0] + 1 }) + row(B, { label: 'White tiles before each piece', max: 48, names: ['1st', '2nd', '3rd', '4th', 'end'], cls: k => i >= 0 && k === i ? 'a' : i >= 0 && k === T.filter(t => t[0] <= e).length ? 'now' : '' }) + facts({ Best: best || '0' });
    add('sort', 'Four white pieces. Count how many white tiles come **before** each piece.', view(), '');
    T.forEach(([a], i) => { const e = a + 5, j = T.filter(t => t[0] <= e).length - 1, o = Math.max(0, T[j][1] - e), r = B[j + 1] - B[i] - o; add('lay', `Put the carpet at the start of piece ${i + 1}: from **${a}** to **${e}**. ${j > i ? `Below it are the pieces ${i + 1} to ${j + 1}` : `Below it, there’s only piece ${j + 1}`}.`, view(i, e), '', { g: 1 }); best = Math.max(best, r); add('count', `That’s ${B[j + 1]} − ${B[i]} = ${s1(r + o, 'white tile')}${o ? `, and ${o} of them ${o > 1 ? 'stick' : 'sticks'} out. So **${r}**` : ', and nothing sticks out'}.`, view(i, e), ''); });
    add('done', `At most **${best}** white tiles, if the carpet begins at 5. 🎉`, view(1, 10), '', { win: 1 });
    return best;
  }, expect: 5,
  quiz: [['Could the best place also be where the carpet **ends** at the end of a piece?', ['No, the end of a piece never matters', 'Yes, but some start is just as good', 'Yes, and then it’s the only best one'], 1, 'Pushing it to the edge never makes it worse. So one of the starts is always among the best.'],
    ['A bright spot on a street lies in as many lights as possible. Which places do you test?', ['All the places on the street', 'Only the middle of each light', 'Only the starts of the lights'], 2, 'It only gets brighter where a light begins.']],
  practice: [[2021, 'Brightest Position on Street', 'brightest-position-on-street', 'Medium', 1], [3413, 'Maximum Coins From K Consecutive Bags', 'maximum-coins-from-k-consecutive-bags', 'Medium'], [2779, 'Maximum Beauty of an Array After Applying Operation', 'maximum-beauty-of-an-array-after-applying-operation', 'Medium'], [1423, 'Maximum Points You Can Obtain from Cards', 'maximum-points-you-can-obtain-from-cards', 'Medium']],
},
// ------------------------------------------------------------------ plus one, minus one
{
  id: 'plus-one-minus-one', emoji: '🚪', name: 'In at the front, out at the back', group: 'Plus one, minus one',
  signal: 'How many overlap at the same time?', lc: [732, 'My Calendar III', 'my-calendar-iii', 'Hard'],
  idea: ['How many meetings are running at the same time? Don’t compare them with each other. Stand at the **door** instead, and count: someone comes in, plus one. Someone goes out, minus one. The largest number that you ever get is the answer.',
    'So an interval isn’t one thing anymore, but **two events**: +1 at the start, and −1 at the end. Sort all the events by time, and add them up. Who belongs to whom? That’s not important at all!',
    'Here, new bookings come in all the time, so keep the events in a **dictionary**. Two at the same place simply cancel each other out: if one ends at 4 and another one begins at 4, then nothing changes there. The tie solves itself.'],
  sort: 'The events, by time.', keep: 'The change at each time, and the running sum.', why: 'Between two events, the number stays the same.', cost: 'O(n log n) for each booking.',
  problem: 'Meetings are booked one after the other. After each booking, return the largest number of meetings at the same time. Here: `[2,4), [10,12), [2,8), [1,3), [1,2), [5,11)`.',
  trap: 'The end doesn’t belong to it anymore: **[2, 4)** is over at 4. If the end counts, put the −1 at `end + 1`.',
  code: `class MyCalendarThree:
    def __init__(self):
        self.change = defaultdict(int)¤init

    def book(self, start, end):
        self.change[start] += 1¤book
        self.change[end] -= 1¤book
        running = most = 0
        for moment in sorted(self.change):¤sweep
            running += self.change[moment]¤sweep
            most = max(most, running)¤sweep
        return most¤sweep`, jump: 'Next booking ⏭',
  run(add) {
    const A = [[2, 4], [10, 12], [2, 8], [1, 3], [1, 2], [5, 11]], D = Array(13).fill(0), out = []; let sw = 0;
    const cnt = () => { let s = 0; return D.slice(0, 12).map(d => s += d); };
    const view = (i = -1) => { const c = cnt(), m = Math.max(...c); return time(A, 12, { label: 'The bookings', cls: k => k === i ? 'now' : k < i || i < 0 && out.length ? 'a' : 'none', text: k => iv(A[k]) }) + below(sw ? c.map(x => x || '') : Array(12).fill(null), 'How many at the same time', { cls: k => sw && c[k] === m && m ? 'hit' : '' }) + facts({ Answers: out.join(', ') || '–' }); };
    const m = i => panel('🚪', 'What changes at which time', chips(D.flatMap((d, t) => d || (i !== undefined && A[i].includes(t)) ? [[t, d > 0 ? `+${d}` : d, i !== undefined && A[i].includes(t) ? 'got' : '']] : [])));
    add('init', 'No bookings yet. The dictionary will only remember the **changes**.', view(), m());
    A.forEach(([a, b], i) => { D[a]++; D[b]--; sw = 0; add('book', `Book [${a}, ${b}): **+1** at ${a}, and **−1** at ${b}.${i === 4 ? ' At 2, two come in and one goes out, so what stays is +1.' : ''}`, view(i), m(i), { g: 1 }); sw = 1; const x = Math.max(...cnt()); out.push(x); add('sweep', `Add up all the changes from left to right. At most **${x}** at the same time.`, view(i), m()); });
    add('sweep', `After the six bookings, the answers are ${out.join(', ')}. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: [1, 1, 2, 3, 3, 3],
  quiz: [['At time 5, two meetings end and three begin. What’s in the dictionary for 5?', ['+1', '5', '+3'], 0, '3 − 2 = 1. The order at the same time doesn’t matter, because it’s only one number.'],
    ['How many rooms do you need for all the meetings?', ['As many as there are meetings', 'As many as run at the same time at most', 'One for each different start'], 1, 'That’s Meeting Rooms II. With fewer rooms, somebody would stand outside at the busiest time.']],
  practice: [[253, 'Meeting Rooms II', 'meeting-rooms-ii', 'Medium', 1], [1094, 'Car Pooling', 'car-pooling', 'Medium'], [2406, 'Divide Intervals Into Minimum Number of Groups', 'divide-intervals-into-minimum-number-of-groups', 'Medium'], [3009, 'Maximum Number of Intersections on the Chart', 'maximum-number-of-intersections-on-the-chart', 'Hard', 1]],
},
{
  id: 'cut-at-every-edge', emoji: '🎨', name: 'Cut at every edge', group: 'Plus one, minus one',
  signal: 'Describe what the overlaps look like', lc: [1943, 'Describe the Painting', 'describe-the-painting', 'Medium'],
  idea: ['Colors are painted over each other, and where they overlap, they **mix**. You have to describe the result: from where to where, with which mix. The clean way is to cut the line at every place where anything begins or ends.',
    'Between two neighboring cuts, **nothing happens**. So the mix is the same everywhere in there, and one number is enough. Collect the changes as usual: plus the color at the start, and minus the color at the end.',
    'But be careful: 1 + 6 and 2 + 5 both give 7. At this place, the sum doesn’t change, and still it’s a **different mix**. If you only cut where the sum changes, you miss it. So keep the edge, even if its change is 0.'],
  sort: 'All the edges.', keep: 'The change at each edge, even if it’s 0.', why: 'Between two neighboring edges, everything stays the same.', cost: 'O(n log n).',
  problem: 'Each piece of paint has a start, an end and a color, and all colors are different. Describe the line with as few parts as possible, each with the sum of its colors. Here: `[1,4,1], [1,4,6], [4,8,2], [4,8,5], [9,11,3]`.',
  trap: 'Where the sum is **0**, there’s no paint at all. Leave this part out.',
  code: `def splitPainting(segments):
    change = defaultdict(int)¤edges
    for start, end, color in segments:
        change[start] += color¤edges
        change[end] -= color¤edges
    pieces, mix = [], 0
    for start, end in pairwise(sorted(change)):¤sweep
        mix += change[start]¤sweep
        if mix:¤sweep
            pieces.append([start, end, mix])¤sweep
    return pieces¤done`, jump: 'Next part ⏭',
  run(add) {
    const S = [[1, 4, 1], [1, 4, 6], [4, 8, 2], [4, 8, 5], [9, 11, 3]], C = { 1: 7, 4: 0, 8: -7, 9: 3, 11: -3 }, E = [1, 4, 8, 9, 11], out = []; let mix = 0;
    const view = (i = -1, e = 0) => time(S, 11, { lo: 1, label: 'The paint, with the number of each color', rowOf: k => k % 2, cls: k => i >= 0 && S[k][0] <= E[i] && S[k][1] >= E[i + 1] ? 'now' : 'a', text: k => S[k][2], marks: e ? E.map(x => [x, 'line']) : [] }) + time(out.length ? out : [[1, 11]], 11, { lo: 1, label: 'The result', rowOf: () => 0, ticks: 0, cls: k => out.length ? k === out.length - 1 && i >= 0 && out[k][0] === E[i] ? 'hit' : 'nb' : 'ghost', text: k => out.length ? out[k][2] : '' });
    const m = i => panel('✂️', 'The change at each edge', chips(E.map((x, k) => [x, C[x] > 0 ? `+${C[x]}` : C[x], k === i ? 'got' : ''])));
    add('edges', 'Cut at **every edge**. At 4, the colors 1 and 6 end, and 2 and 5 begin: the change is 0, but the edge stays.', view(-1, 1), m(), { g: 1 });
    for (let i = 0; i < 4; i++) { mix += C[E[i]]; if (mix) out.push([E[i], E[i + 1], mix]); add('sweep', mix ? `From ${E[i]} to ${E[i + 1]}, the sum is **${mix}**.${E[i] === 4 ? ' It’s the same number as before, but a different mix. So it’s a **part of its own**.' : ' Write down this part.'}` : `From ${E[i]} to ${E[i + 1]}, the sum is 0. There’s **no paint** here, so leave it out.`, view(i, 1), m(i), { g: 1 }); }
    add('done', `The line has **${out.length}** parts. 🎉`, view(-1, 1) + facts({ Parts: out.length }), m(), { win: 1 });
    return out;
  }, expect: [[1, 4, 7], [4, 8, 7], [9, 11, 3]],
  quiz: [['Ten pieces of paint are given. How many parts can there be at most?', ['10', '19', '45'], 1, 'At most 20 edges, and between them 19 parts.'],
    ['Now two parts next to each other should be **joined** if their number is the same. What do you change?', ['Skip an edge if its change is 0', 'Sort the parts by their number', 'Paint each color only once'], 0, 'Then the edge at 4 disappears, and 1 to 8 is one part. That’s how the skyline problem works.']],
  practice: [[2015, 'Average Height of Buildings in Each Segment', 'average-height-of-buildings-in-each-segment', 'Medium', 1], [218, 'The Skyline Problem', 'the-skyline-problem', 'Hard'], [1094, 'Car Pooling', 'car-pooling', 'Medium'], [2132, 'Stamping the Grid', 'stamping-the-grid', 'Hard']],
},
{
  id: 'begun-minus-ended', emoji: '🌷', name: 'Begun minus ended', group: 'Plus one, minus one',
  signal: 'How many are active at exactly this time?', lc: [2251, 'Number of Flowers in Full Bloom', 'number-of-flowers-in-full-bloom', 'Hard'],
  idea: ['Many flowers are blooming, and people come at different times. How many are in bloom **right now**? For each person, you could go through all the flowers. But there’s a small formula that doesn’t need the pairs.',
    'Someone is active if they’ve begun and haven’t ended yet. So count how many have **begun**, and subtract how many have already **ended**. Whoever has ended must also have begun, so nothing goes wrong.',
    'That’s why you may **tear the intervals apart**: put all the starts into one sorted list, and all the ends into another one. Two binary searches per person, and that’s it. You don’t even have to sort the questions.'],
  sort: 'The starts and the ends, each on their own.', keep: 'Two sorted lists.', why: 'Whoever has ended has also begun. So the difference is exactly those who are still active.', cost: 'O((n + q) · log n).',
  problem: 'Each flower blooms from its start to its end, with both ends. How many flowers does each person see? Here: `[1,6], [3,7], [9,12], [4,13]`, and the people come at `2, 3, 7, 11`.',
  trap: 'On its last day, a flower is still in bloom. So for the ends, count only those that are **strictly smaller**: `bisect_left`.',
  code: `def fullBloomFlowers(flowers, people):
    starts = sorted(start for start, end in flowers)¤sort
    ends = sorted(end for start, end in flowers)¤sort
    answer = []
    for day in people:
        begun = bisect_right(starts, day)¤ask
        ended = bisect_left(ends, day)¤ask
        answer.append(begun - ended)¤ask
    return answer¤done`, jump: 'Next person ⏭',
  run(add) {
    const A = [[1, 6], [3, 7], [9, 12], [4, 13]], P = [2, 3, 7, 11], S = [1, 3, 4, 9], E = [6, 7, 12, 13], out = [];
    const view = (t = 0) => time(A, 13, { lo: 1, days: 1, label: 'The flowers', cls: k => t && A[k][0] <= t && t <= A[k][1] ? 'hit' : '', text: k => iv(A[k]), marks: t ? [[t + .5, 'line']] : [] }) + row(S, { label: 'All the starts, sorted', max: 46, cls: k => t && S[k] <= t ? 'a' : '' }) + row(E, { label: 'All the ends, sorted', max: 46, cls: k => t && E[k] < t ? 'bad' : '' }) + facts({ Answers: out.join(', ') || '–' });
    add('sort', 'Two lists: all the starts, and all the ends. Which end belongs to which start? **That’s not important.**', view(), '');
    P.forEach(t => { const b = S.filter(x => x <= t).length, e = E.filter(x => x < t).length; out.push(b - e); add('ask', `Day **${t}**: ${b} ${b > 1 ? 'have' : 'has'} begun (blue), and ${e || 'none'} ${e === 1 ? 'has' : 'have'} ended before (red).${t === 7 ? ' The one that ends today still counts!' : ''} So ${b} − ${e} = **${b - e}**.`, view(t), '', { g: 1 }); });
    add('done', `The answers are ${out.join(', ')}. 🎉`, view(), '', { win: 1 });
    return out;
  }, expect: [1, 2, 2, 2],
  quiz: [['50 have begun, and 20 have ended before today. How many are active?', ['20', '70', '30'], 2, '50 − 20 = 30. The 20 are part of the 50.'],
    ['You want to know **which** flowers are in bloom, and not only how many. Does the trick still work?', ['No, for that you need the pairs', 'Yes, with a third list', 'Yes, but only for sorted questions'], 0, 'Tearing them apart loses who belongs to whom. Then go through the time in order, and use a heap.']],
  practice: [[1851, 'Minimum Interval to Include Each Query', 'minimum-interval-to-include-each-query', 'Hard'], [2747, 'Count Zero Request Servers', 'count-zero-request-servers', 'Medium'], [2250, 'Count Number of Rectangles Containing Each Point', 'count-number-of-rectangles-containing-each-point', 'Medium'], [1182, 'Shortest Distance to Target Color', 'shortest-distance-to-target-color', 'Medium', 1]],
},
{
  id: 'ask-each-target', emoji: '🎯', name: 'Turn it around: ask each answer', group: 'Plus one, minus one',
  signal: 'All the pairs must reach the same number', lc: [1674, 'Minimum Moves to Make Array Complementary', 'minimum-moves-to-make-array-complementary', 'Medium'],
  idea: ['Each pair should have the same sum in the end, but **which one**? Nobody tells you. For each possible sum, you could go through all the pairs, but that’s n times the limit. So turn the question around.',
    'Take one pair and ask: which sums does it reach **for how much**? With no change, only a single one. With one change, a whole interval of sums. For all the others, it costs two. So each pair paints a few intervals onto the line of sums.',
    'You add up the paint of all the pairs with plus and minus at the edges, and at the end, you look for the **cheapest place**. Intervals don’t have to be times or places! They can also be possible answers.'],
  sort: 'Nothing. The possible sums are already in order.', keep: 'The change of the cost at each possible sum.', why: 'For each pair, the cost changes at only four places.', cost: 'O(n + limit).',
  problem: 'In one move, you replace a number by any number from 1 to `limit`. All pairs `nums[i] + nums[n − 1 − i]` should have the same sum. How many moves do you need? Here: `[1, 2, 4, 3]` and the limit 4.',
  trap: 'The smallest sum with one change is **a + 1**, where a is the smaller number, and the other one becomes 1.',
  code: `def minMoves(nums, limit):
    change = [0] * (2 * limit + 2)¤init
    for i in range(len(nums) // 2):
        smaller, larger = sorted((nums[i], nums[-1 - i]))¤pair
        change[2] += 2  # normally, two moves¤pair
        change[smaller + 1] -= 1  # from here, one is enough¤pair
        change[smaller + larger] -= 1  # the sum as it is¤pair
        change[smaller + larger + 1] += 1¤pair
        change[larger + limit + 1] += 1  # two again¤pair
    costs = list(accumulate(change))[2:-1]¤sum
    return min(costs)¤done`, jump: 'Next pair ⏭',
  run(add) {
    const P = [[1, 3], [2, 4]], L = 4, C = ([a, b]) => range(2, 8).map(s => s === a + b ? 0 : s > a && s <= b + L ? 1 : 2), tot = Array(7).fill(0); let n = 0;
    const co = v => v === 0 ? 'hit' : v === 1 ? 'a' : '';
    const view = (i = -1, end) => row([1, 2, 4, 3], { label: 'The numbers. Outer with outer, inner with inner', max: 48, cls: k => i === 0 && (k === 0 || k === 3) || i === 1 && (k === 1 || k === 2) ? 'now' : '' }) + time(range(0, 6).map(k => [k, k]), 6, { days: 1, ticks: 0, label: 'Possible sums', rowOf: () => 0, cls: () => 'num top', text: k => k + 2 }) + P.map((p, k) => below(n > k ? C(p) : Array(7).fill(null), `What ${p[0]} and ${p[1]} must pay`, { days: 1, cls: j => n > k ? co(C(p)[j]) : '' })).join('') + below(n === 2 && end ? tot : Array(7).fill(null), 'Both together', { days: 1, cls: j => end && tot[j] === 1 ? j === 2 ? 'hit' : 'a' : '' });
    add('init', 'The sums can be anything from 2 to 8. Which one is the cheapest?', view(), '');
    P.forEach((p, i) => { n++; C(p).forEach((c, k) => tot[k] += c); const [a, b] = p; add('pair', `The pair **${a} and ${b}**: the sum ${a + b} costs nothing. With one change, it reaches everything from ${a + 1} to ${Math.min(8, b + L)}. The rest costs two.`, view(i), '', { g: 1 }); });
    add('sum', 'Add up the costs of both pairs, for each sum. In the code, that’s the running sum over the changes.', view(-1, 1), '', { g: 1 });
    add('done', 'The cheapest sum costs **1** move: for example the sum 4, if the 4 becomes a 2. 🎉', view(-1, 1) + facts({ Moves: 1 }), '', { win: 1 });
    return 1;
  }, expect: 1,
  quiz: [['The pair is 3 and 5, and the limit is 6. Which sums are possible with at most **one** change?', ['From 4 to 11', 'From 2 to 12', 'From 6 to 10'], 0, 'The smallest one: 5 becomes 1, so 3 + 1 = 4. The largest one: 3 becomes 6, so 6 + 5 = 11.'],
    ['Each number may be moved by at most k. How do you find the most frequent value that’s possible?', ['Sort and take the number in the middle', 'Try all the values for every number', 'Each number paints from x − k to x + k'], 2, 'The place where most of the intervals overlap is the answer.']],
  practice: [[2779, 'Maximum Beauty of an Array After Applying Operation', 'maximum-beauty-of-an-array-after-applying-operation', 'Medium'], [1589, 'Maximum Sum Obtained of Any Permutation', 'maximum-sum-obtained-of-any-permutation', 'Medium'], [3224, 'Minimum Array Changes to Make Differences Equal', 'minimum-array-changes-to-make-differences-equal', 'Medium'], [1893, 'Check if All the Integers in a Range Are Covered', 'check-if-all-the-integers-in-a-range-are-covered', 'Easy']],
},
{
  id: 'around-the-corner', emoji: '🎡', name: 'Around the corner', group: 'Plus one, minus one',
  signal: 'Turn the array. Which position is the best?', lc: [798, 'Smallest Rotation with Highest Score', 'smallest-rotation-with-highest-score', 'Hard'],
  idea: ['You can turn the array by k places, and each position gives points. Trying each k costs O(n²). But again: don’t ask what each k is worth. Ask each number: **at which k** do you give me a point?',
    'If you turn, a number moves one place to the left each time. It gives a point as long as its place is large enough. So the good k are an interval. But then it falls out at the front and comes back **at the end**, and so this interval can go around the corner.',
    'An interval that wraps around is simply **two pieces**: from its start to the end, and from 0 to its end. For the second piece, add 1 at place 0. After that, it’s the normal sum over the changes, and the largest one wins.'],
  sort: 'Nothing. The turns are already in order.', keep: 'The change of the points at each turn.', why: 'Each number is good for one interval of turns, if you think of it as a circle.', cost: 'O(n).',
  problem: 'If you turn the array by k places to the left, you get a point for each number that’s not larger than its new place. Which k gives the most points? If it’s a tie, take the smallest one. Here: `[2, 3, 1, 4, 0]`.',
  trap: 'Does it wrap around? You see it if the start is **not smaller** than the end.',
  code: `def bestRotation(nums):
    n = len(nums)
    change = [0] * n¤init
    for i, num in enumerate(nums):
        start = (i + 1) % n  # now it's at the end¤find
        stop = (i + 1 - num) % n  # now it's too far left¤find
        change[start] += 1¤find
        change[stop] -= 1¤find
        if start >= stop:  # around the corner¤find
            change[0] += 1¤find
    points = list(accumulate(change))¤sum
    return points.index(max(points))¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [2, 3, 1, 4, 0], n = 5, good = (i, k) => A[i] <= (i - k + n) % n, st = {}; let shown = 0;
    const seg = i => { const a = (i + 1) % n, b = (i + 1 - A[i] + n) % n; return a < b ? [[a, b]] : [[a, n], [0, b]].filter(([x, y]) => x < y); };
    const all = A.flatMap((_, i) => seg(i).map(s => [i, s])), P = range(0, 4).map(k => A.filter((_, i) => good(i, k)).length);
    const view = (i = -1, end = 0) => row(A, { label: 'The numbers', max: 48, names: range(0, 4), cls: k => k === i ? 'now' : '' }) + time(all.map(x => x[1].map((y, j) => y - j)), 4, { days: 1, label: 'For each number, the turns where it gives a point', rowOf: k => all[k][0], cls: k => all[k][0] === i ? 'now' : all[k][0] < shown ? 'a' : 'none', text: k => A[all[k][0]] }) + below(end ? P : Array(5).fill(null), 'Points for each turn', { days: 1, cls: k => end && P[k] === 4 ? 'hit' : '' });
    add('init', 'We turn by 0, 1, 2, 3 or 4 places. Each number tells us which turns it likes.', view(), '');
    A.forEach((x, i) => { shown = i + 1; const s = seg(i), a = (i + 1) % n; add('find', x === 0 ? 'The number **0** is never too large. So it gives a point at **every** turn.' : `The number **${x}** at place ${i}. After ${a === 0 ? '5 turns, so 0 turns' : s1(a, 'turn')}, it’s at the very end, and good. It stays good for ${n - x} ${n - x > 1 ? 'turns' : 'turn'}: ${list(range(0, n - x - 1).map(k => (a + k) % n))}.${s.length > 1 ? ' That goes **around the corner**, so it’s two pieces.' : ''}`, view(i), '', { g: 1 }); });
    add('sum', 'Now count the bars above each turn. In the code, that’s the running sum.', view(-1, 1), '', { g: 1 });
    add('done', 'The best turn is **3**, with 4 points. 🎉', view(-1, 1) + facts({ Turn: 3 }), '', { win: 1 });
    return 3;
  }, expect: 3,
  quiz: [['A shop is open from 22:00 to 6:00. How do you write that for a sweep over one day?', ['From 6 to 22, with a minus sign', 'From 22 to 24, and from 0 to 6', 'From 22 to 6, as it is'], 1, 'Around the corner means two pieces.'],
    ['In an array of length n, the number is x. For how many turns does it give a point?', ['n − x', 'x', 'n + x'], 0, 'It must be at one of the places from x to n − 1, and it’s at each place exactly once.']],
  practice: [[1109, 'Corporate Flight Bookings', 'corporate-flight-bookings', 'Medium'], [995, 'Minimum Number of K Consecutive Bit Flips', 'minimum-number-of-k-consecutive-bit-flips', 'Hard'], [1526, 'Minimum Number of Increments on Subarrays to Form a Target Array', 'minimum-number-of-increments-on-subarrays-to-form-a-target-array', 'Hard'], [2381, 'Shifting Letters II', 'shifting-letters-ii', 'Medium']],
},
{
  id: 'only-when-you-need-it', emoji: '🧯', name: 'Only when you need it', group: 'Plus one, minus one',
  signal: 'How many of the queries do you need, in this order?', lc: [3356, 'Zero Array Transformation II', 'zero-array-transformation-ii', 'Medium'],
  idea: ['The queries come in a fixed order, and each one makes a whole range smaller. How many do you need, until everything can be 0? You could use binary search. But it works in **one single pass**, if you’re a little lazy.',
    'Walk through the array from left to right, and use a query only when the current place **isn’t strong enough**. Then take the next one, and one more, until it’s enough. If they run out, it’s impossible.',
    'Each query is one of three kinds. It’s **already over**: throw it away. It covers the current place: it helps at once. Or it begins later: note the +v for later. You never go back, neither in the array nor in the queries. That’s the whole trick.'],
  sort: 'Nothing. The order of the queries is fixed.', keep: 'The strength at the current place, and the changes for later.', why: 'All the places on the left are done. So only the current one can ask for more.', cost: 'O(n + q).',
  problem: 'Each query [a, b, v] can lower every number from a to b by up to v. How many of the first queries do you need, so that all the numbers can become 0? Here: `[2, 3, 1, 3]`, and the queries `[0,1,1], [1,3,2], [0,2,1], [2,3,1], [0,0,1]`.',
  trap: 'If the query begins **before** i, count v right now. The +v in the list would be behind us already.',
  code: `def minZeroArray(nums, queries):
    change = [0] * (len(nums) + 1)¤init
    power = used = 0¤init
    for i, need in enumerate(nums):
        power += change[i]¤move
        while power < need:
            if used == len(queries):
                return -1
            start, stop, amount = queries[used]¤more
            used += 1¤more
            if stop < i:¤more
                continue  # it's over already¤more
            change[stop + 1] -= amount¤more
            if start > i:  # for later¤more
                change[start] += amount¤more
            else:  # it helps at once¤more
                power += amount¤more
    return used¤done`, jump: 'Next step ⏭',
  run(add) {
    const A = [2, 3, 1, 3], Q = [[0, 1, 1], [1, 3, 2], [0, 2, 1], [2, 3, 1], [0, 0, 1]], C = Array(5).fill(0); let p = 0, u = 0;
    const view = (i = -1, now = -1) => below(A, 'The numbers', { days: 1, cls: k => k === i ? 'now' : k < i || i === 4 ? 'hit' : '' }) + time(Q, 3, { days: 1, label: 'The queries, in their fixed order', cls: k => k === now ? 'now' : k < u ? 'a' : 'dim', text: k => `−${Q[k][2]}` }) + facts({ 'Strength here': i < 0 || i > 3 ? '–' : p || '0', 'Queries used': u || '0' });
    add('init', 'We haven’t used a single query yet. Let’s see how long we can wait.', view(), '');
    A.forEach((x, i) => { p += C[i]; add('move', `Place ${i} needs **${x}**, and the strength here is **${p}**. ${p >= x ? 'That’s enough, so go on!' : 'That’s not enough.'}`, view(i), '', { g: 1 });
      while (p < x) { const k = u, [a, b, v] = Q[u++]; let t; if (b < i) t = 'is over already'; else { C[b + 1] -= v; if (a > i) { C[a] += v; t = `only begins at place ${a}. So **note it for later**`; } else { p += v; t = `covers place ${i}. So the strength is now **${p}**`; } } add('more', `Take the next query: it goes from ${a} to ${b}, and it ${t}.`, view(i, k), ''); } });
    add('done', `**${u}** queries are enough. We don’t need the last one. 🎉`, view(4).replace(/<span>Strength.*?<\/span>/, ''), '', { win: 1 });
    return u;
  }, expect: 4,
  quiz: [['Why is it right to take the queries only **when they’re needed**?', ['The order is fixed, so nothing is skipped', 'Because the later queries are always stronger', 'So that each one is used at least twice'], 0, 'If you need the seventh, you’ve also got the first six. So the only question is how many.'],
    ['Now you may choose **which** queries you use, as few as possible. What do you need?', ['The same code, but from right to left', 'A sorted list with all the strengths', 'A heap with the one that ends last'], 2, 'Of those that cover i, take the one that ends last. The same idea as with the film: whoever reaches the furthest helps most.']],
  practice: [[3355, 'Zero Array Transformation I', 'zero-array-transformation-i', 'Medium'], [3362, 'Zero Array Transformation III', 'zero-array-transformation-iii', 'Medium'], [1094, 'Car Pooling', 'car-pooling', 'Medium'], [2960, 'Count Tested Devices After Test Operations', 'count-tested-devices-after-test-operations', 'Easy']],
},
// ------------------------------------------------------------------ intervals that change
{
  id: 'keep-the-overlaps', emoji: '📚', name: 'Keep the overlaps, too', group: 'A calendar that changes',
  signal: 'Two at the same time are fine, but three aren’t', lc: [731, 'My Calendar II', 'my-calendar-ii', 'Medium'],
  idea: ['Two meetings at the same time are still OK, but three aren’t. You could count all of it again for each new booking. But there’s a nicer idea: keep a **second list**, with all the places that are already taken twice.',
    'Does the new meeting hit something in this second list? Then it would be the third one there: **refuse it**. If not, take it, and find out where it overlaps with the normal bookings. These overlaps are now taken twice, too.',
    'For that, you need the most important formula of all. Two intervals overlap if **each one begins before the other one ends**. And the overlap goes from the larger start to the smaller end. You can use both without thinking about any cases.'],
  sort: 'Nothing.', keep: 'All the bookings, and all their overlaps.', why: 'A third one is only possible where two are already.', cost: 'O(n) for each booking.',
  problem: 'Take each booking if there are never three at the same time because of it. The end doesn’t belong to it. Here: `[2,5), [8,10), [4,9), [3,6), [9,12), [5,8)`.',
  trap: 'First check **everything**, and only then write something down. A refused booking mustn’t leave a trace.',
  code: `class MyCalendarTwo:
    def __init__(self):
        self.once, self.twice = [], []¤init

    def book(self, start, end):
        for other_start, other_end in self.twice:¤check
            if start < other_end and other_start < end:¤check
                return False¤check
        for other_start, other_end in self.once:¤note
            if start < other_end and other_start < end:¤note
                self.twice.append((max(start, other_start),¤note
                                   min(end, other_end)))¤note
        self.once.append((start, end))¤note
        return True¤note`, jump: 'Next booking ⏭',
  run(add) {
    const A = [[2, 5], [8, 10], [4, 9], [3, 6], [9, 12], [5, 8]], T = [], out = [], bad = new Set(); const hit = ([a, b], [c, d]) => a < d && c < b;
    const view = (i = -1, n = 0, w = -1) => time(A, 12, { label: 'The bookings', cls: k => k === i ? bad.has(k) ? 'bad' : 'now' : bad.has(k) ? 'off' : k < (i < 0 ? out.length : i) ? 'a' : 'none', text: k => iv(A[k]) }) + time(T.length ? T : [[0, 12]], 12, { ticks: 0, rowOf: () => 0, label: 'Taken twice', cls: k => T.length ? k === w ? 'bad' : k >= T.length - n ? 'hit' : 'nb' : 'ghost' }) + facts({ Answers: out.map(x => x ? '✓' : '✗').join(' ') || '–' });
    add('init', 'Two lists: all the bookings, and the places that are **taken twice**. Both are empty.', view(), '');
    A.forEach((x, i) => { const w = T.findIndex(t => hit(t, x)); if (w >= 0) { bad.add(i); out.push(false); add('check', `[${x.join(', ')}) hits the part from ${T[w][0]} to ${T[w][1]}, which is already taken twice. That would be **three**, so refuse it.`, view(i, 0, w), '', { g: 1 }); return; }
      const o = A.slice(0, i).filter((y, k) => !bad.has(k) && hit(x, y)); const neu = o.map(y => [Math.max(x[0], y[0]), Math.min(x[1], y[1])]); T.push(...neu); out.push(true); add('note', `[${x.join(', ')}) doesn’t hit anything that’s taken twice. **Take it!** ${neu.length ? `New in the second list: ${list(neu.map(t => `**${t[0]} to ${t[1]}**`))}.` : 'It doesn’t overlap with anything, so nothing new is taken twice.'}`, view(i, neu.length), '', { g: 1 }); });
    add('note', `Five bookings are taken, and one is refused. 🎉`, view(), '', { win: 1 });
    return out;
  }, expect: [true, true, true, false, true, true],
  quiz: [['[3, 8) and [6, 11) overlap. From where to where?', ['From 3 to 11', 'From 6 to 8', 'From 3 to 6'], 1, 'The larger start and the smaller end.'],
    ['What does it mean if max(starts) isn’t smaller than min(ends)?', ['One of them lies inside the other', 'They’re exactly the same', 'They don’t overlap at all'], 2, 'Then the “overlap” would end before it begins. So there isn’t any.']],
  practice: [[729, 'My Calendar I', 'my-calendar-i', 'Medium'], [2446, 'Determine if Two Events Have Conflict', 'determine-if-two-events-have-conflict', 'Easy'], [986, 'Interval List Intersections', 'interval-list-intersections', 'Medium'], [3047, 'Find the Largest Area of Square Inside Two Rectangles', 'find-the-largest-area-of-square-inside-two-rectangles', 'Medium']],
},
{
  id: 'one-list-of-edges', emoji: '📐', name: 'One list of edges', group: 'A calendar that changes',
  signal: 'Add ranges, remove ranges, ask for ranges', lc: [715, 'Range Module', 'range-module', 'Hard'],
  idea: ['Ranges are added, removed, and asked for. With a list of pairs, you get a lot of cases: cut off on the left, cut off on the right, split in the middle. There’s a way to write all of it with **almost no cases**.',
    'Keep only a sorted list of **edges**: in, out, in, out … Then binary search tells you where a place is, and one number is enough. If there’s an even number of edges to the left, you’re outside. If it’s odd, you’re inside.',
    'To change a range, throw away all the edges in it, and set new ones at its ends, but **only if they’re needed**. If you add something, and you’re already inside at the left end, then there’s no edge there. That’s all, and removing works in the same way.'],
  sort: 'The edges, always.', keep: 'Only the places where inside and outside change.', why: 'Between two edges, nothing changes. So odd or even tells you everything.', cost: 'O(n) for each change, and O(log n) for each question.',
  problem: 'Add ranges, remove ranges, and answer if a whole range is inside. The right end never belongs to it. Here: add `[2,7)` and `[9,12)`, ask `[3,6)`, add `[5,10)`, remove `[4,6)`, ask `[5,8)`.',
  trap: 'For the left end, use `bisect_left`, and for the right end `bisect_right`. So ranges that **touch** each other grow together.',
  code: `class RangeModule:
    def __init__(self):¤init
        self.edges = []¤init

    def change(self, left, right, inside):
        first = bisect_left(self.edges, left)¤change
        last = bisect_right(self.edges, right)¤change
        new_edges = []¤change
        if first % 2 == inside:¤change
            new_edges.append(left)¤change
        if last % 2 == inside:¤change
            new_edges.append(right)¤change
        self.edges[first:last] = new_edges¤change

    def addRange(self, left, right):¤change
        self.change(left, right, 0)¤change
    def removeRange(self, left, right):¤change
        self.change(left, right, 1)¤change

    def queryRange(self, left, right):
        first = bisect_right(self.edges, left)¤ask
        last = bisect_left(self.edges, right)¤ask
        return first == last and first % 2 == 1¤ask`, jump: 'Next command ⏭',
  run(add) {
    let E = []; const out = [], O = [['add', 2, 7], ['add', 9, 12], ['ask', 3, 6], ['add', 5, 10], ['remove', 4, 6], ['ask', 5, 8]];
    const prs = L => range(0, L.length / 2 - 1).map(k => [L[2 * k], L[2 * k + 1]]);
    const view = (o, ok) => time([...prs(E), o ? o.slice(1) : [0, 13]], 13, { label: 'What’s inside, and the command below it', rowOf: k => k < E.length / 2 ? 0 : 1, cls: k => k < E.length / 2 ? 'a' : !o ? 'none' : ok === undefined ? o[0] === 'add' ? 'hit' : o[0] === 'remove' ? 'bad' : 'now' : ok ? 'hit' : 'bad', text: k => k < E.length / 2 ? '' : o ? o[0] : '' }) + row(range(0, 5).map(k => E[k] ?? ''), { label: 'The edges', max: 46, names: ['in', 'out', 'in', 'out', 'in', 'out'], cls: k => k < E.length ? k % 2 ? 'nb' : 'a' : 'ghost' }) + facts({ Answers: out.map(x => x ? 'yes' : 'no').join(', ') || '–' });
    add('init', 'Nothing is inside. The list of edges is **empty**.', view(), '');
    for (const o of O) { const [w, a, b] = o; if (w === 'ask') { const i = E.filter(x => x <= a).length, j = E.filter(x => x < b).length, r = i === j && i % 2 === 1; out.push(r); add('ask', `Is [${a}, ${b}) completely inside? Left of ${a}, there ${i === 1 ? 'is **1** edge' : `are **${i}** edges`}, so ${i % 2 ? 'we’re inside' : 'we’re **outside**'} there. ${r ? 'And there’s no other edge up to the end: **yes**!' : i % 2 ? 'But there’s another edge on the way: **no**.' : 'So: **no**.'}`, view(o, r), '', { g: 1 }); continue; }
      const ins = w === 'remove' ? 1 : 0, i = E.filter(x => x < a).length, j = E.filter(x => x <= b).length, gone = E.slice(i, j); const neu = [...(i % 2 === ins ? [a] : []), ...(j % 2 === ins ? [b] : [])]; E = [...E.slice(0, i), ...neu, ...E.slice(j)];
      add('change', `**${w === 'add' ? 'Add' : 'Remove'}** [${a}, ${b}). ${gone.length ? `The edges ${list(gone)} lie in it, so they go. ` : 'There’s no edge in it. '}${neu.length ? `New edges: **${list(neu)}**.` : 'On both sides, we’re inside already. So **no new edge**: everything grows together.'}`, view(o), '', { g: 1 }); }
    add('ask', 'Both questions are answered: 5 isn’t inside anymore. 🎉', view(), '', { win: 1 });
    return out;
  }, expect: [true, false],
  quiz: [['The edges are [1, 4, 6, 9]. Is place 5 inside?', ['Yes, it’s between 4 and 6', 'You can’t know that from the edges', 'No, two edges are on its left'], 2, 'Two is even, so we’re outside. Inside are 1 to 4, and 6 to 9.'],
    ['You remove [3, 5) from the range [1, 9). How many edges are there afterward?', ['2', '4', '3'], 1, '1, 3, 5, 9. Both ends lie inside, so both of them become new edges.']],
  practice: [[1272, 'Remove Interval', 'remove-interval', 'Medium', 1], [57, 'Insert Interval', 'insert-interval', 'Medium'], [2276, 'Count Integers in Intervals', 'count-integers-in-intervals', 'Hard'], [3161, 'Block Placement Queries', 'block-placement-queries', 'Hard']],
},
{
  id: 'only-the-ends-know', emoji: '🪢', name: 'Only the ends know', group: 'A calendar that changes',
  signal: 'Numbers come one by one and grow together', lc: [352, 'Data Stream as Disjoint Intervals', 'data-stream-as-disjoint-intervals', 'Hard'],
  idea: ['Numbers come in, one after the other, and neighbors should **melt into intervals**. If 5 comes, and there are already 3 to 4 and 6 to 8, then all of it becomes 3 to 8. With a sorted list, you’d have to search and move things around.',
    'But what can happen to an interval? It can only grow **at its ends**. So the numbers in the middle don’t have to know anything. It’s enough if the left end knows the right one, and the right end knows the left one.',
    'A new number x asks only two neighbors: does an interval **end** at x − 1? Does one **begin** at x + 1? Take over their other ends, and write down the new pair. That’s O(1) for each number, without sorting and without union-find.'],
  sort: 'Only when somebody asks.', keep: 'For each left end the right one, and the other way around.', why: 'A new number can only touch an interval at its ends.', cost: 'O(1) for each number, and O(k log k) for the list.',
  problem: 'Numbers come one by one. At the end, return all of them as separate intervals, in order. Here: 1, 3, 7, 2, 6, 2.',
  trap: 'If a number comes for the **second time**, ignore it. Otherwise, it would become a new little interval inside of another.',
  code: `class SummaryRanges:
    def __init__(self):
        self.seen = set()¤init
        self.right_of, self.left_of = {}, {}¤init

    def addNum(self, value):
        if value in self.seen:¤twice
            return¤twice
        self.seen.add(value)
        left = self.left_of.pop(value - 1, value)¤add
        right = self.right_of.pop(value + 1, value)¤add
        self.right_of[left] = right¤add
        self.left_of[right] = left¤add

    def getIntervals(self):
        ranges = self.right_of.items()¤done
        return sorted([left, right] for left, right in ranges)¤done`, jump: 'Next number ⏭',
  run(add) {
    const R = {}, L = {}, seen = new Set();
    const ivs = () => Object.entries(R).map(([a, b]) => [+a, b]);
    const view = (x, w = -1) => { const V = ivs(); return below(range(1, 7).map(k => seen.has(k) ? k : null), 'The numbers so far', { lo: 1, days: 1, cls: k => k + 1 === x ? 'now' : '' }) + time(V.length ? V : [[1, 7]], 7, { lo: 1, days: 1, ticks: 0, rowOf: () => 0, label: 'The intervals', cls: k => !V.length ? 'ghost' : V[k][0] === w ? 'hit' : 'a', text: k => V.length ? V[k][0] === V[k][1] ? V[k][0] : iv(V[k]) : '' }); };
    const m = () => panel('👉', 'Each left end knows the right one', chips(Object.entries(R))) + panel('👈', 'Each right end knows the left one', chips(Object.entries(L)));
    add('init', 'No numbers yet, and two empty dictionaries.', view(), m());
    for (const x of [1, 3, 7, 2, 6, 2]) { if (seen.has(x)) { add('twice', `Another **${x}**. We’ve seen it before, so there’s nothing to do.`, view(x), m(), { g: 1 }); continue; } seen.add(x); let a = x, b = x; const l = L[x - 1] !== undefined, r = R[x + 1] !== undefined; if (l) { a = L[x - 1]; delete L[x - 1]; } if (r) { b = R[x + 1]; delete R[x + 1]; } R[a] = b; L[b] = a;
      add('add', `The number **${x}**. ${l && r ? `One interval ends at ${x - 1}, and another one begins at ${x + 1}. So the ${x} **joins both** of them: ${a} to ${b}.` : l ? `One ends at ${x - 1}, so it grows: ${a} to ${b}.` : r ? `One begins at ${x + 1}, so it grows to the left: **${a} to ${b}**.` : 'No neighbor is there yet. So it’s an **interval of its own**.'}`, view(x, a), m(), { g: 1 }); }
    const o = ivs().sort((p, q) => p[0] - q[0]); add('done', `Sorted by the left end: ${list(o.map(iv))}. 🎉`, view() + facts({ Intervals: o.length }), m(), { win: 1 });
    return o;
  }, expect: [[1, 3], [6, 7]],
  quiz: [['There are the intervals 1–4 and 6–9. Now 5 comes. How many entries change in the dictionaries?', ['All nine numbers', 'None at all', 'Only those for 1, 4, 6 and 9'], 2, '4 and 6 disappear, and 1 and 9 now know each other. Nobody touches the middle.'],
    ['How do you find the length of the longest run of numbers like this?', ['After each number, look at b − a + 1', 'Sort the dictionary after each number', 'Count how many numbers there are'], 0, 'That solves Longest Consecutive Sequence in one pass.']],
  practice: [[128, 'Longest Consecutive Sequence', 'longest-consecutive-sequence', 'Medium'], [57, 'Insert Interval', 'insert-interval', 'Medium'], [1562, 'Find Latest Group of Size M', 'find-latest-group-of-size-m', 'Medium'], [2276, 'Count Integers in Intervals', 'count-integers-in-intervals', 'Hard']],
},
{
  id: 'jump-over-the-paint', emoji: '🖌️', name: 'Jump over the paint', group: 'A calendar that changes',
  signal: 'Each place counts only the first time', lc: [2158, 'Amount of New Area Painted Each Day', 'amount-of-new-area-painted-each-day', 'Hard', 1],
  idea: ['Every day, you paint a part of a wall, and you want to know how much of it is **new**. If you go through each cell again and again, although it’s painted already, it takes forever: 100,000 days with 50,000 cells each.',
    'So leave a **sign** at each painted cell: “From here, you can go on at place 7.” Whoever comes later doesn’t walk through the paint, but jumps over it. A new cell simply points to the next one.',
    'And on the way, make the signs **better**: every cell that you visit now points at least to the end of today’s part. So the next one jumps even further. This is union-find in a simple dress, and it always helps when something is used up only once.'],
  sort: 'Nothing.', keep: 'For each painted cell, where to go on.', why: 'Everything between a cell and its sign is already painted.', cost: 'Nearly O(n) in total, because the signs get longer and longer.',
  problem: 'Every day, you paint from a to b, and the cell b doesn’t belong to it. How many **new** cells are there each day? Here: `[1,4), [5,7), [2,8), [3,9)`.',
  trap: 'Read the **old sign** first, and only then write the new one. Otherwise, you jump over cells that aren’t painted yet.',
  code: `def amountPainted(paint):
    next_cell = {}  # painted cell: where to go on¤init
    answer = []
    for cell, end in paint:
        fresh = 0¤jump
        while cell < end:
            after = next_cell.get(cell, cell + 1)¤jump
            fresh += cell not in next_cell¤jump
            next_cell[cell] = max(after, end)¤jump
            cell = after¤jump
        answer.append(fresh)¤jump
    return answer¤done`, jump: 'Next day ⏭',
  run(add) {
    const P = [[1, 4], [5, 7], [2, 8], [3, 9]], S = Array(9).fill(null), out = [], c = range(1, 8);
    const view = (d = -1, a = -1, neu = [], old) => time(P, 9, { lo: 1, label: 'What’s painted each day', cls: k => k === d ? 'now' : k < d || d < 0 && out.length ? 'dim' : '', text: k => `day ${k + 1}`, marks: [] }) + below(c.map(x => S[x]), 'The signs: from this cell, go on at …', { lo: 1, cls: k => neu.includes(k + 1) ? 'hit' : k + 1 === a ? 'now' : S[k + 1] !== null ? 'a' : '' }) + facts({ 'New cells': out.join(', ') || '–' });
    add('init', 'Four days, and a wall with eight cells. There are no signs yet.', view(), '');
    P.forEach(([s, b], d) => { let a = s, n = 0; const N = [], J = []; if (d < 2) { while (a < b) { S[a] = b; N.push(a); n++; a++; } add('jump', `Day ${d + 1}, from ${s} to ${b}. All the cells are new, and each one gets a sign: go on at **${b}**.`, view(d, -1, N), '', { g: 1 }); }
      else { let first = 1; while (a < b) { const was = S[a], af = was ?? a + 1; S[a] = Math.max(af, b); if (was === null) { n++; N.push(a); } add('jump', `${first ? `Day ${d + 1}, from ${s} to ${b}. ` : ''}Cell **${a}** ${was === null ? '**is new**! Paint it, and go to the next one' : `is painted. Its sign says: go on at **${was}**`}. The new sign says ${S[a]}${was !== null && S[a] > was ? ', so next time, we jump further' : ''}.`, view(d, a, was === null ? [a] : []), '', first ? { g: 1 } : {}); first = 0; a = af; } }
      out.push(n); });
    add('done', `The new cells of each day: **${out.join(', ')}**. 🎉`, view(), '', { win: 1 });
    return out;
  }, expect: [3, 2, 2, 1],
  quiz: [['Cell 4 has the sign 9. What does that tell you?', ['The cells from 4 to 8 are all painted', 'Cell 4 has been painted nine times', 'Cell 9 is painted, too'], 0, 'You can jump to 9, because there’s nothing left to do before it. Cell 9 itself may still be empty.'],
    ['Why do you write the **larger** one of the old sign and b?', ['So that the signs are always sorted', 'The old sign may lead further', 'Because b doesn’t belong to the part'], 1, 'If cell 2 already says 9, and today you only paint up to 5, then 9 is still the better sign.']],
  practice: [[2612, 'Minimum Reverse Operations', 'minimum-reverse-operations', 'Hard'], [1488, 'Avoid Flood in The City', 'avoid-flood-in-the-city', 'Medium'], [1851, 'Minimum Interval to Include Each Query', 'minimum-interval-to-include-each-query', 'Hard'], [699, 'Falling Squares', 'falling-squares', 'Hard']],
},
// ------------------------------------------------------------------ two dimensions
{
  id: 'look-from-one-side', emoji: '🔦', name: 'Look from one side', group: 'Two dimensions',
  signal: 'Straight cuts through rectangles', lc: [3394, 'Check if Grid can be Cut into Sections', 'check-if-grid-can-be-cut-into-sections', 'Medium'],
  idea: ['A sheet is full of rectangles, and you want to make two straight cuts without hitting one. That sounds like geometry. But hold a **lamp** on one side of the sheet, and look at the shadows on the other side!',
    'Each rectangle throws a shadow on the axis, and that’s simply an **interval**. A vertical cut only wants to know where they are from left to right. How high they are isn’t important. So two dimensions become one.',
    'Now count the groups of shadows that are connected. Between two groups, you can cut. For **three parts**, you need three groups. Do it once for x and once for y, with the same function. Whenever you see rectangles, ask: is one direction enough?'],
  sort: 'The shadows, by start.', keep: 'The furthest end, and the number of groups.', why: 'A straight cut hits a rectangle exactly when it hits its shadow.', cost: 'O(n log n), done twice.',
  problem: 'Can you divide the sheet into three parts with two parallel cuts, so that no rectangle is cut and each part has at least one? Here: `[0,0,2,2], [2,1,4,2], [0,2,3,3], [4,2,5,3], [0,3,4,5]` on a 5 × 5 sheet.',
  trap: 'Shadows that only **touch** can still be cut there. So a new group begins with `start >= end`, not with `>`.',
  code: `def checkValidCuts(n, rectangles):
    def groups(axis):
        count = end = 0
        sides = [(rect[axis], rect[axis + 2])¤look
                 for rect in rectangles]¤look
        for start, stop in sorted(sides):¤look
            count += start >= end  # a new group¤count
            end = max(end, stop)¤count
        return count
    return groups(0) >= 3 or groups(1) >= 3¤done`, jump: 'Next side ⏭',
  run(add) {
    const R = [[0, 0, 2, 2], [2, 1, 4, 2], [0, 2, 3, 3], [4, 2, 5, 3], [0, 3, 4, 5]], N = 'ABCDE';
    const sh = k => R.map((r, i) => [r[k], r[k + 2], i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const view = (k = 0, now = -1, cuts = []) => plane(R, 5, 5, { label: 'The sheet', text: i => N[i], cls: i => i === now ? 'now' : 'a', marks: k ? [] : cuts.map(c => [c, 'line']), rows: k ? cuts : [] }) + time(sh(k).map(x => x.slice(0, 2)), 5, { label: k ? 'The shadows on the left side, from bottom to top' : 'The shadows on the lower edge, from left to right', cls: i => sh(k)[i][2] === now ? 'now' : 'nb', text: i => N[sh(k)[i][2]], marks: cuts.map(c => [c, 'line']) });
    add('look', 'Five rectangles on a sheet. Light from **above** throws their shadows onto the lower edge.', view(0), '', { g: 1 });
    let c, cuts; const go = k => { c = 0; cuts = []; let e = 0; for (const [a, b, i] of sh(k)) { const nw = a >= e; if (nw) { c++; if (a) cuts.push(a); } add('count', nw ? `The shadow of **${N[i]}** begins at ${a}, and ${c > 1 ? `everything before it has ended by ${e}` : 'it’s the first one'}. So it’s a **new group**: number ${c}.` : `The shadow of **${N[i]}** begins at ${a}, but the group reaches up to ${e}. So it belongs to it.`, view(k, i, [...cuts]), ''); e = Math.max(e, b); } };
    go(0); add('count', `From left to right, there are only **${c}** groups. That’s one cut, but we need two.`, view(0, -1, cuts), '');
    add('look', 'Now with light from the **side**. The same code, but with the other two numbers.', view(1), '', { g: 1 });
    go(1); add('done', `From bottom to top, there are **${c}** groups. So two cuts work: at ${list(cuts)}. 🎉`, view(1, -1, cuts) + facts({ Possible: 'yes' }), '', { win: 1 });
    return c >= 3;
  }, expect: true,
  quiz: [['When do two rectangles overlap?', ['If their shadows overlap on one side', 'If their shadows overlap on both sides', 'If one of the corners lies inside the other'], 1, 'Both the x intervals and the y intervals must overlap. And two rectangles can form a cross, without any corner inside.'],
    ['With balloons on a wall, each arrow flies straight up. What’s important?', ['Only their shadow on the ground', 'The area of each of the balloons', 'Only how high they hang'], 0, 'That’s why the problem with the balloons is really only one line.']],
  practice: [[836, 'Rectangle Overlap', 'rectangle-overlap', 'Easy'], [223, 'Rectangle Area', 'rectangle-area', 'Medium'], [452, 'Minimum Number of Arrows to Burst Balloons', 'minimum-number-of-arrows-to-burst-balloons', 'Medium'], [3047, 'Find the Largest Area of Square Inside Two Rectangles', 'find-the-largest-area-of-square-inside-two-rectangles', 'Medium']],
},
{
  id: 'sweep-the-plane', emoji: '🧹', name: 'Sweep the plane', group: 'Two dimensions',
  signal: 'The area of many rectangles together', lc: [850, 'Rectangle Area II', 'rectangle-area-ii', 'Hard'],
  idea: ['How large is the area that’s covered by all the rectangles together? If you simply add them up, you count the overlaps twice. And subtracting them gets **messy**, as soon as three of them lie on top of each other.',
    'So cut the plane into vertical **strips**, at every left and right side of a rectangle. In such a strip, nothing changes from left to right. Each rectangle either goes all the way through it, or it isn’t there at all.',
    'So in a strip, only the heights are left, and they’re intervals: how long are they **together**? You know that one. Multiply it by the width of the strip, and add up. A 2-D problem has become a few 1-D problems.'],
  sort: 'All the x edges, and the rectangles by their lower side.', keep: 'How high the current strip is filled.', why: 'Between two neighboring edges, the same rectangles are always there.', cost: 'O(n²).',
  problem: 'How large is the area that’s covered by at least one rectangle? Here: `[0,0,3,2], [1,1,4,4], [2,3,6,5]`.',
  trap: 'Start each piece at `max(y1, end)`, or you’ll count the overlap in the strip **twice**.',
  code: `def rectangleArea(rectangles):
    xs = sorted({x for rect in rectangles¤cut
                 for x in rect[::2]})¤cut
    rectangles.sort(key=lambda rect: rect[1])  # from below¤cut
    area = 0
    for left, right in pairwise(xs):
        covered = end = 0
        for x1, y1, x2, y2 in rectangles:
            if x1 <= left and right <= x2:¤strip
                covered += max(0, y2 - max(y1, end))¤strip
                end = max(end, y2)¤strip
        area += covered * (right - left)¤strip
    return area % (10**9 + 7)¤done`, jump: 'Next strip ⏭',
  run(add) {
    const R = [[0, 0, 3, 2], [1, 1, 4, 4], [2, 3, 6, 5]], X = [0, 1, 2, 3, 4, 6]; let area = 0; const F = [];
    const view = (k = -1, m = 1) => plane([...R, ...F], 6, 5, { label: 'The rectangles, and the strips', text: i => i < 3 ? 'ABC'[i] : '', cls: i => i < 3 ? 'a corner' : k >= 0 && F[i - 3][0] === X[k] ? 'fill now' : 'fill hit', marks: m ? X.map(x => [x, 'line']) : [] }) + facts({ Area: area || '0' });
    add('cut', 'Three rectangles that overlap. How large is the covered area?', view(-1, 0), '');
    add('cut', 'Cut at every left and right side. That gives **five strips**, and nothing changes inside of a strip.', view(), '', { g: 1 });
    for (let k = 0; k < 5; k++) { const [l, r] = [X[k], X[k + 1]], T = R.map((q, i) => [...q, i]).filter(q => q[0] <= l && r <= q[2]).sort((a, b) => a[1] - b[1]); let h = 0, e = 0; const P = []; for (const [, a, , b] of T) { const s = Math.max(a, e); if (b > s) { h += b - s; P.push(b - s); F.push([l, s, r, b]); } e = Math.max(e, b); } area += h * (r - l); add('strip', `The strip from ${l} to ${r}, with ${list(T.map(q => 'ABC'[q[4]]))}. Filled from below: ${P.length > 1 ? `${P.join(' + ')} = ` : ''}**${h}** high. And ${r - l} wide, so plus **${h * (r - l)}**.`, view(k), '', { g: 1 }); }
    add('done', `Together, that’s **${area}**. 🎉`, view(-1, 0), '', { win: 1 });
    return area;
  }, expect: 19,
  quiz: [['The coordinates go up to 10⁹, but there are only 200 rectangles. How many strips are there at most?', ['10⁹', '200', '399'], 2, '400 edges, and between them 399 strips. The size of the numbers doesn’t matter.'],
    ['For just **two** rectangles, what’s faster?', ['Also strips, nothing else works', 'Both areas, minus the overlap', 'Count all of the little squares'], 1, 'The overlap is again max of the starts and min of the ends, once for x and once for y.']],
  practice: [[223, 'Rectangle Area', 'rectangle-area', 'Medium'], [3454, 'Separate Squares II', 'separate-squares-ii', 'Hard'], [218, 'The Skyline Problem', 'the-skyline-problem', 'Hard'], [699, 'Falling Squares', 'falling-squares', 'Hard']],
},
{
  id: 'corners-cancel', emoji: '🧩', name: 'Corners cancel out', group: 'Two dimensions',
  signal: 'Do the pieces fit together exactly?', lc: [391, 'Perfect Rectangle', 'perfect-rectangle', 'Hard'],
  idea: ['Do many small rectangles together form one large one, without holes and without overlaps? The **area** is the first test: it must be the same. But that’s not enough. A hole and an overlap can cancel each other out.',
    'So look at the **corners**. Where the pieces meet in the middle, two or four corners always come together. So use a set: if a corner isn’t in there yet, put it in. If it’s already there, take it out. Everything that comes in pairs disappears.',
    'At the end, only the **four outer corners** may be left. If any other one is left, there’s a hole or an overlap. This idea is like +1 and −1: you never look at the middle, you only watch what’s left over at the edge.'],
  sort: 'Nothing.', keep: 'A set with all the corners that appear an odd number of times.', why: 'Inside, corners always meet in pairs. Only the outer four are alone.', cost: 'O(n).',
  problem: 'Do all the pieces together form exactly one rectangle? Here: `[1,1,3,3], [3,1,4,2], [3,2,4,4], [1,3,2,4], [2,3,3,4]`.',
  trap: 'You need **both** tests. If two pieces lie exactly on top of each other, their corners cancel out, and only the area notices it.',
  code: `def isRectangleCover(rectangles):
    area, corners = 0, set()¤init
    for left, bottom, right, top in rectangles:
        area += (right - left) * (top - bottom)¤add
        corners ^= {(left, bottom), (left, top),¤add
                    (right, bottom), (right, top)}¤add
    left, bottom = min(corners, default=(0, 0))¤test
    right, top = max(corners, default=(0, 0))¤test
    outer = {(left, bottom), (left, top),¤done
             (right, bottom), (right, top)}¤done
    size = (right - left) * (top - bottom)¤done
    return corners == outer and area == size > 0¤done`, jump: 'Next piece ⏭',
  run(add) {
    const R = [[1, 1, 3, 3], [3, 1, 4, 2], [3, 2, 4, 4], [1, 3, 2, 4], [2, 3, 3, 4]].map(r => r.map(x => x - 1)), S = new Set(); let area = 0;
    const view = (k = -1, gone = [], n = 5) => plane(R.slice(0, n), 3, 3, { unit: 66, label: 'The pieces, and the corners that are left', cls: i => i === k ? 'now' : 'a', dots: [...[...S].map(s => [...s.split(',').map(Number), 'on']), ...gone.map(s => [...s.split(',').map(Number), 'gone'])] }) + facts({ Area: area || '0', Corners: S.size || '0' });
    add('init', 'Five pieces. Do they form **one** rectangle? We put them down one after the other.', view(-1, [], 0), '');
    R.forEach(([a, b, c, d], i) => { area += (c - a) * (d - b); const gone = [], neu = []; for (const p of [[a, b], [a, d], [c, b], [c, d]].map(String)) if (S.has(p)) { S.delete(p); gone.push(p); } else { S.add(p); neu.push(p); } add('add', `Piece ${i + 1}, with the area ${(c - a) * (d - b)}. ${neu.length ? `**${neu.length}** corners are new` : 'No corner is new'}${gone.length ? `, and **${gone.length}** ${gone.length > 1 ? 'were' : 'was'} already there, so ${gone.length > 1 ? 'they disappear' : 'it disappears'} (the empty ${gone.length > 1 ? 'circles' : 'circle'})` : ''}.`.replace('**1** corners are', '**1** corner is'), view(i, gone, i + 1), '', { g: 1 }); });
    add('test', 'Exactly **four** corners are left, and they form a rectangle of 3 · 3 = 9.', view(), '', { g: 1 });
    add('done', 'And the area of all the pieces is 9, too. So **everything fits**. 🎉', view() + facts({ Fits: 'yes' }), '', { win: 1 });
    return S.size === 4 && area === 9;
  }, expect: true,
  quiz: [['The area is right, but **six** corners are left. What does that mean?', ['There’s a hole and an overlap somewhere', 'One of the pieces is simply turned around', 'Everything fits, two are just left over'], 0, 'If everything fit, all the inner corners would have met their partners.'],
    ['Which other problem uses “pairs cancel each other out”?', ['Find the longest path in a tree', 'Sort numbers by their digits', 'Find the only number that appears once'], 2, 'There, it’s XOR over the numbers. A set that you put in and take out does the same.']],
  practice: [[939, 'Minimum Area Rectangle', 'minimum-area-rectangle', 'Medium'], [836, 'Rectangle Overlap', 'rectangle-overlap', 'Easy'], [136, 'Single Number', 'single-number', 'Easy'], [3047, 'Find the Largest Area of Square Inside Two Rectangles', 'find-the-largest-area-of-square-inside-two-rectangles', 'Medium']],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[57, 'Insert Interval', 'insert-interval', 'Medium'], 'Copy those before it, melt the ones that overlap, copy the rest.'],
  [[56, 'Merge Intervals', 'merge-intervals', 'Medium'], 'Sort by start. If it overlaps with the last one, move its end.'],
  [[435, 'Non-overlapping Intervals', 'non-overlapping-intervals', 'Medium'], 'Sort by end, and keep whoever ends first.'],
  [[252, 'Meeting Rooms', 'meeting-rooms', 'Easy', 1], 'After sorting, nobody may begin before the last one ends.'],
  [[253, 'Meeting Rooms II', 'meeting-rooms-ii', 'Medium', 1], 'Plus one at each start, minus one at each end.'],
  [[1851, 'Minimum Interval to Include Each Query', 'minimum-interval-to-include-each-query', 'Hard'], 'Sort the questions, too, and keep the shortest ones in a heap.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
