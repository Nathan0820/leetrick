// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
704: { under: 'first-true', emoji: '🎯', test: 'search([2, 5, 8, 12, 16, 23, 38], 16)', cost: 'O(log n). For a million numbers, that’s 20 steps.',
  ask: 'The list is sorted. At which position is the target? If it isn’t there, return −1.',
  idea: ['Look at the **middle**. If it’s too small, then everything to the left of it is also too small. So half of the list is gone after a single question.', 'Keep doing this with the half that’s left. Between `low` and `high`, there’s always everything that’s still possible. If nothing is left, the number isn’t there.'],
  code: `def search(nums, target):
    low, high = 0, len(nums) - 1¤init
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:¤hit
            return mid¤hit
        if nums[mid] < target:¤small!
            low = mid + 1¤small
        else:
            high = mid - 1¤big
    return -1`,
  run(s) { const A = [2, 5, 8, 12, 16, 23, 38], T = 16; let l = 0, h = 6; const v = (is = {}, p = {}) => row(A, { names: true, ptr: { low: l, high: h, ...p }, is: { ...is, dim: i => i < l || i > h } }); s('init', 'Everything is still possible. We’re looking for **16**.', v()); while (l <= h) { const m = (l + h) >> 1; if (A[m] === T) { s('hit', `The middle is **16**. Found at position ${m}! 🎉`, v({ hit: m }, { mid: m })); return m; } const S = A[m] < T; s(S ? 'small' : 'big', `The middle is **${A[m]}**, and that’s too ${S ? 'small. So everything up to here' : 'large. So everything from here on'} is out.`, v({ now: m, bad: i => S ? i >= l && i < m : i > m && i <= h }, { mid: m })); S ? l = m + 1 : h = m - 1; if (l < h) s(S ? 'small' : 'big', `Now only ${h - l + 1} numbers are left.`, v()); else s(S ? 'small' : 'big', 'Now only **one** number is left.', v()); } } },
74: { under: 'first-true', emoji: '🗺️', test: 'searchMatrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 16)', cost: 'O(log(m · n)).',
  ask: 'Each row is sorted, and each row begins with a larger number than the one before ends. Is the target in the table?',
  idea: ['Read the table like a book, row by row. Then it’s just **one long sorted list**, cut into pieces.', 'So do a normal binary search over the positions 0 to m · n − 1. Position i is in **row i // n**, and in **column i % n**. That’s all you need to translate.'],
  code: `def searchMatrix(matrix, target):
    rows, cols = len(matrix), len(matrix[0])¤init
    low, high = 0, rows * cols - 1¤init
    while low <= high:
        mid = (low + high) // 2
        num = matrix[mid // cols][mid % cols]¤go!
        if num == target:¤go
            return True¤go
        if num < target:¤go
            low = mid + 1¤go
        else:¤go
            high = mid - 1¤go
    return False`,
  run(s) { const M = [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], T = 16; let l = 0, h = 11; const v = (is = {}) => [grid(M, { is: { ...is, dim: (r, c) => r * 4 + c < l || r * 4 + c > h } }), facts({ low: l, high: h })]; s('init', 'Twelve numbers, so the positions 0 to 11. We’re looking for **16**.', ...v()); while (l <= h) { const m = (l + h) >> 1, r = m >> 2, c = m % 4, x = M[r][c]; if (x === T) { s('go', `Position ${m} is row ${r}, column ${c}: **16**. Found! 🎉`, ...v({ hit: [[r, c]] })); return true; } s('go', `Position ${m} is row ${m} // 4 = ${r}, column ${m} % 4 = ${c}. There’s ${/^(8|11|18)/.test(x) ? 'an' : 'a'} **${x}**, too ${x < T ? 'small' : 'large'}.`, ...v({ now: [[r, c]] })); x < T ? l = m + 1 : h = m - 1; } } },
875: { under: 'minimize-max', emoji: '🍌', test: 'minEatingSpeed([3, 6, 7, 11], 8)', cost: 'O(n log m) for the largest pile m.',
  ask: 'Koko eats k bananas per hour. In one hour, Koko only eats from a single pile, even if it gets empty. What’s the smallest speed for eating all the piles in h hours?',
  idea: ['There’s no sorted list here, but there’s a sorted **question**: “is speed k fast enough?” For slow speeds the answer is no, and from some speed on, it’s always yes.', 'So search for the **first yes**. You can test a speed easily: each pile takes pile / k hours, rounded up. If it’s fast enough, try slower. If not, go faster.'],
  code: `def minEatingSpeed(piles, h):
    low, high = 1, max(piles)¤init
    while low < high:
        speed = (low + high) // 2
        hours = sum(ceil(pile / speed) for pile in piles)¤test!
        if hours <= h:¤test
            high = speed  # fast enough, maybe slower?¤test
        else:
            low = speed + 1¤test
    return low¤done`,
  run(s) { const P = [3, 6, 7, 11], H = 8, K = Array(11).fill(''); let l = 1, h = 11; const v = (k, hrs) => [row(P, { label: 'The piles' }), row(hrs || ['', '', '', ''], { label: 'Hours per pile', is: { a: () => !!hrs, ghost: () => !hrs } }), row(K, { label: 'Is this speed fast enough?', names: range(1, 11), max: 28, is: { now: k - 1, hit: i => K[i] === '✓', dim: i => i + 1 < l } })]; s('init', 'The speed is between 1 and 11, the largest pile. We have **8** hours.', ...v(-1)); while (l < h) { const k = (l + h) >> 1, R = P.map(p => Math.ceil(p / k)), t = R.reduce((a, b) => a + b), ok = t <= H; range(1, 11).forEach(i => { if (ok ? i >= k : i <= k) K[i - 1] = ok ? '✓' : '✗'; }); s('test', `Speed **${k}**: ${R.join(' + ')} = **${t}** hours. ${ok ? `That’s enough, so everything faster is, too. Try slower.` : 'Too slow, and everything slower is, too.'}`, ...v(k, R)); ok ? h = k : l = k + 1; } s('done', `The first ✓ is at speed **${l}**. 🎉`, ...v(l)); return l; } },
153: { under: 'duplicates', emoji: '🎡', test: 'findMin([4, 5, 6, 7, 0, 1, 2])', cost: 'O(log n).',
  ask: 'A sorted list was turned like a wheel: the front part was moved to the back. Find the smallest number. All the numbers are different.',
  idea: ['The list now has two parts that both go up, and all the numbers in the left part are **larger than the last one**. The minimum is where the right part begins.', 'So compare the middle with the **last number**. If it’s larger, you’re still in the left part, so go right. If not, you’re in the right part, and the minimum is here, or to the left.'],
  code: `def findMin(nums):
    low, high = 0, len(nums) - 1¤init
    while low < high:
        mid = (low + high) // 2
        if nums[mid] > nums[-1]:  # left part¤go!
            low = mid + 1¤go
        else:
            high = mid¤go
    return nums[low]¤done`,
  run(s) { const A = [4, 5, 6, 7, 0, 1, 2]; let l = 0, h = 6; const v = (is, p = {}) => row(A, { ptr: { low: l, high: h, ...p }, is: { ...is, dim: i => i < l || i > h } }); s('init', 'The last number is **2**. Everything larger is in the left part (blue).', v({ a: i => A[i] > 2 })); while (l < h) { const m = (l + h) >> 1, L = A[m] > 2; s('go', `The middle is **${A[m]}**. That’s ${L ? 'larger than 2, so we’re in the left part. The minimum is further to the right' : 'at most 2, so we’re in the right part. The minimum is here, or further to the left'}.`, v({ now: m }, { mid: m })); L ? l = m + 1 : h = m; } s('done', `Only one is left: **${A[l]}**. 🎉`, v({ hit: l })); return A[l]; } },
33: { under: 'duplicates', emoji: '🧭', test: 'search([6, 7, 8, 9, 1, 2, 3, 4, 5], 2)', cost: 'O(log n).',
  ask: 'A sorted list was turned like a wheel. At which position is the target? If it isn’t there, return −1.',
  idea: ['Cut the list in the middle. The break can only be in one half, so the other half is **normally sorted**. You recognize it, because its first number is at most its last one.', 'For the sorted half, you can answer immediately whether the target is in it: just compare with **both ends**. If yes, go there. If not, take the other half.'],
  code: `def search(nums, target):
    low, high = 0, len(nums) - 1¤init
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:¤hit
            return mid¤hit
        if nums[low] <= nums[mid]:  # left is sorted¤left!
            if nums[low] <= target < nums[mid]:¤left
                high = mid - 1¤left
            else:¤left
                low = mid + 1¤left
        else:                      # right is sorted¤right
            if nums[mid] < target <= nums[high]:¤right
                low = mid + 1¤right
            else:¤right
                high = mid - 1¤right
    return -1`,
  run(s) { const A = [6, 7, 8, 9, 1, 2, 3, 4, 5], T = 2; let l = 0, h = 8; const v = (is = {}, p = {}) => row(A, { names: true, ptr: { low: l, high: h, ...p }, is: { ...is, dim: i => i < l || i > h } }); s('init', 'We’re looking for **2**.', v()); while (l <= h) { const m = (l + h) >> 1; if (A[m] === T) { s('hit', `The middle is **2**. Found at position ${m}! 🎉`, v({ hit: m }, { mid: m })); return m; } if (A[l] <= A[m]) { const y = A[l] <= T && T < A[m]; s('left', `The left half goes from ${A[l]} to ${A[m]}, so it’s sorted. Is 2 in there? ${y ? '**Yes**, so go there' : 'No, so go right'}.`, v({ now: m, a: i => i >= l && i < m }, { mid: m })); y ? h = m - 1 : l = m + 1; } else { const y = A[m] < T && T <= A[h]; s('right', `The right half goes from ${A[m]} to ${A[h]}, so it’s sorted. Is 2 in there? ${y ? '**Yes**, so go there' : 'No, so go left'}.`, v({ now: m, a: i => i > m && i <= h }, { mid: m })); y ? l = m + 1 : h = m - 1; } } } },
981: { under: 'prefix', emoji: '🕰️', test: 'run("set mood happy 1", "set mood tired 4", "set mood awake 7", "get mood 5", "get mood 0")', cost: 'O(1) for set, and O(log n) for get.',
  ask: 'Store values with a time. When someone asks for a key at time t, return the value with the **latest time that’s at most t**, or an empty text.',
  idea: ['The times always arrive in increasing order. So if you simply append to a list for each key, that list is **already sorted**.', 'Then a question is a binary search: how many of the times are at most t? The last one of them is the answer. If there are none, return "".'],
  code: `class TimeMap:
    def __init__(self):
        self.history = defaultdict(list)¤init
    def set(self, key, value, timestamp):
        self.history[key].append((timestamp, value))¤set
    def get(self, key, timestamp):
        entries = self.history[key]¤ask
        low, high = 0, len(entries)¤ask
        while low < high:  # the first one that's later¤look
            mid = (low + high) // 2¤look
            if entries[mid][0] > timestamp:¤look!
                high = mid¤look
            else:¤look
                low = mid + 1¤look
        return entries[low - 1][1] if low else ''¤get`,
  run(s) {
    const D = [], O = []; const v = (is, ptr) => [row([...D.map(d => d[0]), ...(ptr ? ['–'] : [])], { label: 'mood: the times, and the value at each time', max: 62, is: { ...is, ghost: D.length }, names: [...D.map(d => d[1]), ...(ptr ? ['end'] : [])], ptr }), chips('Answers', O.map(x => `"${x}"`), { none: 'None yet' })];
    s('init', 'One list per key. Here, we only use the key “mood”.', chips('mood', [], { none: 'Nothing stored yet' }), chips('Answers', [], { none: 'None yet' }));
    for (const x of [[1, 'happy'], [4, 'tired'], [7, 'awake']]) { D.push(x); s('set', `**set** at time ${x[0]}: append it. The list stays sorted.`, ...v({ now: D.length - 1 })); }
    for (const t of [5, 0]) { let l = 0, h = 3; s('ask', `**get** at time ${t}: where does the first time begin that’s **later than ${t}**? It can be anywhere, also behind the end.`, ...v({}, { low: l, high: h }));
      while (l < h) { const m = l + h >> 1, late = D[m][0] > t, p = { low: l, high: h, mid: m }; if (late) h = m; else l = m + 1; s('look', `Look in the middle, at time **${D[m][0]}**. That’s ${late ? `later than ${t}, so the first later one is **here or further left**.` : `not later than ${t}, so the first later one is **further right**.`}`, ...v({ now: m, dim: i => i < l || i >= h && i !== m && i < 3 }, { low: l, high: h })); }
      O.push(l ? D[l - 1][1] : ''); s('get', l ? `The first later one is at position ${l}. So the one **just before it** is our answer: time ${D[l - 1][0]}, “**${D[l - 1][1]}**”.` : 'Even the very first time is later than 0. There’s nothing before it, so the answer is an empty text. 🎉', ...v(l ? { hit: l - 1 } : {}, { low: l, high: h })); }
    return O; } },
4: 'partition',
}))(KIT);
