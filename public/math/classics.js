// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
48: { under: 'turn-the-map', emoji: '🔃', test: 'rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]])', cost: 'O(n²) time and O(1) memory.',
  ask: 'Turn a square grid by 90° clockwise, without a second grid.',
  idea: ['Turning directly is hard, because four cells trade places in a circle. But two **simple mirrors** together do the same.', 'First flip along the diagonal: rows become columns. Then turn each row around. Try it with a piece of paper, and you’ll believe it.'],
  code: `def rotate(matrix):
    n = len(matrix)
    for row in range(n):
        for col in range(row):  # only below the diagonal¤flip!
            matrix[row][col], matrix[col][row] = (¤flip
                matrix[col][row], matrix[row][col])¤flip
    for line in matrix:
        line.reverse()¤turn`,
  run(s) { const M = [[1, 2, 3], [4, 5, 6], [7, 8, 9]], v = is => grid(M, { is }); s('flip', 'The diagonal stays where it is.', v({ a: (r, c) => r === c })); for (const [r, c] of [[1, 0], [2, 0], [2, 1]]) { [M[r][c], M[c][r]] = [M[c][r], M[r][c]]; s('flip', `Swap the **${M[c][r]}** and the **${M[r][c]}** across the diagonal.`, v({ now: [[r, c], [c, r]], a: (r, c) => r === c })); } M.forEach((w, i) => { w.reverse(); s('turn', `Turn row ${i + 1} around.`, v({ now: (r, c) => r === i, hit: (r, c) => r < i })); }); s('turn', 'The first row 1 2 3 is now the **right column**. 🎉', v({ hit: (r, c) => c === 2 })); return M; } },
54: { under: 'always-turn-left', emoji: '🐌', test: 'spiralOrder([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])', cost: 'O(m · n) time.',
  ask: 'Read the grid in a spiral, from the outside to the inside.',
  idea: ['Remember **four walls**: top, bottom, left and right. Walk along one side, and then move this wall inward by one.', 'So you never read anything twice, and you don’t need to mark cells. Just check before the way back: is there still a row, or a column, left?'],
  code: `def spiralOrder(matrix):
    result = []¤init
    top, bottom = 0, len(matrix) - 1¤init
    left, right = 0, len(matrix[0]) - 1¤init
    while top <= bottom and left <= right:
        result += matrix[top][left:right + 1]¤right
        top += 1¤right!
        for row in range(top, bottom + 1):¤down
            result.append(matrix[row][right])¤down
        right -= 1¤down
        if top <= bottom:¤left
            for col in range(right, left - 1, -1):¤left
                result.append(matrix[bottom][col])¤left
            bottom -= 1¤left
        if left <= right:¤up
            for row in range(bottom, top - 1, -1):¤up
                result.append(matrix[row][left])¤up
            left += 1¤up
    return result¤done`,
  run(s) { const M = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], O = []; let t = 0, b = 2, l = 0, r = 3; const v = (N = []) => [grid(M, { is: { now: (i, j) => N.includes(M[i][j]), dim: (i, j) => O.includes(M[i][j]) } }), chips('Read so far', O, { none: 'Nothing yet' })]; s('init', 'Four walls around the whole grid.', ...v()); while (t <= b && l <= r) { let N = range(l, r).map(c => M[t][c]); O.push(...N); t++; s('right', `To the **right**: ${list(N)}. The top wall moves down.`, ...v(N)); if (t > b) break; N = range(t, b).map(i => M[i][r]); O.push(...N); r--; s('down', `**Down**: ${list(N)}. The right wall moves in.`, ...v(N)); if (t <= b) { N = range(l, r).map(c => M[b][c]).reverse(); O.push(...N); b--; s('left', `To the **left**: ${list(N)}. The bottom wall moves up.`, ...v(N)); } if (l <= r && t <= b) { N = range(t, b).map(i => M[i][l]).reverse(); O.push(...N); l++; s('up', `**Up**: ${list(N)}. The left wall moves in.`, ...v(N)); } } s('done', 'The walls have met. 🎉', ...v()); return O; } },
73: { under: 'turn-the-map', emoji: '0️⃣', test: 'setZeroes([[1, 2, 3, 4], [5, 0, 7, 8], [9, 1, 2, 0]])', cost: 'O(m · n) time and O(1) memory.',
  ask: 'If a cell is 0, its whole row and its whole column become 0. Do it without extra memory.',
  idea: ['You can’t write the zeros immediately, or else you won’t know which ones were there from the beginning. So first **write down** which rows and columns have to go.', 'And where? In the **first row and the first column** of the grid itself! They’re going to be 0 there anyway. You only need to remember separately whether these two had a 0 at the start.'],
  code: `def setZeroes(matrix):
    row0 = 0 in matrix[0]¤init
    col0 = any(line[0] == 0 for line in matrix)¤init
    for row in range(1, len(matrix)):
        for col in range(1, len(matrix[0])):
            if matrix[row][col] == 0:¤note!
                matrix[row][0] = 0  # write it down¤note
                matrix[0][col] = 0¤note
    for row in range(1, len(matrix)):
        for col in range(1, len(matrix[0])):
            if matrix[row][0] == 0 or matrix[0][col] == 0:¤fill
                matrix[row][col] = 0¤fill
    if row0:¤edge
        matrix[0] = [0] * len(matrix[0])¤edge
    if col0:¤edge
        for line in matrix:¤edge
            line[0] = 0¤edge`,
  run(s) { const M = [[1, 2, 3, 4], [5, 0, 7, 8], [9, 1, 2, 0]], v = is => grid(M, { is: { ...is, a: (r, c) => !r || !c } }); s('init', 'Blue is our notepad. There’s no 0 in it, so these two don’t have to be deleted completely.', v({})); for (const [r, c] of [[1, 1], [2, 3]]) { M[r][0] = M[0][c] = 0; s('note', `A **0** in row ${r + 1}, column ${c + 1}. Write it down at the left and at the top.`, v({ now: [[r, c]], bad: [[r, 0], [0, c]] })); } const N = []; for (let r = 1; r < 3; r++) for (let c = 1; c < 4; c++) if (!M[r][0] || !M[0][c]) { M[r][c] = 0; N.push([r, c]); } s('fill', 'Now go through the rest: is there a 0 in your notes? Then you become 0, too.', v({ now: N })); s('edge', 'The notes themselves are already right, because these cells have to be 0 anyway. 🎉', v({ hit: (r, c) => !M[r][c] })); return M; } },
202: { under: 'skip-whole-blocks', emoji: '😊', test: 'isHappy(19)', cost: 'About O(log n), and O(1) memory.',
  ask: 'Replace a number by the sum of the squares of its digits, again and again. If you arrive at 1, the number is happy. If not, you run in circles forever.',
  idea: ['The numbers can’t grow forever: even for 9999999999999, the sum is only 1053. So at some point, you either reach 1, or you come back to a number that you already know.', 'You know this from “Linked List Cycle”: send off a **slow** and a **fast** one. They surely meet, and then you only have to look whether it’s at the 1.'],
  code: `def isHappy(n):
    def step(num):¤init
        return sum(int(digit) ** 2 for digit in str(num))¤init
    slow, fast = n, step(n)¤init
    while slow != fast:
        slow = step(slow)¤go
        fast = step(step(fast))¤go!
    return slow == 1¤done`,
  run(s) { const st = x => [...'' + x].reduce((a, d) => a + d * d, 0), W = [19, 82, 68, 100, 1]; let a = 19, b = 82; const v = () => [chain(W, { links: '>>>>0', ptr: { slow: W.indexOf(a), fast: W.indexOf(b) }, is: { hit: a === b ? 4 : -1, a: W.indexOf(a), nb: W.indexOf(b) } }), facts({ Slow: a, Fast: b })]; s('init', '1² + 9² = **82**. So 82 comes after 19. Fast is already one step ahead.', ...v()); while (a !== b) { a = st(a); b = st(st(b)); s('go', `Slow goes to ${a}. Fast takes two steps and is at ${b}.${b === 1 ? ' After the 1 comes the 1 again.' : ''}`, ...v()); } s('done', 'They meet at the **1**, so 19 is happy. 🎉', ...v()); return true; } },
66: { under: 'only-five-candidates', emoji: '🧷', test: 'plusOne([2, 9, 9])', cost: 'O(n) time.',
  ask: 'A number is given as a list of its digits. Add 1.',
  idea: ['Begin at the back. If the last digit isn’t a 9, just make it 1 larger, and **you’re done**.', 'A 9 becomes a 0, and the 1 goes on to the next digit. If all of them were 9, then there are only zeros now, and you need a 1 in front.'],
  code: `def plusOne(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:¤plus!
            digits[i] += 1¤plus
            return digits¤plus
        digits[i] = 0¤nine
    return [1] + digits  # it was 99…9¤all`,
  run(s) { const D = [2, 9, 9]; const v = is => row(D, { is }); s('nine', '299 + 1. We begin at the back.', v({ now: 2 })); D[2] = 0; s('nine', 'A 9 becomes a **0**, and the 1 goes on.', v({ now: 1, a: 2 })); D[1] = 0; s('nine', 'Again a 9, so again a **0**.', v({ now: 0, a: [1, 2] })); D[0] = 3; s('plus', 'The 2 becomes a **3**, and we’re done: 300. 🎉', v({ hit: 0 })); s('all', 'And with 99? Then all of them would be 0, and we’d put a 1 in front: 100.', row([1, 0, 0], { label: 'Another example: 99 + 1', is: { now: 0 } }), row(D, { label: 'Ours: 299 + 1', is: { hit: 0 } })); return D; } },
50: { under: 'peel-off-the-exponent', emoji: '⚡', test: 'myPow(3, 13)', cost: 'O(log n) time and O(1) memory.',
  ask: 'Calculate xⁿ, and much faster than with n multiplications.',
  idea: ['If you know x⁴, you get x⁸ with a **single** multiplication: x⁴ · x⁴. So keep squaring: x, x², x⁴, x⁸, …', 'And which ones do you need? The **binary form** of n tells you. 13 is 1101, so 8 + 4 + 1. So 3¹³ = 3⁸ · 3⁴ · 3¹.'],
  trap: 'For a negative n, calculate with 1/x and −n.',
  code: `def myPow(x, n):
    if n < 0:¤init
        x, n = 1 / x, -n¤init
    result = 1¤init
    while n:
        if n % 2:         # we need this one¤go
            result *= x¤go!
        x *= x            # x, x², x⁴, x⁸, …¤go
        n //= 2¤go
    return result¤done`,
  run(s) { const B = [1, 1, 0, 1], P = [3 ** 8, 81, 9, 3]; let r = 1; const v = i => [row(B, { label: '13 in binary', names: [8, 4, 2, 1], is: { now: i, dim: j => j > i && i >= 0 } }), row(P.map((p, j) => i < 0 || j < i ? '' : p), { label: 'Squares of 3', names: ['3⁸', '3⁴', '3²', '3¹'], max: 60, is: { now: i, ghost: j => i < 0 || j < i } }), facts({ Result: r })]; s('init', '13 = 8 + 4 + 1. We read the binary digits from the back.', ...v(-1)); for (let i = 3; i >= 0; i--) { const o = r; if (B[i]) r *= P[i]; s('go', B[i] ? `The digit is **1**, so we need this one: ${o} · ${P[i]} = **${r}**.` : `The digit is **0**. We don’t need ${P[i]}, so just square it.`, ...v(i)); } s('done', `3¹³ = **${r}**, with only a few multiplications. 🎉`, ...v(0)); return r; } },
43: { under: 'peel-off-the-exponent', emoji: '✏️', test: 'multiply("46", "73")', cost: 'O(m · n) time.',
  ask: 'Multiply two numbers that are given as texts. You may not simply turn them into numbers.',
  idea: ['Do it like in school: each digit times each digit. The only question is **where** the result belongs.', 'Digit i of the first number times digit j of the second one always ends at place **i + j + 1**, and the carry goes one place further to the left, to i + j. So you add everything directly into one list.'],
  code: `def multiply(num1, num2):
    digits = [0] * (len(num1) + len(num2))¤init
    for i in range(len(num1) - 1, -1, -1):
        for j in range(len(num2) - 1, -1, -1):
            total = digits[i + j + 1]¤go
            total += int(num1[i]) * int(num2[j])¤go!
            digits[i + j + 1] = total % 10¤go
            digits[i + j] += total // 10¤go
    return ''.join(map(str, digits)).lstrip('0') or '0'¤done`,
  run(s) { const A = '46', B = '73', O = [0, 0, 0, 0]; const v = (i, j) => [row([...A], { is: { now: i } }), row([...B], { is: { nb: j } }), row(O, { label: 'The result', names: true, is: { hit: i + j + 1, a: i + j } })]; s('init', 'Two digits times two digits has at most **four** digits.', ...v(-9, -9)); for (let i = 1; i >= 0; i--) for (let j = 1; j >= 0; j--) { const o = O[i + j + 1], t = o + A[i] * B[j]; O[i + j + 1] = t % 10; O[i + j] += t / 10 | 0; s('go', `${A[i]} · ${B[j]}${o ? ` + ${o}` : ''} = **${t}**. The ${t % 10} goes to place ${i + j + 1}, and the ${t / 10 | 0} is added to place ${i + j}.`, ...v(i, j)); } s('done', `46 · 73 = **${+O.join('')}**. 🎉`, ...v(-9, -9)); return '' + +O.join(''); } },
2013: { under: 'the-diagonals-know', emoji: '🟦', test: 'run("add 1 5", "add 4 5", "add 4 2", "count 1 2", "add 4 2", "count 1 2", "count 0 0")', cost: 'O(1) for add, and O(n) for count.',
  ask: 'You get points, some of them several times. For a new point: how many squares can you make with three of the points? The sides must be parallel to the axes.',
  idea: ['A square has four corners, but you don’t have to search for all of them. If you know the point and the corner on the **diagonal** across from it, the other two are fixed.', 'So go through all the points. Are the distances in x and in y the same, and not 0? Then it’s a diagonal. Look up **how often** the other two corners are there, and multiply.'],
  code: `class DetectSquares:
    def __init__(self):
        self.count_of = Counter()¤init
    def add(self, x, y):
        self.count_of[x, y] += 1¤add
    def count(self, x, y):
        total = 0¤count
        corners = list(self.count_of.items())¤count
        for (corner_x, corner_y), times in corners:¤count
            dx, dy = abs(corner_x - x), abs(corner_y - y)¤count
            if dx == dy != 0:¤count!
                total += (times¤count
                          * self.count_of[corner_x, y]¤count
                          * self.count_of[x, corner_y])¤count
        return total¤count`,
  run(s) { const C = {}, O = []; const v = (q, H = []) => [grid([5, 4, 3, 2, 1, 0].map(y => range(0, 5).map(x => q && q[0] === x && q[1] === y ? '?' : C[[x, y]] || '')), { left: [5, 4, 3, 2, 1, 0], top: range(0, 5), max: 36, is: { now: (r, c) => q && q[0] === c && q[1] === 5 - r, hit: (r, c) => H.includes([c, 5 - r].join()), a: (r, c) => C[[c, 5 - r]] } }), chips('Answers', O, { none: 'None yet' })]; s('init', 'x goes to the right, and y goes up.', ...v()); const add = (x, y) => { C[[x, y]] = (C[[x, y]] || 0) + 1; s('add', `**add (${x}, ${y})**${C[[x, y]] > 1 ? `: now this point is there **${C[[x, y]] > 2 ? C[[x, y]] + ' times' : 'twice'}**` : ''}.`, ...v([-1, -1], [[x, y].join()])); }; add(1, 5); add(4, 5); add(4, 2); O.push(1); s('count', '**count (1, 2)**: (4, 5) is on the diagonal, 3 to the right and 3 up. The other two corners are there: **1** square.', ...v([1, 2], ['4,5', '1,5', '4,2'])); add(4, 2); O.push(2); s('count', '**count (1, 2)**: one corner is there twice, so it’s 1 · 1 · 2 = **2** squares.', ...v([1, 2], ['4,5', '1,5', '4,2'])); O.push(0); s('count', '**count (0, 0)**: nobody is on a diagonal, so 0. 🎉', ...v([0, 0])); return O; } },
}))(KIT);
