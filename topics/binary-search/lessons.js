// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; steps name a tag to say which line is running.
// Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const num = x => String(+x.toFixed(5)).replace('-', '−');

// ---------- drawing helpers (return HTML strings) ----------
const tags = p => Object.entries(p).map(([k, on]) => on ? `<i class="p-${k}">${k}</i>` : '').join('');
function row(arr, { cls = () => '', lo, mid, hi, label = '', idx = true, names, max = 64 } = {}) {
  const ptr = lo !== undefined || hi !== undefined;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" style="--max:${max}px">${arr.map((v, i) =>
    `<div class="col"><div class="cell ${cls(i)}">${v}</div>${idx ? `<small>${names ? names[i] : i}</small>` : ''}${ptr
      ? `<div class="ptrs">${tags({ low: i === lo, mid: i === mid, high: i === hi })}</div>` : ''}</div>`).join('')}</div></div>`;
}
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;
const grid = (m, cls) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,64px))">${m.map((r, i) =>
  r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;

// The true/false strip. kind 'first' is F F T T, kind 'last' is T T F F.
function Strip(labels, kind, q) {
  const v = labels.map(() => '?');
  const fill = (a, b, x) => { for (let i = a; i <= b; i++) v[i] = x; };
  return {
    hit(i, t) { const right = (kind === 'first') === t; right ? fill(i, v.length - 1, t ? 'T' : 'F') : fill(0, i, t ? 'T' : 'F'); },
    done(a) { kind === 'first' ? (fill(0, a - 1, 'F'), fill(a, v.length - 1, 'T')) : (fill(0, a, 'T'), fill(a + 1, v.length - 1, 'F')); },
    snap: (lo, hi, mid) => ({ q, labels, v: [...v], lo, hi, mid }),
  };
}
const Line = (min, max, kind, q) => ({ snap: (lo, hi, mid) => ({ line: 1, min, max, kind, q, lo, hi, mid }) });

const LESSONS = [
// ------------------------------------------------------------------ 1
{
  id: 'first-true', emoji: '🚪', name: 'First true, last true', group: 'Foundation',
  signal: 'Find a boundary: first, last, how many',
  lc: [34, 'Find First and Last Position of Element in Sorted Array', 'find-first-and-last-position-of-element-in-sorted-array', 'Medium'],
  idea: ['Stop hunting for a **value**. Ask a yes/no question whose answer flips only once as you move right, then find the flip. Every other lesson here is this template with a cleverer question.',
    'There are two versions. **First true** hunts in `F F F T T T`. If the middle is true it might be the answer, so keep it with `high = mid`. **Last true** hunts in `T T T F F F`, so a true middle is kept with `low = mid`.',
    'That one change needs another: when `low = mid`, round the middle **up**. With two cells left, rounding down gives `mid = low`, nothing moves, and the loop never ends.'],
  cost: 'O(log n) time and O(1) space.',
  space: 'Indexes. Add one past the end if the answer may not exist.', ask: '`nums[i] >= target`, then `nums[i] <= target`', why: 'The array is sorted, so once a value is big enough, everything after it is too.',
  problem: 'Given a sorted array, return the first and last index of `target`, or `[-1, -1]` if it is missing. Here: `nums = [5,7,7,8,8,8,10]`, `target = 8`.',
  trap: 'Do not find any 8 and then walk left and right. If the whole array is 8s, that walk is O(n).',
  code: `def searchRange(nums, target):
    low, high = 0, len(nums)¤init
    while low < high:¤w1
        mid = (low + high) // 2¤m1
        if nums[mid] >= target:¤q1
            high = mid¤h1
        else:
            low = mid + 1¤l1
    if low == len(nums) or nums[low] != target:¤chk
        return [-1, -1]
    start = low¤start
    high = len(nums) - 1¤init2
    while low < high:
        mid = (low + high + 1) // 2¤m2
        if nums[mid] <= target:¤q2
            low = mid¤l2
        else:
            high = mid - 1¤h2
    return [start, low]¤ret`,
  run(add) {
    const a = [5, 7, 7, 8, 8, 8, 10], t = 8, n = a.length; let lo = 0, hi = n;
    let S = Strip([...range(0, n - 1), 'end'], 'first', '`nums[i] >= 8` ?');
    const view = (mid, win) => row(a, { lo, mid, hi, cls: i => win ? (win(i) ? 'win' : 'off') : i < lo || i > hi ? 'off' : i === mid ? 'mid' : '' });
    add('init', 'Search one: the **first** index where the value is at least 8. `high` starts one past the end, in case no such index exists.', view(), S.snap(lo, hi));
    while (lo < hi) {
      const mid = lo + hi >> 1; add('m1', `Look in the middle, rounding down: index ${mid}.`, view(mid), S.snap(lo, hi, mid), { g: 1 });
      const ok = a[mid] >= t; S.hit(mid, ok);
      add('q1', `Is ${a[mid]} ≥ 8? **${ok ? 'Yes' : 'No'}**, so everything to the ${ok ? 'right' : 'left'} gives the same answer.`, view(mid), S.snap(lo, hi, mid));
      if (ok) { hi = mid; add('h1', `Index ${mid} might be the first true, so keep it: \`high = ${hi}\`.`, view(), S.snap(lo, hi)); }
      else { lo = mid + 1; add('l1', `Index ${mid} is false, so it can’t be the answer: \`low = ${lo}\`.`, view(), S.snap(lo, hi)); }
    }
    const start = lo; S.done(lo);
    add('start', `\`low\` and \`high\` met at index ${lo}, and the value there is 8. That’s our **start**.`, view(undefined, i => i === start), S.snap(lo, hi));
    hi = n - 1; S = Strip(range(0, n - 1), 'last', '`nums[i] <= 8` ?'); S.hit(lo, true);
    add('init2', 'Search two: the **last** index where the value is at most 8. Now the strip reads true, then false.', view(), S.snap(lo, hi), { g: 1 });
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1; add('m2', `This time round **up**: index ${mid}.`, view(mid), S.snap(lo, hi, mid), { g: 1 });
      const ok = a[mid] <= t; S.hit(mid, ok);
      add('q2', `Is ${a[mid]} ≤ 8? **${ok ? 'Yes' : 'No'}**.`, view(mid), S.snap(lo, hi, mid));
      if (ok) { lo = mid; add('l2', `It might be the last true, so keep it: \`low = ${lo}\`.`, view(), S.snap(lo, hi)); }
      else { hi = mid - 1; add('h2', `Too big, so drop it: \`high = ${hi}\`.`, view(), S.snap(lo, hi)); }
    }
    add('ret', `Done: the 8s run from **${start} to ${lo}**. 🎉`, view(undefined, i => i >= start && i <= lo), S.snap(lo, hi), { win: 1 });
    return [start, lo];
  }, expect: [3, 5],
  quiz: [['Your loop has `low = mid` and `mid = (low + high) // 2`. When does it hang?', ['When the array has an odd length', 'When `high = low + 1` and the middle is true', 'When the target is missing'], 1, 'Rounding down gives `mid = low`, so `low = mid` changes nothing. Round up instead.'],
    ['How do you count the 8s in a sorted array using only first-true searches?', ['first(≥ 9) − first(≥ 8)', 'first(≥ 8) − first(≥ 7)', 'first(> 8) − first(> 7) + 1'], 0, 'first(≥ 9) is one past the last 8 for integers, and first(≥ 8) is the first 8. This is `bisect_right − bisect_left`.']],
  practice: [[278, 'First Bad Version', 'first-bad-version', 'Easy'], [35, 'Search Insert Position', 'search-insert-position', 'Easy'], [2300, 'Successful Pairs of Spells and Potions', 'successful-pairs-of-spells-and-potions', 'Medium'], [1146, 'Snapshot Array', 'snapshot-array', 'Medium'], [2563, 'Count the Number of Fair Pairs', 'count-the-number-of-fair-pairs', 'Medium']],
},
// ------------------------------------------------------------------ 2
{
  id: 'minimize-max', emoji: '📦', name: 'Minimize the maximum', group: 'Search the answer',
  signal: '“Smallest possible largest…”',
  lc: [410, 'Split Array Largest Sum', 'split-array-largest-sum', 'Hard'],
  idea: ['Finding the best split directly is hard. **Checking** a guess is easy. So guess the answer, check it, and let binary search improve the guess.',
    'Ask: “If no piece may weigh more than `cap`, can I manage with at most `k` pieces?” Pack greedily: keep filling the current piece, and start a new one only when the next number would not fit.',
    'You binary search over possible **answers**, not over the array. The array never needs to be sorted.'],
  cost: 'O(n) per check and about log(sum) checks: **O(n log(sum))**.',
  space: 'From `max(nums)`, because every number must fit somewhere, to `sum(nums)`, which is one big piece.', ask: 'Does `cap` need at most `k` pieces?', why: 'If a cap works, any larger cap works too.',
  problem: 'Split `nums` into `k` non-empty contiguous pieces so that the largest piece sum is as small as possible. Here: `nums = [7,2,5,10,8]`, `k = 2`.',
  trap: 'Starting `low` at 0 is wrong: with a cap below the biggest number, the greedy check overfills a piece and may still say yes.',
  code: `def splitArray(nums, k):
    def can_split(cap):
        parts, total = 1, 0¤start
        for num in nums:
            if total + num > cap:¤new
                parts += 1
                total = num
            else:
                total += num¤add
        return parts <= k¤ret

    low, high = max(nums), sum(nums)¤init
    while low < high:
        mid = (low + high) // 2¤mid
        if can_split(mid):
            high = mid¤hi
        else:
            low = mid + 1¤lo
    return low¤done`,
  run(add) {
    const a = [7, 2, 5, 10, 8], k = 2; let lo = 10, hi = 32;
    const L = range(10, 32), S = Strip(L, 'first', '`can_split(cap)`: 2 pieces are enough?'), sn = m => S.snap(lo - 10, hi - 10, m && m - 10);
    const view = (cap, ps, at) => { const own = []; ps.forEach((p, i) => p.forEach(() => own.push(i)));
      return row(a, { cls: i => i < own.length ? 'g' + own[i] % 4 + (i === at ? ' now' : '') : '', idx: false }) +
        `<div class="bins">${ps.map((p, i) => { const s = p.reduce((x, y) => x + y, 0); return `<div class="bin ${i >= k ? 'bad' : ''}"><b>Piece ${i + 1}</b><div><i class="g${i % 4}" style="width:${s / cap * 100}%"></i></div><span>${s} of ${cap}</span></div>`; }).join('')}</div>`; };
    add('init', 'The answer is somewhere from 10 (the biggest number) to 32 (the whole sum).', row(a, { idx: false }), sn());
    let best = null;
    while (lo < hi) {
      const mid = lo + hi >> 1; let ps = [[]], tot = 0;
      add('mid', `Guess a cap of **${mid}**.`, view(mid, ps), sn(mid), { g: 1 });
      a.forEach((x, i) => {
        if (tot + x > mid) { ps.push([x]); add('new', `${tot} + ${x} = ${tot + x}, which is over ${mid}. Start piece ${ps.length}.`, view(mid, ps, i), sn(mid)); tot = x; }
        else { tot += x; ps[ps.length - 1].push(x); add('add', `${x} fits. This piece now sums to ${tot}.`, view(mid, ps, i), sn(mid)); }
      });
      const ok = ps.length <= k; S.hit(mid - 10, ok);
      add('ret', `We needed ${ps.length} pieces and may use ${k}: **${ok ? 'true' : 'false'}**. Every ${ok ? 'larger' : 'smaller'} cap ${ok ? 'works too' : 'fails too'}.`, view(mid, ps), sn(mid));
      if (ok) { hi = mid; best = ps; add('hi', `${mid} works, so try smaller: \`high = ${hi}\`.`, view(mid, ps), sn()); }
      else { lo = mid + 1; add('lo', `${mid} is too tight: \`low = ${lo}\`.`, view(mid, ps), sn()); }
    }
    S.done(lo - 10); add('done', `The smallest cap that works is **${lo}**. 🎉`, view(lo, [[7, 2, 5], [10, 8]]), sn(), { win: 1 });
    return lo;
  }, expect: 18,
  quiz: [['Why is 18 guaranteed to be a real piece sum, not just a cap?', ['The greedy check always fills a piece to the cap exactly', 'It isn’t, the problem only asks for a cap that works', 'Some piece must reach the smallest working cap'], 2, 'If every piece were under 18, then 17 would pass the check. It fails, so some piece sums to exactly 18.'],
    ['What is the time complexity?', ['O(n log n)', 'O(n · k · log n)', 'O(n log(sum))'], 2, 'Each check is O(n), and we halve a range of size about `sum(nums)`.']],
  practice: [[1011, 'Capacity To Ship Packages Within D Days', 'capacity-to-ship-packages-within-d-days', 'Medium'], [1482, 'Minimum Number of Days to Make m Bouquets', 'minimum-number-of-days-to-make-m-bouquets', 'Medium'], [2064, 'Minimized Maximum of Products Distributed to Any Store', 'minimized-maximum-of-products-distributed-to-any-store', 'Medium'], [2560, 'House Robber IV', 'house-robber-iv', 'Medium'], [2439, 'Minimize Maximum of Array', 'minimize-maximum-of-array', 'Medium']],
},
// ------------------------------------------------------------------ 3
{
  id: 'maximize-min', emoji: '🧲', name: 'Maximize the minimum', group: 'Search the answer',
  signal: '“Largest possible smallest…”',
  lc: [1552, 'Magnetic Force Between Two Balls', 'magnetic-force-between-two-balls', 'Medium'],
  idea: ['This is the mirror image of the last trick. Small guesses are easy to satisfy and big ones are not, so the strip reads `T T T F F F` and you want the **last true**.',
    'Ask: “Can I place all `m` balls with every gap at least `gap`?” Greedy works again. Put the first ball in the first basket, then use the earliest basket that is far enough away. Placing early never hurts, because it leaves the most room for the rest.'],
  cost: 'O(n log n) to sort, then O(n) per check: **O(n log n + n log(max gap))**.',
  space: 'Gaps from 1 to the distance between the two outermost baskets.', ask: 'Can `m` balls be placed with every gap ≥ `gap`?', why: 'If gap 5 is possible, the same placement also satisfies gap 4.',
  problem: 'Baskets sit at the given positions. Place `m` balls so that the smallest gap between any two is as large as possible. Here: `position = [1,2,4,8,9]`, `m = 3`.',
  trap: 'Remember to sort the positions first. LeetCode does not promise that they arrive in order.',
  code: `def maxDistance(position, m):
    position.sort()¤sort
    def can_place(gap):
        placed, last = 1, position[0]¤start
        for spot in position[1:]:
            if spot - last >= gap:¤test
                placed += 1¤put
                last = spot
        return placed >= m¤ret

    low, high = 1, position[-1] - position[0]¤init
    while low < high:
        mid = (low + high + 1) // 2¤mid
        if can_place(mid):
            low = mid¤lo
        else:
            high = mid - 1¤hi
    return low¤done`,
  run(add) {
    const a = [1, 2, 4, 8, 9], m = 3; let lo = 1, hi = 8;
    const S = Strip(range(1, 8), 'last', '`can_place(gap)`: 3 balls, at least `gap` apart?'), sn = x => S.snap(lo - 1, hi - 1, x && x - 1);
    const view = (balls = [], at, bad) => `<div class="shelf">${range(1, 9).map(p => `<div class="${p === at ? 'at' : ''} ${bad && p === at ? 'bad' : ''}"><span>${balls.includes(p) ? '🔴' : ''}</span><span>${a.includes(p) ? '🧺' : ''}</span><small>${p}</small></div>`).join('')}</div>` +
      facts({ 'Balls placed': `${balls.length} of ${m}`, 'Gaps': balls.slice(1).map((b, i) => b - balls[i]).join(', ') || '–' });
    add('init', 'Five baskets, three balls. The smallest gap is somewhere from 1 to 8.', view(), sn());
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1; add('mid', `Guess a gap of **${mid}**, rounding up because this is a last-true search.`, view(), sn(mid), { g: 1 });
      let b = [1]; add('start', 'The first ball always goes in the first basket.', view(b, 1), sn(mid));
      a.slice(1).forEach(p => {
        const gap = p - b[b.length - 1];
        if (gap >= mid) { b = [...b, p]; add('put', `Basket ${p} is ${gap} away. Far enough, so place a ball.`, view(b, p), sn(mid)); }
        else add('test', `Basket ${p} is only ${gap} away. Skip it.`, view(b, p, 1), sn(mid));
      });
      const ok = b.length >= m; S.hit(mid - 1, ok);
      add('ret', `Placed ${b.length} of ${m} balls: **${ok}**.`, view(b), sn(mid));
      if (ok) { lo = mid; add('lo', `Gap ${mid} works. Get greedier: \`low = ${lo}\`.`, view(b), sn()); }
      else { hi = mid - 1; add('hi', `Gap ${mid} is too ambitious: \`high = ${hi}\`.`, view(b), sn()); }
    }
    S.done(lo - 1); add('done', `The best smallest gap is **${lo}**. 🎉`, view([1, 4, 8]), sn(), { win: 1 });
    return lo;
  }, expect: 3,
  quiz: [['Why last true here, but first true in Split Array?', ['Small gaps are easy, so true comes first', 'Because the positions are sorted', 'Because the balls are identical'], 0, 'Write out the strip. If the easy guesses are on the left, it is `T T F F`, and the best answer is the last T.'],
    ['Could you use the tighter bound `high = (max − min) // (m − 1)`?', ['Yes, the m − 1 gaps share the total distance', 'No, the best smallest gap can be larger than that', 'Only if all the gaps are equal'], 0, 'The smallest gap can’t be larger than the average gap. It’s a safe speed-up.']],
  practice: [[2226, 'Maximum Candies Allocated to K Children', 'maximum-candies-allocated-to-k-children', 'Medium'], [2517, 'Maximum Tastiness of Candy Basket', 'maximum-tastiness-of-candy-basket', 'Medium'], [2141, 'Maximum Running Time of N Computers', 'maximum-running-time-of-n-computers', 'Hard'], [2528, 'Maximize the Minimum Powered City', 'maximize-the-minimum-powered-city', 'Hard']],
},
// ------------------------------------------------------------------ 4
{
  id: 'kth-count', emoji: '🪜', name: 'K-th smallest by counting', group: 'Search the answer',
  signal: '“K-th smallest” of too many things to list',
  lc: [378, 'Kth Smallest Element in a Sorted Matrix', 'kth-smallest-element-in-a-sorted-matrix', 'Medium'],
  idea: ['You can’t jump to the k-th smallest item, but you can often **count** how many items are ≤ `limit`. So search over values and stop at the first `limit` whose count reaches `k`.',
    'In a matrix with sorted rows and columns, count by walking a staircase from the bottom-left. If a cell is ≤ `limit`, so is everything above it: add them all and step right. Otherwise step up. That is O(n) for each guess.',
    'Is the result really in the matrix? Yes. The count only rises when `limit` reaches a real element, so the **first** `limit` that hits `k` is one of them.'],
  cost: 'O(n) per count: **O(n log(max − min))**.',
  space: 'Values from the smallest to the largest element.', ask: '`count_up_to(limit) >= k`', why: 'A larger `limit` can only include more elements.',
  problem: 'Rows and columns are each sorted. Return the k-th smallest element, counting duplicates. Here: `k = 8` in a 3 × 3 matrix.',
  trap: 'Use `count_up_to >= k`, never `==`. With duplicates the count can jump straight past `k`.',
  code: `def kthSmallest(matrix, k):
    n = len(matrix)
    def count_up_to(limit):
        row, col, total = n - 1, 0, 0¤start
        while row >= 0 and col < n:
            if matrix[row][col] <= limit:
                total += row + 1¤take
                col += 1
            else:
                row -= 1¤up
        return total¤ret

    low, high = matrix[0][0], matrix[-1][-1]¤init
    while low < high:
        mid = (low + high) // 2¤mid
        if count_up_to(mid) >= k:
            high = mid¤hi
        else:
            low = mid + 1¤lo
    return low¤done`,
  run(add) {
    const M = [[1, 5, 9], [10, 11, 13], [12, 13, 15]], k = 8, n = 3; let lo = 1, hi = 15;
    const S = Strip(range(1, 15), 'first', '`count_up_to(limit) >= 8` ?'), sn = x => S.snap(lo - 1, hi - 1, x && x - 1);
    const view = (h = [], r, c, t) => grid(M, (i, j) => (i <= (h[j] ?? -1) ? 'yes ' : '') + (i === r && j === c ? 'now' : '')) + (t === undefined ? '' : facts({ 'Counted so far': t, 'Need': k }));
    add('init', 'The 8th smallest value is somewhere from 1 to 15.', view(), sn());
    while (lo < hi) {
      const mid = lo + hi >> 1; let r = 2, c = 0, t = 0, h = [];
      add('mid', `Guess the limit **${mid}**. How many elements are ≤ ${mid}?`, view(), sn(mid), { g: 1 });
      add('start', 'Start the staircase at the bottom-left.', view(h, r, c, t), sn(mid));
      while (r >= 0 && c < n) {
        if (M[r][c] <= mid) { t += r + 1; h = [...h]; h[c] = r; add('take', `${M[r][c]} ≤ ${mid}, so this whole column down to here counts: **+${r + 1}**. Step right.`, view(h, r, c, t), sn(mid)); c++; }
        else { add('up', `${M[r][c]} > ${mid}. Step up.`, view(h, r, c, t), sn(mid)); r--; }
      }
      const ok = t >= k; S.hit(mid - 1, ok);
      add('ret', `${t} elements are ≤ ${mid}. Is that at least ${k}? **${ok ? 'Yes' : 'No'}**.`, view(h, -1, -1, t), sn(mid));
      if (ok) { hi = mid; add('hi', `Enough, so try a smaller limit: \`high = ${hi}\`.`, view(h, -1, -1, t), sn()); }
      else { lo = mid + 1; add('lo', `Too few, so the limit must be larger: \`low = ${lo}\`.`, view(h, -1, -1, t), sn()); }
    }
    S.done(lo - 1); add('done', `The first limit with a count of at least 8 is **${lo}**, and it is in the matrix. 🎉`, grid(M, (i, j) => M[i][j] === lo ? 'win' : 'off'), sn(), { win: 1 });
    return lo;
  }, expect: 13,
  quiz: [['In this matrix `count_up_to(14) = 8` too. Why isn’t the answer 14?', ['14 is larger than every element', 'We want the first limit that has enough', 'The count for 14 is wrong, it should be 9'], 1, '13 already has 8. Between elements the count stays flat, and taking the first limit on that flat stretch lands on a real element.'],
    ['How would you count the entries ≤ `limit` in an m × n multiplication table?', ['Sum `min(limit // i, n)` over rows i', 'Sort all m · n entries', 'Use `limit // (m · n)`'], 0, 'Row i holds i, 2i, 3i, …, so `limit // i` of them are ≤ `limit`, capped at n. That solves LC 668.']],
  practice: [[1201, 'Ugly Number III', 'ugly-number-iii', 'Medium'], [668, 'Kth Smallest Number in Multiplication Table', 'kth-smallest-number-in-multiplication-table', 'Hard'], [719, 'Find K-th Smallest Pair Distance', 'find-k-th-smallest-pair-distance', 'Hard'], [878, 'Nth Magical Number', 'nth-magical-number', 'Hard']],
},
// ------------------------------------------------------------------ 5
{
  id: 'slope', emoji: '⛰️', name: 'Follow the slope', group: 'Unsorted-looking data',
  signal: 'Find any peak, or search a mountain',
  lc: [162, 'Find Peak Element', 'find-peak-element', 'Medium'],
  idea: ['The array isn’t sorted, yet O(log n) still works. Binary search only needs a **promise** you can keep while throwing half away. Here the promise is: “there is a peak between `low` and `high`.”',
    'Compare the middle with its right neighbor. If the ground rises to the right, walk that way: it must stop rising eventually, because beyond the edge counts as minus infinity. If it falls, a peak is at the middle or to its left.',
    'The strip below may flip more than once. That’s fine. Each step keeps a stretch with a false just before it and a true at its end, so **a** flip must be inside.'],
  cost: 'O(log n) time and O(1) space.',
  space: 'Indexes.', ask: '`nums[i] > nums[i+1]`: is it downhill from here?', why: 'It may flip many times. We always keep a half that surely contains one false-to-true flip.',
  problem: 'Return the index of any element larger than its neighbors. Neighboring values are never equal. Here: `nums = [1,3,5,4,2,6,8,7]`.',
  trap: 'If neighbors can be equal, a flat step tells you nothing about direction and this breaks.',
  code: `def findPeakElement(nums):
    low, high = 0, len(nums) - 1¤init
    while low < high:
        mid = (low + high) // 2¤mid
        if nums[mid] < nums[mid + 1]:¤q
            low = mid + 1¤lo
        else:
            high = mid¤hi
    return low¤done`,
  run(add) {
    const a = [1, 3, 5, 4, 2, 6, 8, 7], n = 8; let lo = 0, hi = 7;
    const v = a.map((x, i) => i === n - 1 || x > a[i + 1] ? 'T' : 'F');
    const sn = mid => ({ q: '`nums[i] > nums[i+1]`: downhill from here?', labels: range(0, 7), v: [...v], lo, hi, mid });
    const view = (mid, win) => `<div class="hills">${a.map((x, i) => `<div class="col"><div class="hill ${win === i ? 'win' : i < lo || i > hi ? 'off' : i === mid ? 'mid' : i === mid + 1 ? 'nb' : ''}" style="height:${x * 17}px"><b>${x}</b></div><small>${i}</small><div class="ptrs">${tags({ low: i === lo, mid: i === mid, high: i === hi })}</div></div>`).join('')}</div>`;
    add('init', 'Two peaks are hiding here. We only need one. Promise: a peak lies between `low` and `high`.', view(), sn());
    while (lo < hi) {
      const mid = lo + hi >> 1; add('mid', `Stand on index ${mid}, height ${a[mid]}.`, view(mid), sn(mid), { g: 1 });
      const up = a[mid] < a[mid + 1];
      add('q', `The right neighbor is ${a[mid + 1]}. The ground **${up ? 'rises' : 'falls'}** to the right.`, view(mid), sn(mid));
      if (up) { lo = mid + 1; add('lo', `Uphill means a peak is on the right: \`low = ${lo}\`.`, view(), sn()); }
      else { hi = mid; add('hi', `Downhill means a peak is here or on the left: \`high = ${hi}\`.`, view(), sn()); }
    }
    add('done', `Only index **${lo}** is left, so it must be a peak. We never even looked at the taller one at index 6. 🎉`, view(undefined, lo), sn(), { win: 1 });
    return lo;
  }, expect: 2,
  quiz: [['Does this find the highest peak?', ['Yes, always', 'No, just some peak', 'Only if n is a power of two'], 1, 'The promise covers “a peak”, not “the tallest”. Finding the maximum of an arbitrary array takes O(n).'],
    ['The middle is 4 and its right neighbor is 9. Why is a peak guaranteed on the right?', ['Because 9 must be the peak', 'Because the right half is sorted', 'The climb must end somewhere'], 2, 'Keep walking while it rises. The first time it stops, or at the edge, you’re on a peak.']],
  practice: [[852, 'Peak Index in a Mountain Array', 'peak-index-in-a-mountain-array', 'Medium'], [1901, 'Find a Peak Element II', 'find-a-peak-element-ii', 'Medium'], [1095, 'Find in Mountain Array', 'find-in-mountain-array', 'Hard']],
},
// ------------------------------------------------------------------ 6
{
  id: 'parity', emoji: '👯', name: 'Search an index property', group: 'Unsorted-looking data',
  signal: 'One item breaks a pattern in the positions',
  lc: [540, 'Single Element in a Sorted Array', 'single-element-in-a-sorted-array', 'Medium'],
  idea: ['Sometimes the values tell you nothing, but their **positions** do. Ask how the index relates to the value and look for where that relationship breaks.',
    'Every number here appears twice except one. Before the loner, pairs start at **even** indexes: 0-1, 2-3. The loner pushes everything along by one, so after it pairs start at **odd** indexes.',
    'So look only at even indexes and ask whether the pair is broken. It flips exactly once, at the loner.'],
  cost: 'O(log n) time and O(1) space.',
  space: 'Even indexes only.', ask: '`nums[i] != nums[i+1]` for even `i`', why: 'Pairs line up until the loner, and never line up again after it.',
  problem: 'Every element appears exactly twice except one. Find it in O(log n) time. Here: `nums = [1,1,2,3,3,4,4,8,8]`.',
  trap: 'If `mid` is odd, step back to `mid - 1` first. Otherwise you compare the wrong two cells.',
  code: `def singleNonDuplicate(nums):
    low, high = 0, len(nums) - 1¤init
    while low < high:
        mid = (low + high) // 2¤mid
        if mid % 2 == 1:
            mid -= 1¤even
        if nums[mid] == nums[mid + 1]:¤q
            low = mid + 2¤lo
        else:
            high = mid¤hi
    return nums[low]¤done`,
  run(add) {
    const a = [1, 1, 2, 3, 3, 4, 4, 8, 8]; let lo = 0, hi = 8;
    const S = Strip([0, 2, 4, 6, 8], 'first', 'Pair broken at even index `i`?'), sn = m => S.snap(lo / 2, hi / 2, m === undefined ? m : m / 2);
    const view = (mid, pair, win) => row(a, { lo, mid, hi, cls: i => win === i ? 'win' : i < lo || i > hi || win !== undefined ? 'off' : i === mid ? 'mid' : pair && i === mid + 1 ? 'nb' : '' });
    add('init', 'One of these has no twin. The strip only tracks even indexes.', view(), sn());
    while (lo < hi) {
      let mid = lo + hi >> 1;
      if (mid % 2) { add('mid', `The middle is index ${mid}, which is odd.`, view(mid), sn(), { g: 1 }); mid--; add('even', `Step back to the even index **${mid}**.`, view(mid), sn(mid)); }
      else add('mid', `The middle is index **${mid}**, already even.`, view(mid), sn(mid), { g: 1 });
      const same = a[mid] === a[mid + 1]; S.hit(mid / 2, !same);
      add('q', `Compare ${a[mid]} and ${a[mid + 1]}: the pair is **${same ? 'intact' : 'broken'}**.`, view(mid, 1), sn(mid));
      if (same) { lo = mid + 2; add('lo', `Everything up to here is paired up. Skip the pair: \`low = ${lo}\`.`, view(), sn()); }
      else { hi = mid; add('hi', `The loner is here or earlier: \`high = ${hi}\`.`, view(), sn()); }
    }
    S.done(lo / 2); add('done', `The loner is **${a[lo]}**, at index ${lo}. 🎉`, view(undefined, 0, lo), sn(), { win: 1 });
    return a[lo];
  }, expect: 2,
  quiz: [['In the kth missing positive number, `nums = [2,3,4,7,11]`. What position property do you search on?', ['`nums[i] % 2`', '`nums[i] − (i + 1)`', '`nums[i] − nums[i−1]`'], 1, 'With nothing missing, `nums[i] = i + 1`. So the difference counts how many numbers are missing so far, and it never decreases.'],
    ['The intact pair is at 4 and 5. Why `low = mid + 2`, not `mid + 1`?', ['Neither twin can be the loner', 'To avoid an infinite loop', 'Because the array is sorted'], 0, 'Both cells are ruled out. It also keeps `low` on an even index.']],
  practice: [[1539, 'Kth Missing Positive Number', 'kth-missing-positive-number', 'Easy'], [275, 'H-Index II', 'h-index-ii', 'Medium'], [1060, 'Missing Element in Sorted Array', 'missing-element-in-sorted-array', 'Medium', 1]],
},
// ------------------------------------------------------------------ 7
{
  id: 'duplicates', emoji: '🌀', name: 'When duplicates blind you', group: 'Unsorted-looking data',
  signal: 'Rotated array, and values can repeat',
  lc: [154, 'Find Minimum in Rotated Sorted Array II', 'find-minimum-in-rotated-sorted-array-ii', 'Hard'],
  idea: ['You know the rotated array without duplicates: compare `nums[mid]` with `nums[high]` and you know which side holds the minimum. Duplicates add a third case, where they are **equal** and you can’t tell.',
    'Don’t guess. Do the one thing that is still safe: `high -= 1`. The value you drop also sits at `mid`, so even if it was the minimum, a copy survives.',
    'The cost is real. On an array like `[1,1,1,0,1,1]` you may only shave one cell at a time, so the worst case is **O(n)**. No algorithm can avoid this, because one odd cell could hide anywhere among the equal ones.'],
  cost: 'O(log n) when ties are rare, **O(n)** in the worst case.',
  space: 'Indexes.', ask: 'Is `i` at or past the minimum?', why: 'It flips once, at the rotation point. But a tie at the middle doesn’t reveal the answer.',
  problem: 'A sorted array that may contain duplicates was rotated. Return its minimum. Here: `nums = [2,2,2,0,1,2]`.',
  trap: 'Compare with `nums[high]`, not `nums[low]`. If the range isn’t rotated at all, comparing with `low` sends you the wrong way.',
  code: `def findMin(nums):
    low, high = 0, len(nums) - 1¤init
    while low < high:
        mid = (low + high) // 2¤mid
        if nums[mid] > nums[high]:¤q
            low = mid + 1¤lo
        elif nums[mid] < nums[high]:¤q2
            high = mid¤hi
        else:
            high -= 1¤tie
    return nums[low]¤done`,
  run(add) {
    const a = [2, 2, 2, 0, 1, 2]; let lo = 0, hi = 5;
    const S = Strip(range(0, 5), 'first', 'Is `i` at or past the minimum?'), sn = m => S.snap(lo, hi, m);
    const view = (mid, win) => row(a, { lo, mid, hi, cls: i => win === i ? 'win' : win !== undefined || i < lo || i > hi ? 'off' : i === mid ? 'mid' : i === hi && mid !== undefined ? 'nb' : '' });
    add('init', 'Find the minimum. Note all the 2s on both ends.', view(), sn());
    while (lo < hi) {
      const mid = lo + hi >> 1; add('mid', `Middle is index ${mid}, value ${a[mid]}. Compare it with \`nums[high]\` = ${a[hi]}.`, view(mid), sn(mid), { g: 1 });
      if (a[mid] > a[hi]) { S.hit(mid, false); add('q', `${a[mid]} > ${a[hi]}: we’re on the high side, so the minimum is to the right.`, view(mid), sn(mid)); lo = mid + 1; add('lo', `Drop the middle and everything before it: \`low = ${lo}\`.`, view(), sn()); }
      else if (a[mid] < a[hi]) { S.hit(mid, true); add('q2', `${a[mid]} < ${a[hi]}: from the middle to \`high\` is sorted, so the minimum is here or to the left.`, view(mid), sn(mid)); hi = mid; add('hi', `Keep the middle, because it could be the minimum: \`high = ${hi}\`.`, view(), sn()); }
      else { hi--; add('tie', `**A tie!** ${a[mid]} = ${a[hi + 1]} tells us nothing. Drop one cell and try again: \`high = ${hi}\`. The strip learned nothing, so it still shows question marks.`, view(), sn()); }
    }
    S.done(lo); add('done', `The minimum is **${a[lo]}**. 🎉`, view(undefined, lo), sn(), { win: 1 });
    return a[lo];
  }, expect: 0,
  quiz: [['On a tie, why is `high -= 1` safe?', ['`nums[high]` can’t be the minimum', 'The same value still sits at `mid`', 'The loop will fix it later'], 1, '`nums[high]` could be the minimum, but `nums[mid]` is an equal copy inside the range.'],
    ['What is the running time when every element is equal?', ['O(1)', 'O(log n)', 'O(n)'], 2, 'Every comparison is a tie, so you drop one cell each time.']],
  practice: [[153, 'Find Minimum in Rotated Sorted Array', 'find-minimum-in-rotated-sorted-array', 'Medium'], [81, 'Search in Rotated Sorted Array II', 'search-in-rotated-sorted-array-ii', 'Medium']],
},
// ------------------------------------------------------------------ 8
{
  id: 'window', emoji: '🪟', name: 'Search for a window', group: 'Clever search spaces',
  signal: '“K closest”, or the best block of fixed size',
  lc: [658, 'Find K Closest Elements', 'find-k-closest-elements', 'Medium'],
  idea: ['The answer is a block of `k` neighbors. Don’t search for an element. Search for the block’s **left edge**, because once you know where it starts, you know everything.',
    'Compare the window starting at `i` with the one starting at `i+1`. They share almost everything. The only difference is whether you keep `arr[i]` or swap it for `arr[i+k]`. So ask which of those two is closer to `x`.',
    'That gives O(log(n − k)) for the search, better than finding `x` and expanding outward.'],
  cost: 'O(log(n − k)) to search, plus O(k) to copy the answer.',
  space: 'Left edges from 0 to `n − k`.', ask: '`x − arr[i] <= arr[i+k] − x`: stop sliding right?', why: 'Rearranged, it says `arr[i] + arr[i+k] >= 2x`. Both terms only grow as `i` grows.',
  problem: 'Return the `k` elements closest to `x`, in sorted order. On a tie, prefer the smaller one. Here: `arr = [1,3,4,7,8,9,12,15]`, `k = 3`, `x = 8`.',
  trap: 'Don’t use absolute values. With duplicates, `abs()` can make both sides equal and send you the wrong way.',
  code: `def findClosestElements(arr, k, x):
    low, high = 0, len(arr) - k¤init
    while low < high:
        mid = (low + high) // 2¤mid
        if x - arr[mid] > arr[mid + k] - x:¤q
            low = mid + 1¤lo
        else:
            high = mid¤hi
    return arr[low:low + k]¤done`,
  run(add) {
    const a = [1, 3, 4, 7, 8, 9, 12, 15], k = 3, x = 8; let lo = 0, hi = 5;
    const S = Strip(range(0, 5), 'first', 'Start at `i`: stop sliding right?'), sn = m => S.snap(lo, hi, m);
    const view = (mid, win) => row(a, { lo, mid, hi, cls: i => win !== undefined ? (i >= win && i < win + k ? 'win' : 'off') : mid === undefined ? '' : i === mid ? 'mid' : i === mid + k ? 'nb' : i > mid && i < mid + k ? 'in' : 'off' });
    add('init', 'A window of 3 can start at index 0 to 5. `low`, `mid` and `high` are all possible **left edges**.', view(), sn());
    while (lo < hi) {
      const mid = lo + hi >> 1, L = x - a[mid], R = a[mid + k] - x;
      add('mid', `Try the window starting at ${mid}. Should it slide one to the right? That would swap **${a[mid]}** for **${a[mid + k]}**.`, view(mid), sn(mid), { g: 1 });
      const slide = L > R; S.hit(mid, !slide);
      add('q', `8 − ${a[mid]} = ${L} and ${a[mid + k]} − 8 = ${R}. ${slide ? `${a[mid + k]} is closer, so **slide**.` : `${a[mid]} is ${L === R ? 'tied' : 'closer'}, so **stay**.`}`, view(mid), sn(mid));
      if (slide) { lo = mid + 1; add('lo', `The window starts further right: \`low = ${lo}\`.`, view(), sn()); }
      else { hi = mid; add('hi', `The window starts here or further left: \`high = ${hi}\`.`, view(), sn()); }
    }
    S.done(lo); add('done', `The window starts at ${lo}: **[${a.slice(lo, lo + k)}]**. 🎉`, view(undefined, lo), sn(), { win: 1 });
    return a.slice(lo, lo + k);
  }, expect: [7, 8, 9],
  quiz: [['Why does the search end at `n − k`?', ['The last window that fits starts there', 'It only saves time, `n − 1` works just as well', 'Because x can’t be further right'], 0, 'It also keeps `arr[mid + k]` in bounds, since `mid` is always less than `high`.'],
    ['`arr[mid]` and `arr[mid+k]` are equally far from x. What should happen?', ['Slide right by one', 'Return `mid` at once', 'Stay where you are'], 2, 'Ties go to the smaller element, which is on the left. That’s why the condition to slide is a strict `>`.']],
  practice: [[1838, 'Frequency of the Most Frequent Element', 'frequency-of-the-most-frequent-element', 'Medium'], [2009, 'Minimum Number of Operations to Make Array Continuous', 'minimum-number-of-operations-to-make-array-continuous', 'Hard']],
},
// ------------------------------------------------------------------ 9
{
  id: 'partition', emoji: '✂️', name: 'Search for a cut', group: 'Clever search spaces',
  signal: 'Median or k-th of two sorted arrays, no merging',
  lc: [4, 'Median of Two Sorted Arrays', 'median-of-two-sorted-arrays', 'Hard'],
  idea: ['Cut both lists so that the left sides together hold **half of all the numbers**. If you take `i` numbers from the shorter list A, you must take `j = half − i` from the longer list B. So there’s only **one** thing to search.',
    'Four numbers stand at the cut: `leftA` and `rightA`, `leftB` and `rightB`. Both lists are sorted, so you only have to compare **across**: `leftA <= rightB` and `leftB <= rightA`. If both are true, everything on the left is ≤ everything on the right.',
    'If `leftA` is too large, you took too many from A, so `r` moves. If not, `leftB` is too large. Then you took too few from A, so `l` moves.'],
  cost: 'O(log(min(m, n))), because you only search the shorter array.',
  space: '`i`, how many numbers to take from the shorter array: 0 to `len(nums1)`.', ask: '`leftA <= rightB and leftB <= rightA`: is this the right cut?', why: 'If `leftA > rightB`, a larger `i` only makes it worse. If `leftB > rightA`, a smaller `i` does. So after each try, you know the direction.',
  problem: 'Return the median of two sorted arrays in logarithmic time. Here: `nums1 = [1,3,8,15,18]`, `nums2 = [7,9,12,19,21,25]`.',
  trap: 'Always search the shorter array. Otherwise `j` can go below 0. And if a side is empty, there’s no neighbor: −∞ on the left and ∞ on the right never get in the way.',
  code: `def findMedianSortedArrays(nums1, nums2):
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    total = len(nums1) + len(nums2)
    half = (total + 1) // 2¤half
    l, r = 0, len(nums1)¤init
    while l <= r:
        i = (l + r) // 2¤mid
        j = half - i¤mid
        leftA = nums1[i - 1] if i > 0 else float('-inf')¤q
        rightA = nums1[i] if i < len(nums1) else float('inf')¤q
        leftB = nums2[j - 1] if j > 0 else float('-inf')¤q
        rightB = nums2[j] if j < len(nums2) else float('inf')¤q
        if leftA <= rightB and leftB <= rightA:¤q
            if total % 2:¤done
                return max(leftA, leftB)¤done
            return (max(leftA, leftB) + min(rightA, rightB)) / 2
        elif leftA > rightB:
            r = i - 1¤hi
        else:
            l = i + 1¤lo`,
  run(add) {
    const A = [1, 3, 8, 15, 18], B = [7, 9, 12, 19, 21, 25], half = 6; let l = 0, r = 5;
    const cut = (arr, c, hot, name, win) => `<div class="cutrow"><b>${name}</b>${arr.map((v, i) => `${i === c ? '<span class="cut">✂️</span>' : ''}<div class="cell ${win !== undefined && v === win ? 'win' : hot && (i === c || i === c - 1) ? 'now' : ''} ${c === undefined ? '' : i < c ? 'yes' : 'no'}">${v}</div>`).join('')}${c === arr.length ? '<span class="cut">✂️</span>' : ''}</div>`;
    const view = (i, hot, win) => cut(A, i, hot, 'A', win) + cut(B, i === undefined ? i : half - i, hot, 'B', win) + (i === undefined ? '' : facts({ 'Left side': `${i} from A + ${half - i} from B`, 'Needs': half }));
    add('half', '11 numbers in total, so the left side needs 6 of them. The median will be the largest one on the left.', view());
    while (l <= r) {
      const i = l + r >> 1, j = half - i, [la, ra, lb, rb] = [A[i - 1], A[i], B[j - 1], B[j]];
      add('mid', `Take **${i}** from A, which forces **${j}** from B.`, view(i), undefined, { g: 1 });
      const many = la > rb, few = !many && lb > ra;
      add('q', `At the cut stand ${la} and ${ra} in A, and ${lb} and ${rb} in B. ${many ? `${la} > ${rb}: that’s **too many** from A.` : few ? `${la} ≤ ${rb} is fine, but ${lb} > ${ra}: that’s **too few** from A.` : `${la} ≤ ${rb} and ${lb} ≤ ${ra}: **both are fine**, so this is the cut.`}`, view(i, 1));
      if (many) { r = i - 1; add('hi', `The ${la} doesn’t belong on the left. Take fewer from A: \`r = ${r}\`.`, view(i)); }
      else if (few) { l = i + 1; add('lo', `The ${ra} belongs on the left, too. Take more from A: \`l = ${l}\`.`, view(i)); }
      else { const med = Math.max(la, lb); add('done', `11 is odd, so the median is the largest number on the left: max(${la}, ${lb}) = **${med}**. 🎉`, view(i, 0, med), undefined, { win: 1 }); return med; }
    }
  }, expect: 12,
  quiz: [['Why is there only one variable to search, though there are two cuts?', ['Both arrays have the same length', 'The second cut is always in the middle', 'The left side has a fixed size'], 2, 'Once you pick `i`, `j` follows from it. Look for this whenever two choices are tied together by a fixed sum.'],
    ['How do you turn this into “k-th smallest of two sorted arrays”?', ['Replace `half` with `k`', 'Run the whole search k times', 'Take element k of the longer array'], 0, 'The largest value on a left side of size k is the k-th smallest. Keep `i` in a range where `j` stays between 0 and `len(nums2)`.']],
  practice: [[2035, 'Partition Array Into Two Arrays to Minimize Sum Difference', 'partition-array-into-two-arrays-to-minimize-sum-difference', 'Hard'], [2040, 'Kth Smallest Product of Two Sorted Arrays', 'kth-smallest-product-of-two-sorted-arrays', 'Hard'], [3134, 'Find the Median of the Uniqueness Array', 'find-the-median-of-the-uniqueness-array', 'Hard']],
},
// ------------------------------------------------------------------ 10
{
  id: 'prefix', emoji: '🎯', name: 'Search prefix sums', group: 'Inside other algorithms',
  signal: 'Positive numbers, plus running totals or weights',
  lc: [528, 'Random Pick with Weight', 'random-pick-with-weight', 'Medium'],
  idea: ['An unsorted array becomes searchable once you turn it into something that **is** sorted. Running totals of positive numbers always go up, so prefix sums are a free sorted array.',
    'To pick an index by weight, lay the weights end to end like planks on a wall and throw a dart. Longer planks get hit more often. Which plank did it hit? The first one whose running total reaches the dart.'],
  cost: 'O(n) once to build the totals, then O(log n) per pick.',
  space: 'Indexes of the prefix array.', ask: '`prefix[i] >= dart`', why: 'Weights are positive, so the running total never goes down.',
  problem: 'Return index `i` with probability `w[i] / sum(w)`. Here: `w = [3,1,4,2,5,1,3]`, and the dart lands on 12.',
  trap: 'If the numbers can be negative, prefix sums are no longer sorted and this trick fails. That’s why LC 862 needs a deque.',
  code: `import random

class Solution:
    def __init__(self, w):
        self.prefix = []
        total = 0
        for weight in w:
            total += weight
            self.prefix.append(total)¤build

    def pickIndex(self):
        dart = random.randint(1, self.prefix[-1])¤dart
        low, high = 0, len(self.prefix) - 1¤init
        while low < high:
            mid = (low + high) // 2¤mid
            if self.prefix[mid] >= dart:¤q
                high = mid¤hi
            else:
                low = mid + 1¤lo
        return low¤done`,
  run(add) {
    const w = [3, 1, 4, 2, 5, 1, 3], p = []; w.reduce((s, x) => (p.push(s + x), s + x), 0); const d = 12; let lo = 0, hi = 6;
    const S = Strip(range(0, 6), 'first', '`prefix[i] >= 12` ?'), sn = m => S.snap(lo, hi, m);
    const view = (mid, dart, win) => `<div class="planks">${w.map((x, i) => `<div class="g${i % 4} ${win === i ? 'hit' : win !== undefined ? 'off' : ''}" style="flex:${x}">${x}</div>`).join('')}${dart ? `<span style="left:${(d - .5) / 19 * 100}%">🎯</span>` : ''}</div>` +
      row(p, { label: 'Running totals', lo, mid, hi, cls: i => win === i ? 'win' : i < lo || i > hi ? 'off' : i === mid ? 'mid' : '' });
    add('build', 'Lay the weights end to end. The running totals mark where each plank ends.', view(), null);
    add('dart', 'Throw a dart at a random spot from 1 to 19. Say it lands on **12**.', view(undefined, 1), null);
    add('init', 'Which plank is that? Find the first running total that is at least 12.', view(undefined, 1), sn());
    while (lo < hi) {
      const mid = lo + hi >> 1; add('mid', `Check index ${mid}: this plank ends at ${p[mid]}.`, view(mid, 1), sn(mid), { g: 1 });
      const ok = p[mid] >= d; S.hit(mid, ok);
      add('q', `Is ${p[mid]} ≥ 12? **${ok ? 'Yes' : 'No'}**, so the dart is ${ok ? 'on this plank or an earlier one' : 'further right'}.`, view(mid, 1), sn(mid));
      if (ok) { hi = mid; add('hi', `Keep this plank in the running: \`high = ${hi}\`.`, view(undefined, 1), sn()); } else { lo = mid + 1; add('lo', `Rule out this plank and all before it: \`low = ${lo}\`.`, view(undefined, 1), sn()); }
    }
    S.done(lo); add('done', `The dart hit plank **${lo}**, which has weight ${w[lo]}. It gets picked 5 times in 19. 🎉`, view(undefined, 1, lo), sn(), { win: 1 });
    return lo;
  }, expect: 4,
  quiz: [['Why throw from 1 to total, not 0 to total?', ['Throwing 0 would crash the search', '0 would make the first plank too likely', 'It makes no difference to the odds'], 1, 'There are exactly `total` equally likely spots, and 1 to total covers each once. A 0 would be an extra spot that always lands on the first plank.'],
    ['Which problem can’t use binary search on prefix sums directly?', ['Shortest subarray with sum ≥ target, all positive', 'Shortest subarray with sum ≥ k, negatives allowed', 'How many cheapest items fit in a budget'], 1, 'Negatives make prefix sums go down as well as up, so there may be many flips.']],
  practice: [[2389, 'Longest Subsequence With Limited Sum', 'longest-subsequence-with-limited-sum', 'Easy'], [209, 'Minimum Size Subarray Sum', 'minimum-size-subarray-sum', 'Medium'], [2055, 'Plates Between Candles', 'plates-between-candles', 'Medium'], [2602, 'Minimum Operations to Make All Array Elements Equal', 'minimum-operations-to-make-all-array-elements-equal', 'Medium'], [1292, 'Maximum Side Length of a Square with Sum ≤ Threshold', 'maximum-side-length-of-a-square-with-sum-less-than-or-equal-to-threshold', 'Medium']],
},
// ------------------------------------------------------------------ 11
{
  id: 'patience', emoji: '🃏', name: 'Patience sorting', group: 'Inside other algorithms',
  signal: 'Longest increasing anything, n up to 100,000',
  lc: [300, 'Longest Increasing Subsequence', 'longest-increasing-subsequence', 'Medium'],
  idea: ['You know the O(n²) dynamic programming answer. To reach O(n log n), keep a small list called `tails`. `tails[i]` is the **smallest number that can end** an increasing subsequence of length `i + 1`.',
    'A smaller tail is always better, because more numbers can follow it. For each new number, find the first tail ≥ it and replace that tail. If there isn’t one, the number extends your longest subsequence.',
    '`tails` always stays sorted, and that is what lets you binary search it.'],
  cost: 'O(n log n) time and O(n) space.',
  space: 'Positions in `tails`, plus one past the end.', ask: '`tails[i] >= num`', why: 'A longer subsequence contains a shorter one with a smaller tail, so `tails` is strictly increasing.',
  problem: 'Return the length of the longest strictly increasing subsequence. Here: `nums = [10,9,2,5,3,7,101,18]`.',
  trap: '`tails` is not the subsequence itself. Its length is right, but its contents can mix numbers that never appear in that order.',
  code: `def lengthOfLIS(nums):
    tails = []¤init
    for num in nums:¤next
        low, high = 0, len(tails)¤next
        while low < high:
            mid = (low + high) // 2¤mid
            if tails[mid] >= num:
                high = mid¤hi
            else:
                low = mid + 1¤lo
        if low == len(tails):
            tails.append(num)¤push
        else:
            tails[low] = num¤swap
    return len(tails)¤done`,
  run(add) {
    const a = [10, 9, 2, 5, 3, 7, 101, 18]; let t = [];
    const view = (k, lo, mid, hi, hot) => row(a, { label: 'nums', idx: false, max: 52, cls: i => i === k ? 'now' : i < k ? 'off' : '' }) +
      row([...t, ''], { label: 'tails', names: [...t.map((_, i) => 'len ' + (i + 1)), 'new'], lo, mid, hi, max: 72, cls: i => i === t.length ? 'ghost' : i === hot ? 'win' : i === mid ? 'mid' : '' });
    add('init', 'Start with no tails at all.', view(-1), null);
    a.forEach((x, k) => {
      let lo = 0, hi = t.length; const S = Strip([...range(0, hi)].map(i => i === hi ? 'new' : i), 'first', `\`tails[i] >= ${x}\` ?`), sn = m => S.snap(lo, hi, m);
      add('next', `Next number: **${x}**. Where does it go?`, view(k, lo, undefined, hi), sn(), { g: 1 });
      while (lo < hi) {
        const mid = lo + hi >> 1, ok = t[mid] >= x; S.hit(mid, ok); const m = `Is the tail ${t[mid]} ≥ ${x}? **${ok ? 'Yes' : 'No'}**. `, old = [lo, hi];
        ok ? hi = mid : lo = mid + 1;
        add(ok ? 'hi' : 'lo', m + (ok ? `\`high = ${hi}\`.` : `\`low = ${lo}\`.`), view(k, old[0], mid, old[1]), S.snap(old[0], old[1], mid));
      }
      S.done(lo);
      if (lo === t.length) { t = [...t, x]; add('push', `No tail is ≥ ${x}, so it **extends** the longest run. Length is now ${t.length}.`, view(k, undefined, undefined, undefined, lo), sn()); }
      else { const o = t[lo]; t = [...t]; t[lo] = x; add('swap', `${x} replaces ${o}: ${o === x ? 'no change' : `runs of length ${lo + 1} can now end on something smaller`}.`, view(k, undefined, undefined, undefined, lo), sn()); }
    });
    add('done', `The longest increasing subsequence has length **${t.length}**, for example 2, 3, 7, 18. 🎉`, view(a.length), null, { win: 1 });
    return t.length;
  }, expect: 4,
  quiz: [['For the longest **non-decreasing** subsequence, what changes?', ['Sort the numbers first', 'Ask `tails[i] > num` instead of `>= num`', 'Nothing at all'], 1, 'Equal numbers may now sit side by side, so an equal tail shouldn’t be replaced. That’s `bisect_right`.'],
    ['In Russian Doll Envelopes, why sort equal widths by height **descending**?', ['So equal widths can’t be nested', 'So the sort itself runs faster', 'So the tallest envelope always comes first'], 0, 'With `[[3,3],[3,4]]` sorted ascending, the heights 3, 4 would look like a nesting of 2. Descending gives 4, 3, which correctly counts 1.']],
  practice: [[1964, 'Find the Longest Valid Obstacle Course at Each Position', 'find-the-longest-valid-obstacle-course-at-each-position', 'Hard'], [354, 'Russian Doll Envelopes', 'russian-doll-envelopes', 'Hard'], [1671, 'Minimum Number of Removals to Make Mountain Array', 'minimum-number-of-removals-to-make-mountain-array', 'Hard'], [2111, 'Minimum Operations to Make the Array K-Increasing', 'minimum-operations-to-make-the-array-k-increasing', 'Hard']],
},
// ------------------------------------------------------------------ 12
{
  id: 'dp-lookup', emoji: '🗓️', name: 'Speed up a DP lookup', group: 'Inside other algorithms',
  signal: 'Non-overlapping intervals with profits',
  lc: [1235, 'Maximum Profit in Job Scheduling', 'maximum-profit-in-job-scheduling', 'Hard'],
  idea: ['Many dynamic programs ask “what was the best I could do **before** this point?” If the earlier states are sorted by time, binary search finds that point in O(log n), with no scan.',
    'Sort jobs by end time. For each job you either skip it, or take it and add the best profit from all jobs that end by its start. Binary search counts how many of those there are.'],
  cost: 'O(n log n): the sort, plus one O(log n) lookup per job.',
  space: 'Jobs already processed, sorted by end time.', ask: '`ends[i] > start`: does job `i` clash?', why: 'The jobs are sorted by end time, so once one ends too late, all later ones do too.',
  problem: 'Pick non-overlapping jobs for the most total profit. A job may start exactly when another ends. Here: 5 jobs, as `(start, end, profit)`.',
  trap: 'Ending exactly at your start is allowed, so the test is `>`, not `>=`. One character decides whether you pass.',
  code: `def jobScheduling(startTime, endTime, profit):
    jobs = sorted(zip(startTime, endTime, profit),
                  key=lambda job: job[1])¤sort
    ends = [job[1] for job in jobs]
    best = [0]¤init
    for i, (start, end, gain) in enumerate(jobs):¤next
        low, high = 0, i
        while low < high:
            mid = (low + high) // 2
            if ends[mid] > start:
                high = mid¤hi
            else:
                low = mid + 1¤lo
        best.append(max(best[i], best[low] + gain))¤dp
    return best[-1]¤done`,
  run(add) {
    const J = [[1, 3, 20], [2, 5, 20], [4, 6, 70], [6, 9, 60], [3, 10, 100]], dp = [0];
    const view = (k, mid, ok, src) => `<div class="gantt">${J.map(([s, e, p], i) => `<div class="${i === k ? 'now' : i === mid ? 'mid' : ok !== undefined && i < ok ? 'yes' : i > k ? 'off' : ''}"><small>Job ${i}</small><div><i style="left:${(s - 1) / 9 * 100}%;width:${(e - s) / 9 * 100}%">$${p}</i></div><small>${s}–${e}</small></div>`).join('')}</div>` +
      row([...dp, ...Array(6 - dp.length).fill('')], { label: 'dp: best profit using the first i jobs', max: 60, cls: i => i === src ? 'mid' : i === dp.length - 1 ? 'win' : i >= dp.length ? 'ghost' : '' });
    add('sort', 'Sort the jobs by **end** time. `best[0] = 0`: no jobs, no profit.', view(-1), null);
    J.forEach(([s, e, p], k) => {
      let lo = 0, hi = k; const S = Strip(range(0, k).map(i => i === k ? 'none' : i), 'first', `\`ends[i] > ${s}\`: clashes with job ${k}?`), sn = m => S.snap(lo, hi, m);
      add('next', `Job ${k} runs ${s} to ${e} for $${p}. How many earlier jobs finish by time ${s}?`, view(k), sn(), { g: 1 });
      while (lo < hi) {
        const mid = lo + hi >> 1, bad = J[mid][1] > s, o = [lo, hi]; S.hit(mid, bad); bad ? hi = mid : lo = mid + 1;
        add(bad ? 'hi' : 'lo', `Job ${mid} ends at ${J[mid][1]}. ${bad ? `That’s after ${s}, so it **clashes**: \`high = ${hi}\`.` : `That’s by ${s}, so it’s **fine**: \`low = ${lo}\`.`}`, view(k, mid), S.snap(o[0], o[1], mid));
      }
      S.done(lo); const take = dp[lo] + p, skip = dp[k]; dp.push(Math.max(take, skip));
      add('dp', `${lo} earlier job${lo === 1 ? '' : 's'} fit${lo === 1 ? 's' : ''}. Take: ${dp[lo]} + ${p} = **${take}**. Skip: **${skip}**. Keep ${dp[k + 1]}.`, view(k, undefined, lo, lo), sn());
    });
    add('done', `The best profit is **$${dp[5]}**, from jobs 0, 2 and 3. 🎉`, view(-1, undefined, undefined).replace(/<div class="off"><small>Job ([023])/g, '<div class="yes"><small>Job $1'), null, { win: 1 });
    return dp[5];
  }, expect: 150,
  quiz: [['What does the binary search replace?', ['Sorting the jobs by their end time', 'Scanning back for a compatible job', 'Choosing whether to skip or take a job'], 1, 'The DP is the same. Only the lookup drops from O(n) to O(log n).'],
    ['Why is `best[low]` enough, without checking every compatible job?', ['The jobs are sorted by profit', 'Only one earlier job can fit', 'It’s already the best of the first `low` jobs'], 2, '`best` never goes down, so the entry furthest right that is still allowed is the best one.']],
  practice: [[2008, 'Maximum Earnings From Taxi', 'maximum-earnings-from-taxi', 'Medium'], [2054, 'Two Best Non-Overlapping Events', 'two-best-non-overlapping-events', 'Medium'], [1751, 'Maximum Number of Events That Can Be Attended II', 'maximum-number-of-events-that-can-be-attended-ii', 'Hard']],
},
// ------------------------------------------------------------------ 13
{
  id: 'graph-check', emoji: '🌊', name: 'Binary search + graph check', group: 'Inside other algorithms',
  signal: 'Path whose worst step is as small as possible',
  lc: [778, 'Swim in Rising Water', 'swim-in-rising-water', 'Hard'],
  idea: ['The check inside your binary search can be a whole algorithm. If the problem asks for a path whose **worst** cell is as small as possible, guess that worst value and ask whether a path exists.',
    'With the guess fixed, every cell is simply open or closed, and a plain DFS or BFS answers the question. A hard optimization becomes an easy reachability test, run about log n times.'],
  cost: 'O(n²) per flood and about 2 log n floods: **O(n² log n)**.',
  space: 'Water levels from 0 to n² − 1.', ask: 'Can you reach the far corner using only cells ≤ `time`?', why: 'Rising water only opens more cells. No path is ever lost.',
  problem: 'At time `t` you can swim through any cell with height ≤ `t`. Find the least time to get from the top-left to the bottom-right. Here: a 4 × 4 grid.',
  trap: 'Check the starting cell too. If `grid[0][0] > time` you can’t even begin.',
  code: `def swimInWater(grid):
    n = len(grid)
    def can_cross(time):
        if grid[0][0] > time:
            return False
        stack, seen = [(0, 0)], {(0, 0)}¤start
        while stack:
            row, col = stack.pop()¤pop
            if row == col == n - 1:
                return True¤yes
            neighbors = ((row + 1, col), (row - 1, col),
                         (row, col + 1), (row, col - 1))
            for near_row, near_col in neighbors:
                if (0 <= near_row < n and 0 <= near_col < n
                        and (near_row, near_col) not in seen
                        and grid[near_row][near_col] <= time):
                    seen.add((near_row, near_col))
                    stack.append((near_row, near_col))
        return False¤no

    low, high = 0, n * n - 1¤init
    while low < high:
        mid = (low + high) // 2¤mid
        if can_cross(mid):
            high = mid¤hi
        else:
            low = mid + 1¤lo
    return low¤done`,
  run(add) {
    const G = [[0, 2, 7, 10], [1, 13, 3, 11], [9, 4, 12, 14], [15, 5, 6, 8]], n = 4; let lo = 0, hi = 15;
    const S = Strip(range(0, 15), 'first', '`can_cross(time)`: a path exists at level t?'), sn = m => S.snap(lo, hi, m);
    const view = (t, vis = [], cur) => grid(G, (r, c) => { const k = r * 4 + c; return (k === cur ? 'now ' : '') + (vis.includes(k) ? 'yes' : t === undefined ? '' : G[r][c] <= t ? 'water' : 'off'); });
    add('init', 'Swim from the top-left to the bottom-right. The answer is a water level from 0 to 15.', view(), sn());
    while (lo < hi) {
      const mid = lo + hi >> 1; add('mid', `Raise the water to **t = ${mid}**. Blue cells are open, dim cells are still dry.`, view(mid), sn(mid), { g: 1 });
      const st = [0], seen = new Set([0]); let vis = [], ok = false;
      while (st.length) {
        const k = st.pop(), r = k >> 2, c = k & 3; vis = [...vis, k];
        if (k === 15) { ok = true; break; }
        for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (a >= 0 && b >= 0 && a < n && b < n && !seen.has(a * 4 + b) && G[a][b] <= mid) { seen.add(a * 4 + b); st.push(a * 4 + b); }
        add('pop', `Swim to the cell of height ${G[r][c]}. ${st.length ? `${st.length} more waiting to be explored.` : 'Nothing else to explore.'}`, view(mid, vis, k), sn(mid));
      }
      S.hit(mid, ok); add(ok ? 'yes' : 'no', ok ? `Reached the far corner: **true**. Any higher level works too.` : `Stuck, with nowhere left to go: **false**. Any lower level fails too.`, view(mid, vis, ok ? 15 : -1), sn(mid));
      if (ok) { hi = mid; add('hi', `Try less water: \`high = ${hi}\`.`, view(mid, vis), sn()); } else { lo = mid + 1; add('lo', `More water needed: \`low = ${lo}\`.`, view(mid, vis), sn()); }
    }
    S.done(lo); add('done', `At **t = ${lo}** the path 0, 1, 9, 4, 5, 6, 8 opens up. Its worst cell is ${lo}. 🎉`, view(lo, [0, 4, 8, 9, 13, 14, 15]), sn(), { win: 1 });
    return lo;
  }, expect: 9,
  quiz: [['What is the total cost on an n × n grid?', ['O(n² log n)', 'O(n³ log n)', 'O(n²)'], 0, 'Each DFS is O(n²), and there are log(n²) = 2 log n guesses.'],
    ['Which other approach also solves this?', ['Plain BFS, counting the steps to the corner', 'Greedy, always stepping to the lowest neighbor', 'Dijkstra, with the max instead of the sum'], 2, 'Union-find by height works too. Naming them in an interview is worth points. Binary search plus DFS is often the easiest to get right.']],
  practice: [[1631, 'Path With Minimum Effort', 'path-with-minimum-effort', 'Medium'], [2812, 'Find the Safest Path in a Grid', 'find-the-safest-path-in-a-grid', 'Medium'], [1970, 'Last Day Where You Can Still Cross', 'last-day-where-you-can-still-cross', 'Hard'], [2258, 'Escape the Spreading Fire', 'escape-the-spreading-fire', 'Hard']],
},
// ------------------------------------------------------------------ 14
{
  id: 'real-numbers', emoji: '📏', name: 'Search the real numbers', group: 'Decimals and ratios',
  signal: 'The answer is a fraction or a decimal',
  lc: [786, 'K-th Smallest Prime Fraction', 'k-th-smallest-prime-fraction', 'Medium'],
  idea: ['With decimals there is no next value, so `mid + 1` makes no sense. Use `low = mid` and `high = mid`, and stop when the range is small enough or when you have what you need.',
    'Here it teams up with counting. Guess a decimal `mid` and count the fractions ≤ `mid`. While counting, remember the **largest** of them. When the count is exactly `k`, that one is the answer.',
    'Counting is fast because of two pointers: as the top number grows, the bottom one must grow too, so `bottom` never moves back.'],
  cost: 'O(n) per guess. Two of these fractions differ by at least 1 / max², so about 2 log(max) guesses are enough.',
  space: 'All decimals between 0 and 1.', ask: 'Are at least `k` fractions ≤ `mid`?', why: 'A larger `mid` can only let in more fractions.',
  problem: 'From a sorted array of 1 and primes, form every fraction `arr[i] / arr[j]` with `i < j`. Return the k-th smallest. Here: `arr = [1,2,3,5,7]`, `k = 5`.',
  trap: 'Never write `while low < high` with decimals. Rounding can keep them apart forever. Loop a fixed number of times, or stop at a tolerance.',
  code: `def kthSmallestPrimeFraction(arr, k):
    n = len(arr)
    low, high = 0.0, 1.0¤init
    while True:
        mid = (low + high) / 2¤mid
        count, best, bottom = 0, [0, 1], 1
        for top in range(n - 1):
            while bottom < n and arr[top] > mid * arr[bottom]:
                bottom += 1
            if bottom == n:
                break¤brk
            count += n - bottom¤count
            if arr[top] * best[1] > best[0] * arr[bottom]:
                best = [arr[top], arr[bottom]]
        if count == k:
            return best¤done
        if count < k:
            low = mid¤lo
        else:
            high = mid¤hi`,
  run(add) {
    const a = [1, 2, 3, 5, 7], k = 5, n = 5; let lo = 0, hi = 1; const S = Line(0, 1, 'first', 'At least 5 fractions ≤ `mid` ?');
    const view = (mid, upto, best, cnt) => `<div class="grid frac" style="grid-template-columns:repeat(4,minmax(0,84px))">${range(0, 3).map(i => range(1, 4).map(j => i < j ? `<div class="cell ${best && best[0] === a[i] && best[1] === a[j] ? 'win' : mid !== undefined && i <= upto && a[i] / a[j] <= mid ? 'yes' : ''} ${i === upto && mid !== undefined && cnt >= 0 ? 'rowhot' : ''}">${a[i]}/${a[j]}<small>${(a[i] / a[j]).toFixed(3)}</small></div>` : '<div></div>').join('')).join('')}</div>` + (mid === undefined ? '' : facts({ x: num(mid), Counted: cnt ?? 0, Need: k }));
    add('init', 'All ten fractions. Rows share a top number, and values shrink as you go right.', view(), S.snap(lo, hi));
    for (;;) {
      const mid = (lo + hi) / 2; add('mid', `Guess **${num(mid)}**, the exact halfway point.`, view(mid, -1), S.snap(lo, hi, mid), { g: 1 });
      let cnt = 0, best = [0, 1], j = 1;
      for (let i = 0; i < n - 1; i++) {
        while (j < n && a[i] > mid * a[j]) j++;
        if (j === n) { add('brk', `Even ${a[i]}/${a[n - 1]} is too big, so stop here.`, view(mid, i, best, cnt), S.snap(lo, hi, mid)); break; }
        cnt += n - j; if (a[i] * best[1] > best[0] * a[j]) best = [a[i], a[j]];
        add('count', `With ${a[i]} on top, the first fraction that’s small enough is ${a[i]}/${a[j]}, and the rest of the row is smaller: **+${n - j}**. Largest so far: ${best[0]}/${best[1]}.`, view(mid, i, best, cnt), S.snap(lo, hi, mid));
      }
      if (cnt === k) { add('done', `Exactly **5** fractions are ≤ ${num(mid)}, and the largest is **${best[0]}/${best[1]}**. That’s the 5th smallest. 🎉`, view(mid, 3, best, cnt), S.snap(lo, hi, mid), { win: 1 }); return best; }
      if (cnt < k) { lo = mid; add('lo', `Only ${cnt}, too few. No +1 here: \`low = ${num(lo)}\`.`, view(mid, 3, best, cnt), S.snap(lo, hi)); }
      else { hi = mid; add('hi', `${cnt} is too many. No −1 here: \`high = ${num(hi)}\`.`, view(mid, 3, best, cnt), S.snap(lo, hi)); }
    }
  }, expect: [2, 5],
  quiz: [['You need an answer within 0.000001 and the range is 0 to 1. About how many guesses?', ['20', '1,000', '1,000,000'], 0, 'Each guess halves the range, and 2²⁰ is about a million. Looping 100 times is a safe habit.'],
    ['Why is `low = mid + 1` wrong here?', ['It only costs extra guesses', 'It jumps past every decimal in between', 'It isn’t wrong at all'], 1, 'The whole range is only 1 wide. Adding 1 would leave it completely.']],
  practice: [[69, 'Sqrt(x)', 'sqrtx', 'Easy'], [1870, 'Minimum Speed to Arrive on Time', 'minimum-speed-to-arrive-on-time', 'Medium'], [3453, 'Separate Squares I', 'separate-squares-i', 'Medium'], [774, 'Minimize Max Distance to Gas Station', 'minimize-max-distance-to-gas-station', 'Hard', 1]],
},
// ------------------------------------------------------------------ 15
{
  id: 'guess-average', emoji: '⚖️', name: 'Guess the average', group: 'Decimals and ratios',
  signal: 'Best average, or best ratio of two sums',
  lc: [644, 'Maximum Average Subarray II', 'maximum-average-subarray-ii', 'Hard', 1],
  idea: ['Averages are awkward because the length changes along with the sum. Guess the `average`, and the length disappears: **subtract `average` from every number**. A subarray averages at least `average` exactly when what’s left sums to at least 0.',
    'Now it’s a familiar question: is there a subarray of length ≥ `k` with sum ≥ 0? Keep a running total, and subtract the lowest earlier total that sits at least `k` back.',
    'The same trick handles any “best ratio” problem: to test `A / B >= average`, test `A − average·B >= 0`.'],
  cost: 'O(n) per check, and log((max − min) / 0.00001) checks.',
  space: 'Decimals from `min(nums)` to `max(nums)`.', ask: 'Does some subarray of length ≥ `k` average at least `average`?', why: 'If you can average 12, you can certainly average at least 11.',
  problem: 'Find the largest average of any contiguous subarray with length at least `k`. Here: `nums = [1,12,-5,-6,50,3]`, `k = 4`.',
  trap: 'The lowest earlier total must be at least `k` positions back. Take the minimum over all of them and you’ll allow subarrays that are too short.',
  code: `def findMaxAverage(nums, k):
    def can_reach(average):
        total = earlier = lowest = 0¤start
        for i, num in enumerate(nums):
            total += num - average¤add
            if i >= k:
                earlier += nums[i - k] - average
                lowest = min(lowest, earlier)
            if i + 1 >= k and total - lowest >= 0:
                return True¤yes
        return False¤no

    low, high = min(nums), max(nums)¤init
    while high - low > 1e-5:¤loop
        mid = (low + high) / 2¤mid
        if can_reach(mid):
            low = mid¤lo
        else:
            high = mid¤hi
    return low¤done`,
  run(add) {
    const a = [1, 12, -5, -6, 50, 3], k = 4; let lo = -6, hi = 50; const S = Line(-6, 50, 'last', 'Some average ≥ `average`, with length ≥ 4?');
    const view = (x, at = -1, f, win) => row(a, { label: 'nums', idx: false, max: 76, cls: i => win ? (win(i) ? 'win' : 'off') : i === at ? 'now' : '' }) +
      (x === undefined ? '' : row(a.map(v => num(v - x)), { label: `nums − ${num(x)}`, idx: false, max: 76, cls: i => (a[i] - x >= 0 ? 'tpos' : 'tneg') + (i === at ? ' now' : i > at ? ' off' : '') })) + (f ? facts(f) : '');
    add('init', 'The best average lies between the smallest number, −6, and the largest, 50.', view(), S.snap(lo, hi));
    let g = 0;
    while (hi - lo > 1e-5) {
      const mid = (lo + hi) / 2, show = g++ < 2, short = !show && g < 5; let F;
      if (show || short) add('mid', `Guess an average of **${num(mid)}**, and subtract it from every number.`, view(mid), S.snap(lo, hi, mid), { g: 1 });
      let tot = 0, e = 0, low = 0, ok = false;
      for (let i = 0; i < a.length; i++) {
        tot += a[i] - mid; if (i >= k) { e += a[i - k] - mid; low = Math.min(low, e); }
        const gap = tot - low; F = { Total: num(tot), 'Lowest, 4+ back': i + 1 >= k ? num(low) : '–', Difference: i + 1 >= k ? num(gap) : '–' };
        if (i + 1 >= k && gap >= 0) { ok = true; if (show) add('yes', `${num(tot)} − (${num(low)}) = ${num(gap)}, which is ≥ 0. A good enough subarray ends here: **true**.`, view(mid, i, F), S.snap(lo, hi, mid)); break; }
        if (show) add('add', i + 1 < k ? `Running total: ${num(tot)}. Too short to check yet.` : `Best sum ending here is ${num(gap)}, below 0. Keep going.`, view(mid, i, F), S.snap(lo, hi, mid));
      }
      if (show && !ok) add('no', 'No subarray reached 0: **false**.', view(mid, 5), S.snap(lo, hi, mid));
      ok ? lo = mid : hi = mid;
      if (short) add(ok ? 'lo' : 'hi', ok ? `Check it in the same way: a good enough subarray is there. So \`low = ${num(lo)}\`.` : `Check it in the same way: no subarray reaches 0. So \`high = ${num(hi)}\`.`, view(mid, 5), S.snap(lo, hi));
      if (show) add(ok ? 'lo' : 'hi', ok ? `An average of ${num(mid)} is possible, so aim higher: \`low = ${num(lo)}\`.` : `${num(mid)} is out of reach: \`high = ${num(hi)}\`.`, view(mid, 5), S.snap(lo, hi));
    }
    add('loop', `You get the idea. ${g - 4} more halvings shrink the range below 0.00001.`, view(), S.snap(+lo.toFixed(4), +hi.toFixed(4)), { g: 1 });
    add('done', `The best average is **12.75**, from (12 − 5 − 6 + 50) / 4. 🎉`, view(undefined, -1, 0, i => i >= 1 && i <= 4), S.snap(+lo.toFixed(4), +hi.toFixed(4)), { win: 1 });
    return +lo.toFixed(3);
  }, expect: 12.75,
  quiz: [['A subarray sums to 30 and has length 4. You guess x = 7. What is its sum after subtracting?', ['23', '2', '−2'], 1, '30 − 4 × 7 = 2, which is ≥ 0, so its average (7.5) is at least 7.'],
    ['To maximize total value / total cost over some choice of items, what do you test for a guess x?', ['sum(value) − x ≥ sum(cost)', 'sum(value) / count ≥ x', 'sum(value − x · cost) ≥ 0'], 2, 'Multiply both sides by the total cost, which is positive. The ratio becomes a plain sum.']],
  practice: [[643, 'Maximum Average Subarray I', 'maximum-average-subarray-i', 'Easy']],
},
];
const CLASSICS = [
  [[704, 'Binary Search', 'binary-search', 'Easy'], 'Look in the middle, and throw away the wrong half.'],
  [[74, 'Search a 2D Matrix', 'search-a-2d-matrix', 'Medium'], 'Read the rows as one long list: row = i // n, column = i % n.'],
  [[875, 'Koko Eating Bananas', 'koko-eating-bananas', 'Medium'], 'Search for the speed. Too slow, too slow, then fast enough.'],
  [[153, 'Find Minimum in Rotated Sorted Array', 'find-minimum-in-rotated-sorted-array', 'Medium'], 'Compare the middle with the last number: which part is it in?'],
  [[33, 'Search in Rotated Sorted Array', 'search-in-rotated-sorted-array', 'Medium'], 'One of the two halves is always sorted. Ask that one.'],
  [[981, 'Time Based Key-Value Store', 'time-based-key-value-store', 'Medium'], 'The times are already sorted, so search for the last one that fits.'],
  [[4, 'Median of Two Sorted Arrays', 'median-of-two-sorted-arrays', 'Hard'], 'Search for the right cut in the shorter list. The other cut follows.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
