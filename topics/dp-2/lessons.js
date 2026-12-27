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

// A table with a name for each row and column. cur = the cell we calculate (yellow), from = the cells it comes from (blue).
const has = (list, i, j) => list.some(c => c[0] === i && c[1] === j);
const table = (V, R, C, { label = '', cur = [], from = [], hit = [], cls = () => '', max = 46, text = num } = {}) => (label ? lab(label) : '') + grid([['', ...C], ...V.map((r, i) => [R[i], ...r.map(v => v === null || v === undefined ? '' : text(v))])],
  (i, j) => !i || !j ? 'hd' : cls(i - 1, j - 1) || (cur[0] === i - 1 && cur[1] === j - 1 ? 'now' : has(from, i - 1, j - 1) ? 'a' : has(hit, i - 1, j - 1) ? 'hit' : V[i - 1][j - 1] === null || V[i - 1][j - 1] === undefined ? 'ghost' : ''), max);
const empty = (m, n, v = null) => Array.from({ length: m }, () => Array(n).fill(v));

const LESSONS = [
// ------------------------------------------------------------------ two words
{
  id: 'walk-back-through-the-table', emoji: '👣', name: 'Walk back through the table', group: 'Two words, one table',
  signal: 'Not only the length, but the string itself', lc: [1092, 'Shortest Common Supersequence', 'shortest-common-supersequence', 'Hard'],
  idea: ['You know the table for the longest common subsequence: the rows are one word, and the columns are the other one. It gives you a **number**. But now you have to return a string. Should you store a string in each cell? That would be far too much memory.',
    'You don’t have to, because the table already knows the way! Start at the bottom right, and ask each cell: **where did you come from**? If the letters are equal, it came diagonally. If not, it came from the larger one of its two neighbors.',
    'On the way back, you write down letters. For the shortest string that contains both words, you write a common letter **once**, and every other letter as you walk past it. At the end, turn it around. This works for every table: diffs, alignments, and paths.'],
  state: 'The longest common subsequence of the first i and the first j letters.', step: 'Equal letters: diagonal + 1. Otherwise, the larger neighbor.', why: 'Each cell can tell its origin again, by comparing with its neighbors.', cost: 'O(m · n).',
  problem: 'Find the shortest string that contains both words as subsequences. Here: `bac` and `abcd`.',
  trap: 'When you reach an edge, one word still has letters **left over**. They belong at the front.',
  code: `def shortestCommonSupersequence(text1, text2):
    i, j = len(text1), len(text2)
    common = [[0] * (j + 1) for _ in range(i + 1)]¤init
    for row in range(i):
        for col in range(j):¤fill
            if text1[row] == text2[col]:¤fill
                common[row + 1][col + 1] = common[row][col] + 1¤fill
            else:¤fill
                common[row + 1][col + 1] = max(¤fill
                    common[row][col + 1], common[row + 1][col])¤fill
    answer = []
    while i and j:
        if text1[i - 1] == text2[j - 1]:¤same
            answer.append(text1[i - 1])¤same
            i -= 1¤same
            j -= 1¤same
        elif common[i - 1][j] >= common[i][j - 1]:¤up
            answer.append(text1[i - 1])¤up
            i -= 1¤up
        else:¤left
            answer.append(text2[j - 1])¤left
            j -= 1¤left
    return text1[:i] + text2[:j] + ''.join(answer[::-1])¤done`, jump: 'Next step ⏭',
  run(add) {
    const a = 'bac', b = 'abcd', m = 3, n = 4, D = empty(4, 5); for (let i = 0; i < 4; i++) D[i][0] = 0; for (let j = 0; j < 5; j++) D[0][j] = 0; const out = [], P = [];
    const view = (cur = [], from = [], res) => table(D, ['–', ...a], ['–', ...b], { label: 'The longest common subsequence so far', cur, from, hit: P }) + facts({ 'Our string': res || (out.length ? [...out].reverse().join('') : '–') });
    add('init', 'With an empty word, nothing is common. So the edges are **0**.', view(), '');
    for (let i = 1; i <= m; i++) { const eq = []; for (let j = 1; j <= n; j++) { if (a[i - 1] === b[j - 1]) { D[i][j] = D[i - 1][j - 1] + 1; eq.push([i, j]); } else D[i][j] = Math.max(D[i - 1][j], D[i][j - 1]); } add('fill', `Row **${a[i - 1]}**: there’s ${a[i - 1] === 'a' ? 'an' : 'a'} ${a[i - 1]} at the top, too. There we take the diagonal cell **+ 1**, and everywhere else the larger neighbor.`, view(eq[0], eq.map(([x, y]) => [x - 1, y - 1])), ''); }
    let i = m, j = n;
    while (i && j) { P.push([i, j]); const x = a[i - 1], y = b[j - 1]; if (x === y) { out.push(x); add('same', `**${x}** and **${y}** are equal. Write the letter once, and go **diagonally**.`, view([i, j], [[i - 1, j - 1]]), '', { g: 1 }); i--; j--; } else if (D[i - 1][j] >= D[i][j - 1]) { out.push(x); add('up', `${x} and ${y} are different. Above is ${D[i - 1][j]}, and on the left is ${D[i][j - 1]}. So go **up**, and write the ${x}.`, view([i, j], [[i - 1, j]]), '', { g: 1 }); i--; } else { out.push(y); add('left', `${x} and ${y} are different, and the left one is larger. Go **left**, and write the ${y}.`, view([i, j], [[i, j - 1]]), '', { g: 1 }); j--; } }
    const r = a.slice(0, i) + b.slice(0, j) + out.reverse().join('');
    add('done', `We’re at the edge, and the **${a.slice(0, i) + b.slice(0, j)}** is left over. It goes to the front: **${r}**. 🎉`, view([], [], r), '', { win: 1, g: 1 });
    return r;
  }, expect: 'abacd',
  quiz: [['The words have m and n letters, and the longest common subsequence has L. How long is the answer?', ['m + n', 'm + n − L', 'm · n − L'], 1, 'Both words together, but each common letter is written only once.'],
    ['You want to return the string. Why don’t you keep only **one row** of the table?', ['The way back needs all the rows', 'One row would give a wrong length', 'It would take more time'], 0, 'For the number alone, one row is enough. For the way, you need the whole table.']],
  practice: [[583, 'Delete Operation for Two Strings', 'delete-operation-for-two-strings', 'Medium'], [712, 'Minimum ASCII Delete Sum for Two Strings', 'minimum-ascii-delete-sum-for-two-strings', 'Medium'], [1035, 'Uncrossed Lines', 'uncrossed-lines', 'Medium'], [1143, 'Longest Common Subsequence', 'longest-common-subsequence', 'Medium']],
},
{
  id: 'the-star-stays', emoji: '⭐', name: 'The star stays', group: 'Two words, one table',
  signal: 'A sign that stands for any number of letters', lc: [44, 'Wildcard Matching', 'wildcard-matching', 'Hard'],
  idea: ['A `*` in the pattern can stand for nothing, for one letter, or for a hundred. So do you need a loop that tries **every length**? Then each cell costs O(n), and the whole thing is O(m · n²).',
    'Ask only about the next letter instead. The star has two choices: it’s **finished**, so it stands for nothing more. Or it eats this one letter and **stays** where it is. The second choice is simply the cell on the left, in the same row.',
    'So the endless choice becomes a yes or no question: stop, or one more? You know this from coin change, where you may use a coin again and again. And because each row needs only the one before it, a **single row** is enough.'],
  state: 'Does the pattern so far match the first j letters?', step: 'Star: from above or from the left. Otherwise: the diagonal, if the letter fits.', why: '“One more letter” leads to a cell that already knows all the longer ones.', cost: 'O(m · n) time, O(n) memory.',
  problem: 'In the pattern, `?` stands for exactly one letter, and `*` for any number of letters. Does it match the whole string? Here: the string `adceb` and the pattern `a*?b`.',
  trap: 'In the column for the **empty** string, only stars at the beginning keep the True.',
  code: `def isMatch(s, p):
    row = [True] + [False] * len(s)¤init
    for symbol in p:
        new_row = [row[0] and symbol == '*']
        for j, letter in enumerate(s):
            if symbol == '*':¤star
                new_row.append(row[j + 1] or new_row[j])¤star
            else:¤letter
                fits = symbol in (letter, '?')¤letter
                new_row.append(row[j] and fits)¤letter
        row = new_row
    return row[-1]¤done`, jump: 'Next sign ⏭',
  run(add) {
    const s = 'adceb', p = 'a*?b', D = empty(5, 6); D[0] = [1, 0, 0, 0, 0, 0];
    const view = (cur, from) => table(D, ['–', ...p], ['–', ...s], { label: 'Rows: the pattern. Columns: the string', cur, from, text: v => v ? '✓' : '·', cls: (i, j) => cur?.[0] === i && cur[1] === j ? 'now' : has(from || [], i, j) ? 'a' : D[i][j] ? 'hit' : '' });
    add('init', 'An empty pattern matches only the empty string.', view(), '');
    [...p].forEach((c, k) => { const o = D[k], r = [o[0] && c === '*' ? 1 : 0]; for (let j = 0; j < 5; j++) r.push(c === '*' ? o[j + 1] || r[j] : o[j] && (c === '?' || c === s[j]) ? 1 : 0); 
      if (c === '*') { D[k + 1] = [r[0], r[1], null, null, null, null]; add('star', 'The **star**. It can stand for nothing: then we take the ✓ from **above**.', view([k + 1, 1], [[k, 1]]), '', { g: 1 }); D[k + 1] = [r[0], r[1], r[2], null, null, null]; add('star', 'Or it eats one more letter and **stays**: then the ✓ comes from the **left**.', view([k + 1, 2], [[k + 1, 1], [k, 2]]), '', { g: 1 }); D[k + 1] = r; add('star', 'That goes on to the end of the row. So the star passes the ✓ on to every longer string.', view([k + 1, 5], [[k + 1, 4], [k, 5]]), '', { g: 1 }); }
      else { D[k + 1] = r; const j = r.indexOf(1); add('letter', c === '?' ? 'The **?** eats exactly one letter, no matter which one. So each ✓ moves **diagonally**.' : `The **${c}** fits only on ${c === 'a' ? 'an' : 'a'} ${c} in the string. There, the ✓ comes from the **diagonal** cell.`, view([k + 1, j], [[k, j - 1]]), '', { g: 1 }); } });
    add('done', 'In the last corner, there’s a ✓. So the whole string **matches**. 🎉', view([4, 5]) + facts({ Match: 'yes' }), '', { win: 1 });
    return !!D[4][5];
  }, expect: true,
  quiz: [['In regular expressions, `a*` means any number of a’s. When may the star eat one more letter?', ['Always', 'Only if it’s the last sign', 'Only if the letter is an a'], 2, 'The same table, but the way from the left needs the right letter.'],
    ['Which problem has the same idea: stop, or **take the same one again**?', ['Coin Change II', 'House Robber', 'Edit Distance'], 0, 'There, a coin also stays in the same row when you use it once more.']],
  practice: [[10, 'Regular Expression Matching', 'regular-expression-matching', 'Hard'], [97, 'Interleaving String', 'interleaving-string', 'Medium'], [115, 'Distinct Subsequences', 'distinct-subsequences', 'Hard'], [392, 'Is Subsequence', 'is-subsequence', 'Easy']],
},
{
  id: 'at-least-one-pair', emoji: '👫', name: 'At least one pair', group: 'Two words, one table',
  signal: 'Choose something, but not nothing', lc: [1458, 'Max Dot Product of Two Subsequences', 'max-dot-product-of-two-subsequences', 'Hard'],
  idea: ['From two lists, you choose equally many numbers, multiply them in pairs, and add everything up. The table looks like the one for common subsequences. But if all the products are negative, your code happily says **0**, because it simply takes nothing. That isn’t allowed.',
    'So “nothing” must not look like a normal result. Give it the value **−∞**. Then it loses against every real pair, even against −100. The edges of the table all start with −∞.',
    'But when you take a new pair, you may begin with it. So you add `max(0, …)`: either I **join** a good beginning, or I start fresh. Always ask with a DP: what’s the value of nothing? 0, 1, −∞ and ∞ are four quite different answers.'],
  state: 'The best sum with at least one pair, from the first i and the first j numbers.', step: 'This pair plus max(0, diagonal), or leave out one of the two numbers.', why: '−∞ never wins, so a real pair is always in it.', cost: 'O(m · n).',
  problem: 'Choose a subsequence from each list. Both must have the same length, and not be empty. What’s the largest dot product? Here: `[2, -2, 5]` and `[3, 0, -6]`.',
  trap: 'Without the `max(0, …)`, a bad beginning, or even −∞, would pull the new pair **down**.',
  code: `def maxDotProduct(nums1, nums2):
    m, n = len(nums1), len(nums2)
    best = [[-inf] * (n + 1) for _ in range(m + 1)]¤init
    for i, num1 in enumerate(nums1):
        for j, num2 in enumerate(nums2):
            pair = num1 * num2 + max(0, best[i][j])¤pair
            leave = max(best[i][j + 1], best[i + 1][j])¤pair
            best[i + 1][j + 1] = max(pair, leave)¤pair
    return best[-1][-1]¤done`, jump: 'Next cell ⏭',
  run(add) {
    const A = [2, -2, 5], B = [3, 0, -6], D = empty(4, 4); for (let i = 0; i < 4; i++) D[i][0] = D[0][i] = -Infinity;
    const T = v => v === -Infinity ? '−∞' : num(v), view = (cur, from) => table(D, ['–', ...A.map(num)], ['–', ...B.map(num)], { label: 'The best sum so far, with at least one pair', cur, from, text: T, max: 54 });
    add('init', 'Without a pair, there’s no result. So the edges are **−∞**, and not 0.', view(), '');
    A.forEach((x, i) => B.forEach((y, j) => { const d = D[i][j], u = D[i][j + 1], l = D[i + 1][j], p = x * y + Math.max(0, d), r = Math.max(p, u, l); D[i + 1][j + 1] = r; add('pair', `${num(x)} · ${num(y)} = **${num(x * y || 0)}**. ${d > 0 ? `Before that, we already have ${d}. Together: **${num(p)}**.` : d === -Infinity ? 'There’s nothing before it, so the pair **starts fresh**.' : `Before that is ${num(d)}, and it doesn’t help. So the pair **starts fresh**.`} ${r > p ? `But leaving one out gives **${num(r)}**, and that’s better.` : `Keep **${num(r || 0)}**.`}`, view([i + 1, j + 1], [[i, j], [i, j + 1], [i + 1, j]]), '', { g: 1 }); }));
    add('done', `2 · 3 + (−2) · (−6) = **${D[3][3]}**. 🎉`, view([3, 3]) + facts({ Largest: D[3][3] }), '', { win: 1 });
    return D[3][3];
  }, expect: 18,
  quiz: [['The lists are `[-1, -2]` and `[3, 4]`. What’s the answer?', ['0', '−3', '−11'], 1, 'You need at least one pair, and −1 · 3 is the least bad one.'],
    ['You’re looking for the **fewest** coins for a sum. What’s the value of a sum that you can’t reach?', ['∞', '0', '−1'], 0, 'For a minimum, the impossible must be as large as possible. With −1, it would always win.']],
  practice: [[718, 'Maximum Length of Repeated Subarray', 'maximum-length-of-repeated-subarray', 'Medium'], [3290, 'Maximum Multiplication Score', 'maximum-multiplication-score', 'Medium'], [1771, 'Maximize Palindrome Length From Subsequences', 'maximize-palindrome-length-from-subsequences', 'Hard'], [1770, 'Maximum Score from Performing Multiplication Operations', 'maximum-score-from-performing-multiplication-operations', 'Hard']],
},
{
  id: 'count-the-columns-first', emoji: '🔠', name: 'Count the columns first', group: 'Two words, one table',
  signal: 'Many words, but always read from left to right', lc: [1639, 'Number of Ways to Form a Target String Given a Dictionary', 'number-of-ways-to-form-a-target-string-given-a-dictionary', 'Hard'],
  idea: ['You build a word from the letters of many others. If you use column 3 of some word, then for **all the words**, the columns up to 3 are gone. There are 1,000 words with 1,000 letters each. How do you remember which word you’re using?',
    'You don’t! For the next letter, it only counts **how many** words have it in this column. If three words have an a there, you have three choices, and afterward, everything is the same. So first count the letters of each column.',
    'Now it’s an easy DP: for each column, you either skip it, or you use it for the next letter. Then multiply by the count. Before you add a dimension, ask: does it change the future, or can I **sum it up** beforehand?'],
  state: 'In how many ways can we make the first j letters?', step: 'Skip the column, or use it: ways[j] · count.', why: 'Whichever word the letter comes from, the rest of the problem is the same.', cost: 'O(words · length + length · target).',
  problem: 'You build the target from left to right. Each letter comes from any word, but always from a column further right than the last one. How many ways are there? Here: the words `acca`, `bbbb` and `caca`, and the target `aba`.',
  trap: 'Go through the target **from the back**. Otherwise, you use the same column twice.',
  code: `def numWays(words, target):
    ways = [1] + [0] * len(target)¤init
    for column in zip(*words):
        count = Counter(column)¤count
        for j in reversed(range(len(target))):¤use
            ways[j + 1] += ways[j] * count[target[j]]¤use
            ways[j + 1] %= 10**9 + 7¤use
    return ways[-1]¤done`, jump: 'Next column ⏭',
  run(add) {
    const W = ['acca', 'bbbb', 'caca'], t = 'aba'; let D = [1, 0, 0, 0];
    const cnt = c => 'abc'.split('').map(x => [x, W.filter(w => w[c] === x).length]);
    const view = (c = -1, o, hot = []) => lab('The words, column by column') + grid(W.map(w => [...w]), (i, j) => j === c ? 'now' : j < c || c === -2 ? 'dim' : '', 46) + line(o || D.map(() => null), 'Ways before this column', { max: 60, names: ['–', 'a', 'ab', 'aba'], cls: () => o ? 'a' : 'ghost' }) + line(D, 'Ways to make the first letters', { max: 60, names: ['–', 'a', 'ab', 'aba'], cls: j => hot.includes(j) ? 'now' : '' });
    const mem = c => panel('🧮', 'The letters in this column', chips(c < 0 ? [] : cnt(c).filter(x => x[1])));
    add('init', 'There’s exactly **one** way to write nothing.', view(), mem(-1));
    for (let c = 0; c < 4; c++) { const C = Object.fromEntries(cnt(c)), o = [...D], hot = [], say = []; add('count', `Column ${c + 1} has ${list(cnt(c).filter(x => x[1]).map(([x, n]) => `${n === 1 ? 'one' : n === 2 ? 'two' : 'three'} **${x}**${n > 1 ? '’s' : ''}`))}. Which word they come from doesn’t matter.`, view(c), mem(c)); for (let j = 2; j >= 0; j--) if (o[j] && C[t[j]]) { D[j + 1] += o[j] * C[t[j]]; hot.push(j + 1); say.unshift(`**${t.slice(0, j + 1)}**: ${o[j + 1]} + ${o[j]} · ${C[t[j]]} = ${D[j + 1]}`); } add('use', `Skip the column, or use it for the next letter. ${say.join('. ')}.`, view(c, o, hot), mem(c), { g: 1 }); }
    add('done', `There are **${D[3]}** ways to write aba. 🎉`, view(-2) + facts({ Ways: D[3] }), mem(3), { win: 1 });
    return D[3];
  }, expect: 6,
  quiz: [['Seven words have an x in column 5. How many states does the DP need for them?', ['Seven, one per word', 'Two, for the first and the last one', 'None. It only multiplies by 7'], 2, 'After the choice, all seven cases go on in the same way.'],
    ['You throw five dice, and want the sum 20. Do you remember **which** die showed what?', ['No, the sum so far is enough', 'Yes, all five of them', 'Only the last one'], 0, 'For the future, only the number of dice left and the rest of the sum count.']],
  practice: [[115, 'Distinct Subsequences', 'distinct-subsequences', 'Hard'], [1155, 'Number of Dice Rolls With Target Sum', 'number-of-dice-rolls-with-target-sum', 'Medium'], [2585, 'Number of Ways to Earn Points', 'number-of-ways-to-earn-points', 'Hard'], [1987, 'Number of Unique Good Subsequences', 'number-of-unique-good-subsequences', 'Hard']],
},
// ------------------------------------------------------------------ grids
{
  id: 'ask-from-the-end', emoji: '🏰', name: 'Ask from the end', group: 'Walk across the grid',
  signal: 'You must never drop to 0 on the way', lc: [174, 'Dungeon Game', 'dungeon-game', 'Hard'],
  idea: ['A knight walks through a castle, and some rooms cost health, others give it back. How much does the knight need at the beginning? From the front, you’d have to remember **two things**: how much is left, and how low it ever was. And it’s not clear which way is better.',
    'So turn the question around: how much health do I need when I **enter this room**, so that I survive the rest? For the last room, that’s easy. And every other room only asks its two neighbors, to the right and below.',
    'Take the one that needs less, and subtract what this room gives you. But never go below **1**, because the knight has to be alive. If a DP needs two numbers from the front, always try it from the back first.'],
  state: 'The health needed on entering the room.', step: 'The smaller need of right and below, minus this room, but at least 1.', why: 'What happens later doesn’t depend on how you came here.', cost: 'O(m · n).',
  problem: 'The knight begins at the top left and walks only right or down, to the bottom right. The health must never drop to 0. How much is needed at the beginning? The rooms are in the picture.',
  trap: 'A room with **+30** doesn’t make the need negative. You can’t borrow health from the future.',
  code: `def calculateMinimumHP(dungeon):
    rows, cols = len(dungeon), len(dungeon[0])
    need = [[inf] * (cols + 1) for _ in range(rows + 1)]¤init
    need[rows][cols - 1] = 1  # alive after the last room¤init
    for row in reversed(range(rows)):
        for col in reversed(range(cols)):
            after = min(need[row + 1][col],¤room
                        need[row][col + 1])¤room
            before = after - dungeon[row][col]¤room
            need[row][col] = max(1, before)¤room
    return need[0][0]¤done`, jump: 'Next room ⏭',
  run(add) {
    const G = [[-2, -3, 3], [-5, -10, 1], [10, 30, -5]], D = empty(3, 3);
    const view = (i = -1, j = -1, P = []) => lab('The rooms') + grid(G.map(r => r.map(num)), (a, b) => a === i && b === j ? 'now' : has(P, a, b) ? 'hit' : '', 52) + lab('The health that you need when you enter') + grid(D.map(r => r.map(v => v ?? '')), (a, b) => a === i && b === j ? 'now' : has(P, a, b) ? 'hit' : i >= 0 && (a === i + 1 && b === j || a === i && b === j + 1) && D[a]?.[b] ? 'a' : D[a][b] === null ? 'ghost' : '', 52);
    add('init', 'Begin at the **end**. After the last room, the knight must still have 1.', view(), '');
    for (let i = 2; i >= 0; i--) for (let j = 2; j >= 0; j--) { const d = D[i + 1]?.[j], r = D[i]?.[j + 1], a = i === 2 && j === 2 ? 1 : Math.min(d ?? 1e9, r ?? 1e9), x = G[i][j], v = Math.max(1, a - x); D[i][j] = v; add('room', `${i === 2 && j === 2 ? 'After this room, 1 is needed.' : d && r ? `Below needs ${d}, and right needs ${r}. Take the easier one: **${a}**.` : `There’s only one way, and it needs **${a}**.`} This room ${x < 0 ? `costs ${-x}, so we need ${a} + ${-x} = **${v}**` : `gives ${x}, so ${a - x < 1 ? `that would be ${num(a - x)}. But we need at least **1**` : `we only need ${a} − ${x} = **${v}**`}`}.`, view(i, j), '', { g: 1 }); }
    add('done', `The knight needs **${D[0][0]}** at the beginning. 🎉`, view(-1, -1, [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]]) + facts({ Health: D[0][0] }), '', { win: 1 });
    return D[0][0];
  }, expect: 7,
  quiz: [['The next room needs 4, and this one gives 10. How much do you need here?', ['−6', '1', '4'], 1, 'You can’t enter with less than 1, however good the room is.'],
    ['Why isn’t the way with the **largest sum** always the best one?', ['It may drop to 0 somewhere in the middle', 'It’s always longer than the others', 'It could go through the same room twice'], 0, 'A treasure at the end doesn’t help if you don’t get there alive.']],
  practice: [[64, 'Minimum Path Sum', 'minimum-path-sum', 'Medium'], [1594, 'Maximum Non Negative Product in a Matrix', 'maximum-non-negative-product-in-a-matrix', 'Medium'], [688, 'Knight Probability in Chessboard', 'knight-probability-in-chessboard', 'Medium'], [576, 'Out of Boundary Paths', 'out-of-boundary-paths', 'Medium']],
},
{
  id: 'two-walk-at-once', emoji: '🍒', name: 'Two walk at once', group: 'Walk across the grid',
  signal: 'Go there and come back, but each thing counts once', lc: [741, 'Cherry Pickup', 'cherry-pickup', 'Hard'],
  idea: ['You walk through a field of cherries to the opposite corner, and then back again. If you take the best way there first, and then the best one back, it can go **wrong**: the first way takes cherries that would have made the second one much better.',
    'Here’s the trick: a way back is the same as a second way there. So send **two people at the same time**, both from the start. After t steps, each of them is somewhere on the same diagonal. So for each one, the row is enough: the column is t minus the row.',
    'The state is both rows, and both of them move at once. If they stand on the same field, the cherries count **only once**. And they can never meet at different times, because everybody reaches a field after the same number of steps.'],
  state: 'The most cherries, if they stand in the rows r and s after t steps.', step: 'Each one goes down or right, so there are four combinations.', why: 'The same field always means the same time. So we notice every double visit.', cost: 'O(n³).',
  problem: 'Go from the top left to the bottom right (only right or down), and then back (only left or up). Each cherry counts once, and 🌵 blocks the way. How many can you get? The field is in the picture.',
  trap: 'If the thorns block everything, the answer is **0** and not −∞.',
  code: `def cherryPickup(grid):
    n = len(grid)
    best = {(0, 0): grid[0][0]}¤init
    for step in range(1, 2 * n - 1):
        after = {}
        for (row1, row2), got in best.items():
            moves = product((row1, row1 + 1),¤step
                            (row2, row2 + 1))¤step
            for next1, next2 in moves:¤step
                cells = {(next1, step - next1),¤step
                         (next2, step - next2)}¤step
                if all(max(row, col) < n¤step
                       and grid[row][col] >= 0¤step
                       for row, col in cells):¤step
                    here = sum(grid[row][col]¤step
                               for row, col in cells)¤step
                    pair = (next1, next2)¤step
                    after[pair] = max(got + here,¤step
                                      after.get(pair, 0))¤step
        best = after
    return best.get((n - 1, n - 1), 0)¤done`, jump: 'Next step ⏭',
  run(add) {
    const G = [[0, 1, -1], [1, 0, -1], [1, 1, 1]], n = 3; let best = new Map([['0,0', 0]]);
    const way = [[0, 0], [0, 1], [1, 2], [2, 2], [2, 2]], A = [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], B = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]];
    const view = t => lab('The field, and our two pickers 🔵 and 🩷') + grid(G.map(r => r.map(v => v < 0 ? '🌵' : v ? '🍒' : '')), (i, j) => { const a = A[t][0] === i && A[t][1] === j, b = B[t][0] === i && B[t][1] === j; return a && b ? 'now' : a ? 'a' : b ? 'nb' : A.slice(0, t).concat(B.slice(0, t)).some(c => c[0] === i && c[1] === j) ? 'dim' : ''; }, 60);
    const mem = () => panel('👥', 'Both rows, and the most cherries', chips([...best].filter(([k]) => +k[0] <= +k[2]).map(([k, v]) => [k.replace(',', ' & '), v])));
    add('init', 'Both begin at the top left. There’s no cherry there, so they have **0**.', view(0), mem());
    for (let t = 1; t < 5; t++) { const nw = new Map(); for (const [k, got] of best) { const [a, b] = k.split(',').map(Number); for (const r of [a, a + 1]) for (const s of [b, b + 1]) { const c = r === s ? [[r, t - r]] : [[r, t - r], [s, t - s]]; if (c.every(([x, y]) => x < n && y < n && G[x][y] >= 0)) { const v = got + c.reduce((q, [x, y]) => q + G[x][y], 0); nw.set(`${r},${s}`, Math.max(nw.get(`${r},${s}`) || 0, v)); } } } best = nw; const k = way[t].join(); add('step', [, `After **1** step, they can stand in the rows 0 and 1. Then each one has a cherry: **2**.`, `After **2** steps, rows 1 and 2. The one below finds another cherry: **${best.get(k)}**.`, `After **3** steps, both stand on the **same field**. The cherry counts only once: **${best.get(k)}**.`, `After **4** steps, both are at the goal. That cherry counts once, too: **${best.get(k)}**.`][t], view(t), mem(), { g: 1 }); }
    const r = best.get('2,2'); add('done', `Together, they get **${r}** cherries. One of the two ways is simply the way back. 🎉`, view(4) + facts({ Cherries: r }), mem(), { win: 1 });
    return r;
  }, expect: 5,
  quiz: [['After 7 steps, somebody is in row 3. Which column are they in?', ['You can’t know that', '4', '7'], 1, 'Each step goes one down or one right. So row + column = 7.'],
    ['You type with two fingers. What’s the state when you’ve written i letters?', ['The places of both fingers', 'The way of each finger so far', 'Where the other finger is. One is on the last letter'], 2, 'One finger always stands on the letter that you’ve just typed. So you only need the other one.']],
  practice: [[1463, 'Cherry Pickup II', 'cherry-pickup-ii', 'Hard'], [3363, 'Find the Maximum Number of Fruits Collected', 'find-the-maximum-number-of-fruits-collected', 'Hard'], [1320, 'Minimum Distance to Type a Word Using Two Fingers', 'minimum-distance-to-type-a-word-using-two-fingers', 'Hard'], [2435, 'Paths in Matrix Whose Sum Is Divisible by K', 'paths-in-matrix-whose-sum-is-divisible-by-k', 'Hard']],
},
{
  id: 'the-best-and-the-runner-up', emoji: '🥈', name: 'The best and the runner-up', group: 'Walk across the grid',
  signal: 'The best one above, but not in the same column', lc: [1289, 'Minimum Falling Path Sum II', 'minimum-falling-path-sum-ii', 'Hard'],
  idea: ['You go down row by row and always take one number, but never twice in a row from the **same column**. For each cell, you’d look for the smallest result above it, without your own column. That costs O(n) per cell, and O(n³) in total.',
    'But almost all the cells want the same thing: the **best result** of the row above. Only a single column can’t have it: the one where the best one stands itself. And it takes the runner-up.',
    'So for each row, remember only three numbers: the best, the **second best**, and the column of the best. Then each cell costs O(1). The same idea helps whenever you want “the best of all the others”.'],
  state: 'For each row: the best sum, the second best one, and the column of the best.', step: 'Your number plus the best one. In its own column, plus the second best.', why: 'Only one column is forbidden, so the second best is always enough.', cost: 'O(n²) time, O(1) memory.',
  problem: 'Choose one number from each row, and never from the same column in two neighboring rows. How small can the sum be? The numbers are in the picture.',
  trap: 'If a new best one comes, the old best one becomes the **second best**. Don’t lose it.',
  code: `def minFallingPathSum(grid):
    best, second, col = 0, 0, -1¤init
    for row in grid:
        new_best = new_second = inf
        new_col = -1
        for j, num in enumerate(row):
            total = num + (second if j == col else best)¤add
            if total < new_best:¤note
                new_second = new_best¤note
                new_best, new_col = total, j¤note
            elif total < new_second:¤note
                new_second = total¤note
        best, second = new_best, new_second¤note
        col = new_col¤note
    return best¤done`, jump: 'Next row ⏭',
  run(add) {
    const G = [[1, 5, 4], [2, 9, 3], [4, 1, 6]], T = empty(3, 3); let b = 0, s = 0, c = -1; const pick = [];
    const view = (i = -1, note) => lab('The numbers') + grid(G, (a, j) => a === i && !note ? 'now' : has(pick, a, j) && i === 9 ? 'hit' : '', 52) + lab('The best sum that ends here') + grid(T.map(r => r.map(v => v ?? '')), (a, j) => T[a][j] === null ? 'ghost' : a === i && note ? T[a][j] === b ? 'hit' : T[a][j] === s ? 'nb' : '' : a === i ? j === c ? 'nb' : 'a' : '', 52) + facts({ Best: b || '0', 'Second best': s || '0' });
    add('init', 'Above the first row, there’s nothing yet: both are **0**.', view(), '');
    G.forEach((r, i) => { T[i] = r.map((x, j) => x + (j === c ? s : b)); add('add', i ? `Everyone adds the best one from above, **${b}**. Only column ${c + 1} can’t, because that’s where it stands. It takes the second best: **${s}**.` : 'In the first row, we simply take the numbers.', view(i), '', { g: 1 }); const o = [...T[i]].sort((x, y) => x - y); [b, s] = o; c = T[i].indexOf(b); add('note', `The best one is now **${b}** in column ${c + 1}, and the second best is **${s}**.`, view(i, 1), ''); });
    pick.push([0, 0], [1, 2], [2, 1]);
    add('done', `1 + 3 + 1 = **${b}**. 🎉`, view(9).replace(/<div class="facts">.*<\/div>$/, facts({ Smallest: b })), '', { win: 1 });
    return b;
  }, expect: 5,
  quiz: [['Now the two columns **next to** your last one are forbidden, too. How many results do you remember per row?', ['Two', 'Four', 'All of them'], 1, 'Three columns can be forbidden, so the fourth best is always allowed.'],
    ['For each number, you want the largest of all the **others**. What do you need?', ['The two largest numbers', 'A sorted copy for each number', 'The largest number only'], 0, 'Everyone gets the largest one. Only the largest one itself gets the second.']],
  practice: [[931, 'Minimum Falling Path Sum', 'minimum-falling-path-sum', 'Medium'], [265, 'Paint House II', 'paint-house-ii', 'Hard', 1], [256, 'Paint House', 'paint-house', 'Medium', 1], [1473, 'Paint House III', 'paint-house-iii', 'Hard']],
},
{
  id: 'lose-one-per-step', emoji: '🪣', name: 'Lose one per step', group: 'Walk across the grid',
  signal: 'The further away, the more you lose', lc: [1937, 'Maximum Number of Points with Cost', 'maximum-number-of-points-with-cost', 'Medium'],
  idea: ['In each row, you choose a number, and you lose one point for each column that you move to the side. For each cell, you’d try **all the cells** of the row above, each with its distance. With 100,000 columns, that’s hopeless.',
    'Think of a leaky bucket: you carry a good result from cell to cell, and at each step, **one drop** is lost. If you meet a better result on the way, you take that one. So a single walk to the right gives everyone the best one from the left.',
    'The same again from right to left, and then each cell takes the better one of the two. The **distance** disappears completely. It works because you can split the distance into single steps, and whoever loses now also loses later.'],
  state: 'The most points if you end in this cell.', step: 'Your number plus the better of two buckets, from the left and from the right.', why: 'If one result is better here, it’s also better at every step further on.', cost: 'O(rows · columns).',
  problem: 'Choose one number from each row. For each column that you move to the side, you lose 1. What’s the most points you can get? The numbers are in the picture.',
  trap: 'The bucket from the left may also contain **your own** cell from above: distance 0, and nothing is lost.',
  code: `def maxPoints(points):
    best = points[0]¤init
    n = len(best)
    for row in points[1:]:
        left, right = best[:], best[:]
        for j in range(1, n):¤left
            left[j] = max(left[j], left[j - 1] - 1)¤left
        for j in reversed(range(n - 1)):¤right
            right[j] = max(right[j], right[j + 1] - 1)¤right
        best = [num + max(from_left, from_right)¤add
                for num, from_left, from_right¤add
                in zip(row, left, right)]¤add
    return max(best)¤done`, jump: 'Next walk ⏭',
  run(add) {
    const G = [[6, 1, 1, 4], [1, 2, 7, 1], [1, 1, 1, 5]]; let best = [...G[0]], L = null, R = null;
    const view = (i = 0, st = '') => lab('The numbers') + grid(G, a => a === i ? 'now' : a < i ? 'dim' : '', 48) + line(best, st === 'add' ? 'The new best points' : 'The best points up to here', { cls: () => st === 'add' ? 'hit' : '' }) + line(L || Array(4).fill(null), 'The bucket from the left ➡️', { cls: () => st === 'left' ? 'now' : L ? 'a' : '' }) + line(R || Array(4).fill(null), 'The bucket from the right ⬅️', { cls: () => st === 'right' ? 'now' : R ? 'a' : '' });
    add('init', 'In the first row, we simply have the numbers.', view(), '');
    for (let i = 1; i < 3; i++) { L = [...best]; R = null; for (let j = 1; j < 4; j++) L[j] = Math.max(L[j], L[j - 1] - 1); add('left', i === 1 ? 'Carry the **6** to the right: 6, 5, 4. At each step, one drop is lost. At the end, it would be 3, but there’s a **4** already. Take that one.' : `Walk to the right: **${L.join(', ')}**. The 11 is better than what we carried.`, view(i, 'left'), '', { g: 1 }); R = [...best]; for (let j = 2; j >= 0; j--) R[j] = Math.max(R[j], R[j + 1] - 1); add('right', `Now walk to the left, and lose one drop per step: **${[...R].reverse().join(', ')}**.`, view(i, 'right'), '', { g: 1 }); const o = best; best = G[i].map((x, j) => x + Math.max(L[j], R[j])); add('add', `Each cell takes the better bucket and adds its own number: ${best.map((v, j) => `${G[i][j]} + ${Math.max(L[j], R[j])}`).join(', ')}.`, view(i, 'add'), '', { g: 1 }); }
    const r = Math.max(...best); L = R = null; add('done', `The best is **${r}** points: 6 + 7 + 5, and three drops are lost. 🎉`, view(9, 'add') + facts({ Points: r }), '', { win: 1 });
    return r;
  }, expect: 15,
  quiz: [['The bucket holds 9, and you walk three cells. The cells have 4, 8 and 1. What’s in the bucket at the end?', ['6', '8', '7'], 2, '9 becomes 8, then 7. But there’s an 8, so take it. One step further, it’s 7.'],
    ['Now each step costs **2**, and not 1. What changes?', ['Only the − 1 becomes − 2', 'You need a bucket for each distance', 'It doesn’t work anymore'], 0, 'The loss per step may be anything, as long as it’s the same for everybody.']],
  practice: [[1014, 'Best Sightseeing Pair', 'best-sightseeing-pair', 'Medium'], [821, 'Shortest Distance to a Character', 'shortest-distance-to-a-character', 'Easy'], [3148, 'Maximum Difference Score in a Grid', 'maximum-difference-score-in-a-grid', 'Medium'], [2713, 'Maximum Strictly Increasing Cells in a Matrix', 'maximum-strictly-increasing-cells-in-a-matrix', 'Hard']],
},
{
  id: 'the-smallest-of-three', emoji: '🟩', name: 'The smallest of three', group: 'Walk across the grid',
  signal: 'Squares that are completely full', lc: [1277, 'Count Square Submatrices with All Ones', 'count-square-submatrices-with-all-ones', 'Medium'],
  idea: ['How many full squares are there in a grid of zeros and ones? You could try each corner with each size, and **check everything inside**. That’s a lot of work, and you look at the same cells again and again.',
    'So let each cell say: how large is the largest full square that **ends** in me, at my bottom right corner? For a square of size 3, there must be squares of size 2 to the left, above, and diagonally. If only one of them is smaller, there’s a hole.',
    'So the answer is 1 plus the **smallest of the three**. And if the largest one has size 3, then there are three squares that end here: 1, 2 and 3. So you only have to add up all the cells.'],
  state: 'The size of the largest full square with its bottom right corner here.', step: '1 + the smallest of left, above and diagonal.', why: 'The three smaller squares cover everything, except for the corner itself.', cost: 'O(m · n), and no extra memory.',
  problem: 'Count all the squares that contain only ones, of every size. The grid is in the picture.',
  trap: 'For the largest **square**, take the maximum. For the largest rectangle, this trick doesn’t work.',
  code: `def countSquares(matrix):
    total = 0¤init
    for i, row in enumerate(matrix):
        for j, cell in enumerate(row):
            if cell and i and j:¤cell
                row[j] = 1 + min(¤cell
                    row[j - 1], matrix[i - 1][j],¤cell
                    matrix[i - 1][j - 1])¤cell
            total += row[j]¤edge
    return total¤done`, jump: 'Next cell ⏭',
  run(add) {
    const G = [[0, 1, 1, 1], [1, 1, 1, 1], [0, 1, 1, 1]], D = empty(3, 4); let t = 0;
    const view = (i = -1, j = -1, from = [], z = 0) => lab('The grid') + grid(G, (a, b) => z && a <= i && a > i - z && b <= j && b > j - z ? 'hit' : G[a][b] ? '' : 'dim', 44) + lab('The largest square that ends here') + grid(D.map(r => r.map(v => v ?? '')), (a, b) => a === i && b === j ? 'now' : has(from, a, b) ? 'a' : D[a][b] === null ? 'ghost' : '', 44) + facts({ Squares: t || '0' });
    add('init', 'We go through the grid row by row, and ask each cell.', view(), '');
    D[0] = [...G[0]]; t = 3; add('edge', 'In the first row, no square can be larger than 1. So simply copy it: **3** squares.', view(), '', { g: 1 });
    for (let i = 1; i < 3; i++) for (let j = 0; j < 4; j++) { if (!j || !G[i][j]) { D[i][j] = G[i][j]; t += G[i][j]; add('edge', G[i][j] ? 'At the left edge, there’s only room for **1**.' : 'There’s a 0 here, so **no square** ends in this cell.', view(i, j, [], G[i][j]), ''); continue; } const F = [D[i][j - 1], D[i - 1][j], D[i - 1][j - 1]], v = 1 + Math.min(...F); D[i][j] = v; t += v; add('cell', `Left ${F[0]}, above ${F[1]}, diagonal ${F[2]}. The smallest is ${v - 1}, so **${v}**. ${v > 1 ? `The sizes ${v === 2 ? '1 and 2' : '1, 2 and 3'} end here, so ${v} more squares.` : 'There’s a hole somewhere, so only the small one.'}`, view(i, j, [[i, j - 1], [i - 1, j], [i - 1, j - 1]], v), '', { g: 1 }); }
    add('done', `There are **${t}** full squares. 🎉`, view(), '', { win: 1 });
    return t;
  }, expect: 15,
  quiz: [['Left is 3, above is 1, and the diagonal one is 3. What’s in this cell, if it’s a 1?', ['1', '4', '2'], 2, 'The 1 above says that there’s a hole. So only a square of size 2 fits.'],
    ['Why does the sum of all the cells count **every** square exactly once?', ['Each square has exactly one bottom right corner', 'Large squares contain all the small ones', 'The smallest of three is never too large'], 0, 'A cell with 3 counts the three squares with their corner there, and no others.']],
  practice: [[221, 'Maximal Square', 'maximal-square', 'Medium'], [1504, 'Count Submatrices With All Ones', 'count-submatrices-with-all-ones', 'Medium'], [1139, 'Largest 1-Bordered Square', 'largest-1-bordered-square', 'Medium'], [2088, 'Count Fertile Pyramids in a Land', 'count-fertile-pyramids-in-a-land', 'Hard']],
},
// ------------------------------------------------------------------ from i to j
{
  id: 'short-pieces-first', emoji: '🪞', name: 'Short pieces first', group: 'From here to there',
  signal: 'Look at both ends of a string', lc: [1312, 'Minimum Insertion Steps to Make a String Palindrome', 'minimum-insertion-steps-to-make-a-string-palindrome', 'Hard'],
  idea: ['You want to turn a string into a palindrome, and you may insert letters. A palindrome looks the same from both sides. So a DP from left to right doesn’t help: you need to know about **both ends**. The state is a piece: from i to j.',
    'Look at the two outer letters. If they’re equal, they already match, and only the **inside** is left. If not, then one of them needs a partner. Insert it, and go on with the piece that’s one letter shorter.',
    'Now you need the right order: every piece asks for **shorter** ones. So first calculate all pieces of length 1, then 2, and so on. In the table, these are the diagonals. This is called interval DP, and the next four tricks are all built on it.'],
  state: 'The fewest insertions for the piece from i to j.', step: 'Equal ends: the inside. Otherwise: 1 + the better one of the two shorter pieces.', why: 'The outer letters must match, whatever happens on the inside.', cost: 'O(n²).',
  problem: 'How many letters do you have to insert at least, so that the string becomes a palindrome? Here: `mbadm`.',
  trap: 'If you loop over i from front to back, then the row **i + 1** isn’t ready yet. Loop over the length, or over i from the back.',
  code: `def minInsertions(s):
    n = len(s)
    cost = [[0] * n for _ in range(n)]¤init
    for size in range(2, n + 1):
        for left in range(n - size + 1):
            right = left + size - 1
            if s[left] == s[right]:¤same
                cost[left][right] = cost[left + 1][right - 1]¤same
            else:¤diff
                cost[left][right] = 1 + min(¤diff
                    cost[left + 1][right],¤diff
                    cost[left][right - 1])¤diff
    return cost[0][-1]¤done`, jump: 'Next piece ⏭',
  run(add) {
    const s = 'mbadm', n = 5, D = empty(n, n);
    const view = (i = -1, j = -1, from = []) => row([...s], { label: 'The piece', max: 46, cls: k => k === i || k === j ? 'now' : k > i && k < j ? 'a' : '' }) + table(D, [...s], [...s], { label: 'The fewest insertions, from the row letter to the column letter', cur: [i, j], from, cls: (a, b) => a > b ? 'none' : '' });
    for (let i = 0; i < n; i++) D[i][i] = 0;
    add('init', 'A single letter is always a palindrome. So the diagonal is **0**.', view(), '');
    for (let z = 2; z <= n; z++) for (let i = 0; i + z <= n; i++) { const j = i + z - 1, w = s.slice(i, j + 1); if (s[i] === s[j]) { D[i][j] = z > 2 ? D[i + 1][j - 1] : 0; add('same', `**${w}**: both ends are ${s[i] === 'm' ? 'an' : 'a'} ${s[i]}, so they match. Only the inside counts: **${D[i][j]}**.`, view(i, j, [[i + 1, j - 1]]), '', { g: 1 }); } else { const a = D[i + 1][j], b = D[i][j - 1]; D[i][j] = 1 + Math.min(a, b); add('diff', `**${w}**: ${s[i]} and ${s[j]} are different. Without the ${s[i]} it costs ${a}, and without the ${s[j]} ${b}. Plus one letter: **${D[i][j]}**.`, view(i, j, [[i + 1, j], [i, j - 1]]), '', { g: 1 }); } }
    add('done', `**${D[0][4]}** letters are enough, for example: mbdadbm. 🎉`, view(0, 4) + facts({ Letters: D[0][4] }), '', { win: 1 });
    return D[0][4];
  }, expect: 2,
  quiz: [['The longest palindromic **subsequence** of a string with 9 letters has the length 5. How many letters do you insert?', ['5', '4', '9'], 1, 'The other 4 letters each need a partner.'],
    ['You loop over i from the back and over j to the right. Does that work, too?', ['Yes: the row below and the cell on the left are ready', 'No, only the diagonals give the right order', 'Only for strings with an odd length'], 0, 'Every order is fine if the shorter pieces come first.']],
  practice: [[516, 'Longest Palindromic Subsequence', 'longest-palindromic-subsequence', 'Medium'], [647, 'Palindromic Substrings', 'palindromic-substrings', 'Medium'], [730, 'Count Different Palindromic Subsequences', 'count-different-palindromic-subsequences', 'Hard'], [1745, 'Palindrome Partitioning IV', 'palindrome-partitioning-iv', 'Hard']],
},
{
  id: 'who-is-the-third', emoji: '🔺', name: 'Who’s the third one?', group: 'From here to there',
  signal: 'Cut something into triangles, or into two parts again and again', lc: [1039, 'Minimum Score Triangulation of Polygon', 'minimum-score-triangulation-of-polygon', 'Medium'],
  idea: ['You cut a polygon into triangles, and each one costs the product of its corners. There are lots of ways to cut, and one cut changes what’s left. Which one comes **first**? The question leads nowhere.',
    'Look at one **fixed side** instead, say from corner i to corner j. It belongs to exactly one triangle. So who’s the third corner? Try them all. The triangle then divides the polygon into a left part and a right part, and those never touch each other.',
    'So the cost is left + triangle + right, and both parts are smaller pieces “from i to j”. In Burst Balloons, it’s the same: there, you ask for the **last** balloon. Whenever things fall apart into two halves, look for the one that separates them.'],
  state: 'The cheapest way to cut the polygon between corner i and corner j.', step: 'Try each k in between: left + triangle + right.', why: 'The side from i to j lies in exactly one triangle. So we miss nothing, and count nothing twice.', cost: 'O(n³).',
  problem: 'Cut the polygon into triangles. Each one costs the product of its three corners. What’s the lowest total cost? Here, the corners are `[3, 1, 4, 2, 5]`.',
  trap: 'Two neighboring corners are only a **line** and cost 0. The first real piece has three corners.',
  code: `def minScoreTriangulation(values):
    n = len(values)
    cost = [[0] * n for _ in range(n)]¤init
    for left in reversed(range(n)):
        for right in range(left + 2, n):
            cost[left][right] = min(¤third
                cost[left][third] + cost[third][right]¤third
                + values[left] * values[third] * values[right]¤third
                for third in range(left + 1, right))¤third
    return cost[0][-1]¤done`, jump: 'Next side ⏭',
  run(add) {
    const v = [3, 1, 4, 2, 5], n = 5, D = empty(n, n), K = {}; for (let i = 0; i < n; i++) { D[i][i] = 0; if (i + 1 < n) D[i][i + 1] = 0; }
    const pt = i => { const a = (-90 + 72 * i) * Math.PI / 180; return [110 + 78 * Math.cos(a), 98 + 78 * Math.sin(a)]; }, xy = L => L.map(i => pt(i).map(z => z.toFixed(1)).join()).join(' ');
    const tris = (i, j) => K[i + ',' + j] === undefined ? [] : [[i, K[i + ',' + j], j], ...tris(i, K[i + ',' + j]), ...tris(K[i + ',' + j], j)];
    const pic = (T = [], side) => `<svg class="poly" viewBox="0 0 220 190" role="img" aria-label="The polygon"><polygon class="p" points="${xy(range(0, 4))}"/>${T.map((t, k) => `<polygon class="${k || !side ? 't' : 'n'}" points="${xy(t)}"/>`).join('')}${side ? `<line x1="${pt(side[0])[0]}" y1="${pt(side[0])[1]}" x2="${pt(side[1])[0]}" y2="${pt(side[1])[1]}"/>` : ''}${v.map((x, i) => `<circle cx="${pt(i)[0]}" cy="${pt(i)[1]}" r="15"/><text x="${pt(i)[0]}" y="${pt(i)[1] + 6}">${x}</text>`).join('')}</svg>`;
    const view = (T, side, from) => pic(T, side) + table(D, v, v, { label: 'The lowest cost, from the row corner to the column corner', cur: side || [], from, cls: (a, b) => a >= b ? 'none' : '' });
    add('init', 'Two neighbors are only a line. That costs **0**.', view(), '');
    for (let i = n - 1; i >= 0; i--) for (let j = i + 2; j < n; j++) { const O = range(i + 1, j - 1).map(k => [D[i][k] + v[i] * v[k] * v[j] + D[k][j], k]), [b, k] = [...O].sort((x, y) => x[0] - y[0])[0]; D[i][j] = b; K[i + ',' + j] = k; add('third', `The side from **${v[i]}** to **${v[j]}**. ${O.length === 1 ? `There’s only one third corner, the ${v[k]}: ${v[i]} · ${v[k]} · ${v[j]} = **${b}**.` : `The third corner can be ${list(O.map(([c, q]) => `the ${v[q]} (cost ${c})`)).replace(' and ', ' or ')}. Take the **${v[k]}**: ${D[i][k]} + ${v[i] * v[k] * v[j]} + ${D[k][j]} = **${b}**.`}`, view(tris(i, j), [i, j], [[i, k], [k, j]]), '', { g: 1 }); }
    add('done', `The lowest cost is **${D[0][4]}**. The 1 is in every triangle, because it’s so cheap. 🎉`, view(tris(0, 4)) + facts({ Cost: D[0][4] }), '', { win: 1 });
    return D[0][4];
  }, expect: 33,
  quiz: [['How many triangles do you always get from a polygon with 8 corners?', ['8', '4', '6'], 2, 'Always two fewer than there are corners.'],
    ['In Burst Balloons, why do you ask for the **last** balloon, and not for the first one?', ['The last one separates left and right cleanly', 'The last one always gives the most coins', 'The first one is already gone'], 0, 'If you burst one first, its neighbors come together, and the two halves mix.']],
  practice: [[312, 'Burst Balloons', 'burst-balloons', 'Hard'], [1130, 'Minimum Cost Tree From Leaf Values', 'minimum-cost-tree-from-leaf-values', 'Medium'], [96, 'Unique Binary Search Trees', 'unique-binary-search-trees', 'Medium'], [241, 'Different Ways to Add Parentheses', 'different-ways-to-add-parentheses', 'Medium']],
},
{
  id: 'share-the-first-stroke', emoji: '🖨️', name: 'Share the first stroke', group: 'From here to there',
  signal: 'Paint over it, layer by layer', lc: [664, 'Strange Printer', 'strange-printer', 'Hard'],
  idea: ['A printer can print only one letter at a time, but as often as you like in a row, and it may print **over** old letters. How many turns do you need? The last stroke is hard to guess, because it can be anywhere.',
    'But the **first letter** of the piece must be printed at some time. Say it’s printed first of all. In the simplest case, it’s for this place alone: 1 turn, plus everything after it. Now look for the same letter further right: the stroke can go on **up to there**!',
    'Then both of them share one turn. What lies in between is printed on top later, and costs its own turns. So you try each partner k, and split the piece: the inside, and then everything from k on. The first turn is already counted in there.'],
  state: 'The fewest turns for the piece from i to j.', step: 'The first letter alone, or shared with the same letter at k.', why: 'The first letter needs a stroke anyway. A longer one doesn’t cost more.', cost: 'O(n³).',
  problem: 'In one turn, the printer prints any number of the same letter in a row, also over other letters. How many turns do you need for `abcba`?',
  trap: 'The part from k on **already counts** the shared stroke. So there’s no + 1 here.',
  code: `def strangePrinter(s):
    s = [letter for letter, _ in groupby(s)]  # aaa is like a¤init
    n = len(s)
    strokes = [[0] * (n + 1) for _ in range(n + 1)]¤init
    for left in reversed(range(n)):
        for right in range(left, n):
            strokes[left][right] = 1 + strokes[left + 1][right]¤alone
            for twin in range(left + 1, right + 1):
                if s[twin] == s[left]:¤share
                    both = (strokes[left + 1][twin - 1]¤share
                            + strokes[twin][right])¤share
                    strokes[left][right] = min(¤share
                        strokes[left][right], both)¤share
    return strokes[0][n - 1]¤done`, jump: 'Next row ⏭',
  run(add) {
    const s = 'abcba', n = 5, D = empty(n, n), at = (i, j) => i > j ? 0 : D[i][j];
    const layers = { 0: [[0, 4, 'a']], 1: [[0, 4, 'a'], [1, 3, 'b']], 2: [[0, 4, 'a'], [1, 3, 'b'], [2, 2, 'c']] };
    const view = (i = -1, j = -1, from = [], lay = []) => row([...s], { label: lay.length ? 'The strokes, and what we want to see' : 'What we want to see', max: 46, cls: k => k >= i && k <= j && i >= 0 ? k === i || k === j && lay === 0 ? 'now' : 'a' : '', bars: lay.map(([a, b, c], k) => [a, b, ['b1', 'b2', 'b3'][k], c]), room: lay.length ? 3 : 0 }) + table(D, [...s], [...s], { label: 'The fewest turns, from the row letter to the column letter', cur: [i, j], from, cls: (a, b) => a > b ? 'none' : a === i && b !== j && i >= 0 && !has(from, a, b) ? 'hit' : '' });
    add('init', 'No equal letters are next to each other here. If there were, one of them would be enough.', view(), '');
    for (let i = n - 1; i >= 0; i--) { for (let j = i; j < n; j++) D[i][j] = 1 + at(i + 1, j); const k = s.indexOf(s[i], i + 1);
      add('alone', i === n - 1 ? 'The last letter alone: **1** turn.' : `Each piece that begins with this **${s[i]}**: one stroke for it alone, plus the row below. That gives ${list(D[i].slice(i).map(x => `**${x}**`))}.`, view(i, k < 0 ? n - 1 : k, k < 0 ? [[i + 1, n - 1]].filter(c => c[0] < n) : [[i + 1, k]]), '', { g: 1 });
      if (k > 0) { const o = D[i][k], fr = [[i + 1, k - 1], [k, k]]; for (let j = k; j < n; j++) D[i][j] = Math.min(D[i][j], at(i + 1, k - 1) + D[k][j]); add('share', `But there’s another **${s[i]}** further right! One stroke can cover both. So only the inside, ${at(i + 1, k - 1)}, plus the piece from there on, ${D[k][k]}: **${D[i][k]}** and not ${o}.`, view(i, k, fr), '', { g: 1 }); } }
    add('done', `**${D[0][4]}** turns: first aaaaa, then bbb on top, and then the c. 🎉`, view(-1, -1, [], layers[2]) + facts({ Turns: D[0][4] }), '', { win: 1 });
    return D[0][4];
  }, expect: 3,
  quiz: [['How many turns does `abab` need?', ['2', '3', '4'], 1, 'aaa, then a b in the middle, and a b at the end.'],
    ['Why may you remove **doubled** letters at the start?', ['One stroke covers both, and it costs the same', 'The printer can’t print them', 'They’re always on the inside'], 0, 'A stroke over aaa costs one turn, just like a stroke over a.']],
  practice: [[1246, 'Palindrome Removal', 'palindrome-removal', 'Hard', 1], [87, 'Scramble String', 'scramble-string', 'Hard'], [1147, 'Longest Chunked Palindrome Decomposition', 'longest-chunked-palindrome-decomposition', 'Hard'], [546, 'Remove Boxes', 'remove-boxes', 'Hard']],
},
{
  id: 'wait-for-your-friends', emoji: '📦', name: 'Wait for your friends', group: 'From here to there',
  signal: 'Remove groups, and larger groups give more', lc: [546, 'Remove Boxes', 'remove-boxes', 'Hard'],
  idea: ['You remove groups of equal boxes, and a group of k gives **k² points**. So it’s worth waiting: first clear away what’s in between, and then equal boxes come together. But “the piece from i to j” doesn’t know which boxes are waiting outside.',
    'So tell it! Add a third number: how many boxes like the **first one** are already waiting to its left. What else is out there doesn’t matter, because it can’t join anyway.',
    'Now there are two choices for the first box. Remove it now, together with all the waiting ones. Or let it **wait** for the next equal box: clear the inside, and then this one has one more friend. If a state is missing something, give it exactly this piece of information, and nothing more.'],
  state: 'The most points for i to j, with some boxes like i waiting on the left.', step: 'Remove them now, or clear the inside, and join the next equal one.', why: 'Only boxes of the same color can ever join. So their number is enough.', cost: 'O(n⁴) at worst, and usually much less.',
  problem: 'Remove groups of equal neighbors until nothing is left. A group of k boxes gives k · k points. What’s the most you can get? Here: `[3, 2, 2, 3, 1, 3]`.',
  trap: 'Take equal neighbors at the beginning **together right away**. Without that, there are far too many states.',
  code: `def removeBoxes(boxes):
    @cache
    def best_from(left, right, waiting):  # waiting friends¤start
        if left > right:
            return 0
        while (left < right¤start
               and boxes[left + 1] == boxes[left]):¤start
            left += 1¤start
            waiting += 1¤start
        now = (waiting + 1) ** 2¤now
        best = now + best_from(left + 1, right, 0)¤now
        for friend in range(left + 2, right + 1):
            if boxes[friend] == boxes[left]:¤wait
                points = best_from(left + 1, friend - 1, 0)¤wait
                points += best_from(friend, right, waiting + 1)¤wait
                best = max(best, points)¤wait
        return best
    return best_from(0, len(boxes) - 1, 0)¤done`, jump: 'Next idea ⏭',
  run(add) {
    const B = [3, 2, 2, 3, 1, 3], memo = {};
    const go = (i, j, w) => { if (i > j) return 0; const key = [i, j, w].join(); if (memo[key] !== undefined) return memo[key]; while (i < j && B[i + 1] === B[i]) { i++; w++; } let b = (w + 1) ** 2 + go(i + 1, j, 0); for (let k = i + 2; k <= j; k++) if (B[k] === B[i]) b = Math.max(b, go(i + 1, k - 1, 0) + go(k, j, w + 1)); return memo[key] = b; };
    const view = (gone, wait, hot = [], col = 'now', f = {}) => row(B.map((x, k) => gone.includes(k) ? '' : x), { label: 'The boxes', max: 50, cls: k => gone.includes(k) ? 'ghost' : hot.includes(k) ? col : wait.includes(k) ? 'a' : '' }) + row([0, 1, 2].map(k => k < wait.length ? 3 : ''), { label: 'Waiting on the left', max: 50, cls: k => k < wait.length ? 'a' : 'ghost' }) + facts(f);
    const all = go(0, 5, 0), a = 1 + go(1, 5, 0), in1 = go(1, 2, 0), r1 = go(3, 5, 1), b1 = 4 + go(4, 5, 0), in2 = go(4, 4, 0), b2 = 9;
    add('start', 'The first box is a **3**. Nobody is waiting yet.', view([], [], [0]), '');
    add('now', `First choice: remove it right away. That’s 1 point, and the rest gives ${go(1, 5, 0)}. In total **${a}**.`, view([0], [], [], 'now', { 'Remove it now': a }), '', { g: 1 });
    add('wait', `Second choice: it **waits** for the 3 in the middle. First clear the two 2s in between: 2 · 2 = **${in1}** points.`, view([], [0], [1, 2], 'hit', { 'Points so far': in1 }), '', { g: 1 });
    add('start', 'Now we’re at the second 3, and **one** friend is waiting. That’s the third number of the state.', view([1, 2], [0], [3], 'now', { 'Points so far': in1 }), '', { g: 1 });
    add('now', `Remove both now? That’s 2 · 2 = 4, and the rest, 1 and 3, gives 2. In total ${b1}.`, view([1, 2, 0, 3], [], [], 'now', { 'Points so far': in1, 'Remove them now': b1 }), '');
    add('wait', `Or keep **waiting** for the last 3: clear the 1 for ${in2} point.`, view([1, 2], [0, 3], [4], 'hit', { 'Points so far': in1 + in2 }), '', { g: 1 });
    add('start', 'We’re at the last 3, and **two** friends are waiting.', view([1, 2, 4], [0, 3], [5], 'now', { 'Points so far': in1 + in2 }), '');
    add('now', `Remove all three: 3 · 3 = **${b2}**. That beats the ${b1} from before: ${in2} + ${b2} = ${r1}.`, view([1, 2, 4], [0, 3], [0, 3, 5], 'hit', { 'Points so far': in1 + in2 + b2 }), '', { g: 1 });
    add('done', `4 + 1 + 9 = **${all}** points. Waiting was worth it! 🎉`, view([0, 1, 2, 3, 4, 5], [], [], 'now', { 'Points so far': all }), '', { win: 1 });
    return all;
  }, expect: 14,
  quiz: [['Three boxes are waiting, and the first two boxes of the piece are the same color. You remove them now. How many points?', ['25', '9', '13'], 0, 'Together, that’s a group of five: 5 · 5.'],
    ['Why isn’t the piece “from i to j” enough as a state here?', ['It could be too long for the memory', 'Its value depends on who’s waiting outside', 'You may only remove boxes from the left'], 1, 'The same piece can give more points if friends are waiting. So their number belongs to the state.']],
  practice: [[664, 'Strange Printer', 'strange-printer', 'Hard'], [1000, 'Minimum Cost to Merge Stones', 'minimum-cost-to-merge-stones', 'Hard'], [1531, 'String Compression II', 'string-compression-ii', 'Hard'], [488, 'Zuma Game', 'zuma-game', 'Hard']],
},
{
  id: 'expect-the-worst', emoji: '😰', name: 'Expect the worst', group: 'From here to there',
  signal: 'What do you need to be safe in every case?', lc: [375, 'Guess Number Higher or Lower II', 'guess-number-higher-or-lower-ii', 'Medium'],
  idea: ['Somebody thinks of a number, and you guess. Each **wrong** guess costs as much as the number you said. How much money do you need, so that you can always win? You don’t want luck, you want to be sure.',
    'Whatever you guess, the other one answers “higher” or “lower”. Expect the worst: always the answer that’s **more expensive** for you. That’s a max. But you choose the guess, and you’re clever. So that’s a min around it.',
    'So for each piece from lo to hi, you try all the guesses: k plus the worse one of both sides, and take the cheapest. This **min of a max** appears in all problems with an opponent, and with bad luck, too.'],
  state: 'The money that’s enough if the number lies between lo and hi.', step: 'The smallest of: k + the worse side.', why: 'We decide the guess, and the opponent decides the answer.', cost: 'O(n³), and that’s fine for n up to 200.',
  problem: 'You guess a number from 1 to n. Each wrong guess k costs k. How much money do you need to win in any case? Here: n is 5.',
  trap: 'Binary search is **not** the best here, because large numbers cost more. So guess a bit higher.',
  code: `def getMoneyAmount(n):
    cost = [[0] * (n + 2) for _ in range(n + 2)]¤init
    for low in reversed(range(1, n)):
        for high in range(low + 1, n + 1):
            cost[low][high] = min(¤guess
                guess + max(cost[low][guess - 1],¤guess
                            cost[guess + 1][high])¤guess
                for guess in range(low, high + 1))¤guess
    return cost[1][n]¤done`, jump: 'Next piece ⏭',
  run(add) {
    const n = 5, D = empty(n, n); for (let i = 0; i < n; i++) D[i][i] = 0; const g = (a, b) => a > b ? 0 : D[a - 1][b - 1];
    const view = (lo, hi, O, k) => row(range(1, n).map(x => O && x >= lo && x <= hi ? O[x - lo] : ''), { label: 'If I guess this number, I need in the worst case', names: range(1, n), max: 48, cls: i => O && i + 1 >= lo && i + 1 <= hi ? i + 1 === k ? 'hit' : 'a' : 'ghost' }) + table(D, range(1, n), range(1, n), { label: 'Enough money, from the row number to the column number', cur: [lo - 1, hi - 1], from: k ? [[lo - 1, k - 2], [k, hi - 1]] : [], cls: (a, b) => a > b ? 'none' : '' });
    add('init', 'If only one number is left, I know it. That costs **0**.', view(), '');
    for (let lo = n - 1; lo >= 1; lo--) for (let hi = lo + 1; hi <= n; hi++) { const O = range(lo, hi).map(k => k + Math.max(g(lo, k - 1), g(k + 1, hi))), b = Math.min(...O), k = lo + O.indexOf(b); D[lo - 1][hi - 1] = b; add('guess', hi === lo + 1 ? `Only ${lo} and ${hi} are left. Guess the smaller one. If it’s wrong, that costs **${lo}**, and then I know it.` : `From ${lo} to ${hi}: guess the **${k}**. Lower costs ${g(lo, k - 1)}, and higher costs ${g(k + 1, hi)}. In the worst case: ${k} + ${Math.max(g(lo, k - 1), g(k + 1, hi))} = **${b}**.`, view(lo, hi, O, k), '', { g: 1 }); }
    add('done', `With **${D[0][4]}**, I always win. 🎉`, view(1, 5) + facts({ Money: D[0][4] }), '', { win: 1 });
    return D[0][4];
  }, expect: 6,
  quiz: [['The numbers from 1 to 3 are left. What do you guess?', ['1', '3', '2'], 2, 'If the 2 is wrong, you know the answer. So 2 is enough in every case.'],
    ['Now you want to pay as little as possible **on average**. What becomes of the max?', ['It becomes an average of the answers', 'It becomes a min as well', 'It stays the same'], 0, 'Then the answer isn’t your enemy anymore, but chance. So each side counts as often as it happens.']],
  practice: [[486, 'Predict the Winner', 'predict-the-winner', 'Medium'], [877, 'Stone Game', 'stone-game', 'Medium'], [1140, 'Stone Game II', 'stone-game-ii', 'Medium'], [1510, 'Stone Game IV', 'stone-game-iv', 'Hard']],
},
// ------------------------------------------------------------------ the second number
{
  id: 'make-a-price-list-first', emoji: '📬', name: 'Make a price list first', group: 'A clever second number',
  signal: 'Divide a row into exactly k groups', lc: [1478, 'Allocate Mailboxes', 'allocate-mailboxes', 'Hard'],
  idea: ['There are houses along a street, and you may put up k mailboxes. Everyone goes to the nearest one. **Where** do you put them? There are infinitely many places, and it looks as if everything depended on everything.',
    'Divide the problem! Neighboring houses share a mailbox. So first ask only this: what does **one group** from i to j cost? The best place is at the house in the middle, and from the inside out, you get all the prices in O(n²).',
    'With this price list, the rest is always the same DP: for each number of groups, choose where the **last group** begins. You can use the code again for palindromes, for schedules, or for clusters. Only the price list changes.'],
  state: 'The lowest price for the first j houses with a certain number of groups.', step: 'Choose the beginning i of the last group: old result up to i + price of the group.', why: 'The groups don’t influence each other, if each one’s price is fixed.', cost: 'O(n² · k).',
  problem: 'Put up k mailboxes. How small can the sum of all the ways be, from each house to its nearest mailbox? Here, the houses are at `[1, 4, 8, 10, 20]`, and k is 3.',
  trap: 'In each round, start with a **new row**. Otherwise, you use two mailboxes in one round.',
  code: `def minDistance(houses, k):
    houses.sort()
    n = len(houses)
    cost = [[0] * n for _ in range(n)]¤price
    for first in reversed(range(n)):
        for last in range(first + 1, n):¤price
            cost[first][last] = (cost[first + 1][last - 1]¤price
                          + houses[last] - houses[first])¤price
    best = [0] + [inf] * n¤init
    for _ in range(k):
        best = [inf] + [¤round
            min(best[first] + cost[first][last]¤round
                for first in range(last + 1))¤round
            for last in range(n)]¤round
    return best[n]¤done`, jump: 'Next idea ⏭',
  run(add) {
    const H = [1, 4, 8, 10, 20], n = 5, C = empty(n, n); let best = [0, ...Array(n).fill(Infinity)], old = null; const T = v => v === Infinity ? '∞' : v;
    const view = ({ cur = [], from = [], hit = [], b = 0, gr = [] } = {}) => row(H, { label: 'The houses', max: 48, cls: i => gr.length ? ['a', 'nb', 'hit'][gr.findIndex(([x, y]) => i >= x && i <= y)] || '' : '' }) + table(C, H, H, { label: 'The price list: one mailbox from the row house to the column house', cur, from, hit, cls: (i, j) => i > j ? 'none' : '' }) + line(b ? best.map(T) : best.map(() => null), 'The best price for the first 0, 1, 2 … houses', { max: 46, names: range(0, n), cls: () => b > 1 ? 'hit' : '' });
    for (let i = n - 1; i >= 0; i--) for (let j = i; j < n; j++) C[i][j] = j === i ? 0 : (i + 1 <= j - 1 ? C[i + 1][j - 1] : 0) + H[j] - H[i];
    const full = C.map(r => [...r]); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) C[i][j] = null;
    add('price', 'One house alone costs **0**: the mailbox is right in front of it.', view(), '');
    for (let i = 0; i < 4; i++) C[i][i + 1] = full[i][i + 1]; add('price', 'Two houses: the mailbox is somewhere in between. Together, they walk exactly their **distance**, like 4 − 1 = 3.', view({ cur: [0, 1] }), '', { g: 1 });
    for (let i = 0; i < n; i++) C[i] = [...full[i]]; add('price', `Three houses, 1, 4 and 8: the 4 in the middle walks 0. The outer two walk 8 − 1 = **7**. So: the price of the **inside**, plus the distance of the outer two.`, view({ cur: [0, 2], from: [[1, 1]] }), '', { g: 1 });
    add('init', 'The price list is ready. Without a mailbox, only 0 houses are supplied, and everything else is **∞**. (The code fills the list row by row, from the bottom up. The prices are the same.)', view({ b: 1 }), '', { g: 1 });
    for (let r = 1; r <= 3; r++) { const o = best; let at = 0; best = [Infinity, ...H.map((_, j) => Math.min(...range(0, j).map(i => o[i] + full[i][j])))]; at = range(0, 4).find(i => o[i] + full[i][4] === best[5]); add('round', r === 1 ? 'With **one** mailbox, it’s simply the first row of the price list.' : `With **${r === 2 ? 'two' : 'three'}** mailboxes: where does the last group begin? For all five houses, it begins at the **${H[at]}**: ${o[at]} for the ones before, plus ${full[at][4]} for the group. That’s **${best[5]}**.`, view({ b: 2, hit: r === 1 ? range(0, 4).map(j => [0, j]) : [[at, 4]] }), '', { g: 1 }); }
    add('done', `The lowest sum is **${best[5]}**: 1 and 4 together, 8 and 10 together, and the 20 alone. 🎉`, view({ b: 1, gr: [[0, 1], [2, 3], [4, 4]] }) + facts({ Sum: best[5] }), '', { win: 1 });
    return best[5];
  }, expect: 5,
  quiz: [['You cut a string into k parts, and change as few letters as possible, so that all of them are palindromes. What’s in the price list?', ['The changes for each piece from i to j', 'The number of parts for each letter', 'The longest palindrome of the string'], 0, 'After that, the DP is word for word the same.'],
    ['The houses 2, 5 and 9 share one mailbox. What’s the price?', ['4', '7', '16'], 1, 'The mailbox is at the 5: 3 + 0 + 4. That’s also 9 − 2.']],
  practice: [[1335, 'Minimum Difficulty of a Job Schedule', 'minimum-difficulty-of-a-job-schedule', 'Hard'], [813, 'Largest Sum of Averages', 'largest-sum-of-averages', 'Medium'], [1278, 'Palindrome Partitioning III', 'palindrome-partitioning-iii', 'Hard'], [188, 'Best Time to Buy and Sell Stock IV', 'best-time-to-buy-and-sell-stock-iv', 'Hard']],
},
{
  id: 'enough-is-enough', emoji: '🛑', name: 'Enough is enough', group: 'A clever second number',
  signal: 'At least so much profit', lc: [879, 'Profitable Schemes', 'profitable-schemes', 'Hard'],
  idea: ['You choose jobs. Each one needs people and brings in profit, and in the end, it should be **at least** minProfit. So the state is a knapsack with two numbers: people used, and profit so far. But the profit can become as large as 10,000. Do you need a column for each value?',
    'No! If you need 3, then 3, 5 and 500 are all the same: **enough**. Nobody ever asks again how much it is exactly. So the last column means “3 or more”, and everything that would go further lands there.',
    'In code, that’s one little `min(minProfit, …)`. Always look for values in your state that **don’t make a difference** anymore: enough profit, all the letters found, or more steps than there are places. Put them together.'],
  state: 'How many ways use exactly so many people and make so much profit, where the last column means “or more”?', step: 'Leave the job out, or take it: move on, but never past the last column.', why: 'From “enough”, everything goes on in the same way.', cost: 'O(jobs · people · minProfit).',
  problem: 'Each job needs a group of people and brings a profit. Nobody can do two jobs. How many ways are there to choose jobs with at most n people and at least minProfit? Here: n is 5, minProfit is 3, the groups are `[2, 2, 3]`, and the profits are `[2, 3, 1]`.',
  trap: 'Go through the people **from the back**, so that no job is taken twice.',
  code: `def profitableSchemes(n, minProfit, group, profit):
    ways = [[0] * (minProfit + 1) for _ in range(n + 1)]¤init
    ways[0][0] = 1¤init
    for members, gain in zip(group, profit):
        most_used = n - members¤job
        for used in reversed(range(most_used + 1)):¤job
            for earned in range(minProfit + 1):¤job
                after = min(minProfit, earned + gain)¤job
                total = used + members¤job
                ways[total][after] += ways[used][earned]¤job
    return sum(row[-1] for row in ways) % (10**9 + 7)¤done`, jump: 'Next job ⏭',
  run(add) {
    const n = 5, need = 3, G = [2, 2, 3], P = [2, 3, 1], D = empty(n + 1, need + 1, 0); D[0][0] = 1; let ch = [];
    const view = (k = -1, end) => row(G, { label: 'The jobs: how many people 👤', max: 50, cls: i => i === k ? 'now' : i < k || end ? 'dim' : '' }) + row(P, { label: 'And how much profit 💰', max: 50, cls: i => i === k ? 'now' : i < k || end ? 'dim' : '' }) + table(D, range(0, n), ['0', '1', '2', '3+'], { label: 'Rows: people used. Columns: profit', cls: (i, j) => end && j === need ? 'hit' : has(ch, i, j) ? 'now' : D[i][j] ? '' : 'dim' });
    add('init', 'There’s **one** way to do nothing: 0 people, and 0 profit.', view(), '');
    G.forEach((g, k) => { ch = []; const p = P[k], say = []; for (let u = n - g; u >= 0; u--) for (let o = 0; o <= need; o++) if (D[u][o]) { const to = Math.min(need, o + p); D[u + g][to] += D[u][o]; ch.push([u + g, to]); if (o + p > need) say.push(`${o === need ? '3 or more' : o} + ${p} is more than 3, so it lands in the column **3+**`); } add('job', `Job ${k + 1} needs ${g} people and brings ${p}. Every way so far can take it, too, as long as there are enough people.${say.length ? ` ${say[0]}.` : ''}`, view(k), '', { g: 1 }); });
    const r = D.reduce((a, x) => a + x[need], 0); ch = []; add('done', `Add up the last column, no matter how many people: **${r}** ways. 🎉`, view(-1, 1) + facts({ Ways: r }), '', { win: 1 });
    return r;
  }, expect: 4,
  quiz: [['You need at least 10 points, and each throw of a die gives 1 to 6. How many values do you need for your points?', ['11: from 0 to 9, and “enough”', '61: up to ten times 6', '6: one for each side'], 0, 'After 10, nobody asks for the exact number.'],
    ['You need **exactly** 10 points. Does the trick still work?', ['Yes, it’s the same', 'Yes, but only for small numbers', 'No, then 11 isn’t the same as 10'], 2, 'Then everything above 10 is lost, and you can throw it away. But it must not land in the column for 10.']],
  practice: [[2742, 'Painting the Walls', 'painting-the-walls', 'Hard'], [474, 'Ones and Zeroes', 'ones-and-zeroes', 'Medium'], [518, 'Coin Change II', 'coin-change-ii', 'Medium'], [2787, 'Ways to Express an Integer as Sum of Powers', 'ways-to-express-an-integer-as-sum-of-powers', 'Medium']],
},
{
  id: 'only-the-difference', emoji: '⚖️', name: 'Only the difference', group: 'A clever second number',
  signal: 'Two piles should be equally high', lc: [956, 'Tallest Billboard', 'tallest-billboard', 'Hard'],
  idea: ['You weld steel rods into two poles of the same height. Each rod goes to the left, to the right, or isn’t used at all. That’s 3ⁿ plans. If you remember **both heights**, there are millions of pairs. What’s really important about two poles?',
    'Only the **difference**! If the left one is 3 higher, it doesn’t matter if that’s 5 and 2 or 105 and 102: the same rods can balance it. And for the same difference, the higher pair is always better.',
    'So for each difference, store only one number: how high the **shorter** pole is at best. A new rod goes on top of the taller one, and the difference grows. Or it goes on top of the shorter one, and the difference shrinks, or turns around. At the end, you look at difference 0.'],
  state: 'For each difference: the largest height of the shorter pole.', step: 'Leave the rod out, put it on the taller pole, or on the shorter one.', why: 'With the same difference, everything goes on in the same way. So only the best one survives.', cost: 'O(n · sum).',
  problem: 'Build two poles of the same height from the rods, as high as possible. You don’t have to use every rod. Here: `[1, 2, 3, 4]`.',
  trap: 'Go through a **copy** of the dictionary. Otherwise, you use the same rod twice.',
  code: `def tallestBillboard(rods):
    best = {0: 0}  # difference -> shorter pole¤init
    for rod in rods:
        for gap, height in list(best.items()):¤rod
            wider = gap + rod¤rod
            best[wider] = max(best.get(wider, 0), height)¤rod
            closer = abs(gap - rod)¤rod
            higher = height + min(gap, rod)¤rod
            best[closer] = max(best.get(closer, 0), higher)¤rod
    return best[0]¤done`, jump: 'Next rod ⏭',
  run(add) {
    const R = [1, 2, 3, 4]; let L = new Map([[0, 0]]);
    const poles = (A, B) => `<div class="poles">${[A, B].map(P => `<div>${[...P].reverse().map(([x, c]) => `<i class="${c}" style="height:${x * 20}px">${x}</i>`).join('')}</div>`).join('')}</div>`;
    const PIC = [[[], []], [[[1, 'now']], []], [[[1, 'a']], [[2, 'now']]], [[[1, 'a']], [[2, 'a']]], [[[1, 'a'], [4, 'now']], [[2, 'a'], [3, 'a']]]]; PIC[3] = [[[1, 'a'], [2, 'a']], [[3, 'now']]];
    const view = (k = -1, end) => row(R, { label: 'The rods', max: 48, cls: i => i === k ? 'now' : i < k || end ? 'dim' : '' }) + lab(end ? 'The two poles' : 'One of the many plans') + poles(...PIC[end ? 4 : k + 1].map(P => end ? P.map(([x]) => [x, 'hit']) : P));
    const mem = ch => panel('⚖️', 'For each difference: how high is the shorter pole?', chips([...L].sort((a, b) => a[0] - b[0]).map(([d, h]) => [d, h, ch?.has(d) ? 'got' : ''])));
    add('init', 'Two empty poles: the difference is 0, and the shorter one is **0** high.', view(), mem());
    const say = ['The **1** goes on one of the poles. Now there’s also the difference 1. The shorter one is still 0.', 'The **2** on the taller pole gives 1 + 2 = 3. On the shorter pole, it **turns around**: the difference is 2 − 1 = 1, and now the shorter one is 1 high.', 'The **3** balances the difference 3 exactly: 1 + 2 = 3. So the difference **0** now has the height 3!', 'The **4** fills the difference 4: 1 and 2 + 3 become 5 and 5. So the difference **0** goes up to 5.'];
    R.forEach((r, k) => { const ch = new Set(), put = (d, h) => { if (!L.has(d) || L.get(d) < h) { L.set(d, h); ch.add(d); } }; for (const [d, h] of [...L]) { put(d + r, h); put(Math.abs(d - r), h + Math.min(d, r)); } add('rod', say[k], view(k), mem(ch), { g: 1 }); });
    add('done', `Difference 0, with the height **${L.get(0)}**: 1 + 4 = 2 + 3. 🎉`, view(-1, 1) + facts({ Height: L.get(0) }), mem(new Set([0])), { win: 1 });
    return L.get(0);
  }, expect: 5,
  quiz: [['The difference is 4, and the shorter pole is 6 high. You put a 7 on the shorter one. What now?', ['Difference 11, shorter pole 6', 'Difference 3, shorter pole 10', 'Difference 3, shorter pole 13'], 1, 'The poles were 10 and 6, and now they’re 10 and 13.'],
    ['For the same difference, there are the heights 5 and 8. Which one do you keep?', ['The 8', 'Both of them', 'The 5'], 0, 'Whatever comes later works for both in the same way. So the higher one stays ahead.']],
  practice: [[1981, 'Minimize the Difference Between Target and Chosen Elements', 'minimize-the-difference-between-target-and-chosen-elements', 'Medium'], [805, 'Split Array With Same Average', 'split-array-with-same-average', 'Hard'], [494, 'Target Sum', 'target-sum', 'Medium'], [1049, 'Last Stone Weight II', 'last-stone-weight-ii', 'Medium']],
},
{
  id: 'turn-the-question-around', emoji: '🥚', name: 'Turn the question around', group: 'A clever second number',
  signal: 'The answer is small, but the input is huge', lc: [887, 'Super Egg Drop', 'super-egg-drop', 'Hard'],
  idea: ['You have a few eggs and a very tall building. From which floor up do the eggs break? You want to know how many throws you need at least. The normal state is eggs and **floors**, and for each one, you’d try all the floors. With 10,000 floors, that’s slow.',
    'But the answer is always small: maybe 14 throws. So **swap** the question and the answer: how many floors can I check with e eggs and m throws? Then the table has only a few rows.',
    'And the step is easy! You throw once. If the egg breaks, you check the floors below, with one egg and one throw less. If it doesn’t, you check the floors above. So: **below + above + 1**. As soon as you reach n floors, you have the answer. Remember this trick for all DPs with a huge number in the input.'],
  state: 'How many floors can I check with e eggs and m throws?', step: 'It breaks: below. It holds: above. Together, plus the floor itself.', why: 'More throws always check more floors. So the first m that’s enough is the answer.', cost: 'O(eggs · answer).',
  problem: 'You have k eggs and n floors. There’s one floor above which every egg breaks. How many throws do you need at least to find it in any case? Here: 3 eggs and 14 floors.',
  trap: 'Go through the eggs **from the back**. You need the old value of one egg less.',
  code: `def superEggDrop(k, n):
    floors = [0] * (k + 1)¤init
    throws = 0¤init
    while floors[k] < n:
        throws += 1¤throw
        for eggs in reversed(range(1, k + 1)):¤throw
            floors[eggs] += floors[eggs - 1] + 1¤throw
    return throws¤done`, jump: 'Next throw ⏭',
  run(add) {
    const k = 3, n = 14, D = [[0, 0, 0, 0], ...empty(4, 4)]; let t = 0;
    const view = (r = -1) => table(D, range(0, 4), range(0, 3).map(x => `${x}🥚`), { label: 'Rows: throws. Columns: eggs. Inside: how many floors we can check', max: 56, cur: [r, 3], from: r > 0 ? [[r - 1, 2], [r - 1, 3]] : [] }) + facts({ 'Floors to check': n, Throws: t || '0' });
    add('init', 'Without a throw, we can’t check a single floor.', view(), '');
    while (D[t][k] < n) { t++; D[t] = D[t - 1].map((x, e) => e ? x + D[t - 1][e - 1] + 1 : 0); add('throw', t === 1 ? 'With **one** throw, we can check one floor, no matter how many eggs we have.' : `**${t}** throws with 3 eggs: if it breaks, 2 eggs still check ${s1(D[t - 1][2], 'floor')} below. If it holds, 3 eggs check ${D[t - 1][3]} above. Plus this one: ${D[t - 1][2]} + ${D[t - 1][3]} + 1 = **${D[t][3]}**.`, view(t), '', { g: 1 }); }
    add('done', `14 floors are possible, so **${t}** throws are enough. 🎉`, view(t).replace(/<span>Floors.*?<\/span>/, ''), '', { win: 1 });
    return t;
  }, expect: 4,
  quiz: [['You have more than enough eggs. How many floors can you check with 10 throws?', ['10', '100', '1023'], 2, 'Then it’s simply binary search: 2¹⁰ − 1.'],
    ['How do you find the longest increasing subsequence fast, with the same idea?', ['For each length: the smallest last number', 'For each number: how many are smaller', 'For each place: the longest one so far'], 0, 'The length was the answer, and now it’s the place in the list.']],
  practice: [[1884, 'Egg Drop With 2 Eggs and N Floors', 'egg-drop-with-2-eggs-and-n-floors', 'Medium'], [871, 'Minimum Number of Refueling Stops', 'minimum-number-of-refueling-stops', 'Hard'], [2742, 'Painting the Walls', 'painting-the-walls', 'Hard'], [300, 'Longest Increasing Subsequence', 'longest-increasing-subsequence', 'Medium']],
},
{
  id: 'a-window-in-the-row-above', emoji: '🪟', name: 'A window in the row above', group: 'A clever second number',
  signal: 'Each cell adds up a piece of the row above', lc: [629, 'K Inverse Pairs Array', 'k-inverse-pairs-array', 'Hard'],
  idea: ['How many orders of the numbers 1 to n have exactly k inversions? Put in the numbers one by one, from small to large. The largest one can go to the end: 0 new inversions. Or one place further left: 1 new one. And so on.',
    'So a cell adds up a whole **piece of the row above**: with n numbers, up to n cells. That makes three loops, and with n = k = 1,000, it’s a billion steps. But compare two neighboring cells: they add up almost the same things!',
    'Only one cell comes in on the right, and one goes out on the left. So keep a **running sum**, and each cell costs O(1). Whenever you see a sum over a range inside a DP, ask if you can slide a window, or subtract two prefix sums.'],
  state: 'How many orders of the first numbers have exactly j inversions?', step: 'The sum of a piece of the row above. The window slides along.', why: 'The next cell has the same window, moved by one.', cost: 'O(n · k), and not O(n² · k).',
  problem: 'An inversion is a larger number that stands in front of a smaller one. How many orders of the numbers 1 to n have exactly k inversions? Here: n is 4, and k is 3.',
  trap: 'With `size` numbers, the window has `size` cells. So the cell **j − size** goes out.',
  code: `def kInversePairs(n, k):
    ways = [1] + [0] * k¤init
    for size in range(2, n + 1):
        new_ways, window = [], 0
        for j in range(k + 1):
            window += ways[j]¤slide
            if j >= size:¤slide
                window -= ways[j - size]¤slide
            new_ways.append(window % (10**9 + 7))¤slide
        ways = new_ways
    return ways[k]¤done`, jump: 'Next cell ⏭',
  run(add) {
    const n = 4, k = 3, D = [[1, 0, 0, 0], ...empty(3, 4)];
    const view = (r = -1, j = -1, from = [], out = []) => table(D, range(1, n).map(x => x > 1 ? `1–${x}` : '1'), range(0, k), { label: 'Rows: the numbers. Columns: the inversions', max: 54, cur: [r, j], from, cls: (a, b) => has(out, a, b) ? 'bad' : '' });
    add('init', 'With one number, there’s only one order, and it has **0** inversions.', view(), '');
    for (let r = 1; r < n; r++) { const z = r + 1; let w = 0; for (let j = 0; j <= k; j++) { w += D[r - 1][j]; const out = j >= z ? [[r - 1, j - z]] : []; if (out.length) w -= D[r - 1][j - z]; D[r][j] = w; const from = range(Math.max(0, j - z + 1), j).map(x => [r - 1, x]); add('slide', j === 0 ? `Now the **${z}** comes in. It can make 0 to ${z - 1} new inversions, so the window is ${z} cells wide. Here, it only sees the first one: **${w}**.` : `The ${D[r - 1][j]} comes in${out.length ? `, and the **${D[r - 1][j - z]}** on the left goes out` : ''}. So the window adds up to **${w}**.`, view(r, j, from, out), '', j === 0 || out.length ? { g: 1 } : {}); } }
    add('done', `There are **${D[3][3]}** orders with exactly 3 inversions, for example 4, 1, 2, 3. 🎉`, view(3, 3) + facts({ Orders: D[3][3] }), '', { win: 1 });
    return D[3][3];
  }, expect: 6,
  quiz: [['The 6 comes into the row 1 to 5, and there are already 2 inversions. You put it in front of the last three. How many are there now?', ['3', '5', '8'], 1, 'It’s larger than all three behind it, so there are 3 new ones.'],
    ['Each cell needs the **largest** value from a piece of the row above. What helps?', ['The running sum, as before', 'Two prefix sums', 'A monotonic queue'], 2, 'You can’t subtract a maximum. That’s what the queue from the sliding window chapter is for.']],
  practice: [[837, 'New 21 Game', 'new-21-game', 'Medium'], [3130, 'Find All Possible Stable Binary Arrays II', 'find-all-possible-stable-binary-arrays-ii', 'Hard'], [3193, 'Count the Number of Inversions', 'count-the-number-of-inversions', 'Hard'], [1420, 'Build Array Where You Can Find The Maximum Exactly K Comparisons', 'build-array-where-you-can-find-the-maximum-exactly-k-comparisons', 'Hard']],
},
{
  id: 'only-the-rank-counts', emoji: '🎖️', name: 'Only the rank counts', group: 'A clever second number',
  signal: 'Count orders, each number only once', lc: [903, 'Valid Permutations for DI Sequence', 'valid-permutations-for-di-sequence', 'Hard'],
  idea: ['You count the orders of 0 to n that follow a pattern: D for down and I for up. Each number may be used only once. So must you remember **all the used numbers**? With 200 of them, that’s impossible.',
    'Look only at the last number, and not at its value, but at its **rank**: how many of the numbers so far are smaller? If you put a new one behind it, simply squeeze it in, and move the others up a bit. The pattern doesn’t notice.',
    'For I, the new rank must be higher than the old one, so you add up all the smaller ranks. For D, it’s the other way around. That’s a sum over a piece of the row above again, so take **prefix sums**. For orders, always think in ranks.'],
  state: 'How many orders so far end with the number of rank j?', step: 'I: the sum of all the smaller ranks. D: the sum of this rank and all the larger ones.', why: 'For up and down, only the rank counts, and not which numbers are used.', cost: 'O(n²).',
  problem: 'How many orders of the numbers 0 to n follow the pattern? D means that the next number is smaller, and I means larger. Here: `DID`.',
  trap: 'For D, the **old rank j itself** belongs to the sum: the new one pushes it up, and so it’s larger.',
  code: `def numPermsDISequence(s):
    ways = [1]¤init
    for sign in s:
        if sign == 'I':¤up
            ways = [0, *accumulate(ways)]¤up
        else:¤down
            ways = [*accumulate(ways[::-1])][::-1] + [0]¤down
    return sum(ways) % (10**9 + 7)¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = 'DID'; let W = [1]; const EX = ['0', '1, 0', '1, 0, 2 and 2, 0, 1', '1, 0, 3, 2 and 2, 0, 3, 1'], H = [[1]];
    const ex = k => panel('📝', 'Orders so far, for example', `<p>${EX[k]}</p>`), pad = r => [...r, ...Array(4 - r.length).fill(null)];
    const view = (k = -1, hot = -1, from = []) => row([...s], { label: 'The pattern', max: 48, cls: i => i === k ? 'now' : i < k || k === 9 ? 'dim' : '' }) + table(range(0, 3).map(i => pad(H[i] || [])), ['–', ...s], range(0, 3), { label: 'Orders that end with rank 0, 1, 2 …', max: 54, cur: [k + 1, hot], from, cls: (a, b) => b > a ? 'none' : k === 9 && a === 3 ? 'hit' : '' });
    add('init', 'One number alone has the rank **0**. That’s one order.', view(), ex(0));
    [...s].forEach((c, k) => { const o = W; if (c === 'I') { let q = 0; W = [0, ...o.map(x => q += x)]; } else { let q = 0; W = [...o].reverse().map(x => q += x).reverse().concat(0); } H.push(W); const j = c === 'I' ? W.length - 1 : 0; add(c === 'I' ? 'up' : 'down', c === 'I' ? `**I** means up. The rank ${j} is larger than all the old ones, so add up the whole row: **${W[j]}**. Nobody can go up to rank 0, so there’s a 0.` : `**D** means down. Rank 0 is below all the old ones, so add up the whole row: **${W[0]}**. ${k ? `Rank 1 is below the old ranks 1 and 2: **${W[1]}**. And nobody` : 'Nobody'} can go down to the highest rank: 0.`, view(k, j, o.map((_, i) => [k, i])), ex(k + 1), { g: 1 }); });
    const r = W.reduce((a, b) => a + b); add('done', `${W.slice(0, 3).join(' + ')} = **${r}** orders. 🎉`, view(9) + facts({ Orders: r }), ex(3), { win: 1 });
    return r;
  }, expect: 5,
  quiz: [['So far, there’s 0, 2, 1. Now a new number with the rank 1 comes to the end. What’s the new order?', ['0, 2, 1, 1', '0, 3, 2, 1', '0, 2, 1, 3'], 1, 'The new one is the 1. So everything from 1 on moves up by one: 2 becomes 3, and 1 becomes 2.'],
    ['How many orders of 0 to n follow the pattern `III…I`?', ['Exactly one', 'n of them', 'Half of all the orders'], 0, 'Always up means sorted, and that’s only possible in one way.']],
  practice: [[1866, 'Number of Ways to Rearrange Sticks With K Sticks Visible', 'number-of-ways-to-rearrange-sticks-with-k-sticks-visible', 'Hard'], [920, 'Number of Music Playlists', 'number-of-music-playlists', 'Hard'], [1643, 'Kth Smallest Instructions', 'kth-smallest-instructions', 'Hard'], [942, 'DI String Match', 'di-string-match', 'Easy']],
},
// ------------------------------------------------------------------ sets
{
  id: 'which-ones-and-whos-last', emoji: '🧬', name: 'Which ones, and who’s last?', group: 'A whole set as one state',
  signal: 'Put about 12 things in the best order', lc: [943, 'Find the Shortest Superstring', 'find-the-shortest-superstring', 'Hard'],
  idea: ['You want to put words behind each other so that they **overlap** as much as possible. For 12 words, there are 479 million orders. But if you’ve already used cat and atom, what does the next word need to know? Not the order!',
    'It only needs two things: **which** words are already used, and which one is **last**. Everything before that is finished. You can write the used words as bits of a number: 5 is 101, so that’s the words 0 and 2.',
    'That gives 2ⁿ · n states: about 50,000 for 12 words. This is the famous trick for the **traveling salesman**. If n is at most about 15 to 20, and the order counts, then think of this state.'],
  state: 'The most letters saved, if these words are used, and this one is last.', step: 'Take the last word away, and try who came before it.', why: 'For everything that comes later, only the last word and the rest of the set count.', cost: 'O(2ⁿ · n²).',
  problem: 'Find a shortest string that contains all the words. Here: `tomb`, `cat` and `atom`.',
  trap: 'Save the **predecessor**, too. Otherwise, you only know the length, and not the string.',
  code: `def shortestSuperstring(words):
    def shared(first, second):¤pairs
        return max(size for size in range(len(second) + 1)¤pairs
                   if first.endswith(second[:size]))¤pairs
    saved = [[shared(first, second) for second in words]¤pairs
             for first in words]¤pairs
    n = len(words)
    @cache
    def best(used, last):  # saved, and who came before¤step
        rest = used ^ 1 << last¤step
        return max((¤step
            (best(rest, before)[0] + saved[before][last],¤step
             before)¤step
            for before in range(n) if rest >> before & 1),¤step
            default=(0, -1))¤step
    used, order = (1 << n) - 1, []
    last = max(range(n), key=lambda i: best(used, i))¤end
    while last >= 0:
        order.append(last)¤back
        before = best(used, last)[1]¤back
        used, last = used ^ 1 << last, before¤back
    order.reverse()
    result = words[order[0]]¤done
    for first, second in pairwise(order):¤done
        result += words[second][saved[first][second]:]¤done
    return result¤done`, jump: 'Next step ⏭',
  run(add) {
    const W = ['tomb', 'cat', 'atom'], n = 3, S = W.map(a => W.map(b => { let k = Math.min(a.length, b.length); while (!a.endsWith(b.slice(0, k))) k--; return k; })), D = empty(7, 3), B = {}, M = [1, 2, 4, 3, 5, 6, 7];
    const names = m => W.filter((_, i) => m >> i & 1).join(', ');
    const over = view => view, sv = () => table(S, W, W, { label: 'Letters saved: first the row word, then the column word', max: 58, cls: (i, j) => i === j ? 'none' : S[i][j] ? 'a' : '' });
    const view = (cur, from, hit) => table(D, M.map(m => m.toString(2).padStart(3, '0')), W, { label: 'Rows: which words are used, as bits. Columns: the last one', max: 58, cur, from, hit, cls: (i, j) => M[i] >> j & 1 ? '' : 'none' });
    add('pairs', 'First compare every pair: **atom** and **tomb** share “tom”, so that saves 3 letters. **cat** and **atom** share “at”.', sv() + view(), '');
    const get = (m, l) => { let b = [0, -1]; for (let p = 0; p < n; p++) if (m >> p & 1 && p !== l) { const v = D[M.indexOf(m ^ 1 << l)][p] + S[p][l]; if (v > b[0] || b[1] < 0) b = [v, p]; } B[m + ',' + l] = b[1]; return b[0]; };
    M.slice(0, 3).forEach((m, i) => { D[i][i] = get(m, i); }); add('step', 'With **one** word, nothing is saved yet. The bits say which word it is.', sv() + view(), '', { g: 1 });
    M.slice(3, 6).forEach((m, r) => { const L = range(0, 2).filter(l => m >> l & 1), i = r + 3; L.forEach(l => D[i][l] = get(m, l)); const l = D[i][L[0]] >= D[i][L[1]] ? L[0] : L[1], p = B[m + ',' + l]; add('step', `The words **${names(m)}**. ${D[i][l] ? `If **${W[l]}** is last, then ${W[p]} is before it: that saves **${D[i][l]}**. The other way around, it’s ${D[i][L[0] + L[1] - l]}.` : 'They don’t overlap in any order: **0**.'}`, sv() + view([i, l], [[M.indexOf(m ^ 1 << l), p]]), '', { g: 1 }); });
    range(0, 2).forEach(l => D[6][l] = get(7, l)); const l = D[6].indexOf(Math.max(...D[6])), p = B['7,' + l]; add('step', `All three words. If **${W[l]}** is last, the best one before it is **${W[p]}**: ${D[M.indexOf(7 ^ 1 << l)][p]} + ${S[p][l]} = **${D[6][l]}**.`, sv() + view([6, l], [[M.indexOf(7 ^ 1 << l), p]]), '', { g: 1 });
    add('end', `The best last word is **${W[l]}**. Now go back, from one predecessor to the next.`, sv() + view([], [], [[6, l]]), '', { g: 1 });
    const o = [], H = []; let u = 7, x = l; while (x >= 0) { o.unshift(x); H.push([M.indexOf(u), x]); const q = B[u + ',' + x]; u ^= 1 << x; x = q; } add('back', `Before ${W[l]} came ${W[o[1]]}, and before that came ${W[o[0]]}.`, sv() + view([], [], H), '');
    const r = o.reduce((a, w, i) => a + (i ? W[w].slice(S[o[i - 1]][w]) : W[w]), ''); add('done', `cat + om + b = **${r}**. That’s 6 letters, and not 11. 🎉`, sv() + view([], [], H) + facts({ String: r }), '', { win: 1 });
    return r;
  }, expect: 'catomb',
  quiz: [['Which words are used if the number is 6?', ['The words 1 and 2', 'The first six words', 'Only word 6'], 0, '6 is 110 in binary. The bits count from the right, beginning with 0.'],
    ['You give each of 14 people one job, one person after another. What’s the state?', ['The jobs taken, and the last job', 'The people and the jobs, as two sets', 'Only the jobs taken'], 2, 'The number of bits already says whose turn it is, and the order of the others doesn’t matter.']],
  practice: [[847, 'Shortest Path Visiting All Nodes', 'shortest-path-visiting-all-nodes', 'Hard'], [1125, 'Smallest Sufficient Team', 'smallest-sufficient-team', 'Hard'], [691, 'Stickers to Spell Word', 'stickers-to-spell-word', 'Hard'], [1494, 'Parallel Courses II', 'parallel-courses-ii', 'Hard']],
},
{
  id: 'a-column-is-one-state', emoji: '🎨', name: 'A column is one state', group: 'A whole set as one state',
  signal: 'A grid that’s very narrow, but very long', lc: [1931, 'Painting a Grid With Three Different Colors', 'painting-a-grid-with-three-different-colors', 'Hard'],
  idea: ['You color a grid with three colors, and neighbors must be different. It has at most 5 rows, but up to 1,000 columns. If you go **cell by cell**, you have to remember a lot. But look at the shape: narrow and long!',
    'So go column by column. A whole column is **one state**. How many of them are there? For 3 rows, 12: the first cell has 3 colors, and each one below has 2. Even for 5 rows, it’s only 48.',
    'First write down which columns **fit** next to each other: in no row may the colors be the same. Then each step is easy: the number of ways for a column is the sum over all the columns that fit before it. If one side of a grid is at most about 10, think of this trick.'],
  state: 'How many ways are there, if the last column looks like this?', step: 'Add up all the columns that fit next to it.', why: 'The next column only sees the last one, and nothing before it.', cost: 'O(columns · states²), after one look at all the pairs.',
  problem: 'Color a grid with m rows and n columns in three colors. Neighbors, to the side and above each other, must have different colors. How many ways are there? Here: m is 3, and n is 3.',
  trap: 'Take the **short side** as the state. The other way around, there would be 2¹⁰⁰⁰ states.',
  code: `def colorTheGrid(m, n):
    MOD = 10**9 + 7
    states = [column¤states
              for column in product(range(3), repeat=m)¤states
              if all(a != b for a, b in pairwise(column))]¤states
    fits = {column: [¤fits
        other for other in states¤fits
        if all(a != b for a, b in zip(column, other))]¤fits
            for column in states}¤fits
    ways = dict.fromkeys(states, 1)¤first
    for _ in range(n - 1):
        ways = {¤next
            column: sum(ways[other]¤next
                        for other in fits[column]) % MOD¤next
            for column in states}¤next
    return sum(ways.values()) % MOD¤done`, jump: 'Next column ⏭',
  run(add) {
    const S = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) if (a !== b && b !== c) S.push([a, b, c]);
    const fit = (p, q) => p.every((x, i) => x !== q[i]); let W = S.map(() => null);
    const col = (p, t, c = '') => `<div class="${c}"><i class="k${p[0]}"></i><i class="k${p[1]}"></i><i class="k${p[2]}"></i><b>${t ?? ''}</b></div>`;
    const view = (hot = -1, F = []) => lab('All 12 columns, and the ways that end with them') + `<div class="cols">${S.map((p, i) => col(p, W[i], i === hot ? 'me' : F.includes(i) ? 'fit' : '')).join('')}</div>`;
    const F = i => range(0, 11).filter(j => fit(S[i], S[j])), A = 1, Z = S.findIndex(p => new Set(p).size === 2);
    const two = S.findIndex(p => p[0] === p[2]), three = S.findIndex(p => p[0] !== p[2]);
    add('states', `With 3 rows, there are only **12** columns in which no two neighbors are equal.`, view(), '');
    add('fits', `Which columns can stand next to this one, with **two** colors? In each row, the color must be different: there are **${F(two).length}**.`, view(two, F(two)), '', { g: 1 });
    add('fits', `And for a column with **three** colors, there are only **${F(three).length}**.`, view(three, F(three)), '', { g: 1 });
    W = S.map(() => 1); add('first', 'The first column can look like any of them. That’s **1** way each.', view(), '', { g: 1 });
    for (let c = 2; c <= 3; c++) { const o = W; W = S.map((_, i) => F(i).reduce((a, j) => a + o[j], 0)); add('next', `Column ${c}: each one adds up all the columns that **fit** before it. With two colors, that’s ${F(two).map(j => o[j]).join(' + ')} = **${W[two]}**, and with three colors ${F(three).map(j => o[j]).join(' + ')} = **${W[three]}**.`, view(two, F(two)), '', { g: 1 }); }
    const r = W.reduce((a, b) => a + b); add('done', `6 · ${W[two]} + 6 · ${W[three]} = **${r}** ways. 🎉`, view() + facts({ Ways: r }), '', { win: 1 });
    return r;
  }, expect: 246,
  quiz: [['How many columns are there with 4 rows?', ['81', '12', '24'], 2, '3 · 2 · 2 · 2.'],
    ['Now n is 10¹⁸. What can you do, because every step is the same?', ['Matrix power, with squaring', 'Go row by row', 'It’s impossible'], 0, 'The list of what fits is a matrix. With squaring, about 60 rounds are enough.']],
  practice: [[1411, 'Number of Ways to Paint N × 3 Grid', 'number-of-ways-to-paint-n-3-grid', 'Hard'], [1349, 'Maximum Students Taking Exam', 'maximum-students-taking-exam', 'Hard'], [1659, 'Maximize Grid Happiness', 'maximize-grid-happiness', 'Hard'], [1879, 'Minimum XOR Sum of Two Arrays', 'minimum-xor-sum-of-two-arrays', 'Hard']],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[62, 'Unique Paths', 'unique-paths', 'Medium'], 'Each cell is the sum of above and left. One row is enough.'],
  [[1143, 'Longest Common Subsequence', 'longest-common-subsequence', 'Medium'], 'Equal letters: diagonal + 1. Otherwise, the larger neighbor.'],
  [[309, 'Best Time to Buy and Sell Stock with Cooldown', 'best-time-to-buy-and-sell-stock-with-cooldown', 'Medium'], 'Three situations: holding, just sold, and resting.'],
  [[518, 'Coin Change II', 'coin-change-ii', 'Medium'], 'Coins on the outside, so that the order doesn’t count.'],
  [[494, 'Target Sum', 'target-sum', 'Medium'], 'Remember how many ways lead to each sum.'],
  [[97, 'Interleaving String', 'interleaving-string', 'Medium'], 'i letters from the first, j from the second: then place i + j is next.'],
  [[329, 'Longest Increasing Path in a Matrix', 'longest-increasing-path-in-a-matrix', 'Hard'], 'DFS with a memory. No visited set, because it only goes up.'],
  [[115, 'Distinct Subsequences', 'distinct-subsequences', 'Hard'], 'If the letters are equal: use it, or skip it, and add both.'],
  [[72, 'Edit Distance', 'edit-distance', 'Medium'], '1 + the smallest of three neighbors: insert, delete, replace.'],
  [[312, 'Burst Balloons', 'burst-balloons', 'Hard'], 'Which balloon bursts last between i and j?'],
  [[10, 'Regular Expression Matching', 'regular-expression-matching', 'Hard'], 'The star: leave the pair out, or eat one more letter.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
