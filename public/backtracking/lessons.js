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
// T: nodes { v, p, d, x } = value, parent (index or −1), depth and column. cls(i) can be 'none' to hide a node.
function tree(T, { w, cls = () => '', sub } = {}) {
  const H = sub ? 70 : 58, h = Math.max(...T.map(t => t.d)) * H + (sub ? 62 : 42), seen = i => i >= 0 && cls(i) !== 'none', X = i => T[i].x + .5, Y = i => T[i].d * H + 20;
  return `<div class="tree" style="--w:${w};height:${h}px"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${T.map((t, i) => seen(i) && seen(t.p) ? `<path d="M${X(t.p)} ${Y(t.p)}L${X(i)} ${Y(i)}"/>` : '').join('')}</svg>${T.map((t, i) => seen(i) ? `<div class="cell ${cls(i)}" style="left:${X(i) / w * 100}%;top:${Y(i)}px">${num(t.v)}</div>${sub ? `<small style="left:${X(i) / w * 100}%;top:${Y(i) + 21}px">${sub(i)}</small>` : ''}` : '').join('')}</div>`;
}
// A tree of choices that grows step by step. node() adds a choice, st[i] colors it, say() is a step, and end() draws all steps.
function grow(add) {
  const T = [], st = [], sub = [], S = [];
  return {
    st, sub,
    node(v, p = -1, c = '') { T.push({ v, p, d: p < 0 ? 0 : T[p].d + 1 }); st.push(c); sub.push(''); return T.length - 1; },
    say(tag, note, cur, { below = '', mem = '', ...o } = {}) { S.push([tag, note, cur, [...st], [...sub], below, mem, o]); },
    end() {
      const kids = T.map((_, i) => T.flatMap((t, j) => t.p === i ? [j] : [])); let col = 0;
      (function lay(i) { kids[i].forEach(lay); T[i].x = kids[i].length ? (T[kids[i][0]].x + T[kids[i].at(-1)].x) / 2 : col++; })(0);
      const w = col; for (const [tag, note, cur, c, s, below, mem, o] of S) {
        const path = new Set(); for (let i = cur; i >= 0; i = T[i].p) path.add(i);
        add(tag, note, tree(T, { w, cls: i => i >= c.length ? 'none' : c[i] || (i === cur ? 'now' : path.has(i) ? 'a' : ''), sub: sub.some(Boolean) ? i => s[i] || '' : undefined }) + below, mem, o);
      }
    },
  };
}
// bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, bars, room = 0, max = 60 } = {}) {
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
// Buckets: B = lists of [size, class], drawn from the bottom up. line = a dashed limit.
const bins = (B, cap, { under = () => '', unit = 15, line, label = '' } = {}) => `<p class="lab">${label}</p><div class="bins">${B.map((b, i) => `<div><div class="bin" style="height:${cap * unit + 4}px">${line ? `<u style="bottom:${line * unit}px"></u>` : ''}${b.map(([v, c]) => `<i class="${c}" style="height:${v * unit}px">${v}</i>`).join('')}</div><small>${under(i)}</small></div>`).join('')}</div>`;

const LESSONS = [
// ------------------------------------------------------------------ the tree of choices
{
  id: 'leave-no-trace', emoji: '👣', name: 'Leave no trace', group: 'Walk the tree of choices',
  signal: 'Try a path, then try another one', lc: [1219, 'Path with Maximum Gold', 'path-with-maximum-gold', 'Medium'],
  idea: ['Every backtracking solution has the same heart: **do something, go on, and undo it**. You walk into a cave, and on the way back you put everything exactly as it was. Then the next path starts in a clean cave.',
    'Do you need a set of visited places? Often not. Use the grid itself: take the gold, so there’s a **0**. The code already stops at zeros, so you can’t walk in a circle. On the way back, put the gold in again.',
    'The rule to check in your own code: what you change **before** the call, you must repair **after** the call, in the opposite order. No return may sneak in between.'],
  choice: 'One of the four neighbors.', stop: 'At the edge, or at a cell without gold.', why: 'After every call, the grid looks as if nothing had happened.', cost: 'O(g · 3^g) for g cells with gold: 3 new directions per step. The grid is the only memory, plus the recursion.',
  problem: 'Walk through the gold, up, down, left or right, without using a cell twice. You may start and stop anywhere. How much can you get? Here: `[0, 6, 0], [5, 8, 7], [0, 9, 0]`.',
  trap: 'In a flood fill, a visited cell stays visited. Here it must be **free again**, because another path may need it.',
  code: `def getMaximumGold(grid):
    rows, cols = len(grid), len(grid[0])
    def dig(row, col):
        inside = 0 <= row < rows and 0 <= col < cols
        if not inside or not grid[row][col]:
            return 0
        gold_here = grid[row][col]¤take
        grid[row][col] = 0¤take
        best = max(dig(row + 1, col), dig(row - 1, col),
                   dig(row, col + 1), dig(row, col - 1))
        grid[row][col] = gold_here¤undo
        return gold_here + best¤undo
    return max(dig(row, col) for row in range(rows)
               for col in range(cols))¤start`, jump: 'Next path end ⏭',
  run(add) {
    const G = [[0, 6, 0], [5, 8, 7], [0, 9, 0]], g = G.map(r => [...r]), D = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let path = [], best = 0;
    const view = win => grid(g.map(r => r.map(num)), (r, c) => win ? win.includes(r * 3 + c) ? 'hit' : G[r][c] ? '' : 'dim' : r * 3 + c === path.at(-1) ? 'now' : path.includes(r * 3 + c) ? 'a' : G[r][c] ? '' : 'dim') + facts({ 'Best bag': best });
    const m = () => panel('👣', 'Your bag', chips(path.map(p => [G[Math.floor(p / 3)][p % 3]]), 'Empty'));
    const sum = () => path.reduce((a, p) => a + G[Math.floor(p / 3)][p % 3], 0);
    const dig = (r, c, loud) => {
      if (!g[r]?.[c]) return 0;
      const gold = g[r][c]; g[r][c] = 0; path.push(r * 3 + c); let far = 0;
      const rec = sum() > best; if (loud) { best = Math.max(best, sum()); add('take', `Take the **${gold}** and leave a 0. The bag holds ${sum()}.${rec ? ' That’s the best so far.' : ''}`, view(), m(), { g: path.length === 3 }); }
      for (const [a, b] of D) far = Math.max(far, dig(r + a, c + b, loud));
      path.pop(); g[r][c] = gold; if (loud) add('undo', `No gold around here anymore. Put the **${gold}** back${path.length ? ', and take one step back' : '. The cave looks as if we’d never been here'}.`, view(), m());
      return gold + far;
    };
    add('start', 'We try every cell as a start. The first one with gold is the 6.', view(), m());
    dig(0, 1, 1); const more = [[1, 0], [1, 1], [1, 2], [2, 1]].map(([r, c]) => [G[r][c], dig(r, c)]); best = Math.max(best, ...more.map(x => x[1]));
    add('start', `The other starts work in the same way. ${more.map(([s, b]) => `From the ${s}: ${b}`).join('. ')}.`, view(), m(), { g: 1 });
    add('start', `The best walk is 7, 8, 9, or the same one backward: **${best}**. 🎉`, view([5, 4, 7]), m(), { win: 1 });
    return best;
  }, expect: 24,
  quiz: [['What happens if you forget to put the gold back?', ['You walk in circles, so the recursion never ends', 'The next paths find empty cells, so the answer can be too small', 'Nothing, because each cell is only used once per path'], 1, 'The first path would eat the cave for all the others.'],
    ['Which of these needs **no** undo?', ['Count the islands of a grid with a flood fill', 'Look for a word in a grid of letters', 'Print every path from a root to a leaf'], 0, 'An island is counted once, so its cells may stay marked. The others need their cells or their path again.']],
  practice: [[79, 'Word Search', 'word-search', 'Medium'], [113, 'Path Sum II', 'path-sum-ii', 'Medium'], [797, 'All Paths From Source to Target', 'all-paths-from-source-to-target', 'Medium'], [2664, 'The Knight’s Tour', 'the-knights-tour', 'Medium', 1]],
},
{
  id: 'twins-stand-in-line', emoji: '👯', name: 'Twins stand in line', group: 'Walk the tree of choices',
  signal: 'All orders, but some items are equal', lc: [47, 'Permutations II', 'permutations-ii', 'Medium'],
  idea: ['Two equal numbers are like twins. If you swap them, the result looks the same, so you’d get everything twice. Throwing copies out at the end is slow. Better: **never build them**.',
    'Give the twins a fixed order. Sort the numbers, so that twins are neighbors, and make one rule: the second twin may only come in **after the first one is in**. In every result, they now stand in line, so there’s only one way to build it.',
    'In code: skip `nums[i]` if it equals `nums[i-1]` and that one is **not used**. For subsets and combinations, the same idea is `i > start` instead of `not used`.'],
  choice: 'Any number that isn’t used yet.', stop: 'When the first twin is still outside.', why: 'Of all the ways to arrange equal items, only the sorted one survives.', cost: 'O(n · n!) at worst, but with many twins far less.',
  problem: 'Return all different orders of the numbers. Here: `[1, 1, 2]`. We call the twins 1a and 1b.',
  trap: 'Without sorting, the twins aren’t neighbors, and the rule doesn’t see them.',
  code: `def permuteUnique(nums):
    nums.sort()¤init
    result, path = [], []¤init
    used = [False] * len(nums)¤init
    def build():
        if len(path) == len(nums):
            result.append(path[:])¤full
            return
        for i, num in enumerate(nums):
            if used[i]:
                continue
            twin = i > 0 and nums[i - 1] == num
            if twin and not used[i - 1]:¤twin
                continue¤twin
            used[i] = True
            path.append(num)¤pick
            build()
            path.pop()¤back
            used[i] = False¤back
    build()
    return result¤done`, jump: 'Next result ⏭',
  run(add) {
    const N = [1, 1, 2], L = ['1a', '1b', '2'], g = grow(add), used = [0, 0, 0], path = [], out = [], root = g.node('•');
    const m = () => panel('📜', 'Results', chips(out.map(o => [o.join(' ')])));
    g.say('init', 'Three free places. Who goes first? Every circle will be one choice.', root, { mem: m() });
    const build = p => {
      if (path.length === 3) { out.push([...path]); g.st[p] = 'hit'; g.say('full', `All three are in: **${path.join(', ')}**. Write it down.`, p, { mem: m(), g: 1 }); return; }
      for (let i = 0; i < 3; i++) {
        if (used[i]) continue;
        if (i && N[i] === N[i - 1] && !used[i - 1]) { const x = g.node(L[i], p, 'off'); g.say('twin', `**1b** wants in, but 1a is still outside. Skip it, because 1a has already done all of this.`, p, { mem: m() }); continue; }
        used[i] = 1; path.push(N[i]); const x = g.node(L[i], p);
        if (path.length < 3) g.say('pick', `${path.length === 1 ? 'First' : 'Then'} comes **${L[i]}**.${L[i] === '1b' ? ' Its twin is already in, so that’s fine.' : ''}`, x, { mem: m() });
        build(x); path.pop(); used[i] = 0;
      }
    };
    build(root); g.say('done', `**${out.length}** results instead of 6, and we never built a copy. 🎉`, root, { mem: m(), win: 1 }); g.end();
    return out;
  }, expect: [[1, 1, 2], [1, 2, 1], [2, 1, 1]],
  quiz: [['`[5, 5, 5, 5]`: how many full orders does this code build?', ['1', '4', '24'], 0, 'There’s only one line in which the four stand in their fixed order.'],
    ['Why is a set of results at the end a bad idea?', ['Lists can’t be compared with each other in Python', 'The results wouldn’t be in the right order anymore', 'You still build every copy first'], 2, 'With ten equal numbers, you’d build 3.6 million copies of one result.']],
  practice: [[90, 'Subsets II', 'subsets-ii', 'Medium'], [40, 'Combination Sum II', 'combination-sum-ii', 'Medium'], [996, 'Number of Squareful Arrays', 'number-of-squareful-arrays', 'Hard']],
},
{
  id: 'a-list-per-floor', emoji: '🏢', name: 'A fresh list on every floor', group: 'Walk the tree of choices',
  signal: 'Equal items, but you mustn’t sort', lc: [491, 'Non-decreasing Subsequences', 'non-decreasing-subsequences', 'Medium'],
  idea: ['The twin rule needs sorted numbers. But here the order of the array matters, so **you can’t sort**. The twins can be anywhere.',
    'So look at the tree of choices again. Two branches are copies if they start at the **same place** with the **same value**. In other words: brothers may not be equal. Cousins may!',
    'Every call gets its own little set, `seen`, for the values it has already tried. It’s created inside the function, so there’s a fresh one on every floor, and you never have to clean it up.'],
  choice: 'The next number from the right part of the array.', stop: 'If it’s smaller than the last one, or if this floor has already tried its value.', why: 'The first of two equal brothers has more numbers behind it, so it finds everything the second one would.', cost: 'O(n · 2ⁿ) time.',
  problem: 'Return all different subsequences with at least two numbers that never go down. Here: `[4, 7, 6, 7]`.',
  trap: 'Don’t undo `seen` after the call. It belongs to the floor and not to the path, so it must remember.',
  code: `def findSubsequences(nums):
    result, path = [], []¤init
    def build(start):
        if len(path) > 1:¤keep
            result.append(path[:])¤keep
        seen = set()
        for i in range(start, len(nums)):
            num = nums[i]
            if path and num < path[-1]:¤small
                continue¤small
            if num in seen:¤twin
                continue¤twin
            seen.add(num)
            path.append(num)¤pick
            build(i + 1)
            path.pop()
    build(0)
    return result¤done`, jump: 'Next result ⏭',
  run(add) {
    const N = [4, 7, 6, 7], g = grow(add), path = [], out = [], root = g.node('•');
    const m = s => panel('🏢', 'Tried on this floor', chips([...s].map(x => [x]), 'Nothing yet')) + panel('📜', 'Results', chips(out.map(o => [o.join(' ')])));
    const v = i => ({ below: row(N, { label: 'The array', cls: j => j === i ? 'now' : '' }) });
    g.say('init', 'We go through the array from left to right. Below each circle are the numbers that can follow.', root, { mem: m([]), ...v(-1) });
    const build = (p, start) => {
      const seen = new Set();
      for (let i = start; i < 4; i++) {
        const x = N[i];
        if (path.length && x < path.at(-1)) { g.node(x, p, 'off'); g.say('small', `The ${x} is smaller than the ${path.at(-1)}. It can’t follow.`, p, { mem: m(seen), ...v(i) }); continue; }
        if (seen.has(x)) { g.node(x, p, 'off'); g.say('twin', `Another **${x}** on the same floor! Its brother has already found everything. Skip it.`, p, { mem: m(seen), ...v(i) }); continue; }
        seen.add(x); path.push(x); const k = g.node(x, p); if (path.length > 1) { out.push([...path]); g.st[k] = 'hit'; }
        g.say(path.length > 1 ? 'keep' : 'pick', path.length > 1 ? `Take the ${x}: **${path.join(', ')}**. That’s a result, and maybe it can go on.` : `Start with the **${x}**.`, k, { mem: m(seen), ...v(i), g: path.length > 1 });
        build(k, i + 1); path.pop();
      }
    };
    build(root, 0); g.say('done', `**${out.length}** different results. The 7 is in the tree many times, but never twice below the same circle. 🎉`, root, { mem: m([]), ...v(-1), win: 1 }); g.end();
    return out;
  }, expect: [[4, 7], [4, 7, 7], [4, 6], [4, 6, 7], [7, 7], [6, 7]],
  quiz: [['What if there’s one `seen` for the whole search?', ['It only gets faster, and the results stay the same', 'Results are lost, because cousins may be equal', 'Every result shows up more than once in the output'], 1, 'After 4, 7 you couldn’t use the value 7 anywhere else.'],
    ['Could you use this set for Permutations II, too?', ['Yes, one set per place works there as well', 'No, a permutation has no floors at all', 'Only if the numbers are sorted first'], 0, 'For each place, try every value once. It even works without sorting.']],
  practice: [[1593, 'Split a String Into the Max Number of Unique Substrings', 'split-a-string-into-the-max-number-of-unique-substrings', 'Medium'], [2597, 'The Number of Beautiful Subsets', 'the-number-of-beautiful-subsets', 'Medium'], [940, 'Distinct Subsequences II', 'distinct-subsequences-ii', 'Hard']],
},
{
  id: 'pick-a-kind', emoji: '🔠', name: 'Pick a kind, not a tile', group: 'Walk the tree of choices',
  signal: 'Many equal tiles, and only the look counts', lc: [1079, 'Letter Tile Possibilities', 'letter-tile-possibilities', 'Medium'],
  idea: ['Here’s the third way to avoid copies, and the most elegant one. Don’t ask “which **tile** comes next?” Ask “which **letter** comes next?” Two A tiles are then one choice, so copies can’t even happen.',
    'Put the tiles into a `Counter`. To choose a letter, take one away from its count. To undo that, add one again. There’s no sorting, no `used` list and no `seen` set.',
    'And there’s a second trick inside. Every circle in the tree is a word of its own, not only the leaves. So **count the circles**: one for each choice, plus everything below it.'],
  choice: 'One kind of letter that’s still left.', stop: 'When the count of this kind is 0.', why: 'Two different paths in the tree always spell two different words.', cost: 'One call per word. The loop has at most 26 rounds.',
  problem: 'How many different words, of any length, can you lay with these tiles? Here: `AAB`.',
  trap: 'Don’t delete a letter from the `Counter` when it reaches 0. Changing a dictionary while a loop runs over it crashes.',
  code: `def numTilePossibilities(tiles):
    left = Counter(tiles)¤init
    def words():
        total = 0
        for kind in left:
            if not left[kind]:
                continue
            left[kind] -= 1¤pick
            total += 1 + words()¤pick
            left[kind] += 1¤back
        return total
    return words()¤done`, jump: 'Next letter ⏭',
  run(add) {
    const left = { A: 2, B: 1 }, g = grow(add), root = g.node('•'); let word = '', n = 0; const all = [];
    const m = () => panel('🔠', 'Tiles in the box', chips(Object.entries(left).map(([k, v]) => [k, v, v ? '' : 'miss']))); const f = () => ({ below: facts({ Words: n || '0' }), mem: m() });
    g.say('init', 'Three tiles, but only **two kinds**: A twice, and B once.', root, f());
    const go = p => { let any = 0; for (const k of ['A', 'B']) { if (!left[k]) continue; any = 1; left[k]--; word += k; n++; all.push(word); const x = g.node(k, p); g.say('pick', `Take ${k === 'A' ? 'an **A**' : 'a **B**'}. Word number ${n} is **${word}**.`, x, { ...f(), g: 1 }); go(x); word = word.slice(0, -1); left[k]++; g.st[x] = 'dim'; if (p === root || word.length === 1) g.say('back', `Everything that starts with ${word + k} is done. The ${k} goes back into the box.`, p, f()); } };
    go(root); g.st.fill('hit', 1); g.say('done', `The tree has **${n}** letters, and that’s the answer: ${all.join(', ')}. 🎉`, root, { ...f(), win: 1 }); g.end();
    return n;
  }, expect: 8,
  quiz: [['Ten tiles, and all of them are an A. How many calls does the code make?', ['Over 3 million', 'About 1,000', '11'], 2, 'One path with ten letters, plus the first call. Going tile by tile, it would be millions.'],
    ['When is a `Counter` better than sorting and skipping?', ['When there are few kinds and many copies', 'When all of the items are different from each other', 'When the items have to keep their original order'], 0, 'The loop runs over the kinds, so the copies cost nothing.']],
  practice: [[1415, 'The k-th Lexicographical String of All Happy Strings of Length n', 'the-k-th-lexicographical-string-of-all-happy-strings-of-length-n', 'Medium'], [1255, 'Maximum Score Words Formed by Letters', 'maximum-score-words-formed-by-letters', 'Hard'], [2014, 'Longest Subsequence Repeated k Times', 'longest-subsequence-repeated-k-times', 'Hard'], [267, 'Palindrome Permutation II', 'palindrome-permutation-ii', 'Medium', 1]],
},
{
  id: 'know-the-damage', emoji: '🧯', name: 'Know the damage first', group: 'Walk the tree of choices',
  signal: 'Repair something with as few changes as possible', lc: [301, 'Remove Invalid Parentheses', 'remove-invalid-parentheses', 'Hard'],
  idea: ['To remove as few as possible, must you try 0, then 1, then 2 removals? No! A quick look tells you the number **before you start**.',
    'Read the string once and count. A closing one without a partner is one too many. At the end, every open one without a partner is also one too many. Now you know exactly how many of **each kind** must go.',
    'So the search has a budget. It removes only what’s in the budget, and stops when that’s used up. Is there a row of equal ones, like `))`? It doesn’t matter which one goes, so **always take the first**.'],
  choice: 'Which parenthesis to remove next, from left to right.', stop: 'When the budget is used up. Then check once.', why: 'No removal is ever wasted, so every valid result is as long as possible.', cost: 'O(n · 2ⁿ) at worst, but the budget is usually small.',
  problem: 'Remove as few parentheses as possible, so that the rest is valid. Return all results. Here: `()())()`.',
  trap: 'After removing position `i`, everything moves up. So go on at **i**, and not at `i + 1`.',
  code: `def removeInvalidParentheses(s):
    def damage(s):
        opens = closes = 0  # too many ( and )
        for char in s:
            if char == '(':¤count
                opens += 1¤count
            elif char == ')' and opens:¤count
                opens -= 1¤count
            elif char == ')':¤extra
                closes += 1¤extra
        return opens, closes¤budget

    result = []
    def cut(s, start, opens, closes):
        if opens == closes == 0:
            if damage(s) == (0, 0):¤check
                result.append(s)¤check
            return
        for i in range(start, len(s)):
            if i > start and s[i] == s[i - 1]:¤twin
                continue¤twin
            rest = s[:i] + s[i + 1:]
            if s[i] == '(' and opens:
                cut(rest, i, opens - 1, closes)
            if s[i] == ')' and closes:¤cut
                cut(rest, i, opens, closes - 1)¤cut
    cut(s, 0, *damage(s))
    return result¤done`, jump: 'Next try ⏭',
  run(add) {
    const s = '()())()', out = []; const valid = t => { let d = 0; for (const c of t) if ((d += c === '(' ? 1 : -1) < 0) return false; return !d; };
    const view = (cls, open, extra, rest = '') => row([...s], { label: 'The string', cls, names: range(0, 6) }) + row(rest ? [...rest] : Array(6).fill(''), { label: 'What’s left', cls: () => rest ? valid(rest) ? 'hit' : 'bad' : 'ghost' }) + facts(open === 'end' ? { Results: out.length } : { '( too many': open, ') too many': extra });
    const m = () => panel('📜', 'Results', chips(out.map(o => [o])));
    add('count', 'The first four are two happy pairs. Nobody is too many.', view(i => i < 4 ? 'a' : '', 0, 0), m());
    add('extra', 'This one closes something that was never opened. That’s **one ) too many**.', view(i => i === 4 ? 'now' : i < 4 ? 'a' : '', 0, 1), m(), { g: 1 });
    add('budget', 'The last two are a pair again. So the budget is: remove **no ( and one )**.', view(() => 'a', 0, 1), m(), { g: 1 });
    for (let i = 0; i < 7; i++) {
      if (s[i] !== ')') continue;
      if (i && s[i - 1] === ')') { add('twin', `Position ${i} is another ) right after the last one. Removing it gives the same string again. **Skip it**.`, view(j => j === i ? 'off' : '', 0, 1), m(), { g: 1 }); continue; }
      const rest = s.slice(0, i) + s.slice(i + 1), ok = valid(rest); add('cut', `Remove the ) at position **${i}**. The budget is used up.`, view(j => j === i ? 'off' : '', 0, 0), m()); if (ok) out.push(rest);
      add('check', ok ? 'Check it once: **valid**! Write it down.' : 'Check it once: the first ) that has no partner is still there. **Not valid**.', view(j => j === i ? 'off' : '', 0, 0, rest), m(), { g: 1 });
    }
    add('done', `Two results: **${out.join('** and **')}**. 🎉`, view(() => '', 'end'), m(), { win: 1 });
    return out;
  }, expect: ['(())()', '()()()'],
  quiz: [['What’s the budget for `)(`?', ['Nothing, because there’s one of each', 'One ( and one )', 'Only one of the two'], 1, 'The ) comes too early, and the ( comes too late. They can’t be partners.'],
    ['Why is it enough to check the string only at the end?', ['The budget makes sure that the string is always valid', 'A string can’t become invalid by removing something from it', 'Invalid strings are simply not written down'], 2, 'The budget only says how many must go. Whether they were the right ones, the check tells you.']],
  practice: [[22, 'Generate Parentheses', 'generate-parentheses', 'Medium'], [921, 'Minimum Add to Make Parentheses Valid', 'minimum-add-to-make-parentheses-valid', 'Medium'], [1249, 'Minimum Remove to Make Valid Parentheses', 'minimum-remove-to-make-valid-parentheses', 'Medium']],
},
// ------------------------------------------------------------------ pruning
{
  id: 'can-it-still-work', emoji: '🔮', name: 'Ask if it can still work', group: 'Cut dead branches early',
  signal: 'An exact sum with an exact number of items', lc: [216, 'Combination Sum III', 'combination-sum-iii', 'Medium'],
  idea: ['Most solutions stop when the sum is too large. That’s good, but late. A strong search looks **into the future**: “Even if everything goes perfectly from here, can I still make it?”',
    'You need two numbers. What’s the **smallest** sum that I can get from here? And what’s the **largest**? If the goal isn’t between them, the whole branch is dead, and you haven’t even entered it.',
    'Then look at what each answer means for the next number. Is even the largest sum too small? A bigger number may help, so `continue`. Is even the smallest sum too large? It only gets worse, so `break`.'],
  choice: 'The next number, always larger than the last one.', stop: 'If the goal is out of reach, below or above.', why: 'A bound that’s too kind only costs time. It never cuts a real solution.', cost: 'Far fewer calls. Each of them pays for two small sums.',
  problem: 'Find all sets of `k` different digits from 1 to 9 with the sum `n`. Here: `k = 3` and `n = 22`.',
  trap: 'A bound has to be **optimistic**. If the largest possible sum is guessed too low, you’ll cut off real answers.',
  code: `def combinationSum3(k, n):
    result, path = [], []¤init
    def build(start, k, need):
        if k == 0:
            if need == 0:¤full
                result.append(path[:])¤full
            return
        for num in range(start, 10):
            smallest = sum(range(num, num + k))¤look
            largest = num + sum(range(11 - k, 10))¤look
            if largest < need:¤small
                continue¤small
            if smallest > need:¤large
                break¤large
            path.append(num)¤pick
            build(num + 1, k - 1, need - num)
            path.pop()
    build(1, k, n)
    return result¤done`, jump: 'Next decision ⏭',
  run(add) {
    const path = [], out = [], S = (a, b) => range(a, b).reduce((x, y) => x + y, 0); let calls = 0;
    const view = (x, c, lo, hi) => row(range(1, 9), { label: 'The digits', cls: i => path.includes(i + 1) ? 'a' : i + 1 === x ? c : '' }) + facts(x === 'end' ? { Results: out.length } : { 'Still needed': 22 - path.reduce((a, b) => a + b, 0), 'From here': lo === undefined ? '–' : `${lo} to ${hi}` });
    const m = () => panel('✋', 'Chosen', chips(path.map(p => [p]), 'Nothing yet')) + panel('📜', 'Results', chips(out.map(o => [o.join(' ')])));
    add('init', 'Three different digits with the sum **22**. Before we take one, we look into the future.', view(), m());
    const build = (start, k, need) => {
      calls++; if (!k) { out.push([...path]); add('full', `**${path.join(' + ')} = 22**. Write it down.`, view(), m(), { g: 1 }); return; }
      for (let x = start; x < 10; x++) {
        const lo = S(x, x + k - 1), hi = x + S(11 - k, 9), top = range(11 - k, 9).reverse(), w = k === 1 ? 'digit' : 'digits';
        if (hi < need) { add('small', k === 1 ? `Take the ${x}? We need exactly ${need}. Too small, so try a bigger one.` : `Take the ${x}? Even with the largest ones, ${[x, ...top].join(' + ')} is only **${hi}**. Too small, so try a bigger one.`, view(x, 'off', lo, hi), m()); continue; }
        if (lo > need) { add('large', `Take the ${x}? Even with the smallest ones, we’d get ${lo}, and we need ${need}. Bigger digits are worse, so **stop here**.`, view(x, 'off', lo, hi), m()); break; }
        path.push(x); add('pick', k === 1 ? `We need exactly ${need}, and the **${x}** is still there.` : `Take the ${x}? We can get ${lo === hi ? `exactly ${lo}` : `from ${lo} to ${hi}`}, and we need ${need}. That can work, so **take it**.`, view(x, 'now', lo, hi), m(), { g: 1 }); build(x + 1, k - 1, need - x); path.pop();
      }
    };
    build(1, 3, 22); add('done', `**${out.length}** results. There are 84 sets of three digits, and we finished only these two. 🎉`, view('end'), m(), { win: 1 });
    return out;
  }, expect: [[5, 8, 9], [6, 7, 9]],
  quiz: [['You pick `k` of `n` items, `m` are chosen, and `r` items are left. When is the branch dead?', ['If m is larger than r', 'If r is an odd number', 'If m + r is smaller than k'], 2, 'You can’t fill the places anymore, even if you take everything that’s left.'],
    ['Why `continue` for “too small” and not `break`?', ['The next number is bigger, so it may work', 'Both would give the same results in the end', 'A `break` would also stop all the outer loops'], 0, 'Here, 1 to 4 were too small, but 5 worked.']],
  practice: [[77, 'Combinations', 'combinations', 'Medium'], [40, 'Combination Sum II', 'combination-sum-ii', 'Medium'], [2178, 'Maximum Split of Positive Even Integers', 'maximum-split-of-positive-even-integers', 'Medium'], [254, 'Factor Combinations', 'factor-combinations', 'Medium', 1]],
},
{
  id: 'one-empty-bucket', emoji: '🪣', name: 'One empty bucket is enough', group: 'Cut dead branches early',
  signal: 'Fill groups that have no names', lc: [698, 'Partition to K Equal Sum Subsets', 'partition-to-k-equal-sum-subsets', 'Medium'],
  idea: ['You have a few buckets and put numbers into them. The first number goes into bucket A. If that fails, should you try bucket B? No! B is **just as empty** as A was. You’d do all the work again, with other names.',
    'It’s not only about empty ones. If two buckets hold the **same sum**, they’re the same bucket for the future. Trying one of them is enough.',
    'That’s a single line: skip a bucket if an earlier one has the same sum. With `k` buckets, it can save you a factor of up to `k!`. For 8 buckets, that’s 40,320.'],
  choice: 'A bucket for the next number.', stop: 'If it’s too full, or if an earlier bucket looks the same.', why: 'If you swap two equal buckets, every solution stays a solution.', cost: 'Up to kⁿ in theory. In practice, this line is the difference between a timeout and a green check.',
  problem: 'Can you split the numbers into `k` groups with the same sum? Here: `[6, 4, 4, 4, 2, 1]` and `k = 3`, so each bucket must hold exactly 7.',
  trap: 'Compare the **current** sums, while the number isn’t in any bucket. If you forget to take it out first, you compare the wrong things.',
  code: `def canPartitionKSubsets(nums, k):
    goal, rest = divmod(sum(nums), k)¤init
    if rest:
        return False
    nums.sort(reverse=True)¤init
    sums = [0] * k¤init
    def place(i):
        if i == len(nums):
            return True
        for bucket in range(k):
            if sums[bucket] + nums[i] > goal:¤full
                continue¤full
            if sums[bucket] in sums[:bucket]:¤same
                continue¤same
            sums[bucket] += nums[i]¤put
            if place(i + 1):
                return True
            sums[bucket] -= nums[i]¤back
        return False¤fail
    return place(0)¤done`, jump: 'Next move ⏭',
  run(add) {
    const N = [6, 4, 4, 4, 2, 1], B = [[], [], []], A = 'ABC', sum = b => b.reduce((x, i) => x + N[i], 0); let puts = 0;
    const all = i => i === 6 ? 0 : [0, 1, 2].reduce((t, b) => { if (sum(B[b]) + N[i] > 7) return t; B[b].push(i); const r = 1 + all(i + 1); B[b].pop(); return t + r; }, 0), naive = all(0);
    const view = (h, same = [], end) => row(N, { label: 'The numbers', cls: i => i === h ? 'now' : B.some(b => b.includes(i)) ? 'a' : '' }) + bins(B.map(b => b.map(i => [N[i], i === h ? 'now' : 'a'])), 7, { label: 'Three buckets for 7', under: i => same.includes(i) ? `= ${A[same[0] - 1] || 'A'} ✗` : `${A[i]}: ${sum(B[i])}` }) + facts(end ? { 'Without the trick': naive, 'With it': puts } : { 'Numbers placed': puts });
    add('init', 'The sum is 21, so each of the three buckets must hold exactly **7**.', view(-1), '');
    const place = i => {
      if (i === 6) return true; let fit = 0;
      for (let b = 0; b < 3; b++) {
        const s = sum(B[b]); if (s + N[i] > 7) continue; fit = 1;
        const twin = B.slice(0, b).findIndex(x => sum(x) === s);
        if (twin >= 0) { add('same', `Bucket ${A[b]} would be next. But it’s **just like ${A[twin]}** was, and ${A[twin]} has failed. Skip it.${i === 0 ? ' And C is empty, too.' : ''}`, view(i, i === 0 ? [1, 2] : [b]), '', { g: 1 }); if (i === 0) break; continue; }
        B[b].push(i); puts++; add('put', `${i === 0 ? 'All buckets are empty. ' : ''}The ${N[i]} goes into **${A[b]}**${b ? `, because ${b === 1 ? 'A is' : 'A and B are'} too full for it` : ''}.`, view(i), '', { g: 1 });
        if (place(i + 1)) return true; B[b].pop(); add('back', `That didn’t work. Take the ${N[i]} **out of ${A[b]}** again.`, view(i), '');
      }
      if (!fit) add('fail', `Another ${N[i]}! It doesn’t fit **anywhere**. Go back.`, view(i), '', { g: 1 });
      return false;
    };
    const r = place(0); add('done', `Nothing is left to try, so the answer is **no**. We placed only ${puts} numbers, and not ${naive}. 🎉`, view(-1, [], 1), '', { win: 1 });
    return r;
  }, expect: false,
  quiz: [['The buckets hold 3, 5 and 3. Which ones do you try for the next number?', ['All three of them, one after the other', 'The first two', 'Only the one with 5'], 1, 'The third one holds the same sum as the first.'],
    ['When is this trick **wrong**?', ['When the buckets have different sizes', 'When some numbers appear more than once', 'When there are more than two buckets'], 0, 'Two empty buckets with different sizes have different futures. Then compare the space that’s left.']],
  practice: [[1723, 'Find Minimum Time to Finish All Jobs', 'find-minimum-time-to-finish-all-jobs', 'Hard'], [1986, 'Minimum Number of Work Sessions to Finish the Tasks', 'minimum-number-of-work-sessions-to-finish-the-tasks', 'Medium'], [1681, 'Minimum Incompatibility', 'minimum-incompatibility', 'Hard']],
},
{
  id: 'big-ones-first', emoji: '🔥', name: 'Big ones first', group: 'Cut dead branches early',
  signal: 'Things of different sizes must fit somewhere', lc: [473, 'Matchsticks to Square', 'matchsticks-to-square', 'Medium'],
  idea: ['Think of packing a car. Do you start with the socks? No, with the **suitcases**. The big ones have only a few places where they fit, and the socks go into the gaps later.',
    'A search works in the same way. If you start with the small ones, they fit everywhere, and the tree gets very wide. The trouble comes only at the bottom, when a big one is left over. Then you try again, millions of times.',
    'With the big ones first, there are few choices at the top, and dead ends show up **early**. The code stays the same. You only add `sort(reverse=True)`, and it can be a thousand times faster.'],
  choice: 'A side for the next matchstick, from the longest to the shortest.', stop: 'If the side gets too long. And if two sides are equal, try only one.', why: 'The order of the items doesn’t change the answer, only the size of the tree.', cost: 'Still up to 4ⁿ in theory, but the tree is much thinner at the top.',
  problem: 'Can you build a square with all the matchsticks, without breaking one? Here: `[1, 1, 2, 3, 3, 4, 5, 5]`, so each side must be 6 long.',
  trap: 'Check the easy things first: is the total divisible by 4? Is the longest stick longer than a side? Then you don’t need a search at all.',
  code: `def makesquare(sticks):
    side, rest = divmod(sum(sticks), 4)¤init
    if rest or max(sticks) > side:¤init
        return False¤init
    sticks.sort(reverse=True)¤sort
    lengths = [0] * 4¤sort
    def place(i):
        if i == len(sticks):¤done
            return True¤done
        for edge in range(4):
            if lengths[edge] + sticks[i] > side:
                continue
            if lengths[edge] in lengths[:edge]:
                continue
            lengths[edge] += sticks[i]¤put
            if place(i + 1):
                return True
            lengths[edge] -= sticks[i]¤back
        return False
    return place(0)`, jump: 'Next stick ⏭',
  run(add) {
    const count = N => { const s = [0, 0, 0, 0]; let n = 0; const go = i => { if (i === N.length) return true; for (let b = 0; b < 4; b++) { if (s[b] + N[i] > 6 || s.slice(0, b).includes(s[b])) continue; s[b] += N[i]; n++; if (go(i + 1)) return true; s[b] -= N[i]; } return false; }; return [go(0), n]; };
    const S = [1, 1, 2, 3, 3, 4, 5, 5], N = [...S].reverse(), B = [[], [], [], []], small = count(S)[1], [ok, big] = count(N); let k = -1;
    const view = (list, win) => row(list, { label: win ? 'All used' : 'The sticks', cls: i => win ? 'hit' : i === k ? 'now' : i < k ? 'a' : '' }) + bins(B.map(b => b.map(i => [N[i], win ? 'hit' : i === k ? 'now' : 'a'])), 6, { label: 'Four sides of length 6', under: i => B[i].reduce((a, j) => a + N[j], 0) }) + facts(win ? { 'Small ones first': `${small} moves`, 'Big ones first': `${big} moves` } : { Moves: k + 1 });
    add('init', 'The total is 24, so each side is **6** long. The longest stick is a 5, so it fits.', view(S), '');
    add('sort', 'Now the important line: turn the order around, with the **longest first**.', view(N), '', { g: 1 });
    N.forEach((v, i) => { k = i; const s = B.map(b => b.reduce((a, j) => a + N[j], 0)), t = s.findIndex(x => x + v <= 6); B[t].push(i);
      const say = { 0: 'The first 5 has no choice: all sides are equal.', 1: 'The second 5 doesn’t fit on the first side anymore. There’s only one sort of place left.', 2: 'The 4 needs a fresh side again.', 3: 'The 3 takes the last fresh side. Now the frame is clear.', 4: 'This 3 fits on only **one** side: the one with the other 3.', 5: 'The 2 also has only one place: on top of the 4.', 6: 'And now the socks! A 1 fits next to the 5.', 7: 'The last 1 closes the square.' }; add('put', say[i], view(N), '', { g: 1 }); });
    k = 9; add('done', `A square, and we never took a step back: **${big}** moves. With the small ones first, it’s ${small}. 🎉`, view(N, 1), '', { win: 1 });
    return ok;
  }, expect: true,
  quiz: [['Why do big items first make the tree thinner?', ['They’re placed faster than the small ones', 'They have fewer places to go', 'Afterward, no small items are left to place'], 1, 'Few branches at the top mean a small tree below.'],
    ['Does the order change the answer?', ['Yes, so you have to try both of the directions', 'Only if some of the sticks are equal', 'No, only the time'], 2, 'Every item is placed in the end, so any order finds the same solutions.']],
  practice: [[416, 'Partition Equal Subset Sum', 'partition-equal-subset-sum', 'Medium'], [1655, 'Distribute Repeating Integers', 'distribute-repeating-integers', 'Hard'], [956, 'Tallest Billboard', 'tallest-billboard', 'Hard']],
},
{
  id: 'beat-the-best', emoji: '🍪', name: 'Beat the best so far', group: 'Cut dead branches early',
  signal: 'The smallest maximum, and n is tiny', lc: [2305, 'Fair Distribution of Cookies', 'fair-distribution-of-cookies', 'Medium'],
  idea: ['Sometimes you don’t want all solutions, only the **best** one. Then every answer that you find makes the search faster. Do you already have a 17? Then a branch that has reached 17 can go home. It can’t get better.',
    'This works because the unfairness only **grows**. A child who has 17 cookies will never have fewer, no matter what comes later.',
    'And now the part that people forget: find a **good answer early**. Give each bag to the child with the fewest cookies first. The first answer is then already decent, and it cuts away most of the tree.'],
  choice: 'A child for the next bag, the one with the fewest cookies first.', stop: 'If a child would reach the best answer so far, or if two children are equal.', why: 'The largest pile never shrinks, so a bad start can’t become a good end.', cost: 'Up to kⁿ in theory. This is called **branch and bound**.',
  problem: 'Give every bag of cookies to one of `k` children. The child with the most should have as few as possible. Here: `[8, 7, 6, 5, 4]` and `k = 2`.',
  trap: 'Cut with `>=`, not with `>`. An equally good answer doesn’t help you, and it costs a lot of time.',
  code: `def distributeCookies(cookies, k):
    cookies.sort(reverse=True)¤init
    amounts, best = [0] * k, inf¤init
    def give(i):
        nonlocal best
        if i == len(cookies):
            best = max(amounts)¤best
            return
        last = None
        poorest_first = sorted(range(k),
                               key=lambda kid: amounts[kid])
        for kid in poorest_first:
            if amounts[kid] == last:¤same
                continue¤same
            if amounts[kid] + cookies[i] >= best:¤cut
                break¤cut
            last = amounts[kid]
            amounts[kid] += cookies[i]¤give
            give(i + 1)
            amounts[kid] -= cookies[i]¤back
    give(0)
    return best¤done`, jump: 'Next answer ⏭',
  run(add) {
    const C = [8, 7, 6, 5, 4], B = [[], []], sum = b => b.reduce((a, i) => a + C[i], 0), nm = ['Ada', 'Ben']; let best = Infinity, undo = [], n = 0, keep;
    const view = (h, win) => bins((win || B).map(b => b.map(i => [C[i], win ? 'hit' : i === h ? 'now' : 'a'])), 21, { unit: 9, line: best < 99 ? best : 0, label: best < 99 ? 'The dashed line is the best so far' : 'Two children', under: i => `${nm[i]}: ${sum((win || B)[i])}` }) + facts({ Best: best < 99 ? best : '–' });
    const m = i => panel('🍪', 'Bags to give', chips(C.slice(i).map(c => [c]), 'None'));
    const flush = i => { if (undo.length) { const u = undo.map(j => C[j]); add('back', `Nothing here can beat ${best}. Take back the ${u.length > 1 ? `${u.slice(0, -1).join(', the ')} and the ` : ''}${u.at(-1)}.`, view(-1), m(i)); undo = []; } };
    add('init', 'Five bags, the largest first. Nobody has anything yet, and there’s no best answer to beat.', view(-1), m(0));
    const give = i => {
      if (i === 5) { const was = best; best = Math.max(sum(B[0]), sum(B[1])); keep = B.map(b => [...b]); add('best', was < 99 ? `All bags are given: **${best}** beats ${was}. The line moves down, and more branches die.` : `All bags are given, and the largest pile is **${best}**. From now on, we only want something better.`, view(-1), m(i), { g: 1 }); return; }
      let last; for (const c of [0, 1].sort((a, b) => sum(B[a]) - sum(B[b]) || a - b)) {
        const s = sum(B[c]); if (s === last) { flush(i); add('same', `Should ${nm[c]} get the ${C[i]} instead? Both have ${s}, so it’s the same thing with other names. **Skip it**.`, view(-1), m(i)); continue; }
        if (s + C[i] >= best) { if (!n++) { flush(i); add('cut', `Give the ${C[i]} to ${nm[c]} instead? ${s} + ${C[i]} = ${s + C[i]}, and that’s not below ${best}. **Cut**.`, view(-1), m(i)); } break; }
        flush(i); last = s; const word = s <= sum(B[1 - c]) ? 'only' : 'already'; B[c].push(i); add('give', `The ${C[i]} goes to **${nm[c]}**, who ${s ? word === 'only' ? `has only ${s}` : `already has ${s}` : 'has nothing'}.`, view(i), m(i + 1)); give(i + 1); B[c].pop(); undo.unshift(i);
      }
    };
    give(0); add('done', `Nothing beats **${best}**: 8 + 7, and 6 + 5 + 4. Fair! 🎉`, view(-1, keep), m(5), { win: 1 });
    return best;
  }, expect: 15,
  quiz: [['Which goal can you cut like this?', ['The smallest total cost, if no cost is negative', 'The number of all solutions with a given sum', 'The largest sum, if there are also negative numbers'], 0, 'The cost only grows, so “already too expensive” stays true. When you count, you need every solution.'],
    ['Why is a good first answer so important?', ['It’s almost always the best answer already', 'It cuts from the very beginning', 'The recursion isn’t as deep with it'], 1, 'With a bad first answer, nearly every branch looks promising.']],
  practice: [[1723, 'Find Minimum Time to Finish All Jobs', 'find-minimum-time-to-finish-all-jobs', 'Hard'], [1774, 'Closest Dessert Cost', 'closest-dessert-cost', 'Medium'], [465, 'Optimal Account Balancing', 'optimal-account-balancing', 'Hard', 1]],
},
{
  id: 'tightest-spot-first', emoji: '🎯', name: 'Start with the tightest spot', group: 'Cut dead branches early',
  signal: 'A puzzle where some places have few options', lc: [37, 'Sudoku Solver', 'sudoku-solver', 'Hard'],
  idea: ['How do you solve a sudoku on paper? You don’t start at the top left. You look for a cell where **only one number fits**. Your code should do that, too.',
    'Before each move, count the options of every empty cell, and take the one with the **fewest**. With one option, there’s nothing to guess. With zero, you know at once that something went wrong earlier.',
    'Counting takes time, and it’s still worth it. One guess less at the top saves you a whole tree below. The rule works for every puzzle with places and options: seats, schedules, maps to color.'],
  choice: 'The empty cell with the fewest options, and then one of them.', stop: 'If a cell has no options left.', why: 'Every cell must be filled at some point, so you’re free to choose the order.', cost: 'More work per call, but far fewer calls. Real sudokus usually take a few hundred at most.',
  problem: 'Fill in the board. Each row, each column and each 3 × 3 box holds the digits 1 to 9. Here, ten cells are still empty.',
  trap: 'LeetCode wants you to change the board in place. As soon as it’s solved, return `True` all the way up. If you don’t, the undo lines will wipe the solution.',
  code: `def solveSudoku(board):
    def options(row, col):
        taken = set(board[row])
        taken |= {line[col] for line in board}
        top, left = row // 3 * 3, col // 3 * 3
        for line in board[top:top + 3]:
            taken |= set(line[left:left + 3])
        return [digit for digit in '123456789'
                if digit not in taken]

    def solve():
        empty = [(row, col) for row in range(9)¤count
                 for col in range(9)¤count
                 if board[row][col] == '.']¤count
        if not empty:¤done
            return True¤done
        row, col = min(empty,¤find
                       key=lambda cell: len(options(*cell)))¤find
        for digit in options(row, col):
            board[row][col] = digit¤put
            if solve():
                return True
            board[row][col] = '.'¤back
        return False
    solve()`, jump: 'Next cell ⏭',
  run(add) {
    const b = ['534678912', '672195348', '198342567', '..9.6142.', '..6.53791', '.13924856', '961537284', '..7419635', '345286179'].map(r => [...r]), done = new Set(); let hot = -1;
    const opt = (r, c, x = b) => [...'123456789'].filter(d => !x[r].includes(d) && !x.some(q => q[c] === d) && !range(0, 8).some(i => x[Math.floor(r / 3) * 3 + Math.floor(i / 3)][Math.floor(c / 3) * 3 + i % 3] === d));
    const empty = (x = b) => x.flatMap((q, r) => q.flatMap((v, c) => v === '.' ? [[r, c]] : []));
    const naive = (() => { const x = b.map(r => [...r]); let n = 0; const go = () => { const e = empty(x)[0]; if (!e) return true; for (const d of opt(...e, x)) { x[e[0]][e[1]] = d; n++; if (go()) return true; x[e[0]][e[1]] = '.'; } return false; }; go(); return n; })();
    const view = (w, end) => `<p class="lab">In the empty cells: how many digits fit</p><div class="sud">${grid(b.map((q, r) => q.map((v, c) => v === '.' ? `<em>${opt(r, c).length}</em>` : v)), (r, c) => { const k = r * 9 + c; return k === hot ? 'now' : done.has(k) ? 'hit' : b[r][c] === '.' ? opt(r, c).length === 1 ? 'b' : 'nb' : ''; })}</div>` + (end ? facts({ 'Cell by cell': `${naive} moves`, 'Tightest first': `${done.size} moves` }) : facts({ Empty: empty().length }));
    add('count', `Ten empty cells. Look at the first one, in row 4: **${opt(3, 0).length}** digits fit there. That would be a guess.`, view(), '');
    for (let e; (e = empty()).length;) {
      const [r, c] = e.reduce((a, p) => opt(...p).length < opt(...a).length ? p : a), o = opt(r, c), ones = e.filter(p => opt(...p).length === 1).length; hot = r * 9 + c;
      if (done.size < 2) add('find', `${ones === 1 ? 'Only one cell has' : `${ones} cells have`} just **one** option. Take ${ones === 1 ? 'it' : 'the first of them'}: row ${r + 1}, column ${c + 1}.`, view(), '');
      b[r][c] = o[0]; add('put', `Row ${r + 1}, column ${c + 1}: only the **${o[0]}** fits.${done.size < 2 ? ' Now count again, because its neighbors have fewer options.' : ''}`, view(), '', { g: 1 }); done.add(hot); hot = -1;
    }
    add('done', `Solved without a single guess: **${done.size}** moves. Cell by cell, from the top left, it takes ${naive}. 🎉`, view(1, 1), '', { win: 1 });
    return b.map(r => r.join(''));
  }, expect: ['534678912', '672195348', '198342567', '859761423', '426853791', '713924856', '961537284', '287419635', '345286179'],
  quiz: [['An empty cell has **zero** options. What do you do?', ['Leave it out, and fill all the other cells first', 'Go back at once', 'Take the digit that causes the fewest conflicts'], 1, 'No later move can bring an option back. So this branch is dead already.'],
    ['Where else does this rule help?', ['When you search for the largest number in an array', 'When you list all subsets of a set', 'When you plan exams for rooms with few free times'], 2, 'It has places with different numbers of options. When you list everything, you can’t cut anything.']],
  practice: [[36, 'Valid Sudoku', 'valid-sudoku', 'Medium'], [51, 'N-Queens', 'n-queens', 'Hard'], [1307, 'Verbal Arithmetic Puzzle', 'verbal-arithmetic-puzzle', 'Hard']],
},
// ------------------------------------------------------------------ forced moves
{
  id: 'fill-the-first-hole', emoji: '🧱', name: 'Fill the first hole', group: 'Let the puzzle choose',
  signal: 'Cover an area completely with pieces', lc: [1240, 'Tiling a Rectangle with the Fewest Squares', 'tiling-a-rectangle-with-the-fewest-squares', 'Hard'],
  idea: ['A floor must be covered with tiles. “Which tile, and where?” gives you far too many choices. But one thing is certain: **the first hole must be filled** by some tile, sooner or later. So do it now!',
    'That takes away one whole question. You no longer choose **where**. You only choose **how big** the tile is, and it always goes into the lowest hole, as far left as possible.',
    'The state gets simple, too. If you build from the bottom up, you only need the **height of each column**, like a skyline. And because we want the fewest tiles, we also use the last trick: stop when you can’t beat the best.'],
  choice: 'Only the size of the next square.', stop: 'If one more tile can’t beat the best answer.', why: 'Every complete floor can be laid in this order: always the lowest hole first.', cost: 'Exponential, but for sides up to 13 it’s done in a moment.',
  problem: 'Cover a rectangle with as few squares as possible. Here: 5 high and 6 wide.',
  trap: 'The greedy way, always the largest square, looks good and is wrong. Here it needs 6 tiles.',
  code: `def tilingRectangle(n, m):
    best, heights = n * m, [0] * m¤init
    def fill(used):
        nonlocal best
        lowest = min(heights)
        if lowest == n:
            best = used¤best
            return
        if used + 1 >= best:¤cut
            return¤cut
        left = right = heights.index(lowest)¤hole
        while right < m and heights[right] == lowest:
            right += 1
        widest = min(right - left, n - lowest)
        for size in range(widest, 0, -1):
            for col in range(left, left + size):¤put
                heights[col] += size¤put
            fill(used + 1)
            for col in range(left, left + size):¤back
                heights[col] -= size¤back
    fill(0)
    return best¤done`, jump: 'Next square ⏭',
  run(add) {
    const n = 5, m = 6, high = Array(m).fill(0), sq = []; let best = 30, calls = 0; const wins = [], from = {};
    (function fill() {
      const low = Math.min(...high); calls++; if (sq.length) from[sq[0][2]] = (from[sq[0][2]] || 0) + 1; if (low === n) { best = sq.length; wins.push(sq.map(s => [...s])); return; }
      if (sq.length + 1 >= best) return; const a = high.indexOf(low); let b = a; while (b < m && high[b] === low) b++;
      for (let z = Math.min(b - a, n - low); z; z--) { for (let x = a; x < a + z; x++) high[x] += z; sq.push([a, low, z]); fill(); sq.pop(); for (let x = a; x < a + z; x++) high[x] -= z; }
    })();
    const view = (S, b, win) => `<p class="lab">The floor, from the bottom up</p><div class="wall" style="--r:${n};--k:${m}">${S.map(([x, y, z], i) => `<i class="${win ? 'hit' : i === S.length - 1 ? 'now' : 'a'}" style="grid-area:${n - y - z + 1}/${x + 1}/span ${z}/span ${z}">${z}</i>`).join('')}</div>` + facts({ Tiles: S.length || '0', Best: b || '–' });
    const m2 = S => { const h = Array(m).fill(0); S.forEach(([x, , z]) => { for (let i = x; i < x + z; i++) h[i] += z; }); return panel('📏', 'Height of each column', chips(h.map(v => [v]))); };
    const [A, Z] = wins, st = (t, s, S, b, o) => add(t, s, view(S, b, o?.win), m2(S), o);
    st('init', 'An empty floor, and all six columns have height 0.', [], 0);
    st('put', 'The first hole is at the bottom left. The largest square that fits there is a **5**.', A.slice(0, 1), 0, { g: 1 });
    st('hole', 'Now the lowest hole is on the right, and it’s only one wide. So nothing but a **1** fits.', A.slice(0, 2), 0);
    st('best', 'And so on, up to the top. That’s **6** tiles. Our first answer, and the greedy one.', A, 6, { g: 1 });
    st('back', `Take it all back, and start with a **4**. We look at ${from[4]} floors, finished or not, and none of them beats 6.`, [[0, 0, 4]], 6, { g: 1 });
    st('put', 'So start with a **3**. The lowest hole is now next to it.', Z.slice(0, 1), 6, { g: 1 });
    st('put', 'Another **3** fits exactly. The floor is flat again, at height 3.', Z.slice(0, 2), 6);
    st('put', 'Two rows are left, so a **2** is the largest one that fits.', Z.slice(0, 3), 6);
    st('best', `And two more. **5** tiles, and that beats 6!`, Z, 5, { g: 1 });
    st('cut', 'From now on, stop at 4 tiles if the floor isn’t finished. Starting with a 2 or a 1 brings nothing better.', [[0, 0, 2]], 5, { g: 1 });
    st('done', `The best floor has **${best}** tiles. We looked at only ${calls} floors, finished or not. 🎉`, Z, 5, { win: 1 });
    return best;
  }, expect: 5,
  quiz: [['Dominoes must cover a board. Which cell do you look at next?', ['The one in the middle of the largest free area', 'The first empty one', 'Any one of them, chosen at random'], 1, 'Something must cover it, and there are only two ways: to the right or downward.'],
    ['What do you win if you always fill the first hole?', ['The same floor isn’t built in different orders', 'The first floor you finish is the best one', 'You don’t need to take any tile back'], 0, 'Five tiles can be laid in up to 120 orders. Now there’s only one.']],
  practice: [[1349, 'Maximum Students Taking Exam', 'maximum-students-taking-exam', 'Hard'], [1659, 'Maximize Grid Happiness', 'maximize-grid-happiness', 'Hard'], [465, 'Optimal Account Balancing', 'optimal-account-balancing', 'Hard', 1]],
},
{
  id: 'first-hit-wins', emoji: '🥇', name: 'The first hit wins', group: 'Let the puzzle choose',
  signal: 'The largest or smallest arrangement', lc: [1718, 'Construct the Lexicographically Largest Valid Sequence', 'construct-the-lexicographically-largest-valid-sequence', 'Medium'],
  idea: ['Must you find all sequences and compare them to get the lexicographically largest one? No. Look at how such orders work: **the first place decides**, then the second one, and so on, like in a dictionary.',
    'So fill the places from left to right, and try the **largest number first** in each place. The very first complete result is then the largest one. Stop immediately!',
    'There’s a bonus here: a number `num` stands in two places, exactly `num` apart. If you fill the first empty place, you know **both places at once**. So one choice fixes two cells, and mistakes show up early.'],
  choice: 'The largest number that isn’t used yet, for the first empty place.', stop: 'At the first complete result.', why: 'Everything that comes later in the search is smaller at the first place where it’s different.', cost: 'Exponential in theory, but a result usually shows up very early.',
  problem: 'Each number from 2 to `n` appears twice, and `x` is `x` places away from its twin. The 1 appears once. Return the largest sequence. Here: `n = 5`.',
  trap: 'The **1** is special, because it has no twin. If you treat it like the others, no solution fits.',
  code: `def constructDistancedSequence(n):
    size = 2 * n - 1
    result, used = [0] * size, set()¤init
    def fill(first):
        while first < size and result[first]:
            first += 1
        if first == size:¤done
            return True¤done
        for num in range(n, 0, -1):
            second = first + num if num > 1 else first
            if (num in used or second >= size¤clash
                    or result[second]):¤clash
                continue¤clash
            used.add(num)
            result[first] = result[second] = num¤put
            if fill(first + 1):
                return True
            result[first] = result[second] = 0¤back
            used.remove(num)
        return False¤fail
    fill(0)
    return result`, jump: 'Next number ⏭',
  run(add) {
    const n = 5, size = 9, out = Array(size).fill(0), used = new Set();
    const view = (i, j, c = 'now', win) => row(out.map(v => v || ''), { label: 'Nine places', cls: k => win ? 'hit' : k === i || k === j ? c : out[k] ? 'a' : 'ghost', names: range(0, 8) });
    const m = () => panel('🥇', 'Not used yet, largest first', chips(range(1, n).reverse().filter(x => !used.has(x)).map(x => [x]), 'None'));
    add('init', 'Nine empty places. We want the **largest** sequence, so the first place should get the largest number.', view(), m());
    const fill = i => {
      while (i < size && out[i]) i++; if (i === size) return true;
      for (let x = n; x; x--) {
        const j = x > 1 ? i + x : i; if (used.has(x)) continue;
        if (j >= size || out[j]) { add('clash', `Place ${i}: try the **${x}**. ${j >= size ? `Its twin would be at place ${j}, and that’s outside.` : `Its twin must go to place ${j}, but the ${out[j]} is there.`} No.`, view(i, j < size ? j : -1, 'off'), m()); continue; }
        used.add(x); out[i] = out[j] = x; add('put', x > 1 ? `Place ${i}: the **${x}** fits, and its twin goes to place ${j}.` : `Place ${i}: only the **1** is left to try. It has no twin.`, view(i, j), m(), { g: 1 });
        if (fill(i + 1)) return true;
        out[i] = out[j] = 0; used.delete(x); add('back', `So the last choice was wrong. Take the **${x}** out again${x > 1 ? ', with its twin' : ''}.`, view(i, j, 'off'), m());
      }
      add('fail', `Nothing fits into place ${i}. We’re **stuck**.`, view(i, i, 'bad'), m(), { g: 1 }); return false;
    };
    fill(0); add('done', 'Everything is full: **the first complete sequence is the largest one**. We don’t have to look at any other. 🎉', view(-1, -1, '', 1), m(), { win: 1 });
    return out;
  }, expect: [5, 3, 1, 4, 3, 5, 2, 4, 2],
  quiz: [['You need the **smallest** string. What do you change?', ['Search for all the strings, and sort them at the end', 'Fill the places from right to left instead', 'Try the smallest letter first'], 2, 'Then the first complete result is the smallest one.'],
    ['Is the first hit also the best one if you want the largest **sum**?', ['Yes, because large numbers are tried first', 'No, a good start can still lead to a bad sum', 'Yes, but only if there are no negative numbers'], 1, 'It only works when earlier places always beat later ones, as in a dictionary.']],
  practice: [[2375, 'Construct Smallest Number From DI String', 'construct-smallest-number-from-di-string', 'Medium'], [1980, 'Find Unique Binary String', 'find-unique-binary-string', 'Medium'], [932, 'Beautiful Array', 'beautiful-array', 'Medium']],
},
{
  id: 'two-decide-everything', emoji: '✌️', name: 'Two decide everything', group: 'Let the puzzle choose',
  signal: 'Each part follows from the ones before', lc: [842, 'Split Array into Fibonacci Sequence', 'split-array-into-fibonacci-sequence', 'Medium'],
  idea: ['How many ways are there to cut a string into pieces? With 20 characters, more than half a million. But here each number is the **sum of the two before it**. So how much freedom do you really have?',
    'Only two choices! As soon as you’ve picked the first two numbers, everything else is **forced**. You don’t search for the third number. You calculate it, and check if the string goes on like that.',
    'So the big search shrinks to two loops. Always ask this first: **after which choice is there nothing left to choose?** Then you only have to try the choices before that point.'],
  choice: 'The length of the first and of the second number.', stop: 'When the string doesn’t go on with the sum.', why: 'Two different first numbers and second numbers can’t hide the same sequence.', cost: 'O(n²) pairs, and O(n) to check each one. No recursion at all.',
  problem: 'Cut the digits into at least three numbers, so that each one is the sum of the two before. Here: `1121315`.',
  trap: 'A number can’t start with a 0, unless it’s the 0 itself. And it must fit into 32 bits.',
  code: `def splitIntoFibonacci(num):
    n = len(num)¤init
    for end1 in range(1, n):
        for end2 in range(end1 + 1, n):
            if max(end1, end2 - end1) > n - end2:¤long
                break¤long
            if num[0] == '0' and end1 > 1:
                break
            if num[end1] == '0' and end2 > end1 + 1:
                break
            seq = [int(num[:end1]), int(num[end1:end2])]¤pick
            pos = end2¤pick
            while num.startswith(str(seq[-2] + seq[-1]), pos):
                seq.append(seq[-2] + seq[-1])¤next
                pos += len(str(seq[-1]))
            if pos == n and seq[-1] < 2 ** 31:¤done
                return seq¤done
    return []`, jump: 'Next pair ⏭',
  run(add) {
    const s = '1121315', n = 7; let tried = 0, long = 0;
    const cut = (seq, c) => { let k = 0; return seq.map((x, i) => { const L = String(x).length, r = [k, k + L - 1, i < 2 ? 'a' : c, x]; k += L; return r; }); };
    const view = (seq = [], bad = [], c = 'b') => { const b = cut(seq, c), e = b.length ? b.at(-1)[1] + 1 : 0; return row([...s], { label: 'The digits', cls: i => bad.length && i >= e && i < e + bad[0] ? 'bad' : i < e ? b.findIndex(x => i <= x[1]) < 2 ? 'a' : c : '', bars: b, room: 1 }); };
    const m = seq => panel('✌️', 'First, second, and what must follow', chips((seq || []).map((x, i) => [x, undefined, i > 1 ? 'got' : '']), 'Nothing yet'));
    add('init', 'There are 64 ways to cut seven digits. But we only choose the **first two** numbers.', view(), m());
    for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (Math.max(i, j - i) > n - j) { if (!long++) add('long', `Make the second number even longer: ${s.slice(i, j)}? Then only ${s1(n - j, 'digit')} would be left, and the sum needs at least ${Math.max(i, j - i)}. **Stop** here.`, view([+s.slice(0, i), +s.slice(i, j)]), m([+s.slice(0, i), +s.slice(i, j)])); break; }
      const seq = [+s.slice(0, i), +s.slice(i, j)]; let k = j; tried++; add('pick', `Choose **${seq[0]}** and **${seq[1]}**. So the next one must be ${seq[0] + seq[1]}.`, view(seq), m(seq), { g: 1 });
      while (k < n && s.startsWith(String(seq.at(-2) + seq.at(-1)), k)) { const x = seq.at(-2) + seq.at(-1); seq.push(x); k += String(x).length; add('next', k < n ? `The **${x}** is there. After it, we need ${seq.at(-2) + x}.` : `The **${x}** is there, too, and the string is used up.`, view(seq), m(seq)); }
      if (k === n) { add('done', `**${seq.join(', ')}**. It took only ${tried} pairs, and all the rest was forced. 🎉`, view(seq, [], 'hit'), m(seq), { win: 1 }); return seq; }
      const need = String(seq.at(-2) + seq.at(-1)); add('pick', `But the string goes on with ${s.slice(k)}, and not with ${need}. **Next pair**.`, view(seq, [Math.min(need.length, n - k)]), m(seq));
    }
  }, expect: [11, 2, 13, 15],
  quiz: [['Each number is the **double** of the one before. How many choices are left?', ['Only the first one', 'The first two', 'One for each number'], 0, 'After the first number, everything is forced. So it’s a single loop.'],
    ['Which puzzle also has a forced rest?', ['Cut a string into words from a dictionary', 'Turn over cards until all of them are face up', 'Flip lights, where the first row decides all the others'], 2, 'If the first row is fixed, each lamp can only be fixed by the switch below it.']],
  practice: [[306, 'Additive Number', 'additive-number', 'Medium'], [1849, 'Splitting a String Into Descending Consecutive Values', 'splitting-a-string-into-descending-consecutive-values', 'Medium'], [873, 'Length of Longest Fibonacci Subsequence', 'length-of-longest-fibonacci-subsequence', 'Medium']],
},
{
  id: 'skip-whole-branches', emoji: '🦘', name: 'Skip whole branches', group: 'Let the puzzle choose',
  signal: 'Only the k-th result, not all of them', lc: [60, 'Permutation Sequence', 'permutation-sequence', 'Hard'],
  idea: ['You need the 9th order of four numbers. Do you have to build the first eight? No! If you know **how many leaves** a branch has, you can jump over the whole branch without looking inside.',
    'With four numbers, each first number has 3! = **6** orders behind it. The 9th order isn’t among the first 6, so it doesn’t start with 1. Skip them all, and look for the 3rd one in the next branch.',
    'In every place, one division does the work: `k // size` says how many branches you skip, and `k % size` says what’s left to find inside. It’s a search tree in which you **never take a step back**.'],
  choice: 'Nothing. The division tells you the branch.', stop: 'Never. Every step is right the first time.', why: 'The branches are sorted, and all the branches on one floor have the same size.', cost: 'O(n²), because of the `pop`. All n! orders are never built.',
  problem: 'Write down all orders of 1 to `n`, sorted. Return number `k`. Here: `n = 4` and `k = 9`.',
  trap: 'People count from 1, but the division counts from **0**. So start with `k - 1`.',
  code: `def getPermutation(n, k):
    left = [str(num) for num in range(1, n + 1)]¤init
    size, result = factorial(n), ''¤init
    k -= 1¤init
    while left:
        size //= len(left)¤size
        skip, k = divmod(k, size)¤size
        result += left.pop(skip)¤pick
    return result¤done`, jump: 'Next digit ⏭',
  run(add) {
    let left = [1, 2, 3, 4], size = 24, k = 8, out = '';
    const view = (skip = -1, c = 'now', cnt) => `<div class="big"><b>${out.padEnd(4, '_').split('').join(' ')}</b></div>` + row(left, { label: 'The next digit', max: 76, cls: i => i === skip ? c : i < skip ? 'off' : '', names: left.map(() => cnt ? s1(cnt, 'way') : '&nbsp;') });
    const m = () => panel('🦘', 'Still to jump over', chips([['orders', k]]));
    add('init', 'There are 24 orders, and we want number 9. So we have to jump over **8** of them.', view(), m());
    while (left.length) {
      const n = left.length; size /= n; const skip = Math.floor(k / size), was = k; k %= size;
      if (n > 1) add('size', `Each digit has **${s1(size, 'order')}** behind it. ${skip ? `${was} // ${size} = ${skip}, so skip ${s1(skip, 'branch').replace('branchs', 'branches')}, and there ${k === 1 ? 'is' : 'are'} ${k} left to jump over.` : `${was} // ${size} = 0, so skip nothing.`}`, view(skip, 'now', size), m());
      const d = left[skip]; out += d; add('pick', n > 1 ? `The digit is the **${d}**.` : `Only the **${d}** is left.`, view(skip, 'hit', size), m(), { g: 1 }); left = left.filter(x => x !== d);
    }
    left = [1, 2, 3, 4]; add('done', `Order number 9 is **${out}**. We built one order instead of nine. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: '2314',
  quiz: [['`n = 5`: how many orders start with 1?', ['5', '24', '120'], 1, 'The other four numbers can stand in 4! = 24 orders.'],
    ['What do you need so that you can skip a branch?', ['All the branches must have the same size', 'You must have visited it at least once', 'A quick way to count its leaves'], 2, 'They don’t need equal sizes. If you can count each one, you can walk past it.']],
  practice: [[1415, 'The k-th Lexicographical String of All Happy Strings of Length n', 'the-k-th-lexicographical-string-of-all-happy-strings-of-length-n', 'Medium'], [1643, 'Kth Smallest Instructions', 'kth-smallest-instructions', 'Hard'], [440, 'K-th Smallest in Lexicographical Order', 'k-th-smallest-in-lexicographical-order', 'Hard'], [31, 'Next Permutation', 'next-permutation', 'Medium']],
},
// ------------------------------------------------------------------ state
{
  id: 'carry-the-last-term', emoji: '🎒', name: 'Carry the last term', group: 'Carry the right things',
  signal: 'Put +, − and × between digits', lc: [282, 'Expression Add Operators', 'expression-add-operators', 'Hard'],
  idea: ['Calculate from left to right while you build: 2, then 2 + 3 = 5. Now comes `* 2`. Is that 10? No! Multiplication goes first, so it’s 2 + 6 = **8**. The 5 was too early.',
    'You could store the whole text and calculate it at the end. That’s slow. Better: carry **one more number** in your bag, the last term. Here, that’s the 3.',
    'When a `*` comes, take the last term out, multiply it, and put it back: `total - last + last * value`. The new last term is `last * value`. For a minus, the last term is **negative**, and then the same formula works.'],
  choice: 'How many digits the next number has, and the sign before it.', stop: 'When the digits are used up. A number can’t start with 0.', why: 'A later × can only change the last term. Everything before it is final.', cost: 'O(4ⁿ) texts: between two digits, there’s +, −, × or nothing.',
  problem: 'Put `+`, `-` or `*` between the digits, or nothing, so that the result is the target. Here: `232` with target 8.',
  trap: 'After a `*`, the last term is the **whole product**. If you only keep `value`, then 2 * 3 * 4 goes wrong.',
  code: `def addOperators(num, target):
    result = []
    def build(start, text, total, last):
        if start == len(num):
            if total == target:¤full
                result.append(text)¤full
            return
        for end in range(start + 1, len(num) + 1):
            if num[start] == '0' and end > start + 1:
                break
            digits = num[start:end]
            value = int(digits)
            if start == 0:
                build(end, digits, value, value)¤first
                continue
            build(end, text + '+' + digits,¤plus
                  total + value, value)¤plus
            build(end, text + '-' + digits,¤minus
                  total - value, -value)¤minus
            product = last * value
            build(end, text + '*' + digits,¤times
                  total - last + product, product)¤times
    build(0, '', 0, 0)
    return result¤done`, jump: 'Next result ⏭',
  run(add) {
    const out = [], sg = { '-': '−', '*': '×' }; let n = 0;
    const calc = t => { let total = 0, last = 0; for (const [, o, x] of t.matchAll(/([+*-]?)(\d+)/g)) { const v = +x; if (o === '*') { total += last * v - last; last *= v; } else { last = o === '-' ? -v : v; total += last; } } return [total, last]; };
    const view = (t, win) => { const c = t.split(/([+*-])/).filter(Boolean), at = Math.max(c.lastIndexOf('+'), c.lastIndexOf('-')); return row([...c.map(x => sg[x] || x), ...Array(5 - c.length).fill('')], { label: 'The text so far', cls: i => i >= c.length ? 'ghost' : win ? 'hit' : i >= at ? 'now' : 'a' }) + facts({ Total: num(calc(t)[0]) }); };
    const m = t => panel('🎒', 'In your bag', chips(t ? [['total', calc(t)[0]], ['last', calc(t)[1]]] : [], 'Empty')) + panel('📜', 'Results', chips(out.map(o => [o.replace('*', '×')])));
    const st = (tag, note, t, o) => add(tag, note, view(t, o?.win), m(t), o), nice = t => t.replace(/[-*]/g, c => sg[c]).replace(/([+−×])/g, ' $1 '), fin = t => { n++; if (calc(t)[0] === 8) out.push(t); return num(calc(t)[0]); };
    st('first', 'Start with the first digit. The total is **2**, and the last term is 2, too.', '2');
    st('plus', 'Add the 3. The total is 5, and the last term is **3** (yellow).', '2+3');
    const a = fin('2+3+2'), b = fin('2+3-2'); st('full', `With + 2 we get ${a}, and with − 2 we get ${b}. Neither is 8.`, '2+3-2');
    st('times', 'And × 2? Go back to 5. Take the last term out, 5 − 3 = 2, and put it back doubled: 2 + 6 = **8**.', '2+3');
    fin('2+3*2'); st('full', '**2 + 3 × 2 = 8**. That’s a result! And the last term is now 6.', '2+3*2', { g: 1 });
    const c = ['2-3+2', '2-3-2', '2-3*2'].map(fin); st('minus', `With a minus, the last term is **−3**. The three endings give ${c[0]}, ${c[1]} and ${c[2]}. Nothing.`, '2-3');
    st('times', 'Now multiply: 2 × 3 = 6. The last term is the whole **6**, not only the 3.', '2*3');
    fin('2*3+2'); st('full', '**2 × 3 + 2 = 8**. The second result!', '2*3+2', { g: 1 });
    const d = ['2*3-2', '2*3*2'].map(fin); st('full', `The other two endings give ${d[0]} and ${d[1]}.`, '2*3*2');
    const e = ['2+32', '2-32', '2*32'].map(fin); st('plus', `The next number can have two digits, too: 32. That gives ${e[0]}, ${e[1]} and ${e[2]}.`, '2+32');
    const f = ['23+2', '23-2', '23*2'].map(fin); st('first', `Or start with 23: ${f[0]}, ${f[1]} and ${f[2]}. And ${nice('232')} alone isn’t 8 either.`, '23'); fin('232');
    st('done', `**${out.length}** of ${n} texts give 8. We never had to calculate one from the beginning. 🎉`, '2+3*2', { win: 1 });
    return out;
  }, expect: ['2+3*2', '2*3+2'],
  quiz: [['The total is 10, and the last term is −4. Now comes `* 3`. What’s the new total?', ['2', '−2', '30'], 0, '10 − (−4) = 14, and 14 + (−12) = 2.'],
    ['Why carry a number instead of calculating the text at the end?', ['Because texts can’t hold negative numbers', 'Each step is then O(1), and you calculate nothing twice', 'Because the recursion would be much deeper with a text'], 1, 'Many texts share the same beginning, and the calls share its total.']],
  practice: [[494, 'Target Sum', 'target-sum', 'Medium'], [241, 'Different Ways to Add Parentheses', 'different-ways-to-add-parentheses', 'Medium'], [679, '24 Game', '24-game', 'Hard']],
},
{
  id: 'three-rows-of-lamps', emoji: '👑', name: 'Three rows of lamps', group: 'Carry the right things',
  signal: 'Queens, or anything that blocks lines', lc: [52, 'N-Queens II', 'n-queens-ii', 'Hard'],
  idea: ['You know N-Queens with three sets: columns and two kinds of diagonals. Here’s the fast version. Each set becomes **one number**, and each bit is a lamp: on means “blocked in this row”.',
    'Now the magic. You go down one row, and what happens to a diagonal? It moves **one step to the side**. So shift one number to the left, and the other one to the right. That’s the whole geometry.',
    'Put the three numbers together with `|`, and turn that around: these are the free seats. `free & -free` picks the lowest lamp. And you need **no undo**, because each call gets its own new numbers.'],
  choice: 'A free seat in this row, from right to left.', stop: 'When no seat is free.', why: 'A queen above can only hit this row in three places: straight down, and once on each side.', cost: 'O(n!) time at worst, but every step is just a few bit operations. O(n) space.',
  problem: 'In how many ways can `n` queens stand on an `n × n` board, so that no queen attacks another? Here: `n = 4`.',
  trap: 'Shifting to the left makes the number longer than the board. That’s why you need `full &` to cut it off.',
  code: `def totalNQueens(n):
    full = (1 << n) - 1¤init
    def place(cols, left, right):
        if cols == full:¤full
            return 1¤full
        count = 0
        free = full & ~(cols | left | right)¤free
        while free:
            seat = free & -free¤seat
            free -= seat¤seat
            count += place(cols | seat,
                           (left | seat) << 1,
                           (right | seat) >> 1)
        return count¤none
    return place(0, 0, 0)¤done`, jump: 'Next queen ⏭',
  run(add) {
    const n = 4, full = 15, Q = []; let count = 0, first = null; const bit = x => (x & 15).toString(2).padStart(4, '0');
    const view = (free = 0, win) => { const q = win || Q; return grid(range(0, 3).map(r => range(0, 3).map(c => q[r] === c ? '👑' : '')), (r, c) => win ? q[r] === c ? 'hit' : '' : q[r] === c ? r === Q.length - 1 ? 'now' : 'a' : r === Q.length ? free >> (3 - c) & 1 ? 'b' : 'off' : r < Q.length ? '' : 'ghost') + facts({ Solutions: count || '0' }); };
    const m = (c, l, r) => panel('💡', 'Blocked in the next row', chips([['columns', bit(c)], ['↙', bit(l)], ['↘', bit(r)]])) + panel('🪑', 'Free seats', chips([['free', bit(full & ~(c | l | r))]]));
    add('init', 'All lamps are off, so all four seats in the first row are free.', view(15), m(0, 0, 0));
    const place = (c, l, r) => {
      if (c === full) { count++; first ||= [...Q]; add('full', `All four columns are used. That’s **solution ${count}**!`, view(0, Q), m(c, l, r), { g: 1 }); return; }
      let free = full & ~(c | l | r);
      if (!free) { add('none', `All lamps are on in row ${Q.length + 1}. **No seat is free**, so go back.`, view(0), m(c, l, r)); return; }
      while (free) {
        const s = free & -free; free -= s; Q.push(3 - Math.log2(s)); const C = c | s, L = (l | s) << 1, R = (r | s) >> 1;
        add('seat', `Row ${Q.length}: take ${Q.length === 1 ? 'seat' : 'the free seat'} **${bit(s)}**.${Q.length === 1 && s === 1 ? ' For the next row, ↙ moves one to the left, and ↘ falls off the board.' : ''}`, view(full & ~(C | L | R)), m(C, L, R), { g: 1 }); place(C, L, R); Q.pop();
      }
    };
    place(0, 0, 0); add('done', `**${count}** solutions. The second one is the mirror image of the first. 🎉`, view(0, first), m(0, 0, 0), { win: 1 });
    return count;
  }, expect: 2,
  quiz: [['`free` is 1100 in binary. What’s `free & -free`?', ['1000', '1100', '0100'], 2, 'It’s always the lowest bit that’s on.'],
    ['Why is there no undo in this code?', ['The numbers are passed on as new values', 'Each queen stays where it is until the end', 'Python cleans up bit masks by itself'], 0, 'The caller still has its old numbers. Nothing was changed in place.']],
  practice: [[51, 'N-Queens', 'n-queens', 'Hard'], [1222, 'Queens That Can Attack the King', 'queens-that-can-attack-the-king', 'Medium'], [1001, 'Grid Illumination', 'grid-illumination', 'Hard']],
},
{
  id: 'a-word-is-a-number', emoji: '💡', name: 'A word is a number', group: 'Carry the right things',
  signal: 'Pick words that share no letter', lc: [1239, 'Maximum Length of a Concatenated String with Unique Characters', 'maximum-length-of-a-concatenated-string-with-unique-characters', 'Medium'],
  idea: ['Does this word clash with the ones I already have? With sets, you compare letter by letter. With bits, it’s **one operation**. Give each letter of the alphabet a lamp, and a word becomes a number: one lamp for each of its letters.',
    'Two words share a letter if `a & b` isn’t 0. Two words together are `a | b`. And the length is simply the number of lamps that are on.',
    'And you don’t even need recursion. Keep a **list of all good combinations**, starting with the empty one. For each new word, go through the list. If it fits, add the bigger combination at the end.'],
  choice: 'Take the word into a combination, or leave it.', stop: 'If a lamp would have to be on twice.', why: 'After each word, the list holds every good combination of the words so far.', cost: 'O(2ⁿ) combinations at worst, and one bit operation for each check.',
  problem: 'Join some of the words so that no letter appears twice. How long can the result be? Here: `see, cha, r, act, ers`.',
  trap: 'A word like **see** already clashes with itself. The lamps hide that, so compare the number of lamps with the length of the word.',
  code: `def maxLength(arr):
    masks = [0]¤init
    for word in arr:
        mask = 0
        for letter in word:¤lamps
            mask |= 1 << ord(letter) - ord('a')¤lamps
        if mask.bit_count() < len(word):¤twice
            continue¤twice
        for earlier in masks[:]:
            if earlier & mask:¤clash
                continue¤clash
            masks.append(earlier | mask)¤join
    return max(mask.bit_count() for mask in masks)¤done`, jump: 'Next word ⏭',
  run(add) {
    const W = ['see', 'cha', 'r', 'act', 'ers'], AB = [...'acehrst'], masks = ['']; let best = 0;
    const view = (w, old = '', c = 'b') => row(AB.map(x => x), { label: 'One lamp for each letter', cls: i => { const a = old.includes(AB[i]), b = w.includes(AB[i]); return a && b ? 'bad' : a ? 'a' : b ? c : ''; } }) + facts({ Longest: best || '0' });
    const m = (hot = -1) => panel('💡', 'Good combinations', chips(masks.map((x, i) => [x || '∅', undefined, i === hot ? 'put' : ''])));
    add('init', 'At the beginning, there’s one combination: **nothing**, with all the lamps off.', view(''), m());
    for (const w of W) {
      if (new Set(w).size < w.length) { add('twice', `**${w}** has three letters, but only two lamps go on. The e is in it twice, so it’s useless.`, view(w, '', 'off'), m(), { g: 1 }); continue; }
      const n = masks.length, bad = [], good = []; for (let i = 0; i < n; i++) ([...w].some(c => masks[i].includes(c)) ? bad : good).push(masks[i]);
      if (n > 2) add('clash', `**${w}** shares a letter with ${list(bad)}. Lamp by lamp, that’s one \`&\`.`, view(w, bad[0]), m());
      for (const o of good) { masks.push(o + w); best = Math.max(best, (o + w).length); }
      const big = good.reduce((a, b) => b.length > a.length ? b : a, ''); add('join', `**${w}** fits with ${list(good.map(g => g || 'nothing'))}. So we get ${list(good.map(g => g + w))}.`, view(w, big), m(masks.length - 1), { g: 1 });
    }
    const top = masks.filter(x => x.length === best); add('done', `The longest one has **${best}** letters: ${top.join(' or ')}. 🎉`, view('', top[0]).replaceAll('cell a', 'cell hit'), m(masks.indexOf(top[0])), { win: 1 });
    return best;
  }, expect: 6,
  quiz: [['`a & b` is 0. What does that mean for the two words?', ['They are equal', 'They have no letter in common', 'At least one of them is empty'], 1, 'No lamp is on in both numbers.'],
    ['Why does the loop run over a **copy**, `masks[:]`?', ['A copy is faster to read than the original', 'Because the masks would be sorted otherwise', 'The list grows while the loop is running'], 2, 'The new ones would be visited, too. They’d clash here, but it’s wasted work.']],
  practice: [[318, 'Maximum Product of Word Lengths', 'maximum-product-of-word-lengths', 'Medium'], [2002, 'Maximum Product of the Length of Two Palindromic Subsequences', 'maximum-product-of-the-length-of-two-palindromic-subsequences', 'Medium'], [1178, 'Number of Valid Words for Each Puzzle', 'number-of-valid-words-for-each-puzzle', 'Hard']],
},
{
  id: 'every-step-counts', emoji: '🚶', name: 'Every step counts', group: 'Carry the right things',
  signal: 'Visit every cell exactly once', lc: [980, 'Unique Paths III', 'unique-paths-iii', 'Hard'],
  idea: ['A walk must use **every** free cell once. How do you check that at the end? You could look at the whole grid again. But that costs time for every single path.',
    'Instead, count once at the very start: how many cells must I step on? Then carry this number with you, and make it **one smaller with each step**. When you reach the exit, one look is enough: is there anything left?',
    'This works in many searches. Don’t ask “is everything done?” at the end. Carry a small number that already **knows the answer**: letters to match, colors to use, or open parentheses.'],
  choice: 'One of the four neighbors.', stop: 'At walls and visited cells. And always at the exit.', why: 'You can’t step on a cell twice, so the right number of steps means that you’ve seen every cell.', cost: 'O(3ⁿ) for n cells, because you never go straight back.',
  problem: 'Walk from the start to the exit, and step on every free cell exactly once. How many ways are there? Here: a 3 × 3 grid with one wall.',
  trap: 'Reaching the exit too early ends the path. You can’t walk over the exit and come back later.',
  code: `def uniquePathsIII(grid):
    rows, cols = len(grid), len(grid[0])
    cells = [(row, col) for row in range(rows)
             for col in range(cols)]
    free = sum(grid[row][col] != -1 for row, col in cells)¤init
    def walk(row, col, steps_left):
        inside = 0 <= row < rows and 0 <= col < cols
        if not inside or grid[row][col] == -1:
            return 0
        if grid[row][col] == 2:¤exit
            return int(steps_left == 1)¤exit
        here = grid[row][col]¤step
        grid[row][col] = -1¤step
        ways = (walk(row, col + 1, steps_left - 1)
                + walk(row + 1, col, steps_left - 1)
                + walk(row, col - 1, steps_left - 1)
                + walk(row - 1, col, steps_left - 1))
        grid[row][col] = here¤back
        return ways
    row, col = next((row, col) for row, col in cells
                    if grid[row][col] == 1)
    return walk(row, col, free)¤done`, jump: 'Next exit ⏭',
  run(add) {
    const G = [[0, 1, -1], [0, 2, 0], [0, 0, 0]], g = G.map(r => [...r]), path = [], D = [[0, 1], [1, 0], [0, -1], [-1, 0]]; let ways = 0, win = null, undo = 0;
    const icon = v => v === -1 ? '🧱' : v === 2 ? '🚪' : '';
    const view = (w, bad) => { const p = w || path; return grid(G.map((r, i) => r.map((v, j) => { const k = p.indexOf(i * 3 + j); return v < 0 || v === 2 ? icon(v) : k >= 0 ? k + 1 : ''; })), (i, j) => { const k = p.indexOf(i * 3 + j); return G[i][j] < 0 ? 'dim' : k < 0 ? '' : w ? 'hit' : k === p.length - 1 ? bad ? 'bad' : 'now' : 'a'; }) + facts({ Ways: ways || '0' }); };
    const m = left => panel('🚶', 'In your bag', chips([['cells still to see', left]]));
    add('init', 'Eight cells aren’t walls, counting the start and the exit. So we carry an **8**.', view(), m(8));
    const back = left => { if (undo) add('back', `No other way from there. Go back **${s1(undo, 'step')}**.`, view(), m(left)); undo = 0; };
    const walk = (r, c, left) => {
      const v = g[r]?.[c]; if (v === undefined || v === -1) return; if (undo) back(left);
      path.push(r * 3 + c);
      if (v === 2) { const ok = left === 1; if (ok) { ways++; win = [...path]; } add('exit', ok ? 'The exit, and only the exit itself was missing. **This one counts**!' : `The exit, but ${left - 1} cells are missing. That was **too early**.`, view(null, !ok), m(left - 1), { g: 1 }); path.pop(); return; }
      g[r][c] = -1; add('step', path.length === 1 ? 'Stand on the start. That’s one cell less.' : `Step ${path.length}. There ${left - 1 === 1 ? 'is' : 'are'} still **${left - 1}** to see.`, view(), m(left - 1));
      for (const [a, b] of D) walk(r + a, c + b, left - 1);
      g[r][c] = v; path.pop(); undo++;
    };
    walk(0, 1, 8); add('done', `There’s exactly **${ways}** way. Three times we were at the exit too early, and one look at the number was enough. 🎉`, view(win), m(0), { win: 1 });
    return ways;
  }, expect: 1,
  quiz: [['Why can’t the number be right if you missed a cell?', ['You’d have to step on another cell twice, and you can’t', 'The exit is closed until every cell has been visited', 'The search always tries the longest path first'], 0, 'With the right number of different cells, none of them can be missing.'],
    ['Which walk can you cut even **before** the exit?', ['One that has just turned to the left', 'One that has cut off a free cell completely', 'One that has already taken more than half of the steps'], 1, 'A cell without any free neighbor can never be reached. That’s an extra check for large grids.']],
  practice: [[63, 'Unique Paths II', 'unique-paths-ii', 'Medium'], [847, 'Shortest Path Visiting All Nodes', 'shortest-path-visiting-all-nodes', 'Hard'], [2664, 'The Knight’s Tour', 'the-knights-tour', 'Medium', 1]],
},
// ------------------------------------------------------------------ beyond brute force
{
  id: 'same-leftovers', emoji: '🛒', name: 'Same leftovers, same answer', group: 'When trying everything is too slow',
  signal: 'Different orders lead to the same place', lc: [638, 'Shopping Offers', 'shopping-offers', 'Medium'],
  idea: ['You buy offer P and then offer Q. Or first Q and then P. In both cases, you still need the **same things** afterward. So why calculate the rest twice?',
    'Here’s the question that turns backtracking into something fast: **does the past matter?** If the rest only depends on what’s left, and not on how you got there, then remember the answer for each “what’s left”.',
    'In Python, that’s one line: `@cache`. But the arguments must be things that can’t change, so use a tuple and not a list. And the function has to **return** its answer, instead of collecting it in a list outside.'],
  choice: 'One of the offers, or everything at the normal price.', stop: 'If an offer has more than you need.', why: 'The price of the rest is the same, no matter which way you came.', cost: 'One calculation for each possible rest. That’s at most 11⁶ here, and usually very few.',
  problem: 'What’s the lowest price for exactly the things you need? Here: 3 apples and 2 pears. An apple costs 3, and a pear costs 4. Offer P: one of each for 6. Offer Q: two apples for 4.',
  trap: 'Never put the money you’ve **already spent** into the arguments. Then every way looks different, and nothing is ever remembered.',
  code: `def shoppingOffers(price, special, needs):
    @cache¤known
    def cheapest(needed):
        best = sum(count * each¤alone
                   for count, each in zip(needed, price))¤alone
        for *pack, cost in special:
            still_needed = tuple(
                count - packed
                for count, packed in zip(needed, pack))
            if min(still_needed) < 0:
                continue
            best = min(best, cost + cheapest(still_needed))¤offer
        return best¤keep
    return cheapest(tuple(needs))¤done`, jump: 'Next answer ⏭',
  run(add) {
    const O = [['P', 1, 1, 6], ['Q', 2, 0, 4]], M = {}, g = grow(add), root = g.node('3,2'); let calls = 0; g.sub[root] = '?';
    const m = hot => panel('🧾', 'Known prices', chips(Object.entries(M).map(([k, v]) => [k, v, k === hot ? 'got' : ''])));
    const words = (a, b) => [a && s1(a, 'apple'), b && s1(b, 'pear')].filter(Boolean).join(' and ');
    const go = (a, b, i) => {
      const key = `${a},${b}`, alone = 3 * a + 4 * b; let best = alone, how = 'the normal price'; calls++;
      const can = O.filter(o => a >= o[1] && b >= o[2]); g.say('alone', `${i ? 'We still need' : 'We need'} **${words(a, b)}**. The normal price is ${alone}.${can.length ? '' : ' No offer fits, so that’s it.'}`, i, { mem: m() });
      for (const [n, x, y, cost] of can) {
        const A = a - x, B = b - y, k = `${A},${B}`, j = g.node(k, i); let rest = M[k]; g.sub[j] = '?';
        if (rest !== undefined) { g.st[j] = 'hit'; g.sub[j] = rest; g.say('known', `Offer ${n} for ${cost}. ${words(A, B)} left? **We know that already**: ${rest}. The other way led to the same place.`, j, { mem: m(k), g: 1 }); }
        else { g.say('offer', `Take offer **${n}** for ${cost}. What does the rest cost?`, j, { mem: m() }); rest = go(A, B, j); }
        if (cost + rest < best) { best = cost + rest; how = `offer ${n}`; }
      }
      M[key] = best; g.sub[i] = best; if (i) g.st[i] = 'dim'; if (can.length && i) g.say('keep', `The best price for ${words(a, b)} is **${best}**, with ${how}. Remember it.`, i, { mem: m(key), g: 1 }); return best;
    };
    const r = go(3, 2, root); g.st[root] = 'hit'; g.say('done', `The lowest price is **${r}**: P and Q, and one pear alone. In which order? It doesn’t matter! 🎉`, root, { mem: m('3,2'), win: 1 }); g.end();
    return r;
  }, expect: 14,
  quiz: [['Which search can use `@cache` like this?', ['Print all the different ways to pay a bill', 'Find the longest path that never visits a cell twice', 'Count the ways to pay a bill with some coins'], 2, 'The count only depends on the money that’s left. For the path, the visited cells matter, too.'],
    ['Your function gets the list `path` as an argument. Why does `@cache` fail?', ['A list can change, so it can’t be a key', 'The recursion is too deep for a list', 'It works, but only for short lists'], 0, 'And even as a tuple, it wouldn’t help: every path is different, so nothing repeats.']],
  practice: [[322, 'Coin Change', 'coin-change', 'Medium'], [526, 'Beautiful Arrangement', 'beautiful-arrangement', 'Medium'], [691, 'Stickers to Spell Word', 'stickers-to-spell-word', 'Hard']],
},
{
  id: 'make-them-lose', emoji: '🃏', name: 'Leave your friend in trouble', group: 'When trying everything is too slow',
  signal: 'Two players, and both play perfectly', lc: [464, 'Can I Win', 'can-i-win', 'Medium'],
  idea: ['Two people play, and both are clever. How do you write that? You don’t need two functions. You need **one sentence**: I win if I can make a move after which **you lose**.',
    'The same function answers for both players, because it always speaks for the person whose turn it is. So it calls itself with a `not`: if **not** `wins` after my move, I win.',
    'If every move leads to a win for the other one, then you lose. And because the same cards can be used up in different orders, remember the result. All the used cards fit into **one number**: a lamp for each card.'],
  choice: 'One card that’s still on the table.', stop: 'As soon as one move wins. You don’t need a second one.', why: 'If your friend loses in some position, you want to put them there.', cost: 'O(2ⁿ · n): one result for each set of used cards.',
  problem: 'Two players take cards from 1 to `n` in turns, and each card can be used once. Whoever makes the sum reach the goal wins. Does the first player win? Here: cards 1 to 4, and the goal is 7.',
  trap: 'If all cards together don’t reach the goal, nobody can win. Check that **before** the search.',
  code: `def canIWin(n, goal):
    if n * (n + 1) // 2 < goal:¤init
        return False¤init
    @cache¤known
    def wins(used, need):
        for num in range(1, n + 1):
            if used >> num & 1:
                continue
            if num >= need:¤reach
                return True¤reach
            if not wins(used | 1 << num, need - num):¤move
                return True¤win
        return False¤lose
    return wins(0, goal)¤done`, jump: 'Next result ⏭',
  run(add) {
    const M = {}, G = grow(add), g = { ...G, say: (t, n, i, o) => G.say(t, n, i, { below: '<p class="lab">Green: a good move. Red: a bad one.</p>', ...o }) }, root = g.node('•'), who = ['You', 'Your friend'], poss = ['you', 'your friend'];
    const cards = k => k ? [...k].join(', ') : 'none', m = hot => panel('🃏', 'Used cards, and who’s next', chips(Object.entries(M).map(([k, v]) => [k || '∅', v ? 'wins' : 'loses', k === hot ? 'got' : ''])));
    g.say('init', 'Cards 1 to 4, and the goal is **7**. All of them together are 10, so somebody will win. You start.', root, { mem: m() });
    const wins = (used, need, p, t) => {
      for (let x = 1; x < 5; x++) {
        if (used.includes(x)) continue; const verb = t ? 'takes' : 'take', other = 1 - t;
        if (x >= need) { const j = g.node(x, p, 'hit'); g.say('reach', `${who[t]} ${verb} the **${x}** and ${t ? 'reaches' : 'reach'} the goal. So with the cards ${cards(used)} used, the one who’s next **wins**.`, j, { mem: m() }); return true; }
        const k = [...used + x].sort().join(''), j = g.node(x, p); let r = M[k];
        if (r !== undefined) { g.st[j] = r ? 'bad' : 'hit'; g.say('known', `${who[t]} ${verb} the **${x}**. Used cards ${cards(k)}? **We know that**: the one who’s next ${r ? 'wins' : 'loses'}.`, j, { mem: m(k), g: 1 }); }
        else { g.say('move', `${who[t]} ${verb} the **${x}**. Now ${poss[other]} ${other ? 'needs' : 'need'} ${need - x} more to the goal.`, j, { mem: m() }); r = M[k] = wins(k, need - x, j, other); g.st[j] = r ? 'bad' : 'hit'; }
        if (!r) { g.say('win', `After the ${x}, ${poss[other]} can’t win. So it’s a **winning move** for ${poss[t]}.`, p, { mem: m(k), g: 1 }); return true; }
      }
      g.say('lose', `${who[t]} ${t ? 'has' : 'have'} tried everything after ${cards(used)}, and it’s always the other one who wins. ${who[t]} **${t ? 'loses' : 'lose'}** here.`, p, { mem: m(), g: 1 }); return false;
    };
    const r = wins('', 7, root, 0); g.st[root] = 'hit'; g.say('done', '**Yes**, you win if you start with the 1. The other first moves don’t matter anymore. 🎉', root, { mem: m(), win: 1 }); g.end();
    return r;
  }, expect: true,
  quiz: [['When does a player lose?', ['If at least one move is bad for them', 'If the number of cards that are left is even', 'If every move lets the other one win'], 2, 'One single way out is enough to win.'],
    ['Why isn’t `need` important for the memory?', ['It’s always smaller than the largest card', 'It follows from the used cards', 'It changes too often to be remembered'], 1, 'The same cards have the same sum, so the rest is always the same.']],
  practice: [[486, 'Predict the Winner', 'predict-the-winner', 'Medium'], [1406, 'Stone Game III', 'stone-game-iii', 'Hard'], [913, 'Cat and Mouse', 'cat-and-mouse', 'Hard'], [294, 'Flip Game II', 'flip-game-ii', 'Medium', 1]],
},
{
  id: 'remember-the-endings', emoji: '📖', name: 'Remember the endings', group: 'When trying everything is too slow',
  signal: 'Return all sentences, not just a yes', lc: [140, 'Word Break II', 'word-break-ii', 'Hard'],
  idea: ['You must return **all** sentences, so there may be very many. Is remembering useless then? No. Many sentences have the same ending, and the endings only depend on **where you are** in the string.',
    'So turn the function around. It doesn’t carry the beginning anymore. It asks: “What are all the possible **endings from position i**?” That’s a list, and you can keep it.',
    'To build it, take a word that fits here, and put it in front of every ending behind it. The best part: a dead end has an **empty list**. It’s remembered, too, and you never walk into it again.'],
  choice: 'A word that starts here.', stop: 'At the end of the string: one ending, the empty one.', why: 'What comes after position i doesn’t care about the words before it.', cost: 'O(n²) pieces to check, plus the size of all the sentences.',
  problem: 'Put spaces into the string so that every piece is in the dictionary. Return all sentences. Here: `catsanddog` with `cat, cats, and, sand, dog`.',
  trap: 'At the end, return `[\'\']` and not `[]`. An empty list means “there’s no way”, and then everything disappears.',
  code: `def wordBreak(s, wordDict):
    words = set(wordDict)
    @cache¤known
    def endings(start):
        if start == len(s):¤end
            return ['']¤end
        sentences = []
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word not in words:
                continue
            for rest in endings(end):¤word
                sentences.append((word + ' ' + rest).strip())¤join
        return sentences¤keep
    return endings(0)¤done`, jump: 'Next ending ⏭',
  run(add) {
    const s = 'catsanddog', W = ['cat', 'cats', 'and', 'sand', 'dog'], M = {}, path = [];
    const view = (at, hot = '') => row([...s], { label: 'The string', cls: i => i === at ? 'now' : path.some(([a, b]) => i >= a && i <= b) ? 'a' : '', names: range(0, 9), bars: [...path.map(([a, b], i) => [a, b, 'a', s.slice(a, b + 1)]), ...(hot === '' ? [] : [[hot, 9, 'hit', 'known']])], room: 1 });
    const m = hot => panel('📖', 'Endings from each position', chips(Object.entries(M).map(([k, v]) => [k, v.join(' | ') || '(end)', +k === hot ? 'got' : ''])));
    add('word', 'Which words fit at position 0? There are two, **cat** and **cats**. Start with the short one.', view(0), m());
    const go = i => {
      if (i === 10) { M[i] = ['']; add('end', 'The string is used up. There’s exactly one ending from here: the **empty** one.', view(-1), m(i)); return M[i]; }
      const out = [];
      for (let j = i + 1; j <= 10; j++) {
        const w = s.slice(i, j); if (!W.includes(w)) continue; path.push([i, j - 1]);
        if (M[j]) { add('known', `**${w}** fits, and it leads to position ${j}. We already have the endings from there: **${M[j].join(', ')}**.`, view(-1, j), m(j), { g: 1 }); }
        else { add('word', `**${w}** fits. So what are the endings from position ${j}?`, view(j), m()); go(j); }
        for (const r of M[j]) out.push((w + ' ' + r).trim()); path.pop();
      }
      M[i] = out; if (i) add('keep', `All endings from position ${i}: **${out.join(', ')}**. Remember that.`, view(i), m(i), { g: 1 }); return out;
    };
    const r = go(0); add('done', `**${r.length}** sentences, and the dog was only looked up once. 🎉`, view(-1), m(0), { win: 1 });
    return r;
  }, expect: ['cat sand dog', 'cats and dog'],
  quiz: [['`endings(5)` returns an empty list. What does that say?', ['The string is finished at position 5', 'There’s no way to go on from position 5', 'Position 5 hasn’t been looked at yet'], 1, 'That’s a dead end, and now we know it forever.'],
    ['Why does the function return endings, and not beginnings?', ['Endings are shorter, so they need less memory', 'Python can only cache lists of endings', 'The beginning is different for each way, the endings aren’t'], 2, 'Only what doesn’t depend on the past can be used again.']],
  practice: [[139, 'Word Break', 'word-break', 'Medium'], [472, 'Concatenated Words', 'concatenated-words', 'Hard'], [2707, 'Extra Characters in a String', 'extra-characters-in-a-string', 'Medium']],
},
{
  id: 'meet-in-the-middle', emoji: '🤝', name: 'Meet in the middle', group: 'When trying everything is too slow',
  signal: 'All subsets, and n is about 40', lc: [1755, 'Closest Subsequence Sum', 'closest-subsequence-sum', 'Hard'],
  idea: ['With 40 numbers, there are 2⁴⁰ subsets. That’s a **trillion**, so forget it. But 2²⁰ is only a million, and that’s easy. So cut the array in half!',
    'Each half has a million sums. Every subset of the whole array is **one sum from the left plus one from the right**. All that’s missing is a fast way to find the best pair.',
    'And you know that from the Two Pointers chapter. Sort both lists. Start with the smallest on the left and the largest on the right. Is the sum too small? Move on the left. Too large? Move on the right.'],
  choice: 'For each half: take the number, or leave it.', stop: 'When one of the two pointers has reached the end.', why: 'Each subset splits into a left part and a right part, and we have all of both.', cost: 'O(2^(n/2) · n) instead of O(2ⁿ).',
  problem: 'Pick any numbers, also none, so that their sum is as close to the goal as possible. How far away is it? Here: `[7, -9, 15, -2]` with goal −5.',
  trap: 'Look at the limits first. When `n` is between 30 and 45, it’s nearly always this trick. If `n` is 20, you don’t need it.',
  code: `def minAbsDifference(nums, goal):
    def all_sums(part):
        totals = [0]
        for num in part:¤sums
            totals += [total + num for total in totals]¤sums
        return sorted(totals)¤sort
    half = len(nums) // 2¤init
    left = all_sums(nums[:half])¤init
    right = all_sums(nums[half:])¤init
    i, j, best = 0, len(right) - 1, inf
    while i < len(left) and j >= 0:
        total = left[i] + right[j]
        best = min(best, abs(total - goal))¤look
        if total < goal:¤low
            i += 1¤low
        else:¤high
            j -= 1¤high
    return best¤done`, jump: 'Next pair ⏭',
  run(add) {
    const N = [7, -9, 15, -2], goal = -5, sums = p => p.reduce((o, x) => [...o, ...o.map(s => s + x)], [0]), A = sums(N.slice(0, 2)), B = sums(N.slice(2)); let i = -1, j = 9, best = Infinity, hit = [];
    const arr = h => row(N.map(num), { label: 'The array', cls: k => k < 2 ? 'a' : 'b' }), P = c => ({ cls: k => k === c ? 'now' : '' });
    const view = (a, b, win) => arr() + row(a ? a.map(num) : Array(4).fill(''), { label: 'Sums of the left half', cls: k => !a ? 'ghost' : win ? k === hit[0] ? 'hit' : '' : k === i ? 'now' : k < i ? 'dim' : '' }) + row(b ? b.map(num) : Array(4).fill(''), { label: 'Sums of the right half', cls: k => !b ? 'ghost' : win ? k === hit[1] ? 'hit' : '' : k === j ? 'now' : k > j && j < 9 ? 'dim' : '' }) + facts({ Goal: num(goal), 'Closest distance': best < 99 ? best : '–' });
    add('init', 'Four numbers have 16 subsets. We cut the array in half, so each half has only **4**.', view(), '');
    add('sums', 'All sums of the left half: nothing, the 7, the −9, or both.', view(A), '');
    add('sums', 'And the same for the right half.', view(A, B), '');
    A.sort((x, y) => x - y); B.sort((x, y) => x - y); i = 0; j = 3; add('sort', 'Sort both. Start with the **smallest** on the left and the **largest** on the right.', view(A, B), '', { g: 1 });
    while (i < 4 && j >= 0) {
      const t = A[i] + B[j], d = Math.abs(t - goal), rec = d < best; if (rec) { best = d; hit = [i, j]; }
      const low = t < goal, eq = `${num(A[i])} + ${B[j] < 0 ? `(${num(B[j])})` : B[j]} = **${num(t)}**`; add('look', `${eq}. The distance to ${num(goal)} is ${d}${rec ? ', the closest so far' : ''}.`, view(A, B), '', { g: 1 });
      const was = low ? i : j; if (low) i++; else j--;
      if (i < 4 && j >= 0) add(low ? 'low' : 'high', low ? 'Too small. Take a **larger** one on the left.' : 'Too large. Take a **smaller** one on the right.', view(A, B), '');
    }
    add('done', `The best pair is ${num(A[hit[0]])} and ${num(B[hit[1]])}, so the closest distance is **${best}**. 🎉`, view(A, B, 1), '', { win: 1 });
    return best;
  }, expect: 1,
  quiz: [['`n = 36`: about how many sums does each half have?', ['36 × 36, so about 1,300', '2³⁶ / 2, so about 34 billion', '2¹⁸, so about 262,000'], 2, 'Half of the numbers means the **square root** of the subsets, not half of them.'],
    ['How do you find an **exact** sum without two pointers?', ['Put one side into a set, and look up what’s missing', 'Try all the pairs, because the lists are short', 'Sort the whole array first, and use a binary search'], 0, 'Like Two Sum. For the closest sum, you need the sorted order.']],
  practice: [[2035, 'Partition Array Into Two Arrays to Minimize Sum Difference', 'partition-array-into-two-arrays-to-minimize-sum-difference', 'Hard'], [805, 'Split Array With Same Average', 'split-array-with-same-average', 'Hard'], [454, '4Sum II', '4sum-ii', 'Medium']],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[78, 'Subsets', 'subsets', 'Medium'], 'For every number: take it, or leave it. That’s 2ⁿ leaves.'],
  [[39, 'Combination Sum', 'combination-sum', 'Medium'], 'You may use a number again, so the next call starts at `i`, and not at `i + 1`.'],
  [[40, 'Combination Sum II', 'combination-sum-ii', 'Medium'], 'Sort, and skip an equal number on the same floor: `i > start`.'],
  [[46, 'Permutations', 'permutations', 'Medium'], 'For every place, try all numbers that aren’t used yet.'],
  [[90, 'Subsets II', 'subsets-ii', 'Medium'], 'Subsets with twins. The same skip as in Combination Sum II.'],
  [[22, 'Generate Parentheses', 'generate-parentheses', 'Medium'], 'Add an open bracket while you have some left, and a closing one only if it has a partner.'],
  [[79, 'Word Search', 'word-search', 'Medium'], 'Mark the cell, look at four neighbors, and unmark it.'],
  [[131, 'Palindrome Partitioning', 'palindrome-partitioning', 'Medium'], 'Cut off a piece that’s a palindrome, and go on with the rest.'],
  [[17, 'Letter Combinations of a Phone Number', 'letter-combinations-of-a-phone-number', 'Medium'], 'One floor for each digit, and one branch for each letter.'],
  [[51, 'N-Queens', 'n-queens', 'Hard'], 'One queen per row. Remember columns and both kinds of diagonals.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
