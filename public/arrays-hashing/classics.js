// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
217: { under: 'first-sighting', emoji: '👯', test: 'containsDuplicate([4, 1, 7, 1])', cost: 'O(n) time and O(n) memory.',
  ask: 'You get a list of numbers. Does any number appear at least twice?',
  idea: ['Comparing every number with every other one takes n² steps. But you don’t need to compare. You only need to **remember what you’ve seen**.', 'A **set** answers “have I seen this?” in one step. So walk through the list once. If the number is already in the set, you’re done. Otherwise, put it in.'],
  code: `def containsDuplicate(nums):
    seen = set()¤init
    for num in nums:
        if num in seen:¤look!
            return True¤look
        seen.add(num)¤add
    return False`,
  run(s) { const A = [4, 1, 7, 1], S = []; s('init', 'We start with an empty set.', row(A), chips('Seen', S));
    for (const [i, x] of A.entries()) { if (S.includes(x)) { s('look', `**${x}** is already in the set. We’ve found a duplicate! 🎉`, row(A, { is: { bad: [A.indexOf(x), i] } }), chips('Seen', S, { is: { bad: S.indexOf(x) } })); return true; } S.push(x); s('add', `**${x}** is new. Put it in the set.`, row(A, { is: { now: i, dim: j => j < i } }), chips('Seen', S, { is: { now: S.length - 1 } })); } } },
242: { under: 'same-key', emoji: '🔤', test: 'isAnagram("tea", "eat")', cost: 'O(n) time. The table has at most 26 letters.',
  ask: 'Do two words have exactly the same letters, only in a different order?',
  idea: ['The order doesn’t matter, so forget it. Only one thing counts: **how often** each letter appears.', 'Count up for the first word and down for the second one. If they’re anagrams, everything cancels out, and **all the counts are 0**.'],
  code: `def isAnagram(s, t):
    if len(s) != len(t):¤init
        return False¤init
    count = defaultdict(int)¤init
    for letter in s:
        count[letter] += 1¤up
    for letter in t:
        count[letter] -= 1¤down!
    return all(left == 0 for left in count.values())¤done`,
  run(s) { const a = [...'tea'], b = [...'eat'], C = {}, v = (i, j) => [row(a, { label: 'First word', is: { now: i } }), row(b, { label: 'Second word', is: { now: j } }), chips('Counts', Object.entries(C))]; s('init', 'Both words have three letters, so they could be anagrams.', ...v());
    a.forEach((c, i) => { C[c] = (C[c] || 0) + 1; s('up', `**${c}** in the first word: count up to ${C[c]}.`, ...v(i)); }); b.forEach((c, i) => { C[c]--; s('down', `**${c}** in the second word: count down to ${C[c]}.`, ...v(-1, i)); }); s('done', 'All the counts are 0, so it’s an anagram. 🎉', ...v()); return true; } },
1: { under: 'prefix-map', emoji: '🤝', test: 'twoSum([3, 8, 2, 7], 9)', cost: 'O(n) time and O(n) memory.',
  ask: 'Find two numbers that add up to the target, and return their positions. There’s exactly one solution.',
  idea: ['If you’re looking at 7 and the target is 9, you know exactly who’s missing: the **2**. So don’t search for a pair. Search for **one partner**.', 'Remember each number that you pass, together with its position. Then you can look up the partner in one step.'],
  trap: 'Look first, and only then store the number. Otherwise, a number could be its own partner.',
  code: `def twoSum(nums, target):
    index_of = {}¤init
    for i, num in enumerate(nums):
        needed = target - num¤look
        if needed in index_of:¤look!
            return [index_of[needed], i]¤look
        index_of[num] = i¤add`,
  run(s) { const A = [3, 8, 2, 7], T = 9, M = []; s('init', 'The target is **9**. We haven’t passed any numbers yet.', row(A, { names: true }), chips('Number → position', M));
    for (const [i, x] of A.entries()) { const k = M.findIndex(m => m[0] === T - x); if (k >= 0) { s('look', `**${x}** needs ${T} − ${x} = **${T - x}**. We passed that one at position ${M[k][1]}! 🎉`, row(A, { names: true, is: { hit: [M[k][1], i] } }), chips('Number → position', M, { is: { hit: k } })); return [M[k][1], i]; } M.push([x, i]); s('add', `**${x}** needs ${T} − ${x} = ${T - x}. That one hasn’t come yet, so store ${x}.`, row(A, { names: true, is: { now: i, dim: j => j < i } }), chips('Number → position', M, { is: { now: M.length - 1 } })); } } },
49: { under: 'same-key', emoji: '🗂️', test: 'groupAnagrams(["eat", "tan", "tea", "ant", "bat"])', cost: 'O(n · k log k) for n words with k letters.',
  ask: 'Put the words that are anagrams of each other into the same group.',
  idea: ['You need a **name for each group** that all its members can calculate on their own. For anagrams, that’s easy: sort the letters. “eat” and “tea” both become “aet”.', 'Then it’s just a dictionary from the name to the list of words. No word is ever compared with another one.'],
  code: `def groupAnagrams(strs):
    groups = defaultdict(list)¤init
    for word in strs:
        sorted_letters = ''.join(sorted(word))¤add!
        groups[sorted_letters].append(word)¤add
    return list(groups.values())¤done`,
  run(s) { const A = ['eat', 'tan', 'tea', 'ant', 'bat'], G = {}; const v = (i, k) => [row(A, { max: 54, is: { now: i, dim: j => j < i } }), chips('Sorted letters → words', Object.entries(G).map(([a, b]) => [a, b.join(' ')]), { is: { now: Object.keys(G).indexOf(k) } })]; s('init', 'Five words, and no groups yet.', ...v());
    A.forEach((w, i) => { const k = [...w].sort().join(''), old = G[k]; (G[k] ||= []).push(w); s('add', `**${w}**, sorted: “${k}”. ${old ? 'That group exists already, so join it.' : 'That’s a new group.'}`, ...v(i, k)); }); s('done', 'Every word is in its group. 🎉', ...v(9)); return Object.values(G); } },
347: { under: 'buckets', emoji: '🏆', test: 'topKFrequent([5, 5, 5, 2, 2, 9], 2)', cost: 'O(n), without sorting.',
  ask: 'Which k numbers appear most often?',
  idea: ['Counting is easy with a dictionary. Then you could sort by count, but that costs n log n. There’s a trick: a count can never be **larger than n**.', 'So make one bucket for each count from 0 to n, and drop every number into the bucket of its count. Then read the buckets **from the top** until you have k numbers.'],
  code: `def topKFrequent(nums, k):
    count = Counter(nums)¤count
    buckets = [[] for _ in range(len(nums) + 1)]¤init
    for num, times in count.items():
        buckets[times].append(num)¤fill!
    best = []
    for bucket in reversed(buckets):
        best += bucket¤read
        if len(best) >= k:¤read
            return best[:k]¤read`,
  run(s) { const A = [5, 5, 5, 2, 2, 9], C = [[5, 3], [2, 2], [9, 1]], B = Array(7).fill(''), best = []; const v = (is = {}) => [chips('Counts', C.map(([a, b]) => [a, b + '×'])), row(B, { label: 'Buckets by count', names: true, max: 38, is }), chips('Best', best, { none: 'Nobody yet' })]; s('count', 'First count each number.', ...v()); s('init', 'Six numbers, so a count is at most 6. That’s seven buckets, from 0 to 6.', ...v());
    for (const [x, t] of C) { B[t] = x; s('fill', `**${x}** appears ${s1(t, 'time')}, so it goes into bucket ${t}.`, ...v({ now: t })); } for (let t = 6; t; t--) { if (B[t] !== '') best.push(B[t]); if (B[t] === '' && t > 4) continue; s('read', B[t] === '' ? `We read from the top. The buckets 6, 5 and 4 are empty.` : `Bucket ${t} has **${B[t]}**. ${best.length === 2 ? 'Now we have two numbers. 🎉' : 'Take it.'}`, ...v({ [B[t] === '' ? 'dim' : 'hit']: t, ghost: j => j > t })); if (best.length === 2) return best; } } },
271: { under: 'own-order', emoji: '✉️', test: 'decode(encode(["we", "4#", "say"]))', cost: 'O(n) for all the letters together.',
  ask: 'Turn a list of words into **one** string, and back again. The words may contain any characters.',
  idea: ['A separator like a comma isn’t safe, because the comma could be inside of a word. So don’t look for the end of the word. **Write down its length first**.', '“say” becomes `3#say`. When you read it, you take the number up to the `#`, and then exactly that many letters. Whatever is inside of the word doesn’t matter anymore.'],
  code: `def encode(strs):
    return ''.join(f'{len(word)}#{word}' for word in strs)¤enc!

def decode(s):
    words, start = [], 0¤init
    while start < len(s):
        mark = s.index('#', start)¤size
        size = int(s[start:mark])¤size
        word_start = mark + 1¤word
        words.append(s[word_start:word_start + size])¤word
        start = word_start + size¤word
    return words¤done`,
  run(s) { const W = ['we', '4#', 'say'], T = [...W.map(w => w.length + '#' + w).join('')], O = [], r = is => row(T, { max: 26, is }), c = () => chips('Words', O, { none: 'None yet' }); s('enc', 'We write each length in front of its word: `2#we`, `2#4#` and `3#say`.', r({ a: i => T[i] === '#' && i !== 7 }), c()); s('init', 'Now back again. We start at the front.', r({}), c());
    for (let i = 0; i < T.length;) { const n = +T[i]; s('size', `Before the # there’s a **${n}**. So the next word has ${n} letters.`, r({ now: [i, i + 1], dim: j => j < i }), c()); O.push(T.slice(i + 2, i + 2 + n).join('')); s('word', `Take ${n} letters: **${O.at(-1)}**.${O.at(-1) === '4#' ? ' The # inside is no problem, because we never look at it.' : ''}`, r({ hit: j => j > i + 1 && j < i + 2 + n, dim: j => j < i + 2 }), c()); i += 2 + n; } s('done', 'All the words are back. 🎉', r({ dim: () => 1 }), c()); return O; } },
238: { under: 'both-ends', emoji: '✖️', test: 'productExceptSelf([2, 3, 4, 5])', cost: 'O(n) time, and no extra memory besides the answer.',
  ask: 'For each place, calculate the product of all the **other** numbers. Division isn’t allowed.',
  idea: ['“All the others” is just two pieces: everything on the **left**, times everything on the **right**.', 'Walk from the left and write down the product so far, before you multiply your own number. Then walk back from the right and do the same. Each place gets both pieces, and never itself.'],
  code: `def productExceptSelf(nums):
    n = len(nums)¤init
    result = [1] * n¤init
    left_product = right_product = 1¤init
    for i in range(n):
        result[i] = left_product¤left
        left_product *= nums[i]¤left
    for i in reversed(range(n)):
        result[i] *= right_product¤right!
        right_product *= nums[i]¤right
    return result¤done`,
  run(s) { const A = [2, 3, 4, 5], R = [1, 1, 1, 1]; let l = 1, r = 1; const v = (i, o, k) => [row(A, { label: 'Numbers', is: { now: i, [k || 'dim']: j => k === 'a' ? j < i : k ? j > i : 0 } }), row(R, { label: 'Result', is: { hit: i } }), facts(o)]; s('init', 'The result starts with ones.', ...v(-1, { 'Left product': 1, 'Right product': 1 }));
    for (let i = 0; i < 4; i++) { R[i] = l; s('left', `Everything on the left of ${A[i]} gives **${l}**. Then ${l} · ${A[i]} = ${l * A[i]} for the next one.`, ...v(i, { 'Left product': l, 'Right product': r }, 'a')); l *= A[i]; } for (let i = 3; i >= 0; i--) { const o = R[i]; R[i] *= r; s('right', `Everything on the right of ${A[i]} gives ${r}. So ${o} · ${r} = **${R[i]}**.`, ...v(i, { 'Left product': l, 'Right product': r }, 'nb')); r *= A[i]; } s('done', 'Each place has left times right. 🎉', ...v(-1, {})); return R; } },
36: { under: 'same-key', emoji: '🔢', test: 'isValidSudoku(["83..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"])', cost: 'O(81), so it’s constant.', fig: 'A board with 30 digits',
  ask: 'Is this Sudoku board valid so far? No digit may appear twice in a row, a column, or a 3 × 3 box. It doesn’t have to be solvable.',
  idea: ['Each digit lives in three groups: its row, its column, and its box. So give it **three names**, for example “5 in row 0”, “5 in column 0” and “5 in box 0,0”.', 'Put all the names into one set. If a name is already there, the board isn’t valid. The box of a cell is simply **row // 3 and column // 3**.'],
  code: `def isValidSudoku(board):
    seen = set()¤init
    for row in range(9):
        for col in range(9):
            digit = board[row][col]¤go
            if digit == '.':¤go
                continue¤go
            places = {('row', row, digit),¤go
                      ('col', col, digit),¤go
                      ('box', row // 3, col // 3, digit)}¤go!
            if places & seen:¤twice
                return False¤twice
            seen |= places¤go
    return True¤done`,
  run(s) {
    const B = ["83..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"].map(r => [...r].map(c => c === '.' ? '' : c)), N = {}, box = (r, c) => (i, j) => r === i || c === j || (i / 3 | 0) === (r / 3 | 0) && (j / 3 | 0) === (c / 3 | 0), g = is => grid(B, { max: 30, is }); let n = 0;
    s('init', 'We look at every digit, row by row. For each one, we write down three names: its row, its column and its box.', g({}), facts({ Names: 0 }));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const d = B[r][c]; if (!d) continue; const b = `box (${r / 3 | 0}, ${c / 3 | 0})`, mine = [`row ${r}`, `column ${c}`, b], old = N[d] || [], at = mine.findIndex(x => old.includes(x));
      if (at >= 0) { s('twice', `**${d}** in row ${r}, column ${c}. But there’s already an ${d} in **${b}**! So the board isn’t valid, and we can stop.`, g({ now: [[r, c]], bad: [[0, 0]], a: box(r, c) }), chips(`Names with an ${d} so far`, old, { still: 1, is: { bad: old.indexOf(mine[at]) } }), facts({ Names: n })); return false; }
      N[d] = [...old, ...mine]; n += 3; s('go', `**${d}** in row ${r}, column ${c}. ${old.length ? `There was a ${d} before, but in another row, column and box.` : `No ${d} so far.`} Three new names.`, g({ now: [[r, c]], a: box(r, c) }), chips(`Names with ${d === '8' ? 'an' : 'a'} ${d} so far`, N[d], { still: 1, is: { now: i => i >= old.length } }), facts({ Names: n })); if (r === 2 && d !== '9') break; } } },
128: { under: 'first-sighting', emoji: '🚂', test: 'longestConsecutive([10, 4, 20, 1, 3, 2])', cost: 'O(n), because each number belongs to one train only.',
  ask: 'How long is the longest chain of numbers that follow each other, like 1, 2, 3, 4? The list isn’t sorted, and you need O(n).',
  idea: ['Put all the numbers into a set. Then you can start at any number, and ask for the next one: is 2 there? Is 3 there? But if you do that from everywhere, you count the same chain again and again.', 'So begin only at the **start of a chain**: x is a start if **x − 1 isn’t there**. It’s like a train: only the locomotive counts the wagons.'],
  code: `def longestConsecutive(nums):
    numbers = set(nums)¤init
    best = 0¤init
    for num in numbers:
        if num - 1 not in numbers:  # a start¤start!
            end = num¤count
            while end + 1 in numbers:¤count
                end += 1¤count
            best = max(best, end - num + 1)¤best
    return best¤done`,
  run(s) {
    const A = [10, 4, 20, 1, 3, 2], Z = [1, 2, 3, 4, 10, 20]; let best = 0; const v = (is = {}) => [row(A, { label: 'nums' }), row(Z, { label: 'The set, in the order in which Python walks through it', is }), facts({ Best: best })], p = x => Z.indexOf(x);
    s('init', 'All the numbers go into a set. So we can ask “is it there?” in one step.', ...v());
    s('start', 'Is **0** there? No. So the **1** is a start.', ...v({ now: 0 }));
    for (const y of [2, 3, 4]) s('count', `Is **${y}** there? Yes, so the chain goes on.`, ...v({ now: p(y), hit: j => Z[j] < y }));
    best = 4; s('best', '**5** isn’t there. So this chain ends, with **4** numbers.', ...v({ hit: j => Z[j] < 5 }));
    s('start', 'For **2**, **3** and **4**, the number before is there. They aren’t starts, so skip them. We never count this chain again.', ...v({ dim: j => Z[j] < 5 }));
    for (const x of [10, 20]) s('best', `**${x}**: there’s no ${x - 1}, so it’s a start. But there’s no ${x + 1} either. That’s only **1**.`, ...v({ now: p(x), dim: j => Z[j] < x }));
    s('done', `The longest chain has **${best}** numbers: 1, 2, 3 and 4. 🎉`, ...v({ hit: j => Z[j] < 5 })); return best; } },
}))(KIT);
