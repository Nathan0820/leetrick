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

// Towers of blocks. unit = the height of one block in pixels, room = the highest one that must fit.
const towers = (vals, { label = '', cls = () => '', names, unit = 18, room = Math.max(...vals), max = 44, text = v => v } = {}) => `<div class="rowwrap">${label ? lab(label) : ''}<div class="towers" style="grid-template-columns:repeat(${vals.length},minmax(0,${max}px));--u:${unit}px;height:${room * unit + 26}px">${vals.map((v, i) => `<div><b>${v === null ? '' : text(v, i)}</b><i class="${cls(i)}" style="height:${(v || 0) * unit}px"></i></div>`).join('')}</div>${names ? `<div class="towers names" style="grid-template-columns:repeat(${vals.length},minmax(0,${max}px))">${names.map(x => `<small>${x}</small>`).join('')}</div>` : ''}</div>`;

const LESSONS = [
// ------------------------------------------------------------------ order
{
  id: 'swap-two-neighbors', emoji: '🔁', name: 'Swap two neighbors', group: 'Which one comes first?',
  signal: 'You must do everything, but in which order?', lc: [1665, 'Minimum Initial Energy to Finish Tasks', 'minimum-initial-energy-to-finish-tasks', 'Hard'],
  idea: ['You have to do all the tasks, and only the order is up to you. For n tasks, there are n! orders. How should you ever find the best one? Look at only **two of them**, right next to each other, and ask: which one should come first?',
    'Take the tasks A and B. If A comes first, you need enough for A, and what A costs plus enough for B. Then turn it around, and compare. A little calculation shows: the one with the **larger rest** goes first, that’s the minimum minus the cost.',
    'If a swap of two neighbors never makes it worse, you can swap your way to the sorted order. So sorting is the best of all n! orders. This is called an **exchange argument**, and it’s the most important proof in this chapter.'],
  take: 'The task with the largest minimum − cost.', safe: 'Swapping two neighbors that are in the wrong order never makes it worse.', fail: 'If the effect of a swap also depends on the other tasks.', cost: 'O(n log n).',
  problem: 'Each task costs energy, but you may only begin it if you have a certain minimum. How much energy do you need at the start to do all of them? Here as [cost, minimum]: `[1,3], [5,6], [2,7], [3,4]`.',
  trap: 'Don’t sort by the **minimum** alone. A task that needs a lot and also costs a lot isn’t urgent.',
  code: `def minimumEffort(tasks):
    tasks.sort(key=lambda task: task[0] - task[1])¤sort
    start = energy = 0¤sort
    for cost, minimum in tasks:
        if energy < minimum:¤more
            start += minimum - energy¤more
            energy = minimum¤more
        energy -= cost¤work
    return start¤done`, jump: 'Next task ⏭',
  run(add) {
    const U = [[1, 3], [5, 6], [2, 7], [3, 4]], A = [[2, 7], [1, 3], [5, 6], [3, 4]]; let s = 0, e = 0;
    const tab = (L, i = -1, d) => row(L.map(t => t[0]), { label: 'What each task costs', max: 52, cls: k => k === i ? 'now' : k < i ? 'dim' : '' }) + row(L.map(t => t[1]), { label: 'The minimum to begin it', max: 52, cls: k => k === i ? 'now' : k < i ? 'dim' : '' }) + row(L.map(t => d ? t[1] - t[0] : ''), { label: 'The rest: minimum − cost', max: 52, cls: k => !d ? 'ghost' : k === i ? 'now' : k < i ? 'dim' : 'a' });
    const view = (L, i, d) => tab(L, i, d) + facts({ 'Energy now': e || '0', 'Needed at the start': s || '0' });
    add('sort', 'Four tasks. In which order do we need the least energy?', view(U), '');
    add('sort', 'Compare two: **[2, 7]** and **[5, 6]**. If [2, 7] goes first, we need 8. The other way around, we need 5 + 7 = **12**! So the larger rest goes first: 5 beats 1.', view(U, -1, 1), '', { g: 1 });
    add('sort', 'Sort by the **rest**, with the largest one first.', view(A, -1, 1), '');
    A.forEach(([c, m], i) => { const o = e; if (e < m) { s += m - e; e = m; add('more', `This task needs **${m}**, and we have ${o}. So we should have started with **${m - o}** more.`, view(A, i, 1), '', { g: 1 }); e -= c; add('work', `Do it. That costs ${c}, and **${e}** ${e === 1 ? 'is' : 'are'} left.`, view(A, i, 1), ''); } else { e -= c; add('work', `This task needs **${m}**, and we have ${o}. Do it: that costs ${c}, and **${e}** ${e === 1 ? 'is' : 'are'} left.`, view(A, i, 1), '', { g: 1 }); } });
    add('done', `With **${s}** at the start, everything works. 🎉`, view(A, 4, 1), '', { win: 1 });
    return s;
  }, expect: 12,
  quiz: [['A costs 4 and needs 10. B costs 1 and needs 8. Which one goes first?', ['A, because it needs more', 'B, because its rest is larger', 'It makes no difference'], 1, 'The rests are 6 and 7. B first: max(8, 1 + 10) = 11. A first: max(10, 4 + 8) = 12.'],
    ['Each seed takes some days to plant, and then some days to grow. Which one do you plant first?', ['The one that’s planted the fastest', 'The one that takes the longest to plant', 'The one that grows the longest'], 2, 'You have to do all the planting anyway. So give the longest growing time the earliest start.']],
  practice: [[2136, 'Earliest Possible Day of Full Bloom', 'earliest-possible-day-of-full-bloom', 'Hard'], [179, 'Largest Number', 'largest-number', 'Medium'], [630, 'Course Schedule III', 'course-schedule-iii', 'Hard'], [2895, 'Minimum Processing Time', 'minimum-processing-time', 'Medium']],
},
{
  id: 'sort-by-the-difference', emoji: '⚖️', name: 'Sort by the difference', group: 'Which one comes first?',
  signal: 'Everyone goes to one of two places', lc: [1029, 'Two City Scheduling', 'two-city-scheduling', 'Medium'],
  idea: ['Each person flies to city A or to city B, and half of them must go to each one. You’d like to send everyone where it’s cheaper. But then maybe **too many** want to go to the same city. Who should give in?',
    'Don’t look at the prices, but at the **difference**. If somebody pays 3 for A and 8 for B, it hurts to send them to B: 5 more. For somebody with 5 and 6, it hardly matters. So those who lose the least give in.',
    'Sort by A − B. The ones at the front want to go to A the most, and the ones at the back to B. Cut in the middle, and you’re done. Whenever there are **two choices for each**, and a fixed number for one of them, sort by the difference.'],
  take: 'For city A: those with the smallest A − B.', safe: 'If you exchange two people, the price changes exactly by their differences.', fail: 'With three cities. Then one number per person isn’t enough.', cost: 'O(n log n).',
  problem: 'You know the price to city A and to city B for each person. Exactly half of them must go to each city. What’s the lowest total price? Here: `[7,3], [3,8], [5,6], [4,7]`.',
  trap: 'Sorting by the price for **A alone** is wrong. Someone may be cheap for A, but even cheaper for B.',
  code: `def twoCitySchedCost(costs):
    costs.sort(key=lambda pair: pair[0] - pair[1])¤sort
    half = len(costs) // 2
    total = 0
    for i, (price_a, price_b) in enumerate(costs):
        total += price_a if i < half else price_b¤send
    return total¤done`, jump: 'Next person ⏭',
  run(add) {
    const U = [[7, 3], [3, 8], [5, 6], [4, 7]], A = [[3, 8], [4, 7], [5, 6], [7, 3]]; let t = 0;
    const view = (L, i = -1, d) => row(L.map(c => c[0]), { label: 'Price to city A', max: 52, cls: k => k <= i && k < 2 ? k === i ? 'now' : 'hit' : k <= i ? 'dim' : '' }) + row(L.map(c => c[1]), { label: 'Price to city B', max: 52, cls: k => k <= i && k > 1 ? k === i ? 'now' : 'hit' : k <= i ? 'dim' : '' }) + row(L.map(c => d ? num(c[0] - c[1]) : ''), { label: 'The difference A − B', max: 52, cls: k => !d ? 'ghost' : 'a' }) + facts({ Price: t || '0' });
    add('sort', 'Three of the four would like to go to **A**, but there’s only room for two.', view(U), '');
    add('sort', 'Sort by the difference. −5 means: going to A **saves 5**. +4 means: B is cheaper by 4.', view(A, -1, 1), '', { g: 1 });
    A.forEach(([a, b], i) => { const x = i < 2 ? a : b; t += x; add('send', i < 2 ? `Number ${i + 1} saves ${b - a} if they go to **A**. So plus ${a}.` : i === 2 ? `Number 3 would rather go to A, too, but loses **only 1** in B. So they give in: plus ${b}.` : `Number 4 likes **B** better anyway: plus ${b}.`, view(A, i, 1), '', { g: 1 }); });
    add('done', `The lowest price is **${t}**. 🎉`, view(A, 9, 1).replace(/class="cell dim"/g, 'class="cell"'), '', { win: 1 });
    return t;
  }, expect: 16,
  quiz: [['Two mice eat cheese. The first one must get exactly k pieces. Which ones?', ['Those with the most points for the first mouse', 'Those with the largest difference to the second one', 'The first k pieces from the left'], 1, 'Start with everything for the second mouse. Then hand over the k pieces that win the most.'],
    ['What if there’s **no fixed number** for each city?', ['Then everyone takes the cheaper one', 'Then you still sort by the difference', 'Then all of them go to the same city'], 0, 'Without the rule, nobody influences anybody else.']],
  practice: [[2611, 'Mice and Cheese', 'mice-and-cheese', 'Medium'], [1686, 'Stone Game VI', 'stone-game-vi', 'Medium'], [3068, 'Find the Maximum Sum of Node Values', 'find-the-maximum-sum-of-node-values', 'Hard'], [1792, 'Maximum Average Pass Ratio', 'maximum-average-pass-ratio', 'Medium']],
},
{
  id: 'tallest-first', emoji: '🦒', name: 'The tallest first', group: 'Which one comes first?',
  signal: 'Each one knows how many are in front of it', lc: [406, 'Queue Reconstruction by Height', 'queue-reconstruction-by-height', 'Medium'],
  idea: ['Everyone in the queue knows their height and how many people in front of them are at least **as tall**. Now everyone has run around, and you have to put them back in line. With whom do you begin?',
    'Think of the small ones: nobody taller even **notices** them. If you put a small person somewhere into the line, nothing changes for the taller ones. So let the tallest stand first, and squeeze the smaller ones in later.',
    'That makes it easy. When it’s somebody’s turn, all the people in the line are at least as tall. So their number is simply **the place** where they have to go. Ask in such problems: who doesn’t disturb the others? They come last.'],
  take: 'The tallest one, and with the same height the one with the smaller number.', safe: 'Whoever comes later is smaller, and doesn’t change any number.', fail: 'If the small ones counted as well.', cost: 'O(n²) for the inserting.',
  problem: 'Each person is [height, how many in front are at least as tall]. Put them in the right order. Here: `[7,0], [4,4], [7,1], [5,0], [6,1], [5,2]`.',
  trap: 'With the **same height**, the smaller number must go first. Otherwise, the places get mixed up.',
  code: `def reconstructQueue(people):
    people.sort(key=lambda person: (-person[0], person[1]))¤sort
    line = []
    for height, front in people:
        line.insert(front, [height, front])¤put
    return line¤done`, jump: 'Next person ⏭',
  run(add) {
    const A = [[7, 0], [7, 1], [6, 1], [5, 0], [5, 2], [4, 4]], Q = [];
    const view = (i = -1, at = -1) => row(A.map(p => p.join()), { label: 'By height, each with [height, in front]', max: 56, cls: k => k === i ? 'now' : k < i || i === -2 ? 'dim' : '' }) + towers([...Q.map(p => p[0]), ...Array(6 - Q.length).fill(null)], { label: 'The line, the front is on the left', room: 7, unit: 14, names: range(0, 5), cls: k => k === at ? 'now' : Q[at] && k < at && Q[k][0] >= Q[at][0] ? 'nb' : 'a' });
    add('sort', 'Sort by height, the tallest first. Both sevens: the one with 0 in front goes first.', view(), '');
    A.forEach((p, i) => { const move = Q.length - p[1]; Q.splice(p[1], 0, p); add('put', `[${p.join(', ')}]: everyone in the line is at least ${p[0]} tall. So **${p[1]}** in front means: go to **place ${p[1]}**.${move ? ` ${s1(move, 'other')} move${move > 1 ? '' : 's'} back, and that doesn’t bother them.` : ''}`, view(i, p[1]), '', { g: 1 }); });
    add('done', `Everyone stands in the right place: ${Q.map(p => p[0]).join(', ')}. 🎉`, view(-2) + facts({ Line: Q.map(p => p[0]).join(' ') }), '', { win: 1 });
    return Q;
  }, expect: [[5, 0], [7, 0], [5, 2], [6, 1], [4, 4], [7, 1]],
  quiz: [['What goes wrong if you begin with the **smallest** one?', ['Nothing, it only needs a few more steps', 'Taller ones come later, and the number is wrong', 'The smallest one always belongs at the very end'], 1, 'You could still do it, but you’d have to leave the right number of places free.'],
    ['The line is 7, 6 at the moment. Now comes [5, 1]. What’s the new line?', ['5, 7, 6', '7, 6, 5', '7, 5, 6'], 2, 'Insert at place 1. The 6 moves back by one, but it doesn’t count smaller ones.']],
  practice: [[1996, 'The Number of Weak Characters in the Game', 'the-number-of-weak-characters-in-the-game', 'Medium'], [354, 'Russian Doll Envelopes', 'russian-doll-envelopes', 'Hard'], [1691, 'Maximum Height by Stacking Cuboids', 'maximum-height-by-stacking-cuboids', 'Hard'], [2418, 'Sort the People', 'sort-the-people', 'Easy']],
},
{
  id: 'only-the-cuts-count', emoji: '🔪', name: 'Only the cuts count', group: 'Which one comes first?',
  signal: 'Divide a row into k parts, and only the ends count', lc: [2551, 'Put Marbles in Bags', 'put-marbles-in-bags', 'Hard'],
  idea: ['Marbles lie in a row, and you put them into k bags, always neighbors together. A bag costs its first plus its **last** marble. You’re looking for the most expensive and the cheapest way. That smells like a DP, doesn’t it?',
    'Write down what a way costs. The very first and the very last marble are **always** in it. And everything else? At each cut, one bag ends on the left, and one begins on the right. So each cut costs exactly the two marbles next to it.',
    'So the cuts don’t influence each other! Calculate the price of **all possible cuts**, sort them, and take the k − 1 most expensive ones, or the cheapest ones. First write down the sum, and then look at what’s really left to choose.'],
  take: 'The k − 1 largest or smallest pairs of neighbors.', safe: 'Each cut costs the same, no matter where the other cuts are.', fail: 'If a bag costs its largest marble. Then the cuts influence each other.', cost: 'O(n log n).',
  problem: 'Put the marbles into k bags without changing their order. A bag costs its first plus its last marble. What’s the difference between the highest and the lowest total? Here: `[1, 3, 5, 1, 4]`, and k is 3.',
  trap: 'For k bags, there are only **k − 1** cuts.',
  code: `def putMarbles(weights, k):
    pairs = sorted(left + right¤pairs
                   for left, right in pairwise(weights))¤pairs
    cuts = k - 1
    most = sum(pairs[len(pairs) - cuts:])¤most
    least = sum(pairs[:cuts])¤least
    return most - least¤done`, jump: 'Next idea ⏭',
  run(add) {
    const W = [1, 3, 5, 1, 4], P = [4, 8, 6, 5], S = [4, 5, 6, 8]; const cost = c => W[0] + W[4] + c.reduce((a, i) => a + P[i], 0);
    const bags = (c, col) => `<div class="bagrow">${[-1, ...c].map((x, i) => `<span class="${col}">${W.slice(x + 1, (c[i] ?? 4) + 1).map(w => `<b>${w}</b>`).join('')}</span>`).join('')}</div>`;
    const view = (c, col, srt, hot = () => '') => lab('The marbles in their bags') + bags(c, col) + row(srt ? S : P, { label: srt ? 'All possible cuts, sorted by price' : 'What each cut would cost', max: 52, names: srt ? undefined : ['1 | 3', '3 | 5', '5 | 1', '1 | 4'], cls: hot });
    add('pairs', 'With only one bag, it costs 1 + 4 = 5. These two are **always** in it.', view([], ''), '');
    add('pairs', 'A cut between 3 and 5 ends one bag with 3 and begins one with 5. So it costs **3 + 5 = 8**, no matter where the other cuts are.', view([1], 'a', 0, k => k === 1 ? 'now' : ''), '', { g: 1 });
    add('pairs', 'Sort the prices of all four cuts. For three bags, we need **two** of them.', view([], '', 1), '', { g: 1 });
    add('most', `The most expensive ones: 6 + 8 = **14**. Together with the 5, the bags cost ${cost([1, 2])}.`, view([1, 2], 'bad', 1, k => k > 1 ? 'bad' : ''), '', { g: 1 });
    add('least', `The cheapest ones: 4 + 5 = **9**. Together with the 5, the bags cost ${cost([0, 3])}.`, view([0, 3], 'hit', 1, k => k < 2 ? 'hit' : ''), '', { g: 1 });
    add('done', 'The difference is 14 − 9 = **5**. The 5 at the edge has disappeared. 🎉', view([0, 3], 'hit', 1, k => k < 2 ? 'hit' : 'bad') + facts({ Difference: 5 }), '', { win: 1 });
    return 5;
  }, expect: 5,
  quiz: [['Why don’t you need the first and the last marble in the code?', ['They’re in both sums, so they cancel out', 'They’re always the smallest ones', 'They don’t belong to any bag'], 0, '(ends + 14) − (ends + 9) = 5.'],
    ['Now a bag costs its **sum**. What’s the difference then?', ['It depends on k', 'As large as the largest marble', 'Always 0'], 2, 'Each marble is counted exactly once, wherever you cut.']],
  practice: [[1578, 'Minimum Time to Make Rope Colorful', 'minimum-time-to-make-rope-colorful', 'Medium'], [2017, 'Grid Game', 'grid-game', 'Medium'], [1131, 'Maximum of Absolute Value Expression', 'maximum-of-absolute-value-expression', 'Medium'], [1014, 'Best Sightseeing Pair', 'best-sightseeing-pair', 'Medium']],
},
{
  id: 'try-every-border', emoji: '🚧', name: 'Try every border', group: 'Which one comes first?',
  signal: 'Each number goes up or down', lc: [910, 'Smallest Range II', 'smallest-range-ii', 'Medium'],
  idea: ['Each number must go either up by k or down by k, and afterward, all of them should be as close together as possible. That’s 2ⁿ ways. But surely nobody would push the largest number **up**, and the smallest one down, would they?',
    'Sort them. If a larger number goes up while a smaller one goes down, then swap the two directions: they move **closer together**. So in the best solution, a few small ones at the front go up, and all the rest go down.',
    'Now only one question is left: **where’s the border**? There are only n places, so try all of them. For each one, you need just four numbers: the ends of both groups. Often greedy doesn’t give you the answer, but only makes the choice small enough to try everything.'],
  take: 'The small ones go up, and the large ones go down.', safe: 'If it’s the other way around for two numbers, swapping them never makes it worse.', fail: 'If each number has its own k.', cost: 'O(n log n).',
  problem: 'Add k to each number or subtract k. How small can the difference between the largest and the smallest one be? Here: `[6, 1, 9, 3]`, and k is 2.',
  trap: 'Don’t forget the case **without a border**: if all go in the same direction, the difference stays the same.',
  code: `def smallestRangeII(nums, k):
    nums.sort()¤sort
    first, last = nums[0], nums[-1]
    best = last - first  # no border¤sort
    for below, above in pairwise(nums):  # one up, one down
        low = min(first + k, above - k)¤try
        high = max(below + k, last - k)¤try
        best = min(best, high - low)¤try
    return best¤done`, jump: 'Next border ⏭',
  run(add) {
    const A = [1, 3, 6, 9]; let best = 8;
    const view = (i = -1, end) => { const N = i < 0 ? A.map(() => null) : A.map((x, k) => k <= i ? x + 2 : x - 2), lo = Math.min(...N), hi = Math.max(...N); return row(A, { label: 'The numbers, sorted', max: 52, cls: k => i < 0 ? '' : k <= i ? 'hit' : 'nb' }) + row(A.map((_, k) => i < 0 ? '' : k <= i ? '⬆️' : '⬇️'), { max: 52, cls: () => 'slim plain' }) + line(N, 'Afterward', { max: 52, cls: k => i >= 0 && (N[k] === lo || N[k] === hi) ? 'now' : '' }) + facts({ Best: best }); };
    add('sort', 'Sorted. If all of them go in the same direction, the difference stays **8**.', view(), '');
    [0, 1, 2].forEach(i => { const [a, b] = [A[i], A[i + 1]], lo = Math.min(3, b - 2), hi = Math.max(a + 2, 7); best = Math.min(best, hi - lo); add('try', `The border is behind the **${a}**. The smallest one is min(1 + 2, ${b} − 2) = ${lo}, and the largest one is max(${a} + 2, 9 − 2) = ${hi}. So the difference is **${hi - lo}**.`, view(i), '', { g: 1 }); });
    add('done', `The best border is behind the 3, and the difference is **${best}**. 🎉`, view(1), '', { win: 1 });
    return best;
  }, expect: 4,
  quiz: [['Why can’t the smallest number at the end simply be `first + k`?', ['The first one going down may be even smaller', 'The list isn’t sorted anymore', 'The first one might have gone down'], 0, 'If b is only a little larger than the first one, then b − k is far below it.'],
    ['Now each number may move by **anything** from −k to k. What’s the answer?', ['Still try every border', 'max(0, largest − smallest − 2k)', 'Always 0'], 1, 'The two ends move toward each other as far as they can, and all the others fit in between.']],
  practice: [[908, 'Smallest Range I', 'smallest-range-i', 'Easy'], [1509, 'Minimum Difference Between Largest and Smallest Value in Three Moves', 'minimum-difference-between-largest-and-smallest-value-in-three-moves', 'Medium'], [2567, 'Minimum Score by Changing Two Elements', 'minimum-score-by-changing-two-elements', 'Medium'], [2616, 'Minimize the Maximum Difference of Pairs', 'minimize-the-maximum-difference-of-pairs', 'Medium']],
},
{
  id: 'as-long-as-it-helps', emoji: '🍲', name: 'As long as it helps', group: 'Which one comes first?',
  signal: 'One more thing makes all the others worth more', lc: [1402, 'Reducing Dishes', 'reducing-dishes', 'Hard'],
  idea: ['A cook serves dishes one after the other. The first one counts once, the second one twice, and so on. Some dishes don’t taste good, and may be left out. But here’s the catch: even a bad dish **moves the others back**, and so they count more.',
    'Clearly, the best dish comes last. So begin at the end, and put the next best one **in front** each time. What does that change? All the dishes that are already there count once more, and the new one counts once.',
    'So the gain is simply the **sum of all the dishes** so far, with the new one. As long as this sum is positive, it’s worth it. When it gets negative, stop: only worse ones are coming. Always ask what one more thing changes, and not what the whole thing is worth.'],
  take: 'The next best dish, in front of all the others.', safe: 'The gain only gets smaller from now on. So once it’s negative, it stays negative.', fail: 'If a later step could win a lot again.', cost: 'O(n log n).',
  problem: 'Each dish has a taste. The dish at place t gives t times its taste. You may leave out dishes and choose the order. What’s the largest sum? Here: `[-1, -8, 0, 5, -9]`.',
  trap: 'Don’t stop at the first **negative dish**. −1 is worth it here, because it moves the 5 one place back.',
  code: `def maxSatisfaction(satisfaction):
    satisfaction.sort(reverse=True)¤sort
    total = gain = 0¤sort
    for taste in satisfaction:
        gain += taste¤gain
        if gain <= 0:¤gain
            break¤gain
        total += gain¤add
    return total¤done`, jump: 'Next dish ⏭',
  run(add) {
    const A = [5, 0, -1, -8, -9]; let g = 0, t = 0; const S = [];
    const view = (i = -1, bad) => row(A.map(num), { label: 'The dishes, the best one first', max: 48, cls: k => k === i ? bad ? 'bad' : 'now' : k < S.length ? 'a' : '' }) + row([...Array(5 - S.length).fill(''), ...S.map(num)], { label: 'What we serve, from left to right', max: 48, names: range(0, 4).map(k => k >= 5 - S.length ? `${k - 4 + S.length}×` : '&nbsp;'), cls: k => k < 5 - S.length ? 'ghost' : k === 5 - S.length && i >= 0 && !bad ? 'hit' : 'a' }) + facts({ Gain: num(g), Total: t || '0' });
    add('sort', 'Sort with the best dish first. We’ll serve it **last**, so it counts the most.', view(), '');
    for (let i = 0; i < 5; i++) { const o = g; g += A[i]; if (g <= 0) { add('gain', `Now **${num(A[i])}**. The gain would be ${o} − ${-A[i]} = **${num(g)}**. That hurts more than it helps, and the rest is even worse. **Stop!**`, view(i, 1), '', { g: 1 }); break; } t += g; S.unshift(A[i]); add('add', i ? `Put **${num(A[i])}** in front. All the others move back and count once more: that wins ${o} ${A[i] < 0 ? '−' : '+'} ${Math.abs(A[i])} = **${g}**. In total: ${t}.` : `The best dish alone: **${t}**.`, view(i), '', { g: 1 }); }
    add('done', `−1, 0, 5 gives −1 + 0 + 15 = **${t}**. 🎉`, view().replace(/<span>Gain.*?<\/span>/, ''), '', { win: 1 });
    return t;
  }, expect: 14,
  quiz: [['The dishes so far are 4 and 3. Is a dish with the taste −6 worth it?', ['No, it’s negative', 'Yes, the gain is 1', 'Only if it comes last'], 1, '4 + 3 − 6 = 1. Everything moves back by one place, and that wins 7.'],
    ['Why may you stop as soon as the gain is negative?', ['Only worse dishes are coming', 'The total would become negative', 'The cook has run out of pots'], 0, 'The gain can only go down from here. So it never gets positive again.']],
  practice: [[2171, 'Removing Minimum Number of Magic Beans', 'removing-minimum-number-of-magic-beans', 'Medium'], [1005, 'Maximize Sum Of Array After K Negations', 'maximize-sum-of-array-after-k-negations', 'Easy'], [1833, 'Maximum Ice Cream Bars', 'maximum-ice-cream-bars', 'Medium'], [3075, 'Maximize Happiness of Selected Children', 'maximize-happiness-of-selected-children', 'Medium']],
},
// ------------------------------------------------------------------ lower bounds
{
  id: 'only-the-climbs', emoji: '🧗', name: 'Only the climbs', group: 'Count what you can’t avoid',
  signal: 'Raise whole ranges by one', lc: [1526, 'Minimum Number of Increments on Subarrays to Form a Target Array', 'minimum-number-of-increments-on-subarrays-to-form-a-target-array', 'Hard'],
  idea: ['You begin with zeros, and in each step, you may raise a whole range by one. How many steps do you need for the given towers? It’s tempting to look for the **best ranges**. But you don’t have to find a single one.',
    'Walk along the towers from left to right. If the next one is higher, you need **new** steps for the difference, there’s no way around it. If it’s lower, a few of the old steps simply end here, and that costs nothing.',
    'So the answer is the sum of all the climbs. And this is how you prove things like that: show that you need **at least** so many, and then show that this many are enough. If both numbers are the same, you’re done, without searching.'],
  take: 'As many old steps as possible, and new ones only for the climb.', safe: 'Each climb needs new steps, and nothing else does.', fail: 'If the places in one step don’t have to be next to each other.', cost: 'O(n).',
  problem: 'You start with zeros. In one step, you raise all the numbers of a range by one. How many steps do you need at least for `[2, 3, 1, 4, 4, 2]`?',
  trap: 'The first tower is a climb as well, **from the ground** up to its height.',
  code: `def minNumberOperations(target):
    steps = before = 0¤init
    for height in target:
        steps += max(0, height - before)¤climb
        before = height¤climb
    return steps¤done`, jump: 'Next tower ⏭',
  run(add) {
    const A = [2, 3, 1, 4, 4, 2]; let s = 0;
    const view = (i = -1) => towers(A, { label: 'The towers', unit: 26, cls: k => k === i ? 'now' : k < i ? 'a' : 'soft' }) + facts({ Steps: s || '0' });
    add('init', 'We come from the ground on the left, so the height before is **0**.', view(), '');
    A.forEach((h, i) => { const b = A[i - 1] || 0, d = Math.max(0, h - b); s += d; add('climb', d ? `From ${b} up to **${h}**: that needs **${d}** new ${d > 1 ? 'steps' : 'step'}.` : h < b ? `From ${b} down to **${h}**. ${s1(b - h, 'step')} simply end${b - h > 1 ? '' : 's'} here. **Free!**` : `The height stays at **${h}**. All the steps go on. **Free!**`, view(i), '', { g: 1 }); });
    add('done', `**${s}** steps: all the climbs together. 🎉`, view(6), '', { win: 1 });
    return s;
  }, expect: 6,
  quiz: [['You may buy and sell a stock as often as you like. What’s the largest profit?', ['The sum of all the climbs', 'The largest price minus the smallest one', 'The sum of all the prices'], 0, 'The same picture: take every climb with you, and leave out every way down.'],
    ['How many steps do you need for `[5, 5, 5, 5]`?', ['20', '4', '5'], 2, 'Only the first climb counts. All five steps go over the whole width.']],
  practice: [[122, 'Best Time to Buy and Sell Stock II', 'best-time-to-buy-and-sell-stock-ii', 'Medium'], [376, 'Wiggle Subsequence', 'wiggle-subsequence', 'Medium'], [2772, 'Apply Operations to Make All Array Elements Equal to Zero', 'apply-operations-to-make-all-array-elements-equal-to-zero', 'Medium'], [3229, 'Minimum Operations to Make Array Equal to Target', 'minimum-operations-to-make-array-equal-to-target', 'Hard']],
},
{
  id: 'only-the-largest-matters', emoji: '🐘', name: 'Only the largest one matters', group: 'Count what you can’t avoid',
  signal: 'Never the same thing twice in a row', lc: [1953, 'Maximum Number of Weeks for Which You Can Work', 'maximum-number-of-weeks-for-which-you-can-work', 'Medium'],
  idea: ['Each week, you work on one project, but never on the same one twice in a row. How long can you keep going? You could always take the project with the most work left, with a **heap**. But there’s a formula.',
    'Who can cause any trouble? Only the **largest** project! The others separate each other easily. Between two weeks of the largest one, there must be a week of something else. If the rest is large enough for that, you can do everything.',
    'If not, then the largest one takes one place more than there are others: 2 · rest + 1. So compare the largest one with **all the rest**. The same idea is behind the task scheduler, reorganized strings, and majority votes.'],
  take: 'The largest one whenever possible, and the others in between.', safe: 'If the largest one fits, then every other one fits, too.', fail: 'If there must be more than one week in between. Then the formula gets longer.', cost: 'O(n).',
  problem: 'Each project has a number of milestones, and you finish one per week. You may never work on the same project two weeks in a row. How many weeks can you work at most? Here: `[2, 5, 1]`.',
  trap: 'Watch the **+ 1**: the largest one may stand at the beginning and at the end.',
  code: `def numberOfWeeks(milestones):
    total = sum(milestones)¤sum
    biggest = max(milestones)¤sum
    rest = total - biggest¤sum
    if biggest <= rest + 1:  # enough in between¤test
        return total¤test
    return 2 * rest + 1¤done`, jump: 'Next idea ⏭',
  run(add) {
    const view = (big, fill, end) => row(['B', 'B', 'B', 'B', 'B'], { label: 'The largest project: five weeks', max: 44, cls: k => k < big ? 'dim' : 'a' }) + row(['A', 'A', 'C'], { label: 'All the rest: three weeks', max: 44, cls: k => k < fill ? 'dim' : 'nb' }) + row(range(0, 8).map(k => k % 2 ? (k - 1) / 2 < fill ? 'AAC'[(k - 1) / 2] : '' : k / 2 < big ? 'B' : ''), { label: 'The calendar', max: 38, names: range(1, 9), cls: k => k % 2 ? (k - 1) / 2 < fill ? 'nb' : k < 2 * big - 1 ? 'bad' : 'ghost' : k / 2 < big ? end && k > 6 ? 'bad' : 'a' : 'ghost' });
    add('sum', 'The largest project has 5 weeks, and all the others together have **3**.', view(0, 0), '');
    add('test', 'Put down the largest one first, always with a **gap** in between. For 5 of them, we need 4 gaps to be filled.', view(5, 0), '', { g: 1 });
    add('test', 'But the rest is only 3. One gap stays **empty**, and the week after it isn’t allowed.', view(5, 3, 1), '', { g: 1 });
    add('done', 'So only 4 of them fit: one more than the rest. That’s 2 · 3 + 1 = **7** weeks. 🎉', view(4, 3) + facts({ Weeks: 7 }), '', { win: 1 });
    return 7;
  }, expect: 7,
  quiz: [['The projects are `[3, 3, 3]`. How many weeks can you work?', ['7', '9', '6'], 1, 'The largest one is 3, and the rest is 6. So everything works: A B C A B C A B C.'],
    ['When can you write the letters of a word so that **no two equal ones** are next to each other?', ['If none fills more than half the word, rounded up', 'If the word has at least two or three different letters', 'If all of its letters appear equally often'], 0, 'That’s the same condition: largest ≤ rest + 1.']],
  practice: [[621, 'Task Scheduler', 'task-scheduler', 'Medium'], [767, 'Reorganize String', 'reorganize-string', 'Medium'], [1405, 'Longest Happy String', 'longest-happy-string', 'Medium'], [984, 'String Without AAA or BBB', 'string-without-aaa-or-bbb', 'Medium']],
},
{
  id: 'what-must-pass-through', emoji: '🚿', name: 'What must pass through', group: 'Count what you can’t avoid',
  signal: 'Hand things on to your neighbors until all are equal', lc: [517, 'Super Washing Machines', 'super-washing-machines', 'Hard'],
  idea: ['A row of washing machines has different numbers of clothes. In one move, any of them may hand **one** piece to a neighbor, all at the same time. When does everyone have the same? Simulating this is a nightmare.',
    'So put an imaginary line between two machines. On the left side, you know how many pieces there are, and how many there **should be**. The difference must cross this line, one per move. So you need at least that many moves.',
    'There’s a second limit: a machine that has too much can only give away **one piece per move**, even if it has two neighbors. The largest of all these limits is the answer. You don’t plan the way at all, you only look for the **bottleneck**.'],
  take: 'Nothing! Look for the narrowest place.', safe: 'Fewer moves are impossible, and at the narrowest place, one piece can move each time.', fail: 'If a machine may hand on several pieces at once.', cost: 'O(n).',
  problem: 'In one move, any number of machines each hand one piece to a neighbor. How many moves do you need until all have the same? If it’s impossible, return −1. Here: `[0, 0, 8, 0, 2]`.',
  trap: 'A machine that has too **little** can get two pieces at once, one from each side. So here you need `extra` without abs.',
  code: `def findMinMoves(machines):
    each, rest = divmod(sum(machines), len(machines))¤init
    if rest:¤init
        return -1¤init
    moves = flow = 0¤init
    for clothes in machines:
        extra = clothes - each¤look
        flow += extra  # must cross to the right¤look
        moves = max(moves, abs(flow), extra)¤look
    return moves¤done`, jump: 'Next machine ⏭',
  run(add) {
    const A = [0, 0, 8, 0, 2], F = Array(5).fill(null); let f = 0, mv = 0;
    const view = (i = -1) => towers(A, { label: 'The machines. Each one should have 2', unit: 13, max: 48, cls: k => k === i ? 'now' : 'a' }) + line(A.map((x, k) => k <= i || i === 9 ? x - 2 : null), 'Too much or too little', { max: 48, cur: i }) + line(F, 'What must cross the line to the right of it', { max: 48, cur: i, cls: k => F[k] < 0 ? 'nb' : '' }) + facts({ Moves: mv || '0' });
    add('init', 'Together, there are 10 pieces for 5 machines. So each one should have **2**.', view(), '');
    A.forEach((m, i) => { const e = m - 2; f += e; F[i] = f; const o = mv; mv = Math.max(mv, Math.abs(f), e); add('look', `${e < 0 ? `**${-e}** ${-e > 1 ? 'are' : 'is'} missing here` : e ? `**${e}** too many here` : 'Just right here'}. ${f < 0 ? `So ${-f} must come from the right side, over this line` : f ? `So ${f} must go over this line to the right` : 'And both sides of this line are fine'}.${e > 0 && e > Math.abs(f) ? ` But the machine can only give away one per move, and so it needs **${e}** moves.` : ''}${mv > o ? ` That makes at least **${mv}**.` : ''}`, view(i), '', { g: 1 }); });
    add('done', `The narrowest place is the machine with 8. So **${mv}** moves. 🎉`, view(9), '', { win: 1 });
    return mv;
  }, expect: 6,
  quiz: [['The machines have `[4, 0, 0, 0]`. How many moves do you need?', ['3', '4', '1'], 0, 'Three must cross the first line, one by one.'],
    ['In a tree, each node should have one coin. How many must cross an edge?', ['Always one', 'As many as the nodes below it', 'Coins minus nodes below it, without the sign'], 2, 'The same line, but now it’s an edge. That’s Distribute Coins in Binary Tree.']],
  practice: [[979, 'Distribute Coins in Binary Tree', 'distribute-coins-in-binary-tree', 'Medium'], [2938, 'Separate Black and White Balls', 'separate-black-and-white-balls', 'Medium'], [2541, 'Minimum Operations to Make Array Equal II', 'minimum-operations-to-make-array-equal-ii', 'Medium'], [3228, 'Maximum Number of Operations to Move Ones to the End', 'maximum-number-of-operations-to-move-ones-to-the-end', 'Medium']],
},
{
  id: 'collect-them-all', emoji: '🃏', name: 'Collect them all, then start again', group: 'Count what you can’t avoid',
  signal: 'What’s the shortest thing that’s not in there?', lc: [2350, 'Shortest Impossible Sequence of Rolls', 'shortest-impossible-sequence-of-rolls', 'Hard'],
  idea: ['Someone has rolled a die many times. You’re looking for the shortest sequence that you **can’t** find in it as a subsequence. There are so many sequences! But try to be mean: how would you choose a sequence so that it takes as long as possible to find?',
    'You’d always say the number that comes **the latest**. So your opponent has to wait until every number has come at least once. Only then is one round over, and you say the next number.',
    'So go through the rolls and **collect**. As soon as you have all k numbers, that’s one full round: every number can be found in there. Empty the collection and start again. With r full rounds, every sequence of length r exists, and one of length r + 1 doesn’t.'],
  take: 'The end of a round as early as possible.', safe: 'In each round, every number appears. And the last number of a round appears only at its end.', fail: 'If the sequence must be without gaps.', cost: 'O(n).',
  problem: 'You see the rolls of a die with k sides. How long is the shortest sequence that isn’t in there as a subsequence? Here: `[4, 2, 1, 2, 3, 3, 2, 4, 1]`, and k is 4.',
  trap: 'The answer is the number of full rounds **plus 1**. The rest at the end doesn’t help.',
  code: `def shortestSequence(rolls, k):
    seen = set()¤init
    rounds = 0¤init
    for roll in rolls:
        seen.add(roll)¤look
        if len(seen) == k:¤full
            rounds += 1¤full
            seen.clear()¤full
    return rounds + 1¤done`, jump: 'Next round ⏭',
  run(add) {
    const A = [4, 2, 1, 2, 3, 3, 2, 4, 1], seen = new Set(), E = []; let r = 0;
    const view = (i = -1) => row(A, { label: 'The rolls, one color for each round', max: 40, cls: k => k === i ? 'now' : E.includes(k) ? 'hit' : k <= i || i === 9 ? E[0] === undefined || k < E[0] ? 'a' : 'nb' : '' }) + row(range(1, 4).map(x => seen.has(x) ? x : ''), { label: 'What we’ve collected in this round', max: 48, cls: k => seen.has(k + 1) ? 'a' : 'ghost' }) + facts({ 'Full rounds': r || '0' });
    add('init', 'Which numbers from 1 to 4 have we seen? None yet.', view(), '');
    A.forEach((x, i) => { const neu = !seen.has(x); seen.add(x); if (seen.size === 4) { r++; E.push(i); add('full', `The **${x}** was the last one missing. The round is **full**! In this round, you can find any number you like.`, view(i), '', { g: 1 }); seen.clear(); } else add('look', neu ? `A **${x}**. That’s new, so ${s1(4 - seen.size, 'number')} ${4 - seen.size > 1 ? 'are' : 'is'} missing.` : `Another **${x}**. We already have it.`, view(i), ''); });
    add('done', 'Two full rounds, so **3** is the shortest length. The mean sequence begins with 3, 1: the last numbers of the rounds. 🎉', view(9) + facts({ Length: r + 1 }), '', { win: 1 });
    return r + 1;
  }, expect: 3,
  quiz: [['You cut a string into as few parts as possible, without equal letters in one part. When do you cut?', ['When the next letter is already in the part', 'When you’ve collected all 26 letters', 'After every second letter'], 0, 'As late as possible: a longer part never makes the rest worse.'],
    ['One of the four numbers never comes. How long is the shortest sequence?', ['0', '4', '1'], 2, 'No round ever gets full. And this one number alone isn’t in there.']],
  practice: [[2405, 'Optimal Partition of String', 'optimal-partition-of-string', 'Medium'], [1055, 'Shortest Way to Form String', 'shortest-way-to-form-string', 'Medium', 1], [792, 'Number of Matching Subsequences', 'number-of-matching-subsequences', 'Medium'], [763, 'Partition Labels', 'partition-labels', 'Medium']],
},
{
  id: 'the-middle-wins', emoji: '📍', name: 'The middle one wins', group: 'Count what you can’t avoid',
  signal: 'Everyone should meet with as few steps as possible', lc: [1703, 'Minimum Adjacent Swaps for K Consecutive Ones', 'minimum-adjacent-swaps-for-k-consecutive-ones', 'Hard'],
  idea: ['Several people on a street want to meet. Where should that be, so that all of them together walk as little as possible? Not at the average, but at the place of the **middle person**, the median. Take a step to one side, and more people get further away than closer.',
    'Here, the ones should stand next to each other, and not on the same place. That looks different, but there’s a little trick: subtract **0, 1, 2, 3** … from their places. Now “next to each other” simply means “at the same place”.',
    'You’re looking for the best k neighbors, so slide a window over the places. The middle one is always the meeting point, and with **prefix sums**, you know the way of all the others in one step.'],
  take: 'The middle one as the meeting point.', safe: 'On each side, there are equally many. So moving the point can’t win anything.', fail: 'If long ways cost more than their length, like the square. Then it’s the average.', cost: 'O(n).',
  problem: 'In one move, you swap two neighbors. How many moves do you need until k ones stand next to each other? Here: `[1, 0, 1, 0, 0, 1, 1, 0, 1]`, and k is 3.',
  trap: 'Subtract the number of the one, and not its place: the j-th one gets **− j**.',
  code: `def minMoves(nums, k):
    ones = [place for place, num in enumerate(nums) if num]¤place
    shifted = [place - before¤minus
               for before, place in enumerate(ones)]¤minus
    prefix = [0, *accumulate(shifted)]¤minus
    best = inf
    for start in range(len(shifted) - k + 1):
        middle, end = start + k // 2, start + k
        target = shifted[middle]¤slide
        left = target * (middle - start)¤slide
        left -= prefix[middle] - prefix[start]¤slide
        right = prefix[end] - prefix[middle]¤slide
        right -= target * (end - middle)¤slide
        best = min(best, left + right)¤slide
    return best¤done`, jump: 'Next window ⏭',
  run(add) {
    const A = [1, 0, 1, 0, 0, 1, 1, 0, 1], O = [0, 2, 5, 6, 8], P = [0, 1, 3, 3, 4]; let best = Infinity;
    const view = (a = -1, st = 2) => row(A, { label: 'The array', max: 38, names: range(0, 8), cls: k => !A[k] ? 'dim' : a >= 0 && O.indexOf(k) >= a && O.indexOf(k) < a + 3 ? O.indexOf(k) === a + 1 ? 'now' : 'a' : '' }) + row(O, { label: 'The places of the ones', max: 48, cls: k => a >= 0 && k >= a && k < a + 3 ? k === a + 1 ? 'now' : 'a' : '' }) + row(st > 1 ? P : P.map(() => ''), { label: 'Minus 0, 1, 2, 3, 4', max: 48, cls: k => st < 2 ? 'ghost' : a >= 0 && k >= a && k < a + 3 ? k === a + 1 ? 'now' : 'a' : '' }) + facts({ Best: best === Infinity ? '–' : best });
    add('place', 'There are five ones. Three of them should stand next to each other.', view(-1, 1), '');
    add('minus', 'Subtract 0, 1, 2, 3 and 4. The two neighbors at 5 and 6 now both have the **3**: they’re already together.', view(), '', { g: 1 });
    [0, 1, 2].forEach(a => { const m = P[a + 1], W = [P[a], P[a + 1], P[a + 2]], c = m - W[0] + W[2] - m; best = Math.min(best, c); add('slide', `The window ${W.join(', ')}. They meet at the middle one, the **${m}**. The ways are ${m - W[0]} and ${W[2] - m}, so **${c}** together.`, view(a), '', { g: 1 }); });
    add('done', `The best three need only **${best}** move: the last one goes one step to the left. 🎉`, view(2), '', { win: 1 });
    return best;
  }, expect: 1,
  quiz: [['People live at 1, 2, 3 and 100. Where should they meet?', ['At 26, the average', 'At 50, in the middle of the street', 'Anywhere between 2 and 3'], 2, 'With an even number, there are two in the middle, and everything between them is equally good.'],
    ['Why do you subtract the number j of each one?', ['So that “next to each other” becomes “equal”', 'So that the numbers get smaller', 'So that the list is sorted'], 0, 'If they stand at 5, 6, 7, then minus 0, 1, 2 is 5, 5, 5.']],
  practice: [[462, 'Minimum Moves to Equal Array Elements II', 'minimum-moves-to-equal-array-elements-ii', 'Medium'], [296, 'Best Meeting Point', 'best-meeting-point', 'Hard', 1], [2448, 'Minimum Cost to Make Array Equal', 'minimum-cost-to-make-array-equal', 'Hard'], [2033, 'Minimum Operations to Make a Uni-Value Grid', 'minimum-operations-to-make-a-uni-value-grid', 'Medium']],
},
// ------------------------------------------------------------------ where to start
{
  id: 'once-from-each-side', emoji: '🍭', name: 'Once from each side', group: 'Where do you start?',
  signal: 'A rule with the left neighbor and the right one', lc: [135, 'Candy', 'candy', 'Hard'],
  idea: ['Every child gets candy, and whoever has a better grade than a neighbor must get more than that neighbor. If you look left **and right** at the same time, you go round in circles: you change one child, and then another one is wrong again.',
    'So split the rule into two. First walk from left to right, and only look at the **left** neighbor: better than them? Then one more. After that, walk from right to left, and only look at the right neighbor.',
    'Each walk gives every child a **minimum**. You can’t go below either of them, so take the larger one. And this is enough! Whenever a rule has two sides, ask if you can handle each side on its own.'],
  take: 'As little as possible that’s allowed from one side, and then from the other.', safe: 'Both numbers are lower limits. The larger one satisfies both rules.', fail: 'If the total is limited, and not everybody can have their minimum.', cost: 'O(n).',
  problem: 'Each child gets at least one candy, and with a better grade more than the neighbor. How many candies do you need? Here: `[2, 4, 3, 2, 5, 1]`.',
  trap: 'On the second walk, take the **max**. Otherwise, you overwrite what the first walk needed.',
  code: `def candy(ratings):
    n = len(ratings)
    sweets = [1] * n¤init
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:¤left
            sweets[i] = sweets[i - 1] + 1¤left
    for i in reversed(range(n - 1)):
        if ratings[i] > ratings[i + 1]:¤right
            sweets[i] = max(sweets[i],¤right
                            sweets[i + 1] + 1)¤right
    return sum(sweets)¤done`, jump: 'Next idea ⏭',
  run(add) {
    const A = [2, 4, 3, 2, 5, 1], S = Array(6).fill(1);
    const view = (i = -1, j = -1) => row(A, { label: 'The grades', max: 46, cls: k => k === i ? 'now' : k === j ? 'a' : '' }) + towers(S, { label: 'The candies', unit: 24, room: 3, cls: k => k === i ? 'now' : k === j ? 'a' : 'hit' });
    add('init', 'Everyone gets **one** candy. That’s the minimum.', view(), '');
    for (let i = 1; i < 6; i++) { const up = A[i] > A[i - 1]; if (up) S[i] = S[i - 1] + 1; add('left', up ? `${A[i]} is better than the **left** neighbor with ${A[i - 1]}. So one more than there: **${S[i]}**.` : `${A[i]} isn’t better than the left neighbor with ${A[i - 1]}. Nothing to do.`, view(i, i - 1), '', i === 1 ? { g: 1 } : {}); }
    for (let i = 4; i >= 0; i--) { const up = A[i] > A[i + 1], o = S[i]; if (up) S[i] = Math.max(o, S[i + 1] + 1); add('right', up ? `Now from the right. ${A[i]} is better than the **right** neighbor with ${A[i + 1]}, so at least ${S[i + 1] + 1}. ${S[i] > o ? `There ${o === 1 ? "was" : "were"} only ${o}: **raise it to ${S[i]}**.` : `There are already ${o}, so that’s enough.`}` : `${A[i]} isn’t better than the right neighbor with ${A[i + 1]}. Nothing to do.`, view(i, i + 1), '', i === 4 ? { g: 1 } : {}); }
    const t = S.reduce((a, b) => a + b); add('done', `${S.join(' + ')} = **${t}** candies. 🎉`, view() + facts({ Candies: t }), '', { win: 1, g: 1 });
    return t;
  }, expect: 10,
  quiz: [['The grades are `[1, 2, 2]`. How many candies do you need?', ['4', '5', '6'], 0, '1, 2, 1. Two children with the same grade may have different numbers.'],
    ['Neighboring buildings may differ in height by at most 1, and some have a height limit. What do you do?', ['Start with the lowest limit, and stop there', 'One walk from the left, and one from the right', 'Try all the heights with binary search'], 1, 'From each side, the limit is passed on with + 1. This time, take the smaller number.']],
  practice: [[1840, 'Maximum Building Height', 'maximum-building-height', 'Hard'], [2100, 'Find Good Days to Rob the Bank', 'find-good-days-to-rob-the-bank', 'Medium'], [238, 'Product of Array Except Self', 'product-of-array-except-self', 'Medium'], [845, 'Longest Mountain in Array', 'longest-mountain-in-array', 'Medium']],
},
{
  id: 'go-backward', emoji: '⏪', name: 'Go backward', group: 'Where do you start?',
  signal: 'Double it, or change it by one', lc: [991, 'Broken Calculator', 'broken-calculator', 'Medium'],
  idea: ['Your calculator can only do two things: double the number, or subtract 1. How do you get from the start to the target the fastest? From the front, you never know: should I double now, or first **subtract** something? Both of them can be right.',
    'So walk from the target back to the start! Backward, doubling becomes **halving**, and minus 1 becomes plus 1. And you can only halve even numbers. If the number is odd, there’s no choice at all: you must add 1.',
    'And if it’s even, halving at once is always better than adding 1 twice and halving later: that costs three steps, and the other way only two. So the choice has **disappeared**. If there are many ways from the front, look if there’s only one from the back.'],
  take: 'Halve it whenever you can.', safe: 'Plus 1, plus 1, halve gives the same as halve, plus 1, and costs one step more.', fail: 'If you may also divide by other numbers. Then use BFS.', cost: 'O(log target).',
  problem: 'In each step, you may double the number or subtract 1. How many steps do you need from the start to the target? Here: from 3 to 13.',
  trap: 'As soon as you’re **not above** the start anymore, only + 1 helps. So add the whole rest at once.',
  code: `def brokenCalc(startValue, target):
    steps = 0¤init
    while target > startValue:
        if target % 2:¤odd
            target += 1¤odd
        else:¤even
            target //= 2¤even
        steps += 1
    return steps + startValue - target¤done`, jump: 'Next step ⏭',
  run(add) {
    let t = 13, s = 0; const W = [13], O = [];
    const view = () => lab('Backward, from the target to the start') + `<div class="path">${W.map((x, i) => `${i ? `<em>${O[i - 1]}</em>` : ''}<b class="${i === W.length - 1 ? 'now' : 'a'}">${x}</b>`).join('')}</div>` + facts({ Start: 3, Steps: s || '0' });
    add('init', 'Begin at the target: **13**. We want to get to 3.', view(), '');
    while (t > 3) { s++; if (t % 2) { t++; O.push('+ 1'); W.push(t); add('odd', `${t - 1} is **odd**. It can’t come from doubling, so there’s only one way: go to **${t}**.`, view(), '', { g: 1 }); } else { t /= 2; O.push('÷ 2'); W.push(t); add('even', `${t * 2} is **even**. So halve it: **${t}**.`, view(), '', { g: 1 }); } }
    const r = 3 - t; s += r; for (let i = 0; i < r; i++) { O.push('+ 1'); W.push(++t); }
    add('done', `Now we’re below 3. Only + 1 helps, ${r === 1 ? 'once' : `${r} times`}. So **${s}** steps: 3, 2, 4, 8, 7, 14, 13. 🎉`, view(), '', { win: 1, g: 1 });
    return s;
  }, expect: 6,
  quiz: [['From 0 to 10, with “plus 1” and “double”. How many steps do you need?', ['10', '5', '7'], 1, 'Backward: 10, 5, 4, 2, 1, 0. For odd numbers, there’s only − 1.'],
    ['When is it worth looking at a problem from the **back**?', ['When the end has fewer choices', 'When the numbers are very large', 'Whenever there’s a loop in the code'], 0, 'If the end tells you what the last step was, you don’t have to guess anymore.']],
  practice: [[2139, 'Minimum Moves to Reach Target Score', 'minimum-moves-to-reach-target-score', 'Medium'], [1558, 'Minimum Numbers of Function Calls to Make Target Array', 'minimum-numbers-of-function-calls-to-make-target-array', 'Medium'], [936, 'Stamping The Sequence', 'stamping-the-sequence', 'Hard'], [780, 'Reaching Points', 'reaching-points', 'Hard']],
},
{
  id: 'as-equal-as-possible', emoji: '🍰', name: 'As equal as possible', group: 'Where do you start?',
  signal: 'Split numbers until the list is sorted', lc: [2366, 'Minimum Replacements to Sort the Array', 'minimum-replacements-to-sort-the-array', 'Hard'],
  idea: ['You may split a number into two that add up to it, and at the end, the list should be sorted. If you begin at the front, you don’t know how large the numbers may be. But for the **last one**, it’s clear: leave it alone! The larger it is, the better for all the others.',
    'So go from right to left. The number on the right is the **limit** for the next one. If it’s too large, cut it into as few pieces as possible: x divided by the limit, rounded up.',
    'And how large should the pieces be? The first one is the new limit for the left side, so it should be **as large as possible**. That works if all the pieces are as equal as possible. Then the smallest one is x // pieces.'],
  take: 'As few pieces as possible, and all of them nearly equal.', safe: 'Fewer pieces cost less, and equal pieces leave the highest limit.', fail: 'If each split costs a different amount.', cost: 'O(n).',
  problem: 'In one step, you replace a number by two numbers with the same sum. How many steps do you need until the list goes up, or stays the same? Here: `[5, 12, 9, 4]`.',
  trap: 'k pieces cost only **k − 1** steps.',
  code: `def minimumReplacement(nums):
    steps = 0
    limit = nums[-1]¤init
    for num in reversed(nums):
        pieces = -(-num // limit)  # rounded up¤split
        steps += pieces - 1¤split
        limit = num // pieces  # the smallest piece¤split
    return steps¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [5, 12, 9, 4], P = [null, null, null, null]; let lim = 4, s = 0;
    const view = (i = -1, l = lim) => row(A, { label: 'The numbers', max: 60, cls: k => k === i ? 'now' : k > i && i >= 0 || i === -2 ? 'dim' : '' }) + lab('What becomes of them') + `<div class="bagrow">${P.map((p, k) => `<span class="${k === i ? 'now' : p ? 'a' : ''}">${p ? p.map(x => `<b>${x}</b>`).join('') : '<b>?</b>'}</span>`).join('')}</div>` + facts({ Limit: l, Steps: s || '0' });
    add('init', 'The last number stays as it is. So the limit begins with **4**.', view(), '');
    for (let i = 3; i >= 0; i--) { const x = A[i], k = Math.ceil(x / lim), o = lim; P[i] = range(0, k - 1).map(j => Math.floor((x + j) / k)); s += k - 1; lim = Math.floor(x / k); add('split', k > 1 ? `The **${x}** is above the limit ${o}. It needs ${k} pieces, as equal as possible: ${P[i].join(' + ')}. That’s ${s1(k - 1, 'step')}, and the new limit is **${lim}**.` : `The **${x}** isn’t above the limit. It stays in **one** piece.`, view(i), '', { g: 1 }); }
    add('done', `Now it’s ${P.flat().join(', ')}, with **${s}** steps. 🎉`, view(-2).replace(/<span>Limit.*?<\/span>/, ''), '', { win: 1 });
    return s;
  }, expect: 6,
  quiz: [['The limit is 5, and the number is 11. How do you split it?', ['5 + 5 + 1', '3 + 4 + 4', '5 + 6'], 1, 'Three pieces are necessary. With 3 as the smallest one, the next number has the most room.'],
    ['Which sum of whole numbers has the largest **product** if the sum is fixed?', ['The numbers are as equal as possible', 'One number is as large as possible', 'All of the numbers are 1'], 0, 'Two numbers that are closer together always have the larger product.']],
  practice: [[343, 'Integer Break', 'integer-break', 'Medium'], [1808, 'Maximize Number of Nice Divisors', 'maximize-number-of-nice-divisors', 'Hard'], [2578, 'Split With Minimum Sum', 'split-with-minimum-sum', 'Easy'], [1760, 'Minimum Limit of Balls in a Bag', 'minimum-limit-of-balls-in-a-bag', 'Medium']],
},
{
  id: 'the-first-one-decides', emoji: '👈', name: 'The first one decides', group: 'Where do you start?',
  signal: 'Flip switches until all the lights are on', lc: [3191, 'Minimum Operations to Make Binary Array Elements Equal to One I', 'minimum-operations-to-make-binary-array-elements-equal-to-one-i', 'Medium'],
  idea: ['You may flip three neighbors at the same time, and in the end, all of them should be 1. If you look at the middle, there are three ways to flip each number, and it’s a mess. But look at the **very first one**!',
    'Only a single move can change it: the one that begins right there. So if it’s 0, you **must** make that move, and if it’s 1, you mustn’t. No choice! After that, the first one is finished, and the second one is now the first.',
    'So you walk along and do what you have to do. At the end, the last two numbers decide if it was possible. Look for a place in your problem where there’s **only one possibility**: a corner, an edge, the smallest number. Begin there.'],
  take: 'The first 0 from the left, and flip from there.', safe: 'All the moves further left are already decided. So only this one can change it.', fail: 'If the row is a circle. Then there’s no first one.', cost: 'O(n).',
  problem: 'In one move, you flip three neighbors: 0 becomes 1, and 1 becomes 0. How many moves do you need until all are 1? If it’s impossible, return −1. Here: `[0, 1, 1, 1, 0, 0]`.',
  trap: 'The last two places can’t begin a move anymore. So **check them** at the end.',
  code: `def minOperations(nums):
    moves = 0¤init
    for i in range(len(nums) - 2):
        if nums[i] == 0:¤flip
            moves += 1¤flip
            for j in i, i + 1, i + 2:¤flip
                nums[j] ^= 1¤flip
    if nums[-2:] == [1, 1]:¤test
        return moves¤test
    return -1`, jump: 'Next place ⏭',
  run(add) {
    const A = [0, 1, 1, 1, 0, 0]; let m = 0;
    const view = (i = -1, f, old) => row(old || A, { label: 'Before this move', max: 48, cls: k => i === -2 || k < i ? 'hit' : i < 0 ? '' : f && k < i + 3 || k === i ? 'a' : '' }) + row(A, { label: 'The lights now', max: 48, cls: k => i < 0 ? i === -2 ? 'hit' : '' : f && k >= i && k < i + 3 ? 'now' : !f && k === i ? 'now' : k < i ? 'hit' : '' }) + facts({ Moves: m || '0' });
    add('init', 'Which moves can change the **first** light? Only the one that begins there.', view(), '');
    for (let i = 0; i < 4; i++) { if (A[i]) { add('flip', `Place ${i} is already **1**. If we flipped now, it would be 0 forever. So go on.`, view(i), '', { g: 1 }); continue; } const o = [...A]; m++; for (const j of [i, i + 1, i + 2]) A[j] ^= 1; add('flip', `Place ${i} is **0**, and only this move can still change it. So we **have to** flip ${i}, ${i + 1} and ${i + 2}.`, view(i, 1, o), '', { g: 1 }); }
    add('test', `The last two are 1 as well. So it works, with **${m}** moves. 🎉`, view(-2), '', { win: 1, g: 1 });
    return m;
  }, expect: 3,
  quiz: [['Does the **order** of the moves matter for the result?', ['Yes, the left one must be done first', 'No, only which ones you make', 'Only if two moves overlap'], 1, 'Flipping twice cancels out, in any order. We go from the left only so that we know what to do.'],
    ['Now one move flips **everything** from i to the end. How many moves do you need?', ['As many as there are zeros', 'One for each place where the value changes', 'At most two'], 1, 'Again, the first wrong one decides. After each move, you wait for the next change.']],
  practice: [[995, 'Minimum Number of K Consecutive Bit Flips', 'minimum-number-of-k-consecutive-bit-flips', 'Hard'], [1529, 'Minimum Suffix Flips', 'minimum-suffix-flips', 'Medium'], [3192, 'Minimum Operations to Make Binary Array Elements Equal to One II', 'minimum-operations-to-make-binary-array-elements-equal-to-one-ii', 'Medium'], [861, 'Score After Flipping Matrix', 'score-after-flipping-matrix', 'Medium']],
},
// ------------------------------------------------------------------ never waste
{
  id: 'close-the-first-gap', emoji: '🪙', name: 'Close the first gap', group: 'Never waste anything',
  signal: 'Which sums can you make, without a gap?', lc: [330, 'Patching Array', 'patching-array', 'Hard'],
  idea: ['You have a few coins and want to be able to pay **every amount** from 1 to n. Which coins are missing? You could write down all the possible sums, but there are far too many. One single number is enough.',
    'Remember the **smallest amount** that you can’t pay yet. Say that everything from 1 to 7 works, and 8 is missing. If your next coin is at most 8, then it joins on without a gap: with a 5, you now get everything up to 12.',
    'But if the next coin is too large, then you need a new one, and it must close the gap at 8. Which one is the best? **The 8 itself**: it closes the gap and reaches the furthest. So the reach doubles each time, and you need only a few coins.'],
  take: 'The next coin, if it fits. If not, a new one exactly as large as the gap.', safe: 'The new coin mustn’t be larger, and a smaller one reaches less far.', fail: 'If you can’t choose freely how large the new coin is.', cost: 'O(m + log n).',
  problem: 'You have sorted coins, and each one may be used once. How many coins must you add, so that you can pay every amount from 1 to n? Here: `[1, 2, 9, 10]`, and n is 30.',
  trap: 'The coin may be **equal** to the gap: it’s `<=`, because then it closes it exactly.',
  code: `def minPatches(nums, n):
    gap = 1  # the smallest amount that's missing¤init
    added = i = 0¤init
    while gap <= n:
        if i < len(nums) and nums[i] <= gap:¤take
            gap += nums[i]¤take
            i += 1¤take
        else:¤new
            gap += gap  # a coin as large as the gap¤new
            added += 1¤new
    return added¤done`, jump: 'Next coin ⏭',
  run(add) {
    const A = [1, 2, 9, 10]; let gap = 1, i = 0, ad = 0; const N = [];
    const reach = o => `<div class="reach" style="--p:${Math.min(30, gap - 1) / 30 * 100}%;--o:${Math.min(30, (o || gap) - 1) / 30 * 100}%"><i></i><u></u></div><div class="upto">${[1, 10, 20, 30].map(x => `<small style="--x:${x / 30 * 100}%">${x}</small>`).join('')}</div>`;
    const view = (k = -1, o, n) => row(A, { label: 'Our coins', max: 48, cls: j => j === k ? 'now' : j < i ? 'a' : '' }) + row(range(0, 2).map(j => N[j] ?? ''), { label: 'New coins', max: 48, cls: j => N[j] === undefined ? 'ghost' : n && j === N.length - 1 ? 'now' : 'nb' }) + lab('Every amount that we can pay') + reach(o) + facts({ 'First gap': gap, 'New coins': ad || '0' });
    add('init', 'Without a coin, we can’t even pay 1. So the first gap is **1**.', view(), '');
    while (gap <= 30) { const o = gap; if (i < 4 && A[i] <= gap) { gap += A[i]; i++; add('take', `The coin **${A[i - 1]}** isn’t larger than the gap at ${o}. So it joins on: now everything up to **${gap - 1}** works.`, view(i - 1, o), '', { g: 1 }); } else { gap *= 2; ad++; N.push(o); add('new', `The next coin is ${A[i]}, and that’s larger than ${o}. So **nobody** can pay ${o}. Add a new coin with ${o}: now everything up to **${gap - 1}** works.`, view(-1, o, 1), '', { g: 1 }); } }
    add('done', `**${ad}** new coins are enough: ${list(N)}. 🎉`, view().replace(/<span>First gap.*?<\/span>/, ''), '', { win: 1 });
    return ad;
  }, expect: 2,
  quiz: [['You can pay everything from 1 to 6. Then you get another coin, a 7. Up to where does it work now?', ['7', '12', '13'], 2, '7 alone, and 7 plus anything from 1 to 6.'],
    ['Your coins are `[1, 1, 4]`. What’s the smallest amount that you **can’t** pay?', ['3', '4', '7'], 0, 'With 1 and 1, you get to 2. The 4 is larger than the gap at 3.']],
  practice: [[1798, 'Maximum Number of Consecutive Values You Can Make', 'maximum-number-of-consecutive-values-you-can-make', 'Medium'], [2952, 'Minimum Number of Coins to be Added', 'minimum-number-of-coins-to-be-added', 'Medium'], [55, 'Jump Game', 'jump-game', 'Medium'], [45, 'Jump Game II', 'jump-game-ii', 'Medium']],
},
{
  id: 'extend-before-you-start', emoji: '🚂', name: 'Extend before you start', group: 'Never waste anything',
  signal: 'Put everything into runs of a minimum length', lc: [659, 'Split Array into Consecutive Subsequences', 'split-array-into-consecutive-subsequences', 'Medium'],
  idea: ['Each number must go into a run like 3, 4, 5, and each run needs at least three numbers. If a number comes along, it often has two choices: join a run that already exists, or **begin a new one**. Which one is right?',
    'Always join, if you can! A new run is a **risk**: it needs two more numbers that may not come. A run that’s long enough already needs nothing. So whoever joins makes no promise.',
    'If nobody is there to join, you have to begin a new run. Then take the next two numbers **right away**, so that nobody else grabs them. If they aren’t there, it’s impossible. The rule: first the choice that doesn’t cost you anything for later.'],
  take: 'Join a finished run. Only if there’s none, begin a new one.', safe: 'Joining needs only this number. A new run also needs the next two.', fail: 'If runs also have a maximum length.', cost: 'O(n).',
  problem: 'Can you divide the sorted numbers into runs of neighboring numbers, each with at least three? Here: `[1, 2, 3, 4, 4, 5, 6]`.',
  trap: 'Numbers that were taken in advance come up **again** in the loop. Skip them.',
  code: `def isPossible(nums):
    left = Counter(nums)¤init
    ends = Counter()  # runs that end with this number¤init
    for num in nums:
        if not left[num]:  # already taken¤skip
            continue¤skip
        left[num] -= 1
        if ends[num - 1]:¤join
            ends[num - 1] -= 1¤join
            ends[num] += 1¤join
        elif left[num + 1] and left[num + 2]:¤start
            left[num + 1] -= 1¤start
            left[num + 2] -= 1¤start
            ends[num + 2] += 1¤start
        else:
            return False
    return True¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [1, 2, 3, 4, 4, 5, 6], own = Array(7).fill(-1), R = [];
    const view = (i = -1) => row(A, { label: 'The numbers, one color for each run', max: 42, cls: k => k === i ? own[k] < 0 ? 'now' : 'now ring' : own[k] === 0 ? 'a' : own[k] === 1 ? 'nb' : '' }) + [0, 1].map(r => row(range(1, 6).map(x => R[r]?.includes(x) ? x : ''), { label: `Run ${r + 1}`, max: 42, cls: k => R[r]?.includes(k + 1) ? r ? 'nb' : 'a' : 'ghost' })).join('');
    add('init', 'Count how often each number is left. There are no runs yet.', view(), '');
    A.forEach((x, i) => { if (own[i] >= 0) { add('skip', `The **${x}** was already taken when a run began. Skip it.`, view(i), ''); return; } const r = R.findIndex(q => q.at(-1) === x - 1); if (r >= 0) { R[r].push(x); own[i] = r; add('join', `The **${x}**. Run ${r + 1} ends with ${x - 1}, and is long enough. So **join it**: that needs nothing else.`, view(i), '', { g: 1 }); } else { const j = A.findIndex((y, k) => y === x + 1 && own[k] < 0), l = A.findIndex((y, k) => y === x + 2 && own[k] < 0); R.push([x, x + 1, x + 2]); own[i] = own[j] = own[l] = R.length - 1; add('start', `The **${x}**. No run ends with ${x - 1}. So begin a new one, and take ${x + 1} and ${x + 2} **right away**.`, view(i), '', { g: 1 }); } });
    add('done', 'Everyone has a place: 1, 2, 3, 4 and 4, 5, 6. 🎉', view() + facts({ Possible: 'yes' }), '', { win: 1 });
    return true;
  }, expect: true,
  quiz: [['The numbers are `[1, 2, 3, 4, 5]`. What would go wrong if the 4 began a new run?', ['Nothing, that works just as well', 'It needs a 6, and there isn’t one', 'The first run would be too short'], 1, '4, 5 alone is too short. Joining the first run saves both of them.'],
    ['A customer pays with 20, and the change is 15. You have one 10 and many 5s. What do you give back?', ['10 + 5, because the 5s are more useful', '5 + 5 + 5, because you have many of them', 'It makes no difference'], 0, 'The 10 helps only with a 20, but a 5 helps with everything. Give away what’s less useful first.']],
  practice: [[846, 'Hand of Straights', 'hand-of-straights', 'Medium'], [1296, 'Divide Array in Sets of K Consecutive Numbers', 'divide-array-in-sets-of-k-consecutive-numbers', 'Medium'], [860, 'Lemonade Change', 'lemonade-change', 'Easy'], [2294, 'Partition Array Such That Maximum Difference Is K', 'partition-array-such-that-maximum-difference-is-k', 'Medium']],
},
{
  id: 'the-next-free-place', emoji: '🪑', name: 'The next free place', group: 'Never waste anything',
  signal: 'All must be different, with as few changes as possible', lc: [945, 'Minimum Increment to Make Array Unique', 'minimum-increment-to-make-array-unique', 'Medium'],
  idea: ['All the numbers should be different, and you may only make them **larger**, one by one. If two want the same place, one of them has to move up, and then it maybe hits the next one. That’s like people looking for a seat in a row.',
    'Sort them, and seat them from left to right. Remember only one thing: the **first free place** to the right of everybody so far. Whoever comes takes their own seat if it’s free, and if not, the first free one.',
    'Who has to move, if two want the same? It **doesn’t matter**: the sum of the steps is the same. That’s why sorting is allowed. It’s a good question for every greedy problem: do these two differ at all, or could I swap them without anybody noticing?'],
  take: 'Their own place, or the first free one.', safe: 'If two swap their places, the sum of the steps stays the same.', fail: 'If a step costs a different amount for each number.', cost: 'O(n log n).',
  problem: 'In one step, you make a number larger by 1. How many steps do you need until all numbers are different? Here: `[3, 2, 1, 2, 1, 7]`.',
  trap: 'The free place can also be **behind** you: after 5, the 7 stays at 7. So take the max.',
  code: `def minIncrementForUnique(nums):
    steps = free = 0¤init
    for num in sorted(nums):¤init
        place = max(num, free)¤sit
        steps += place - num¤sit
        free = place + 1¤sit
    return steps¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [1, 1, 2, 2, 3, 7], P = Array(8).fill(null); let free = 0, s = 0;
    const view = (i = -1, p = -1) => row(A, { label: 'The numbers, sorted', max: 42, cls: k => k === i ? 'now' : k < i || i === 9 ? 'dim' : '' }) + row(P.map(x => x ?? ''), { label: 'The seats, and who sits there', max: 38, names: range(0, 7), cls: k => k === p ? 'now' : P[k] !== null ? P[k] === k ? 'hit' : 'a' : 'ghost' }) + facts({ 'First free place': free, Steps: s || '0' });
    add('init', 'Sorted. Nobody is sitting yet.', view(), '');
    A.forEach((x, i) => { const p = Math.max(x, free), o = free; s += p - x; free = p + 1; P[p] = x; add('sit', p === x ? `The **${x}**. Its own seat is **free**, so sit down.` : `The **${x}**. Its own seat is taken. The first free one is **${o}**, so that’s ${s1(p - x, 'step')}.`, view(i, p), '', { g: 1 }); });
    add('done', `Everyone sits alone, after **${s}** steps. 🎉`, view(9).replace(/<span>First free.*?<\/span>/, ''), '', { win: 1 });
    return s;
  }, expect: 6,
  quiz: [['Three people want seat 4, and nobody else is there. How many steps is that together?', ['2', '6', '3'], 2, '0 + 1 + 2 = 3.'],
    ['Now the numbers may only get **smaller**, and 0 is allowed many times. What do you change?', ['Go from the largest to the smallest one', 'Nothing at all', 'Use a heap for the free places'], 0, 'The same picture, mirrored. That’s how you make the frequencies of letters unique.']],
  practice: [[1647, 'Minimum Deletions to Make Character Frequencies Unique', 'minimum-deletions-to-make-character-frequencies-unique', 'Medium'], [3301, 'Maximize the Total Height of Unique Towers', 'maximize-the-total-height-of-unique-towers', 'Medium'], [1846, 'Maximum Element After Decreasing and Rearranging', 'maximum-element-after-decreasing-and-rearranging', 'Medium'], [2195, 'Append K Integers With Minimal Sum', 'append-k-integers-with-minimal-sum', 'Medium']],
},
{
  id: 'fill-it-up', emoji: '🫗', name: 'Fill it up', group: 'Never waste anything',
  signal: 'The sums are given. Find any solution', lc: [1605, 'Find Valid Matrix Given Row and Column Sums', 'find-valid-matrix-given-row-and-column-sums', 'Medium'],
  idea: ['You know the sum of each row and of each column, but the table is empty. **Any** solution will do. Beginners often try to spread the numbers nicely, and then get stuck in the last corner. Do the opposite: be greedy!',
    'Begin in the first cell, and put in **as much as possible**: the smaller one of what the row still needs and what the column still needs. Then one of the two is finished, and you never have to look at it again.',
    'So each step closes a row or a column, and the rest is the **same problem again**, only smaller. The sums still match, because you’ve taken the same away from both sides. If any solution is good enough, take the simplest one.'],
  take: 'The smaller one of both rests.', safe: 'Afterward, the sums of the rows and the columns are still equal. So the rest can be solved, too.', fail: 'If there’s a limit for each cell.', cost: 'O(rows · columns), and only for the empty table.',
  problem: 'Find a table without negative numbers that has the given row sums and column sums. Here: the rows `[5, 7, 10]` and the columns `[8, 6, 8]`.',
  trap: 'If both rests become 0 at the same time, it doesn’t matter which way you go. The next cell simply gets a **0**.',
  code: `def restoreMatrix(rowSum, colSum):
    rows, cols = len(rowSum), len(colSum)
    table = [[0] * cols for _ in range(rows)]¤init
    row = col = 0¤init
    while row < rows and col < cols:
        amount = min(rowSum[row], colSum[col])¤fill
        table[row][col] = amount¤fill
        rowSum[row] -= amount¤fill
        colSum[col] -= amount¤fill
        if rowSum[row] == 0:¤fill
            row += 1¤fill
        else:¤fill
            col += 1¤fill
    return table¤done`, jump: 'Next cell ⏭',
  run(add) {
    const R = [5, 7, 10], C = [8, 6, 8], T = range(0, 2).map(() => [0, 0, 0]); let r = 0, c = 0; const seen = new Set();
    const view = (a = -1, b = -1) => grid([['', ...C.map((x, k) => `${x}`), ''].slice(0, 4), ...T.map((t, i) => [R[i], ...t.map((x, j) => seen.has(i + ',' + j) ? x : '')])], (i, j) => !i && !j ? 'none' : !i ? C[j - 1] ? j - 1 === b ? 'a' : 'top' : 'dim' : !j ? R[i - 1] ? i - 1 === a ? 'a' : 'top' : 'dim' : i - 1 === a && j - 1 === b ? 'now' : seen.has(`${i - 1},${j - 1}`) ? 'hit' : 'ghost', 52);
    const v = (a, b) => lab('On the left and at the top: what’s still missing') + view(a, b);
    add('init', 'The rows still need 5, 7 and 10, and the columns 8, 6 and 8. Both together are 22.', v(), '');
    while (r < 3 && c < 3) { const a = R[r], b = C[c], x = Math.min(a, b); T[r][c] = x; seen.add(r + ',' + c); R[r] -= x; C[c] -= x; const rr = r, cc = c; if (!R[r]) r++; else c++; add('fill', `The row needs ${a}, and the column needs ${b}. Put in **${x}**. ${a <= b ? `Row ${rr + 1} is **finished**, so go down.` : `Column ${cc + 1} is **finished**, so go to the right.`}`, v(rr, cc), '', { g: 1 }); }
    add('done', 'All the sums are 0, and the empty cells get a 0. **Finished!** 🎉', v() + facts({ Table: 'filled' }), '', { win: 1 });
    return T;
  }, expect: [[5, 0, 0], [3, 4, 0], [0, 2, 8]],
  quiz: [['How many steps do you need at most for m rows and n columns?', ['m · n', 'm + n', 'm² + n²'], 1, 'Each step finishes a row or a column, and there are only m + n of them.'],
    ['Why can’t you get stuck at the end?', ['Rows and columns always need the same in total', 'The largest numbers always come first in the table', 'The last cell may also be negative'], 0, 'If the last row still needs 8, then the last columns need exactly 8, too.']],
  practice: [[1253, 'Reconstruct a 2-Row Binary Matrix', 'reconstruct-a-2-row-binary-matrix', 'Medium'], [942, 'DI String Match', 'di-string-match', 'Easy'], [2178, 'Maximum Split of Positive Even Integers', 'maximum-split-of-positive-even-integers', 'Medium'], [2279, 'Maximum Bags With Full Capacity of Rocks', 'maximum-bags-with-full-capacity-of-rocks', 'Medium']],
},
// ------------------------------------------------------------------ big digits
{
  id: 'one-big-beats-all-small', emoji: '👑', name: 'One big one beats all the small ones', group: 'The big digits first',
  signal: 'The value of bits or digits', lc: [861, 'Score After Flipping Matrix', 'score-after-flipping-matrix', 'Medium'],
  idea: ['Each row of the table is a binary number, and you may flip whole rows and columns. The sum should be as large as possible. The flips influence each other, and that looks hard. But not all the bits are **equally important**.',
    'The first bit of a row is worth 8, and all the others together are only 4 + 2 + 1 = 7. So **one big one beats all the small ones**! Whatever it costs: flip each row, so that it begins with a 1.',
    'After that, the rows are fixed, and only the columns are left. They don’t influence each other: flip a column if it has more zeros than ones. So the order of importance gives you the order of your **decisions**: first the most expensive one, then the next.'],
  take: 'First all the leading bits, and then each column on its own.', safe: '2ᵏ is larger than all the smaller powers of two together.', fail: 'If the digits can be larger than 9, like in a sum without carrying.', cost: 'O(rows · columns).',
  problem: 'You may flip rows and columns as often as you like. Each row is a binary number. How large can the sum be? Here: `[0,0,1,1], [1,0,1,0], [1,1,0,0]`.',
  trap: 'You don’t have to flip anything in the table: a bit is good if it’s **equal** to the first one of its row.',
  code: `def matrixScore(grid):
    rows, cols = len(grid), len(grid[0])
    total = rows * 2**(cols - 1)  # all rows begin with 1¤first
    for col in range(1, cols):
        ones = sum(row[col] == row[0] for row in grid)¤column
        ones = max(ones, rows - ones)¤column
        total += ones * 2**(cols - 1 - col)¤column
    return total¤done`, jump: 'Next idea ⏭',
  run(add) {
    let G = [[0, 0, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0]], t = 0; const V = [8, 4, 2, 1];
    const view = (rw = -1, cl = -1) => grid([V, ...G], (r, c) => !r ? c === cl ? 'top hot' : 'top' : r - 1 === rw || c === cl ? 'now' : G[r - 1][c] ? 'hit' : '', 52) + facts({ Sum: t || '0' });
    const v = (a, b) => lab('At the top: how much each bit is worth') + view(a, b);
    add('first', 'Three binary numbers. The first bit is worth **8**, more than the other three together.', v(), '');
    G[0] = G[0].map(x => 1 - x); add('first', 'Row 1 begins with 0, so **flip it**. The other two already begin with 1.', v(0), '', { g: 1 });
    t = 24; add('first', 'Three leading ones: 3 · 8 = **24**. We don’t touch them anymore.', v(-1, 0), '', { g: 1 });
    for (let c = 1; c < 4; c++) { const o = G.map(r => r[c]).reduce((a, b) => a + b), f = 3 - o > o; if (f) G = G.map(r => r.map((x, k) => k === c ? 1 - x : x)); const b = Math.max(o, 3 - o); t += b * V[c]; add('column', `Column ${c + 1} has ${s1(o, 'one')}${f ? `, and that’s less than half. **Flip it**: now it has ${b}` : '. That’s more than half, so **leave it**'}. That gives ${b} · ${V[c]} = ${b * V[c]}.`, v(-1, c), '', { g: 1 }); }
    add('done', `The largest sum is **${t}**. 🎉`, v(), '', { win: 1 });
    return t;
  }, expect: 39,
  quiz: [['Which binary number is larger: 1000 or 0111?', ['0111, it has more ones', '1000', 'They’re equal'], 1, '8 against 7. The first digit that’s different decides everything.'],
    ['You may change one digit of 2736 to a 9. Which one?', ['The first one that isn’t a 9', 'The smallest one', 'The last one'], 0, '9736. The further left, the more it’s worth.']],
  practice: [[1702, 'Maximum Binary String After Change', 'maximum-binary-string-after-change', 'Medium'], [2311, 'Longest Binary Subsequence Less Than or Equal to K', 'longest-binary-subsequence-less-than-or-equal-to-k', 'Medium'], [2939, 'Maximum Xor Product', 'maximum-xor-product', 'Medium'], [1323, 'Maximum 69 Number', 'maximum-69-number', 'Easy']],
},
{
  id: 'swap-with-the-last-one', emoji: '🔃', name: 'Swap with the last one', group: 'The big digits first',
  signal: 'Swap two digits to get the largest number', lc: [670, 'Maximum Swap', 'maximum-swap', 'Medium'],
  idea: ['You may swap two digits once, and the number should become as large as possible. The digits on the left are worth the most. So look from **left to right**: which is the first digit that you can make larger at all?',
    'For that, you must know if a larger digit comes later. Note for each digit from 0 to 9 the **last place** where you see it. Then you try 9, 8, 7 …: does it come after me? The first one that does is the best.',
    'And if the largest one appears several times? Take the **last one**! The small digit that you swap away should do as little harm as possible, and that’s as far right as possible. First comes what I win, and then what I lose.'],
  take: 'The first digit that can grow, and the last place of the largest one behind it.', safe: 'A digit further left is worth more than all the ones behind it.', fail: 'With several swaps. Then it can matter later which one of two equal digits you took.', cost: 'O(n).',
  problem: 'You may swap two digits at most once. What’s the largest number that you can get? Here: `98638`.',
  trap: 'If the digits already go down, there’s nothing to win. Then return the number **as it is**.',
  code: `def maximumSwap(num):
    digits = list(str(num))
    last_index = {digit: i for i, digit in enumerate(digits)}¤last
    for i, digit in enumerate(digits):
        for larger in '987654321':¤look
            if larger <= digit:¤look
                break¤look
            spot = last_index.get(larger, -1)¤look
            if spot > i:¤look
                digits[i] = larger¤swap
                digits[spot] = digit¤swap
                return int(''.join(digits))¤swap
    return num`, jump: 'Next idea ⏭',
  run(add) {
    const A = [9, 8, 6, 3, 8], L = { 9: 0, 8: 4, 6: 2, 3: 3 };
    const view = (D, i = -1, j = -1, c = 'now') => row(D, { label: 'The number', max: 52, names: range(0, 4), cls: k => k === i || k === j ? c : k < i ? 'dim' : '' });
    const m = (h = '') => panel('📍', 'The last place of each digit', chips(Object.entries(L).sort((a, b) => b[0] - a[0]).map(([d, p]) => [d, p, d === h ? 'got' : ''])));
    add('last', 'Note for each digit where you see it for the **last time**. The 8 comes twice, so it’s place 4.', view(A), m());
    add('look', 'Place 0 is a **9**. Nothing is larger, so it stays.', view(A, 0), m('9'), { g: 1 });
    add('look', 'Place 1 is an **8**. Only the 9 is larger, but its last place is 0, and that’s not behind us.', view(A, 1), m('9'), { g: 1 });
    add('look', 'Place 2 is a **6**. The 9 isn’t behind us, but the 8 is: its last place is **4**.', view(A, 2, 4), m('8'), { g: 1 });
    add('swap', 'Swap them: the 6 goes to the very end, where it hurts the least. That’s **98836**. 🎉', view([9, 8, 8, 3, 6], 2, 4, 'hit') + facts({ Largest: 98836 }), m(), { win: 1, g: 1 });
    return 98836;
  }, expect: 98836,
  quiz: [['The number is 1993. Which 9 do you swap with the 1?', ['The first one, for 9193', 'It makes no difference', 'The second one, for 9913'], 2, 'The 1 should go as far right as possible.'],
    ['You’re looking for the largest number below 332 whose digits never go down. Which one is it?', ['331', '299', '322'], 1, 'The 2 is too small. So the first 3 becomes a 2, and everything behind it becomes 9.']],
  practice: [[738, 'Monotone Increasing Digits', 'monotone-increasing-digits', 'Medium'], [1432, 'Max Difference You Can Get From Changing an Integer', 'max-difference-you-can-get-from-changing-an-integer', 'Medium'], [402, 'Remove K Digits', 'remove-k-digits', 'Medium'], [556, 'Next Greater Element III', 'next-greater-element-iii', 'Medium']],
},
{
  id: 'remove-as-little-as-possible', emoji: '✂️', name: 'Remove as little as possible', group: 'The big digits first',
  signal: 'The largest number with a condition', lc: [1363, 'Largest Multiple of Three', 'largest-multiple-of-three', 'Hard'],
  idea: ['From a few digits, you make the largest number that’s divisible by three. Two things are important, and one more than the other: first the **length**, and then the digits. A number with more digits always wins, no matter which ones they are.',
    'A number is divisible by three if the sum of its digits is. So look at the **remainder** of the sum. If it’s 0, keep everything. If it’s 1, one digit with remainder 1 has to go. If there’s none, then two with remainder 2.',
    'One digit is always better than two. And if there’s a choice, throw away the **smallest** one. At the end, write the digits from large to small. So: write down what matters the most, then the second most, and decide in exactly this order.'],
  take: 'Remove one digit if possible, or else two, and always the smallest ones.', safe: 'More digits always beat larger digits.', fail: 'If you can’t change the order of the digits. Then it needs a DP.', cost: 'O(n log n).',
  problem: 'Use as many of the digits as you like to make the largest number that’s divisible by three. Here: `[8, 6, 7, 1, 0]`.',
  trap: 'If only zeros are left, the answer is **“0”**, and not “000”.',
  code: `def largestMultipleOfThree(digits):
    digits.sort()¤sort
    rest = sum(digits) % 3¤sort
    if rest:
        one = [digit for digit in digits¤find
               if digit % 3 == rest]¤find
        two = [digit for digit in digits¤find
               if digit % 3 == 3 - rest]¤find
        for digit in one[:1] or two[:2]:¤drop
            digits.remove(digit)¤drop
    text = ''.join(map(str, digits[::-1]))¤done
    return '0' if text[:1] == '0' else text¤done`, jump: 'Next idea ⏭',
  run(add) {
    const A = [0, 1, 6, 7, 8];
    const view = (cls = () => '', rem) => row(A, { label: 'The digits, sorted', max: 52, cls }) + row(A.map(x => rem ? x % 3 : ''), { label: 'The remainder of each one, divided by 3', max: 52, cls: k => rem ? cls(k) : 'ghost' });
    add('sort', 'The sum is 0 + 1 + 6 + 7 + 8 = 22, and that has the **remainder 1**. So something has to go.', view(), '');
    add('find', 'Which single digit takes away exactly this 1? The **1** and the **7** both have the remainder 1.', view(k => k === 1 || k === 3 ? 'now' : '', 1), '', { g: 1 });
    add('find', 'It would also work with **two** digits with remainder 2. But that would be shorter, and there’s only the 8.', view(k => k === 4 ? 'nb' : '', 1), '', { g: 1 });
    add('drop', 'So remove only one digit, and take the **smaller** one: the 1.', view(k => k === 1 ? 'off' : 'a', 1), '', { g: 1 });
    add('done', 'Write the rest from large to small: **8760**. 🎉', view(k => k === 1 ? 'off' : 'hit', 1) + facts({ Largest: 8760 }), '', { win: 1 });
    return '8760';
  }, expect: '8760',
  quiz: [['The digits are 2, 2 and 9. What’s the largest multiple of three?', ['92', '922', '9'], 2, 'The sum is 13, so the remainder is 1. No digit has the remainder 1, so both twos have to go.'],
    ['Which is larger: a number with 5 digits, or one with 6 that begins with a 1?', ['The one with 6 digits', 'It depends on the digits', 'The one with 5, if it begins with a 9'], 0, 'The length comes first. 100000 is larger than 99999.']],
  practice: [[1262, 'Greatest Sum Divisible by Three', 'greatest-sum-divisible-by-three', 'Medium'], [1449, 'Form Largest Integer With Digits That Add up to Target', 'form-largest-integer-with-digits-that-add-up-to-target', 'Hard'], [1881, 'Maximum Value after Insertion', 'maximum-value-after-insertion', 'Medium'], [1328, 'Break a Palindrome', 'break-a-palindrome', 'Medium']],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[53, 'Maximum Subarray', 'maximum-subarray', 'Medium'], 'If the old sum is negative, throw it away and start again.'],
  [[55, 'Jump Game', 'jump-game', 'Medium'], 'How far can you get? Every place on the way may help.'],
  [[45, 'Jump Game II', 'jump-game-ii', 'Medium'], 'Jump only when the current reach ends, and then as far as you can.'],
  [[134, 'Gas Station', 'gas-station', 'Medium'], 'If the tank gets empty, start after this place.'],
  [[846, 'Hand of Straights', 'hand-of-straights', 'Medium'], 'The smallest card must begin a group.'],
  [[1899, 'Merge Triplets to Form Target Triplet', 'merge-triplets-to-form-target-triplet', 'Medium'], 'Throw away triplets with a number that’s too large.'],
  [[763, 'Partition Labels', 'partition-labels', 'Medium'], 'Go on to the last place of each letter that you meet.'],
  [[678, 'Valid Parenthesis String', 'valid-parenthesis-string', 'Medium'], 'Count the fewest and the most brackets that may be open.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
