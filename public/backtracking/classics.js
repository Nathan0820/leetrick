// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
78: { under: 'pick-a-kind', emoji: '🎒', test: 'subsets([1, 2, 3])', cost: 'O(n · 2ⁿ), because there are 2ⁿ subsets.',
  ask: 'Write down all the subsets of a list with different numbers, also the empty one.',
  idea: ['For each number, there are exactly two possibilities: it’s **in, or it’s out**. That’s 2 · 2 · 2 = 8 results for three numbers.', 'So decide about one number after the other. Take it, go on with the rest, and then **take it out again** and go on without it. This “do it, go on, undo it” is all there is to backtracking.'],
  code: `def subsets(nums):
    result, bag = [], []¤init
    def decide(i):
        if i == len(nums):¤full
            result.append(bag[:])  # a copy!¤full
            return¤full
        bag.append(nums[i])  # take it¤take!
        decide(i + 1)¤take
        bag.pop()            # leave it¤leave
        decide(i + 1)¤leave
    decide(0)
    return result¤done`,
  run(s) { const A = [1, 2, 3], R = [], B = [], C = ['', '', '']; const v = i => [row(A, { names: C.map(c => c || '?'), is: { now: i, hit: j => C[j] === 'in', dim: j => C[j] === 'out' } }), chips('Finished', R.map(r => r.length ? r.join(' ') : '–'), { none: 'None yet' })]; s('init', 'For each number, we decide: in, or out.', ...v(-1)); const go = i => { if (i === 3) { R.push([...B]); s('full', `All decided: **${B.length ? `[${B.join(', ')}]` : 'the empty one'}**.`, ...v(-1)); return; } C[i] = 'in'; B.push(A[i]); if (R.length < 1) s('take', `Take the **${A[i]}**.`, ...v(i)); go(i + 1); B.pop(); C[i] = 'out'; C.fill('', i + 1); s('leave', `Go back, and leave the **${A[i]}** out.`, ...v(i)); go(i + 1); C[i] = ''; }; go(0); s('done', 'Eight subsets. 🎉', ...v(-1)); return R; } },
39: { under: 'big-ones-first', emoji: '🪙', test: 'combinationSum([2, 3, 6, 7], 7)', cost: 'Exponential in the worst case, but sorting cuts off a lot.',
  ask: 'Find all the combinations of numbers with a given sum. You may use each number as often as you like.',
  idea: ['Choose one number after the other, and always keep track of how much is **still missing**. At 0, you’ve found a combination.', '2 + 2 + 3 and 3 + 2 + 2 are the same. To avoid both, never go back to smaller numbers: the next call starts at `i`. Not at `i + 1`, because you may use the **same number again**.'],
  code: `def combinationSum(candidates, target):
    candidates.sort()¤init
    result, path = [], []¤init
    def build(start, remaining):
        if remaining == 0:¤hit
            result.append(path[:])¤hit
        for i in range(start, len(candidates)):
            num = candidates[i]
            if num > remaining:  # so are all others¤stop
                break¤stop
            path.append(num)¤take
            build(i, remaining - num)  # i again, not i + 1¤take!
            path.pop()¤take
    build(0, target)
    return result¤done`,
  run(s) { const A = [2, 3, 6, 7], R = [], P = []; const v = (i, l) => [row(A, { is: { now: i, bad: j => A[j] > l } }), chips('Our choice', P, { none: 'Nothing yet' }), facts({ 'Still missing': l }), chips('Finished', R.map(r => r.join(' + ')), { none: 'None yet' })]; s('init', 'We need the sum **7**.', ...v(-1, 7)); const go = (st, l) => { if (!l) { R.push([...P]); s('hit', `Exactly 0 is left: **${P.join(' + ')} = 7**.`, ...v(-1, 0)); return; } for (let i = st; i < 4; i++) { if (A[i] > l) { s('stop', `${l} ${l === 1 ? 'is' : 'are'} missing, but the ${A[i]} is too large, and so are all after it. **Go back.**`, ...v(-1, l)); return; } P.push(A[i]); s('take', `Take the **${A[i]}**. Now ${l - A[i]} ${l - A[i] === 1 ? 'is' : 'are'} still missing.`, ...v(i, l - A[i])); go(i, l - A[i]); P.pop(); } }; go(0, 7); s('done', `There are **${R.length}** combinations. 🎉`, ...v(-1, 7)); return R; } },
40: { under: 'a-list-per-floor', emoji: '👯', test: 'combinationSum2([2, 1, 2, 5, 2], 5)', cost: 'O(2ⁿ) in the worst case.',
  ask: 'Find all the combinations with a given sum. Each number in the list may be used only once, and the same combination may be in the answer only once.',
  idea: ['The list has twins. If you begin once with the first 2 and once with the second 2, you get the same results twice.', 'So sort first, then the twins stand side by side. And at each place, take only the **first one** of them: if `i > start` and the number is the same as before, skip it. Deeper down, you may still use the twin, because there it’s the first one.'],
  code: `def combinationSum2(candidates, target):
    candidates.sort()¤init
    result, path = [], []¤init
    def build(start, remaining):
        if remaining == 0:¤hit
            result.append(path[:])¤hit
        for i in range(start, len(candidates)):
            num = candidates[i]
            if num > remaining:¤stop
                break¤stop
            if i > start and num == candidates[i - 1]:¤twin!
                continue  # a twin at the same place¤twin
            path.append(num)¤take
            build(i + 1, remaining - num)¤take
            path.pop()¤take
    build(0, target)
    return result¤done`,
  run(s) { const A = [1, 2, 2, 2, 5], R = [], P = []; const v = (i, l, is = {}) => [row(A, { is: { ...is, now: i, a: P } }), facts({ 'Still missing': l }), chips('Finished', R.map(r => r.join(' + ')), { none: 'None yet' })]; s('init', 'Sorted, so the three 2s stand side by side. We need the sum **5**.', ...v(-1, 5)); const go = (st, l) => { if (!l) { R.push(P.map(i => A[i])); s('hit', `**${R.at(-1).join(' + ')} = 5**. Write it down.`, ...v(-1, 0)); return; } let tw = 0; for (let i = st; i < 5; i++) { if (A[i] > l) { if (l > 1) s('stop', `The ${A[i]} is too large for ${l}. Go back.`, ...v(-1, l, { bad: i })); return; } if (i > st && A[i] === A[i - 1]) { if (!tw++) s('twin', `Another **2** at the same place? That would give the same results again. **Skip** the twins.`, ...v(-1, l, { bad: j => j >= i && A[j] === 2 })); continue; } P.push(i); s('take', `Take the **${A[i]}**. Now ${l - A[i]} ${l - A[i] === 1 ? 'is' : 'are'} missing.`, ...v(i, l - A[i])); go(i + 1, l - A[i]); P.pop(); } }; go(0, 5); s('done', `**${R.length}** combinations, and none of them twice. 🎉`, ...v(-1, 5)); return R; } },
46: { under: 'twins-stand-in-line', emoji: '🔀', test: 'permute([1, 2, 3])', cost: 'O(n · n!), because there are n! orders.',
  ask: 'Write down all the possible orders of a list with different numbers.',
  idea: ['Fill the places from left to right. On the first place, any number may stand. On the next one, any number that **isn’t used yet**, and so on.', 'So this time, you always begin again at the front of the list, and not at `start`. Instead, you mark what’s used. After trying a number, **take the mark away again**, so that it’s free for another place.'],
  code: `def permute(nums):
    result, path = [], []¤init
    used = [False] * len(nums)¤init
    def build():
        if len(path) == len(nums):¤full
            result.append(path[:])¤full
        for i, num in enumerate(nums):
            if used[i]:¤take!
                continue¤take
            used[i] = True¤take
            path.append(num)¤take
            build()¤take
            path.pop()¤back
            used[i] = False¤back
    build()
    return result¤done`,
  run(s) { const A = [1, 2, 3], R = [], P = []; let back = 0; const v = i => [row(A, { label: 'Which ones are used?', is: { now: i, dim: j => P.includes(A[j]) } }), row([0, 1, 2].map(k => P[k] ?? ''), { label: 'The places', is: { hit: k => k < P.length, ghost: () => 1 } }), chips('Finished', R.map(r => r.join(' ')), { none: 'None yet' })]; s('init', 'Three places, and three numbers.', ...v(-1)); const go = () => { if (P.length === 3) { R.push([...P]); s('full', `Full: **${P.join(' ')}**.`, ...v(-1)); back = 1; return; } A.forEach((x, i) => { if (P.includes(x)) return; if (back) { s('back', `Go back to place ${P.length + 1}. The next free number is the **${x}**.`, ...v(-1)); back = 0; } P.push(x); if (R.length < 2) s('take', `Put the **${x}** on place ${P.length}.`, ...v(i)); go(); P.pop(); }); }; go(); s('done', 'Six orders, because 3 · 2 · 1 = 6. 🎉', ...v(-1)); return R; } },
90: { under: 'a-list-per-floor', emoji: '🧦', test: 'subsetsWithDup([1, 2, 2])', cost: 'O(n · 2ⁿ) in the worst case.',
  ask: 'Write down all the subsets of a list that may have twins. No subset may appear twice.',
  idea: ['Here’s another way to walk through subsets: **every** choice so far is already a subset. Write it down at once, and then try to add one more number from the rest.', 'With twins, use the same rule as in Combination Sum II: sort, and at the **same place**, take only the first one of equal numbers.'],
  code: `def subsetsWithDup(nums):
    nums.sort()¤init
    result, bag = [], []¤init
    def build(start):
        result.append(bag[:])¤add
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:¤twin!
                continue  # a twin at the same place¤twin
            bag.append(nums[i])¤add
            build(i + 1)¤add
            bag.pop()¤add
    build(0)
    return result¤done`,
  run(s) { const A = [1, 2, 2], R = [], P = []; const v = is => [row(A, { is: { ...is, hit: P } }), chips('Finished', R.map(r => r.length ? r.join(' ') : '–'), { none: 'None yet' })]; s('init', 'Sorted, so the two 2s stand side by side.', ...v({})); const go = st => { R.push(P.map(i => A[i])); s('add', P.length ? `Our choice is **[${R.at(-1).join(', ')}]**. Write it down.` : 'We begin with the empty subset.', ...v({ now: P.at(-1) })); for (let i = st; i < 3; i++) { if (i > st && A[i] === A[i - 1]) { s('twin', `The second 2 at the same place would give [${[...P.map(k => A[k]), 2].join(', ')}] **again**. Skip it.`, ...v({ bad: i })); continue; } P.push(i); go(i + 1); P.pop(); } }; go(0); s('done', `**${R.length}** subsets instead of 8. 🎉`, ...v({})); return R; } },
22: { under: 'leave-no-trace', emoji: '🌿', test: 'generateParenthesis(3)', cost: 'O(4ⁿ / √n): there are about 4ⁿ / (n · √n) results, with 2n brackets each.',
  ask: 'Write down all the valid ways to arrange n pairs of brackets.',
  idea: ['Build the text letter by letter. You could try both brackets at each place, and throw away the bad ones at the end. But it’s better **not to go wrong at all**.', 'Two rules are enough: an open bracket is allowed if you have one left. A closing one is allowed if there’s an **open one to close**. Every path that follows these rules ends in a valid text.'],
  trap: 'Brackets make you think of a stack. But a stack **checks** a text that’s already there. Here you write down **all** the ways, so you choose, go on, and undo.',
  code: `def generateParenthesis(n):
    result, text = [], []¤init
    def build(opened, closed):
        if len(text) == 2 * n:¤full
            result.append(''.join(text))¤full
            return¤full
        if opened < n:¤open
            text.append('(')¤open
            build(opened + 1, closed)¤open
            text.pop()¤back
        if closed < opened:¤close!
            text.append(')')¤close
            build(opened, closed + 1)¤close
            text.pop()¤back
    build(0, 0)
    return result¤done`,
  run(s) { const R = [], P = []; const v = is => [row([...P, ...Array(6 - P.length).fill('')], { is: is || { now: P.length - 1, ghost: i => i >= P.length } }), chips('Finished', R, { none: 'None yet' })]; s('init', 'Three pairs, so six places.', ...v()); let back = 0; const go = (o, c) => { if (P.length === 6) { R.push(P.join('')); s('full', `Full: **${P.join('')}** is valid. Write it down.`, ...v({ hit: () => 1 })); back = 1; return; } const say = (t, n) => { if (back) { s('back', `Go back, and take the other way at place ${P.length}: **${n}**.`, ...v()); back = 0; } else if (!R.length) s(t, n === '(' ? 'We still have open brackets, so take one.' : `${o} opened, ${c} closed: we may close one.`, ...v()); }; if (o < 3) { P.push('('); say('open', '('); go(o + 1, c); P.pop(); } if (c < o) { P.push(')'); say('close', ')'); go(o, c + 1); P.pop(); } }; go(0, 0); s('done', `There are **${R.length}** ways. 🎉`, ...v()); return R; } },
79: { under: 'leave-no-trace', emoji: '🐾', test: 'exist([["X", "C", "A", "T"], ["O", "A", "E", "S"], ["D", "O", "G", "E"]], "CATS")', cost: 'O(m · n · 3ᴸ) for a word with L letters.',
  ask: 'Can you find the word in the grid by walking from letter to letter, up, down, left or right? You can’t use a cell twice.',
  idea: ['Begin at each cell with the right first letter. From there, look at the four neighbors: does the **next letter** fit?', 'So that you don’t use a cell twice, mark it while you’re on it. If the path turns out to be a dead end, go back and **remove the mark**, because another path may need this cell.'],
  code: `def exist(board, word):
    rows, cols = len(board), len(board[0])¤init
    def search(row, col, i):
        if i == len(word):¤full
            return True¤full
        if (not (0 <= row < rows and 0 <= col < cols)¤look
                or board[row][col] != word[i]):¤look
            return False¤look
        board[row][col] = '#'      # we are here¤step!
        found = (search(row + 1, col, i + 1)¤step
                 or search(row - 1, col, i + 1)¤step
                 or search(row, col + 1, i + 1)¤step
                 or search(row, col - 1, i + 1))¤step
        board[row][col] = word[i]  # leave no trace¤back
        return found¤back
    return any(search(row, col, 0) for row in range(rows)¤look
               for col in range(cols))¤look`,
  run(s) {
    const B = ['XCAT', 'OAES', 'DOGE'].map(x => [...x]), W = [...'CATS'], P = []; const v = (is = {}, k = P.length) => [grid(B, { max: 48, is: { ...is, now: [P.at(-1) || [9, 9]], hit: P } }), row(W, { label: 'The word', max: 38, is: { hit: i => i < k, now: k } })];
    s('init', 'We’re looking for the word **CATS**. Green cells are marked: they’re already used.', ...v());
    s('look', 'The first cell is an **X**, but the word begins with a C. So nothing starts here.', ...v({ bad: [[0, 0]] }));
    P.push([0, 1]); s('step', 'Here’s a **C**. Mark it, and look for an A: first below, then above, right and left.', ...v());
    P.push([1, 1]); s('step', '**Below** is an **A**. Mark it, too. Now we need a T.', ...v());
    s('look', 'Around this A are an O, the C that we’ve used, an E and another O. No T, so it’s a **dead end**.', ...v({ bad: [[2, 1], [0, 1], [1, 2], [1, 0]] }));
    P.pop(); s('back', 'Go back to the C, and **remove the mark**. The A is free again, because another path might need it.', ...v({ ghost: [[1, 1]] }));
    P.push([0, 2]); s('step', 'Above the C, the grid ends. But on the **right** is another **A**. Mark it.', ...v());
    P.push([0, 3]); s('step', 'Below it is an E, so look on the right: a **T**!', ...v());
    P.push([1, 3]); s('step', 'And below the T is an **S**.', ...v());
    s('full', 'No letter is left over. The whole word is there! 🎉', ...v()); return true; } },
131: { under: 'remember-the-endings', emoji: '✂️', test: 'partition("aabb")', cost: 'O(n · 2ⁿ) in the worst case.',
  ask: 'Cut the text into pieces so that **every piece** is a palindrome. Find all the ways.',
  idea: ['Cut off the first piece. It can have one letter, or two, or three, … But only if it’s a **palindrome**. Then do the same with the rest.', 'If the rest is empty, all the pieces fit, and you write down the cuts. And if a piece isn’t a palindrome, you don’t even have to look at what comes after it.'],
  code: `def partition(s):
    result, pieces = [], []¤init
    def cut(start):
        if start == len(s):¤full
            result.append(pieces[:])¤full
        for end in range(start + 1, len(s) + 1):
            piece = s[start:end]
            if piece == piece[::-1]:¤cut!
                pieces.append(piece)¤cut
                cut(end)¤cut
                pieces.pop()¤cut
    cut(0)
    return result¤done`,
  run(s) { const T = [...'aabb'], R = [], P = []; const v = (a, b, is = {}) => [row(T, { is: { ...is, now: i => i >= a && i < b, hit: i => i < a } }), chips('Pieces so far', P, { none: 'None yet' }), chips('Finished', R.map(r => r.join(' | ')), { none: 'None yet' })]; s('init', 'Where do we make the first cut?', ...v(0, 0)); const go = a => { if (a === 4) { R.push([...P]); s('full', `Nothing is left over: **${P.join(' | ')}**.`, ...v(4, 4)); return; } for (let b = a + 1; b <= 4; b++) { const p = T.slice(a, b).join(''); if (p !== [...p].reverse().join('')) { if (!a) s('cut', `“${p}” isn’t a palindrome. No cut here.`, ...v(0, 0, { bad: i => i < b })); continue; } P.push(p); if (p.length > 1 || R.length < 1) s('cut', `“**${p}**” is a palindrome. Cut it off, and go on with the rest.`, ...v(a, b)); go(b); P.pop(); } }; go(0); s('done', `There are **${R.length}** ways. 🎉`, ...v(0, 0)); return R; } },
17: { under: 'pick-a-kind', emoji: '📱', test: 'letterCombinations("23")', cost: 'O(n · 4ⁿ) for n digits.',
  ask: 'On an old phone, each digit from 2 to 9 stands for three or four letters. Which texts can a row of digits mean?',
  idea: ['The first digit has three letters. For **each of them**, the second digit has three letters again, and so on. That’s a tree with one floor for each digit.', 'Walk through it with backtracking: write a letter, go on to the next digit, and take the letter away again.'],
  code: `def letterCombinations(digits):
    keys = {'2': 'abc', '3': 'def', '4': 'ghi',¤init
            '5': 'jkl', '6': 'mno', '7': 'pqrs',¤init
            '8': 'tuv', '9': 'wxyz'}¤init
    result, path = [], []¤init
    def add_letter(i):
        if i == len(digits):¤full
            result.append(''.join(path))¤full
            return¤full
        for letter in keys[digits[i]]:¤take!
            path.append(letter)¤take
            add_letter(i + 1)¤take
            path.pop()¤take
    if digits:
        add_letter(0)
    return result¤done`,
  run(s) { const R = [], v = (a, b) => [row([...'abc'], { label: 'Digit 2', is: { now: a, dim: i => a > i } }), row([...'def'], { label: 'Digit 3', is: { now: b } }), chips('Finished', R, { none: 'None yet' })]; s('init', 'The 2 stands for a, b, c, and the 3 for d, e, f.', ...v(-1, -1)); [...'abc'].forEach((x, i) => { s('take', `The first letter is **${x}**.`, ...v(i, -1)); [...'def'].forEach((y, j) => { R.push(x + y); s('full', `The second letter is ${y}: **${x + y}**.`, ...v(i, j)); }); }); s('done', '3 · 3 = **9** texts. 🎉', ...v(-1, -1)); return R; } },
51: { under: 'three-rows-of-lamps', emoji: '👑', test: 'solveNQueens(4)', cost: 'Roughly O(n!), because each row has fewer places left.',
  ask: 'Put n queens on an n × n board so that no two of them attack each other: not in a row, not in a column, and not on a diagonal.',
  idea: ['There’s exactly one queen in **each row**. So go row by row, and only ask: which column?', 'To test a place, you don’t have to look at the whole board. Three sets are enough. On one kind of diagonal, **row − column** is always the same, and on the other kind, **row + column**. If nothing fits in a row, go back and move the queen before.'],
  code: `def solveNQueens(n):
    result, queens = [], []¤init
    cols, down, up = set(), set(), set()¤init
    def place(row):
        if row == n:¤full
            blank = '.' * n¤full
            result.append([blank[:col] + 'Q' + blank[col + 1:]¤full
                           for col in queens])¤full
        for col in range(n):
            if (col in cols or row - col in down¤test!
                    or row + col in up):¤test
                continue¤test
            cols.add(col)¤put
            down.add(row - col)¤put
            up.add(row + col)¤put
            queens.append(col)¤put
            place(row + 1)¤put
            queens.pop()¤back
            cols.remove(col)¤back
            down.remove(row - col)¤back
            up.remove(row + col)¤back
    place(0)
    return result¤done`,
  run(s) {
    const Q = [], R = []; const why = (r, c) => { for (let i = 0; i < Q.length; i++) { if (Q[i] === c) return '↓'; if (c - Q[i] === r - i) return '↘'; if (Q[i] - c === r - i) return '↙'; } return ''; };
    const v = (r, is = {}) => [grid(range(0, 3).map(i => range(0, 3).map(j => Q[i] === j ? '👑' : i === r ? why(r, j) : '')), { max: 50, left: [0, 1, 2, 3], top: [0, 1, 2, 3], is: { ...is, hit: (i, j) => Q[i] === j, bad: (i, j) => i === r && why(i, j), a: (i, j) => i === r } }), chips('↓ Taken columns', [...Q]), chips('↘ Taken: row − column', Q.map((c, i) => i - c)), chips('↙ Taken: row + column', Q.map((c, i) => i + c)), facts({ Solutions: R.length })];
    s('init', 'One queen per row. The three sets below remember what’s attacked: the column, and both diagonals.', ...v(-1));
    let deep = 0; const go = r => { if (r === 4) { R.push(Q.map(c => '.'.repeat(c) + 'Q' + '.'.repeat(3 - c))); s('full', R.length === 1 ? 'All four queens stand safely. **The first solution!**' : 'The second solution. It’s the mirror image of the first one.', ...v(-1)); return; }
      let any = 0, bad = []; if (r > deep) deep = r; for (let c = 0; c < 4; c++) { if (why(r, c)) { bad.push(c); continue; } Q.push(c); if (!R.length) s('put', `**Row ${r}.** ${any ? `${deep > r + 1 ? `Below, nothing else fits either. So we’re back here, and move this queen on. ` : 'Move this queen on. '}` : ''}${bad.length ? `${bad.length > 1 ? 'Columns' : 'Column'} ${list(bad)} ${bad.length > 1 ? 'are' : 'is'} attacked, but **${c}** is free.` : `Column **${c}** is free.`} Put ${any ? 'it' : 'a queen'} there.`, ...v(-1, { now: [[r, c]] })); bad = []; any = 1; deep = r; go(r + 1); Q.pop(); }
      if (!any && !R.length) s('test', `**Row ${r}.** Every place is attacked, from above (↓) or on a diagonal (↘ ↙). **Go back**, and move the queen above.`, ...v(r)); else if (r === 0) s('back', 'We’ve tried all the columns in the first row.', ...v(-1)); };
    go(0); s('done', '**2** solutions for n = 4. 🎉', ...v(-1)); return R; } },
}))(KIT);
