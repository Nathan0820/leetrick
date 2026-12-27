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
const bin = (x, w) => x.toString(2).padStart(w, '0');
// Numbers as rows of bits: [name, value], with the weights on top. A value can also be a list of w texts, or null for an empty row. cls(row, bit) colors a cell.
const bt = (rows, w, cls = () => '', { head = 1, wide = 64, max = 44 } = {}) => `<div class="grid bt" style="grid-template-columns:minmax(0,${wide}px) repeat(${w},minmax(0,${max}px))">${head ? `<div class="cell hd"></div>${range(1, w).map(i => `<div class="cell hd">${2 ** (w - i)}</div>`).join('')}` : ''}${rows.map(([name, v], r) => `<div class="cell hd">${name}</div>${(v === null ? Array(w).fill('') : Array.isArray(v) ? v : [...bin(v, w)]).map((s, i) => { const c = cls(r, w - 1 - i); return `<div class="cell ${c || (v === null ? 'ghost' : s === '0' ? 'dim' : '')}">${s}</div>`; }).join('')}`).join('')}</div>`;
const ones = x => [...x.toString(2)].filter(c => c === '1').length;

const LESSONS = [
// ------------------------------------------------------------------ XOR
{
  id: 'split-them-by-one-bit', emoji: '✂️', name: 'Split them by one bit', group: 'XOR cancels out',
  signal: 'Everything is there twice, except for two numbers', lc: [260, 'Single Number III', 'single-number-iii', 'Medium'],
  idea: ['With XOR, equal things cancel out: `num ^ num = 0`. So if only one number is alone, XOR everything, and it’s left over. But here **two** numbers are alone, a and b. What’s left over is `a ^ b`, and that’s a mixture. How do you separate them again?',
    'Look at a bit that’s 1 in the mixture. A 1 means: **a and b are different here**. One of them has a 1 in this place, and the other one has a 0. So split all the numbers into two teams, by this one bit. a and b end up in different teams, and all the pairs stay together.',
    'Now there’s only one lonely number in each team, and that’s the easy problem. You get such a bit with `num & -num`: this keeps only the **lowest 1**. Remember this little formula, you’ll need it again and again.'],
  track: 'The XOR of everything, then the XOR of one team.', step: '`num & -num` keeps only the lowest 1.', why: 'a and b differ in this bit, and equal numbers never do.', cost: 'O(n) time, and no extra memory.',
  problem: 'Each number is there twice, but two numbers are there only once. Find these two. Here: `[1, 2, 1, 3, 2, 5]`.',
  trap: 'Write `num & bit` and not `num & bit == 1`. The result is the **value** of the bit, so it can be 2 or 4, too.',
  code: `def singleNumber(nums):
    both = reduce(xor, nums)  # a ^ b¤all
    bit = both & -both  # here, a and b differ¤bit
    team = 0
    for num in nums:
        if num & bit:¤split
            team ^= num¤split
    return [team, both ^ team]¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [1, 2, 1, 3, 2, 5], both = A.reduce((x, y) => x ^ y), bit = both & -both; let t = 0;
    const view = (k, i = -1, on) => bt([...A.map(x => [x, x]), ['XOR', k ? both : null]], 3, (r, b) => r === 6 ? k && 1 << b === bit && k > 1 ? 'now' : k ? '' : 'ghost' : k > 1 && 1 << b === bit && r <= i ? A[r] & bit ? 'a' : 'nb' : r === i ? 'now' : '') + facts({ Team: on === undefined ? '–' : t });
    add('all', 'Write the numbers in binary. In each column, we’ll see which ones cancel out.', view(0), '');
    add('all', `The XOR of all is **${both}**. The pairs are gone, and ${both} is the mixture of the two lonely ones.`, view(1), '', { g: 1 });
    add('bit', `The lowest 1 of ${both} has the value **${bit}**. In this column, the two numbers are different.`, view(2), '', { g: 1 });
    A.forEach((x, i) => { if (x & bit) t ^= x; add('split', x & bit ? `**${x}** has a 1 here, so it’s in the team. The team’s XOR is now **${t}**.` : `**${x}** has a 0 here. It’s on the other side, so skip it.`, view(2, i, 1), ''); });
    add('done', `The team leaves **${t}**. And the other one is ${both} ^ ${t} = **${both ^ t}**. 🎉`, view(2, 5, 1) + facts({ Numbers: `${t}, ${both ^ t}` }), '', { win: 1, g: 1 });
    return [t, both ^ t];
  }, expect: [3, 5],
  quiz: [['The XOR of everything is 12, in binary 1100. What’s `12 & -12`?', ['8', '4', '12'], 1, 'The lowest 1 of 1100 has the value 4.'],
    ['Why do both copies of a pair always land in the **same** team?', ['They have the same bits', 'They’re next to each other', 'We sort them first'], 0, 'Equal numbers have the same bit in every place. So they cancel out in their team.']],
  practice: [[136, 'Single Number', 'single-number', 'Easy'], [268, 'Missing Number', 'missing-number', 'Easy'], [645, 'Set Mismatch', 'set-mismatch', 'Easy'], [1734, 'Decode XORed Permutation', 'decode-xored-permutation', 'Medium']],
},
{
  id: 'count-to-three', emoji: '3️⃣', name: 'Count to three', group: 'XOR cancels out',
  signal: 'Everything is there three times, except for one number', lc: [137, 'Single Number II', 'single-number-ii', 'Medium'],
  idea: ['XOR removes everything that’s there **twice**. But here, each number is there three times, and one only once. x ^ x ^ x is x again, so nothing cancels out. Do you need a new operation?',
    'Look at what XOR really does: it counts the ones in each column, and keeps the remainder **mod 2**. So simply count mod 3! In each column, the numbers that are there three times bring 0 or 3 ones each. What’s left over belongs to the lonely number.',
    'So go through all 32 places, count the ones, and take the count mod 3. If it’s 1, the lonely number has a 1 here. That works for any k: count mod k. **Bits don’t influence each other**, so you can solve each column on its own.'],
  track: 'How many ones there are in the column.', step: '`num >> place & 1` reads the bit in this place.', why: 'Three equal numbers bring 0 or 3 ones to a column.', cost: 'O(32 · n) time, O(1) memory.',
  problem: 'Each number is there three times, only one is there once. Find it. Here: `[6, 5, 6, 6]`.',
  trap: 'For negative numbers, place 31 is the **sign**. In Python, you must subtract 2³² at the end.',
  code: `def singleNumber(nums):
    result = 0¤init
    for place in range(32):
        ones = sum(num >> place & 1 for num in nums)¤count
        if ones % 3:¤count
            result |= 1 << place¤count
    if result >= 1 << 31:  # a negative number¤done
        result -= 1 << 32¤done
    return result¤done`, jump: 'Next column ⏭',
  run(add) {
    const A = [6, 5, 6, 6], S = ['', '', ''], R = ['', '', '']; let res = 0;
    const view = b0 => bt([...A.map(x => [x, x]), ['ones', [...S]], ['mod 3', [...R]]], 3, (r, b) => b === b0 ? r > 4 ? 'hit' : 'now' : r > 3 && S[2 - b] === '' ? 'ghost' : '') + facts({ Result: res });
    add('init', 'Four numbers in binary. The 6 is there three times. We count **column by column**.', view(-1), '');
    for (let i = 0; i < 3; i++) { const n = A.filter(x => x >> i & 1).length; S[2 - i] = String(n); R[2 - i] = String(n % 3); if (n % 3) res |= 1 << i; add('count', n % 3 ? `The column with the value ${1 << i}: **${s1(n, 'one')}**, and ${n} mod 3 = 1. So the lonely number has a **1** here.` : `The column with the value ${1 << i}: **${s1(n, 'one')}**, and ${n} mod 3 = 0. They all come from the 6, so here’s a **0**.`, view(i), '', { g: 1 }); }
    add('done', `The remainders are ${R.join('')}, and that’s **${res}**. 🎉`, view(-1), '', { win: 1 });
    return res;
  }, expect: 5,
  quiz: [['Each number is there **five** times, and one is there once. What do you do?', ['XOR everything', 'Count mod 2', 'Count mod 5'], 2, 'Five equal numbers bring 0 or 5 ones, and both are 0 mod 5.'],
    ['Each number is there three times, and one is there **twice**. Which remainder shows its ones?', ['2', '1', '3'], 0, 'The number brings two ones to its columns. So `ones % 3` is 2, and that’s also true for the `if`.']],
  practice: [[136, 'Single Number', 'single-number', 'Easy'], [260, 'Single Number III', 'single-number-iii', 'Medium'], [2917, 'Find the K-or of an Array', 'find-the-k-or-of-an-array', 'Easy'], [3153, 'Sum of Digit Differences of All Pairs', 'sum-of-digit-differences-of-all-pairs', 'Medium']],
},
{
  id: 'equal-means-zero', emoji: '⚖️', name: 'Equal means zero', group: 'XOR cancels out',
  signal: 'Two parts should have the same XOR', lc: [1442, 'Count Triplets That Can Form Two Arrays of Equal XOR', 'count-triplets-that-can-form-two-arrays-of-equal-xor', 'Medium'],
  idea: ['You cut a piece out of a list, and then you cut the piece in two. Both halves should have the **same XOR**. So you’re looking for three positions: the start, the cut, and the end. That sounds like three loops.',
    'But if two things are equal, their XOR is 0. So a ^ b = 0, and a ^ b is simply the XOR of the **whole piece**. The cut has disappeared! And the other way around: if the whole piece has the XOR 0, you can cut it **anywhere**, and both halves are always equal.',
    'So look for pieces with XOR 0, and a piece of length L counts L − 1 times. You find them with prefixes: if the XOR up to here was **there before**, then everything in between is 0. If a condition says “equal”, move everything to one side.'],
  track: 'For each prefix XOR: how often it was there, and the sum of its positions.', step: '`a == b` is the same as `a ^ b == 0`.', why: 'If the whole piece is 0, both halves are equal, wherever you cut.', cost: 'O(n).',
  problem: 'Count the triples (i, j, k) with i < j ≤ k where the XOR from i to j − 1 is equal to the XOR from j to k. Here: `[2, 3, 1, 6, 7]`.',
  trap: 'Before the first number, the prefix is **0**, and it counts, too. So begin with it.',
  code: `def countTriplets(arr):
    count, places = Counter([0]), Counter()¤init
    now = result = 0¤init
    for end, num in enumerate(arr, 1):
        now ^= num¤go
        # each earlier place p gives end - p - 1 cuts¤go
        result += count[now] * (end - 1) - places[now]¤go
        count[now] += 1¤go
        places[now] += end¤go
    return result¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [2, 3, 1, 6, 7], P = [0]; let t = 0;
    const view = (k, p = -1) => row(A, { label: 'The numbers', max: 48, cls: i => p >= 0 && i >= p && i < k ? 'hit' : i === k - 1 ? 'now' : '' }) + row(range(0, 5).map(i => P[i] ?? ''), { label: 'The XOR up to here', max: 44, names: range(0, 5), cls: i => i === p || p >= 0 && i === k ? 'hit' : i >= P.length ? 'ghost' : i === k ? 'now' : '' }) + facts({ Triples: t });
    add('init', 'Before the first number, the XOR is **0**. That’s place 0.', view(0), '');
    A.forEach((x, i) => { const k = i + 1, n = P[i] ^ x, p = P.indexOf(n); P.push(n); if (p >= 0) t += k - p - 1; add('go', p >= 0 ? `${P[i]} ^ ${x} = **${n}**. It was already there at place ${p}! So the green piece has the XOR **0**. It has ${k - p} numbers, and you can cut it in **${k - p - 1}** places.` : `${P[i]} ^ ${x} = **${n}**. That one is new.`, view(k, p), '', { g: 1 }); });
    add('done', `Together, there are **${t}** triples. 🎉`, view(-1), '', { win: 1 });
    return t;
  }, expect: 4,
  quiz: [['A piece of 8 numbers has the XOR 0. How many triples does it give?', ['1', '7', '8'], 1, 'Between 8 numbers, there are 7 places for the cut.'],
    ['What’s `a` if you know `a ^ b = c`?', ['c − b', 'It could be anything', 'c ^ b'], 2, 'XOR both sides with b. Then b cancels out on the left.']],
  practice: [[1310, 'XOR Queries of a Subarray', 'xor-queries-of-a-subarray', 'Medium'], [2433, 'Find The Original Array of Prefix Xor', 'find-the-original-array-of-prefix-xor', 'Medium'], [2588, 'Count the Number of Beautiful Subarrays', 'count-the-number-of-beautiful-subarrays', 'Medium'], [1829, 'Maximum XOR for Each Query', 'maximum-xor-for-each-query', 'Medium']],
},
{
  id: 'take-it-out-of-the-brackets', emoji: '🧲', name: 'Take it out of the brackets', group: 'XOR cancels out',
  signal: 'The XOR of all pairs', lc: [1835, 'Find XOR Sum of All Pairs Bitwise AND', 'find-xor-sum-of-all-pairs-bitwise-and', 'Hard'],
  idea: ['Take every number from the first list with every number from the second one, and calculate `a & b`. Then XOR all the results. With 100,000 numbers in each list, there are **ten billion** pairs. So you may not look at the pairs at all.',
    'You know this from school: 3·4 + 3·5 = 3·(4 + 5). The same rule works for bits: `(a & x) ^ (a & y)` is `a & (x ^ y)`. AND behaves like **times**, and XOR behaves like **plus**. That’s no accident: it’s exactly calculating mod 2.',
    'So take everything out of the brackets: first XOR the left list, then the right one, and then a single AND. If you see “all the pairs”, ask whether the formula can be **pulled apart**. Often, two loops one after the other are enough, and not one inside the other.'],
  track: 'The XOR of each list.', step: '`(a & x) ^ (a & y)` is the same as `a & (x ^ y)`.', why: 'AND is multiplying mod 2, and XOR is adding mod 2.', cost: 'O(n + m), and not O(n · m).',
  problem: 'Calculate `a & b` for each a from the first list and each b from the second one. What’s the XOR of all the results? Here: `[1, 6]` and `[5, 3]`.',
  trap: 'This rule doesn’t work with every pair. For example, `(a | x) ^ (a | y)` is **not** `a | (x ^ y)`.',
  code: `def getXORSum(arr1, arr2):
    # (a & x) ^ (a & y) == a & (x ^ y)¤rule
    left = reduce(xor, arr1)¤left
    right = reduce(xor, arr2)¤right
    return left & right¤done`, jump: 'Next step ⏭',
  run(add) {
    const A = [1, 6], B = [5, 3], pairs = A.flatMap(a => B.map(b => [a, b])), L = 1 ^ 6, R = 5 ^ 3, slow = pairs.reduce((s, [a, b]) => s ^ (a & b), 0);
    const view = (rows, cls) => bt([...rows, ...Array(5 - rows.length).fill(['', null])], 3, cls, { wide: 78 });
    const P = pairs.map(([a, b]) => [`${a} &amp; ${b}`, a & b]);
    add('rule', `The slow way: four pairs, and the XOR of the four results is **${slow}**. Can we do it with less work?`, view([...P, ['XOR', slow]], r => r === 4 ? 'now' : ''), '');
    add('rule', 'The first two pairs both have the 1. So **take it out of the brackets**: (1 & 5) ^ (1 & 3) = 1 & (5 ^ 3).', view([P[0], P[1], ['5 ^ 3', R], ['1 &amp; 6', 1 & R]], r => r === 3 ? 'now' : ''), '', { g: 1 });
    add('left', `And that works for the whole list. XOR the first list: 1 ^ 6 = **${L}**.`, view([[1, 1], [6, 6], ['left', L]], r => r === 2 ? 'a' : ''), '', { g: 1 });
    add('right', `XOR the second list: 5 ^ 3 = **${R}**.`, view([[5, 5], [3, 3], ['left', L], ['right', R]], r => r === 2 ? 'a' : r === 3 ? 'nb' : ''), '', { g: 1 });
    add('done', `Now a single AND: ${L} & ${R} = **${L & R}**. It’s the same as the slow way. 🎉`, view([['left', L], ['right', R], ['&amp;', L & R]], r => ['a', 'nb', 'hit'][r]) + facts({ Result: L & R }), '', { win: 1, g: 1 });
    return L & R;
  }, expect: 6,
  quiz: [['What’s the XOR of all the pairs `a ^ b` if the second list has an **even** number of elements?', ['Each a cancels out', 'Each b cancels out', 'The result is always 0'], 0, 'Each a is there once per b, so an even number of times. The b’s depend on the length of the first list.'],
    ['Which rule helps with the **sum** of all the products a · b?', ['There’s none', 'sum(a) · sum(b)', 'sum(a) + sum(b)'], 1, 'The same idea: take the a’s and the b’s out of the brackets.']],
  practice: [[2425, 'Bitwise XOR of All Pairings', 'bitwise-xor-of-all-pairings', 'Medium'], [2527, 'Find Xor-Beauty of Array', 'find-xor-beauty-of-array', 'Medium'], [1863, 'Sum of All Subset XOR Totals', 'sum-of-all-subset-xor-totals', 'Easy'], [2433, 'Find The Original Array of Prefix Xor', 'find-the-original-array-of-prefix-xor', 'Medium']],
},
{
  id: 'keep-only-whats-new', emoji: '🧱', name: 'Keep only what’s new', group: 'XOR cancels out',
  signal: 'The best XOR of any selection of numbers', lc: [3681, 'Maximum XOR of Subsequences', 'maximum-xor-of-subsequences', 'Hard'],
  idea: ['Choose some of the numbers so that their XOR is as large as possible. With n numbers, there are 2ⁿ selections. But the numbers only have about 30 bits! So most of the numbers must be **unnecessary** somehow.',
    'A number is unnecessary if you can build it from the others: if you already have 5 and 6, you don’t need 3, because 5 ^ 6 = 3. So keep a small list of **building blocks**. For each new number, remove everything the blocks can already do. If 0 is left, throw it away. Otherwise, the rest is a new block.',
    'Each block has its own highest bit, so there are at most 30. This is called an **XOR basis**. After that, it’s easy: go through the blocks from large to small, and take one if it makes the result larger. 100,000 numbers have become 30.'],
  track: 'A few blocks, each with its own highest bit.', step: '`min(num, num ^ block)` removes the highest bit of `block` from `num`.', why: 'Everything you can build from the numbers, you can also build from the blocks.', cost: 'O(30 · n).',
  problem: 'Choose two subsequences X and Y. The result is XOR(X) ^ XOR(Y). How large can it be? What’s in both cancels out, so you’re looking for the best XOR of **any selection**. Here: `[5, 6, 3, 2]`.',
  trap: 'At the end, take the blocks from **large to small**. Otherwise, an early choice can destroy a higher bit.',
  code: `def maxXorSubsequences(nums):
    blocks = []¤init
    for num in nums:
        for block in blocks:¤new
            num = min(num, num ^ block)¤new
        if num:¤new
            blocks.append(num)¤new
    best = 0¤best
    for block in sorted(blocks, reverse=True):¤best
        best = max(best, best ^ block)¤best
    return best¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [5, 6, 3, 2], B = []; let best = 0;
    const view = (i, hot = -1, x) => row(A, { label: 'The numbers', max: 48, cls: k => k === i ? 'now' : k < i ? 'dim' : '' }) + lab('The blocks') + bt(range(0, 2).map(k => [B[k] ?? '', B[k] ?? null]), 3, r => r === hot ? 'hit' : '', { head: 0 }) + facts(x === undefined ? { Best: best } : { Rest: x });
    add('init', 'We have no blocks yet. Each number must show that it brings something **new**.', view(-1), '');
    A.forEach((v, i) => { let x = v; const say = []; for (const b of B) { const y = Math.min(x, x ^ b); if (y !== x) say.push(`${x} ^ ${b} = ${y}`); x = y; } if (x) B.push(x); add('new', x ? `**${v}**${say.length ? `: remove what the blocks can do. ${say.join(', then ')}. ` : ' is the first one. '}The rest **${x}** is a new block.` : `**${v}**: ${say.join(', then ')}. Nothing is left, so we **don’t need it**.`, view(i, x ? B.length - 1 : -1, x), '', { g: 1 }); });
    const S = [...B].sort((x, y) => y - x); for (const b of S) { const n = best ^ b, up = n > best; add('best', `The block **${b}**: ${best} ^ ${b} = ${n}. ${up ? '**Larger**, so take it.' : 'That’s smaller, so leave it.'}`, (up && (best = n), view(4, B.indexOf(b))), ''); }
    add('done', `More than **${best}** isn’t possible. We never looked at the 16 selections. 🎉`, view(4), '', { win: 1 });
    return best;
  }, expect: 7,
  quiz: [['All the numbers are below 1,024. How many blocks are there at most?', ['1,024', 'As many as numbers', '10'], 2, 'Each block has its own highest bit, and there are only 10 of them.'],
    ['There are k blocks. How many **different** XOR values can you build?', ['2ᵏ', 'k²', '2 · k'], 0, 'You take or leave each block, and no two selections give the same value.']],
  practice: [[3630, 'Partition Array for Maximum XOR and AND', 'partition-array-for-maximum-xor-and-and', 'Hard'], [421, 'Maximum XOR of Two Numbers in an Array', 'maximum-xor-of-two-numbers-in-an-array', 'Medium'], [2479, 'Maximum XOR of Two Non-Overlapping Subtrees', 'maximum-xor-of-two-non-overlapping-subtrees', 'Hard', 1], [2317, 'Maximum XOR After Operations', 'maximum-xor-after-operations', 'Medium']],
},
// ------------------------------------------------------------------ one bit at a time
{
  id: 'one-column-at-a-time', emoji: '🏛️', name: 'One column at a time', group: 'One bit at a time',
  signal: 'A sum over all the pairs of numbers', lc: [477, 'Total Hamming Distance', 'total-hamming-distance', 'Medium'],
  idea: ['How many bits are different between two numbers? That’s easy with XOR. But now you want the **sum over all the pairs**, and with 10,000 numbers there are 50 million of them.',
    'Don’t look at the pairs, look at the **columns**. In one place, some numbers have a 1, and the others have a 0. A pair is different here exactly if it takes one from each group. So there are ones × zeros such pairs, without listing a single one.',
    'Do that for each of the 30 places, and add everything up. This trick has a name: **count the contribution**. Don’t ask “what does each pair give?”, but “how many pairs does each bit give something to?”. It almost always works when a sum is taken over bits.'],
  track: 'The ones in each column.', step: 'ones · zeros pairs are different in this place.', why: 'Each place counts on its own, and then you add them up.', cost: 'O(30 · n), and not O(n²).',
  problem: 'The distance of two numbers is the number of places where their bits are different. What’s the sum of the distances over all pairs? Here: `[4, 14, 2, 3]`.',
  trap: 'ones · zeros counts each pair **once**. Don’t divide by 2 again.',
  code: `def totalHammingDistance(nums):
    total = 0¤init
    for place in range(30):
        ones = sum(num >> place & 1 for num in nums)¤col
        total += ones * (len(nums) - ones)¤col
    return total¤done`, jump: 'Next column ⏭',
  run(add) {
    const A = [4, 14, 2, 3], S = Array(4).fill(''); let t = 0;
    const view = b0 => bt([...A.map(x => [x, x]), ['pairs', [...S]]], 4, (r, b) => b === b0 ? r === 4 ? 'hit' : A[r] >> b & 1 ? 'a' : 'nb' : r === 4 && S[3 - b] === '' ? 'ghost' : '') + facts({ Total: t });
    add('init', 'Four numbers have six pairs. But we go through the four **columns**.', view(-1), '');
    for (let i = 0; i < 4; i++) { const n = A.filter(x => x >> i & 1).length; t += n * (4 - n); S[3 - i] = String(n * (4 - n)); add('col', `The column with the value ${1 << i}: ${s1(n, 'one')} (blue) and ${s1(4 - n, 'zero')} (pink). So **${n} · ${4 - n} = ${n * (4 - n)}** pairs are different here.`, view(i), '', { g: 1 }); }
    add('done', `Together: **${t}**. 🎉`, view(-1), '', { win: 1 });
    return t;
  }, expect: 13,
  quiz: [['In one column, there are 3 ones and 7 zeros. How many pairs are different here?', ['10', '21', '45'], 1, '3 · 7. Each 1 with each 0.'],
    ['You want the sum of `a & b` over all pairs. How many pairs count in a column with k ones?', ['k · (k − 1) / 2', 'k · (n − k)', 'k'], 0, 'AND needs **two** ones. So take pairs from among the k. And multiply by the value of the bit.']],
  practice: [[3153, 'Sum of Digit Differences of All Pairs', 'sum-of-digit-differences-of-all-pairs', 'Medium'], [2505, 'Bitwise OR of All Subsequence Sums', 'bitwise-or-of-all-subsequence-sums', 'Medium', 1], [1863, 'Sum of All Subset XOR Totals', 'sum-of-all-subset-xor-totals', 'Easy'], [461, 'Hamming Distance', 'hamming-distance', 'Easy']],
},
{
  id: 'only-the-common-front', emoji: '🪵', name: 'Only the common front', group: 'One bit at a time',
  signal: 'AND over a whole range of numbers', lc: [201, 'Bitwise AND of Numbers Range', 'bitwise-and-of-numbers-range', 'Medium'],
  idea: ['Calculate the AND of all the numbers from left to right. There can be two billion of them. But look at what happens when you count up: the last bit changes all the time, and the front ones hardly ever.',
    'In an AND, a single 0 is enough, and the place is lost. So only the places survive that **never change** in the whole range. That’s the common front of left and right. Everything behind it has been 0 at least once.',
    'So cut away the back until right is no longer larger than left. For that, there’s a famous trick: `x & (x - 1)` removes the **lowest 1**. You’ll see it often: it tests for powers of two, and it counts the ones in as many rounds as there are ones.'],
  track: 'right, without its lowest ones.', step: '`x & (x - 1)` removes the lowest 1.', why: 'If right is larger than left, its lowest 1 was a 0 somewhere in the range.', cost: 'O(number of ones), so at most 31 rounds.',
  problem: 'What’s the AND of all the numbers from `left` to `right`, both included? Here: from 18 to 23.',
  trap: 'Don’t loop over the range. From 1 to 2³¹ − 1, that takes **minutes**.',
  code: `def rangeBitwiseAnd(left, right):
    while left < right:¤cut
        right &= right - 1  # remove the lowest 1¤cut
    return right¤done`, jump: 'Next cut ⏭',
  run(add) {
    const L = 18; let R = 23;
    const view = (from, end) => bt([...range(18, 23).map(x => [x, x]), ['right', R]], 5, (r, b) => r === 6 ? from !== undefined && 1 << b === from ? 'now' : end ? 'hit' : 'a' : b === 4 && end ? 'hit' : '');
    add('cut', 'All six numbers in binary. Only in the **first** column is there a 1 everywhere.', view(), '');
    while (L < R) { const o = R, low = R & -R; R &= R - 1; add('cut', `${o} is larger than 18, so cut off its lowest 1: ${o} & ${o - 1} = **${R}**.`, view(low), '', { g: 1 }); }
    add('done', `${R} isn’t larger than 18 anymore. So the AND of all the numbers is **${R}**. 🎉`, view(undefined, 1) + facts({ Result: R }), '', { win: 1 });
    return R;
  }, expect: 16,
  quiz: [['What does `x & (x - 1) == 0` tell you for x > 0?', ['x is even', 'x is a power of two', 'x is 1'], 1, 'After removing the lowest 1, nothing is left. So there was only one.'],
    ['What’s the **OR** of all the numbers from 18 to 23?', ['23', '16', '31'], 0, 'The front stays 10…, and each place behind it that changes becomes a 1: 10111 = 23.']],
  practice: [[191, 'Number of 1 Bits', 'number-of-1-bits', 'Easy'], [338, 'Counting Bits', 'counting-bits', 'Easy'], [231, 'Power of Two', 'power-of-two', 'Easy'], [2980, 'Check if Bitwise OR Has Trailing Zeros', 'check-if-bitwise-or-has-trailing-zeros', 'Easy']],
},
{
  id: 'when-was-it-last-here', emoji: '👀', name: 'When was it last here?', group: 'One bit at a time',
  signal: 'The shortest piece with the largest OR', lc: [2411, 'Smallest Subarrays With Maximum Bitwise OR', 'smallest-subarrays-with-maximum-bitwise-or', 'Medium'],
  idea: ['From each position, you want the **shortest** piece whose OR is as large as possible. A sliding window would be nice, but with OR, you can’t take anything out again. Once a 1 is there, you don’t know who brought it.',
    'So ask for each **bit** on its own: starting from here, where does the next 1 in this place come? The largest OR contains each bit that occurs anywhere on the right. So the piece must reach as far as the bit that comes **last**.',
    'Go from right to left, and remember for each of the 30 places where you last saw a 1. That’s 30 numbers instead of a window. If something can’t be taken back, don’t remember the result, but **where each part came from**.'],
  track: 'For each bit: the nearest position with a 1, seen from here.', step: 'If the bit is 1, then `last[place] = i`.', why: 'The piece must reach every bit, so the farthest one decides.', cost: 'O(30 · n).',
  problem: 'For each position i: how long is the shortest piece that begins at i and has the largest possible OR? Here: `[1, 0, 2, 1, 3]`.',
  trap: 'Even if no bit comes anymore, the piece has at least **length 1**. So take the max with i.',
  code: `def smallestSubarrays(nums):
    last = [0] * 30¤init
    answer = [0] * len(nums)¤init
    for i in reversed(range(len(nums))):
        for place in range(30):
            if nums[i] >> place & 1:¤go
                last[place] = i¤go
        answer[i] = max(i, *last) - i + 1¤go
    return answer¤done`, jump: 'Next position ⏭',
  run(add) {
    const A = [1, 0, 2, 1, 3], last = [null, null], R = ['', '', '', '', ''];
    const view = (i, end) => row(A, { label: 'The numbers', max: 48, names: range(0, 4), cls: k => i === undefined ? '' : k === i ? 'now' : k > i && k <= end ? 'hit' : k < i ? 'dim' : '' }) + row([last[1] ?? '–', last[0] ?? '–'], { label: 'The nearest 1 for each bit', max: 72, names: ['the 2', 'the 1'], cls: k => i !== undefined && last[1 - k] === i ? 'a' : '' }) + row(R, { label: 'The answers', max: 48, cls: k => R[k] === '' ? 'ghost' : k === i ? 'now' : '' });
    add('init', 'We go from **right to left**, and there are only two bits: the 2 and the 1.', view(), '');
    for (let i = 4; i >= 0; i--) { const f = []; for (const b of [1, 0]) if (A[i] >> b & 1) { last[b] = i; f.push(1 << b); } const end = Math.max(i, ...last); R[i] = end - i + 1; add('go', `Position ${i} is a **${A[i]}**. ${f.length ? `It brings ${f.length > 1 ? 'both bits' : `the ${f[0]}`}.` : 'It brings nothing.'} The farthest bit is at position ${end}, so the length is ${end} − ${i} + 1 = **${R[i]}**.`, view(i, end), '', { g: 1 }); }
    add('done', `The answers are **${R.join(', ')}**. 🎉`, view() + facts({ Lengths: R.join(', ') }), '', { win: 1 });
    return R;
  }, expect: [3, 3, 2, 2, 1],
  quiz: [['The nearest ones for the three bits are at 7, 12 and 9. You’re at position 5. How long is the piece?', ['3', '5', '8'], 2, 'It must reach 12, and 12 − 5 + 1 = 8.'],
    ['How can a sliding window **still** work with OR?', ['Count the ones for each bit', 'Take numbers out with XOR', 'It can’t'], 0, 'If the counter of a bit falls to 0, the bit disappears. That costs 30 steps for each move.']],
  practice: [[3095, 'Shortest Subarray With OR at Least K I', 'shortest-subarray-with-or-at-least-k-i', 'Easy'], [3097, 'Shortest Subarray With OR at Least K II', 'shortest-subarray-with-or-at-least-k-ii', 'Medium'], [3171, 'Find Subarray With Bitwise OR Closest to K', 'find-subarray-with-bitwise-or-closest-to-k', 'Hard'], [2044, 'Count Number of Maximum Bitwise-OR Subsets', 'count-number-of-maximum-bitwise-or-subsets', 'Medium']],
},
{
  id: 'they-only-ever-grow', emoji: '🌱', name: 'They only ever grow', group: 'One bit at a time',
  signal: 'All the OR or AND values of all the pieces', lc: [898, 'Bitwise ORs of Subarrays', 'bitwise-ors-of-subarrays', 'Medium'],
  idea: ['How many **different** OR values do the pieces of a list have? There are n²/2 pieces, and with 50,000 numbers, that’s over a billion. But are there really that many different values?',
    'Look at all the pieces that **end here**. If you make one longer to the left, its OR can only get more ones, and never fewer. It has at most 30 bits, so it can grow at most 30 times. So for each end, there are only **about 30 different values**!',
    'Keep this small set, and when the next number comes, OR it into each value. Equal ones merge on their own. This works for AND and for gcd, too, because they also move in only one direction. If something only grows, count how often it **can** grow.'],
  track: 'The set of all OR values of pieces that end here.', step: 'New set: `num` itself, and `old | num` for each `old`.', why: 'Each longer piece has all the ones of the shorter one. So it can change only 30 times.', cost: 'O(30 · n).',
  problem: 'Calculate the OR of each piece of the list. How many different results are there? Here: `[4, 1, 2, 1]`.',
  trap: 'Keep **two** sets: one for the pieces that end here, and one for everything so far.',
  code: `def subarrayBitwiseORs(arr):
    seen, ending_here = set(), set()¤init
    for num in arr:
        ending_here = {old | num for old in ending_here}¤grow
        ending_here.add(num)¤grow
        seen |= ending_here¤grow
    return len(seen)¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [4, 1, 2, 1]; let here = [], seen = [];
    const view = i => row(A, { label: 'The numbers', max: 48, cls: k => k === i ? 'now' : '' }) + lab('Pieces that end here') + bt(range(0, 2).map(k => [here[k] ?? '', here[k] ?? null]), 3, (r, b) => i >= 0 && here[r] >> b & 1 && A[i] >> b & 1 ? 'a' : '', { head: 0 }) + facts({ Different: seen.length });
    const mem = () => panel('🌱', 'All the values so far', chips(seen.map(x => [x])));
    add('init', 'We begin with nothing. Blue ones will be the ones that the new number brings.', view(-1), mem());
    A.forEach((x, i) => { const old = here; here = [...new Set([x, ...old.map(y => y | x)])].sort((a, b) => a - b); const n = here.filter(y => !seen.includes(y)); seen = [...seen, ...n]; add('grow', `**${x}** comes. ${old.length ? `Alone, it’s ${x}, and with the old values: ${list(old.map(y => `${y} | ${x} = ${y | x}`))}. ` : 'There’s only one piece. '}${n.length ? `New: **${n.join(', ')}**.` : 'Nothing is new.'}`, view(i), mem(), { g: 1 }); });
    add('done', `There are **${seen.length}** different values. Each set was tiny. 🎉`, view(-1), mem(), { win: 1 });
    return seen.length;
  }, expect: 6,
  quiz: [['What happens to the **AND** if a piece gets longer?', ['It can only lose ones', 'It can only get more ones', 'Both are possible'], 0, 'So here, too, there are only about 30 different values for each end.'],
    ['The same trick with the **sum** of positive numbers. Does it work?', ['Yes, it grows, too', 'No, it can grow without limit', 'Only for even numbers'], 1, 'It does grow, but there are n different values for each end. The small set is what makes the trick work.']],
  practice: [[3171, 'Find Subarray With Bitwise OR Closest to K', 'find-subarray-with-bitwise-or-closest-to-k', 'Hard'], [3209, 'Number of Subarrays With AND Value of K', 'number-of-subarrays-with-and-value-of-k', 'Hard'], [1521, 'Find a Value of a Mysterious Function Closest to Target', 'find-a-value-of-a-mysterious-function-closest-to-target', 'Hard'], [2411, 'Smallest Subarrays With Maximum Bitwise OR', 'smallest-subarrays-with-maximum-bitwise-or', 'Medium']],
},
{
  id: 'dare-the-highest-bit-first', emoji: '🎯', name: 'Dare the highest bit first', group: 'One bit at a time',
  signal: 'Make the result as small (or large) as possible', lc: [3022, 'Minimize OR of Remaining Elements Using Operations', 'minimize-or-of-remaining-elements-using-operations', 'Hard'],
  idea: ['You want the smallest possible OR. The highest bit is worth more than **all the lower ones together**: 8 is more than 4 + 2 + 1. So don’t compromise. If you can get rid of the highest bit, do it, whatever happens to the others.',
    'So go from the top to the bottom, and ask one yes-or-no question for each bit: **can this place become 0**, along with all the places that I’ve already decided? If yes, it goes onto the wish list. If not, accept the 1, and forget about this place.',
    'The question itself is easy, because it’s only yes or no. Here: you may merge neighbors with AND. Collect numbers until all the wishes are 0, and then begin a new group. This turns a hard “how small?” into 30 easy **“is it possible?”**.'],
  track: 'The wish list: all the places that should be 0.', step: 'Test with `num & wish`, from the highest bit to the lowest.', why: 'A higher bit is worth more than all the lower ones together.', cost: 'O(30 · n).',
  problem: 'In one step, you may replace two neighbors with their AND. You have at most k steps. How small can the OR of the remaining numbers be? Here: `[3, 5, 3, 2, 7]` with k = 2.',
  trap: 'If the last group doesn’t become 0, it must **join** the one before it. So all its numbers count as steps.',
  code: `def minOrAfterOperations(nums, k):
    result = wish = 0¤init
    for place in reversed(range(30)):
        wish |= 1 << place  # can this one be 0, too?¤dare
        steps, group = 0, -1  # -1 is all ones¤dare
        for num in nums:¤dare
            group &= num & wish¤dare
            if group:  # merge with next¤dare
                steps += 1¤dare
            else:  # all wishes are 0¤dare
                group = -1¤dare
        if steps > k:¤no
            wish ^= 1 << place¤no
            result |= 1 << place¤no
    return result¤done`, jump: 'Next bit ⏭',
  run(add) {
    const A = [3, 5, 3, 2, 7], K = 2; let res = 0, wish = 0;
    const view = (g, st) => bt(A.map((x, i) => [x, x]), 3, (r, b) => g && wish >> b & 1 ? g[r] === -1 ? 'nb' : g[r] % 2 ? 'hit' : 'a' : '') + facts({ Steps: st ?? '–', Allowed: K, OR: res });
    add('init', 'Merge neighbors, so that whole columns become 0. We begin with the **most valuable** column.', view(), '');
    for (let b = 2; b >= 0; b--) { wish |= 1 << b; let st = 0, gr = -1, id = 0; const g = []; A.forEach(x => { gr &= x & wish; g.push(id); if (gr) st++; else { gr = -1; id++; } }); if (gr !== -1) g.forEach((x, i) => { if (x === id) g[i] = -1; });
      const W = [4, 2, 1].filter(v => wish & v); add('dare', `Can the ${W.length > 1 ? `columns ${list(W)}` : `column ${W[0]}`} become 0? ${id ? `There ${id > 1 ? `are ${id} groups that become` : 'is one group that becomes'} 0 (blue and green)${g.includes(-1) ? ', and the pink rest must join them' : ''}.` : 'No group becomes 0.'} That’s **${s1(st, 'step')}**.`, view(g, st), '', { g: 1 });
      if (st > K) { wish ^= 1 << b; res |= 1 << b; add('no', `${st} is more than ${K}. So the ${1 << b} **stays**, and we forget about this column.`, view(null, st), ''); } else add('no', `${st} isn’t more than ${K}. The ${1 << b} can go, so it **stays on the wish list**.`, view(g, st), ''); }
    add('done', `The smallest OR is **${res}**. 🎉`, view(), '', { win: 1 });
    return res;
  }, expect: 3,
  quiz: [['You want the **largest** AND of two numbers. How do you begin?', ['With the two largest numbers', 'With the highest bit: do two numbers have it?', 'With the lowest bit'], 1, 'If at least two have it, keep only these. Then go on with the next bit.'],
    ['Why is the result 8 worse than the result 7?', ['8 has more ones', '8 is even', 'The highest bit alone is worth more than the rest'], 2, '7 has three ones and 8 only one. But 8 > 4 + 2 + 1.']],
  practice: [[421, 'Maximum XOR of Two Numbers in an Array', 'maximum-xor-of-two-numbers-in-an-array', 'Medium'], [2275, 'Largest Combination With Bitwise AND Greater Than Zero', 'largest-combination-with-bitwise-and-greater-than-zero', 'Medium'], [2871, 'Split Array Into Maximum Number of Subarrays', 'split-array-into-maximum-number-of-subarrays', 'Medium'], [2429, 'Minimize XOR', 'minimize-xor', 'Medium']],
},
{
  id: 'pour-it-into-the-gaps', emoji: '🫗', name: 'Pour it into the gaps', group: 'One bit at a time',
  signal: 'Some bits are fixed, and the others are free', lc: [3133, 'Minimum Array End', 'minimum-array-end', 'Medium'],
  idea: ['You need n numbers, each one larger than the one before, and the AND of all of them must be x. How small can the last one be? For the AND to be x, **each number must contain all the ones of x**. So these places are fixed.',
    'The other places are free: these are the gaps. If you count up in the gaps only, you get exactly the allowed numbers, one after the other, and none is skipped. The first one is x itself, with 0 in the gaps. The n-th one has **n − 1** in the gaps.',
    'So write n − 1 in binary, and pour its bits into the zeros of x, from right to left. You can calculate the n-th number directly, without the ones before it. If some bits are fixed, imagine they aren’t there, and **count with the rest**.'],
  track: 'x, and the bits of n − 1 that aren’t poured yet.', step: 'If the place in x is free, put the next bit of n − 1 there.', why: 'The allowed numbers are x with every possible filling of the gaps, in order.', cost: 'O(log n + log x).',
  problem: 'An array has n numbers, each larger than the one before, and the AND of all of them is x. What’s the smallest possible **last** number? Here: n = 6 and x = 9.',
  trap: 'Pour in **n − 1**, not n, because the first number has the filling 0.',
  code: `def minEnd(n, x):
    rest, bit = n - 1, 1¤init
    while rest:
        if not x & bit:  # a gap¤fill
            if rest & 1:¤fill
                x |= bit¤fill
            rest >>= 1¤fill
        bit <<= 1¤full
    return x¤done`, jump: 'Next place ⏭',
  run(add) {
    const X = 9; let x = 9, rest = 5; const put = {};
    const view = i => bt([['x', X], ['new', x]], 5, (r, b) => r === 0 ? b === i ? 'now' : X >> b & 1 ? 'a' : '' : b === i ? 'now' : b in put ? 'hit' : X >> b & 1 ? 'a' : 'ghost') + row(rest ? [...rest.toString(2)] : ['✓'], { label: 'Still to pour', max: 44, cls: () => 'hit' }) + facts({ Result: x });
    add('init', 'The ones of x are fixed (blue). The other places are gaps. We pour in 6 − 1 = 5, that’s **101**.', view(), '');
    for (let i = 0; rest; i++) { if (X >> i & 1) { add('full', `The place with the value ${1 << i} already has a 1. It’s **taken**, so go on.`, view(i), ''); continue; } const b = rest & 1; if (b) x |= 1 << i; put[i] = b; rest >>= 1; add('fill', `The place with the value ${1 << i} is a **gap**. The last bit of the rest goes in: a **${b}**.`, view(i), '', { g: 1 }); }
    add('done', `Everything is poured in. The sixth number is **${x}**, after 9, 11, 13, 15 and 25. 🎉`, view(), '', { win: 1 });
    return x;
  }, expect: 27,
  quiz: [['x = 4, in binary 100. What’s the third number that contains x?', ['5', '6', '7'], 1, 'Pour 3 − 1 = 10 into the two gaps: 110 = 6. Before it come 4 and 5.'],
    ['x has three gaps. How many numbers with at most this many digits contain x?', ['8', '3', '6'], 0, 'Each gap can be 0 or 1, so there are 2³.']],
  practice: [[3315, 'Construct the Minimum Bitwise Array II', 'construct-the-minimum-bitwise-array-ii', 'Medium'], [2429, 'Minimize XOR', 'minimize-xor', 'Medium'], [3314, 'Construct the Minimum Bitwise Array I', 'construct-the-minimum-bitwise-array-i', 'Easy'], [1318, 'Minimum Flips to Make a OR b Equal to c', 'minimum-flips-to-make-a-or-b-equal-to-c', 'Medium']],
},
// ------------------------------------------------------------------ numbers made of powers of two
{
  id: 'double-and-double-again', emoji: '➗', name: 'Double, and double again', group: 'Everything is powers of two',
  signal: 'Divide or multiply without / and ·', lc: [29, 'Divide Two Integers', 'divide-two-integers', 'Medium'],
  idea: ['You have to divide without using division. You could subtract the divisor again and again, and count. But 2 billion divided by 1 would take 2 billion rounds.',
    'So subtract **large chunks**. `size << power` is the divisor, doubled `power` times, and it costs nothing. Try the largest chunk first: does it still fit? Then subtract it, and write a 1 in this place of the result. Otherwise, write a 0. So you find the result bit by bit.',
    'That’s nothing but **long division** from school, only in binary. And it’s even easier, because each digit is only 0 or 1. The same idea gives you fast powers, and jumps in trees: build each number from 1, 2, 4, 8, and so on.'],
  track: 'What’s left of the dividend, and the result.', step: '`size << power` doubles the divisor `power` times.', why: 'Every number is a sum of different powers of two.', cost: 'O(32), and not O(result).',
  problem: 'Divide two numbers without multiplying, dividing or mod. Cut off everything after the point. The result must fit into 32 bits. Here: 43 ÷ 3.',
  trap: '−2³¹ divided by −1 is 2³¹, and that doesn’t **fit** anymore. So limit the result.',
  code: `def divide(dividend, divisor):
    minus = (dividend < 0) != (divisor < 0)¤init
    rest, size = abs(dividend), abs(divisor)¤init
    result = 0¤init
    for power in reversed(range(32)):¤try
        if size << power <= rest:¤try
            rest -= size << power¤take
            result |= 1 << power¤take
    if minus:¤done
        result = -result¤done
    return min(result, 2**31 - 1)¤done`, jump: 'Next chunk ⏭',
  run(add) {
    let a = 43, r = 0; const B = 3, D = Array(5).fill('');
    const view = i => row(range(0, 4).map(k => B << 4 - k), { label: 'The chunks: 3 · 16, 3 · 8, and so on', max: 48, cls: k => 4 - k === i ? 'now' : D[k] === '1' ? 'hit' : D[k] === '0' ? 'dim' : '' }) + bt([['bits', [...D]]], 5, (_, b) => D[4 - b] === '' ? 'ghost' : D[4 - b] === '1' ? 'hit' : '') + facts({ Left: a, Result: r });
    add('init', 'We have **43**, and the divisor is 3. Which chunk is the largest one that fits?', view(-1), '');
    for (let i = 4; i >= 0; i--) { const c = B << i, o = a; if (c <= a) { a -= c; r |= 1 << i; D[4 - i] = '1'; add('take', `**${c}** fits into ${o}. ${a} is left, and the result gets a 1 with the value **${1 << i}**.`, view(i), '', { g: 1 }); } else { D[4 - i] = '0'; add('try', `**${c}** doesn’t fit into ${o}. So write a 0 here.`, view(i), '', { g: 1 }); } }
    add('done', `8 + 4 + 2 = **${r}**, and ${a} is left over. 🎉`, view(-1) + facts({ '43 ÷ 3': r }), '', { win: 1 });
    return r;
  }, expect: 14,
  quiz: [['How do you calculate `x · 10` with only shifts and plus?', ['(x << 3) + (x << 1)', '(x << 10)', '(x << 2) + (x << 5)'], 0, '10 = 8 + 2. So add 8x and 2x.'],
    ['How many multiplications do you need for x¹⁰⁰⁰ with this idea?', ['1,000', 'Only 1', 'About 20'], 2, 'Square again and again, 10 times, and multiply the ones you need.']],
  practice: [[371, 'Sum of Two Integers', 'sum-of-two-integers', 'Medium'], [50, 'Pow(x, n)', 'powx-n', 'Medium'], [67, 'Add Binary', 'add-binary', 'Easy'], [405, 'Convert a Number to Hexadecimal', 'convert-a-number-to-hexadecimal', 'Easy']],
},
{
  id: 'jump-over-the-ones', emoji: '🦘', name: 'Jump over the ones', group: 'Everything is powers of two',
  signal: 'Add or subtract powers of two until you reach 0', lc: [2571, 'Minimum Operations to Reduce an Integer to 0', 'minimum-operations-to-reduce-an-integer-to-0', 'Medium'],
  idea: ['In each step, you may add or subtract a power of two. How fast can you get to 0? The obvious way: remove the ones **one after the other**. For 7 = 111, that’s three steps.',
    'But 7 is almost 8! So add 1, and all three ones become a single one: 111 + 1 = 1000. That’s two steps instead of three. A whole row of ones **collapses** with a single plus, however long it is.',
    'Look at the lowest 1. Is it **alone**, so there’s a 0 to its left? Then subtract it. Does it have a neighbor? Then add, and the row rolls together, and maybe joins the next one. You only have to look at two bits, and it’s always the best choice.'],
  track: 'The number that’s left.', step: '`lowest = n & -n`. If there’s a 1 to its left, add, otherwise subtract.', why: 'A plus removes a whole row of ones, and leaves only a single one.', cost: 'O(log n).',
  problem: 'In one step, you may add or subtract any power of two. How many steps do you need at least until the number is 0? Here: 55.',
  trap: 'With two ones in a row, both ways cost the same. But the plus can **join** the next row, so it’s never worse.',
  code: `def minOperations(n):
    steps = 0¤init
    while n:
        lowest = n & -n  # the lowest 1¤init
        if n & (lowest << 1):  # it has a neighbor¤add
            n += lowest¤add
        else:
            n -= lowest¤sub
        steps += 1
    return steps¤done`, jump: 'Next step ⏭',
  run(add) {
    let n = 55, k = 0; const H = [[55, 55]];
    const view = (b = -1) => bt([...H, ...Array(4 - H.length).fill(['', null])], 7, (r, c) => r === H.length - 1 ? H[r][1] >> c & 1 && b !== null ? 'a' : '' : r < H.length && 1 << c === (H[r][1] & -H[r][1]) ? 'now' : '', { wide: 44, max: 38 }) + facts({ Steps: k });
    add('init', '**55** has five ones. The lowest one isn’t alone, there’s a row of three.', view(), '');
    while (n) { const low = n & -n, o = n, up = n & low << 1; n = up ? n + low : n - low; k++; H.push([n, n]); add(up ? 'add' : 'sub', up ? `The lowest 1 of ${o} has a neighbor. So **add ${low}**: the whole row collapses, and we get **${n}**.` : `The lowest 1 of ${o} is alone. So **subtract ${low}**: we get **${n}**.`, view(), '', { g: 1 }); }
    add('done', `Only **${k}** steps, and not five. 🎉`, view(null), '', { win: 1 });
    return k;
  }, expect: 3,
  quiz: [['How many steps does 31, in binary 11111, need?', ['5', '1', '2'], 2, '31 + 1 = 32, and then subtract 32.'],
    ['How many steps does 21, in binary 10101, need?', ['2', '3', '4'], 1, 'Each 1 is alone, so nothing collapses. Remove them one by one.']],
  practice: [[1404, 'Number of Steps to Reduce a Number in Binary Representation to One', 'number-of-steps-to-reduce-a-number-in-binary-representation-to-one', 'Medium'], [397, 'Integer Replacement', 'integer-replacement', 'Medium'], [2749, 'Minimum Operations to Make the Integer Zero', 'minimum-operations-to-make-the-integer-zero', 'Medium'], [1558, 'Minimum Numbers of Function Calls to Make Target Array', 'minimum-numbers-of-function-calls-to-make-target-array', 'Medium']],
},
{
  id: 'guess-how-many-steps', emoji: '🔮', name: 'Guess how many steps', group: 'Everything is powers of two',
  signal: 'Each step does two things at the same time', lc: [2749, 'Minimum Operations to Make the Integer Zero', 'minimum-operations-to-make-the-integer-zero', 'Medium'],
  idea: ['In each step, you choose a power of two, and subtract **2ⁱ + num2**. The second part disturbs you: how much of it you subtract depends on how many steps you take. And that’s exactly what you’re looking for.',
    'So simply **guess the number of steps** k! Then the disturbing part is known: k · num2. Subtract it all at once, and only one question is left: is the rest a sum of exactly k powers of two?',
    'You need at least as many as there are ones in the rest. If you need more, split one: 8 = 4 + 4. That works until everything is a 1, so up to `rest` pieces. So the answer is yes if **ones ≤ k ≤ rest**. If an unknown disturbs you, and there are only few possibilities, guess it.'],
  track: 'The rest after k steps, without the powers of two.', step: '`bit_count()` counts the ones. Is it at most k?', why: 'You can split a power of two in half, so every number of pieces between ones and rest works.', cost: 'O(60) guesses at most.',
  problem: 'In one step, choose i from 0 to 60, and subtract 2ⁱ + num2 from num1. After how many steps can num1 be 0 at the earliest? If it’s impossible, return −1. Here: num1 = 3 and num2 = −2.',
  trap: 'Don’t forget the **upper** limit: from a rest of 2, you can’t make 5 powers of two.',
  code: `def makeTheIntegerZero(num1, num2):
    for steps in range(1, 61):
        rest = num1 - steps * num2¤guess
        if rest < steps:  # too small¤guess
            return -1¤guess
        if rest.bit_count() <= steps:¤guess
            return steps¤done
    return -1`, jump: 'Next guess ⏭',
  run(add) {
    const H = []; const view = (end) => bt([0, 1, 2].map(i => H[i] ? [`k = ${i + 1}`, H[i]] : [`k = ${i + 1}`, null]), 4, (r, b) => H[r] >> b & 1 ? r === H.length - 1 ? end ? 'hit' : 'now' : 'a' : '', { wide: 74 }) + facts({ Rest: H.at(-1) ?? '–', Ones: H.length ? ones(H.at(-1)) : '–' });
    add('guess', 'We guess k, the number of steps. The rest is then 3 − k · (−2), and we need k **powers of two** for it.', view(), '');
    for (let k = 1; ; k++) { const r = 3 + 2 * k; H.push(r); const n = ones(r); add('guess', `k = **${k}**: the rest is 3 + ${2 * k} = ${r}, and that has ${s1(n, 'one')}. ${n > k ? `So we’d need at least ${n} powers. **Too many.**` : `So ${n} powers are enough, and we can split one.`}`, view(), '', { g: 1 }); if (n <= k) { add('done', `9 = 8 + 1 = 4 + 4 + 1. These are exactly three pieces, so the answer is **${k}**. 🎉`, view(1) + facts({ 'Fewest steps': k }), '', { win: 1 }); return k; } }
  }, expect: 3,
  quiz: [['Can you write 12 as a sum of exactly 5 powers of two?', ['Yes', 'No, only of 2', 'No, only of an even number'], 0, '12 has 2 ones, and 2 ≤ 5 ≤ 12. For example: 4 + 4 + 2 + 1 + 1.'],
    ['Why is it enough to try k up to about 60?', ['The problem forbids more', 'Then it takes too long', 'By then, k is larger than the number of ones'], 2, 'The rest has fewer than 60 bits, so it can’t have more than 60 ones.']],
  practice: [[2571, 'Minimum Operations to Reduce an Integer to 0', 'minimum-operations-to-reduce-an-integer-to-0', 'Medium'], [2835, 'Minimum Operations to Form Subsequence With Target Sum', 'minimum-operations-to-form-subsequence-with-target-sum', 'Hard'], [1611, 'Minimum One Bit Operations to Make Integers Zero', 'minimum-one-bit-operations-to-make-integers-zero', 'Hard'], [1558, 'Minimum Numbers of Function Calls to Make Target Array', 'minimum-numbers-of-function-calls-to-make-target-array', 'Medium']],
},
{
  id: 'change-from-the-smallest-coin', emoji: '🪙', name: 'Change from the smallest coin', group: 'Everything is powers of two',
  signal: 'All the numbers are powers of two', lc: [2835, 'Minimum Operations to Form Subsequence With Target Sum', 'minimum-operations-to-form-subsequence-with-target-sum', 'Hard'],
  idea: ['You have coins, and all of them are powers of two. You may break a coin into two halves. How often do you have to do that to pay an **exact amount**? Trying out which coins you use takes far too long.',
    'Look at the bits of the amount, from the smallest to the largest. If the bit is 1, you need a coin of this value. If you have one, great. Coins that are left over **pair up**: two 1s are as good as one 2, so carry them to the next place, for free.',
    'If you’re missing a coin, take the next larger one, and break it until it fits. Breaking a 32 into an 8 costs two steps, and an 8 and a 16 are left over for later. Working from small to large is right: small coins move up **for free**, but moving down always costs a break.'],
  track: 'How many coins there are of each value.', step: 'Two of 2ⁱ are one of 2ⁱ⁺¹: `have[place + 1] += have[place] // 2`.', why: 'Only the small coins can pay the small bits. The rest moves up without a loss.', cost: 'O(n + 31²).',
  problem: 'All the numbers are powers of two. In one step, you may replace a number x > 1 with x/2 and x/2. After how many steps does some selection have exactly the sum `target`? Here: `[1, 32, 1, 2]` and 12.',
  trap: 'It’s impossible only if the sum of all the numbers is **smaller** than the target. Otherwise, it always works.',
  code: `def minOperations(nums, target):
    if sum(nums) < target:¤init
        return -1¤init
    have = [nums.count(1 << place) for place in range(32)]¤init
    steps = 0¤init
    for place in range(31):
        if target >> place & 1:
            larger = place¤pay
            while not have[larger]:  # a larger coin¤pay
                larger += 1¤pay
            steps += larger - place¤pay
            have[larger] -= 1¤pay
            for smaller in range(place, larger):¤pay
                have[smaller] += 1¤pay
        have[place + 1] += have[place] // 2¤carry
    return steps¤done`, jump: 'Next coin ⏭',
  run(add) {
    const T = 12, H = [2, 1, 0, 0, 0, 1]; let st = 0;
    const view = (i = -1, j = -1) => bt([['pay', T], ['have', [...H].reverse().map(String)]], 6, (r, b) => b === i ? 'now' : r && b === j ? 'nb' : r === 0 && T >> b & 1 ? 'a' : r && H[b] ? '' : 'dim', { wide: 70, max: 40 }) + facts({ Steps: st });
    add('init', 'We must pay **12** = 8 + 4. We have two 1s, a 2, and a 32.', view(), '');
    for (let i = 0; i < 4; i++) { const v = 1 << i; if (T >> i & 1) { let j = i; while (!H[j]) j++; st += j - i; H[j]--; for (let b = i; b < j; b++) H[b]++; add('pay', j === i ? `We need a **${v}**, and we have one. Pay with it.` : `We need an **${v}**, but there’s none. The next larger coin is **${1 << j}**. Break it ${j - i} times, and pay with one ${v}. ${list(range(i, j - 1).reverse().map(b => `A ${1 << b}`)).replace(/ and A/, ' and a').replace('A 16', 'A 16').replace('a 8', 'an 8')} are left over.`, view(i, j === i ? -1 : j), '', { g: 1 }); }
      const c = H[i] >> 1; H[i + 1] += c; if (c) H[i] -= 2 * c; if (!(T >> i & 1)) add('carry', c ? `We don’t need a ${v}. But two ${v}s are as good as **a ${v * 2}**, so carry them on.` : `We don’t need a ${v}.`, view(i), '', { g: 1 }); }
    add('done', `Everything is paid, with **${st}** steps. 🎉`, view(), '', { win: 1 });
    return st;
  }, expect: 2,
  quiz: [['You need a 2, and your smallest coin is a 16. How often do you break?', ['8 times', '3 times', '4 times'], 1, '16 → 8 → 4 → 2.'],
    ['What’s the smallest sum that you **can’t** build from 1, 2 and 8 (each once)?', ['4', '5', '12'], 0, 'With 1 and 2, you get to 3. After that, the 4 is missing. It’s always a power of two here.']],
  practice: [[2568, 'Minimum Impossible OR', 'minimum-impossible-or', 'Medium'], [2438, 'Range Product Queries of Powers', 'range-product-queries-of-powers', 'Medium'], [2749, 'Minimum Operations to Make the Integer Zero', 'minimum-operations-to-make-the-integer-zero', 'Medium'], [1780, 'Check if Number is a Sum of Powers of Three', 'check-if-number-is-a-sum-of-powers-of-three', 'Medium']],
},
{
  id: 'the-columns-have-a-rhythm', emoji: '🥁', name: 'The columns have a rhythm', group: 'Everything is powers of two',
  signal: 'Count the ones of all the numbers from 1 to n', lc: [3007, 'Maximum Number That Sum of the Prices Is Less Than or Equal to K', 'maximum-number-that-sum-of-the-prices-is-less-than-or-equal-to-k', 'Medium'],
  idea: ['How many ones do **all the numbers from 1 to n** have together? For n = 10¹⁵, you can’t go through them. But write them below each other, and look at the columns.',
    'The last column goes 0 1 0 1. The next one goes 0 0 1 1. Then 0 0 0 0 1 1 1 1. Each column has a **fixed rhythm**: 2ⁱ zeros, then 2ⁱ ones, and again from the beginning. So you can calculate the ones: whole blocks times half their length, plus what’s left in the last block.',
    'That’s a formula for each column, so you know the count for any n immediately. And because the count only grows with n, you find the largest n with **binary search**. Counting something for all numbers up to n almost always works digit by digit.'],
  track: 'The number of ones in each column up to n.', step: 'n + 1 numbers, in blocks of 2ⁱ⁺¹, and the second half of each is ones.', why: 'When counting up, each bit switches regularly.', cost: 'O(log² k).',
  problem: 'The price of a number is the count of its ones in the places x, 2x, 3x, and so on, counted from the right. What’s the largest n so that all the numbers from 1 to n cost at most k together? Here: k = 9 and x = 1.',
  trap: 'Count the **0**, too! It has no ones, but only with it do the blocks begin in the right place. So use n + 1.',
  code: `def findMaximumNumber(k, x):
    def price(n):
        total, place = 0, x - 1¤price
        while 1 << place <= n:
            half, block = 1 << place, 2 << place¤price
            total += (n + 1) // block * half¤price
            total += max(0, (n + 1) % block - half)¤price
            place += x¤price
        return total
    low, high = 0, 1 << 60
    while low < high:¤test
        mid = (low + high + 1) // 2¤test
        if price(mid) <= k:¤test
            low = mid¤test
        else:¤test
            high = mid - 1¤test
    return low¤done`, jump: 'Next column ⏭',
  run(add) {
    const cnt = (n, i) => range(0, n).filter(v => v >> i & 1).length, C = ['', '', ''];
    const view = (n, i = -1, ok) => lab('The numbers from 0 to 7, one per column') + `<div class="grid bt" style="grid-template-columns:minmax(0,34px) repeat(8,minmax(0,34px))">${[['', ...range(0, 7)], ...[0, 1, 2].map(b => [1 << b, ...range(0, 7).map(v => v >> b & 1)])].map((r, y) => r.map((v, x) => `<div class="cell ${!x || !y ? 'hd' : x - 1 > n ? 'ghost' : y - 1 === i ? v ? 'now' : 'a' : v ? ok === undefined ? '' : ok ? 'hit' : 'bad' : 'dim'}">${v}</div>`).join('')).join('')}</div>` + facts({ 'The 1s': C[0] || '–', 'the 2s': C[1] || '–', 'the 4s': C[2] || '–' });
    add('price', 'Each row is one bit. Do you see the **rhythm**? 0 1 0 1, then 0 0 1 1, then 0 0 0 0 1 1 1 1.', view(7), '');
    let t = 0; for (let i = 0; i < 3; i++) { const h = 1 << i, w = Math.floor(7 / (2 * h)), r = Math.max(0, 7 % (2 * h) - h), c = cnt(6, i); C[i] = String(c); t += c; add('price', `Up to n = 6, there are 7 numbers. In the row ${h}, a block has the length ${2 * h}: ${w ? `${s1(w, 'whole block')} with ${s1(h, 'one')} each` : 'no whole block'}, and ${r} more in the last one. Together **${c}**.`, view(6, i), '', { g: 1 }); }
    add('test', `For n = 6, it’s 3 + 3 + 3 = **${t}**. That’s at most 9, so it’s allowed. Can we get further?`, view(6, -1, 1), '');
    [4, 4, 4].forEach((c, i) => C[i] = String(c)); add('test', 'For n = 7, it’s 4 + 4 + 4 = **12**. That’s too much.', view(7, -1, 0), '', { g: 1 });
    [3, 3, 3].forEach((c, i) => C[i] = String(c)); add('done', 'So the largest number is **6**. 🎉', view(6, -1, 1) + facts({ n: 6 }), '', { win: 1 });
    return 6;
  }, expect: 6,
  quiz: [['How many of the numbers from 0 to 15 have a 1 in the place with the value 4?', ['4', '6', '8'], 2, 'Two blocks of 8, with four ones each. In whole blocks, it’s always half.'],
    ['Why can you use **binary search** here?', ['The sum of the prices never gets smaller', 'The numbers have only 60 bits', 'Each column has a rhythm'], 0, 'If n is already too expensive, every larger one is, too.']],
  practice: [[338, 'Counting Bits', 'counting-bits', 'Easy'], [233, 'Number of Digit One', 'number-of-digit-one', 'Hard'], [3145, 'Find Products of Elements of Big Array', 'find-products-of-elements-of-big-array', 'Hard'], [2376, 'Count Special Integers', 'count-special-integers', 'Hard']],
},
{
  id: 'all-numbers-in-a-line', emoji: '🪜', name: 'All the numbers in a line', group: 'Everything is powers of two',
  signal: 'Each step changes exactly one bit', lc: [1611, 'Minimum One Bit Operations to Make Integers Zero', 'minimum-one-bit-operations-to-make-integers-zero', 'Hard'],
  idea: ['There are two moves. You may always flip the **last bit**. And you may flip the bit to the left of the **lowest 1**. How many steps do you need to get to 0? It looks like a search through a huge graph.',
    'But look closely: each number has **at most two neighbors**, because there are only two moves. And 0 has only one. So the graph is no maze at all, it’s a single long **line**! The number of steps is simply your place in this line.',
    'This line is famous: it’s the **Gray code**, where neighbors always differ in exactly one bit. The number in place i is `i ^ (i >> 1)`. Backward, from the number to its place, you XOR all of its shifts. So draw small cases: sometimes a hard problem is something well known in disguise.'],
  track: 'The XOR of n and all its shifts to the right.', step: 'Place i has the number `i ^ (i >> 1)`. Backward: XOR all the shifts.', why: 'Two moves mean two neighbors, so all the numbers are in one line.', cost: 'O(log n).',
  problem: 'You may flip the last bit. Or you may flip bit i if bit i − 1 is a 1 and everything to the right of it is 0. How many steps do you need at least from n to 0? Here: n = 6.',
  trap: 'The moves **undo** themselves, so the way there is as long as the way back. That’s why you may begin at 0.',
  code: `def minimumOneBitOperations(n):
    place = 0¤init
    while n:
        place ^= n¤shift
        n >>= 1¤shift
    return place¤done`, jump: 'Next shift ⏭',
  run(add) {
    const G = range(0, 7).map(i => i ^ i >> 1), H = []; let n = 6, p = 0;
    const view = (st, end) => lab('The line: always change just one bit') + `<div class="grid bt" style="grid-template-columns:repeat(4,minmax(0,62px))">${G.map((g, i) => `<div class="cell ${end && g === 6 ? 'hit' : g === 6 ? 'now' : end && i < 4 ? 'a' : ''}"><span>${bin(g, 3)}<small>${i}</small></span></div>`).join('')}</div>` + lab('The shifts, and their XOR') + bt([...range(0, 2).map(i => H[i] ?? ['', null]), ['XOR', st ? p : null]], 3, r => r === 3 ? end ? 'hit' : st ? 'now' : '' : r === H.length - 1 && !end ? 'a' : '', { head: 0 });
    add('init', 'Begin at 000, and take turns: flip the last bit, then the one next to the lowest 1. So **all eight numbers** are in one line. Where’s 6 = 110?', view(), '');
    while (n) { p ^= n; H.push([H.length ? `6 &gt;&gt; ${H.length}` : '6', n]); add('shift', `${H.length > 1 ? `Shift it ${s1(H.length - 1, 'time')}` : 'First 6 itself'}: ${bin(n, 3)}. The XOR so far is **${bin(p, 3)}**.`, view(1), '', { g: 1 }); n >>= 1; }
    add('done', `100 is 4, so 6 is in place **${p}**: four steps from 0. Count them in the line! 🎉`, view(1, 1) + facts({ Steps: p }), '', { win: 1 });
    return p;
  }, expect: 4,
  quiz: [['Which number is in place 5 of the line?', ['5 ^ 2 = 7', '5 | 2 = 7', '5 ^ 10 = 15'], 0, '`i ^ (i >> 1)`: 101 ^ 010 = 111.'],
    ['How many steps does 2ᵏ, a single 1 in place k, need?', ['k', '2ᵏ⁺¹ − 1', 'k²'], 1, 'All the shifts XORed give only ones: k + 1 of them.']],
  practice: [[89, 'Gray Code', 'gray-code', 'Medium'], [1238, 'Circular Permutation in Binary Representation', 'circular-permutation-in-binary-representation', 'Medium'], [3315, 'Construct the Minimum Bitwise Array II', 'construct-the-minimum-bitwise-array-ii', 'Medium'], [2571, 'Minimum Operations to Reduce an Integer to 0', 'minimum-operations-to-reduce-an-integer-to-0', 'Medium']],
},
// ------------------------------------------------------------------ a number is a set
{
  id: 'every-subset-in-turn', emoji: '🎒', name: 'Every subset in turn', group: 'A number is a set',
  signal: 'Go through all the subsets of a small set', lc: [1178, 'Number of Valid Words for Each Puzzle', 'number-of-valid-words-for-each-puzzle', 'Hard'],
  idea: ['A word fits a puzzle if all of its letters are in the puzzle, and it has the puzzle’s **first letter**. There are 100,000 words and 10,000 puzzles, so comparing each with each takes a billion steps.',
    'A word doesn’t need its order here, only its **set of letters**. That’s a number with 26 bits. So count how often each set occurs. And now turn it around: the puzzle has only 7 letters, so there are only 128 subsets. Look up each one of them!',
    'But how do you get all the subsets of a mask? With a wonderful little trick: `subset = (subset - 1) & mask`. The minus counts down, and the AND throws away everything that isn’t in the mask. So you jump from subset to subset, and you **don’t miss a single one**.'],
  track: 'How often each set of letters occurs.', step: '`subset = (subset - 1) & mask` is the next smaller subset.', why: 'It counts backward, but only in the places of the mask.', cost: 'O(words + puzzles · 2⁷).',
  problem: 'For each puzzle, count the words that contain its first letter, and that have no letters outside of it. Here, a small one: the words `abba`, `dabb`, `bbbb`, `addd`, `cabb`, and the puzzle `bad`.',
  trap: 'The loop ends at 0. If the **empty set** counts, too, you have to add it separately.',
  code: `def findNumOfValidWords(words, puzzles):
    def mask(word):
        return reduce(or_, (1 << ord(letter) - ord('a')¤init
                            for letter in set(word)))¤init
    count = Counter(map(mask, words))¤init
    answer = []
    for puzzle in puzzles:
        first, whole = mask(puzzle[0]), mask(puzzle)¤init
        subset, total = whole, 0¤init
        while subset:
            if subset & first:¤sub
                total += count[subset]¤sub
            subset = (subset - 1) & whole¤sub
        answer.append(total)¤done
    return answer¤done`, jump: 'Next subset ⏭',
  run(add) {
    const W = ['abba', 'dabb', 'bbbb', 'addd', 'cabb'], mk = w => [...new Set(w)].reduce((s, c) => s | 1 << c.charCodeAt(0) - 97, 0), M = W.map(mk), whole = mk('bad'), F = 2; let t = 0;
    const H = [['', 'd', 'c', 'b', 'a'], ...W.map((w, i) => [w, ...bin(M[i], 4)])], nm = s => [...'abcd'].filter((_, i) => s >> i & 1).join('');
    const view = (sub, hit = []) => `<div class="grid bt" style="grid-template-columns:minmax(0,72px) repeat(4,minmax(0,44px))">${[...H, ['subset', ...(sub === undefined ? ['', '', '', ''] : bin(sub, 4))]].map((r, y) => r.map((v, x) => `<div class="cell ${!x || !y ? 'hd' : y === 6 ? sub === undefined ? 'ghost' : v === '1' ? 'now' : 'dim' : hit.includes(y - 1) ? 'hit' : v === '0' ? 'dim' : ''}">${v}</div>`).join('')).join('')}</div>` + facts({ Words: t });
    add('init', 'Each word becomes a set of letters. The puzzle `bad` has the letters a, b and d, so there are only **seven** subsets that aren’t empty.', view(), '');
    for (let s = whole; s; s = s - 1 & whole) { const hit = s & F ? range(0, 4).filter(i => M[i] === s) : []; t += hit.length; add('sub', s & F ? hit.length ? `The set **{${[...nm(s)].join(', ')}}**: ${list(hit.map(i => `\`${W[i]}\``))} has exactly these letters.` : `The set **{${[...nm(s)].join(', ')}}**: no word has exactly these letters.` : `The set **{${[...nm(s)].join(', ')}}** doesn’t have the first letter b. Go on.`, view(s, hit), '', { g: 1 }); }
    add('done', `**${t}** words fit. \`cabb\` has a c, and \`addd\` has no b. 🎉`, view(), '', { win: 1 });
    return [t];
  }, expect: [3],
  quiz: [['The mask is 1010. What comes after `subset = 1010`?', ['1001', '1000', '0010'], 1, '1010 − 1 = 1001, and with & 1010, that’s 1000.'],
    ['You go through all the subsets of **all** the masks with n bits. How many steps is that?', ['4ⁿ', '2ⁿ', '3ⁿ'], 2, 'Each element is either outside, or in the mask only, or in both. That’s three possibilities.']],
  practice: [[318, 'Maximum Product of Word Lengths', 'maximum-product-of-word-lengths', 'Medium'], [1494, 'Parallel Courses II', 'parallel-courses-ii', 'Hard'], [1681, 'Minimum Incompatibility', 'minimum-incompatibility', 'Hard'], [2002, 'Maximum Product of the Length of Two Palindromic Subsequences', 'maximum-product-of-the-length-of-two-palindromic-subsequences', 'Medium']],
},
{
  id: 'pass-it-on-bit-by-bit', emoji: '📬', name: 'Pass it on, bit by bit', group: 'A number is a set',
  signal: 'For every set, the sum over all its subsets', lc: [982, 'Triples with Bitwise AND Equal To Zero', 'triples-with-bitwise-and-equal-to-zero', 'Hard'],
  idea: ['Count the triples with `a & b & c == 0`. With three loops, that’s a billion steps. It’s better to count the pairs first: how often does each value of `a & b` occur? Then c may have ones only **where the pair has none**. So for each c, you need the sum over all the subsets of a certain set.',
    'You could go through the subsets for each c. But many of them share the same ones. So calculate the sum **for all the sets at once**, and bit by bit: in each round, each set with this bit gets the number of the set without it.',
    'After the round with the first bit, each set knows the subsets that differ only there. After the second one, those that differ in the first two. At the end, it knows **all of them**, and nobody counted twice. It’s called sum over subsets, and it’s nothing but a prefix sum in many dimensions.'],
  track: 'For each set: the sum over its subsets.', step: 'Each `mask` that has the bit gets the count of `mask ^ (1 << bit)` added.', why: 'Each subset arrives in exactly one way: the bits are removed in a fixed order.', cost: 'O(n² + 16 · 2¹⁶).',
  problem: 'How many triples (i, j, k) of positions have `nums[i] & nums[j] & nums[k] == 0`? A position may occur several times. Here: `[2, 1, 3]`.',
  trap: 'The loop over the **bits** must be on the outside. The other way around, subsets are counted twice.',
  code: `def countTriplets(nums):
    size = max(nums).bit_length()
    count = [0] * (1 << size)¤pairs
    for first in nums:¤pairs
        for second in nums:¤pairs
            count[first & second] += 1¤pairs
    for bit in range(size):
        for mask in range(1 << size):¤pass
            if mask >> bit & 1:¤pass
                count[mask] += count[mask ^ (1 << bit)]¤pass
    full = (1 << size) - 1¤ask
    return sum(count[full ^ num] for num in nums)¤ask`, jump: 'Next round ⏭',
  run(add) {
    const A = [2, 1, 3], C = [0, 0, 0, 0]; for (const a of A) for (const b of A) C[a & b]++; let t = 0;
    const view = (ch = [], from = [], c = -1) => row(A, { label: 'The numbers, in binary', max: 56, names: A.map(x => bin(x, 2)), cls: i => i === c ? 'now' : '' }) + row([...C], { label: 'The sum for each set', max: 56, names: ['00', '01', '10', '11'], cls: i => ch.includes(i) ? 'hit' : from.includes(i) ? 'a' : '' }) + facts({ Triples: t });
    add('pairs', 'Nine pairs, and how often each `first & second` occurs. For example, 01 comes up **three** times.', view(), '');
    for (let b = 0; b < 2; b++) { const ch = range(0, 3).filter(s => s >> b & 1), say = ch.map(s => `${bin(s, 2)} gets the number of ${bin(s ^ 1 << b, 2)}: ${C[s]} + ${C[s ^ 1 << b]}`); ch.forEach(s => C[s] += C[s ^ 1 << b]); add('pass', `The round for the ${b ? 'left' : 'right'} bit. **${say[0]}**, and ${say[1]}.`, view(ch, ch.map(s => s ^ 1 << b)), '', { g: 1 }); }
    add('pass', `Now 11 has **${C[3]}**, so all nine pairs, because every set is a subset of it.`, view([3]), '');
    A.forEach((c, i) => { const s = 3 ^ c; t += C[s]; add('ask', `c = ${bin(c, 2)}: the pair may have ones only in **${bin(s, 2)}**. That’s ${C[s]} pairs, just look it up.`, view([s], [], i), '', { g: 1 }); });
    add('ask', `Together: **${t}** triples. 🎉`, view(), '', { win: 1 });
    return t;
  }, expect: 12,
  quiz: [['You want the sum over all the **supersets**. What changes?', ['Nothing', 'Sets without the bit get the number of the set with it', 'You need 3ⁿ steps'], 1, 'The same loops, only in the other direction.'],
    ['How many steps does this need for 20 bits?', ['About 20 million', 'About 1 million', 'About 3.5 billion'], 0, '20 · 2²⁰. The way over the subsets of each set would be 3²⁰, and that’s 3.5 billion.']],
  practice: [[3670, 'Maximum Product of Two Integers With No Common Bits', 'maximum-product-of-two-integers-with-no-common-bits', 'Medium'], [2354, 'Number of Excellent Pairs', 'number-of-excellent-pairs', 'Hard'], [1494, 'Parallel Courses II', 'parallel-courses-ii', 'Hard'], [2732, 'Find a Good Subset of the Matrix', 'find-a-good-subset-of-the-matrix', 'Hard']],
},
{
  id: 'let-the-hats-choose', emoji: '🎩', name: 'Let the hats choose', group: 'A number is a set',
  signal: 'Two groups, and one of them is small', lc: [1434, 'Number of Ways to Wear Different Hats to Each Other', 'number-of-ways-to-wear-different-hats-to-each-other', 'Hard'],
  idea: ['There are 40 hats and at most 10 people, and everybody wears a different hat that they like. In how many ways does that work? The obvious way: go from person to person, and remember **which hats are taken**. But that’s 2⁴⁰ sets.',
    'Turn it around! Go from hat to hat, and remember **who already has one**. That’s only 2¹⁰ = 1,024 sets. Each hat asks: does nobody take me, or one of the people who like me and still have no hat?',
    'Both ways count exactly the same thing, but one of them is a billion times smaller. So before you build a DP over sets, ask: **which side belongs in the mask**? It’s always the smaller one. The larger one becomes the loop.'],
  track: 'For each set of people: the number of ways in which exactly they have a hat.', step: '`served >> person & 1` asks if `person` has a hat, and `served | 1 << person` gives them one.', why: 'Each hat is decided once. Which hats are gone doesn’t matter for the later ones.', cost: 'O(40 · 2ⁿ · n) for n people.',
  problem: 'Each person has a list of hats that they like. In how many ways can everybody wear a **different** hat? Here: A likes hats 1 and 2, B likes 1, 2 and 3, and C likes only 3.',
  trap: 'Work on a **copy**. Otherwise, the same hat could go to two people in one round.',
  code: `def numberWays(hats):
    n, likes = len(hats), defaultdict(list)¤init
    for person, liked in enumerate(hats):¤init
        for hat in liked:¤init
            likes[hat].append(person)¤init
    ways = [1] + [0] * ((1 << n) - 1)¤init
    for people in likes.values():  # hat by hat
        new_ways = ways[:]  # nobody takes this one¤hat
        for served, count in enumerate(ways):¤hat
            for person in people:¤hat
                if not served >> person & 1:¤hat
                    new_ways[served | 1 << person] += count¤hat
        ways = new_ways¤hat
    return ways[-1] % (10**9 + 7)¤done`, jump: 'Next hat ⏭',
  run(add) {
    const L = { 1: [0, 1], 2: [0, 1], 3: [1, 2] }, N = ['–', 'A', 'B', 'A B', 'C', 'A C', 'B C', 'A B C']; let W = [1, 0, 0, 0, 0, 0, 0, 0];
    const view = (h, ch = [], end) => row(['A', 'B', 'C'], { label: 'Who likes the hat?', max: 56, cls: i => h && L[h].includes(i) ? 'now' : '' }) + lab('In how many ways do exactly these people have a hat?') + `<div class="grid bt" style="grid-template-columns:repeat(4,minmax(0,62px))">${W.map((w, i) => `<div class="cell ${end && i === 7 ? 'hit' : ch.includes(i) ? 'a' : w ? '' : 'dim'}"><span>${w}<small>${N[i]}</small></span></div>`).join('')}</div>` + facts({ Hat: h ?? '–' });
    add('init', 'Three people, so eight sets. At the beginning, **nobody** has a hat, and that’s one way.', view(), '');
    for (const h of [1, 2, 3]) { const n = [...W], ch = new Set(), ex = []; W.forEach((w, s) => { if (w) for (const p of L[h]) if (!(s >> p & 1)) { n[s | 1 << p] += w; ch.add(s | 1 << p); ex.push([s, p]); } }); W = n; const [s, p] = ex.at(-1); add('hat', `**Hat ${h}** asks ${list(L[h].map(x => 'ABC'[x]))}, or it stays on the shelf. ${s ? `For example, ${N[s].split(' ').join(' and ')} already ${N[s].length > 1 ? 'have' : 'has'} one, and now ${'ABC'[p]} gets this one.` : 'So A has a hat, or B has one, or nobody.'}`, view(h, [...ch]), '', { g: 1 }); }
    add('done', `All three have a hat in **${W[7]}** ways. C has hat 3, and A and B share the other two. 🎉`, view(undefined, [], 1) + facts({ Ways: W[7] }), '', { win: 1 });
    return W[7];
  }, expect: 2,
  quiz: [['There are 12 jobs and 100 workers, each does at most one. What goes into the mask?', ['The workers', 'The jobs', 'Both'], 1, '2¹² is small, and 2¹⁰⁰ is impossible.'],
    ['Why don’t we have to remember which hats are already **gone**?', ['Each hat gets its turn only once', 'The hats are all the same', 'It’s in the mask'], 0, 'After its turn, nobody asks for the hat again.']],
  practice: [[1125, 'Smallest Sufficient Team', 'smallest-sufficient-team', 'Hard'], [1879, 'Minimum XOR Sum of Two Arrays', 'minimum-xor-sum-of-two-arrays', 'Hard'], [1601, 'Maximum Number of Achievable Transfer Requests', 'maximum-number-of-achievable-transfer-requests', 'Hard'], [2172, 'Maximum AND Sum of Array', 'maximum-and-sum-of-array', 'Hard']],
},
{
  id: 'turn-the-meaning-around', emoji: '🔄', name: 'Turn the meaning around', group: 'A number is a set',
  signal: 'Flip everything, again and again', lc: [2166, 'Design Bitset', 'design-bitset', 'Medium'],
  idea: ['You have a long row of switches. Some operations change one switch, but `flip` changes **all of them**. With 100,000 switches and 100,000 calls, that’s too slow. Do you really have to touch each switch?',
    'No! Leave the switches as they are, and turn around **what they mean**. A single extra bit says: from now on, 1 means off, and 0 means on. When you read one, XOR it with this extra bit. And two flips cancel out on their own.',
    'And you keep the number of ones in a variable: after a flip, it’s simply size − ones. Now each operation needs only one step. If something changes **everything**, don’t change the data. Change the glasses through which you look at it.'],
  track: 'The switches, one bit for “turned around”, and the number of ones.', step: 'The real value is `bits[i] ^ turned`.', why: 'Flipping all is the same as reading all of them the other way around.', cost: 'O(1) for each operation, O(n) only for the text.',
  problem: 'Build a bitset with `fix(i)` (set to 1), `unfix(i)` (set to 0), `flip()`, `all()`, `one()`, `count()` and `toString()`. We test it with 5 bits.',
  trap: '`fix` may only change the counter if the bit **really was 0** before.',
  code: `class Bitset:
    def __init__(self, size):
        self.bits = [0] * size¤init
        self.turned = self.ones = 0¤init
    def put(self, i, value):
        if self.bits[i] ^ self.turned != value:¤put
            self.bits[i] ^= 1¤put
            self.ones += 1 if value else -1¤put
    def fix(self, i):¤put
        self.put(i, 1)¤put
    def unfix(self, i):¤put
        self.put(i, 0)¤put
    def flip(self):
        self.turned ^= 1¤flip
        self.ones = len(self.bits) - self.ones¤flip
    def all(self):
        return self.ones == len(self.bits)
    def one(self):
        return self.ones > 0
    def count(self):¤ask
        return self.ones¤ask
    def toString(self):¤ask
        return ''.join(str(bit ^ self.turned)¤ask
                       for bit in self.bits)¤ask`, jump: 'Next call ⏭',
  run(add) {
    const B = [0, 0, 0, 0, 0]; let T = 0, n = 0;
    const view = (i = -1, f) => row([...B], { label: 'What’s stored', max: 46, names: range(0, 4), cls: k => k === i ? 'now' : '' }) + row([T], { label: 'Turned around?', max: 46, cls: () => f ? 'now' : T ? 'nb' : '' }) + row(B.map(b => b ^ T), { label: 'What it means', max: 46, cls: k => B[k] ^ T ? 'hit' : 'dim' }) + facts({ Ones: n });
    const put = (i, v) => { const was = B[i] ^ T; if (was !== v) { B[i] ^= 1; n += v ? 1 : -1; } add('put', `\`${v ? 'fix' : 'unfix'}(${i})\`: ${was === v ? `it already means ${v}, so **nothing happens**` : `it should mean ${v}. ${T ? `Because everything is turned around, we store a **${B[i]}**` : `So we store a **${B[i]}**`}`}.`, view(i), '', { g: 1 }); };
    const flip = () => { T ^= 1; n = 5 - n; add('flip', `\`flip()\`: we don’t touch any switch, only the **one bit** in the middle. The ones are now 5 − ${5 - n} = **${n}**.`, view(-1, 1), '', { g: 1 }); };
    add('init', 'Five switches, and all of them are off.', view(), '');
    put(3, 1); put(1, 1); flip(); put(0, 0); put(4, 1); flip();
    const s = B.map(b => b ^ T).join(''); add('ask', `\`count()\` is **${n}**, and \`toString()\` is **${s}**. 🎉`, view() + facts({ Text: s }), '', { win: 1, g: 1 });
    return [n, s];
  }, expect: [3, '11010'],
  quiz: [['An array gets “add 5 to **all** the elements” again and again. What do you do?', ['Change each element', 'Build a segment tree', 'Keep one number that you add when reading'], 2, 'The same idea: one value for everybody. If you store a new x, you store x minus this number.'],
    ['`flip()` was called 7 times. What’s `turned`?', ['1', '0', '7'], 0, 'Each time, it’s XORed with 1. So only odd or even counts.']],
  practice: [[2683, 'Neighboring Bitwise XOR', 'neighboring-bitwise-xor', 'Medium'], [861, 'Score After Flipping Matrix', 'score-after-flipping-matrix', 'Medium'], [1318, 'Minimum Flips to Make a OR b Equal to c', 'minimum-flips-to-make-a-or-b-equal-to-c', 'Medium'], [1622, 'Fancy Sequence', 'fancy-sequence', 'Hard']],
},
{
  id: 'what-and-and-or-share', emoji: '🤝', name: 'What AND and OR share', group: 'A number is a set',
  signal: 'A formula with both AND and OR', lc: [2354, 'Number of Excellent Pairs', 'number-of-excellent-pairs', 'Hard'],
  idea: ['Count the pairs where `a | b` and `a & b` have at least k ones **together**. You could test each pair, but with 100,000 numbers, that’s ten billion. So the formula must become simpler.',
    'Think of sets. The OR contains everything that’s in at least one of them, and the AND everything that’s in **both**. If you add them, the common ones count twice, once in the OR and once in the AND. But that’s exactly the same as ones(a) + ones(b)!',
    'Now a and b are **separated**: each number brings only its own count of ones, and it’s between 0 and 30. So count how many numbers there are for each count, and combine the 30 counts. By the way, it’s also true for the values themselves: `a + b = (a | b) + (a & b)`.'],
  track: 'How many different numbers have 0, 1, 2, … ones.', step: 'ones(a | b) + ones(a & b) = ones(a) + ones(b).', why: 'A common 1 is in both, so it counts twice on both sides.', cost: 'O(n + 30²).',
  problem: 'Count the pairs (a, b) of numbers from the list where `a | b` and `a & b` have at least k ones together. (a, b) and (b, a) are different, but equal numbers count only once. Here: `[1, 2, 3, 1]` and k = 3.',
  trap: 'Remove the **duplicates** first. And (a, a) is a pair, too.',
  code: `def countExcellentPairs(nums, k):
    sizes = Counter(num.bit_count()¤init
                    for num in set(nums))¤init
    return sum(count1 * count2¤pair
               for size1, count1 in sizes.items()¤pair
               for size2, count2 in sizes.items()¤pair
               if size1 + size2 >= k)¤pair`, jump: 'Next pair ⏭',
  run(add) {
    const S = { 1: 2, 2: 1 }, K = 3; let t = 0;
    const view = (rows, cls, a, b) => bt([...rows, ...Array(4 - rows.length).fill(['', null])], 2, cls, { wide: 78 }) + row([2, 1], { label: 'How many numbers have this many ones?', max: 64, names: ['1 one', '2 ones'], cls: i => i + 1 === a || i + 1 === b ? 'now' : '' }) + facts({ Pairs: t });
    const base = [['1', 1], ['2', 2], ['3', 3]];
    add('init', 'The 1 is there twice, but it counts only once. So there are two numbers with **one** 1, and one number with **two**.', view(base), '');
    add('init', 'Check the rule with 1 and 3: the OR has 2 ones, and the AND has 1. Together **3**, just like 1 + 2.', view([['1', 1], ['3', 3], ['1 | 3', 3], ['1 &amp; 3', 1]], r => r > 1 ? 'hit' : r ? 'nb' : 'a'), '', { g: 1 });
    for (const [a, b] of [[1, 1], [1, 2], [2, 1], [2, 2]]) { const ok = a + b >= K, c = S[a] * S[b]; if (ok) t += c; add('pair', `One with ${s1(a, 'one')}, and one with ${s1(b, 'one')}: ${a} + ${b} = ${a + b}. ${ok ? `Enough! That’s ${S[a]} · ${S[b]} = **${c}** ${c > 1 ? 'pairs' : 'pair'}.` : `That’s less than ${K}, so **no**.`}`, view(base, r => ones(base[r]?.[1] ?? 0) === a && ones(base[r]?.[1] ?? 0) === b ? 'hit' : ones(base[r]?.[1] ?? 0) === a ? 'a' : ones(base[r]?.[1] ?? 0) === b ? 'nb' : '', a, b), '', { g: 1 }); }
    add('pair', `There are **${t}** pairs. 🎉`, view(base), '', { win: 1 });
    return t;
  }, expect: 5,
  quiz: [['a + b = 20, and a & b = 6. What’s a | b?', ['26', '14', '20'], 1, 'a + b = (a | b) + (a & b), so 20 − 6 = 14.'],
    ['What’s `a ^ b`, expressed with OR and AND?', ['(a | b) + (a & b)', '2 · (a & b)', '(a | b) − (a & b)'], 2, 'Everything that’s in at least one of them, without what’s in both.']],
  practice: [[1318, 'Minimum Flips to Make a OR b Equal to c', 'minimum-flips-to-make-a-or-b-equal-to-c', 'Medium'], [2220, 'Minimum Bit Flips to Convert Number', 'minimum-bit-flips-to-convert-number', 'Easy'], [2275, 'Largest Combination With Bitwise AND Greater Than Zero', 'largest-combination-with-bitwise-and-greater-than-zero', 'Medium'], [477, 'Total Hamming Distance', 'total-hamming-distance', 'Medium']],
},
];
const CLASSICS = [
  [[136, 'Single Number', 'single-number', 'Easy'], 'XOR everything. The pairs cancel out.'],
  [[191, 'Number of 1 Bits', 'number-of-1-bits', 'Easy'], '`n & (n - 1)` removes the lowest 1. How often does it work?'],
  [[338, 'Counting Bits', 'counting-bits', 'Easy'], 'i has as many ones as i // 2, plus its last bit.'],
  [[190, 'Reverse Bits', 'reverse-bits', 'Easy'], 'Take the last bit from the right, and push it in on the other side.'],
  [[268, 'Missing Number', 'missing-number', 'Easy'], 'XOR all the positions with all the numbers.'],
  [[371, 'Sum of Two Integers', 'sum-of-two-integers', 'Medium'], 'XOR adds without carrying, and AND << 1 is the carry.'],
  [[7, 'Reverse Integer', 'reverse-integer', 'Medium'], 'Take the last digit with % 10. Check the limit before you add it.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
