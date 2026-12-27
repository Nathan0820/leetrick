// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
62: { under: 'two-walk-at-once', emoji: '🤖', test: 'uniquePaths(3, 4)', cost: 'O(m · n) time.',
  ask: 'A robot stands at the top left, and wants to get to the bottom right. It can only move right or down. How many ways are there?',
  idea: ['You reach a cell either from **above** or from the **left**. So the number of ways is the sum of both.', 'In the first row and in the first column, there’s only one way: straight on. Fill the rest row by row.'],
  code: `def uniquePaths(m, n):
    ways = [[1] * n for _ in range(m)]¤init
    for row in range(1, m):
        for col in range(1, n):
            above = ways[row - 1][col]¤go
            left = ways[row][col - 1]¤go
            ways[row][col] = above + left¤go!
    return ways[-1][-1]¤done`,
  run(s) { const G = [[1, 1, 1, 1], [1, '', '', ''], [1, '', '', '']], v = is => grid(G, { is: { ...is, ghost: (r, c) => G[r][c] === '' } }); s('init', 'At the top and at the left edge, there’s only one way: straight on.', v({ a: (r, c) => !r || !c })); for (let r = 1; r < 3; r++) for (let c = 1; c < 4; c++) { G[r][c] = G[r - 1][c] + G[r][c - 1]; s('go', `From above ${G[r - 1][c]}, from the left ${G[r][c - 1]}: **${G[r][c]}** ways.`, v({ now: [[r, c]], a: [[r - 1, c], [r, c - 1]] })); } s('done', `There are **${G[2][3]}** ways. 🎉`, v({ hit: [[2, 3]] })); return G[2][3]; } },
1143: { under: 'walk-back-through-the-table', emoji: '🧬', test: 'longestCommonSubsequence("abcde", "ace")', cost: 'O(m · n) time.',
  ask: 'You may leave out letters in both texts, but you can’t change the order. How long is the longest text that you can get from both?',
  idea: ['Look at the **last letters** of both texts. Are they the same? Then use both: that’s 1 more than the answer without them.', 'Are they different? Then at least one of the two is useless. Leave out **one or the other**, and take the better result. In the table, these are the three neighbors: diagonal, above and left.'],
  code: `def longestCommonSubsequence(text1, text2):
    m, n = len(text1), len(text2)
    best = [[0] * (n + 1) for _ in range(m + 1)]¤init
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:¤same!
                best[i][j] = best[i - 1][j - 1] + 1¤same
            else:
                best[i][j] = max(best[i - 1][j],¤diff
                                 best[i][j - 1])¤diff
    return best[m][n]¤done`,
  run(s) {
    const A = 'ace', B = 'abcde', G = range(0, 3).map(i => range(0, 5).map(j => i && j ? '' : 0)); const v = is => grid(G, { left: ['–', ...A], top: ['–', ...B], max: 40, is: { ...is, ghost: (r, c) => G[r][c] === '' } });
    s('init', 'If one text is empty, there’s nothing in common: 0. Now we fill the table cell by cell.', v({ a: (r, c) => !r || !c }));
    for (let i = 1; i <= 3; i++) for (let j = 1; j <= 5; j++) { const e = A[i - 1] === B[j - 1], x = G[i - 1][j], y = G[i][j - 1]; G[i][j] = e ? G[i - 1][j - 1] + 1 : Math.max(x, y); s(e ? 'same' : 'diff', e ? `**${A[i - 1]}** and **${B[j - 1]}** are the same: ${G[i - 1][j - 1]} + 1 = **${G[i][j]}**, from the diagonal.` : `${A[i - 1]} and ${B[j - 1]} are different. ${x === y ? `Above and on the left, it’s the same` : `Above is ${x}, and on the left is ${y}. Take the better one`}: **${G[i][j]}**.`, v({ now: [[i, j]], a: e ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]] })); }
    s('done', `**${G[3][5]}** letters: “ace”. 🎉`, v({ hit: [[3, 5]] })); return G[3][5]; } },
309: { under: 'a-column-is-one-state', emoji: '🧊', test: 'maxProfit([1, 2, 3, 0, 2])', cost: 'O(n) time and O(1) memory.',
  ask: 'Buy and sell a stock as often as you like. But after selling, you must rest for one day before you can buy again. What’s the largest profit?',
  idea: ['On each evening, you’re in one of three **states**: you hold a stock, you’ve just sold one, or you’re free. For each state, keep the best amount of money.', 'Then just ask: how can I get into this state? You only **buy when you’re free**, not when you’ve just sold. That’s the whole rest day.'],
  code: `def maxProfit(prices):
    hold, sold, free = -inf, 0, 0¤init
    for price in prices:
        hold, sold, free = (¤go
            max(hold, free - price),  # keep it, or buy¤go!
            hold + price,             # sell¤go
            max(free, sold))      # rest¤go
    return max(sold, free)¤done`,
  run(s) { const P = [1, 2, 3, 0, 2], T = [['', '', '', '', ''], ['', '', '', '', ''], ['', '', '', '', '']]; let h = -Infinity, o = 0, f = 0; const v = i => [grid([P, ...T], { left: ['price', 'hold', 'sold', 'free'], max: 46, is: { now: (r, c) => r && c === i, a: (r, c) => !r && c === i, ghost: (r, c) => r && T[r - 1][c] === '' } })]; s('init', 'At first, we’re free and have 0.', ...v(-1)); P.forEach((p, i) => { const F = f, S = o, H = h; [h, o, f] = [Math.max(H, F - p), H + p, Math.max(F, S)]; T[0][i] = h; T[1][i] = o === -Infinity ? '–' : o; T[2][i] = f; s('go', `Price **${p}**. Hold: ${H === -Infinity ? `buy for ${p}` : F - p > H ? `buy, ${F} − ${p} = ${h}` : `keep, ${num(H)}`}. Sold: ${H === -Infinity ? 'not possible yet' : `${num(H)} + ${p} = ${num(o)}`}. Free: ${f}.`, ...v(i)); }); s('done', `The best is **${Math.max(o, f)}**: buy at 1, sell at 2, rest, buy at 0, sell at 2. 🎉`, ...v(4)); return Math.max(o, f); } },
518: { under: 'enough-is-enough', emoji: '💶', test: 'change(5, [1, 2, 5])', cost: 'O(amount · coins) time.',
  ask: 'In how many ways can you pay an amount? You can use each coin as often as you like. The order doesn’t matter: 1 + 2 is the same as 2 + 1.',
  idea: ['For each amount a, the last coin c leads you back to a − c. So you add up the ways. But if you do that amount by amount, you count 1 + 2 and 2 + 1 **separately**.', 'The trick is the order of the loops: **the coins outside, the amounts inside**. First you only use the 1, then you add the 2, and so on. So the coins always come in the same order, and nothing is counted twice.'],
  code: `def change(amount, coins):
    ways = [1] + [0] * amount¤init
    for coin in coins:  # the coins outside!¤go!
        for total in range(coin, amount + 1):¤go
            ways[total] += ways[total - coin]¤go
    return ways[amount]¤done`,
  run(s) { const W = [1, 0, 0, 0, 0, 0], C = [1, 2, 5]; const v = (is, k) => [row(W, { label: 'Ways for each amount', names: true, is }), chips('Coins', C, { is: { now: k, hit: i => i < k } })]; s('init', 'For the amount 0, there’s one way: no coin at all.', ...v({ now: 0 }, -1)); C.forEach((c, k) => { if (c === 1) { for (let a = 1; a < 6; a++) W[a] = 1; s('go', 'With only the **1**, there’s exactly one way for each amount.', ...v({ now: i => i > 0 }, k)); return; } for (let a = c; a < 6; a++) { const o = W[a]; W[a] += W[a - c]; s('go', `The coin **${c}**, amount ${a}: ${o} without it, plus ${W[a - c]} from the amount ${a - c}. That’s **${W[a]}**.`, ...v({ now: a, a: a - c }, k)); } }); s('done', `**${W[5]}** ways: 5, 2+2+1, 2+1+1+1, and 1+1+1+1+1. 🎉`, ...v({ hit: 5 }, -1)); return W[5]; } },
494: { under: 'only-the-difference', emoji: '➕', test: 'findTargetSumWays([1, 1, 2, 1], 3)', cost: 'O(n · sum) time.',
  ask: 'Write a + or a − in front of each number. In how many ways do you get exactly the target?',
  idea: ['With n numbers, there are 2ⁿ possibilities. But many of them lead to the **same sum**, and then only the sum counts, not how you got there.', 'So keep a dictionary: sum → number of ways. For each number, every sum goes once up and once down, and takes **its ways along**. If two of them meet at the same sum, add them.'],
  code: `def findTargetSumWays(nums, target):
    ways = Counter({0: 1})¤init
    for num in nums:
        after = Counter()
        for total, count in ways.items():
            after[total + num] += count¤go!
            after[total - num] += count¤go
        ways = after¤go
    return ways[target]¤done`,
  run(s) { const A = [1, 1, 2, 1]; let W = { 0: 1 }; const v = (i, is = {}) => [row(A, { is: { now: i, dim: j => j < i } }), row(range(-5, 5).map(x => W[x] || ''), { label: 'Ways for each sum', names: range(-5, 5).map(num), max: 30, is: { ...is, a: j => W[j - 5], ghost: () => 1 } })]; s('init', 'Before the first number, the sum is 0, in one way.', ...v(-1)); A.forEach((x, i) => { const N = {}; for (const [k, n] of Object.entries(W)) { N[+k + x] = (N[+k + x] || 0) + n; N[+k - x] = (N[+k - x] || 0) + n; } W = N; s('go', `**${x}**: everything moves ${x} to the right and ${x} to the left. ${i === 1 ? 'Two ways meet at 0.' : `Together, that’s ${2 ** (i + 1)} ways.`}`, ...v(i)); }); s('done', `**${W[3]}** ways lead to the sum 3. 🎉`, ...v(9, { hit: 8 })); return W[3]; } },
97: { under: 'at-least-one-pair', emoji: '🧵', test: 'isInterleave("aab", "axy", "aaxaby")', cost: 'O(m · n) time.',
  ask: 'Can you weave two texts into each other so that the third one comes out? The order inside of each text must stay the same.',
  idea: ['If both texts could give the next letter, which one do you take? You don’t know, so you have to **keep both** possibilities.', 'Make a table: how many letters are used from a, and how many from b? Together, that tells you the place in the third text. A cell is a yes if you can come from **above** (a letter from a) or from the **left** (a letter from b), and the letter fits.'],
  code: `def isInterleave(s1, s2, s3):
    m, n = len(s1), len(s2)
    if m + n != len(s3):
        return False
    fits = [[False] * (n + 1) for _ in range(m + 1)]¤init
    fits[0][0] = True¤init
    for i in range(m + 1):
        for j in range(n + 1):
            letter = s3[i + j - 1:i + j]  # the next letter¤go
            if i and fits[i - 1][j] and s1[i - 1] == letter:¤go!
                fits[i][j] = True¤go
            if j and fits[i][j - 1] and s2[j - 1] == letter:¤go
                fits[i][j] = True¤go
    return fits[m][n]¤done`,
  run(s) { const A = 'aab', B = 'axy', C = 'aaxaby', G = range(0, 3).map(() => range(0, 3).map(() => '')); G[0][0] = '✓'; const v = (is, k) => [row([...C], { label: 'The third text', max: 38, is: { now: k } }), grid(G, { left: ['–', ...A], top: ['–', ...B], max: 40, is: { ...is, hit: (r, c) => G[r][c] === '✓', dim: (r, c) => G[r][c] === '✗', ghost: () => 1 } })]; s('init', 'With nothing from either text, we have the empty text. That’s a yes.', ...v({}, -1)); for (let d = 1; d <= 6; d++) { const N = []; for (let i = 0; i <= 3; i++) { const j = d - i; if (j < 0 || j > 3) continue; const l = C[d - 1], y = i && G[i - 1][j] === '✓' && A[i - 1] === l || j && G[i][j - 1] === '✓' && B[j - 1] === l; G[i][j] = y ? '✓' : '✗'; if (y) N.push([i, j]); } s('go', `Letter ${d} is **${C[d - 1]}**. We can take it ${list(N.map(([i, j]) => `with ${i} from the left text and ${j} from the top one`))}.`, ...v({ now: N }, d - 1)); } s('done', 'The cell at the bottom right is a ✓. **Yes!** 🎉', ...v({}, -1)); return true; } },
329: { under: 'ask-from-the-end', emoji: '⛰️', test: 'longestIncreasingPath([[9, 9, 4], [6, 6, 8], [2, 1, 1]])', cost: 'O(m · n) time and memory.',
  ask: 'Walk from cell to cell, up, down, left or right, and always to a **larger** number. How long is the longest path?',
  idea: ['Ask for each cell: how long is the longest path that begins here? It’s 1 plus the best of the larger neighbors. Because the numbers always go up, you can’t run in circles.', 'Many paths go through the same cells. So **remember** the answer of each cell, and calculate it only once. In Python, `@cache` does this for you.'],
  code: `def longestIncreasingPath(matrix):
    rows, cols = len(matrix), len(matrix[0])
    @cache¤go
    def longest_from(row, col):
        best = 0
        for near_row, near_col in (¤go
                (row + 1, col), (row - 1, col),¤go
                (row, col + 1), (row, col - 1)):¤go
            if (0 <= near_row < rows and 0 <= near_col < cols¤go
                    and matrix[near_row][near_col]¤go
                    > matrix[row][col]):¤go
                after = longest_from(near_row, near_col)¤ask
                best = max(best, after)¤go
        return best + 1¤go!
    return max(longest_from(row, col) for row in range(rows)¤done
               for col in range(cols))¤done`,
  run(s) {
    const M = [[9, 9, 4], [6, 6, 8], [2, 1, 1]], D = [['', '', ''], ['', '', ''], ['', '', '']], W = []; const v = (is = {}) => [grid(M, { label: 'Numbers', max: 46, is: { ...is, bad: (r, c) => W.some(w => w[0] === r && w[1] === c) } }), grid(D, { label: 'The longest path from here', max: 46, is: { ...is, ghost: (r, c) => D[r][c] === '' } })];
    const ask = (r, c) => { const x = M[r][c], O = [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(([a, b]) => M[a]?.[b] > x); for (const [a, b] of O) if (D[a][b] === '') { W.push([r, c]); s('ask', `The **${x}** could go on to the **${M[a][b]}**. But we don’t know the answer of the ${M[a][b]} yet. So the ${x} waits, and asks it first.`, ...v({ now: [[a, b]] })); ask(a, b); W.pop(); }
      D[r][c] = 1 + Math.max(0, ...O.map(([a, b]) => D[a][b])); s('go', !O.length ? `The **${x}**: nothing around it is larger. So the path has only this one cell: **1**.` : `The **${x}**: ${O.length > 1 ? `the larger neighbors say ${list(O.map(([a, b]) => D[a][b]))}. The best one, plus 1` : `its larger neighbor, the ${M[O[0][0]][O[0][1]]}, says ${D[O[0][0]][O[0][1]]}. Plus 1`}: **${D[r][c]}**.`, ...v({ now: [[r, c]], a: O })); };
    M.forEach((w, r) => w.forEach((_, c) => D[r][c] === '' && ask(r, c)));
    s('done', 'The longest one has **4** cells: 1 → 2 → 6 → 9. 🎉', ...v({ hit: [[2, 1], [2, 0], [1, 0], [0, 0]] })); return 4; } },
115: { under: 'count-the-columns-first', emoji: '🔍', test: 'numDistinct("rabbbit", "rabbit")', cost: 'O(m · n) time and O(n) memory.',
  ask: 'In how many ways can you delete letters from the first text so that the second one is left?',
  idea: ['Walk through the first text letter by letter, and count: in how many ways do I already have the first j letters of the second text?', 'If the new letter fits place j, each way for **j − 1** letters becomes a way for j letters. So add it. And all the old ways stay, because you may also leave the letter out.'],
  trap: 'Go through the places **from right to left**. Otherwise, one letter is used for two places.',
  code: `def numDistinct(s, t):
    ways = [1] + [0] * len(t)¤init
    for letter in s:
        for j in range(len(t), 0, -1):  # backward!¤go
            if t[j - 1] == letter:¤go
                ways[j] += ways[j - 1]¤go!
    return ways[-1]¤done`,
  run(s) { const S = [...'rabbbit'], T = 'rabbit', W = [1, 0, 0, 0, 0, 0, 0]; const v = (i, N = []) => [row(S, { label: 'The first text', max: 38, is: { now: i, dim: j => j < i } }), row(W, { label: 'Ways for the beginning of “rabbit”', names: ['–', ...T], max: 38, is: { now: N, a: j => N.includes(j + 1) } })]; s('init', 'There’s one way for “nothing”: leave everything out.', ...v(-1)); S.forEach((c, i) => { const N = []; for (let j = 6; j; j--) if (T[j - 1] === c) { if (W[j - 1]) N.push(j); W[j] += W[j - 1]; } s('go', `**${c}**: ${list(N.sort().map(j => `for “${T.slice(0, j)}”, there ${W[j] > 1 ? 'are' : 'is'} now ${W[j]}`))}.`, ...v(i, N)); }); s('done', `**${W[6]}** ways: you can leave out any one of the three b’s. 🎉`, ...v(9, [6])); return W[6]; } },
72: { under: 'the-smallest-of-three', emoji: '✏️', test: 'minDistance("horse", "ros")', cost: 'O(m · n) time.',
  ask: 'You can insert, delete or replace a letter. How many steps do you need to turn one word into the other?',
  idea: ['Look at the last letters. If they’re the same, there’s nothing to do: take the result **without both** of them, for free.', 'Otherwise, there are three possibilities, and each one costs 1: **replace** (diagonal), **delete** (from above) or **insert** (from the left). Take the cheapest one.'],
  code: `def minDistance(word1, word2):
    m, n = len(word1), len(word2)
    steps = [[i + j for j in range(n + 1)]¤init
         for i in range(m + 1)]¤init
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:¤same
                steps[i][j] = steps[i - 1][j - 1]¤same
            else:
                steps[i][j] = 1 + min(steps[i - 1][j - 1],¤diff!
                                  steps[i - 1][j],¤diff
                                  steps[i][j - 1])¤diff
    return steps[m][n]¤done`,
  run(s) {
    const A = 'horse', B = 'ros', G = range(0, 5).map(i => range(0, 3).map(j => i && j ? '' : i + j)); const v = is => grid(G, { left: ['–', ...A], top: ['–', ...B], max: 42, is: { ...is, ghost: (r, c) => G[r][c] === '' } });
    s('init', 'To turn a word into nothing, you delete every letter. So the edges are easy. Now we fill the table cell by cell.', v({ a: (r, c) => !r || !c }));
    for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) { const e = A[i - 1] === B[j - 1], x = [G[i - 1][j - 1], G[i - 1][j], G[i][j - 1]], m = Math.min(...x), how = [`replace the ${A[i - 1]} with ${B[j - 1]}`, `delete the ${A[i - 1]}`, `insert the ${B[j - 1]}`][x.indexOf(m)]; G[i][j] = e ? x[0] : 1 + m;
      s(e ? 'same' : 'diff', e ? `**${A[i - 1]}** and **${B[j - 1]}** are the same. It costs nothing: **${G[i][j]}** from the diagonal.` : `${A[i - 1]} and ${B[j - 1]} are different. The smallest of ${list(x)} is ${m}: ${how}. 1 + ${m} = **${G[i][j]}**.`, v({ now: [[i, j]], a: e ? [[i - 1, j - 1]] : [[i - 1, j - 1], [i - 1, j], [i, j - 1]] })); }
    s('done', `**${G[5][3]}** steps: horse → rorse → rose → ros. 🎉`, v({ hit: [[5, 3]] })); return G[5][3]; } },
312: { under: 'who-is-the-third', emoji: '🎈', test: 'maxCoins([3, 1, 5])', cost: 'O(n³) time.',
  ask: 'If you burst a balloon, you get left · balloon · right coins. Then its neighbors move together. What’s the most you can get?',
  idea: ['If you think about which one bursts **first**, everything gets mixed up, because the neighbors change. So turn it around: which one in this part bursts **last**?', 'When the last one bursts, its neighbors are exactly the **borders** of the part. And before that, the left side and the right side were completely independent. So solve small parts first, and then the larger ones.'],
  code: `def maxCoins(nums):
    coins = [1] + nums + [1]¤init
    n = len(coins)
    best = [[0] * n for _ in range(n)]¤init
    for size in range(2, n):
        for left in range(n - size):
            right = left + size  # both borders stay¤go
            for last in range(left + 1, right):¤go
                total = (best[left][last] + best[last][right]¤go
                         + coins[left] * coins[last] * coins[right])¤go!
                best[left][right] = max(best[left][right], total)¤go
    return best[0][-1]¤done`,
  run(s) {
    const A = [1, 3, 1, 5, 1], B = {}, g = (l, h) => B[l + ',' + h] || 0; const v = (l, h, k) => [row(A, { label: 'Balloons with a border of 1s', is: { now: k, a: [l, h], ghost: i => i > l && i < h, dim: () => l !== undefined }, names: A.map((_, i) => i === k ? 'last' : i === l || i === h ? 'border' : i > l && i < h ? 'gone' : '') }), chips('Best for the balloons', Object.entries(B).map(([x, y]) => { const [p, q] = x.split(',').map(Number); return [A.slice(p + 1, q).join(' '), y]; }), { none: 'None yet' })];
    s('init', 'Put a **1** on both sides. These are the borders.', ...v());
    for (let z = 2; z < 5; z++) for (let l = 0; l + z < 5; l++) { const h = l + z; for (let k = l + 1; k < h; k++) { const o = range(l + 1, h - 1).filter(i => i !== k).map(i => A[i]), rest = g(l, k) + g(k, h), x = rest + A[l] * A[k] * A[h], was = B[l + ',' + h]; B[l + ',' + h] = Math.max(was || 0, x);
      s('go', z === 2 ? `Only the **${A[k]}** is between the borders ${A[l]} and ${A[h]}: ${A[l]} · ${A[k]} · ${A[h]} = **${x}**.` : `What if the **${A[k]}** bursts **last**? Before that, the ${list(o)} ${o.length > 1 ? 'bring' : 'brings'} ${rest}. Then only the borders are left: ${A[l]} · ${A[k]} · ${A[h]} = ${x - rest}. Together: **${x}**${was === undefined ? '' : x > was ? ', and that’s better' : ', and that isn’t better'}.`, ...v(l, h, k)); } }
    s('done', `The most is **${g(0, 4)}**: 1 first, then 3, and the 5 last. 🎉`, ...v()); return g(0, 4); } },
10: { under: 'the-star-stays', emoji: '✳️', test: 'isMatch("aab", "c*a*b")', cost: 'O(m · n) time.',
  ask: 'Does the whole text fit the pattern? A dot stands for any letter. A star means: the letter before it, **zero times or more**.',
  idea: ['Always look at a letter together with its star, like “a*”. There are only two possibilities. **Zero times**: skip the letter and the star. **Once more**: use up a letter of the text, and stay at the same star.', 'You don’t know how often to use the star, so you try both. And with a table, you don’t check anything twice.'],
  code: `def isMatch(s, p):
    m, n = len(s), len(p)
    fits = [[False] * (n + 1) for _ in range(m + 1)]
    fits[0][0] = True¤init
    for i in range(m + 1):
        for j in range(1, n + 1):¤no
            if p[j - 1] == '*':
                fits[i][j] = fits[i][j - 2]  # zero times¤star
                if i and p[j - 2] in (s[i - 1], '.'):¤star
                    fits[i][j] |= fits[i - 1][j]  # more¤star!
            else:
                if i and p[j - 1] in (s[i - 1], '.'):¤one
                    fits[i][j] = fits[i - 1][j - 1]¤one
    return fits[m][n]¤done`,
  run(s) {
    const T = 'aab', P = 'c*a*b', G = range(0, 3).map(() => range(0, 5).map(() => '')); G[0][0] = '✓'; const v = is => grid(G, { left: ['–', ...T], top: ['–', ...P], max: 40, is: { ...is, hit: (r, c) => G[r][c] === '✓', dim: (r, c) => G[r][c] === '✗', ghost: () => 1 } });
    s('init', 'The empty text fits the empty pattern. In each row, we use one more letter of the text.', v({}));
    for (let i = 0; i <= 3; i++) { let no = []; const flush = () => { if (no.length) s('no', no.length > 1 ? `The first ${['', '', 'two', 'three', 'four'][no.length]} patterns don’t fit “${T.slice(0, i)}”. ${['', 'There’s no c in the text.', 'There’s no c in the text, and one a isn’t enough.', 'The last letter is a **b**, and none of these patterns can end with a b.'][i]}` : `${P[no[0] - 1]} needs ${P[no[0] - 1] === 'a' ? 'an' : 'a'} **${P[no[0] - 1]}** at the end, but ${i ? `“${T.slice(0, i)}” ends with ${T[i - 1] === 'a' ? 'an' : 'a'} ${T[i - 1]}` : 'the text is empty'}. ✗`, v({ now: no.map(j => [i, j]) })); no = []; };
      for (let j = i ? 0 : 1; j <= 5; j++) { if (!j) { G[i][0] = '✗'; continue; } const st = P[j - 1] === '*', c = P[st ? j - 2 : j - 1], f = i && c === T[i - 1], z = st && G[i][j - 2] === '✓', o = st ? f && G[i - 1][j] === '✓' : f && G[i - 1][j - 1] === '✓'; if (!z && !o) { no.push(j); G[i][j] = '✗'; continue; } flush(); G[i][j] = '✓';
        s(st ? 'star' : 'one', z ? `**${c}*** zero times: then it’s the same as two columns to the left. ✓` : st ? `**${c}*** once more: use the letter ${T[i - 1]}, and stay at the star. So look above. ✓` : `**${c}** and ${T[i - 1]} fit, and before that there was a ✓ on the diagonal.`, v({ now: [[i, j]], a: z ? [[i, j - 2]] : st ? [[i - 1, j]] : [[i - 1, j - 1]] })); } flush(); }
    s('done', 'The cell at the bottom right is a ✓. **Yes!** 🎉', v({ now: [[3, 5]] })); return true; } },
}))(KIT);
