// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------- heaps ----------
// For the drawings, a heap is a sorted list of tuples, so the top is always the first one.
const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; return 0; };
const push = (h, x, by = cmp) => { h.push(x); h.sort(by); };
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;
// show(x) gives [name, value, color class] for an entry.
const pile = (title, h, show = x => [x[0]], none = 'Empty') => panel('⛰️', title, `<div class="chips">${h.map((x, i) => { const [k, v, c = ''] = show(x); return `<span class="chip ${c} ${i ? '' : 'top'}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>${i ? '' : '<em>← top</em>'}`; }).join('')}${h.length ? '' : `<em>${none}</em>`}</div>`);
const chips = (list, none = 'Nothing yet') => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : `<em>${none}</em>`}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

// ---------- drawings ----------
// T: nodes { v, p, d, x } = value, parent (index or −1), depth and column. cls(i) can be 'none' to hide a node.
function tree(T, { cls = () => '', sub, line = () => '' } = {}) {
  const w = Math.max(...T.map(t => t.x)) + 1, H = sub ? 70 : 58, h = Math.max(...T.map(t => t.d)) * H + (sub ? 62 : 42), seen = i => i >= 0 && cls(i) !== 'none', X = i => T[i].x + .5, Y = i => T[i].d * H + 20;
  return `<div class="tree" style="--w:${w};height:${h}px"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${T.map((t, i) => seen(i) && seen(t.p) ? `<path class="${line(i)}" d="M${X(t.p)} ${Y(t.p)}L${X(i)} ${Y(i)}"/>` : '').join('')}</svg>${T.map((t, i) => seen(i) ? `<div class="cell ${cls(i)}" style="left:${X(i) / w * 100}%;top:${Y(i)}px">${num(t.v)}</div>${sub ? `<small style="left:${X(i) / w * 100}%;top:${Y(i) + 21}px">${sub(i)}</small>` : ''}` : '').join('')}</div>`;
}
// An array as a complete tree: the children of i are 2i + 1 and 2i + 2.
function heapTree(a, o) {
  const T = a.map((v, i) => ({ v, p: i ? (i - 1) >> 1 : -1, d: Math.floor(Math.log2(i + 1)) })); let col = 0;
  (function walk(i) { if (i >= a.length) return; walk(2 * i + 1); T[i].x = col++; walk(2 * i + 2); })(0); return tree(T, o);
}
// bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, bars, room = 0, max = 60 } = {}) {
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
// A calendar: head = labels of the columns, lanes = lists of [from, to, class, text], one list per line.
const lanes = (head, list, max = 60) => `<div class="row bars lanes" style="grid-template-columns:repeat(${head.length},minmax(0,${max}px))">${head.map((t, i) => `<small style="grid-area:1/${i + 1}">${t}</small>`).join('')}${list.map((bars, r) => bars.map(([a, b, c, t]) => `<i class="${c}" style="grid-area:${r + 2}/${a + 1}/${r + 3}/${b + 2}">${t}</i>`).join('')).join('')}</div>`;
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
const hills = (a, cls, under, unit) => `<div class="hills">${a.map((v, x) => `<div class="col"><div class="hill ${cls(x)}" style="height:${v * unit + 12}px"><b>${v}</b></div><small>${under(x)}</small></div>`).join('')}</div>`;

const LESSONS = [
// ------------------------------------------------------------------ inside the heap
{
  id: 'let-it-sink', emoji: '🪨', name: 'Let it sink', group: 'Know your heap',
  signal: 'What a heap really does', lc: [912, 'Sort an Array', 'sort-an-array', 'Medium'],
  idea: ['Everyone uses heaps, but few people look inside. A heap is a plain array that **pretends to be a tree**. The children of position `parent` sit at `2 * parent + 1` and `2 * parent + 2`. There’s only one rule: no child is larger than its parent.',
    'All the magic is one small move. Is a value too small for its place? **Swap it with its larger child**, again and again, until it fits. It sinks like a stone, at most once per level, so that’s log n steps.',
    'To build a heap, let all the parents sink, from the last one to the first. That’s only **O(n)**, because most nodes are near the bottom and can’t sink far. To sort, swap the top to the end, make the heap one smaller, and let the new top sink.'],
  heap: 'All the numbers. They stay in the same array.', top: 'The largest one.', why: 'After the sinking, every parent beats its children, so the top beats everybody.', cost: 'O(n log n) time and O(1) extra space. Building alone is O(n).',
  problem: 'Sort the array without any built-in function. Here: `[3, 9, 2, 7, 5, 8]`.',
  trap: 'Swap with the **larger** child. If you pick the smaller one, it ends up above its bigger brother, and the rule is broken again.',
  code: `def sortArray(nums):
    def sink(parent, end):
        while 2 * parent + 1 < end:
            child = 2 * parent + 1
            if (child + 1 < end
                    and nums[child + 1] > nums[child]):
                child += 1
            if nums[parent] >= nums[child]:¤stay
                return¤stay
            nums[parent], nums[child] = (¤swap
                nums[child], nums[parent])¤swap
            parent = child¤swap
    n = len(nums)
    for parent in reversed(range(n // 2)):¤build
        sink(parent, n)¤build
    for end in reversed(range(1, n)):
        nums[0], nums[end] = nums[end], nums[0]¤last
        sink(0, end)¤sink
    return nums¤done`, jump: 'Next swap ⏭',
  run(add) {
    const a = [3, 9, 2, 7, 5, 8], n = 6; let end = n;
    const view = (hot = [], win) => { const c = i => win || i >= end ? 'hit' : i === hot[0] ? 'now' : i === hot[1] ? 'a' : ''; return heapTree(a, { cls: c }) + row(a, { label: 'The same thing as an array', cls: c, names: range(0, 5) }); };
    const m = (i, k) => panel('🪨', 'The stone', chips(i === undefined ? [] : [['value', a[i]], ['position', i], ...(k === undefined ? [] : [['larger child', a[k]]])], 'Nothing is sinking'));
    const kid = i => { const k = 2 * i + 1; return k >= end ? -1 : k + 1 < end && a[k + 1] > a[k] ? k + 1 : k; };
    const sink = i => { for (let k; (k = kid(i)) >= 0; i = k) { if (a[i] >= a[k]) return add('stay', `The ${a[i]} is at least as large as its larger child, the ${a[k]}. It **stays**.`, view([i, k]), m(i, k)); const [x, y] = [a[i], a[k]]; [a[i], a[k]] = [y, x]; add('swap', `The larger child is the ${y}. The ${x} is smaller, so **swap** them.`, view([k, i]), m(k), { g: 1 }); } };
    add('build', 'The array and the tree are the same thing. Positions 3, 4 and 5 have no children, so we start at position **2** and go backward.', view(), m());
    for (const i of [2, 1, 0]) sink(i);
    add('build', 'Now it’s a heap: every parent beats its children, and the **9** is on top.', view(), m(), { g: 1 });
    for (end = 5; end > 0; end--) {
      [a[0], a[end]] = [a[end], a[0]];
      if (end > 3) { add('last', `Swap the top with the last one. The **${a[end]}** is in its final place, and the heap gets one smaller.`, view([0]), m(0), { g: 1 }); sink(0); }
      else { const v = a[end]; let i = 0, k; while ((k = kid(i)) >= 0 && a[i] < a[k]) { [a[i], a[k]] = [a[k], a[i]]; i = k; } add('sink', `Again: the **${v}** goes to the end, and the new top sinks to its place.`, view(), m()); }
    }
    add('done', `Sorted, without a second array: **${a.join(', ')}**. 🎉`, view([], 1), m(), { win: 1 });
    return a;
  }, expect: [2, 3, 5, 7, 8, 9],
  quiz: [['Where is the parent of position 10?', ['At 5', 'At 4', 'At 9'], 1, '(10 − 1) // 2 = 4. And its children are 9 and 10.'],
    ['You have all `n` numbers from the start. How do you get a heap fastest?', ['Push them one by one, which is O(n log n)', '`heapify` them all at once, in O(n)', 'Sort them first, which is O(n log n)'], 1, 'Half of the nodes don’t move at all, and a quarter sinks at most one level.']],
  practice: [[215, 'Kth Largest Element in an Array', 'kth-largest-element-in-an-array', 'Medium'], [506, 'Relative Ranks', 'relative-ranks', 'Easy'], [1985, 'Find the Kth Largest Integer in the Array', 'find-the-kth-largest-integer-in-the-array', 'Medium']],
},
{
  id: 'worst-on-top', emoji: '🙃', name: 'Put the worst one on top', group: 'Know your heap',
  signal: 'The best k, with a rule for ties', lc: [692, 'Top K Frequent Words', 'top-k-frequent-words', 'Medium'],
  idea: ['Suppose you want the best `k` of a million things. Sorting them all is a waste. Keep only `k` in a heap, and throw one out whenever there’s one too many. But who has to go? The **worst** of them. So the worst must be on top, and that feels upside down.',
    'It gets tricky with ties. Here, more frequent words are better, and if two are equally frequent, the one **earlier in the alphabet** is better. So the worst has the lowest count, and among those the word that comes **last**.',
    'Numbers can be turned around with a minus. Words can’t. The clean way is a tiny class that says who comes first: define `__lt__`, and Python’s heap will follow your rule.'],
  heap: 'The best `k` words so far.', top: 'The worst of them, ready to be thrown out.', why: 'A word that isn’t among the best `k` now can’t get back in later.', cost: 'O(n log k) time. The heap holds `k + 1` words at most.',
  problem: 'Return the `k` most frequent words, best first. Ties go in alphabetical order. Here: `fig, pea, fig, yam, pea, oat, yam, fig` with `k = 2`.',
  trap: 'The heap gives you the words from **worst to best**. Turn the list around at the end.',
  code: `class Word:
    def __init__(self, count, text):
        self.count, self.text = count, text
    def __lt__(self, other):  # is self worse?
        if self.count != other.count:
            return self.count < other.count
        return self.text > other.text¤tie

def topKFrequent(words, k):
    heap = []¤init
    for text, count in Counter(words).items():
        heappush(heap, Word(count, text))¤push
        if len(heap) > k:¤kick
            heappop(heap)¤kick
    best = [heappop(heap).text for _ in range(k)]¤done
    return best[::-1]¤done`, jump: 'Next word ⏭',
  run(add) {
    const C = [['fig', 3], ['pea', 2], ['yam', 2], ['oat', 1]], by = (a, b) => a[1] - b[1] || (a[0] < b[0] ? 1 : -1), h = []; const st = {};
    const view = (n, win) => row(C.map(c => c[0]), { label: 'The words, and how often they appear', max: 84, cls: i => i === n ? 'now' : st[C[i][0]] === 'out' ? 'off' : st[C[i][0]] ? win ? 'hit' : 'a' : '', names: C.map(c => `${c[1]} ×`) });
    const m = () => pile('The best two, with the worst on top', h, x => [x[0], x[1]]);
    add('init', 'Count the words first. We want the best **2** of them.', view(-1), m());
    C.forEach((c, i) => {
      push(h, c, by); st[c[0]] = 1; add('push', `Push **${c[0]}**. It appears ${s1(c[1], 'time')}.${h.length > 2 ? ' Now there’s one too many.' : ''}`, view(i), m(), { g: 1 });
      if (h.length > 2) { const tie = h[0][1] === h[1][1], [a, b] = h, o = h.shift(); st[o[0]] = 'out'; add(tie ? 'tie' : 'kick', tie ? `Both ${a[0]} and ${b[0]} have ${a[1]}. In the alphabet, ${a[0]} comes later, so it’s **worse**. Throw it out.` : `**${o[0]}** is the worst, with ${o[1]}. Throw it out.`, view(i), m()); }
    });
    const out = h.map(x => x[0]).reverse(); add('done', `Pop them: ${h.map(x => x[0]).join(', then ')}. Turn that around: **${out.join(', ')}**. 🎉`, view(-1, 1), m(), { win: 1 });
    return out;
  }, expect: ['fig', 'pea'],
  quiz: [['You want the 10 **smallest** numbers of a long stream. What’s on top of your heap?', ['The smallest of the ten', 'The number that came last', 'The largest of the ten'], 2, 'That’s the one who has to go when a smaller number arrives.'],
    ['When is a heap of size `k` better than sorting everything?', ['When `k` is much smaller than `n`', 'When there are a lot of ties', 'When the numbers are already sorted'], 0, 'log k instead of log n, and you don’t even have to keep the others in memory.']],
  practice: [[347, 'Top K Frequent Elements', 'top-k-frequent-elements', 'Medium'], [973, 'K Closest Points to Origin', 'k-closest-points-to-origin', 'Medium'], [2146, 'K Highest Ranked Items Within a Price Range', 'k-highest-ranked-items-within-a-price-range', 'Medium']],
},
{
  id: 'ignore-the-ghosts', emoji: '👻', name: 'Ignore the ghosts', group: 'Know your heap',
  signal: 'Values change while they’re on the heap', lc: [2353, 'Design a Food Rating System', 'design-a-food-rating-system', 'Medium'],
  idea: ['A heap can’t do one thing: find something in the middle and change it. So what if a rating changes? **Don’t touch the old entry.** Just push a new one, and leave the old one where it is.',
    'Now there are ghosts in your heap: entries that aren’t true anymore. But a ghost is harmless as long as it’s buried. It only matters **when it comes to the top**.',
    'So keep the truth somewhere else, in a normal dictionary. Before you trust the top, compare it with the truth. If they don’t match, it’s a ghost: pop it, and look at the next one. This is called lazy deletion.'],
  heap: 'Every rating a food ever had: true ones and ghosts.', top: 'The best entry. It has to prove that it’s still true.', why: 'The true entry of every food is always somewhere in the heap.', cost: 'O(log n) per change. Each ghost is popped only once.',
  problem: 'Ratings of foods can change at any time. Return the best food of a kitchen, and on ties the first in the alphabet. Here: one kitchen with ramen (8), sushi (9) and udon (5).',
  trap: 'If a rating goes from 9 to 4 and back to 9, the old ghost looks true again. That’s fine: it says the right thing. But don’t **count** entries, because there are now two of them.',
  code: `class FoodRatings:
    def __init__(self, foods, cuisines, ratings):
        self.rating, self.cuisine_of = {}, {}¤init
        self.heaps = defaultdict(list)¤init
        rows = zip(foods, cuisines, ratings)¤init
        for food, cuisine, rating in rows:¤init
            self.cuisine_of[food] = cuisine¤init
            self.changeRating(food, rating)¤init

    def changeRating(self, food, newRating):
        self.rating[food] = newRating¤change
        heap = self.heaps[self.cuisine_of[food]]¤change
        heappush(heap, (-newRating, food))¤change

    def highestRated(self, cuisine):
        heap = self.heaps[cuisine]
        while -heap[0][0] != self.rating[heap[0][1]]:¤ghost
            heappop(heap)¤ghost
        return heap[0][1]¤top`, jump: 'Next step ⏭',
  run(add) {
    const F = ['ramen', 'sushi', 'udon'], R = { ramen: 8, sushi: 9, udon: 5 }, h = [], out = []; for (const f of F) push(h, [-R[f], f]);
    const true_ = x => -x[0] === R[x[1]];
    const view = (op, f, win) => `<div class="op">${op}</div>` + row(F.map(x => R[x]), { label: 'The truth', max: 84, names: F, cls: i => F[i] === f ? win ? 'hit' : 'now' : '' });
    const m = () => pile('The heap, with ghosts', h, x => [(true_(x) ? '' : '👻 ') + x[1], -x[0], true_(x) ? '' : 'miss']);
    add('init', 'Three foods, three entries. Everything in the heap is true. The code stores the ratings with a minus, because Python’s heap always has the smallest on top.', view('FoodRatings(…)'), m());
    const change = (f, r) => { const old = R[f]; R[f] = r; push(h, [-r, f]); add('change', `The ${f} is now a **${r}**. Note the truth, and push a new entry. The old one with ${old} becomes a **ghost**.`, view(`changeRating("${f}", ${r})`, f), m(), { g: 1 }); };
    const best = () => { while (!true_(h[0])) { const [r, f] = h[0]; add('ghost', `The top says: ${f}, ${-r}. The truth says ${R[f]}. A **ghost**! Pop it.`, view('highestRated("Japanese")', f), m(), { g: 1 }); h.shift(); } const f = h[0][1]; out.push(f); add('top', `The top says: ${f}, ${-h[0][0]}. That’s true. The best is **${f}**.`, view('highestRated("Japanese")', f, 1), m()); };
    change('sushi', 4); best(); change('ramen', 3); best(); change('sushi', 7); best();
    add('top', `The answers were **${out.join(', ')}**. Some ghosts are still down there, and nobody cares. 🎉`, view('Done', 'sushi', 1), m(), { win: 1 });
    return out;
  }, expect: ['ramen', 'udon', 'sushi'],
  quiz: [['One call may have to pop a hundred ghosts. Is that a problem?', ['Yes, each call can take O(n)', 'No, because ghosts are never on top', 'No, every entry is popped only once'], 2, 'You pay for each pop with an earlier push. On average, that’s O(log n) per call.'],
    ['How can you recognize a ghost if the value alone isn’t enough?', ['Store a version number with every entry', 'Look at how deep the entry is buried', 'Sort the heap before every single check'], 0, 'Keep the current version in the dictionary. An older number means it’s a ghost.']],
  practice: [[2349, 'Design a Number Container System', 'design-a-number-container-system', 'Medium'], [2034, 'Stock Price Fluctuation', 'stock-price-fluctuation', 'Medium'], [3408, 'Design Task Manager', 'design-task-manager', 'Medium']],
},
// ------------------------------------------------------------------ two heaps
{
  id: 'move-the-border', emoji: '🛂', name: 'Two heaps and a border', group: 'Two heaps, two jobs',
  signal: 'The i-th best, while new ones arrive', lc: [2102, 'Sequentially Ordinal Rank Tracker', 'sequentially-ordinal-rank-tracker', 'Hard'],
  idea: ['A heap shows you the best one, but not the fourth best. So cut the ranking in two, right where you need it. Left of the border are the better ones, and right of it is everybody else.',
    'Both sides are heaps, and both **show their face to the border**. The left heap has its **worst** on top, and the right heap has its **best** on top. So you always see the two people standing at the border.',
    'New arrivals first go to the left. Then the worst of the left has to cross over. That keeps the left side the same size, with exactly the right people in it. The median of a stream works the same way, with the border in the middle.'],
  heap: 'Left: those already returned. Right: all the others.', top: 'Left: the worst. Right: the best, which is the next answer.', why: 'After each push and pop, nobody on the right is better than anybody on the left.', cost: 'O(log n) per call.',
  problem: 'Places get a score, and ties go in alphabetical order. The first `get` returns the best place, the second `get` the second best, and so on. New places can arrive in between.',
  trap: 'Never push straight to the right heap. The newcomer might be better than somebody on the left, so it has to **pass through** the left one.',
  code: `class Place:
    def __init__(self, name, score):
        self.name, self.score = name, score
    def __lt__(self, other):  # is self worse?
        if self.score != other.score:
            return self.score < other.score
        return self.name > other.name

class SORTracker:
    def __init__(self):
        self.left, self.right = [], []¤init

    def add(self, name, score):
        heappush(self.left, Place(name, score))¤add
        worst = heappop(self.left)¤cross
        heappush(self.right, (-worst.score, worst.name))¤cross

    def get(self):
        score, name = heappop(self.right)¤get
        heappush(self.left, Place(name, -score))¤get
        return name¤get`, jump: 'Next step ⏭',
  run(add) {
    const L = [], R = [], out = [], worse = (a, b) => a[0] - b[0] || (a[1] < b[1] ? 1 : -1), better = (a, b) => -worse(a, b);
    const view = (op, hot, win) => { const l = [...L].sort(better), all = [...l, ...R]; const k = l.length, n = Math.max(5, all.length); return `<div class="op">${op}</div>` + row(range(0, n - 1).map(i => all[i] ? all[i][1] : ''), { label: 'The ranking, best first', max: 76, names: range(0, n - 1).map(i => all[i] ? all[i][0] : ''), cls: i => !all[i] ? 'ghost' : all[i][1] === hot ? win ? 'hit' : 'now' : i < k ? 'a' : 'b', room: 1, bars: [...(k ? [[0, k - 1, 'a', 'left']] : []), ...(all.length > k ? [[k, all.length - 1, 'b', 'right']] : [])] }); };
    const m = () => pile('Left: the worst on top', L, x => [x[1], x[0]], 'Nobody yet') + pile('Right: the best on top', R, x => [x[1], x[0]], 'Nobody yet');
    add('init', 'Nobody is here yet. The left side will hold the places we’ve **already returned**.', view('SORTracker()'), m());
    const put = (name, s) => { push(L, [s, name], worse); const op = `add("${name}", ${s})`; if (L.length > 1) add('add', `${name} arrives with ${s}. First, it goes to the **left**.`, view(op, name), m(), { g: 1 }); const w = L.shift(); push(R, w, better); add('cross', L.length ? `Now the worst one on the left crosses the border: **${w[1]}**${w[1] === name ? ', the newcomer itself' : '. So the newcomer stays'}.` : `${name} arrives with ${s}. The left side must stay empty, so it goes straight through to the **right**.${name === 'Bath' ? ' There, the score gets a minus, so the best place is on top.' : ''}`, view(op, w[1]), m()); };
    const get = i => { const x = R.shift(); push(L, x, worse); out.push(x[1]); add('get', `The ${i} best is right behind the border: **${x[1]}**. It moves to the left, so the border moves too.`, view('get()', x[1], 1), m(), { g: 1 }); };
    put('Bath', 2); put('Cairo', 3); get('first'); put('Delhi', 2); get('second'); put('Essen', 3); get('third'); get('fourth');
    add('get', `The answers were **${out.join(', ')}**. Bath came twice, because Essen pushed it down one place. 🎉`, view('Done', 'Delhi', 1), m(), { win: 1 });
    return out;
  }, expect: ['Cairo', 'Bath', 'Bath', 'Delhi'],
  quiz: [['For the median of a stream, which tops do you need?', ['The smallest of both halves', 'The largest of the lower half, and the smallest of the upper one', 'The smallest of the lower half, and the largest of the upper half'], 1, 'Both heaps show their face to the middle. The median is one of the tops, or their average.'],
    ['Why does a newcomer go to the left first, even if it’s bad?', ['It’s compared there, and the worst one leaves', 'The left heap is always the smaller one, so it’s faster', 'The right heap can’t take new entries'], 0, 'A bad newcomer is the worst on the left, so it’s thrown over right away.']],
  practice: [[295, 'Find Median from Data Stream', 'find-median-from-data-stream', 'Hard'], [480, 'Sliding Window Median', 'sliding-window-median', 'Hard'], [3013, 'Divide an Array Into Subarrays With Minimum Cost II', 'divide-an-array-into-subarrays-with-minimum-cost-ii', 'Hard']],
},
{
  id: 'locked-and-ready', emoji: '🔓', name: 'Locked and ready', group: 'Two heaps, two jobs',
  signal: 'You can only pick what you’ve unlocked', lc: [502, 'IPO', 'ipo', 'Hard'],
  idea: ['You’d love to take the most profitable project, but you can’t afford it yet. There are two questions here, and they need **two different orders**: what can I start at all? And what’s the best of those?',
    'So use two piles. In the first, everything is still **locked**, sorted by what it needs. In the second, everything is **ready**, with the largest profit on top.',
    'Each round has two moves. First, move everything you can afford now from locked to ready. Then take the best one that’s ready. Your money only grows, so nothing ever has to be locked again.'],
  heap: 'The profits of all projects you can afford.', top: 'The largest profit.', why: 'Taking the best one now unlocks at least as much as any other choice.', cost: 'O(n log n) time. Every project is moved only once.',
  problem: 'You start with `w` coins and can finish up to `k` projects. Each needs some capital, which you keep, and brings a profit. How much can you have in the end? Here: `k = 3`, `w = 0`.',
  trap: 'If nothing is ready, **stop**. Your money won’t change anymore, so nothing will ever unlock.',
  code: `def findMaximizedCapital(k, w, profits, capital):
    locked = sorted(zip(capital, profits), reverse=True)¤init
    ready = []¤init
    for _ in range(k):
        while locked and locked[-1][0] <= w:¤open
            heappush(ready, -locked.pop()[1])¤open
        if not ready:
            break
        w -= heappop(ready)¤pick
    return w¤done`, jump: 'Next step ⏭',
  run(add) {
    const P = [[0, 1], [1, 2], [1, 3], [3, 4], [9, 9]], h = [], done = []; let w = 0, i = 0;
    const view = (n, win) => row(P.map(p => p[1]), { label: 'The profit of each project', names: P.map(p => `needs ${p[0]}`), max: 76, cls: j => done.includes(j) ? 'hit' : j === n ? 'now' : j < i ? 'a' : 'dim' }) + facts({ [win ? 'Money at the end' : 'Money']: w });
    const m = () => pile('Ready', h, x => [-x[0]], 'Nothing');
    add('init', 'Sort the projects by what they need. Gray ones are still locked. The heap will get the profits with a minus, because Python’s heap always has the smallest on top.', view(-1), m());
    for (let r = 1; r <= 3; r++) {
      const from = i; while (i < P.length && P[i][0] <= w) { push(h, [-P[i][1], i]); i++; }
      add('open', i > from ? `With ${s1(w, 'coin')}, we can unlock ${i - from === 1 ? 'one project' : `${i - from} projects`}: profit **${P.slice(from, i).map(p => p[1]).join(' and ')}**.` : `With ${w} coins, nothing new unlocks.`, view(-1), m(), { g: 1 });
      const [p, j] = h.shift(); w -= p; done.push(j); add('pick', `Round ${r}: take the best one that’s ready. **+${-p}**, so we have ${w}.`, view(j), m(), { g: 1 });
    }
    add('done', `After three projects, we have **${w}** coins. The 9 stayed locked: it needs 9, and we’re one short. 🎉`, view(-1, 1), m(), { win: 1 });
    return w;
  }, expect: 8,
  quiz: [['Why isn’t it enough to sort once by profit?', ['The best project may still be locked', 'Sorting takes too long for this', 'Two projects can have the same profit'], 0, 'You need the order of the locks **and** the order of the profits.'],
    ['Which problem has the same two steps?', ['Go through a sentence, and find the longest word in it', 'At each moment, run the shortest task that has arrived', 'Check if a list of numbers is a valid heap'], 1, 'Time unlocks the tasks, and the heap picks the shortest one that’s ready.']],
  practice: [[1834, 'Single-Threaded CPU', 'single-threaded-cpu', 'Medium'], [3478, 'Choose K Elements With Maximum Sum', 'choose-k-elements-with-maximum-sum', 'Medium'], [3362, 'Zero Array Transformation III', 'zero-array-transformation-iii', 'Medium']],
},
{
  id: 'free-and-busy', emoji: '🛎️', name: 'Free and busy', group: 'Two heaps, two jobs',
  signal: 'Rooms, servers or workers that come back', lc: [2402, 'Meeting Rooms III', 'meeting-rooms-iii', 'Hard'],
  idea: ['Rooms get taken and come back later. You keep asking two things: **which free room has the lowest number**, and **which busy room is done first**? No single order can answer both.',
    'So every room lives in one of two heaps. In `free`, the room number decides. In `busy`, the end time decides. Before each meeting, move all rooms that are done from busy back to free.',
    'And if nothing is free? Then you wait for the top of `busy`. You don’t need to simulate the waiting minute by minute. Just **jump** to that end time and calculate the new one.'],
  heap: 'Free: room numbers. Busy: pairs of end time and room.', top: 'Free: the lowest number. Busy: the first to be done.', why: 'Each room is in exactly one of the two heaps at any time.', cost: 'O(m log m + m log n) time for `m` meetings and `n` rooms. The first part is the sorting.',
  problem: 'Each meeting takes the free room with the lowest number. If there’s none, it waits, but keeps its length. Which room had the most meetings? Here: 2 rooms and `[0, 3], [1, 8], [4, 6], [5, 7], [6, 9]`.',
  trap: 'Push `(end, room)` as a pair. If two rooms are done at the same time, the tuple picks the **lower number** for you.',
  code: `def mostBooked(n, meetings):
    free, busy = list(range(n)), []¤init
    times_used = [0] * n¤init
    for start, end in sorted(meetings):
        while busy and busy[0][0] <= start:¤back
            heappush(free, heappop(busy)[1])¤back
        if free:
            room = heappop(free)¤take
        else:
            free_at, room = heappop(busy)¤wait
            end += free_at - start¤wait
        heappush(busy, (end, room))
        times_used[room] += 1
    return times_used.index(max(times_used))¤done`, jump: 'Next meeting ⏭',
  run(add) {
    const M = [[0, 3], [1, 8], [4, 6], [5, 7], [6, 9]], free = [[0], [1]], busy = [], count = [0, 0], L = [[], []];
    const view = (win) => `<p class="lab">One line per room, from hour 0 to 11</p><div class="hours">${lanes(range(0, 10), L.map((l, r) => l.map(([a, b, c, t]) => [a, b, win === r ? 'hit' : c, t])))}</div>` + facts(win !== undefined ? { 'Most meetings': `room ${win}` } : { 'Room 0': `${count[0]} ×`, 'Room 1': `${count[1]} ×` });
    const m = () => pile('Free: lowest number on top', free, x => [`room ${x[0]}`], 'No room') + pile('Busy: first to be done on top', busy, x => [`room ${x[1]}`, `until ${x[0]}`], 'No room');
    add('init', 'Both rooms are free, and five meetings are coming.', view(), m());
    M.forEach(([s, e], i) => {
      const name = `Meeting ${i + 1} wants ${s} to ${e}`; let r;
      while (busy.length && busy[0][0] <= s) { const [t, q] = busy.shift(); push(free, [q]); add('back', `It’s ${s} o’clock, and room ${q} has been done since ${t}. It **moves back** to the free ones.`, view(), m()); }
      if (free.length) { r = free.shift()[0]; add('take', `${name}. Take the free room with the lowest number: **room ${r}**.`, (L[r].push([s, e - 1, 'a', `${i + 1}`]), push(busy, [e, r]), count[r]++, view()), m(), { g: 1 }); }
      else { const tie = busy[0][0] === busy[1][0], [now, q] = busy[0]; r = q; add('wait', `${name}, but nothing is free. ${tie ? `Both rooms are done at ${now}, so the **lower number** wins: room ${r}` : `The first one to be done is **room ${r}**, at ${now}`}.`, view(), m(), { g: 1 }); busy.shift(); const E = now + e - s; push(busy, [E, r]); count[r]++; L[r].push([now, E - 1, 'b', `${i + 1}`]); add('wait', `So it waits, and starts at ${now}. It still takes ${s1(e - s, 'hour')}: from ${now} to **${E}**.`, view(), m()); }
    });
    const w = count.indexOf(Math.max(...count)); add('done', `Room ${w} had the most meetings, ${count[w]} of 5. The answer is **${w}**. 🎉`, view(w), m(), { win: 1 });
    return w;
  }, expect: 0,
  quiz: [['A meeting from 2 to 7 has to wait until 5. When does it end?', ['At 7', 'At 10', 'At 12'], 1, 'It takes 5 hours, so 5 + 5. Only the start moves, not the length.'],
    ['You only want to know **how many** rooms are needed, not which. What changes?', ['One heap with the end times is enough', 'You still need both of the heaps', 'You need a third heap for the waiting ones'], 0, 'If the earliest end is before your start, reuse that room. Otherwise, add one.']],
  practice: [[1882, 'Process Tasks Using Servers', 'process-tasks-using-servers', 'Medium'], [1942, 'The Number of the Smallest Unoccupied Chair', 'the-number-of-the-smallest-unoccupied-chair', 'Medium'], [2532, 'Time to Cross a Bridge', 'time-to-cross-a-bridge', 'Hard'], [253, 'Meeting Rooms II', 'meeting-rooms-ii', 'Medium', 1]],
},
{
  id: 'sweep-from-both-sides', emoji: '🧹', name: 'Sweep from both sides', group: 'Two heaps, two jobs',
  signal: 'Split the array once, both parts matter', lc: [2163, 'Minimum Difference in Sums After Removal of Elements', 'minimum-difference-in-sums-after-removal-of-elements', 'Hard'],
  idea: ['Somewhere, there’s a border between the first part and the second. If you knew where, both sides would be easy: the smallest `n` on the left, the largest `n` on the right. But you don’t know, so you have to try **every border**.',
    'You can’t solve each border from scratch. But look at the left side alone. When the border moves one step, just **one number joins**. A heap handles that: let it in, throw the largest out, and update the sum.',
    'So sweep from left to right and write down the best sum for every border. Then do the same from right to left. In the end, each border needs only **one addition**.'],
  heap: 'The `n` numbers we’d keep on this side.', top: 'The one that would be thrown out next.', why: 'Left and right don’t influence each other once the border is fixed.', cost: 'O(n log n) time and O(n) space.',
  problem: 'Remove `n` of the `3n` numbers. The first half of the rest is `A`, and the second half is `B`. Make `sum(A) − sum(B)` as small as possible. Here: `[7, 9, 5, 8, 1, 3]`, so `n = 2`.',
  trap: 'The border can only be in the **middle third**. Both sides need at least `n` numbers to choose from.',
  code: `def minimumDifference(nums):
    n = len(nums) // 3
    def smallest(values):  # best sum of n, for each border
        heap = [-num for num in values[:n]]
        heapify(heap)
        sums = [-sum(heap)]
        for num in values[n:2 * n]:
            dropped = -heappushpop(heap, -num)
            sums.append(sums[-1] + num - dropped)
        return sums
    left = smallest(nums)¤left
    right = smallest([-num for num in reversed(nums)])¤right
    right.reverse()¤both
    return min(a + b for a, b in zip(left, right))¤both`, jump: 'Next step ⏭',
  run(add) {
    const a = [7, 9, 5, 8, 1, 3], L = {}, R = {}, D = {};
    const view = (o = {}) => row(a, { label: 'The array', cls: i => (o.keep || []).includes(i) ? o.right ? 'b' : 'a' : i === o.out ? 'off' : '' })
      + row(range(0, 6).map(b => D[b] ?? ''), { label: o.final ? 'Left sum − right sum, for every border' : 'Best sum for every border', cls: b => b < 2 || b > 4 ? 'none' : D[b] === undefined ? 'ghost' : o.win === b ? 'hit' : o.now === b ? 'now' : '', names: range(0, 6).map(b => b >= 2 && b <= 4 ? `after ${b}` : ''), max: 72 }) + facts(o.win ? { Answer: D[o.win] } : { Left: Object.values(L).join(', ') || '–', Right: [2, 3, 4].filter(b => b in R).map(b => R[b]).join(', ') || '–' });
    const m = (keep, right) => pile(right ? 'Kept on the right, smallest on top' : 'Kept on the left, largest on top', keep.map(i => [right ? a[i] : -a[i]]).sort(cmp), x => [Math.abs(x[0])], 'Nothing');
    const sum = k => k.reduce((s, i) => s + a[i], 0);
    let keep = [0, 1]; L[2] = 16; add('left', 'Sweep from the left. The first border is after 2 numbers, so we must keep both: 7 + 9 = **16**. The heap gets them with a minus, so the largest is on top.', view({ keep }), m(keep), { g: 1 });
    for (const i of [2, 3]) { const all = [...keep, i], out = all.reduce((x, y) => a[y] > a[x] ? y : x); keep = all.filter(x => x !== out); L[i + 1] = sum(keep); add('left', `The ${a[i]} joins, and the largest one goes: the **${a[out]}**${out === i ? ' itself' : ''}. The best sum is **${L[i + 1]}**.`, view({ keep, out }), m(keep), { g: 1 }); }
    keep = [4, 5]; R[4] = 4; add('right', 'Now from the right. Here we want **large** sums, so the code turns every sign around and uses the same function. With 2 numbers: 1 + 3 = **4**.', view({ keep, right: 1 }), m(keep, 1), { g: 1 });
    for (const i of [3, 2]) { const all = [...keep, i], out = all.reduce((x, y) => a[y] < a[x] ? y : x); keep = all.filter(x => x !== out); R[i] = sum(keep); add('right', `The ${a[i]} joins, and the smallest one goes: the **${a[out]}**. The best sum is **${R[i]}**.`, view({ keep, out, right: 1 }), m(keep, 1), { g: 1 }); }
    for (const b of [2, 3, 4]) { D[b] = L[b] - R[b]; add('both', `Border after ${b}: ${L[b]} − ${R[b]} = **${num(D[b])}**.`, view({ now: b, final: 1 }), m([])); }
    const best = Math.min(...Object.values(D)); add('both', `The best border is after 3: **${best}**. 🎉`, view({ win: 3, final: 1, keep: [0, 2] }), m([]), { win: 1 });
    return best;
  }, expect: 1,
  quiz: [['The second call gets the numbers reversed and with a minus. Why?', ['So one function can also find the largest sums from the right', 'Because a heap can’t hold positive numbers', 'To make the numbers smaller, so they add up faster than before'], 0, 'The smallest sum of the negative numbers is the largest sum of the real ones.'],
    ['How many borders do you check for `3n` numbers?', ['`3n`', '`n + 1`', '`2n`'], 1, 'From after `n` numbers to after `2n`, both included.']],
  practice: [[2555, 'Maximize Win From Two Segments', 'maximize-win-from-two-segments', 'Medium'], [2054, 'Two Best Non-Overlapping Events', 'two-best-non-overlapping-events', 'Medium'], [2167, 'Minimum Time to Remove All Cars Containing Illegal Goods', 'minimum-time-to-remove-all-cars-containing-illegal-goods', 'Hard']],
},
// ------------------------------------------------------------------ greedy with regrets
{
  id: 'pay-when-you-must', emoji: '⛽', name: 'Decide when you’re stuck', group: 'Choose now, regret later',
  signal: 'Stop here, or save it for later?', lc: [871, 'Minimum Number of Refueling Stops', 'minimum-number-of-refueling-stops', 'Hard'],
  idea: ['At each gas station, you’d have to decide: stop or drive on? But you can’t know yet if you’ll need it. So **don’t decide**. Drive past, and remember how much it had.',
    'When the tank is empty, look back at all the stations you’ve passed. Now you know that you should have stopped somewhere. Where? At the **largest** one, of course. So act as if you had.',
    'It feels like cheating, but it isn’t. You only change a decision about the past, and the car could really have stopped there. The heap is your list of **chances you haven’t used yet**.'],
  heap: 'The fuel of every station you’ve passed without stopping.', top: 'The largest one.', why: 'One stop is one stop, so it should give you as much as possible.', cost: 'O(n log n) time and O(n) space.',
  problem: 'You start with 30 liters, and need one per kilometer. Reach kilometer 100 with as few stops as possible. Stations (kilometer, liters): `[10, 20], [20, 50], [60, 30], [70, 10]`.',
  trap: 'Add **all** stations within reach before you pick one. If you pick too early, a better one might be just ahead.',
  code: `def minRefuelStops(target, startFuel, stations):
    passed, nearest = [], 0¤init
    reach, stops = startFuel, 0¤init
    while reach < target:
        while (nearest < len(stations)¤pass
               and stations[nearest][0] <= reach):¤pass
            heappush(passed, -stations[nearest][1])¤pass
            nearest += 1¤pass
        if not passed:
            return -1
        reach -= heappop(passed)¤fill
        stops += 1¤fill
    return stops¤done`, jump: 'Next step ⏭',
  run(add) {
    const S = [[10, 20], [20, 50], [60, 30], [70, 10]], h = [], used = []; let reach = 30, stops = 0, i = 0;
    const view = (n = -1, win) => row(range(0, 10).map(k => { const s = S.find(x => x[0] === k * 10); return s ? s[1] : k === 10 ? '🏁' : k ? '' : '🚗'; }), { label: 'The road, with the liters at each station', max: 56, names: range(0, 10).map(k => k % 5 && !S.some(s => s[0] === k * 10) ? '' : k * 10), cls: k => { const j = S.findIndex(s => s[0] === k * 10); return j < 0 ? 'slim' : used.includes(j) ? 'hit' : j === n ? 'now' : j < i ? 'a' : ''; }, room: 1, bars: [[0, Math.min(10, reach / 10), win ? 'hit' : 'soft2', `reach: km ${reach}`]] }) + facts({ Stops: stops });
    const m = () => pile('Passed, but not used', h, x => [`${-x[0]} liters`], 'Nothing');
    add('init', 'With 30 liters, we can reach kilometer **30**.', view(), m());
    while (reach < 100) {
      while (i < 4 && S[i][0] <= reach) { push(h, [-S[i][1], i]); i++; add('pass', `Drive past the station at ${S[i - 1][0]}, and **remember** its ${S[i - 1][1]} liters.${i === 1 ? ' The heap gets them with a minus, so the largest comes out first.' : ''}`, view(i - 1), m()); }
      const at = reach, [f, j] = h.shift(); reach -= f; stops++; used.push(j); add('fill', `The tank is empty at ${at}. We should have stopped at ${S[j][0]}, for **${-f}** liters. So we did! Now we reach ${reach}.`, view(j), m(), { g: 1 });
    }
    add('done', `That’s past kilometer 100, with **${stops}** stops. 🎉`, view(-1, 1), m(), { win: 1 });
    return stops;
  }, expect: 2,
  quiz: [['The heap is empty, and you haven’t arrived. What does that mean?', ['You should start again with a different first stop', 'You can’t arrive, even if you stopped at every station', 'You have to wait until there’s fuel at one of the stations again'], 1, 'All stations you could reach have been used, and it still isn’t enough.'],
    ['Why do we never regret taking the largest one?', ['The largest one is always the closest one to the finish', 'It leaves fewer stations to check', 'It gets us at least as far as any other single stop'], 2, 'The other ones stay in the heap, so nothing is lost.']],
  practice: [[2599, 'Make the Prefix Sum Non-negative', 'make-the-prefix-sum-non-negative', 'Medium', 1], [1488, 'Avoid Flood in The City', 'avoid-flood-in-the-city', 'Medium'], [1705, 'Maximum Number of Eaten Apples', 'maximum-number-of-eaten-apples', 'Medium']],
},
{
  id: 'swap-out-the-worst', emoji: '🎓', name: 'Say yes, then kick one out', group: 'Choose now, regret later',
  signal: 'Fit in as many as possible before deadlines', lc: [630, 'Course Schedule III', 'course-schedule-iii', 'Hard'],
  idea: ['Go through the courses by their **deadline**, the earliest first. Take each one. If it still fits, great. If you’re late now, one of them has to go. But which one?',
    'It doesn’t have to be the new one! All courses count the same, so drop the one that **costs the most time**. You have as many courses as before, but you’re done earlier. That can only help with the ones that come next.',
    'This is greedy with regret: say yes first, and correct yourself later. The heap remembers everything you’ve said yes to, with the most expensive mistake on top.'],
  heap: 'The lengths of all courses you’re taking.', top: 'The longest one.', why: 'Same number of courses in less time is never worse.', cost: 'O(n log n) time and O(n) space.',
  problem: 'Each course has a length and a last day, and you take one at a time. How many can you finish? Here (length, last day): `[3, 3], [5, 9], [4, 10], [2, 11], [6, 12]`.',
  trap: 'Sort by the **deadline**, not by the length. Only then does everything you’ve already taken stay valid when you drop one.',
  code: `def scheduleCourse(courses):
    taken, time = [], 0¤init
    courses.sort(key=lambda course: course[1])
    for length, deadline in courses:
        heappush(taken, -length)¤take
        time += length¤take
        if time > deadline:
            time += heappop(taken)¤drop
    return len(taken)¤done`, jump: 'Next course ⏭',
  run(add) {
    const C = [[3, 3], [5, 9], [4, 10], [2, 11], [6, 12]]; let T = [], out = [];
    const time = () => T.reduce((s, i) => s + C[i][0], 0);
    const view = (n, late, win) => { let t = 0; const bars = T.map(i => { const b = [t, t + C[i][0] - 1, win ? 'hit' : i === late ? 'bad' : i === n ? 'now' : 'a', C[i][0]]; t += C[i][0]; return b; }); return row(C.map(c => c[0]), { label: 'The courses, by deadline', max: 72, names: C.map(c => `by day ${c[1]}`), cls: i => out.includes(i) ? 'off' : T.includes(i) ? win ? 'hit' : i === n ? 'now' : 'a' : '' }) + `<p class="lab">Your calendar${n < 0 ? '' : ', and the deadline below'}</p>` + lanes(range(1, 15).map(d => d % 3 ? '' : d), [bars, n < 0 ? [] : [[0, C[n][1] - 1, 'soft2', `day ${C[n][1]}`]]], 34); };
    const m = () => pile('Taken, longest on top', T.map(i => [-C[i][0]]).sort(cmp), x => [-x[0]], 'Nothing');
    add('init', 'Sort the courses by their last day. Below, you’ll see your calendar. The heap will get the lengths with a minus, so the longest course is on top.', view(-1), m());
    C.forEach(([l, d], i) => {
      T.push(i); const t = time(), late = t > d, long = T.reduce((x, y) => C[y][0] > C[x][0] ? y : x); add('take', `Say **yes** to the course with ${l} days. We’d be done on day ${t}, ${late ? `but the deadline is day ${d}. Too late!` : `and the deadline is day ${d}. It fits.`}`, view(i, late ? long : -1), m(), { g: 1 });
      if (late) { T = T.filter(x => x !== long); out.push(long); add('drop', long === i ? `The longest one is the new one itself. **Drop it**, and nothing has changed.` : `Drop the **longest** one, with ${C[long][0]} days. Still ${s1(T.length, 'course')}, but now we’re done on day ${time()}.`, view(i), m()); }
    });
    add('done', `We can finish **${T.length}** courses. 🎉`, view(-1, -1, 1) + facts({ Courses: T.length }), m(), { win: 1 });
    return T.length;
  }, expect: 3,
  quiz: [['The new course is too much, and it’s also the longest one. What happens?', ['The new one is dropped again', 'The code drops two courses', 'The shortest one is dropped instead'], 0, 'It goes in and straight out again. You don’t need a special case for that.'],
    ['Could dropping one course ever leave you still too late?', ['Yes, so you need a loop here', 'Yes, but only for the first course', 'No, one drop is always enough'], 2, 'Before the new one, everything fit. Dropping the longest saves at least as much as the new one added.']],
  practice: [[1642, 'Furthest Building You Can Reach', 'furthest-building-you-can-reach', 'Medium'], [2813, 'Maximum Elegance of a K-Length Subsequence', 'maximum-elegance-of-a-k-length-subsequence', 'Hard'], [1353, 'Maximum Number of Events That Can Be Attended', 'maximum-number-of-events-that-can-be-attended', 'Medium']],
},
{
  id: 'best-tool-for-the-worst', emoji: '🧗', name: 'Save the ladder', group: 'Choose now, regret later',
  signal: 'A few jokers, and many small costs', lc: [1642, 'Furthest Building You Can Reach', 'furthest-building-you-can-reach', 'Medium'],
  idea: ['Bricks run out one by one, but a ladder works for **any** height. So ladders belong to the highest climbs. Only, you don’t know which climbs those are until you’ve seen them all.',
    'So start generously: use a ladder for every climb. When you’ve used one ladder too many, take one back. Which one? The one at the **smallest** climb, because bricks are cheapest there.',
    'After every step, the ladders stand at the largest climbs so far, and the bricks took care of the rest. It’s “the largest `k`” again, but this time you’re interested in what **falls out** of the heap.'],
  heap: 'The climbs where a ladder stands.', top: 'The smallest of them.', why: 'Swapping a ladder to a larger climb always saves bricks.', cost: 'O(n log k) time for `k` ladders.',
  problem: 'Go from roof to roof. Down is free, and up costs a ladder, or one brick per meter. How far do you get? Here: `[4, 2, 5, 3, 9, 11, 16]` with 5 bricks and 1 ladder.',
  trap: 'You return the building where you **stand** when the bricks run out, so that’s `i`, not `i + 1`.',
  code: `def furthestBuilding(heights, bricks, ladders):
    climbs = []¤init
    for i in range(len(heights) - 1):
        climb = heights[i + 1] - heights[i]
        if climb <= 0:¤down
            continue¤down
        heappush(climbs, climb)¤ladder
        if len(climbs) > ladders:
            bricks -= heappop(climbs)¤bricks
            if bricks < 0:¤stuck
                return i¤stuck
    return len(heights) - 1`, jump: 'Next climb ⏭',
  run(add) {
    const H = [4, 2, 5, 3, 9, 11, 16], h = [], how = {}; let b = 5;
    const view = (at, win) => hills(H, x => win && x === at ? 'win' : x === at ? 'now' : x < at ? 'a' : '', x => how[x] || '&nbsp;', 8) + facts(win ? { Building: at } : { 'Bricks left': b });
    const m = () => pile('Climbs with a ladder, smallest on top', h, x => [`${x[0]} m`], 'None');
    add('init', 'We stand on the first roof, with 5 bricks and 1 ladder.', view(0), m());
    for (let i = 0; i < 6; i++) {
      const c = H[i + 1] - H[i]; if (c <= 0) { add('down', `From ${H[i]} down to ${H[i + 1]}. That’s free.`, view(i + 1), m()); continue; }
      push(h, [c, i + 1]); how[i + 1] = '🪜'; if (h.length === 1) { add('ladder', `Climb ${c} meters. Use the **ladder**, for now.`, view(i + 1), m(), { g: 1 }); continue; }
      add('ladder', `Climb ${c} meters. Take a ladder again. But that’s **one too many**.`, view(i + 1), m(), { g: 1 });
      const [x, at] = h.shift(); if (x > b) { how[at] = '✗'; add('stuck', `The smallest climb is ${x} meters, and we only have ${s1(b, 'brick')}. We’re **stuck** before this climb.`, view(i), m()); add('stuck', `We got as far as building **${i}**. 🎉`, view(i, 1) + '', m(), { win: 1 }); return i; }
      b -= x; how[at] = `🧱${x}`; add('bricks', at === i + 1 ? `The smallest climb is this one. Pay it with **${x} bricks**, and leave the ladder where it is.` : `The smallest climb was the one with ${x} meters. Pay that with **${x} bricks**, and move the ladder here.`, view(i + 1), m());
    }
  }, expect: 5,
  quiz: [['You have 3 ladders. Where do they stand at the end?', ['At the last three climbs you’ve made', 'At the three highest climbs so far', 'At the first three climbs'], 1, 'Every smaller climb was pushed out of the heap and paid with bricks.'],
    ['Why does the smallest climb have to be on top?', ['It was the first one that you met on the way', 'It’s the most dangerous', 'It’s the cheapest to pay with bricks'], 2, 'You give up the ladder where it saves you the least.']],
  practice: [[703, 'Kth Largest Element in a Stream', 'kth-largest-element-in-a-stream', 'Easy'], [2611, 'Mice and Cheese', 'mice-and-cheese', 'Medium'], [2333, 'Minimum Sum of Squared Difference', 'minimum-sum-of-squared-difference', 'Medium']],
},
{
  id: 'fix-the-weakest', emoji: '⚓', name: 'Fix the weakest one', group: 'Choose now, regret later',
  signal: 'A sum, multiplied by a minimum', lc: [2542, 'Maximum Subsequence Score', 'maximum-subsequence-score', 'Medium'],
  idea: ['Two things at once are hard: a large **sum** from one list, and a large **minimum** from the other. Trying all groups is hopeless. So take one of the two out of the game.',
    'Go through the pairs with the second value **from large to small**. When you reach a pair, say: “This one is the minimum.” Then everybody you’ve seen before is allowed, because their second value is at least as large.',
    'Now only the sum is left, and that’s easy: keep the `k` largest first values in a heap. After every step, multiply the sum by the current minimum, and remember the best result.'],
  heap: 'The `k` largest first values so far.', top: 'The smallest of them, which goes next.', why: 'Every group has some weakest member, and we try each one as the weakest.', cost: 'O(n log n) time and O(n) space.',
  problem: 'Choose `k` positions. The score is the sum of their `nums1` values, times the smallest of their `nums2` values. Here: `nums1 = [1, 3, 3, 2]`, `nums2 = [2, 1, 3, 4]` and `k = 3`.',
  trap: 'Sometimes the current pair is itself thrown out, and then the minimum isn’t quite right. That’s harmless: the score comes out **too low**, never too high.',
  code: `def maxScore(nums1, nums2, k):
    best = total = 0¤init
    heap = []¤init
    pairs = sorted(zip(nums2, nums1), reverse=True)
    for weakest, num in pairs:
        heappush(heap, num)¤add
        total += num¤add
        if len(heap) > k:
            total -= heappop(heap)¤kick
        if len(heap) == k:
            best = max(best, total * weakest)¤score
    return best¤done`, jump: 'Next pair ⏭',
  run(add) {
    const P = [[4, 2], [3, 3], [2, 1], [1, 3]], h = []; let tot = 0, best = 0, out = -1, win = [];
    const view = (n, o = {}) => row(P.map(p => p[1]), { label: 'First values, which we add up', cls: i => o.win ? win.includes(i) ? 'hit' : 'dim' : i === out ? 'off' : h.some(x => x[1] === i) ? 'a' : '' }) + row(P.map(p => p[0]), { label: 'Second values, from large to small', cls: i => i === n ? 'now' : i > n ? '' : 'dim' }) + facts({ Sum: tot, Best: best || '–' });
    const m = () => pile('The largest first values, smallest on top', h, x => [x[0]], 'Nothing');
    add('init', 'Sort the pairs by the **second** value, the largest first.', view(-1), m());
    P.forEach(([low, x], i) => {
      push(h, [x, i]); tot += x; add('add', `The weakest one is now the **${low}**. Add its partner ${x} to the sum: ${tot}.${h.length < 3 ? ` We only have ${s1(h.length, 'pair')} so far.` : ''}`, view(i), m(), { g: 1 });
      if (h.length > 3) { const [y, j] = h.shift(); tot -= y; out = j; add('kick', `One too many. The smallest first value goes: the **${y}**. The sum is ${tot}.`, view(i), m()); }
      if (h.length === 3) { const s = tot * low, more = s > best; if (more) { best = s; win = h.map(x => x[1]); } add('score', `Three pairs: ${tot} × ${low} = **${s}**.${more ? ' The best so far.' : ' Not better.'}`, view(i), m()); }
    });
    out = -1; tot = 6; add('done', `The best score is **${best}**: (2 + 3 + 1) × 2. 🎉`, view(2, { win: 1 }), m(), { win: 1 });
    return best;
  }, expect: 12,
  quiz: [['Where do you find this trick again?', ['Pay workers by quality, with one common rate', 'Find the median of two sorted lists', 'Count the words in a long text'], 0, 'There, the **highest** rate decides. Sort by the rate, and keep the `k` with the least work.'],
    ['Why must the second values go from large to small?', ['So the largest score is found first', 'So that a smaller sum is thrown out first', 'So everyone you’ve seen is allowed'], 2, 'The current value has to be the minimum, so nobody in the heap may be below it.']],
  practice: [[1383, 'Maximum Performance of a Team', 'maximum-performance-of-a-team', 'Hard'], [857, 'Minimum Cost to Hire K Workers', 'minimum-cost-to-hire-k-workers', 'Hard'], [2818, 'Apply Operations to Maximize Score', 'apply-operations-to-maximize-score', 'Hard']],
},
{
  id: 'biggest-gain-next', emoji: '📈', name: 'Who gains the most?', group: 'Choose now, regret later',
  signal: 'Hand things out one at a time', lc: [1792, 'Maximum Average Pass Ratio', 'maximum-average-pass-ratio', 'Medium'],
  idea: ['You hand out something one by one: students, coins, minutes. Who should get the next one? Not the poorest, and not the richest. The one who **gains the most from it**.',
    'So the heap isn’t sorted by the value, but by the **difference** that one more would make. Take the top, give it one, calculate its new gain, and push it back.',
    'This works because the gains **shrink**: the second one helps less than the first. So there’s never a reason to accept a small gain now to get a big one later.'],
  heap: 'All classes, with what one more student would add.', top: 'The largest gain.', why: 'The gains only shrink, so the best next step is also best in the long run.', cost: 'O((n + e) log n) time for `e` extra students.',
  problem: 'Each class has some students who’ll pass, out of a total. Put `e` extra students, who all pass, into classes to get the best average pass rate. Here (pass, total): `[1, 2], [3, 5], [2, 6]` with `e = 3`.',
  trap: 'Sorting by the **pass rate** is wrong. The class with the lowest rate isn’t always the one that gains the most.',
  code: `def maxAverageRatio(classes, extraStudents):
    def entry(passed, students):
        before = passed / students¤gain
        after = (passed + 1) / (students + 1)¤gain
        gain = after - before¤gain
        return -gain, passed, students¤gain
    heap = [entry(*group) for group in classes]¤gain
    heapify(heap)¤gain
    for _ in range(extraStudents):
        _, passed, students = heap[0]¤give
        heapreplace(heap, entry(passed + 1, students + 1))¤give
    ratios = [passed / students¤done
              for _, passed, students in heap]¤done
    return sum(ratios) / len(ratios)¤done`, jump: 'Next student ⏭',
  run(add) {
    const C = [[1, 2], [3, 5], [2, 6]], g = ([p, t]) => (p + 1) / (t + 1) - p / t, pc = x => (100 * x).toFixed(1); let got = [0, 0, 0];
    const h = () => C.map((c, i) => [-g(c), i]).sort(cmp);
    const view = (n, win) => row(C.map(c => `${c[0]}/${c[1]}`), { label: 'Passing students in each class', max: 96, names: C.map(c => `${Math.round(100 * c[0] / c[1])}%`), cls: i => win ? 'hit' : i === n ? 'now' : got[i] ? 'a' : '' });
    const m = () => pile('What one more would add, in percent', h(), x => [`class ${'ABC'[x[1]]}`, `+${pc(-x[0])}`]);
    add('gain', 'The classes are A, B and C. Calculate what one more student would add in each.', view(-1), m());
    for (let k = 1; k <= 3; k++) { const [x, i] = h()[0], c = C[i], old = `${c[0]}/${c[1]}`; c[0]++; c[1]++; got[i]++; add('give', `Student ${k}: class **${'ABC'[i]}** gains the most, +${pc(-x)}. It goes from ${old} to ${c[0]}/${c[1]}, and its next gain is only +${pc(g(c))}.${k === 1 ? ' And C has the lowest rate!' : ''}`, view(i), m(), { g: 1 }); }
    const avg = C.reduce((s, c) => s + c[0] / c[1], 0) / 3, r = +avg.toFixed(5); add('done', `The average is now **${pc(avg)}%**. 🎉`, view(-1, 1) + facts({ Average: r }), m(), { win: 1 });
    return r;
  }, expect: .59286,
  quiz: [['When does this greedy idea **fail**?', ['When two of the gains are equal', 'When a later gain can be larger than an earlier one', 'When there are more classes than students'], 1, 'Imagine a prize for every fifth coin. The first four gain nothing, so greedy would never start.'],
    ['Why does the changed class go back into the heap?', ['It could be the best choice again', 'Otherwise the heap would be empty', 'To keep the classes in order'], 0, 'Its gain is smaller now, but it may still be the largest.']],
  practice: [[2530, 'Maximal Score After Applying K Operations', 'maximal-score-after-applying-k-operations', 'Medium'], [1962, 'Remove Stones to Minimize the Total', 'remove-stones-to-minimize-the-total', 'Medium'], [2233, 'Maximum Product After K Increments', 'maximum-product-after-k-increments', 'Medium']],
},
{
  id: 'most-urgent-first', emoji: '🥧', name: 'Most urgent first', group: 'Choose now, regret later',
  signal: 'One per day, and everything expires', lc: [1353, 'Maximum Number of Events That Can Be Attended', 'maximum-number-of-events-that-can-be-attended', 'Medium'],
  idea: ['Every event is open for a few days, and you can visit one per day. Which one today? If you have the choice, take the one that **ends first**. The others will still be there tomorrow, and this one might not.',
    'Go day by day. In the morning, add all events that open today to the heap, sorted by their last day. Throw out what’s already over. Then visit the top.',
    'The start only decides **when** an event enters the heap. After that, only the end matters. And if the heap is empty, you can jump straight to the next start.'],
  heap: 'The last days of all events that are open now.', top: 'The one that ends first.', why: 'Swapping a more urgent event forward never makes you lose the other one.', cost: 'O(n log n) time and O(n) space.',
  problem: 'Each event is open from its first to its last day. You can visit one event per day. How many can you see? Here: `[1, 4], [1, 1], [2, 2], [2, 2], [2, 3]`.',
  trap: 'Sorting by the last day alone isn’t enough. An event that ends early might **not have started** yet, so the heap may only hold open ones.',
  code: `def maxEvents(events):
    events.sort(reverse=True)¤init
    ends, day, attended = [], 0, 0¤init
    while events or ends:
        if not ends:
            day = max(day, events[-1][0])
        while events and events[-1][0] <= day:¤open
            heappush(ends, events.pop()[1])¤open
        heappop(ends)¤go
        attended += 1¤go
        day += 1¤go
        while ends and ends[0] < day:¤late
            heappop(ends)¤late
    return attended¤done`, jump: 'Next day ⏭',
  run(add) {
    const E = [[1, 4], [1, 1], [2, 2], [2, 2], [2, 3]], N = 'ABCDE', st = {}, h = []; let day = 0, seen = 0;
    const view = win => lanes(range(1, 4).map(d => d === day && !win ? `<b>day ${d}</b>` : `day ${d}`), E.map(([a, b], i) => [[a - 1, b - 1, st[i] > 0 ? 'hit' : st[i] === 'late' ? 'soft2 gone' : st[i] === 'open' ? 'a' : 'soft2', st[i] > 0 ? `${N[i]} ✓ day ${st[i]}` : N[i]]]), 110) + facts({ Visited: seen });
    const m = () => pile('Open now, with the last day', h, x => [N[x[1]], `day ${x[0]}`], 'Nothing');
    add('init', 'Five events, A to E. Each bar shows the days when it’s open.', view(), m());
    for (day = 1; day <= 4; day++) {
      const o = E.map((e, i) => i).filter(i => E[i][0] === day); o.forEach(i => { push(h, [E[i][1], i]); st[i] = 'open'; }); if (o.length) add('open', `Day ${day}: **${o.map(i => N[i]).join(', ')}** open. Push their last days.`, view(), m());
      const [e, i] = h.shift(); st[i] = day; seen++; add('go', `Day ${day}: visit **${N[i]}**, because it ends first, on day ${e}.`, view(), m(), { g: 1 });
      const late = h.filter(x => x[0] <= day); if (late.length) { late.forEach(x => { h.splice(h.indexOf(x), 1); st[x[1]] = 'late'; }); add('late', `**${late.map(x => N[x[1]]).join(', ')}** ended today too, and we can’t be in two places. Throw it out.`, view(), m()); }
    }
    add('done', `We saw **${seen}** of the five events. 🎉`, view(1), m(), { win: 1 });
    return seen;
  }, expect: 4,
  quiz: [['Today, two events are open. One ends today, and the other one in a week. Which one?', ['The one that ends today', 'The one that’s open for more days', 'It doesn’t matter which'], 0, 'The other one gives you six more chances.'],
    ['Why is it fine to throw out events that are over?', ['They were already counted on an earlier day', 'They would come back later', 'They can never be visited again'], 2, 'Days only move forward. And they’d block the top, because their end is the smallest.']],
  practice: [[1705, 'Maximum Number of Eaten Apples', 'maximum-number-of-eaten-apples', 'Medium'], [2895, 'Minimum Processing Time', 'minimum-processing-time', 'Medium'], [2931, 'Maximum Spending After Buying Items', 'maximum-spending-after-buying-items', 'Hard']],
},
// ------------------------------------------------------------------ the frontier
{
  id: 'invite-the-neighbors', emoji: '👋', name: 'Only invite the neighbors', group: 'Only push what could be next',
  signal: 'The k smallest of far too many', lc: [373, 'Find K Pairs with Smallest Sums', 'find-k-pairs-with-smallest-sums', 'Medium'],
  idea: ['Two lists with 100,000 numbers each make 10 billion pairs. You can’t even write them down. But you only need the `k` smallest, so **don’t create the others**.',
    'Think of the pairs as a table with sorted rows. In each row, the first pair is the smallest. The second can only win **after the first is gone**. So there’s no point in having it in the heap before that.',
    'Start with the first pair of every row. Take the top, and only then push its **right neighbor**. The heap is never larger than the number of rows, and it always holds the next winner.'],
  heap: 'One pair per row: the next one that hasn’t been taken.', top: 'The smallest sum.', why: 'Whatever is not in the heap has a smaller or equal one in front of it.', cost: 'O(k log k) time and O(k) space.',
  problem: 'Take one number from each list. Return the `k` pairs with the smallest sums. Here: `nums1 = [1, 4, 6]`, `nums2 = [2, 3, 8]` and `k = 5`.',
  trap: 'If you push the right **and** the lower neighbor, pairs get in twice. Either use a `seen` set, or start with the whole first column, as we do.',
  code: `def kSmallestPairs(nums1, nums2, k):
    heap = [(num + nums2[0], i, 0)¤init
            for i, num in enumerate(nums1[:k])]¤init
    pairs = []¤init
    while heap and len(pairs) < k:
        _, i, j = heappop(heap)¤take
        pairs.append([nums1[i], nums2[j]])¤take
        if j + 1 < len(nums2):
            total = nums1[i] + nums2[j + 1]¤next
            heappush(heap, (total, i, j + 1))¤next
    return pairs¤done`, jump: 'Next pair ⏭',
  run(add) {
    const A = [1, 4, 6], B = [2, 3, 8], h = [], out = [];
    const view = (n, win) => `<p class="lab">All the sums. Only the blue ones are in the heap</p>` + grid([['+', ...B], ...A.map(a => [a, ...B.map(b => a + b)])], (i, j) => { if (!i || !j) return 'head'; const k = `${i - 1}${j - 1}`; return k === n ? 'now' : out.some(o => `${o[1]}${o[2]}` === k) ? 'hit' : h.some(o => `${o[1]}${o[2]}` === k) ? 'a' : 'ghost'; }, 64);
    const m = () => pile('One pair per row', h, x => [x[0], `${A[x[1]]} + ${B[x[2]]}`], 'Empty');
    A.forEach((a, i) => push(h, [a + B[0], i, 0])); add('init', 'Each row starts with its smallest sum. Push the whole first column.', view(), m());
    while (out.length < 5) {
      const x = h.shift(), [s, i, j] = x; out.push(x); add('take', `The top is ${s}. So pair number ${out.length} is **${A[i]} and ${B[j]}**.`, view(`${i}${j}`), m(), { g: 1 });
      if (out.length < 5 && j + 1 < 3) { push(h, [A[i] + B[j + 1], i, j + 1]); add('next', `Now its right neighbor may join: ${A[i]} + ${B[j + 1]} = **${A[i] + B[j + 1]}**.`, view(), m()); }
    }
    const ans = out.map(([, i, j]) => [A[i], B[j]]); add('done', `The five smallest sums: **${out.map(o => o[0]).join(', ')}**. We never looked at the 14. 🎉`, view(), m(), { win: 1 });
    return ans;
  }, expect: [[1, 2], [1, 3], [4, 2], [4, 3], [6, 2]],
  quiz: [['You merge 50 sorted lists with a million numbers in total. How large is the heap?', ['A million', 'About a thousand', 'At most 50'], 2, 'One number per list. The next one joins when its predecessor is gone.'],
    ['Why is it enough to start with the first `k` rows?', ['Row `k + 1` has `k` smaller pairs above it', 'The other rows have only large numbers', 'The heap can only ever hold `k` entries at a time'], 0, 'The first pairs of the rows above are already `k` pairs that are at least as good.']],
  practice: [[23, 'Merge k Sorted Lists', 'merge-k-sorted-lists', 'Hard'], [378, 'Kth Smallest Element in a Sorted Matrix', 'kth-smallest-element-in-a-sorted-matrix', 'Medium'], [1439, 'Find the Kth Smallest Sum of a Matrix With Sorted Rows', 'find-the-kth-smallest-sum-of-a-matrix-with-sorted-rows', 'Hard']],
},
{
  id: 'one-from-each', emoji: '🪢', name: 'One from each list', group: 'Only push what could be next',
  signal: 'Get one number of every list close together', lc: [632, 'Smallest Range Covering Elements from K Lists', 'smallest-range-covering-elements-from-k-lists', 'Hard'],
  idea: ['Put one finger on the first number of every list. Together, your fingers span a range from the smallest to the largest. How can you make it **smaller**?',
    'Moving the finger on the largest number doesn’t help, because it can only go up. The only hope is to move the finger on the **smallest** number. So that’s always the next move, with no choice at all.',
    'The heap tells you where the smallest is. For the largest, you don’t need a second heap: fingers only move to larger numbers, so **one variable** is enough. When a list ends, you’re done.'],
  heap: 'One number per list: where your fingers are.', top: 'The smallest, so the left end of the range.', why: 'With this smallest number, no later range can be better than the current one.', cost: 'O(n log k) time for `n` numbers in `k` lists.',
  problem: 'Find the smallest range that contains at least one number from each list. Here: `[4, 10, 15]`, `[1, 9, 12]` and `[5, 13, 18]`.',
  trap: 'Stop as soon as **one** list is used up. Without it, no range can cover all lists.',
  code: `def smallestRange(nums):
    heap = [(row[0], i, 0) for i, row in enumerate(nums)]¤init
    heapify(heap)¤init
    largest = max(row[0] for row in nums)¤init
    best = [-inf, inf]¤init
    while True:
        smallest, i, j = heappop(heap)¤look
        if largest - smallest < best[1] - best[0]:¤look
            best = [smallest, largest]¤look
        if j + 1 == len(nums[i]):¤done
            return best¤done
        num = nums[i][j + 1]¤move
        largest = max(largest, num)¤move
        heappush(heap, (num, i, j + 1))¤move`, jump: 'Next range ⏭',
  run(add) {
    const A = [[4, 10, 15], [1, 9, 12], [5, 13, 18]], at = [0, 0, 0]; let best = null;
    const fingers = () => at.map((j, i) => [A[i][j], i, j]).sort(cmp), high = () => Math.max(...at.map((j, i) => A[i][j]));
    const view = (low, win) => grid(A, (i, j) => win ? A[i][j] >= best[0] && A[i][j] <= best[1] ? 'hit' : '' : j < at[i] ? 'dim' : j > at[i] ? '' : i === low ? 'now' : A[i][j] === high() ? 'b' : 'a', 84) + facts({ 'Best range': best ? best.join(' to ') : '–' });
    const m = () => pile('Where the fingers are', fingers(), x => [x[0], `list ${x[1] + 1}`]) + chips([['largest', high()]]);
    add('init', 'One finger on the first number of each list. The largest is the 5.', view(), m());
    for (;;) {
      const [low, i] = fingers()[0], hi = high(), w = hi - low, more = !best || w < best[1] - best[0], old = best && best[1] - best[0]; if (more) best = [low, hi];
      add('look', `From ${low} to ${hi}: that’s **${w}** wide. ${more ? 'The best so far.' : `Not better than ${old}.`}`, view(i), m(), { g: 1 });
      if (at[i] === 2) break;
      at[i]++; const x = A[i][at[i]]; add('move', `Move the finger on the smallest one: from ${low} to **${x}**.${x > hi ? ' That’s the new largest.' : ''}`, view(), m());
    }
    add('done', `The smallest one is the last in its list, so we can’t go on. The best range is **${best.join(' to ')}**. 🎉`, view(-1, 1), m(), { win: 1 });
    return best;
  }, expect: [10, 13],
  quiz: [['Why don’t we need a heap for the largest value?', ['It never has to get smaller', 'There’s only one largest value', 'It’s always in the last list'], 0, 'Fingers only move up, so one comparison per move is enough.'],
    ['What happens if you move a finger that’s **not** on the smallest number?', ['The range always gets smaller', 'The left end stays, so the range can’t shrink', 'One of the lists would be skipped, so the answer is wrong'], 1, 'The smallest one still holds the left end in its place.']],
  practice: [[786, 'K-th Smallest Prime Fraction', 'k-th-smallest-prime-fraction', 'Medium'], [1508, 'Range Sum of Sorted Subarray Sums', 'range-sum-of-sorted-subarray-sums', 'Medium'], [719, 'Find K-th Smallest Pair Distance', 'find-k-th-smallest-pair-distance', 'Hard']],
},
{
  id: 'add-or-swap', emoji: '🔀', name: 'Add one or swap one', group: 'Only push what could be next',
  signal: 'The k-th best of all subsets', lc: [2386, 'Find the K-Sum of an Array', 'find-the-k-sum-of-an-array', 'Hard'],
  idea: ['There are 2ⁿ subsets, and you want the k-th largest sum. First, turn it around. The best sum is easy: **all the positive numbers**. Every other subset loses something, either by dropping a positive number or by adding a negative one.',
    'So sort the losses by size, and ask for the k-th **smallest** loss. Now you need a way to walk through all subsets, from cheap to expensive, without listing them all.',
    'Here’s the beautiful part. Look at the last loss in your subset, at position `i`. There are two ways to go on: **add** the next one, or **swap** the last one for the next. Both cost more, and this way every subset is reached exactly once.'],
  heap: 'Subsets of losses: their sum, and the position of the last one.', top: 'The cheapest one.', why: 'Every subset has just one way back: undo the last add or swap.', cost: 'O(n log n + k log k) time.',
  problem: 'Return the k-th largest sum of all subsequences. The empty one counts as 0. Here: `nums = [3, −1, 5]` with `k = 5`.',
  trap: 'The best sum itself is number 1, with a loss of 0. So you only pop **k − 1** times.',
  code: `def kSum(nums, k):
    best = sum(num for num in nums if num > 0)¤best
    losses = sorted(abs(num) for num in nums)¤loss
    heap, loss = [(losses[0], 0)], 0¤init
    for _ in range(k - 1):
        loss, i = heappop(heap)¤pop
        if i + 1 < len(losses):
            more = loss + losses[i + 1]¤both
            heappush(heap, (more, i + 1))¤both
            heappush(heap, (more - losses[i], i + 1))¤both
    return best - loss¤done`, jump: 'Next step ⏭',
  run(add) {
    const L = [1, 3, 5], h = [], got = [[0, []]]; const name = s => s.length ? s.join(' + ') : 'none';
    const view = (s, win) => row(L, { label: 'The losses, sorted', cls: i => s && s.includes(L[i]) ? win ? 'hit' : 'now' : '' }) + row(range(0, 4).map(i => got[i] ? 8 - got[i][0] : ''), { label: 'The sums, largest first', cls: i => !got[i] ? 'ghost' : win && i === 4 ? 'hit' : i === got.length - 1 && !win ? 'now' : 'a', names: range(0, 4).map(i => got[i] ? `8 − ${got[i][0]}` : '') });
    const m = () => pile('Subsets of losses, cheapest on top', h, x => [x[0], name(x[2])], 'Empty');
    got.length = 0; add('best', 'The best sum takes all positive numbers: 3 + 5 = **8**.', view(), m());
    add('loss', 'What can you lose? Drop the 3, add the −1, or drop the 5. Sorted by size: **1, 3, 5**.', view(), m());
    got.push([0, []]); push(h, [1, 0, [1]]); add('init', 'Number 1 loses nothing: **8**. The cheapest real loss is the 1, so push it.', view([]), m(), { g: 1 });
    while (got.length < 5) {
      const [c, i, s] = h.shift(); got.push([c, s]); add('pop', `Number ${got.length}: the cheapest subset is ${name(s)}. We lose ${c}, so the sum is **${8 - c}**.`, view(s), m(), { g: 1 });
      if (got.length < 5 && i < 2) { const a = [...s, L[i + 1]], b = [...s.slice(0, -1), L[i + 1]], sum = x => x.reduce((p, q) => p + q, 0); push(h, [sum(a), i + 1, a]); push(h, [sum(b), i + 1, b]); add('both', `The last loss is the ${L[i]}. **Add** the ${L[i + 1]}: ${name(a)}. Or **swap** it: ${name(b)}. Push both.`, view(s), m()); }
      else if (got.length < 5) add('both', `The ${L[i]} is the last loss of all, so there’s nothing to add or swap.`, view(s), m());
    }
    add('done', `The 5th largest sum is **${8 - got[4][0]}**. 🎉`, view(got[4][1], 1), m(), { win: 1 });
    return 8 - got[4][0];
  }, expect: 3,
  quiz: [['The losses are 1, 2, 4, 7, and your subset is {1, 4}. What do you push?', ['{1, 4, 7} and {1, 7}', '{1, 2, 4} and {4, 7}', '{1, 4, 7} and {2, 4}'], 0, 'The last one is the 4. Add the 7, or swap the 4 for the 7.'],
    ['Why must the losses be sorted?', ['So the best sum of all is easier to find', 'So “add” and “swap” never get cheaper', 'So there are fewer subsets'], 1, 'Otherwise a cheaper subset could show up too late, after a more expensive one.']],
  practice: [[264, 'Ugly Number II', 'ugly-number-ii', 'Medium'], [1439, 'Find the Kth Smallest Sum of a Matrix With Sorted Rows', 'find-the-kth-smallest-sum-of-a-matrix-with-sorted-rows', 'Hard'], [2099, 'Find Subsequence of Length K With the Largest Sum', 'find-subsequence-of-length-k-with-the-largest-sum', 'Easy']],
},
{
  id: 'lowest-wall-first', emoji: '🏰', name: 'Start at the lowest wall', group: 'Only push what could be next',
  signal: 'Water, or the worst step on a path', lc: [407, 'Trapping Rain Water II', 'trapping-rain-water-ii', 'Hard'],
  idea: ['How high can the water stand in a cell? It runs out over the **lowest gap** in the walls around it. In one row, you’d use two pointers. In a grid, water can escape in all directions, and that’s much harder to see.',
    'So come from the outside. The border can’t hold any water, so it’s your first wall. Now go to its **lowest point**. The cell behind it can’t hold water higher than this, because it would run out right here.',
    'So that cell is settled: fill it up to the wall, and it becomes part of the wall itself. The wall moves inward, always from its lowest point. That’s Dijkstra’s idea, with “highest step” instead of “total length”.'],
  heap: 'The current wall: height and position of each cell.', top: 'The lowest point of the wall.', why: 'All other ways out are at least as high as the lowest point.', cost: 'O(m · n · log(m · n)) time for an `m` × `n` grid.',
  problem: 'Each cell has a height. How much water stays after the rain? Here: `[1, 4, 3, 1, 3, 2]`, `[3, 2, 1, 3, 2, 4]` and `[2, 3, 3, 2, 3, 1]`.',
  trap: 'The new wall is `max(level, height)`, not the height of the cell. Water stands there now, and it’s **as good as a wall**.',
  code: `def trapRainWater(heights):
    rows, cols, water = len(heights), len(heights[0]), 0
    heap = [(heights[row][col], row, col)¤wall
            for row in range(rows) for col in range(cols)¤wall
            if row in (0, rows - 1) or col in (0, cols - 1)]¤wall
    heapify(heap)¤wall
    seen = {(row, col) for _, row, col in heap}¤wall
    while heap:
        level, row, col = heappop(heap)¤low
        neighbors = ((row + 1, col), (row - 1, col),
                     (row, col + 1), (row, col - 1))
        for near_row, near_col in neighbors:
            if (0 <= near_row < rows and 0 <= near_col < cols
                    and (near_row, near_col) not in seen):
                seen.add((near_row, near_col))
                ground = heights[near_row][near_col]¤fill
                water += max(0, level - ground)¤fill
                wall = max(level, ground)¤fill
                heappush(heap, (wall, near_row, near_col))¤fill
    return water¤done`, jump: 'Next cell ⏭',
  run(add) {
    const G = [[1, 4, 3, 1, 3, 2], [3, 2, 1, 3, 2, 4], [2, 3, 3, 2, 3, 1]], h = [], seen = {}, W = {}, gone = new Set(); let water = 0;
    const K = (r, c) => `${r}${c}`, inside = (r, c) => r === 1 && c > 0 && c < 5; G.forEach((R, r) => R.forEach((v, c) => { if (!inside(r, c)) { push(h, [v, r, c]); seen[K(r, c)] = 1; } }));
    const view = (at, to, win) => `<p class="lab">Heights, and the water on top</p>` + grid(G.map((R, r) => R.map((v, c) => W[K(r, c)] ? `${v}+${W[K(r, c)]}` : v)), (r, c) => { const k = K(r, c); return win ? W[k] ? 'hit' : '' : k === to ? W[k] ? 'a' : 'b' : k === at ? 'now' : W[k] ? 'a' : gone.has(k) ? 'dim' : seen[k] ? 'edge' : 'ghost'; }) + facts({ Water: water });
    const m = () => panel('⛰️', 'The wall', `<div class="chips">${h.slice(0, 6).map((x, i) => `<span class="chip ${i ? '' : 'top'}"><b>${x[0]}</b></span>${i ? '' : '<em>← lowest</em>'}`).join('')}${h.length > 6 ? `<em>and ${h.length - 6} more</em>` : h.length ? '' : '<em>Gone</em>'}</div>`);
    add('wall', 'The border (golden frame) is the first wall. The four cells inside are still unknown.', view(), m()); let skipped = 0;
    while (Object.keys(seen).length < 18) {
      const [v, r, c] = h.shift(), k = K(r, c); gone.add(k); const N = [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(([y, x]) => G[y]?.[x] !== undefined && !seen[K(y, x)]);
      if (!N.length) { skipped++; continue; }
      add('low', `${skipped ? `Pop ${skipped === 1 ? 'one point' : `${skipped} points`} with nothing new behind ${skipped === 1 ? 'it' : 'them'}. ` : ''}The lowest point of the wall is now **${v}**. Look behind it.`, view(k), m(), { g: 1 }); skipped = 0;
      for (const [y, x] of N) { const q = K(y, x), g = G[y][x], w = Math.max(0, v - g); seen[q] = 1; if (w) { W[q] = w; water += w; } push(h, [Math.max(v, g), y, x]); add('fill', w ? `This cell has height ${g}. Water can stand up to ${v}, so that’s **+${w}**. Now it’s a wall of height ${v}.` : `This cell has height ${g}, and that’s not below ${v}. **No water**, but a new wall of height ${g}.`, view(k, q), m()); }
    }
    add('done', `No cell is unknown anymore. **${water}** units of water stay. 🎉`, view('', '', 1), m(), { win: 1 });
    return water;
  }, expect: 4,
  quiz: [['The lowest wall is 5, and behind it is a cell of height 7. What happens?', ['The cell gets 2 units of water', 'The wall there becomes 7, with no water', 'The cell is skipped until the wall is higher'], 1, 'It’s higher than the wall, so it stays dry and makes the wall higher.'],
    ['You want a path where the highest step is as low as possible. What changes?', ['You need a second heap for the way back', 'Nothing can be reused, because there’s no water', 'Start at one cell instead of the whole border'], 2, 'Always go on from the lowest point you can reach. When you arrive, the highest step so far is the answer.']],
  practice: [[778, 'Swim in Rising Water', 'swim-in-rising-water', 'Hard'], [1631, 'Path With Minimum Effort', 'path-with-minimum-effort', 'Medium'], [2577, 'Minimum Time to Visit a Cell In a Grid', 'minimum-time-to-visit-a-cell-in-a-grid', 'Hard'], [743, 'Network Delay Time', 'network-delay-time', 'Medium']],
},
// ------------------------------------------------------------------ see the heap
{
  id: 'bench-the-last-one', emoji: '🛋️', name: 'Send the last one to rest', group: 'Spot the hidden heap',
  signal: 'Never the same one twice in a row', lc: [767, 'Reorganize String', 'reorganize-string', 'Medium'],
  idea: ['Equal letters must not stand next to each other. The most frequent letter is the most dangerous, so **use it as early and as often as you can**. That’s a heap by count.',
    'But right after you’ve used a letter, it’s forbidden for one turn. So don’t put it back yet. **Let it rest** on a bench, take the next best letter, and only then may the first one come back.',
    'You never have to check if two letters are equal. The one that’s resting simply isn’t in the heap. If the heap is empty and somebody is still resting, there’s no solution.'],
  heap: 'The letters you may use now, with their counts.', top: 'The most frequent one.', why: 'The most frequent letter needs the most gaps, so it goes first.', cost: 'O(n log a) time for `a` different letters.',
  problem: 'Put the letters in an order where no two neighbors are equal, or return an empty string. Here: `"aaabbc"`.',
  trap: 'The letter comes back **after** the next one is taken, not before. Otherwise it could be taken twice in a row.',
  code: `def reorganizeString(s):
    heap = [(-count, letter)¤init
            for letter, count in Counter(s).items()]¤init
    heapify(heap)¤init
    result, bench = "", None¤init
    while heap:
        count, letter = heappop(heap)¤take
        result += letter¤take
        if bench:¤swap
            heappush(heap, bench)¤swap
        bench = None¤swap
        if count < -1:¤swap
            bench = (count + 1, letter)¤swap
    return result if len(result) == len(s) else ""¤done`, jump: 'Next letter ⏭',
  run(add) {
    const h = [[-3, 'a'], [-2, 'b'], [-1, 'c']]; let out = '', bench = null;
    const view = (win) => row(range(0, 5).map(i => out[i] || ''), { label: 'The new string', cls: i => win ? 'hit' : i === out.length - 1 ? 'now' : i < out.length ? 'a' : 'ghost' }) + facts(win ? { Result: out } : { 'On the bench': bench ? `${bench[1]} (${-bench[0]} left)` : 'nobody' });
    const m = () => pile('Ready to be used', h, x => [x[1], -x[0]]);
    add('init', 'Count the letters. The **a** is the most frequent, and the bench is empty. The code writes the counts with a minus, because Python’s heap always has the smallest on top. So −3 means “3 left”.', view(), m());
    while (h.length) {
      const [n, c] = h.shift(); out += c; add('take', `Take the most frequent letter: **${c}**.${bench && -bench[0] >= -n ? ` The ${bench[1]} would come first, but it’s resting.` : ''}`, view(), m(), { g: 1 });
      const back = bench; if (back) push(h, back); bench = n < -1 ? [n + 1, c] : null;
      add('swap', `${back ? `The ${back[1]} has rested enough and **comes back**. ` : ''}${bench ? `The ${c} has ${-bench[0]} left, so it goes to the **bench**.` : `That was the last ${c}.`}`, view(), m());
    }
    add('done', `The result is **${out}**, with no equal neighbors. 🎉`, view(1), m(), { win: 1 });
    return out;
  }, expect: 'ababac',
  quiz: [['The same letter must be at least 4 places apart. What changes?', ['The bench gets longer: a queue with 3 places', 'You need one separate heap for every single letter', 'You take the rarest letter first'], 0, 'Whoever has waited longest comes back. It’s the idea behind the Task Scheduler.'],
    ['For which string is there **no** solution?', ['`"aabb"`', '`"aaab"`', '`"aaabb"`'], 1, 'Three a’s need two other letters between them. The rule: at most half of the letters, rounded up.']],
  practice: [[621, 'Task Scheduler', 'task-scheduler', 'Medium'], [1405, 'Longest Happy String', 'longest-happy-string', 'Medium'], [1054, 'Distant Barcodes', 'distant-barcodes', 'Medium'], [358, 'Rearrange String k Distance Apart', 'rearrange-string-k-distance-apart', 'Hard', 1]],
},
{
  id: 'glue-the-smallest', emoji: '🪵', name: 'Glue the two smallest', group: 'Spot the hidden heap',
  signal: 'Merge everything into one, as cheaply as possible', lc: [1167, 'Minimum Cost to Connect Sticks', 'minimum-cost-to-connect-sticks', 'Medium', 1],
  idea: ['Gluing two sticks costs their total length, and the new stick can be glued again. So the length of a stick is paid **every time** it’s part of a glued piece. The earlier you use it, the more often you pay.',
    'So the long sticks should come late, and the short ones early. Always take the **two shortest** pieces, glue them, and put the result back with the others.',
    'Draw it, and you get a tree. The deeper a stick hangs, the more often it was paid. This tree is famous: it’s **Huffman coding**, and it’s how zip files give short codes to frequent letters.'],
  heap: 'All pieces, glued or not.', top: 'The shortest one.', why: 'The two deepest places in the tree should go to the two shortest sticks.', cost: 'O(n log n) time.',
  problem: 'Glue all the sticks into one. Each time, you pay the length of the new piece. What’s the lowest total? Here: `[2, 4, 3, 1, 6]`.',
  trap: 'Sorting once isn’t enough. The glued piece may be **longer than others** that are still waiting, so it has to go back into the heap.',
  code: `def connectSticks(sticks):
    heapify(sticks)¤init
    total = 0¤init
    while len(sticks) > 1:
        glued = heappop(sticks) + heappop(sticks)¤take
        total += glued¤glue
        heappush(sticks, glued)¤glue
    return total¤done`, jump: 'Next piece ⏭',
  run(add) {
    // First find out who gets glued to whom, then draw the finished tree step by step.
    const T = [1, 2, 3, 4, 6].map(v => ({ v, p: -1 })), order = [], q = T.map((t, i) => [t.v, i]);
    while (q.length > 1) { const a = q.shift(), b = q.shift(), i = T.push({ v: a[0] + b[0], p: -1, k: [a[1], b[1]] }) - 1; T[a[1]].p = T[b[1]].p = i; push(q, [T[i].v, i]); order.push(i); }
    let col = 0; (function put(i, d) { const t = T[i]; t.d = d; if (!t.k) { t.x = col++; return; } put(t.k[0], d + 1); t.x = col++; put(t.k[1], d + 1); })(T.length - 1, 0);
    const h = range(0, 4).map(i => [T[i].v, i]); let total = 0, born = 5;
    const view = (hot = [], win) => tree(T, { cls: i => i >= born ? 'none' : win ? i < 5 ? 'hit' : '' : hot.includes(i) ? 'now' : h.some(x => x[1] === i) ? i < 5 ? '' : 'a' : 'dim' }) + facts({ 'Paid so far': total });
    const m = () => pile('The pieces', h, x => [x[0]]);
    add('init', 'Five sticks. We’ll build the tree of glued pieces from the bottom up.', view(), m());
    for (const i of order) {
      const [a, b] = T[i].k; add('take', `The two shortest pieces are **${T[a].v} and ${T[b].v}**.`, view([a, b]), m());
      h.shift(); h.shift(); push(h, [T[i].v, i]); total += T[i].v; born = i + 1; add('glue', `Glue them: ${T[a].v} + ${T[b].v} = **${T[i].v}**. We pay ${T[i].v}, and the new piece goes back.`, view([i]), m(), { g: 1 });
    }
    add('done', `In total, we paid **${total}**. The 1 hangs deepest, so it was paid most often. 🎉`, view([], 1), m(), { win: 1 });
    return total;
  }, expect: 35,
  quiz: [['A stick of length 3 was glued four times. How much of the total comes from it?', ['7', '3', '12'], 2, 'Its length is part of four pieces, so you pay 3 four times.'],
    ['What if you always glue the two **longest** pieces?', ['The long ones are paid again and again', 'The total stays the same, only the order is different', 'You need more steps to finish'], 0, 'The number of steps is always `n − 1`. Only the price is different.']],
  practice: [[3066, 'Minimum Operations to Exceed Threshold Value II', 'minimum-operations-to-exceed-threshold-value-ii', 'Medium'], [1046, 'Last Stone Weight', 'last-stone-weight', 'Easy'], [1199, 'Minimum Time to Build Blocks', 'minimum-time-to-build-blocks', 'Hard', 1]],
},
{
  id: 'one-way-only', emoji: '🧊', name: 'Make it a one-way street', group: 'Spot the hidden heap',
  signal: 'Numbers can go up and down', lc: [1675, 'Minimize Deviation in Array', 'minimize-deviation-in-array', 'Hard'],
  idea: ['Every number can change: even ones can be halved, and odd ones can be doubled. So you have two directions, and that makes it confusing. Could you get rid of one?',
    'Yes. An odd number can be doubled just once, because then it’s even. So **double all odd numbers first**. Now every number is at its maximum, and there’s only one move left: halving.',
    'With one direction, it’s easy. To bring them closer together, only the **largest** one can help by shrinking. Halve it, again and again. As soon as the largest is odd, it can’t shrink anymore, and you’re done.'],
  heap: 'All numbers, at the highest value they still can have.', top: 'The largest one.', why: 'The largest must shrink, or the gap can’t get smaller.', cost: 'O(n · log m · log n) time, where `m` is the largest number.',
  problem: 'Halve even numbers and double odd ones, as often as you like. How small can the difference between the largest and the smallest get? Here: `[4, 1, 5, 20, 3]`.',
  trap: 'Halving can create a **new smallest** number. Update `lowest` with every move, and check the gap each time.',
  code: `def minimumDeviation(nums):
    heap = [-(num * 2 if num % 2 else num) for num in nums]¤up
    heapify(heap)¤up
    lowest, best = -max(heap), inf¤up
    while True:
        highest = -heap[0]
        best = min(best, highest - lowest)¤gap
        if highest % 2:¤done
            return best¤done
        lowest = min(lowest, highest // 2)¤half
        heapreplace(heap, -(highest // 2))¤half`, jump: 'Next step ⏭',
  run(add) {
    const a = [4, 1, 5, 20, 3]; let best = Infinity;
    const top = () => a.indexOf(Math.max(...a)), low = () => Math.min(...a);
    const view = (o = {}) => row(a, { label: 'The numbers', cls: i => o.hot?.includes(i) ? 'now' : o.ends && i === top() ? 'b' : o.ends && a[i] === low() ? 'a' : '' }) + facts({ Best: best === Infinity ? '–' : best });
    const m = () => pile('Largest on top', a.map(x => [-x]).sort(cmp), x => [-x[0]]) + chips([['lowest', low()]]);
    add('up', 'Three numbers are odd: 1, 5 and 3. They can only go up, and only once.', view({ hot: [1, 2, 4] }), m());
    a.forEach((x, i) => { if (x % 2) a[i] *= 2; }); add('up', 'So **double them now**. From here on, every number can only go down.', view({ hot: [1, 2, 4] }), m(), { g: 1 });
    for (;;) {
      const t = top(), h = a[t], g = h - low(), more = g < best; best = Math.min(best, g); add('gap', `From ${low()} to ${h}: a gap of **${g}**.${more ? '' : ' Not better.'}`, view({ ends: 1 }), m());
      if (h % 2) break; a[t] = h / 2; add('half', `The largest is ${h}, and it’s even. **Halve it**: ${h / 2}.`, view({ hot: [t] }), m(), { g: 1 });
    }
    add('done', `The largest one is odd now, so it can’t shrink. The smallest gap is **${best}**. 🎉`, view({ ends: 1 }), m(), { win: 1 });
    return best;
  }, expect: 3,
  quiz: [['What’s the general idea behind this trick?', ['Start at one end, so there’s only one way to go', 'Sort first, then compare all the neighbors', 'Try both of the directions, and take the better one'], 0, 'You often find it when a value can move in two directions, but only a limited distance.'],
    ['Why do we stop at an odd largest number?', ['Odd numbers aren’t allowed to be in the heap at all', 'The gap would be negative', 'It can’t get smaller, so the gap can’t either'], 2, 'Everybody else could only go down, and that makes the gap larger.']],
  practice: [[632, 'Smallest Range Covering Elements from K Lists', 'smallest-range-covering-elements-from-k-lists', 'Hard'], [2208, 'Minimum Operations to Halve Array Sum', 'minimum-operations-to-halve-array-sum', 'Medium'], [2558, 'Take Gifts From the Richest Pile', 'take-gifts-from-the-richest-pile', 'Easy']],
},
{
  id: 'play-it-backward', emoji: '⏪', name: 'Play it backward', group: 'Spot the hidden heap',
  signal: 'Can you get from the start to this?', lc: [1354, 'Construct Target Array With Multiple Sums', 'construct-target-array-with-multiple-sums', 'Hard'],
  idea: ['Going forward, you have a choice at every step, and there are far too many ways. So start at the **goal** and go backward. Which number was written last?',
    'It must be the **largest**. It was the sum of the whole array, so it’s larger than all the others together. There’s no choice at all going backward! And its old value is easy: the largest minus the sum of the rest.',
    'Sometimes the same number is the largest again and again, and you’d subtract the same rest a million times. That’s just a **remainder**. So use `%`, like in the old method for the greatest common divisor.'],
  heap: 'The numbers of the current array.', top: 'The largest one, which was written last.', why: 'A sum of positive numbers is larger than each of them.', cost: 'O(n log n) to start, then a few steps like in Euclid’s algorithm.',
  problem: 'Start with all ones. In each step, replace one number by the sum of the whole array. Can you reach the target? Here: `[17, 3, 5]`.',
  trap: 'If the rest is **1**, you can always get there, like `[1, 1000]`. But `1000 % 1` is 0, so this case needs its own line.',
  code: `def isPossible(target):
    total = sum(target)¤init
    heap = [-num for num in target]¤init
    heapify(heap)¤init
    while -heap[0] > 1:
        largest = -heap[0]¤big
        rest = total - largest¤big
        if rest == 1:
            return True
        if rest == 0 or largest <= rest:
            return False
        previous = largest % rest¤back
        if previous == 0:
            return False
        heapreplace(heap, -previous)¤back
        total = rest + previous¤back
    return True¤done`, jump: 'Next step ⏭',
  run(add) {
    const a = [17, 3, 5]; let total = 25;
    const view = (n, win) => row(a, { label: 'The array, going back in time', max: 76, cls: i => win ? 'hit' : i === n ? 'now' : '' }) + facts(win ? { Reachable: 'yes' } : { Total: total });
    const m = () => pile('Largest on top', a.map(x => [-x]).sort(cmp), x => [-x[0]]);
    add('init', 'We start at the goal. The total is 25. The heap holds the numbers with a minus, so the largest is on top.', view(-1), m());
    while (Math.max(...a) > 1) {
      const i = a.indexOf(Math.max(...a)), b = a[i], rest = total - b, old = b % rest, k = Math.floor(b / rest);
      add('big', `The largest is the **${b}**, so it was written last. The others add up to **${rest}**.`, view(i), m(), { g: 1 });
      a[i] = old; total = rest + old; add('back', k > 1 ? `Take the ${rest} away as often as it goes: ${b} − ${Array(k).fill(rest).join(' − ')} = **${old}**. That’s ${k} steps at once, with ${b} % ${rest}.` : `Take the ${rest} away: ${b} % ${rest} = **${old}**.`, view(i), m());
    }
    add('done', 'We’re back at all ones. So the target **can** be reached. 🎉', view(-1, 1), m(), { win: 1 });
    return true;
  }, expect: true,
  quiz: [['The array is `[8, 3, 5]`. Can it be reached?', ['No, because 8 − 8 leaves a 0', 'Yes, because 8 is the largest', 'Yes, because 3 + 5 is 8'], 0, 'The rest is 8, so the old value would be 0. But every number starts at 1 and only grows.'],
    ['When is it a good idea to go backward?', ['When all the numbers in the goal are small enough for it', 'When there’s just one possible step in that direction', 'When the first step is already given'], 1, 'Forward there are many branches, and backward there’s one road.']],
  practice: [[780, 'Reaching Points', 'reaching-points', 'Hard'], [991, 'Broken Calculator', 'broken-calculator', 'Medium'], [2182, 'Construct String With Repeat Limit', 'construct-string-with-repeat-limit', 'Medium']],
},
{
  id: 'draw-the-skyline', emoji: '🌆', name: 'Walk along the skyline', group: 'Spot the hidden heap',
  signal: 'The tallest of everything that overlaps', lc: [218, 'The Skyline Problem', 'the-skyline-problem', 'Hard'],
  idea: ['The outline of a city can only change where a building **starts or ends**. So walk from left to right, and only stop at those places.',
    'At each stop, you want to know the tallest building that’s still standing here. A heap by height knows the tallest. When a building starts, push it, together with its **right end**.',
    'When a building ends, you’d have to remove it from somewhere in the middle. But you know that trick: **ignore the ghosts**. Leave it in there, and pop it only when it’s on top and already over. If the tallest height has changed, write down a point.'],
  heap: 'Height and right end of every building we’ve met.', top: 'The tallest one. If it’s already over, pop it.', why: 'A finished building only bothers you if it’s on top.', cost: 'O(n log n) time and O(n) space.',
  problem: 'Each building has a left end, a right end and a height. Return the points where the outline changes. Here: `[1, 6, 3]`, `[2, 4, 5]` and `[5, 8, 4]`.',
  trap: 'A building ends **at** its right end, so `right <= spot` is already over. With `<`, you’d write the point too late.',
  code: `def getSkyline(buildings):
    stops = sorted({spot for left, right, _ in buildings¤init
                    for spot in (left, right)})¤init
    result, standing, started = [], [], 0¤init
    for spot in stops:
        while (started < len(buildings)¤start
               and buildings[started][0] <= spot):¤start
            _, right, height = buildings[started]¤start
            heappush(standing, (-height, right))¤start
            started += 1¤start
        while standing and standing[0][1] <= spot:¤over
            heappop(standing)¤over
        top = -standing[0][0] if standing else 0¤top
        if not result or result[-1][1] != top:¤top
            result.append([spot, top])¤top
    return result¤done`, jump: 'Next stop ⏭',
  run(add) {
    const B = [[1, 6, 3], [2, 4, 5], [5, 8, 4]], h = [], out = []; let i = 0; const C = ['a', 'b', 'hit'];
    const view = (x, win) => `<p class="lab">The city, seen from the front</p>` + `<div class="city" style="grid-template-columns:repeat(7,minmax(0,44px))">${range(1, 5).reverse().map(y => range(1, 7).map(c => { const k = B.map((b, j) => j).filter(j => c >= B[j][0] && c < B[j][1] && B[j][2] >= y && B[j][0] <= x), top = Math.max(0, ...B.filter((b, j) => c >= b[0] && c < b[1] && b[0] <= x).map(b => b[2])); return `<i class="${k.length ? C[k.at(-1)] : ''} ${top === y && c < x ? 'roof' : ''}"></i>`; }).join('')).join('')}${range(1, 7).map(c => `<small class="${c === x ? 'on' : ''}">${c}</small>`).join('')}</div>` + facts({ Points: out.map(p => `(${p.join(', ')})`).join(' ') || '–' });
    const m = x => pile('Tallest on top', h, b => [-b[0], `until ${b[1]}`, b[1] <= x ? 'miss' : ''], 'Nothing');
    add('init', 'The outline can only change at 1, 2, 4, 5, 6 and 8. The heap will get the heights with a minus, so the tallest building is on top.', view(0), m(0));
    for (const x of [1, 2, 4, 5, 6, 8]) {
      while (i < 3 && B[i][0] <= x) { push(h, [-B[i][2], B[i][1]]); i++; add('start', `At ${x}, a building of height **${B[i - 1][2]}** starts. Push it. It ends at ${B[i - 1][1]}.`, view(x), m(x)); }
      while (h.length && h[0][1] <= x) { const [t, r] = h[0]; add('over', `The top has height ${-t}, but it ended at ${r}. It’s a **ghost**, so pop it.`, view(x), m(x)); h.shift(); }
      const top = h.length ? -h[0][0] : 0, ghost = h.find(b => b[1] <= x), last = out.at(-1)?.[1]; if (last !== top) out.push([x, top]);
      add('top', last !== top ? `The tallest one here is now **${top}**${last === undefined ? '' : `, and it was ${last}`}. Write down the point (${x}, ${top}).` : `The height is still **${top}**, so there’s no new point.${ghost ? ` The building with height ${-ghost[0]} is over, but it’s buried. Nobody cares.` : ''}`, view(x), m(x), { g: 1 });
    }
    add('done', `The whole outline has **${out.length}** points. 🎉`, view(9, 1), m(9), { win: 1 });
    return out;
  }, expect: [[1, 3], [2, 5], [4, 3], [5, 4], [8, 0]],
  quiz: [['A low building ends behind a taller one. What happens?', ['The height doesn’t change, so there’s no new point', 'It’s found in the heap and removed from it right away', 'A new point with the lower height is written'], 0, 'It stays in the heap as a ghost, until everything above it is gone.'],
    ['Two buildings of the same height touch at x = 5. How many points at 5?', ['One', 'None', 'Two'], 1, 'The next one is pushed before the first one is popped, so the height stays the same.']],
  practice: [[2406, 'Divide Intervals Into Minimum Number of Groups', 'divide-intervals-into-minimum-number-of-groups', 'Medium'], [1851, 'Minimum Interval to Include Each Query', 'minimum-interval-to-include-each-query', 'Hard'], [699, 'Falling Squares', 'falling-squares', 'Hard'], [759, 'Employee Free Time', 'employee-free-time', 'Hard', 1]],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[703, 'Kth Largest Element in a Stream', 'kth-largest-element-in-a-stream', 'Easy'], 'Keep the best k with the smallest on top. That top is the answer.'],
  [[1046, 'Last Stone Weight', 'last-stone-weight', 'Easy'], 'Pop the two heaviest, and push the difference back.'],
  [[973, 'K Closest Points to Origin', 'k-closest-points-to-origin', 'Medium'], 'A heap of size k with the farthest on top. No square roots needed.'],
  [[215, 'Kth Largest Element in an Array', 'kth-largest-element-in-an-array', 'Medium'], 'A heap of size k, or quickselect: split around a number, and go on in one side.'],
  [[621, 'Task Scheduler', 'task-scheduler', 'Medium'], 'Most frequent task first, and the used ones rest in a queue.'],
  [[355, 'Design Twitter', 'design-twitter', 'Medium'], 'Merge the newest tweets of everyone you follow, one per person.'],
  [[295, 'Find Median from Data Stream', 'find-median-from-data-stream', 'Hard'], 'Two heaps that face each other, with the median in between.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
