// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const pad = (arr, n) => [...arr, ...Array(n - arr.length).fill('')];
const times = c => c === 1 ? 'once' : c === 2 ? 'twice' : c + ' times';
const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------- drawing helpers (return HTML strings) ----------
// A row of cells. ptr: {name: index}. bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, ptr, bars, room = 0, max = 60, lead } = {}) {
  // lead: an invisible first cell, to line up with a row that starts one step earlier
  if (lead) return row(['', ...arr], { label, room, max, cls: i => i ? cls(i - 1) : 'none', names: names && ['', ...names], bars: bars && bars.map(([a, b, ...r]) => [a + 1, b + 1, ...r]) });
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}${ptr ? arr.map((_, i) => `<div class="ptrs">${Object.entries(ptr).filter(p => p[1] === i).map(p => `<i class="p-${p[0]}">${p[0]}</i>`).join('')}</div>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

// The memory panel. hit: the key we found, miss: a key that isn't there, put: the key we just wrote.
const chips = (pairs, { hit, miss, put } = {}) => `<div class="chips">${pairs.map(([k, v]) => `<span class="chip ${k === put ? 'put' : k === hit ? 'got' : ''}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${miss === undefined ? '' : `<span class="chip miss"><b>${num(miss)}</b><i>not there</i></span>`}${pairs.length || miss !== undefined ? '' : '<em>Empty so far</em>'}</div>`;
const panel = (title, html) => `<p>🧠 ${title}</p>${html}`;

const LESSONS = [
// ------------------------------------------------------------------ prefix sums + a hash map
{
  id: 'prefix-map', emoji: '🥾', name: 'Prefix sums meet a hash map', group: 'Prefix sums + a hash map',
  signal: 'Count subarrays with an exact sum, negatives allowed', lc: [560, 'Subarray Sum Equals K', 'subarray-sum-equals-k', 'Medium'],
  idea: ['Keep a running total as you walk. The sum of any stretch is **the total at its end minus the total just before it began**, so you never add up a stretch number by number.',
    'Now turn the question around. Standing at the current total, which earlier total would make the stretch in between sum to `k`? It has to be `total - k`. A hash map tells you at once how often you’ve had that total, and each time is a different starting point.',
    'Begin with `0 → 1` in the map. It stands for the spot before the first number, so stretches that start at index 0 get counted too.'],
  store: 'How many times each running total has come up.', look: '`total - k`', why: '`now − before = k` is the same as `before = now − k`.', cost: 'O(n) time and O(n) space, instead of O(n²) time.',
  problem: 'Return how many contiguous subarrays sum to exactly `k`. Here: `nums = [1,-1,3,1,2,-3]`, `k = 3`.',
  trap: 'Look up first, then store. If `k` is 0 and you store first, the current total matches itself and you count an empty stretch.',
  code: `def subarraySum(nums, k):
    sums_seen = {0: 1}¤init
    total = count = 0
    for num in nums:
        total += num¤add
        count += sums_seen.get(total - k, 0)¤look
        sums_seen[total] = sums_seen.get(total, 0) + 1¤put
    return count¤done`,
  run(add) {
    const a = [1, -1, 3, 1, 2, -3], k = 3, seen = new Map([[0, 1]]), tot = [0]; let total = 0, count = 0;
    const m = o => panel('The map: running total → times seen', chips([...seen], o));
    const view = (i, from = []) => row(a.map(num), { lead: 1, label: 'nums', cls: j => j === i ? 'now' : '', bars: from.map(p => [p, i, 'hit', '= 3']), room: 2 }) +
      row(pad(tot.map(num), 7), { label: 'Running totals', names: ['start', ...range(0, 5)], cls: p => p >= tot.length ? 'ghost' : from.includes(p) ? 'hit' : p === i + 1 ? 'edge' : '' }) + facts({ 'Stretches found': count });
    add('init', 'Before the first number, the total is 0. Write that down: **0, seen once**.', view(-1), m({ put: 0 }));
    a.forEach((x, i) => {
      total += x; tot.push(total);
      add('add', `Step onto ${num(x)}. The running total is now **${total}**.`, view(i), m(), { g: 1 });
      const need = total - k, c = seen.get(need) || 0, from = range(0, i).filter(p => tot[p] === need); count += c;
      add('look', c ? `A stretch of 3 that ends here must start right after a total of ${total} − 3 = **${num(need)}**. The map has seen that ${times(c)}: **+${c}**.`
        : `A stretch of 3 that ends here would need an earlier total of ${total} − 3 = **${num(need)}**. The map doesn’t have it.`, view(i, from), m(c ? { hit: need } : { miss: need }));
      seen.set(total, (seen.get(total) || 0) + 1);
      add('put', `Write down the total ${total} for later${seen.get(total) > 1 ? `. That’s ${times(seen.get(total))} now` : ''}.`, view(i), m({ put: total }));
    });
    add('done', `**${count}** stretches sum to 3, and we walked through the array just once. 🎉`, view(9), m(), { win: 1 });
    return count;
  }, expect: 6,
  quiz: [['Why can’t a sliding window solve this?', ['It can, once the array is sorted', 'Windows only work when `k` is positive', 'A longer window can have a smaller sum here'], 2, 'With negative numbers, you can’t tell whether to grow or shrink the window. If every number is positive, a window works fine.'],
    ['The map says `total - k` was seen 3 times. What does that tell you?', ['Three stretches that end here sum to `k`', 'Three stretches that start here sum to `k`', 'There are three stretches in total so far'], 0, 'Each earlier spot with that total is a different start, and all three stretches end at the current number.']],
  practice: [[930, 'Binary Subarrays With Sum', 'binary-subarrays-with-sum', 'Medium'], [1248, 'Count Number of Nice Subarrays', 'count-number-of-nice-subarrays', 'Medium'], [437, 'Path Sum III', 'path-sum-iii', 'Medium']],
},
{
  id: 'first-sighting', emoji: '📏', name: 'Keep the first sighting', group: 'Prefix sums + a hash map',
  signal: 'Longest subarray that balances out, or has an exact sum', lc: [525, 'Contiguous Array', 'contiguous-array', 'Medium'],
  idea: ['Turn balance into a sum. Count every 1 as +1 and every 0 as −1. A stretch with equally many of each now sums to 0.',
    'If the running total is the same at two places, everything between them canceled out. So when a total comes up again, measure the distance back to where you had it before.',
    'You want the **longest** stretch, so remember only the **first** index of each total and never overwrite it. Counting asks “how many times?”, but longest asks “how early?”.'],
  store: 'The first index where each running total appeared.', look: 'The current running total.', why: 'Equal totals at two places mean everything in between sums to 0.', cost: 'O(n) time and O(n) space.',
  problem: 'Return the length of the longest contiguous subarray with as many 0s as 1s. Here: `nums = [0,1,1,1,1,0,0]`.',
  trap: 'Start the map with `0 → -1`, not `0 → 0`. A stretch from index 0 to `i` is `i + 1` long, and `i − (−1)` gives exactly that.',
  code: `def findMaxLength(nums):
    first_index = {0: -1}¤init
    total = best = 0
    for i, num in enumerate(nums):
        total += 1 if num == 1 else -1¤add
        if total in first_index:
            best = max(best, i - first_index[total])¤hit
        else:
            first_index[total] = i¤put
    return best¤done`,
  run(add) {
    const a = [0, 1, 1, 1, 1, 0, 0], first = new Map([[0, -1]]), tot = [0]; let total = 0, best = 0, at;
    const m = o => panel('The map: running total → first index', chips([...first], o));
    const view = (i, s) => row(a, { lead: 1, label: 'nums', names: range(0, 6), cls: j => j === i ? 'now' : '', bars: s ? [[s[0], s[1], 'hit', `${s[1] - s[0] + 1} long`]] : [], room: 1 }) +
      row(pad(tot.map(num), 8), { label: 'Running totals: a 1 adds 1, a 0 takes 1 away', names: ['−1', ...range(0, 6)], cls: p => p >= tot.length ? 'ghost' : s && p === s[0] ? 'hit' : p === i + 1 ? 'edge' : '' }) + facts({ 'Longest so far': best });
    add('init', 'Before the first number the total is 0. Pretend that happened at index −1, and write it down.', view(-1), m({ put: 0 }));
    a.forEach((x, i) => {
      total += x ? 1 : -1; tot.push(total);
      add('add', `A ${x} counts as ${x ? '+1' : '−1'}. The running total is now **${num(total)}**.`, view(i), m(), { g: 1 });
      if (first.has(total)) {
        const f = first.get(total), len = i - f, more = len > best; if (more) { best = len; at = [f + 1, i]; }
        add('hit', `We’ve had ${num(total)} before, first at index ${num(f)}. Everything since then canceled out: ${i} − ${f < 0 ? '(−1)' : f} = **${len}**${more ? ', a new best' : ''}.`, view(i, [f + 1, i]), m({ hit: total }));
      } else { first.set(total, i); add('put', `A total of ${num(total)} is new. Remember where it first appeared: index ${i}.`, view(i), m({ put: total })); }
    });
    add('done', `The longest balanced stretch is **${best}** long, from index ${at[0]} to ${at[1]}. 🎉`, view(9, at), m(), { win: 1 });
    return best;
  }, expect: 4,
  quiz: [['A total comes up a second time. Why not store its new index?', ['A later start can only make the stretch shorter', 'The map can’t hold the same total twice', 'The same stretch would then be counted twice'], 0, 'To make `i - start` as big as possible, you want the earliest start.'],
    ['You need the longest subarray that sums to exactly `k`. What do you look up?', ['`first_index[total]`', '`first_index[total + k]`', '`first_index[total - k]`'], 2, 'It’s the same lookup as when you count, but the map holds first indexes. That solves LC 325.']],
  practice: [[697, 'Degree of an Array', 'degree-of-an-array', 'Easy'], [1124, 'Longest Well-Performing Interval', 'longest-well-performing-interval', 'Medium'], [325, 'Maximum Size Subarray Sum Equals k', 'maximum-size-subarray-sum-equals-k', 'Medium', 1]],
},
{
  id: 'remainders', emoji: '🍕', name: 'Match the remainders', group: 'Prefix sums + a hash map',
  signal: 'A sum that must be divisible by k', lc: [974, 'Subarray Sums Divisible by K', 'subarray-sums-divisible-by-k', 'Medium'],
  idea: ['When a sum has to be divisible by `k`, the exact running total no longer matters. Only its **remainder** does. If two totals leave the same remainder, their difference is a multiple of `k`.',
    'So the map shrinks to `k` little boxes, one per remainder. At each step, every earlier total in the same box is the start of a stretch that divides evenly.',
    'This is how you bend the prefix trick to new problems: work out **what has to match at both ends**, and use that as the key.'],
  store: 'How many running totals left each remainder.', look: 'The box for the current remainder.', why: 'If `a % k == b % k`, then `a − b` is a multiple of `k`.', cost: 'O(n + k) time and O(k) space.',
  problem: 'Return how many contiguous subarrays have a sum divisible by `k`. Here: `nums = [4,5,0,-2,-3,1]`, `k = 5`.',
  trap: 'In Java, C++ and JavaScript, `-3 % 5` is `-3`, which has no box. Use `((total % k) + k) % k`. Python’s `%` is already fine.',
  code: `def subarraysDivByK(nums, k):
    remainder_count = [0] * k
    remainder_count[0] = 1¤init
    total = count = 0
    for num in nums:
        total += num¤mod
        remainder = total % k¤mod
        count += remainder_count[remainder]¤look
        remainder_count[remainder] += 1¤put
    return count¤done`,
  run(add) {
    const a = [4, 5, 0, -2, -3, 1], k = 5, box = [1, 0, 0, 0, 0], tot = [0]; let total = 0, count = 0;
    const m = (r, c) => panel('Five boxes: remainder → totals inside', `<div class="chips">${box.map((v, j) => `<span class="chip g${j} ${j === r ? c : ''}"><b>${j}</b><i>${v}</i></span>`).join('')}</div>`);
    const view = (i, from = []) => row(a.map(num), { lead: 1, label: 'nums', cls: j => j === i ? 'now' : '', bars: from.map(p => [p, i, 'hit', '÷ 5']), room: 3 }) +
      row(pad(tot, 7), { label: 'Running totals, and what’s left after dividing by 5', cls: p => p >= tot.length ? 'ghost' : p === i + 1 ? 'edge' : '' }) +
      row(pad(tot.map(t => t % 5), 7), { cls: p => p >= tot.length ? 'ghost' : 'g' + tot[p] % 5 + (from.includes(p) ? ' ring' : '') }) + facts({ 'Stretches found': count });
    add('init', 'Five boxes, one per remainder. The starting total 0 leaves remainder 0, so box 0 already holds one.', view(-1), m(0, 'put'));
    a.forEach((x, i) => {
      total += x; tot.push(total); const r = total % k;
      add('mod', `Add ${num(x)}: the total is ${total}. Divided by 5, that leaves **${r}**.`, view(i), m(), { g: 1 });
      const c = box[r], from = range(0, i).filter(p => tot[p] % k === r); count += c;
      add('look', c ? `Box ${r} already holds ${s1(c, 'earlier total')}. Each one starts a stretch that divides by 5: **+${c}**.` : `Box ${r} is empty, so no stretch ending here divides by 5.`, view(i, from), m(r, c ? 'got' : 'miss'));
      box[r]++; add('put', `Drop this total into box ${r}.`, view(i), m(r, 'put'));
    });
    add('done', `**${count}** stretches divide evenly by 5. 🎉`, view(9), m(), { win: 1 });
    return count;
  }, expect: 7,
  quiz: [['At the end, box 4 holds 4 totals. How many subarrays does that box give you?', ['4', '6', '16'], 1, 'Any two of them mark the two ends of a stretch, and 4 × 3 / 2 = 6. You can even count everything this way at the end.'],
    ['LC 523 also wants the subarray to have at least 2 numbers. What do you store for each remainder?', ['Its first index', 'Its latest index', 'How often it came up'], 0, 'Then check that `i - first` is at least 2. Keeping the earliest index gives you the best chance.']],
  practice: [[523, 'Continuous Subarray Sum', 'continuous-subarray-sum', 'Medium'], [1010, 'Pairs of Songs With Total Durations Divisible by 60', 'pairs-of-songs-with-total-durations-divisible-by-60', 'Medium'], [1590, 'Make Sum Divisible by P', 'make-sum-divisible-by-p', 'Medium'], [2845, 'Count of Interesting Subarrays', 'count-of-interesting-subarrays', 'Medium']],
},
{
  id: 'switches', emoji: '🎚️', name: 'Pack the state into bits', group: 'Prefix sums + a hash map',
  signal: 'Even or odd counts of several things at once', lc: [1371, 'Find the Longest Substring Containing Vowels in Even Counts', 'find-the-longest-substring-containing-vowels-in-even-counts', 'Medium'],
  idea: ['Tracking five vowels sounds like five running totals. But you only care whether each count is **even or odd**, and that’s one bit each. All five fit into one small number.',
    'Reading a vowel flips its switch: `odd_vowels ^= 1 << i`. If the switches look the same at two places, every vowel in between appeared an even number of times.',
    'After that it’s the longest-stretch trick again: remember the first index of each switch pattern, and measure back to it.'],
  store: 'The first index of each switch pattern.', look: 'The current pattern.', why: 'Same switches at both ends means each one was flipped an even number of times in between.', cost: 'O(n) time. There are only 2⁵ = 32 patterns, so O(1) space.',
  problem: 'Return the length of the longest substring in which a, e, i, o and u each appear an even number of times (zero counts). Here: `s = "icecream"`.',
  trap: 'Consonants don’t flip a switch, but you still have to check the map there. Skip them and you lose length.',
  code: `def findTheLongestSubstring(s):
    first_index = {0: -1}¤init
    odd_vowels = best = 0
    for i, letter in enumerate(s):
        if letter in "aeiou":¤skip
            odd_vowels ^= 1 << "aeiou".index(letter)¤flip
        if odd_vowels in first_index:
            best = max(best, i - first_index[odd_vowels])¤hit
        else:
            first_index[odd_vowels] = i¤put
    return best¤done`,
  run(add) {
    const s = [...'icecream'], V = [...'aeiou'], first = new Map([['all even', -1]]); let mask = 0, best = 0, at;
    const name = () => V.filter((_, b) => mask >> b & 1).join(' + ') || 'all even', m = o => panel('The map: vowels that are odd → first index', chips([...first], o));
    const view = (i, r, flip) => row(s, { names: range(0, 7), cls: j => j === i ? 'now' : '', bars: r ? [[r[0], r[1], 'hit', r[1] > r[0] ? `${r[1] - r[0] + 1} long` : 1]] : [], room: 1 }) +
      `<div class="switches">${V.map((v, b) => `<div class="${mask >> b & 1 ? 'on' : ''} ${v === flip ? 'flip' : ''}"><b>${v}</b><span></span><small>${mask >> b & 1 ? 'odd' : 'even'}</small></div>`).join('')}</div>` + facts({ 'Longest so far': best });
    add('init', 'All five switches are off, because every count is 0, and 0 is even. Write that down at index −1.', view(-1), m({ put: 'all even' }));
    s.forEach((ch, i) => {
      const b = V.indexOf(ch);
      if (b >= 0) { mask ^= 1 << b; add('flip', `**${ch}** is a vowel, so flip its switch ${mask >> b & 1 ? 'on: its count is now odd' : 'off: its count is even again'}.`, view(i, 0, ch), m(), { g: 1 }); }
      else add('skip', `**${ch}** isn’t a vowel, so no switch moves. We still check the map.`, view(i), m(), { g: 1 });
      const key = name();
      if (first.has(key)) {
        const f = first.get(key), len = i - f, more = len > best; if (more) { best = len; at = [f + 1, i]; }
        add('hit', `This pattern (${key === 'all even' ? key : key + ' odd'}) first appeared at index ${num(f)}. Every vowel since then came in pairs: **${len}** long${more ? ', a new best' : ''}.`, view(i, [f + 1, i]), m({ hit: key }));
      } else { first.set(key, i); add('put', `This pattern (${key} odd) is new. Remember index ${i}.`, view(i), m({ put: key })); }
    });
    add('done', `The longest one is **${s.slice(at[0], at[1] + 1).join('')}**, with length ${best}: two e’s and no other vowels. 🎉`, view(9, at), m(), { win: 1 });
    return best;
  }, expect: 5,
  quiz: [['LC 1915 allows **at most one** letter with an odd count. What else do you look up?', ['Only the pattern where all are even', 'The same pattern, but one letter earlier', 'Every pattern one switch away from yours'], 2, 'The same pattern means all even. One switch different means exactly one odd letter. With 10 letters that’s 11 lookups.'],
    ['Why is XOR the right tool?', ['It’s faster than adding two numbers', 'Flipping a bit twice puts it back', 'It counts how many letters are odd'], 1, 'That’s exactly how even and odd behave: two more of the same letter change nothing.']],
  practice: [[1442, 'Count Triplets That Can Form Two Arrays of Equal XOR', 'count-triplets-that-can-form-two-arrays-of-equal-xor', 'Medium'], [2588, 'Count the Number of Beautiful Subarrays', 'count-the-number-of-beautiful-subarrays', 'Medium'], [1915, 'Number of Wonderful Substrings', 'number-of-wonderful-substrings', 'Medium'], [1542, 'Find Longest Awesome Substring', 'find-longest-awesome-substring', 'Hard']],
},
// ------------------------------------------------------------------ choose a clever key
{
  id: 'same-key', emoji: '🔑', name: 'Invent the right key', group: 'Choose a clever key',
  signal: 'Things that count as “the same” after some change', lc: [1072, 'Flip Columns For Maximum Number of Equal Rows', 'flip-columns-for-maximum-number-of-equal-rows', 'Medium'],
  idea: ['You’ve done this once already: Group Anagrams sorts the letters, so different words end up with the **same key**. The real skill is inventing a key that comes out equal exactly when two things count as the same.',
    'Here, which rows can become all-equal together? Flipping columns makes a row uniform only if the row matches the flip pattern or is its exact opposite. So two rows belong together when they’re **identical or opposite**.',
    'To make opposites look identical, flip every row that starts with 1, then count equal keys. Other handy keys: letter counts, gaps between neighbors, a fraction in lowest terms, and `r − c` or `r + c` for diagonals.'],
  store: 'How many rows share each key.', look: 'This row’s key: the row itself, flipped if it starts with 1.', why: 'Two rows get the same key exactly when they’re identical or opposite.', cost: 'O(rows × columns) time and space.',
  problem: 'You may pick any columns and flip every bit in them. What is the largest number of rows that can end up all 0s or all 1s? Here: five rows of four bits.',
  trap: 'Python lists can’t be dictionary keys, because they can change. Use a tuple or a string.',
  code: `def maxEqualRowsAfterFlips(matrix):
    count = {}¤init
    for row in matrix:
        pattern = tuple(bit ^ row[0] for bit in row)¤key
        count[pattern] = count.get(pattern, 0) + 1¤put
    return max(count.values())¤done`, jump: 'Next row ⏭',
  run(add) {
    const M = [[0, 1, 1, 0], [1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 0]], seen = new Map(), keys = [];
    const m = o => panel('The map: key → rows that have it', chips([...seen], o));
    const cell = (b, c) => `<div class="cell ${b === '' ? 'ghost' : b ? c : 'zero'}">${b}</div>`;
    const view = r => `<div class="pairs"><p>Row</p><p>Key</p>${M.map((w, i) => `<div class="four ${i === r ? 'on' : ''}">${w.map(b => cell(b, 'one')).join('')}</div><span>→</span><div class="four">${(keys[i] || ['', '', '', '']).map(b => cell(b, 'g' + [...seen.keys(), keys[r]?.join('')].indexOf(keys[i]?.join('')))).join('')}</div>`).join('')}</div>`;
    add('init', 'Two rows can become uniform together if they’re identical or exact opposites. Let’s give both cases the same key.', view(-1), m());
    M.forEach((w, r) => {
      const k = w.map(b => b ^ w[0]), t = k.join(''); keys.push(k);
      add('key', w[0] ? `Row ${r} starts with 1, so flip the whole row: ${w.join('')} becomes **${t}**.` : `Row ${r} starts with 0, so its key is the row itself: **${t}**.`, view(r), m(), { g: 1 });
      seen.set(t, (seen.get(t) || 0) + 1);
      add('put', `${t} has now come up **${times(seen.get(t))}**.`, view(r), m({ put: t }));
    });
    const best = Math.max(...seen.values());
    add('done', `**${best}** rows share the key 0110. Flip the two middle columns, and those rows become all 0s or all 1s. 🎉`,
      `<p class="lab">After flipping the two middle columns</p>` + grid(M.map(w => w.map((b, j) => b ^ (j === 1 || j === 2 ? 1 : 0))), (i, j) => [0, 1, 3].includes(i) ? 'hit' : 'dim', 46), m({ hit: '0110' }), { win: 1 });
    return best;
  }, expect: 3,
  quiz: [['A 4 × 8 and a 3 × 6 rectangle count as the same shape (LC 2001). What’s a safe key?', ['Width and height, divided by their gcd', 'Width ÷ height, rounded to two decimals', 'The area together with the perimeter'], 0, 'Dividing by the greatest common divisor turns both into (1, 2). Rounding can make two different shapes look equal.'],
    ['`abc`, `bcd` and `xyz` are shifts of each other (LC 249). Which key groups them?', ['The sorted letters', 'The first letter', 'The gaps between neighbors'], 2, 'All three have the gaps (1, 1). Take each gap modulo 26, so `yza` matches too.']],
  practice: [[2352, 'Equal Row and Column Pairs', 'equal-row-and-column-pairs', 'Medium'], [2001, 'Number of Pairs of Interchangeable Rectangles', 'number-of-pairs-of-interchangeable-rectangles', 'Medium'], [249, 'Group Shifted Strings', 'group-shifted-strings', 'Medium', 1], [652, 'Find Duplicate Subtrees', 'find-duplicate-subtrees', 'Medium'], [149, 'Max Points on a Line', 'max-points-on-a-line', 'Hard']],
},
{
  id: 'rearrange', emoji: '⚖️', name: 'Separate i from j', group: 'Choose a clever key',
  signal: 'Count pairs where a formula mixes i and j', lc: [1814, 'Count Nice Pairs in an Array', 'count-nice-pairs-in-an-array', 'Medium'],
  idea: ['When a condition mixes `i` and `j`, it looks like you have to test every pair. Do some algebra first: move everything about `i` to one side and everything about `j` to the other.',
    'For this problem, `x + rev(y) = y + rev(x)` becomes `x − rev(x) = y − rev(y)`. Both sides are now the **same formula**. Each number gets one value of its own, and a good pair is simply two equal values.',
    'If the two sides come out as different formulas, that’s fine too: store one side and look up the other.'],
  store: 'How many earlier numbers had each value of `x − rev(x)`.', look: 'This number’s own value.', why: 'After the algebra, each side depends on one number only, so you compute it once per number.', cost: 'O(n) time and space, since each number has at most 10 digits.',
  problem: '`rev(x)` reverses the digits, so `rev(120)` is 21. Count the pairs where `x + rev(y) = y + rev(x)`. Here: `nums = [13,10,35,24,76]`.',
  trap: 'There can be billions of pairs. LeetCode wants the count modulo 10⁹ + 7, and Java or C++ needs a `long` to hold it until then.',
  code: `def countNicePairs(nums):
    key_count = {}¤init
    pairs = 0
    for num in nums:
        flipped = int(str(num)[::-1])¤key
        key = num - flipped¤key
        pairs += key_count.get(key, 0)¤look
        key_count[key] = key_count.get(key, 0) + 1¤put
    return pairs % (10**9 + 7)¤done`,
  run(add) {
    const a = [13, 10, 35, 24, 76], rev = x => +[...String(x)].reverse().join(''), seen = new Map(), keys = []; let pairs = 0;
    const m = o => panel('The map: x − rev(x) → times seen', chips([...seen], o));
    const view = (i, same = []) => `<div class="eq"><p>x + rev(y) = y + rev(x)</p><p class="on">x − rev(x) = y − rev(y)</p></div>` + row(a, { label: 'nums', cls: j => j === i ? 'now' : same.includes(j) ? 'hit' : '' }) +
      row(pad(keys.map(num), 5), { label: 'x − rev(x)', cls: j => j >= keys.length ? 'ghost' : same.includes(j) ? 'hit' : j === i ? 'edge' : '' }) + facts({ 'Pairs so far': pairs });
    add('init', 'Subtract `rev(x)` and `rev(y)` from both sides. Now each side is about one number only.', view(-1), m());
    a.forEach((x, i) => {
      const k = x - rev(x); keys.push(k);
      add('key', `${x} − ${rev(x)} = **${num(k)}**.`, view(i), m(), { g: 1 });
      const c = seen.get(k) || 0, same = range(0, i - 1).filter(j => keys[j] === k); pairs += c;
      add('look', c ? `${num(k)} has come up ${times(c)} before, so ${x} makes ${s1(c, 'new pair')}: **+${c}**.` : `Nobody before had ${num(k)}, so no pairs yet.`, view(i, same), m(c ? { hit: k } : { miss: k }));
      seen.set(k, c + 1); add('put', `Write down ${num(k)}, now seen ${times(c + 1)}.`, view(i), m({ put: k }));
    });
    add('done', `**${pairs}** pairs: three among 13, 35 and 24, and one from 10 and 76. 🎉`, view(9), m(), { win: 1 });
    return pairs;
  }, expect: 4,
  quiz: [['LC 2364 counts pairs where `j - i` is **not** equal to `nums[j] - nums[i]`. What’s the easy way?', ['Sort by `nums[i]`, then use two pointers from both ends', 'Count the equal pairs, and subtract them from all pairs', 'Store `nums[i] + i`, and look up what differs'], 1, 'Equal pairs share the same `nums[i] - i`, so a map counts them. There are n(n − 1) / 2 pairs in all.'],
    ['LC 1014 maximizes `v[i] + v[j] + i - j` with i before j. What do you remember as you walk?', ['The largest `v[i] + i` so far', 'The largest `v[i] - i` so far', 'The index of the largest `v[i]`'], 0, 'Split it into `(v[i] + i) + (v[j] - j)`. For each j, the best partner is the largest left part so far.']],
  practice: [[1512, 'Number of Good Pairs', 'number-of-good-pairs', 'Easy'], [2364, 'Count Number of Bad Pairs', 'count-number-of-bad-pairs', 'Medium'], [1014, 'Best Sightseeing Pair', 'best-sightseeing-pair', 'Medium'], [1499, 'Max Value of Equation', 'max-value-of-equation', 'Hard']],
},
{
  id: 'meet-in-middle', emoji: '🤝', name: 'Meet in the middle', group: 'Choose a clever key',
  signal: 'Four or more choices that must hit one target', lc: [454, '4Sum II', '4sum-ii', 'Medium'],
  idea: ['Four nested loops take O(n⁴). But `a + b + c + d = 0` is the same as `a + b = −(c + d)`: two halves that have to meet in the middle.',
    'Write down every sum `a + b` and how many ways there are to make it. Then for every `c + d`, look up its opposite. Each half costs only O(n²).',
    'This works whenever your choices split into two halves that **don’t affect each other**. With 40 items to take or leave, two lists of 2²⁰ are easy, while 2⁴⁰ is hopeless.'],
  store: 'How many ways there are to make each sum `a + b`.', look: '`-(c + d)`', why: 'The halves are independent, so any left half goes with any right half that matches.', cost: 'O(n²) time and space, instead of O(n⁴) time.',
  problem: 'Given four lists of the same length, count the ways to pick one number from each so that they add up to 0. Here: `A = [1,2]`, `B = [-2,-1]`, `C = [-1,1]`, `D = [1,2]`.',
  trap: 'Split evenly. One list against three still costs O(n³), because the bigger half sets the pace.',
  code: `def fourSumCount(A, B, C, D):
    pair_sums = {}¤init
    for a in A:
        for b in B:
            pair_sums[a + b] = pair_sums.get(a + b, 0) + 1¤put
    count = 0
    for c in C:
        for d in D:
            count += pair_sums.get(-(c + d), 0)¤look
    return count¤done`, jump: 'Next sum ⏭',
  run(add) {
    const A = [1, 2], B = [-2, -1], C = [-1, 1], D = [1, 2], half = new Map(), S = {}, T = {}; let count = 0;
    const m = o => panel('The map: a + b → ways to make it', chips([...half], o));
    const table = (name, R, K, cells, at, c) => `<div><p class="lab">${name}</p><div class="grid" style="grid-template-columns:repeat(3,minmax(0,54px))"><div></div>${K.map(v => `<div class="cell head">${num(v)}</div>`).join('')}${R.map((v, i) => `<div class="cell head">${num(v)}</div>` + K.map((_, j) => { const s = cells[i + '' + j]; return `<div class="cell ${s === undefined ? 'ghost' : at === i + '' + j ? c : ''}">${s === undefined ? '' : num(s)}</div>`; }).join('')).join('')}</div></div>`;
    const view = (l, r, c = 'now') => `<div class="sides">${table('A + B', A, B, S, l, c)}${table('C + D', C, D, T, r, c)}</div>` + facts({ 'Ways so far': count });
    add('init', 'Split the four lists into two halves: A with B, and C with D.', view(), m());
    A.forEach((a, i) => B.forEach((b, j) => {
      const s = a + b; S[i + '' + j] = s; half.set(s, (half.get(s) || 0) + 1);
      add('put', `${a} + (${num(b)}) = **${num(s)}**. Write it down: ${half.get(s) === 1 ? 'one way' : half.get(s) + ' ways'} to make it.`, view(i + '' + j), m({ put: s }), { g: 1 });
    }));
    C.forEach((c, i) => D.forEach((d, j) => {
      const s = c + d, need = s ? -s : 0, w = half.get(need) || 0; T[i + '' + j] = s; count += w;
      add('look', `${c < 0 ? `(${num(c)})` : c} + ${d} = ${num(s)}, so the other half must be **${num(need)}**. ${w ? `There ${w === 1 ? 'is 1 way' : `are ${w} ways`} to make that: **+${w}**.` : 'There’s no way to make that.'}`, view(undefined, i + '' + j, w ? 'hit' : 'bad'), m(w ? { hit: need } : { miss: need }), { g: 1 });
    }));
    add('done', `**${count}** ways in total, from 4 + 4 sums instead of 16 combinations. 🎉`, view(), m(), { win: 1 });
    return count;
  }, expect: 3,
  quiz: [['There are six lists instead of four. What’s the cost with the best split?', ['O(n²)', 'O(n³)', 'O(n⁵)'], 1, 'Three lists on each side, so each half has n³ sums.'],
    ['Why doesn’t this work directly for 4Sum (LC 18), which picks four spots from one array?', ['The numbers can be negative', 'The target isn’t always 0', 'Both halves could pick the same element'], 2, 'There the halves aren’t independent, and you’d find the same answer several times. Sorting plus two pointers is the usual way.']],
  practice: [[1726, 'Tuple with Same Product', 'tuple-with-same-product', 'Medium'], [18, '4Sum', '4sum', 'Medium'], [1755, 'Closest Subsequence Sum', 'closest-subsequence-sum', 'Hard'], [2035, 'Partition Array Into Two Arrays to Minimize Sum Difference', 'partition-array-into-two-arrays-to-minimize-sum-difference', 'Hard'], [956, 'Tallest Billboard', 'tallest-billboard', 'Hard']],
},
{
  id: 'buckets', emoji: '🪣', name: 'Buckets for near matches', group: 'Choose a clever key',
  signal: 'Values that are close to each other, not equal', lc: [220, 'Contains Duplicate III', 'contains-duplicate-iii', 'Hard'],
  idea: ['A hash map finds **equal** values, but sometimes you need values that are merely close. So make closeness into equality: drop numbers into buckets of width `t + 1`, using `num // (t + 1)` as the key.',
    'Two numbers in the same bucket are at most `t` apart, so that’s an instant yes. Two close numbers in different buckets must be in **neighboring** buckets, so check just those two as well.',
    'Each bucket holds one number at most, because a second one would have ended the search. When a number is too far back to matter, empty its bucket.'],
  store: 'One number per bucket, for recent numbers only.', look: 'My bucket, and the ones on its left and right.', why: 'Same bucket means at most `t` apart. Two or more buckets away means more than `t` apart.', cost: 'O(n) time, and space for the last `indexDiff` numbers.',
  problem: 'Are there two numbers at most `indexDiff` positions apart whose values differ by at most `valueDiff`? Here: `nums = [8,20,3,15,27,17]`, and both limits are 3.',
  trap: 'In Java and C++, `-3 / 4` is 0, so −3 and 3 land in the same bucket although they’re 6 apart. Use `Math.floorDiv`, or shift all values up first.',
  code: `def containsNearbyAlmostDuplicate(nums, indexDiff, valueDiff):
    width = valueDiff + 1¤init
    buckets = {}
    for i, num in enumerate(nums):
        bucket = num // width¤key
        if bucket in buckets:¤same
            return True
        for near in (bucket - 1, bucket + 1):¤near
            if (near in buckets and¤near
                    abs(num - buckets[near]) <= valueDiff):¤near
                return True¤done
        buckets[bucket] = num¤put
        if i >= indexDiff:
            too_old = nums[i - indexDiff]¤drop
            del buckets[too_old // width]¤drop
    return False`,
  run(add) {
    const a = [8, 20, 3, 15, 27, 17], D = 3, V = 3, W = 4, B = new Map();
    const m = o => panel('The map: bucket → the number in it', chips([...B].sort((x, y) => x[0] - y[0]), o));
    const view = (i, mine, peek = [], hit, low = i - D) => row(a, { label: 'nums', names: range(0, 5), cls: j => j === i ? 'now' : hit !== undefined && a[j] === hit ? 'hit' : j < i ? (j >= low ? 'edge' : 'dim') : '' }) +
      `<div><p class="lab">Buckets, each 4 wide</p><div class="buckets">${range(0, 6).map(b => `<div class="${b === mine ? 'mine' : peek.includes(b) ? 'peek' : ''} ${hit !== undefined && B.get(b) === hit ? 'hit' : ''}"><b>${B.has(b) ? B.get(b) : ''}</b><small>${b * W}–${b * W + W - 1}</small></div>`).join('')}</div></div>`;
    add('init', 'Values may differ by at most 3, so make every bucket **4** wide.', view(-1), m());
    for (let i = 0; i < a.length; i++) {
      const x = a[i], b = Math.floor(x / W), near = [b - 1, b + 1];
      add('key', `${x} // 4 = **${b}**. That’s the bucket for ${b * W} to ${b * W + 3}.`, view(i, b), m(), { g: 1 });
      add('same', `If bucket ${b} were taken, we’d have an instant match. It’s empty.`, view(i, b), m({ miss: b }));
      const has = near.filter(q => B.has(q)), ok = has.find(q => Math.abs(x - B.get(q)) <= V);
      if (ok !== undefined) {
        const y = B.get(ok), j = a.indexOf(y);
        add('near', `Now the neighbors. Bucket ${ok} holds ${y}, which is only **${Math.abs(x - y)}** away.`, view(i, b, near, y), m({ hit: ok }));
        add('done', `${y} and ${x} differ by at most 3, and so do their indexes, ${j} and ${i}. The answer is **true**. 🎉`, view(i, b, near, y), m({ hit: ok }), { win: 1 }); return true;
      }
      add('near', has.length ? `Now the neighbors. ${has.map(q => `Bucket ${q} holds ${B.get(q)}, which is ${Math.abs(x - B.get(q))} away: too far.`).join(' ')}` : 'Now the neighbors on both sides. Nothing there either.', view(i, b, near), m());
      B.set(b, x); add('put', `No match yet, so leave ${x} in bucket ${b}.`, view(i, b), m({ put: b }));
      if (i >= D) { const o = a[i - D]; B.delete(Math.floor(o / W)); add('drop', `The next number will be more than 3 positions away from ${o}, so empty its bucket.`, view(i, undefined, [], undefined, i - D + 1), m()); }
    }
    return false;
  }, expect: true,
  quiz: [['Why is one number per bucket enough?', ['Later numbers are always better ones to keep', 'No value can appear more than once', 'A second one would already be a match'], 2, 'You’d have returned `True` before ever storing the second one.'],
    ['Maximum Gap (LC 164) puts n numbers into n − 1 equal buckets. Where can the biggest gap be?', ['Inside the bucket with the most numbers', 'Between one filled bucket and the next', 'Anywhere, so you have to check every pair'], 1, 'The biggest gap is at least the average gap, which is the bucket width. So only each bucket’s smallest and largest number matter.']],
  practice: [[219, 'Contains Duplicate II', 'contains-duplicate-ii', 'Easy'], [539, 'Minimum Time Difference', 'minimum-time-difference', 'Medium'], [451, 'Sort Characters By Frequency', 'sort-characters-by-frequency', 'Medium'], [164, 'Maximum Gap', 'maximum-gap', 'Medium']],
},
{
  id: 'rolling-hash', emoji: '🧬', name: 'Roll the hash along', group: 'Choose a clever key',
  signal: 'Compare many substrings of the same length', lc: [187, 'Repeated DNA Sequences', 'repeated-dna-sequences', 'Medium'],
  idea: ['Hashing a substring of length L costs O(L), every single time. But the next window shares all but two letters with this one, so **update** the fingerprint instead of building it again.',
    'Read the window as a number whose digits are the letters. To slide: take away the leftmost digit, move everything one place left by multiplying, and add the new digit.',
    'With only 4 letters the numbers stay small enough to be exact. For longer windows, keep them modulo a big prime. Then two different windows can share a fingerprint, so compare the real text whenever fingerprints match.'],
  store: 'Every fingerprint seen so far.', look: 'The current window’s fingerprint.', why: 'Equal text always gives an equal fingerprint, and each slide costs O(1).', cost: 'O(n) for all windows, instead of O(n × L).',
  problem: 'Find every 10-letter sequence that appears more than once in a DNA string. To make it fit, we use **3** letters here: `s = "GACGACGT"`.',
  trap: 'Remove the outgoing letter **before** you shift. Its digit is in the highest place, so subtract `digit × 10^(L−1)`, not just the digit.',
  code: `def findRepeatedDnaSequences(s, L=10):
    digit = {"A": 1, "C": 2, "G": 3, "T": 4}¤init
    first_place = 10 ** (L - 1)
    window, seen, repeated = 0, set(), set()
    for i, letter in enumerate(s):
        if i >= L:
            window -= digit[s[i - L]] * first_place¤drop
        window = window * 10 + digit[letter]¤add
        if i >= L - 1:
            if window in seen:
                repeated.add(s[i - L + 1:i + 1])¤hit
            seen.add(window)¤put
    return list(repeated)¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'GACGACGT'], L = 3, val = { A: 1, C: 2, G: 3, T: 4 }, seen = new Map(), rep = []; let w = 0;
    const m = o => panel('The set of fingerprints (with their letters, to help you read it)', chips([...seen], o));
    const view = (i, from, hit) => row(s, { label: 's', cls: j => j < from || j > i ? '' : hit ? 'hit' : j === i ? 'now' : 'edge' }) + row(s.map(c => val[c]), { label: 'As digits', cls: j => j < from || j > i ? 'dim' : hit ? 'hit' : 'edge' }) + `<div class="big">Fingerprint <b>${w}</b></div>`;
    add('init', 'Give each letter a digit: A = 1, C = 2, G = 3, T = 4. A window of letters becomes one number.', view(-1, 0), m());
    s.forEach((ch, i) => {
      if (i >= L) { const o = s[i - L], b = w; w -= val[o] * 100; add('drop', `Slide on. **${o}** leaves on the left, where its digit is worth ${val[o]} × 100: ${b} − ${val[o] * 100} = ${w}.`, view(i - 1, i - L + 1), m(), { g: 1 }); }
      const b = w; w = w * 10 + val[ch]; add('add', `Shift left and add ${ch}: ${b} × 10 + ${val[ch]} = **${w}**.`, view(i, Math.max(0, i - L + 1)), m(), i < L ? { g: 1 } : {});
      if (i < L - 1) return;
      const t = s.slice(i - L + 1, i + 1).join('');
      if (seen.has(w)) { rep.push(t); add('hit', `${w} is already in the set, so **${t}** has appeared before.`, view(i, i - L + 1, 1), m({ hit: w })); }
      else { seen.set(w, t); add('put', `${w} is new. Add it to the set.`, view(i, i - L + 1), m({ put: w })); }
    });
    add('done', `**${rep.join('** and **')}** appear more than once, and each slide took only a subtraction, a shift and an addition. 🎉`, view(-1, 0), m(), { win: 1 });
    return rep;
  }, expect: ['GAC', 'ACG'],
  quiz: [['Two windows have the same fingerprint modulo a prime. What now?', ['Report a match right away', 'Try again with a longer window', 'Compare the actual letters'], 2, 'Different texts can collide. One O(L) check on a match keeps you correct, and false alarms are rare.'],
    ['LC 1044 wants the **longest** repeated substring. What goes well with a rolling hash?', ['Binary search on the length', 'Sorting every window', 'A bitmask of the letters'], 0, 'If a length repeats, every shorter length does too: true, true, false, false. That’s a last-true search!']],
  practice: [[28, 'Find the Index of the First Occurrence in a String', 'find-the-index-of-the-first-occurrence-in-a-string', 'Easy'], [1461, 'Check If a String Contains All Binary Codes of Size K', 'check-if-a-string-contains-all-binary-codes-of-size-k', 'Medium'], [718, 'Maximum Length of Repeated Subarray', 'maximum-length-of-repeated-subarray', 'Medium'], [1044, 'Longest Duplicate Substring', 'longest-duplicate-substring', 'Hard']],
},
{
  id: 'loop', emoji: '🌀', name: 'Spot the loop', group: 'Choose a clever key',
  signal: 'A process that repeats, or a huge number of rounds', lc: [166, 'Fraction to Recurring Decimal', 'fraction-to-recurring-decimal', 'Medium'],
  idea: ['Some processes depend only on their **current state**. If a state ever comes back, everything after it plays out exactly as before. You’ve found a loop.',
    'So write down every state and when you saw it. The moment a state is already in the map, you know where the loop starts and how long it is.',
    'Long division is such a process, because the next digit depends only on the remainder. And if a problem asks for the state after a billion rounds, find the loop and skip it with `%`.'],
  store: 'Each remainder, and the position of the digit it leads to.', look: 'The current remainder.', why: 'There are fewer than `divisor` remainders to go around, so either the division ends or one comes back.', cost: 'O(d) time and space at worst, for the denominator d.',
  problem: 'Write a fraction as a decimal, with the repeating part in brackets. Here: `7 / 22`, which is 0.3181818…',
  trap: 'Use `long` in Java and C++. The absolute value of −2³¹ and `remainder * 10` can both overflow an `int`.',
  code: `def fractionToDecimal(numerator, denominator):
    sign = "-" if numerator * denominator < 0 else ""
    divisor = abs(denominator)
    whole, remainder = divmod(abs(numerator), divisor)¤init
    digits, position = [], {}¤init
    while remainder:
        if remainder in position:
            digits.insert(position[remainder], "(")¤hit
            digits.append(")")¤hit
            break
        position[remainder] = len(digits)¤put
        digit, remainder = divmod(remainder * 10, divisor)¤div
        digits.append(str(digit))¤div
    point = "." if digits else ""
    return sign + str(whole) + point + "".join(digits)¤done`, jump: 'Next digit ⏭',
  run(add) {
    const n = 7, d = 22, seen = new Map(), rests = [n], dig = []; let r = n;
    const m = o => panel('The map: remainder → position of its digit', chips([...seen], o));
    const view = (hot = [], loop) => row(pad(rests, 4), { label: 'Remainders', cls: j => j >= rests.length ? 'ghost' : loop && (j === loop[0] || j === loop[1] + 1) ? 'hit' : hot[0] === j ? 'now' : '' }) +
      row(pad(dig, 4), { label: 'Digits after “0.”', names: [0, 1, 2, ''], cls: j => j === 3 ? 'none' : j >= dig.length ? 'ghost' : loop && j >= loop[0] ? 'hit' : hot[1] === j ? 'now' : '', bars: loop ? [[loop[0], loop[1], 'hit', 'repeats']] : [], room: 1 });
    add('init', '7 ÷ 22 is 0, with **7** left over. That remainder is our first state.', view([0]), m());
    while (r) {
      const i = dig.length;
      if (seen.has(r)) {
        const s = seen.get(r), rep = dig.slice(s).join('');
        add('hit', `Remainder ${r} is **back**! It was at position ${s}, so from there on the digits repeat forever: **${rep}**.`, view([], [s, i - 1]), m({ hit: r }), { g: 1 });
        const res = `0.${dig.slice(0, s).join('')}(${rep})`;
        add('done', `7 / 22 = **${res}**. The map told us where to open the bracket. 🎉`, view([], [s, i - 1]) + facts({ Answer: res }), m({ hit: r }), { win: 1 }); return res;
      }
      seen.set(r, i); add('put', `Remainder ${r} is new. Its digit will go to position **${i}**, so write that down.`, view([i]), m({ put: r }), { g: 1 });
      const q = Math.floor(r * 10 / d), o = r; r = r * 10 % d; dig.push(q); rests.push(r);
      add('div', `Add a zero and divide: ${o * 10} ÷ 22 = **${q}**, with ${r} left over.`, view([i + 1, i]), m());
    }
  }, expect: '0.3(18)',
  quiz: [['The division never ends. Why must a remainder come back?', ['The digits are random, so one repeats by chance', 'There are only so many remainders below `divisor`', 'Every fraction ends sooner or later anyway'], 1, 'After at most `divisor` steps you’re out of new ones. That’s why every fraction either ends or repeats.'],
    ['LC 957 asks for the cells after a billion days. Day 15 looks exactly like day 1. What now?', ['Keep going, one day at a time', 'Return the cells of day 15', 'Go on from day 1 for just `(N - 1) % 14` days'], 2, 'The loop is 14 days long, so a billion days shrink to 13 at most.']],
  practice: [[202, 'Happy Number', 'happy-number', 'Easy'], [957, 'Prison Cells After N Days', 'prison-cells-after-n-days', 'Medium'], [1015, 'Smallest Integer Divisible by K', 'smallest-integer-divisible-by-k', 'Medium'], [466, 'Count The Repetitions', 'count-the-repetitions', 'Hard']],
},
// ------------------------------------------------------------------ sorting helps
{
  id: 'stock', emoji: '📦', name: 'Counts as stock', group: 'Let sorting help',
  signal: 'Split numbers into groups that fit together', lc: [2007, 'Find Original Array From Doubled Array', 'find-original-array-from-doubled-array', 'Medium'],
  idea: ['Count every number, and treat the counts like **stock on a shelf**. Each time you use a number, take one off.',
    'Then always look at the **smallest number still in stock**. Nothing that’s left could be half of it, so it must be an original, and its partner is forced: the number twice as big. Take both off the shelf.',
    'If a partner is out of stock, the answer is “impossible”, with no guessing and no going back. The same idea sorts cards into runs, because the smallest card left has to start one.'],
  store: 'How many copies of each number are left.', look: 'Is `2 * num` still in stock?', why: 'The smallest number left has only one possible partner, so there’s never a choice to make.', cost: 'O(n log n) time for the sort, and O(n) space.',
  problem: 'Someone took an array, added the double of every number, and shuffled everything. Return the original array, or an empty one if that’s impossible. Here: `changed = [2,6,1,4,2,3]`.',
  trap: 'Take `num` off the shelf before you look for `2 * num`. Zero is its own double, so a single 0 would pair up with itself.',
  code: `from collections import Counter

def findOriginalArray(changed):
    stock = Counter(changed)¤init
    original = []
    for num in sorted(changed):
        if stock[num] == 0:¤gone
            continue¤gone
        stock[num] -= 1¤take
        if stock[2 * num] == 0:
            return []
        stock[2 * num] -= 1¤pair
        original.append(num)¤pair
    return original¤done`,
  run(add) {
    const c = [2, 6, 1, 4, 2, 3], a = [...c].sort((x, y) => x - y), stock = new Map(), own = Array(6).fill(''), out = [];
    for (const x of a) stock.set(x, (stock.get(x) || 0) + 1);
    const m = o => panel('The stock: number → copies left', chips([...stock], o));
    const view = i => row(a, { label: 'Sorted: blue is an original, pink is a double', cls: j => (own[j] || '') + (j === i ? (own[j] ? ' ring' : ' now') : '') }) + facts({ Original: out.length ? `[${out.join(', ')}]` : '–' });
    add('init', 'Sort the numbers and count them. There are two 2s, so 2 starts with two copies in stock.', view(-1), m());
    a.forEach((x, i) => {
      if (!stock.get(x)) return add('gone', `All the ${x}s are gone already, because this one was used as a double. Skip it.`, view(i), m({ hit: x }), { g: 1 });
      stock.set(x, stock.get(x) - 1); own[i] = 'g0';
      add('take', `**${x}** is the smallest number in stock, so it must be an original. Take it off the shelf.`, view(i), m({ put: x }), { g: 1 });
      const y = 2 * x; stock.set(y, stock.get(y) - 1); own[a.map((v, j) => v === y && !own[j]).lastIndexOf(true)] = 'g1'; out.push(x);
      add('pair', `Its double is **${y}**, and we have one. Take that too.`, view(i), m({ put: y }));
    });
    add('done', `The shelf is empty and everyone found a partner. The original was **[${out}]**. 🎉`, view(-1), m(), { win: 1 });
    return out;
  }, expect: [1, 2, 3],
  quiz: [['Why start with the smallest number?', ['Small numbers show up more often', 'It can’t be the double of anything left', 'You can only count sorted numbers'], 1, 'So it must be an original, and its partner is forced. The one exception is 0, which is its own double.'],
    ['In LC 954 the numbers can be negative, like −2 and −4. In which order do you go?', ['By distance from zero', 'From the most negative number up', 'Any order works'], 0, 'That way −2 comes before its double −4, just as 2 comes before 4.']],
  practice: [[954, 'Array of Doubled Pairs', 'array-of-doubled-pairs', 'Medium'], [1296, 'Divide Array in Sets of K Consecutive Numbers', 'divide-array-in-sets-of-k-consecutive-numbers', 'Medium'], [659, 'Split Array into Consecutive Subsequences', 'split-array-into-consecutive-subsequences', 'Medium'], [2122, 'Recover the Original Array', 'recover-the-original-array', 'Hard']],
},
{
  id: 'own-order', emoji: '🥇', name: 'Sort by your own rule', group: 'Let sorting help',
  signal: 'Find the best order when a normal sort gets it wrong', lc: [179, 'Largest Number', 'largest-number', 'Medium'],
  idea: ['A sort keeps asking one question: **which of these two goes first?** You decide how to answer. To build the largest number, size is no help: 34 is bigger than 9, yet 934 beats 349.',
    'So ask about the thing you really want. Glue the two together both ways, and see which result is larger. That’s who goes first.',
    'Why is it enough to compare two at a time? If two neighbors stood the wrong way round, swapping them would make the whole number larger. In the best order nobody wants to swap, and that’s what sorted means.'],
  store: 'Nothing. The sort does the work.', look: 'Which text is larger, `a + b` or `b + a`?', why: 'Every swap of two neighbors in the wrong order makes the result larger.', cost: 'O(n log n) comparisons of short strings.',
  problem: 'Arrange the numbers so that together they form the largest possible number, and return it as a string. Here: `nums = [3,30,34,5,9]`.',
  trap: '`[0,0]` must give `"0"`, not `"00"`. If the first piece is 0 after sorting, they’re all 0.',
  code: `from functools import cmp_to_key

def largestNumber(nums):
    def order(a, b):
        return -1 if a + b > b + a else 1¤cmp
    words = [str(num) for num in nums]¤init
    words.sort(key=cmp_to_key(order))¤put
    if words[0] == "0":
        return "0"
    return "".join(words)¤done`,
  run(add) {
    // Python's sort: first look how far the list is in order already, then put each next number in, always asking the middle one.
    const w = ['3', '30', '34', '5', '9'];
    const m = (a, b) => panel('No map, just one question: which way round is larger?', a === undefined ? chips([]).replace('Empty so far', 'Nothing to compare yet') : chips([[`${a}, ${b}`, a + b], [`${b}, ${a}`, b + a]], { hit: a + b > b + a ? `${a}, ${b}` : `${b}, ${a}` }));
    const view = (x, y, done, c = '') => row(w, { label: 'The numbers in their current order', max: 74, cls: i => i === x ? c || 'now' : i === y ? 'a' : i < done ? '' : 'dim' }) + `<div class="big">Together <b>${w.join('')}</b></div>`;
    const ask = (x, y, done, o) => { const [a, b] = [w[x], w[y]], first = a + b > b + a; add('cmp', `${o.again ? 'Now Python looks for its place, and asks the middle one: does' : 'Does'} **${a}** go before ${b}? ${a} then ${b} makes ${a + b}, and ${b} then ${a} makes ${b + a}. **${first ? 'Yes' : 'No'}**${first ? '' : ', so they’re in the right order'}.`, view(x, y, done), m(a, b), o); return first; };
    add('init', 'The numbers become text. Python can sort them for us, but it has to know which of two goes first. So it asks our function.', view(-1, -1, 9), m());
    let n = 1; while (n < w.length && !ask(n, n - 1, n + 1, { g: 1 })) n++;
    for (; n < w.length; n++) {
      let lo = 0, hi = n;
      while (lo < hi) { const mid = lo + hi >> 1; ask(n, mid, n + 1, hi === n ? { g: 1, again: 1 } : {}) ? hi = mid : lo = mid + 1; }
      const o = w.join(''), [x] = w.splice(n, 1); w.splice(lo, 0, x);
      add('put', `So the **${x}** moves ${lo ? `to place ${lo + 1}` : 'to the front'}. The whole number grows from ${o} to **${w.join('')}**.`, view(lo, -1, n + 1, 'hit'), m());
    }
    add('done', `All five are in order, so **${w.join('')}** is the largest. 🎉`, view(-1, -1, 9), m(), { win: 1 });
    return w.join('');
  }, expect: '9534330',
  quiz: [['In LC 1029, half the people fly to city A and half to city B, each at their own two prices. What do you sort by?', ['The cheaper of each person’s two prices', 'The price to A minus the price to B', 'The price to A plus the price to B'], 1, 'The difference tells you how much you save by sending someone to A. Send the half that saves the most.'],
    ['What would make a sorting rule useless?', ['Saying that two items are equal', 'Comparing text instead of numbers', 'Saying a < b, b < c and c < a'], 2, 'That goes in circles, so no order can satisfy it. Gluing two numbers together never does that.']],
  practice: [[937, 'Reorder Data in Log Files', 'reorder-data-in-log-files', 'Medium'], [1029, 'Two City Scheduling', 'two-city-scheduling', 'Medium'], [406, 'Queue Reconstruction by Height', 'queue-reconstruction-by-height', 'Medium'], [1665, 'Minimum Initial Energy to Finish Tasks', 'minimum-initial-energy-to-finish-tasks', 'Hard']],
},
// ------------------------------------------------------------------ totals and ranges
{
  id: 'difference', emoji: '✈️', name: 'Mark only the changes', group: 'Totals and ranges',
  signal: 'Many range updates, then read the result', lc: [1109, 'Corporate Flight Bookings', 'corporate-flight-bookings', 'Medium'],
  idea: ['Adding 10 to every cell of a range is slow when ranges are long. Instead, write down only where something **changes**: +10 where the range starts, and −10 right after it ends.',
    'Once all updates are noted, walk from left to right with a running total. The +10 switches on at the start, carries through the range, and the −10 switches it off again.',
    'It’s the mirror image of prefix sums. Prefix sums make range **questions** cheap, and a difference array makes range **updates** cheap.'],
  store: 'The change at each position, not the value.', look: 'Nothing until the end. Then one running total rebuilds every value.', why: 'A running total carries each change to the right until something cancels it.', cost: 'O(n + updates), instead of O(n × updates).',
  problem: 'Each booking `[first, last, seats]` reserves seats on every flight from `first` to `last`. Return the seats reserved on each flight. Here: `[[1,2,10],[2,3,20],[2,5,25]]` with 5 flights.',
  trap: 'Make the array one cell longer than n. A range that ends at the last cell still needs somewhere to write its minus.',
  code: `def corpFlightBookings(bookings, n):
    change = [0] * (n + 1)¤init
    for first, last, seats in bookings:
        change[first - 1] += seats¤on
        change[last] -= seats¤off
    total, answer = 0, []
    for i in range(n):
        total += change[i]¤walk
        answer.append(total)¤walk
    return answer¤done`, jump: 'Next one ⏭',
  run(add) {
    const B = [[1, 2, 10], [2, 3, 20], [2, 5, 25]], n = 5, ch = Array(6).fill(0), ans = []; let total = 0;
    const m = t => panel('Extra memory: the changes, then one running total', chips([['total', t ?? '–']]));
    const view = (k, at, i) => row([1, 2, 3, 4, 5, ''], { label: 'Flights and their bookings', cls: j => j === 5 ? 'ghost' : j === i ? 'now' : '', bars: B.map(([f, l, s], b) => [f - 1, l - 1, `g${b} ${k === undefined || b === k ? '' : 'soft'}`, `${s} seats`]), room: 3 }) +
      row(ch.map(c => c > 0 ? '+' + c : num(c)), { label: 'Changes', cls: j => j === at || j === i ? 'now' : ch[j] ? '' : 'dim' }) + row(pad(ans, 6), { label: 'Answer', cls: j => j === 5 ? 'none' : j >= ans.length ? 'ghost' : 'hit' });
    add('init', 'One cell per flight for the changes, plus a spare one at the end.', view(), m());
    B.forEach(([f, l, s], b) => {
      ch[f - 1] += s; add('on', `Booking ${b + 1} starts at flight ${f}: write **+${s}** there.`, view(b, f - 1), m(), { g: 1 });
      ch[l] -= s; add('off', `It ends after flight ${l}: write **−${s}** ${l === 5 ? 'in the spare cell' : `at flight ${l + 1}`}.`, view(b, l), m());
    });
    for (let i = 0; i < n; i++) {
      const o = total; total += ch[i]; ans.push(total);
      add('walk', `Flight ${i + 1}: ${o} ${ch[i] < 0 ? '−' : '+'} ${Math.abs(ch[i])} = **${total}** seats.`, view(undefined, undefined, i), m(total), { g: 1 });
    }
    add('done', 'Each booking cost two writes, no matter how many flights it covered. 🎉', view(), m(total), { win: 1 });
    return ans;
  }, expect: [10, 55, 45, 25, 25],
  quiz: [['Positions go up to a billion, but there are only 1,000 ranges. What now?', ['Make an array with a billion cells and be patient', 'Keep the changes in a dictionary, and sort its keys', 'Cut the positions into 1,000 equal blocks'], 1, 'Nothing happens between two changes, so you can jump straight from one to the next. This is called a sweep line.'],
    ['In Car Pooling, passengers get off **at** stop `to`. Where does the minus go?', ['At `to`', 'At `to + 1`', 'At `to - 1`'], 0, 'They’re already gone at `to`, so the last stop where they take up seats is `to - 1`.']],
  practice: [[1094, 'Car Pooling', 'car-pooling', 'Medium'], [2381, 'Shifting Letters II', 'shifting-letters-ii', 'Medium'], [2406, 'Divide Intervals Into Minimum Number of Groups', 'divide-intervals-into-minimum-number-of-groups', 'Medium'], [2536, 'Increment Submatrices by One', 'increment-submatrices-by-one', 'Medium'], [995, 'Minimum Number of K Consecutive Bit Flips', 'minimum-number-of-k-consecutive-bit-flips', 'Hard']],
},
{
  id: 'rectangles', emoji: '🧇', name: 'Any rectangle in four lookups', group: 'Totals and ranges',
  signal: 'Many rectangle sums in a grid that doesn’t change', lc: [304, 'Range Sum Query 2D - Immutable', 'range-sum-query-2d-immutable', 'Medium'],
  idea: ['Take prefix sums to two dimensions. `prefix[row][col]` holds the sum of the whole rectangle from the top-left corner down to that spot.',
    'Now any rectangle takes four lookups: start with the big corner, cut off the strip above, cut off the strip on the left, and **add back** the small corner you just cut twice.',
    'Give `prefix` an extra row and column of zeros. Then rectangles that touch the edge need no special cases.'],
  store: 'The sum from the top-left corner down to each cell.', look: 'Four corners of `prefix`.', why: 'The two strips overlap. Cutting both removes the overlap twice, so you add it back once.', cost: 'O(rows × columns) once, then O(1) per question.',
  problem: 'Answer many questions like “what is the sum of this rectangle?” Here: a 4 × 4 grid, and one question about rows 1 to 2 and columns 1 to 2.',
  trap: '`prefix` is shifted by one: `prefix[row+1][col+1]` includes cell `(row, col)`. So use `row1` and `col1` as they are, but `row2 + 1` and `col2 + 1`.',
  code: `class NumMatrix:
    def __init__(self, matrix):
        rows, cols = len(matrix), len(matrix[0])
        self.prefix = [[0] * (cols + 1)¤init
                       for _ in range(rows + 1)]¤init
        for row in range(rows):
            for col in range(cols):
                self.prefix[row+1][col+1] = (¤fill
                    matrix[row][col]¤fill
                    + self.prefix[row][col+1]¤fill
                    + self.prefix[row+1][col]¤fill
                    - self.prefix[row][col])¤fill

    def sumRegion(self, row1, col1, row2, col2):¤ask
        prefix = self.prefix
        return (prefix[row2+1][col2+1]¤big
                - prefix[row1][col2+1]¤top
                - prefix[row2+1][col1]¤left
                + prefix[row1][col1])¤back`, jump: 'Next row ⏭',
  run(add) {
    const M = [[3, 0, 1, 4], [5, 6, 3, 2], [1, 2, 0, 1], [4, 1, 0, 1]], P = Array.from({ length: 5 }, () => Array(5).fill(0)); let filled = 0;
    const m = (hot = {}) => panel('P: the sum from the top-left corner', grid(P.map((r, i) => r.map((v, j) => i && j && (i - 1) * 4 + j > filled ? '' : v)), (i, j) => `slim ${hot[i + '' + j] || (i && j && (i - 1) * 4 + j > filled ? 'ghost' : i && j ? '' : 'dim')}`, 54));
    const view = (cls, res) => grid(M, cls, 54) + facts({ 'Rectangle sum': res ?? '–' });
    add('init', '`prefix` starts with an extra row and column of zeros.', view(() => ''), m());
    M.forEach((R, r) => R.forEach((v, c) => {
      P[r + 1][c + 1] = v + P[r][c + 1] + P[r + 1][c] - P[r][c]; filled++;
      add('fill', `${v} here, + ${P[r][c + 1]} from above, + ${P[r + 1][c]} from the left, − ${P[r][c]} that was counted twice: **${P[r + 1][c + 1]}**.`, view((i, j) => i === r && j === c ? 'now' : i <= r && j <= c ? 'edge' : ''), m({ [`${r + 1}${c + 1}`]: 'now', [`${r}${c + 1}`]: 'edge', [`${r + 1}${c}`]: 'edge', [`${r}${c}`]: 'bad' }), c ? {} : { g: 1 });
    }));
    const inT = (i, j) => i > 0 && i < 3 && j > 0 && j < 3; let res;
    add('ask', 'Now the question: what do the four outlined cells add up to? We won’t touch the grid at all, only `prefix`.', view((i, j) => inT(i, j) ? 'edge' : 'dim'), m(), { g: 1 });
    const cover = (top, left, back) => (i, j) => { let n = i < 3 && j < 3 ? 1 : 0; if (top && i < 1 && j < 3) n--; if (left && i < 3 && j < 1) n--; if (back && !i && !j) n++; return n > 0 ? 'hit' : n < 0 ? 'bad' : 'dim'; };
    res = P[3][3]; add('big', `Start with the big corner: prefix[3][3] = **${res}**. That covers too much.`, view(cover(), res), m({ 33: 'hit' }));
    res -= P[1][3]; add('top', `Cut off the strip above: − prefix[1][3] = ${P[1][3]}. That leaves ${res}.`, view(cover(1), res), m({ 33: 'hit', 13: 'bad' }));
    res -= P[3][1]; add('left', `Cut off the strip on the left: − prefix[3][1] = ${P[3][1]}. That leaves ${res}, but the red corner has now been cut **twice**.`, view(cover(1, 1), res), m({ 33: 'hit', 13: 'bad', 31: 'bad' }));
    res += P[1][1]; add('back', `Add the corner back once: + prefix[1][1] = ${P[1][1]}. The answer is **${res}**. 🎉`, view(cover(1, 1, 1), res), m({ 33: 'hit', 13: 'bad', 31: 'bad', 11: 'hit' }), { win: 1 });
    return res;
  }, expect: 11,
  quiz: [['What’s the best way to count submatrices that sum to a target (LC 1074)?', ['Go through every rectangle, with four lookups for each', 'Fix two rows and use the prefix map on what’s between', 'Sort the rows by their sum, then use binary search'], 1, 'Squash the rows in between into one array, and it’s the first lesson again. That costs O(rows² × columns) instead of O(rows² × columns²).'],
    ['What if the numbers in the grid keep changing between questions?', ['It still works, because `prefix` is built only once', 'You just have to update four cells of `prefix`', 'One change can affect most of `prefix`'], 2, 'Changing the top-left cell changes every entry. For lots of updates, a Fenwick tree does both jobs in O(log² n).']],
  practice: [[1314, 'Matrix Block Sum', 'matrix-block-sum', 'Medium'], [1074, 'Number of Submatrices That Sum to Target', 'number-of-submatrices-that-sum-to-target', 'Hard'], [363, 'Max Sum of Rectangle No Larger Than K', 'max-sum-of-rectangle-no-larger-than-k', 'Hard'], [2132, 'Stamping the Grid', 'stamping-the-grid', 'Hard']],
},
{
  id: 'ring', emoji: '🍩', name: 'Cut the ring', group: 'Totals and ranges',
  signal: 'The array is circular, or you take from both ends', lc: [918, 'Maximum Sum Circular Subarray', 'maximum-sum-circular-subarray', 'Medium'],
  idea: ['On a ring, the best stretch either sits normally in the array or wraps past the end. The normal case is Kadane’s algorithm, which you know from Maximum Subarray.',
    'For the wrapping case, look at what you **leave out**. If the part you take wraps around, the part you skip is one normal stretch in the middle. To take the most, skip the least: `total − smallest subarray`.',
    'Kadane finds the smallest stretch just as easily as the largest, so one pass can track both.'],
  store: 'The best and worst sums that end here, and the best and worst overall.', look: 'Nothing. A few running numbers are enough.', why: 'What you take plus what you skip is always the total.', cost: 'O(n) time and O(1) space.',
  problem: 'The end of the array connects back to its start. Return the largest sum of a non-empty stretch. Here: `nums = [4,-1,-6,2,-3,5]`.',
  trap: 'If every number is negative, the worst stretch is the whole array, and skipping it leaves you with nothing. That isn’t allowed, so return the normal Kadane answer.',
  code: `def maxSubarraySumCircular(nums):
    total = high_end = low_end = 0¤init
    best = worst = nums[0]¤init
    for num in nums:
        total += num¤hi
        high_end = max(high_end + num, num)¤hi
        best = max(best, high_end)¤hi
        low_end = min(low_end + num, num)¤lo
        worst = min(worst, low_end)¤lo
    if best < 0:¤neg
        return best
    return max(best, total - worst)¤done`,
  run(add) {
    const a = [4, -1, -6, 2, -3, 5], n = 6; let total = 0, hi = 0, lo = 0, best = 4, worst = 4, hs = 0, ls = 0, W = [0, 0];
    const donut = cls => { const pt = (r, t) => `${(110 + r * Math.sin(t)).toFixed(1)} ${(110 - r * Math.cos(t)).toFixed(1)}`;
      return `<svg class="donut" viewBox="0 0 220 220" role="img" aria-label="The six numbers in a ring">${a.map((v, i) => { const p = 2 * Math.PI * i / n + .03, q = 2 * Math.PI * (i + 1) / n - .03, [x, y] = pt(80, (p + q) / 2).split(' ');
        return `<g class="${cls(i)}"><path d="M${pt(106, p)}A106 106 0 0 1 ${pt(106, q)}L${pt(54, q)}A54 54 0 0 0 ${pt(54, p)}Z"/><text x="${x}" y="${+y + 6}">${num(v)}</text></g>`; }).join('')}</svg>`; };
    const m = put => panel('Five numbers, no map', chips([['total', total], ['high_end', hi], ['best', best], ['low_end', lo], ['worst', worst]], { put }));
    const view = (i, bars = [], ring) => `<div class="sides mid">${donut(ring || (j => j === i ? 'now' : ''))}<div class="grow">${row(a.map(num), { label: 'nums', cls: j => j === i ? 'now' : '', bars, room: 2 })}</div></div>`;
    add('init', 'Track two stretches that end at the current number: the **largest** and the **smallest**.', view(-1), m());
    a.forEach((x, i) => {
      total += x; const eh = hi + x, el = lo + x, oh = hi, ol = lo, sg = v => v < 0 ? `− ${-v}` : `+ ${v}`;
      hi = Math.max(eh, x); if (eh < x) hs = i; best = Math.max(best, hi);
      add('hi', `Largest ending here: extend (${num(oh)} ${sg(x)} = ${num(eh)}) or start over at ${num(x)}? **${num(hi)}** is larger.`, view(i, [[hs, i, 'hit', num(hi)]]), m('hi'), { g: 1 });
      lo = Math.min(el, x); if (el > x) ls = i; if (lo < worst) { worst = lo; W = [ls, i]; }
      add('lo', `Smallest ending here: ${num(ol)} ${sg(x)} = ${num(el)}, or just ${num(x)}? **${num(lo)}** is smaller.`, view(i, [[hs, i, 'hit', num(hi)], [ls, i, 'bad', num(lo)]]), m('lo'));
    });
    const res = Math.max(best, total - worst), skip = j => j >= W[0] && j <= W[1];
    add('neg', `The best normal stretch is ${best}. The worst one is **${num(worst)}**, and everything together is ${total}.`, view(-1, [[W[0], W[1], 'bad', num(worst)]], j => skip(j) ? 'bad' : ''), m('worst'), { g: 1 });
    add('done', `Skip the worst and keep the rest: ${total} − (${num(worst)}) = **${res}**. That’s 5 + 4, wrapping past the end. 🎉`, view(-1, [[W[0], W[1], 'bad', 'skip']], j => skip(j) ? 'off' : 'hit'), m(), { win: 1 });
    return res;
  }, expect: 9,
  quiz: [['LC 1423 lets you take k cards from the two ends of a row. What’s the flip?', ['Always take the larger of the two end cards', 'Leave the smallest block of `n - k` cards', 'Sort the cards first and take the best k'], 1, 'Whatever you take from the ends, you leave one solid block behind. Make that block as small as possible.'],
    ['`nums = [-3,-2,-5]`. What does `total - worst` give?', ['0, an empty stretch', '−2, the correct answer', '−10, the whole array'], 0, 'The worst stretch is the whole array, −10, so nothing is left. That’s why the code returns `best` when it’s negative.']],
  practice: [[1423, 'Maximum Points You Can Obtain from Cards', 'maximum-points-you-can-obtain-from-cards', 'Medium'], [1658, 'Minimum Operations to Reduce X to Zero', 'minimum-operations-to-reduce-x-to-zero', 'Medium'], [2134, 'Minimum Swaps to Group All 1’s Together II', 'minimum-swaps-to-group-all-1s-together-ii', 'Medium'], [1191, 'K-Concatenation Maximum Sum', 'k-concatenation-maximum-sum', 'Medium']],
},
{
  id: 'shares', emoji: '🙋', name: 'Count each element’s share', group: 'Totals and ranges',
  signal: 'A sum over all subarrays or substrings', lc: [828, 'Count Unique Characters of All Substrings of a Given String', 'count-unique-characters-of-all-substrings-of-a-given-string', 'Hard'],
  idea: ['There are about n²/2 substrings, too many to visit. So swap the question. Don’t ask what each substring contains. Ask **in how many substrings each letter counts**.',
    'In this problem a letter counts when it’s the only one of its kind. So the substring may start anywhere after the previous copy, and end anywhere before the next copy. Multiply the number of starts by the number of ends.',
    'Add up these shares and you’re done. The same swap turns many scary Hard problems into one short loop.'],
  store: 'The positions of each letter.', look: 'The previous copy and the next copy.', why: 'Adding up by substring or by letter gives the same grand total.', cost: 'O(n) time and O(n) space.',
  problem: 'For every substring, count the letters that appear exactly once in it. Return the sum of all those counts. Here: `s = "LEETCODE"`.',
  trap: 'Count the letter itself on both sides: `i − before` starts and `next − i` ends. Being off by one here ruins the product.',
  code: `def uniqueLetterString(s):
    positions = {}
    for i, letter in enumerate(s):
        positions.setdefault(letter, [-1]).append(i)¤collect
    total = 0
    for letter, places in positions.items():
        places.append(len(s))
        neighbors = zip(places, places[1:], places[2:])¤reach
        for before, i, after in neighbors:¤reach
            total += (i - before) * (after - i)¤share
    return total¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'LEETCODE'], n = 8, spots = new Map(); let total = 0;
    s.forEach((c, i) => spots.set(c, [...(spots.get(c) || []), i]));
    const m = hit => panel('The map: letter → positions', chips([...spots].map(([k, v]) => [k, v.join(', ')]), { hit }));
    const view = (i, p, q) => row(s, { label: 'Blue: possible starts. Pink: possible ends', names: range(0, 7), cls: j => j === i ? 'now' : i !== undefined && s[j] === s[i] ? 'bad' : j > p && j < i ? 'lo' : j > i && j < q ? 'hi' : i === undefined ? '' : 'dim', bars: i === undefined ? [] : [[p + 1, i, 'lo', i - p], [i, q - 1, 'hi', q - i]], room: 2 }) + facts({ 'Total so far': total });
    add('collect', 'First collect the positions of every letter.', view(), m());
    for (const [c, w] of spots) w.forEach((i, x) => {
      const p = x ? w[x - 1] : -1, q = x + 1 < w.length ? w[x + 1] : n, l = i - p, r = q - i;
      add('reach', `${c} at index ${i}: ${p < 0 && q === n ? 'there’s no other copy, so nothing limits it' : p < 0 ? `no copy before it, and the next one is at ${q}` : q === n ? `the previous copy is at ${p}, and none follows` : `it sits between copies at ${p} and ${q}`}. That allows ${s1(l, 'start')} and ${s1(r, 'end')}.`, view(i, p, q), m(c), { g: 1 });
      total += l * r;
      add('share', `Its share is ${l} × ${r} = **${l * r}** substrings.`, view(i, p, q), m(c));
    });
    add('done', `The total is **${total}**, from 8 small products instead of 36 substrings. 🎉`, view(), m(), { win: 1 });
    return total;
  }, expect: 92,
  quiz: [['In an array of length n, how many subarrays contain index i?', ['`(i + 1) × (n - i)`', '`i × (n - i)`', '`(i + 1) × (n - i - 1)`'], 0, 'There are i + 1 places to start and n − i places to end. LC 1588 needs only the odd-length ones: half of that, rounded up.'],
    ['For the sum of subarray minimums (LC 907), why use `<` on one side and `<=` on the other?', ['It lets the loop stop earlier, so it’s faster', 'So that ties are counted exactly once', 'Because the array has to be sorted that way'], 1, 'When a subarray has two equal minimums, only one of them gets the credit. With the same sign on both sides, ties count twice or not at all.']],
  practice: [[1588, 'Sum of All Odd Length Subarrays', 'sum-of-all-odd-length-subarrays', 'Easy'], [907, 'Sum of Subarray Minimums', 'sum-of-subarray-minimums', 'Medium'], [2104, 'Sum of Subarray Ranges', 'sum-of-subarray-ranges', 'Medium'], [2262, 'Total Appeal of A String', 'total-appeal-of-a-string', 'Hard'], [891, 'Sum of Subsequence Widths', 'sum-of-subsequence-widths', 'Hard']],
},
{
  id: 'both-ends', emoji: '🪞', name: 'Look from both ends', group: 'Totals and ranges',
  signal: 'Where can I cut so both sides are fine?', lc: [768, 'Max Chunks To Make Sorted II', 'max-chunks-to-make-sorted-ii', 'Hard'],
  idea: ['Product of Array Except Self showed you one pass from the left and one from the right. The same move answers many questions about **where to cut**.',
    'Here, a cut is safe when no number has to cross it: the **largest** number on the left is at most the **smallest** number on the right.',
    'Checking both sides again for every cut would be O(n²). So first note the smallest number from each position to the end. Then walk from the left with the largest so far, and each cut is a single comparison.'],
  store: 'The smallest number from each position to the end.', look: 'Is the largest so far at most the smallest still to come?', why: 'Then sorting each side on its own already puts everything in order.', cost: 'O(n) time and space.',
  problem: 'Cut the array into as many chunks as possible, so that sorting each chunk on its own sorts the whole array. Here: `arr = [2,1,3,6,4,5,7]`.',
  trap: 'Use `<=`, not `<`. Equal numbers may sit on both sides of a cut.',
  code: `def maxChunksToSorted(arr):
    n = len(arr)
    smallest_right = [float("inf")] * (n + 1)¤init
    for i in range(n - 1, -1, -1):
        smallest_right[i] = min(arr[i], smallest_right[i + 1])¤right
    largest_left, chunks = float("-inf"), 0
    for i in range(n):
        largest_left = max(largest_left, arr[i])¤left
        if largest_left <= smallest_right[i + 1]:¤left
            chunks += 1¤cut
    return chunks¤done`,
  run(add) {
    const a = [2, 1, 3, 6, 4, 5, 7], n = 7, small = Array(8).fill(''), big = [], own = Array(7).fill(''); let L = -Infinity, chunks = 0, from = 0; small[7] = Infinity;
    const f = v => v === Infinity ? '∞' : v;
    const m = () => panel('One array and two running numbers', chips([['largest so far', L === -Infinity ? '–' : L], ['chunks', chunks]]));
    const view = (i, side, ok) => row([...a, ''], { label: 'arr', cls: j => j === n ? 'none' : j === i ? 'now' : own[j] }) +
      row(small.map(f), { label: 'Smallest from here to the end', cls: j => small[j] === '' ? 'ghost' : side === 'L' && j === i + 1 ? (ok ? 'hit' : 'bad') : side === 'R' && j === i ? 'now' : '' }) +
      row(pad(big, 8), { label: 'Largest so far', cls: j => j === n ? 'none' : j >= big.length ? 'ghost' : side === 'L' && j === i ? (ok ? 'hit' : 'bad') : '' });
    add('init', 'Nothing comes after the last number, so its “smallest still to come” is infinity.', view(-1), m());
    for (let i = n - 1; i >= 0; i--) { const o = small[i + 1]; small[i] = Math.min(a[i], o); add('right', `From the right: the smaller of ${a[i]} and ${f(o)} is **${small[i]}**.`, view(i, 'R'), m(), i === n - 1 ? { g: 1 } : {}); }
    for (let i = 0; i < n; i++) {
      L = Math.max(L, a[i]); big.push(L); const ok = L <= small[i + 1];
      add('left', `The largest so far is **${L}**. The smallest still to come is **${f(small[i + 1])}**. ${ok ? 'Nothing needs to cross, so we can cut here.' : `${small[i + 1]} belongs further left, so we can’t cut here.`}`, view(i, 'L', ok), m(), { g: 1 });
      if (ok) { for (let j = from; j <= i; j++) own[j] = 'g' + chunks; chunks++; from = i + 1; add('cut', `✂️ Cut after ${a[i]}. That’s chunk ${chunks}.`, view(-1), m()); }
    }
    add('done', `**${chunks}** chunks: [2,1], [3], [6,4,5] and [7]. 🎉`, view(-1), m(), { win: 1 });
    return chunks;
  }, expect: 4,
  quiz: [['In LC 769 the array is a permutation of 0 to n − 1. Which shortcut does that allow?', ['Cut after every index where `arr[i]` equals `i`', 'There isn’t one, you still need both passes', 'Cut whenever the largest so far equals `i`'], 2, 'If the largest of the first i + 1 numbers is i, they must be exactly 0 to i. No second array needed.'],
    ['You may make at most **two** stock trades (LC 123). How do two passes solve it?', ['Add up the two biggest jumps from one day to the next', 'Best trade up to each day, plus best trade after it', 'Sort the days by price, then buy low twice'], 1, 'Every pair of trades has a day that separates them, so try each cut.']],
  practice: [[769, 'Max Chunks To Make Sorted', 'max-chunks-to-make-sorted', 'Medium'], [915, 'Partition Array into Disjoint Intervals', 'partition-array-into-disjoint-intervals', 'Medium'], [1769, 'Minimum Number of Operations to Move All Balls to Each Box', 'minimum-number-of-operations-to-move-all-balls-to-each-box', 'Medium'], [2483, 'Minimum Penalty for a Shop', 'minimum-penalty-for-a-shop', 'Medium'], [123, 'Best Time to Buy and Sell Stock III', 'best-time-to-buy-and-sell-stock-iii', 'Hard']],
},
// ------------------------------------------------------------------ no extra memory
{
  id: 'seats', emoji: '💺', name: 'Every number has a seat', group: 'No extra memory',
  signal: 'Numbers from 1 to n, and O(1) extra space', lc: [41, 'First Missing Positive', 'first-missing-positive', 'Hard'],
  idea: ['With n numbers, the first missing positive must be somewhere from 1 to n + 1. So only the numbers 1 to n matter, and you have exactly n cells. Give each number its own **seat**: number `x` belongs at index `x − 1`.',
    'Walk through the array. While the number in front of you isn’t in its seat, swap it there, and then deal with whoever you got back. Ignore negatives, zeros and anything above n.',
    'Finally, walk through once more. The first seat with the wrong number in it is your answer. The array itself was the hash map all along.'],
  store: 'Nothing extra. The index is the key and the array is the map.', look: 'Does seat `x` already hold `x`?', why: 'Every swap puts a number in its seat for good, so there are at most n swaps.', cost: 'O(n) time and O(1) space, even with a loop inside a loop.',
  problem: 'Return the smallest positive integer that isn’t in the array, in O(n) time and O(1) extra space. Here: `nums = [4,1,7,-2,3,2,1]`.',
  trap: 'Stop when the seat already holds an equal number. With duplicates, two equal numbers would swap places forever.',
  code: `def firstMissingPositive(nums):
    n = len(nums)¤init
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:¤look
            seat = nums[i] - 1¤swap
            nums[i], nums[seat] = nums[seat], nums[i]¤swap
    for i in range(n):
        if nums[i] != i + 1:¤check
            return i + 1¤done
    return n + 1`,
  run(add) {
    const a = [4, 1, 7, -2, 3, 2, 1], n = 7; let i = 0;
    const m = seat => panel('Extra memory: none. The array is its own map', chips([['index i', i < n ? i : '–'], ['belongs in seat', seat ?? '–']]));
    const view = (at, seat, bad) => row(a.map(num), { label: 'Seats 1 to 7: number x belongs in seat x', names: range(1, 7), max: 66, cls: j => (bad === j ? 'bad' : a[j] === j + 1 ? 'hit' : '') + (j === at ? ' ring' : ''), ptr: { i: at, seat } });
    add('init', 'Seven cells, so seven seats. Green means the right number is sitting there.', view(-1), m());
    for (i = 0; i < n; i++) {
      let first = true;
      for (;;) {
        const v = a[i], o = first ? { g: 1 } : {}; first = false;
        if (v < 1 || v > n) { add('look', `There’s no seat for ${num(v)}, so leave it where it is.`, view(i), m(), o); break; }
        if (v === i + 1) { add('look', `${v} is already in its seat.`, view(i), m(v), o); break; }
        if (a[v - 1] === v) { add('look', `${v} belongs in seat ${v}, but another ${v} already sits there. Leave it, or we’d swap forever.`, view(i, v - 1), m(v), o); break; }
        add('look', `${v} belongs in seat ${v}, which holds ${num(a[v - 1])}.`, view(i, v - 1), m(v), o);
        [a[i], a[v - 1]] = [a[v - 1], a[i]];
        add('swap', `Swap them. **${v}** is home for good. We got ${num(a[i])} back, so look at that next.`, view(i, v - 1), m(v));
      }
    }
    for (i = 0; i < n; i++) {
      if (a[i] === i + 1) add('check', `Second walk: seat ${i + 1} holds ${i + 1}. Fine.`, view(i), m(i + 1), i ? {} : { g: 1 });
      else { add('done', `Seat ${i + 1} holds ${num(a[i])}. So **${i + 1}** is the first missing positive. 🎉`, view(i, undefined, i), m(i + 1), { win: 1 }); return i + 1; }
    }
  }, expect: 5,
  quiz: [['There’s a `while` inside a `for`. Why is it still O(n)?', ['The `while` runs at most twice for each number', 'Each swap seats one number for good', 'It isn’t, but it’s fast enough in practice'], 1, 'There are only n seats, so there are at most n swaps in total. Counting like this is called amortized analysis.'],
    ['Another way to mark “I’ve seen x” without extra memory (LC 442)?', ['Set the number at index `x - 1` to 0', 'Remove x from the array right away', 'Make the number at index `x - 1` negative'], 2, 'The minus sign is a free extra bit, and `abs()` gives you the number back.']],
  practice: [[448, 'Find All Numbers Disappeared in an Array', 'find-all-numbers-disappeared-in-an-array', 'Easy'], [645, 'Set Mismatch', 'set-mismatch', 'Easy'], [442, 'Find All Duplicates in an Array', 'find-all-duplicates-in-an-array', 'Medium'], [765, 'Couples Holding Hands', 'couples-holding-hands', 'Hard']],
},
{
  id: 'voting', emoji: '🗳️', name: 'Vote and cancel', group: 'No extra memory',
  signal: 'Appears more than n/2 or n/3 times, O(1) space', lc: [229, 'Majority Element II', 'majority-element-ii', 'Medium'],
  idea: ['Picture a brawl where numbers knock each other out, but only **different** numbers fight. If one value fills more than half the array, someone wearing its jersey is left standing, however the fights go.',
    'For “more than n/3”, at most **two** values can qualify, so keep two candidates. Each number votes for its own candidate, or takes an empty place, or cancels one vote from both.',
    'Whoever survives is only a **suspect**. Count them once more to be sure.'],
  store: 'Two candidates and their votes.', look: 'Does this number match a candidate? Is a place free?', why: 'Each cancellation removes three different values, so it can happen at most n/3 times. A value with more copies than that survives.', cost: 'O(n) time and O(1) space.',
  problem: 'Return all numbers that appear more than n/3 times. Here: `nums = [1,1,2,1,3,2,3,4]`, so a number needs at least 3 copies.',
  trap: 'Check for a match with **either** candidate before you fill an empty place. Otherwise one value can end up in both places.',
  code: `def majorityElement(nums):
    candidate_a = candidate_b = None¤init
    votes_a = votes_b = 0
    for num in nums:
        if num == candidate_a:
            votes_a += 1¤votea
        elif num == candidate_b:
            votes_b += 1¤voteb
        elif votes_a == 0:
            candidate_a, votes_a = num, 1¤newa
        elif votes_b == 0:
            candidate_b, votes_b = num, 1¤newb
        else:
            votes_a -= 1¤cancel
            votes_b -= 1¤cancel
    needed = len(nums) // 3¤check
    return [num for num in (candidate_a, candidate_b)¤check
            if num is not None and nums.count(num) > needed]¤check`,
  run(add) {
    const nums = [1, 1, 2, 1, 3, 2, 3, 4]; let a = null, b = null, ia = [], ib = []; const out = new Set();
    const side = (n, v, w, c, hot) => `<div class="${c} ${hot ? 'hot' : ''}"><small>Candidate ${n}</small><b>${v ?? '–'}</b><span>${w ? '●'.repeat(w) : 'no votes'}</span></div>`;
    const m = hot => panel('Two candidates and their votes', `<div class="duel">${side('a', a, ia.length, 'g0', hot === 'a' || hot === 'ab')}${side('b', b, ib.length, 'g1', hot === 'b' || hot === 'ab')}</div>`);
    const view = (i, cls) => row(nums, { label: 'nums', cls: cls || (j => j === i ? 'now' : out.has(j) ? 'dim' : ia.includes(j) ? 'g0' : ib.includes(j) ? 'g1' : '') });
    add('init', 'Two empty places. Blue numbers vote for candidate a, pink ones for candidate b.', view(-1), m());
    nums.forEach((x, i) => {
      let t, note, hot;
      if (x === a) { ia.push(i); t = 'votea'; hot = 'a'; note = `${x} matches candidate a: one more vote.`; }
      else if (x === b) { ib.push(i); t = 'voteb'; hot = 'b'; note = `${x} matches candidate b: one more vote.`; }
      else if (!ia.length) { a = x; ia = [i]; t = 'newa'; hot = 'a'; note = `${x} matches nobody, and candidate a has no votes. **${x}** takes that place.`; }
      else if (!ib.length) { b = x; ib = [i]; t = 'newb'; hot = 'b'; note = `${x} matches nobody, and candidate b has no votes. **${x}** takes that place.`; }
      else { const p = ia.pop(), q = ib.pop(); out.add(p).add(q).add(i); t = 'cancel'; hot = 'ab'; note = `${x} matches nobody, and both places are taken. It cancels one vote on each side: ${nums[p]}, ${nums[q]} and ${x} are knocked out, three **different** numbers.`; }
      add(t, note, view(i), m(hot), { g: 1 });
    });
    const res = [];
    for (const [x, h] of [[a, 'a'], [b, 'b']]) {
      const c = nums.filter(y => y === x).length, ok = c > Math.floor(nums.length / 3); if (ok) res.push(x);
      add('check', `Suspect ${x} really appears ${times(c)}. ${ok ? '**That’s enough.**' : 'It needs at least 3, so it’s **out**. It only survived by arriving late.'}`, view(-1, j => nums[j] === x ? (ok ? 'hit' : 'bad') : 'dim'), m(h), h === 'a' ? { g: 1 } : {});
    }
    add('check', `The answer is **[${res}]**, found with just two candidates in memory. 🎉`, view(-1, j => res.includes(nums[j]) ? 'hit' : 'dim'), m(), { win: 1 });
    return res;
  }, expect: [1],
  quiz: [['How many candidates do you need for “more than n/4 times”?', ['2', '3', '4'], 1, 'At most three values can each fill more than a quarter of the array.'],
    ['LC 169 promises that a majority element exists. What can you skip?', ['The final count', 'The vote counters', 'Nothing at all'], 0, 'The survivor must be the majority, because somebody is. Without that promise, always count again.']],
  practice: [[169, 'Majority Element', 'majority-element', 'Easy'], [2780, 'Minimum Index of a Valid Split', 'minimum-index-of-a-valid-split', 'Medium'], [2856, 'Minimum Array Length After Pair Removals', 'minimum-array-length-after-pair-removals', 'Medium'], [1157, 'Online Majority Element In Subarray', 'online-majority-element-in-subarray', 'Hard']],
},
{
  id: 'three-zones', emoji: '🚩', name: 'Three zones, one pass', group: 'No extra memory',
  signal: 'Only a few kinds of values, sort in place', lc: [75, 'Sort Colors', 'sort-colors', 'Medium'],
  idea: ['Three kinds of values need only two walls. Everything left of `zero_end` is 0, everything right of `two_start` is 2, and everything from `zero_end` up to `i` is 1. What’s between `i` and `two_start` is still unknown.',
    'Look at `nums[i]`. Swap a 0 to the left wall, swap a 2 to the right wall, and step over a 1. Each time, the unknown zone shrinks by one.',
    'This is known as the Dutch national flag algorithm. It’s also the core of a quicksort that handles duplicates well: smaller, equal, larger.'],
  store: 'Three pointers that mark the edges of the zones.', look: 'Is this value 0, 1 or 2?', why: 'The zones stay correct after every step, and the unknown zone always shrinks.', cost: 'O(n) time, O(1) space, one pass.',
  problem: 'Sort an array of 0s, 1s and 2s in place, without using a library sort. Here: `nums = [1,2,0,1,2,0,1,0]`.',
  trap: 'After swapping a 2 to the right, do **not** move `i`. The number you got back is unknown, so it still needs a look.',
  code: `def sortColors(nums):
    zero_end = i = 0¤init
    two_start = len(nums) - 1¤init
    while i <= two_start:¤look
        if nums[i] == 0:
            nums[zero_end], nums[i] = nums[i], nums[zero_end]¤zero
            zero_end += 1¤zero
            i += 1¤zero
        elif nums[i] == 2:
            nums[two_start], nums[i] = nums[i], nums[two_start]¤two
            two_start -= 1¤two
        else:
            i += 1¤one`,
  run(add) {
    const a = [1, 2, 0, 1, 2, 0, 1, 0]; let low = 0, i = 0, high = 7;
    const m = () => panel('Three pointers, no map', chips([['zero_end', low], ['i', i], ['two_start', high]]));
    const view = () => row(a, { label: 'Red is 0, white is 1, blue is 2. Dark cells are still unknown', max: 56, ptr: { zero_end: low, i, two_start: high }, cls: j => j < low ? 'red' : j < i ? 'white' : j > high ? 'blue' : 'unk c' + a[j] + (j === i ? ' ring' : '') });
    add('init', 'Everything is unknown, so the unknown zone runs from `i` to `two_start`.', view(), m());
    while (i <= high) {
      const v = a[i], hi = high, lo = low;
      add('look', `\`nums[${i}]\` is **${v}**. ${v === 0 ? 'It belongs on the left.' : v === 2 ? 'It belongs on the right.' : 'It’s fine in the middle.'}`, view(), m(), { g: 1 });
      if (v === 0) { [a[low], a[i]] = [a[i], a[low]]; low++; i++; add('zero', `Swap it to index ${lo}. ${i - 1 === lo ? 'It’s already there.' : 'What comes back is a 1, which we’ve already checked.'} Both \`zero_end\` and \`i\` move on.`, view(), m()); }
      else if (v === 2) { [a[high], a[i]] = [a[i], a[high]]; high--; add('two', `Swap it to index ${hi}. We got **${a[i]}** back and haven’t looked at it yet, so \`i\` stays put.`, view(), m()); }
      else { i++; add('one', 'Step over it.', view(), m()); }
    }
    add('look', '`i` has passed `two_start`, so nothing is unknown anymore. Sorted in one pass. 🎉', view(), m(), { win: 1 });
    return a;
  }, expect: [0, 0, 0, 1, 1, 1, 2, 2],
  quiz: [['After swapping a 0 to the left, why may `i` move on?', ['What came back has been checked already', 'What came back is always a 0', 'It may not, `i` has to stay put'], 0, 'Everything between `zero_end` and `i` is a 1. And if `zero_end` and `i` are the same cell, you just checked it.'],
    ['Quickselect: you split around a pivot into smaller, equal and larger. Index k falls into the “equal” zone. Now what?', ['Keep searching in the smaller zone', 'Keep searching in the larger zone', 'The pivot is the answer'], 2, 'That early exit is why three zones beat two when there are many duplicates.']],
  practice: [[283, 'Move Zeroes', 'move-zeroes', 'Easy'], [905, 'Sort Array By Parity', 'sort-array-by-parity', 'Easy'], [2161, 'Partition Array According to Given Pivot', 'partition-array-according-to-given-pivot', 'Medium'], [324, 'Wiggle Sort II', 'wiggle-sort-ii', 'Medium']],
},
{
  id: 'next-order', emoji: '🔄', name: 'Find, swap, reverse', group: 'No extra memory',
  signal: 'The next larger arrangement of the same numbers', lc: [31, 'Next Permutation', 'next-permutation', 'Medium'],
  idea: ['To get the **next** larger arrangement, change as little as possible, as far right as possible. A tail that only goes down, like `6 5 4 1`, is already the largest it can be, so you can’t improve it on its own.',
    'So walk from the right until you find a number that’s **smaller than its right neighbor**. That’s the pivot. Swap it with the smallest number in the tail that’s still bigger, which is the first bigger one you meet from the right.',
    'The tail still goes down, but now you want it as small as possible. **Reverse** it, and it goes up.'],
  store: 'Two positions, nothing else.', look: 'From the right: the first rise, then the first number bigger than the pivot.', why: 'A tail going down is the last arrangement of its numbers. Going up is the first.', cost: 'O(n) time and O(1) space.',
  problem: 'Rearrange the numbers in place into the next larger arrangement. If there is none, go back to the smallest. Here: `nums = [2,3,6,5,4,1]`.',
  trap: 'Compare with `>=` and `<=`. With duplicates like `[1,5,5]`, strict signs pick the wrong pivot, or swap two equal numbers.',
  code: `def nextPermutation(nums):
    pivot = len(nums) - 2¤init
    while pivot >= 0 and nums[pivot] >= nums[pivot + 1]:¤test
        pivot -= 1¤walk
    if pivot >= 0:
        bigger = len(nums) - 1¤find
        while nums[bigger] <= nums[pivot]:¤found
            bigger -= 1¤skip
        nums[pivot], nums[bigger] = nums[bigger], nums[pivot]¤swap
    left, right = pivot + 1, len(nums) - 1¤rev
    while left < right:¤done
        nums[left], nums[right] = nums[right], nums[left]¤flip
        left += 1¤flip
        right -= 1¤flip`, jump: 'Next part ⏭',
  run(add) {
    const a = [2, 3, 6, 5, 4, 1], n = 6; let i = n - 2, j, P = {};
    const m = () => panel('Two positions, no map', chips(Object.entries(P)));
    const view = (cls = () => '') => `<div class="hills">${a.map((v, x) => `<div class="col"><div class="hill ${cls(x)}" style="height:${v * 19 + 10}px"><b>${v}</b></div><small>${x}</small><div class="ptrs">${Object.entries(P).filter(p => p[1] === x).map(p => `<i class="p-${p[0]}">${p[0]}</i>`).join('')}</div></div>`).join('')}</div>`;
    const tail = x => x > i ? 'tail' : '';
    P = { pivot: i }; add('init', 'Start at the second number from the right.', view(x => x === i ? 'now' : ''), m());
    while (a[i] >= a[i + 1]) { const o = i; i--; P = { pivot: i }; add('walk', `${a[o]} is at least ${a[o + 1]}, so the tail still goes down. Move left.`, view(x => x === i ? 'now' : x > o - 1 ? 'tail' : ''), m()); }
    add('test', `${a[i]} is smaller than ${a[i + 1]}: the first rise. **${a[i]}** is the pivot, and everything after it goes down.`, view(x => x === i ? 'now' : tail(x)), m(), { g: 1 });
    j = n - 1; P = { pivot: i, bigger: j }; add('find', `Which number in the tail should replace ${a[i]}? The smallest one that’s bigger. Search from the right.`, view(x => x === i ? 'now' : x === j ? 'nb' : tail(x)), m(), { g: 1 });
    while (a[j] <= a[i]) { const o = a[j]; j--; P = { pivot: i, bigger: j }; add('skip', `${o} isn’t bigger than ${a[i]}. Move left.`, view(x => x === i ? 'now' : x === j ? 'nb' : tail(x)), m()); }
    add('found', `**${a[j]}** is bigger than ${a[i]}, and it’s the first one, so it’s the smallest that works.`, view(x => x === i ? 'now' : x === j ? 'nb' : tail(x)), m());
    [a[i], a[j]] = [a[j], a[i]]; add('swap', `Swap them. The tail still goes down, because ${a[j]} took the right place.`, view(x => x === i ? 'now' : x === j ? 'nb' : tail(x)), m(), { g: 1 });
    let l = i + 1, r = n - 1; P = { left: l, right: r }; add('rev', 'Now make the tail as small as possible. It goes down, so reversing it is enough.', view(x => x === l || x === r ? 'nb' : tail(x)), m(), { g: 1 });
    while (l < r) { [a[l], a[r]] = [a[r], a[l]]; const p = l, q = r; l++; r--; P = { left: p, right: q }; add('flip', `Swap the ends: ${a[p]} and ${a[q]}.`, view(x => x === p || x === q ? 'nb' : tail(x)), m()); }
    P = {}; add('done', `**[${a}]** comes right after [2,3,6,5,4,1]. 🎉`, view(x => x >= i ? 'win' : ''), panel('Two positions, no map', chips([['pivot', i], ['swapped with', j]])), { win: 1 });
    return a;
  }, expect: [2, 4, 1, 3, 5, 6],
  quiz: [['What does the code do with `[3,2,1]`?', ['It crashes, because `pivot` becomes −1', 'It turns it into `[1,2,3]`', 'It leaves it alone, as it’s the largest'], 1, 'There’s no pivot, so the swap is skipped and the whole array counts as the tail. Reversed, it’s the smallest arrangement, just as the problem asks.'],
    ['How do you rotate an array right by k with nothing but reversals (LC 189)?', ['Reverse the first k, and then all of it', 'Reverse the last k, and then the first k', 'Reverse all of it, then the first k, then the rest'], 2, '`[1,2,3,4,5]` with k = 2: `[5,4,3,2,1]`, then `[4,5,3,2,1]`, then `[4,5,1,2,3]`.']],
  practice: [[189, 'Rotate Array', 'rotate-array', 'Medium'], [1053, 'Previous Permutation With One Swap', 'previous-permutation-with-one-swap', 'Medium'], [556, 'Next Greater Element III', 'next-greater-element-iii', 'Medium'], [1850, 'Minimum Adjacent Swaps to Reach the Kth Smallest Number', 'minimum-adjacent-swaps-to-reach-the-kth-smallest-number', 'Medium']],
},
{
  id: 'two-in-one', emoji: '🧫', name: 'Two values in one cell', group: 'No extra memory',
  signal: 'Update everything at once, in place', lc: [289, 'Game of Life', 'game-of-life', 'Medium'],
  idea: ['Every cell must change at the same moment, based on the **old** board. A second board would solve that, but it costs memory. Instead, keep both boards in the same cells.',
    'A cell holds 0 or 1, which uses only its lowest bit. Put the **new** state in the second bit. `cell & 1` still reads the old state, and `cell >> 1` gives you the new one at the end.',
    'The idea works whenever values are small: borrow the sign, borrow spare bits, or store `old + new × big`.'],
  store: 'The old state in bit 0, and the new state in bit 1.', look: '`cell & 1` for each of the eight neighbors.', why: 'Writing bit 1 never touches bit 0, so the neighbors still see the old board.', cost: 'O(rows × columns) time and O(1) extra space.',
  problem: 'Update all cells at once. A live cell survives with 2 or 3 live neighbors, and a dead cell comes alive with exactly 3. Here: a vertical bar on a 3 × 3 board.',
  trap: 'Always read neighbors with `& 1`. A cell you’ve already updated may hold 2 or 3, and adding that directly breaks the count.',
  code: `def gameOfLife(board):
    rows, cols = len(board), len(board[0])¤init
    for row in range(rows):
        for col in range(cols):
            was_alive = board[row][col] & 1
            alive = -was_alive  # don't count itself
            for near_row in (row - 1, row, row + 1):
                for near_col in (col - 1, col, col + 1):
                    if (0 <= near_row < rows
                            and 0 <= near_col < cols):
                        alive += board[near_row][near_col] & 1¤count
            if alive == 3 or (alive == 2 and was_alive):¤rule
                board[row][col] |= 2¤mark
    for row in range(rows):
        for col in range(cols):
            board[row][col] >>= 1¤shift`, jump: 'Next cell ⏭',
  run(add) {
    const G = [[0, 1, 0], [0, 1, 0], [0, 1, 0]], done = new Set(); let shifted = false;
    const m = v => panel('Extra memory: none. What a cell’s number means', chips([[0, 'dead, stays dead'], [1, 'alive, dies'], [2, 'dead, comes alive'], [3, 'alive, survives']], { put: v }));
    const view = (r, c) => `<p class="lab">${shifted ? 'The new board' : 'Each cell shows its new bit, then its old bit'}</p><div class="grid" style="grid-template-columns:repeat(3,minmax(0,84px))">${G.map((R, i) => R.map((v, j) => `<div class="cell life ${shifted ? (v ? 'hit' : 'dim') : (v & 1 ? 'alive' : '') + (i === r && j === c ? ' ring' : r !== undefined && Math.abs(i - r) < 2 && Math.abs(j - c) < 2 ? ' edge' : '')}">${shifted ? v : `<i class="${done.has(i * 3 + j) ? 'set' : ''}">${v >> 1}</i><i>${v & 1}</i>`}</div>`).join('')).join('')}</div>`;
    add('init', 'Three live cells in a vertical bar. All the new bits start at 0.', view(), m());
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const old = G[r][c] & 1; let n = -old;
      for (let i = Math.max(0, r - 1); i < Math.min(3, r + 2); i++) for (let j = Math.max(0, c - 1); j < Math.min(3, c + 2); j++) n += G[i][j] & 1;
      add('count', `This cell is ${old ? 'alive' : 'dead'}. Reading only old bits, it has **${n}** live neighbor${n === 1 ? '' : 's'}.`, view(r, c), m(), { g: 1 });
      done.add(r * 3 + c);
      if (n === 3 || (n === 2 && old)) { G[r][c] |= 2; add('mark', `${old ? 'It survives' : 'Exactly 3, so it comes alive'}: set the new bit. The cell now holds **${G[r][c]}**, and its old bit is still there for the neighbors.`, view(r, c), m(G[r][c])); }
      else add('rule', `${old ? 'Too few, so it dies' : 'It stays dead'}. The new bit stays 0.`, view(r, c), m(G[r][c]));
    }
    G.forEach(R => R.forEach((v, j) => R[j] = v >> 1)); shifted = true;
    add('shift', 'Shift every cell right by one. The old bits fall off and the new board is left: the bar is now horizontal. 🎉', view(), m(), { win: 1 });
    return G;
  }, expect: [[0, 0, 0], [1, 1, 1], [0, 0, 0]],
  quiz: [['Halfway through, a cell holds 2. What does that mean?', ['It has two live neighbors', 'It was alive and will die', 'It was dead and will come alive'], 2, '2 is `10` in binary: new bit 1, old bit 0.'],
    ['You want to keep two numbers below 1,000 in one integer. Which one works?', ['`a * b`', '`a + b * 1000`', '`(a + b) * 1000`'], 1, '`% 1000` gives you a, and `// 1000` gives you b.']],
  practice: [[1920, 'Build Array from Permutation', 'build-array-from-permutation', 'Easy'], [1470, 'Shuffle the Array', 'shuffle-the-array', 'Easy'], [73, 'Set Matrix Zeroes', 'set-matrix-zeroes', 'Medium']],
},
// ------------------------------------------------------------------ build your own structure
{
  id: 'swap-delete', emoji: '🎲', name: 'Array + map, all O(1)', group: 'Build your own structure',
  signal: 'Insert, delete and pick at random, all in O(1)', lc: [380, 'Insert Delete GetRandom O(1)', 'insert-delete-getrandom-o1', 'Medium'],
  idea: ['A hash map finds things instantly, but it can’t pick a random item fairly. An array can pick at random, but searching and deleting are slow. So **use both**: the array holds the values, and the map knows each value’s index.',
    'Deleting from the middle of an array shifts everything behind it. Unless you don’t care about the order! Copy the **last** value into the hole, then drop the last cell.',
    'The value you moved has a new address, so tell the map.'],
  store: 'In the map: each value’s index in the array.', look: 'Where is this value?', why: 'Only the last cell can be removed for free, so move the hole to the end.', cost: 'O(1) on average for every operation.',
  problem: 'Build a set with `insert`, `remove` and `getRandom`, each O(1) on average. Every value must be equally likely to be picked.',
  trap: 'Update the moved value’s index **before** you delete the removed value. When you remove the last item, both are the same value, and the wrong order brings it back.',
  code: `import random

class RandomizedSet:
    def __init__(self):
        self.items, self.position = [], {}¤init

    def insert(self, val):
        if val in self.position:
            return False¤dup
        self.position[val] = len(self.items)¤ins
        self.items.append(val)¤ins
        return True

    def remove(self, val):
        if val not in self.position:
            return False¤miss
        hole, last = self.position[val], self.items[-1]¤find
        self.items[hole] = last¤move
        self.position[last] = hole¤fix
        self.items.pop()¤pop
        del self.position[val]¤pop
        return True

    def getRandom(self):
        return random.choice(self.items)¤pick`, jump: 'Next call ⏭',
  run(add) {
    const it = [], wh = new Map(); let op = '';
    const m = o => panel('The map: value → index in the array', chips([...wh], o));
    const view = (cls = () => '', extra = 0) => `<div class="op">${op || 'An empty set'}</div>` + row(pad(it, 5), { label: 'The array', names: range(0, 4), cls: j => j >= it.length ? 'ghost' : cls(j) });
    const ins = v => { op = `insert(${v})`;
      if (wh.has(v)) return add('dup', `The map already has ${v}, at index ${wh.get(v)}. Nothing to do: return **False**.`, view(j => it[j] === v ? 'hit' : ''), m({ hit: v }), { g: 1 });
      wh.set(v, it.length); it.push(v); add('ins', `${v} isn’t in the map. Add it at the end, and note its index: **${it.length - 1}**.`, view(j => it[j] === v ? 'now' : ''), m({ put: v }), { g: 1 }); };
    const rem = v => { op = `remove(${v})`;
      if (!wh.has(v)) return add('miss', `The map doesn’t have ${v}. Return **False**.`, view(), m({ miss: v }), { g: 1 });
      const h = wh.get(v), z = it.length - 1, last = it[z], same = h === z;
      add('find', `The map says ${v} is at index **${h}**. ${same ? 'That’s already the last cell, and the same steps still work.' : `The last value is ${last}.`}`, view(j => j === h ? 'bad' : j === z ? 'nb' : ''), m({ hit: v }), { g: 1 });
      it[h] = last; add('move', same ? `Copy ${last} onto itself. Nothing changes.` : `Copy **${last}** into the hole. For a moment it’s there twice.`, view(j => j === h || j === z ? 'nb' : ''), m());
      wh.set(last, h); add('fix', `Tell the map that ${last} is at index ${h}.`, view(j => j === h ? 'nb' : ''), m({ put: last }));
      it.pop(); wh.delete(v); add('pop', `Drop the last cell and forget ${v}. ${same ? 'Deleting from the map comes last, so it stays gone.' : 'Nothing had to shift.'}`, view(), m()); };
    add('init', 'Two structures that always describe the same set.', view(), m());
    [10, 20, 30, 40, 20].forEach(ins); rem(20); rem(20); ins(50); rem(50);
    op = 'getRandom()'; add('pick', `Pick a random index from 0 to ${it.length - 1}. Say it’s 1: **${it[1]}**. Because the array has no holes, every value is equally likely. 🎉`, view(j => j === 1 ? 'hit' : ''), m({ hit: it[1] }), { win: 1 });
    return it;
  }, expect: [10, 40, 30],
  quiz: [['LC 381 allows duplicates. What should the map hold for each value?', ['Only the index of its first copy', 'The number of copies in the array', 'The set of all its indexes'], 2, 'You need some index of the value to remove, and you need to update one index of the value you move.'],
    ['When can’t you use swap-with-last?', ['When the array is very long', 'When it holds negative values', 'When the order matters'], 2, 'It moves the last item to the front or middle. If you need the order, use a linked list plus a map, as in LRU Cache.']],
  practice: [[398, 'Random Pick Index', 'random-pick-index', 'Medium'], [381, 'Insert Delete GetRandom O(1) - Duplicates allowed', 'insert-delete-getrandom-o1-duplicates-allowed', 'Hard'], [710, 'Random Pick with Blacklist', 'random-pick-with-blacklist', 'Hard']],
},
{
  id: 'piles', emoji: '🥞', name: 'Pile up by frequency', group: 'Build your own structure',
  signal: 'Always take the most frequent, while counts change', lc: [895, 'Maximum Frequency Stack', 'maximum-frequency-stack', 'Hard'],
  idea: ['A heap can hand you the most frequent item in O(log n). You can do it in O(1) by grouping items **by their count**.',
    'Think of piles of pancakes. When a value arrives for the third time, it goes on pile 3. It’s also still on piles 1 and 2, from its first two visits. The top of the **highest pile** is always the answer.',
    'To pop, take from the highest pile. If that empties it, the highest count drops by exactly one, so you never have to search for the next one.'],
  store: 'A count per value, and one stack per count.', look: 'The top of the highest pile.', why: 'A value on pile 3 is also on piles 1 and 2, so after a pop it’s still where it should be.', cost: 'O(1) for every push and pop.',
  problem: 'Build a stack where `pop` removes the most frequent value. On a tie, the one pushed most recently goes first. Here: push 5, 7, 5, 7, 4, 5, then pop four times.',
  trap: 'Don’t move values between piles when their count changes. Each push adds one pancake and each pop removes one, and that’s all.',
  code: `class FreqStack:
    def __init__(self):
        self.count, self.piles, self.highest = {}, {}, 0¤init

    def push(self, val):
        times = self.count.get(val, 0) + 1¤cnt
        self.count[val] = times¤cnt
        self.piles.setdefault(times, []).append(val)¤put
        self.highest = max(self.highest, times)¤put

    def pop(self):
        val = self.piles[self.highest].pop()¤pop
        self.count[val] -= 1¤pop
        if not self.piles[self.highest]:
            self.highest -= 1¤down
        return val¤ret`, jump: 'Next call ⏭',
  run(add) {
    const cnt = new Map(), piles = [[], [], []], out = []; let high = 0, op = 'An empty stack';
    const m = o => panel('The map: value → how often it’s in the stack', chips([...cnt], o));
    const view = (p, c) => `<div class="op">${op}</div><div class="piles">${piles.map((s, i) => `<div class="${i + 1 === high ? 'high' : ''}"><div>${s.map((v, j) => `<b class="${i === p && j === s.length - 1 ? c : ''}">${v}</b>`).join('')}</div><small>Pile ${i + 1}</small></div>`).join('')}</div>` + facts({ 'Highest pile': high || '–', Popped: out.join(', ') || '–' });
    const nth = n => ['first', 'second', 'third'][n - 1];
    add('init', 'Pile 1 is for first visits, pile 2 for second visits, and so on.', view(), m());
    for (const v of [5, 7, 5, 7, 4, 5]) {
      const f = (cnt.get(v) || 0) + 1; cnt.set(v, f); op = `push(${v})`;
      add('cnt', `This is ${v}’s **${nth(f)}** visit.`, view(), m({ put: v }), { g: 1 });
      const up = f > high; piles[f - 1].push(v); high = Math.max(high, f); add('put', `So it goes on pile ${f}${up ? ', which is now the highest' : ''}.`, view(f - 1, 'new'), m());
    }
    for (let i = 0; i < 4; i++) {
      op = 'pop()'; const h = high, v = piles[h - 1][piles[h - 1].length - 1];
      add('pop', `The highest pile is ${h}. Take its top: **${v}**.`, view(h - 1, 'take'), m({ hit: v }), { g: 1 });
      piles[h - 1].pop(); cnt.set(v, cnt.get(v) - 1); out.push(v);
      if (!piles[h - 1].length) { high--; add('down', `Pile ${h} is empty now, so the highest is pile ${high}. No searching needed.`, view(), m({ put: v })); }
      else if (i < 3) add('ret', `Pile ${h} still has something on it, so it stays the highest.`, view(), m({ put: v }));
    }
    add('ret', `Popped **${out.join(', ')}**: most frequent first, and newest first on a tie. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: [5, 7, 5, 4],
  quiz: [['After pushing 5, 7, 5, 7, 4, 5, how many values are on pile 1?', ['1', '3', '6'], 1, 'One for each different value: 5, 7 and 4. Pile 1 is where first visits go.'],
    ['Top K Frequent Elements also groups by count. Why doesn’t it need stacks?', ['Its counts are final before you answer', 'It’s only asked for small values of k', 'Its numbers arrive already sorted'], 0, 'Here the counts keep changing between questions, so the structure has to keep up.']],
  practice: [[1338, 'Reduce Array Size to The Half', 'reduce-array-size-to-the-half', 'Medium'], [767, 'Reorganize String', 'reorganize-string', 'Medium'], [1224, 'Maximum Equal Frequency', 'maximum-equal-frequency', 'Hard'], [460, 'LFU Cache', 'lfu-cache', 'Hard'], [432, 'All O`one Data Structure', 'all-oone-data-structure', 'Hard']],
},
];

// The nine NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[217, 'Contains Duplicate', 'contains-duplicate', 'Easy'], 'Is it already in the set? Then it’s a duplicate.'],
  [[242, 'Valid Anagram', 'valid-anagram', 'Easy'], 'Count letters up for one word and down for the other. All zeros means yes.'],
  [[1, 'Two Sum', 'two-sum', 'Easy'], 'Look for `target - num` among the numbers you’ve passed.'],
  [[49, 'Group Anagrams', 'group-anagrams', 'Medium'], 'Words with the same sorted letters share one key.'],
  [[347, 'Top K Frequent Elements', 'top-k-frequent-elements', 'Medium'], 'Put each number in the bucket for its count, then read from the top.'],
  [[271, 'Encode and Decode Strings', 'encode-and-decode-strings', 'Medium', 1], 'Write each word’s length in front of it, like `4#code`.'],
  [[238, 'Product of Array Except Self', 'product-of-array-except-self', 'Medium'], 'Multiply everything on the left by everything on the right.'],
  [[36, 'Valid Sudoku', 'valid-sudoku', 'Medium'], 'Keep a set per row, column and box. The box is `(row // 3, col // 3)`.'],
  [[128, 'Longest Consecutive Sequence', 'longest-consecutive-sequence', 'Medium'], 'Only start counting at `x` if `x - 1` isn’t there.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
