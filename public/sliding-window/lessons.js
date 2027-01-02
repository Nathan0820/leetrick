// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const pad = (arr, n) => [...arr, ...Array(Math.max(0, n - arr.length)).fill('')];

const tags = (ptr, i, tone = 0) => Object.entries(ptr).map(([k, at], j) => at === i ? `<i class="p${j + tone}">${k}</i>` : '').join('');

// ---------- drawing helpers (return HTML strings) ----------
// A row of cells. ptr: {name: index}. bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, ptr, bars, room = 0, max = 60, tone = 0, frame } = {}) {
  // Pointers are blue, pink, yellow in the order given; tone shifts that, so a second row can start with pink.
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}${ptr ? arr.map((_, i) => `<div class="ptrs">${tags(ptr, i, tone)}</div>`).join('') : ''}${frame ? `<i class="frame" style="grid-area:1/${frame[0] + 1}/2/${frame[1] + 2}"></i>` : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

const hills = (a, cls, ptr, unit) => `<div class="hills">${a.map((v, x) => `<div class="col"><div class="hill ${cls(x)}" style="height:${v * unit + 12}px"><b>${v}</b></div><small>${x}</small><div class="ptrs">${tags(ptr, x)}</div></div>`).join('')}</div>`;
// The panel under the drawing. A third entry gives a chip a color class.
const chips = list => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : '<em>Nothing yet</em>'}</div>`;
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;

const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// A row with a lit window from l to r. fresh: the cell that just came in. out: class for cells outside, before: only those on the left.
// text: shown under the window (pass '' to keep its space).
const strip = (arr, l, r, { tone = 'a', fresh = -1, out, before = 'dim', ptr = { left: l, right: r }, text, names, max } = {}) => row(arr, {
  names, max, cls: x => x < l || x > r ? out ?? (x < l ? before : '') : x === fresh ? tone === 'a' ? 'now' : tone + ' ring' : tone,
  frame: r < l ? null : [l, r], ptr: r < l ? {} : ptr, bars: text !== undefined && text !== '' && r >= l ? [[l, r, 'plain', text]] : [], room: text === undefined ? 0 : 1 });

const LESSONS = [
// ------------------------------------------------------------------ fixed size
{
  id: 'one-in-one-out', emoji: '🪟', name: 'One in, one out', group: 'A window of fixed size',
  signal: 'Every block of exactly k items', lc: [2461, 'Maximum Sum of Distinct Subarrays With Length K', 'maximum-sum-of-distinct-subarrays-with-length-k', 'Medium'],
  idea: ['Two neighboring blocks of length k share almost everything. Only **one item enters and one leaves**. So never recount a block. Just fix what changed.',
    'That works for anything you can both add and take back: a sum, a count, or a map of how often each number appears.',
    'The map is the star here. If it holds k different keys while the window has k numbers, then no number repeats. One look at its size replaces a whole check.'],
  good: 'It has k numbers and k different ones.', move: 'Every step, once the window is full.', why: 'Every block of length k appears exactly once as the window slides.', cost: 'O(n) time and O(k) space.',
  problem: 'Return the largest sum of a subarray of length `k` whose numbers are all different, or 0. Here: `nums = [1,5,2,2,9,4,3]`, `k = 3`.',
  trap: 'Delete a key when its count drops to 0. Otherwise `len(count)` still counts numbers that left long ago.',
  code: `def maximumSubarraySum(nums, k):
    count, total, best = {}, 0, 0¤init
    for right, num in enumerate(nums):
        count[num] = count.get(num, 0) + 1¤in
        total += num¤in
        if right >= k:
            old = nums[right - k]¤out
            total -= old¤out
            count[old] -= 1¤out
            if count[old] == 0:¤out
                del count[old]¤out
        if len(count) == k:¤check
            best = max(best, total)¤check
    return best¤done`, jump: 'Next block ⏭',
  run(add) {
    const a = [1, 5, 2, 2, 9, 4, 3], k = 3, c = {}; let t = 0, best = 0, at;
    const m = () => panel('🧾', 'How often each number is inside', chips(Object.entries(c)));
    const view = (l, r, o = {}) => strip(a, l, r, { text: r >= l ? 'sum ' + t : '', ...o }) + facts({ Best: best });
    add('init', 'Start with an empty window. We’ll keep a sum and a count of each number.', view(0, -1), m());
    a.forEach((x, r) => {
      c[x] = (c[x] || 0) + 1; t += x;
      const l = Math.max(0, r - k + 1), o = r - k;
      add('in', `**${x}** comes in.`, view(o >= 0 ? o : l, r, { fresh: r }), m(), r >= k - 1 ? { g: 1 } : {});
      if (o >= 0) { const y = a[o]; t -= y; if (!--c[y]) delete c[y]; add('out', `**${y}** goes out. ${c[y] ? `There’s still another ${y} inside.` : 'It was the only one, so its key is deleted.'}`, view(l, r), m()); }
      if (r >= k - 1) { const n = Object.keys(c).length, ok = n === k, more = ok && t > best; if (more) { best = t; at = l; } add('check', ok ? `${n} keys for 3 numbers, so they’re all different. The sum is ${t}${more ? ', **a new best**' : ''}.` : `Only ${n} keys for 3 numbers. Something repeats, so skip this block.`, view(l, r, { tone: ok ? 'hit' : 'bad' }), m()); }
    });
    add('done', `The best block has sum **${best}**. 🎉`, strip(a, at, at + k - 1, { tone: 'hit', text: 'sum ' + best }) + facts({ Best: best }), m(), { win: 1 });
    return best;
  }, expect: 16,
  quiz: [['Which of these can you **not** update by simply undoing the item that leaves?', ['The sum of the window', 'The largest number in the window', 'The number of vowels in the window'], 1, 'If the largest number leaves, you don’t know who’s second. That’s what the deque lesson is for.'],
    ['How many windows of length k does an array of n numbers have?', ['n − k', 'n − k − 1', 'n − k + 1'], 2, 'With n = k there’s exactly one window, and that settles the + 1.']],
  practice: [[1456, 'Maximum Number of Vowels in a Substring of Given Length', 'maximum-number-of-vowels-in-a-substring-of-given-length', 'Medium'], [1343, 'Number of Sub-arrays of Size K and Average Greater than or Equal to Threshold', 'number-of-sub-arrays-of-size-k-and-average-greater-than-or-equal-to-threshold', 'Medium'], [2090, 'K Radius Subarray Averages', 'k-radius-subarray-averages', 'Medium'], [1052, 'Grumpy Bookstore Owner', 'grumpy-bookstore-owner', 'Medium']],
},
{
  id: 'whats-left', emoji: '🃏', name: 'Look at what’s left', group: 'A window of fixed size',
  signal: 'Take items only from the two ends', lc: [1423, 'Maximum Points You Can Obtain from Cards', 'maximum-points-you-can-obtain-from-cards', 'Medium'],
  idea: ['You take k cards, each from the left or the right end. That sounds like a tree of choices. But look at the cards you **don’t** take: they’re always one block in the middle.',
    'That block has a fixed length, n − k. The more it’s worth, the less you get. So find the **cheapest** block of that length and leave it on the table.',
    'Whenever a problem takes things from both ends, turn it around and ask what the middle must look like.'],
  good: 'Exactly n − k cards, the ones that stay.', move: 'Every step, since the length is fixed.', why: 'Each way to split k cards between the ends leaves one block, and each block matches one split.', cost: 'O(n) time. The idea needs O(1) space, and only `cards[:size]` makes a copy.',
  problem: 'Take exactly `k` cards, one at a time, from either end of the row. Return the most points you can get. Here: `cards = [9,2,7,1,3,8,4]`, `k = 3`.',
  trap: 'Taking the larger end each time looks tempting, but it’s wrong. With `[1,100,2,3]` and `k = 2`, it takes 3 and 2 and never sees the 100.',
  code: `def maxScore(cards, k):
    size = len(cards) - k¤init
    left_behind = cheapest = sum(cards[:size])¤init
    for right in range(size, len(cards)):
        left_behind += cards[right] - cards[right - size]¤slide
        cheapest = min(cheapest, left_behind)¤slide
    return sum(cards) - cheapest¤done`, jump: 'Next block ⏭',
  run(add) {
    const a = [9, 2, 7, 1, 3, 8, 4], k = 3, z = 4, sum = 34; let rest = 19, least = 19, at = 0;
    const m = l => panel('🃏', 'In your hand, and on the table', chips([['you get', sum - rest], ['left behind', rest], ['cheapest so far', least]]));
    const view = (l, o) => strip(a, l, l + z - 1, { text: 'stays, ' + rest, out: 'g2', ...o });
    add('init', 'Seven cards, and you take three. So a block of **four** stays. First, leave the first four, worth 19. Green cards are yours.', view(0), m());
    for (let r = z; r < 7; r++) { const o = r - z; rest += a[r] - a[o]; const more = rest < least; if (more) { least = rest; at = o + 1; }
      add('slide', `Leave the ${a[r]} instead of the ${a[o]}. The block is now worth ${rest}${more ? ', **the cheapest so far**' : ', which isn’t cheaper'}.`, view(o + 1), m(), { g: 1 }); }
    rest = least; add('done', `Leave the block worth ${least}. All cards are worth ${sum}, so you get ${sum} − ${least} = **${sum - least}**. 🎉`, view(at, { ptr: {} }), m(), { win: 1 });
    return sum - least;
  }, expect: 21,
  quiz: [['Minimum Operations to Reduce X to Zero (LC 1658) removes numbers from both ends until they add up to x. What do you search for in the middle?', ['The longest block with sum total − x', 'The shortest block with sum x', 'The block with the smallest sum'], 0, 'The fewest removals means the most numbers stay. And what stays must add up to total − x.'],
    ['What does the window look like when k equals n?', ['It covers every card', 'It holds just one card', 'It’s empty'], 2, 'Nothing stays behind, so you get everything. The code handles this without a special case.']],
  practice: [[1658, 'Minimum Operations to Reduce X to Zero', 'minimum-operations-to-reduce-x-to-zero', 'Medium'], [2516, 'Take K of Each Character From Left and Right', 'take-k-of-each-character-from-left-and-right', 'Medium'], [2091, 'Removing Minimum and Maximum From Array', 'removing-minimum-and-maximum-from-array', 'Medium']],
},
{
  id: 'around-the-corner', emoji: '🎡', name: 'Slide around the circle', group: 'A window of fixed size',
  signal: 'The array is circular, or you may rotate it', lc: [2134, 'Minimum Swaps to Group All 1’s Together II', 'minimum-swaps-to-group-all-1s-together-ii', 'Medium'],
  idea: ['Two tricks in one. First: all the 1s must end up side by side, so they’ll fill a window **as long as the number of 1s**. You just don’t know which window.',
    'Pick any window. Every 0 inside has to be swapped with a 1 from outside. So the cost is the number of 0s inside, and the best window is the one that already has the **most 1s**.',
    'Second: in a circle, the window may run past the end and continue at the front. `index % n` does that for you, with no need to copy the array.'],
  good: 'As long as the number of 1s, with as many 1s as possible.', move: 'Every step, all the way around.', why: 'A circle has n starting points, and the loop tries each one.', cost: 'O(n) time. The idea needs O(1) space, and only `nums[:size]` makes a copy.',
  problem: 'The array is a circle. Return the fewest swaps that bring all 1s together. Here: `nums = [1,1,0,0,0,1,0,1]`.',
  trap: 'Count starting points, not right edges. A plain loop over the right edge would miss every window that wraps around.',
  code: `def minSwaps(nums):
    n, size = len(nums), sum(nums)¤init
    ones = best = sum(nums[:size])¤init
    for start in range(1, n):
        ones -= nums[start - 1]¤slide
        end = (start + size - 1) % n¤slide
        ones += nums[end]¤slide
        best = max(best, ones)¤slide
    return size - best¤done`, jump: 'Next window ⏭',
  run(add) {
    const a = [1, 1, 0, 0, 0, 1, 0, 1], n = 8, z = 4; let ones = 2, best = 2, at = 0;
    const m = () => panel('🎡', 'Ones inside the window', chips([['now', ones], ['zeros to swap', z - ones], ['best', best]]));
    const view = (s, c = 'a') => row(a, { label: 'After index 7 comes index 0 again', names: range(0, 7), cls: x => (x - s + n) % n < z ? c : 'dim', ptr: c === 'hit' ? {} : { start: s, end: (s + z - 1) % n } });
    add('init', 'There are four 1s, so the window has length **4**. The first one holds two 1s.', view(0), m());
    for (let s = 1; s < n; s++) { const e = (s + z - 1) % n; ones += a[e] - a[s - 1]; const more = ones > best; if (more) { best = ones; at = s; }
      add('slide', `A ${a[s - 1]} goes out, and a ${a[e]} comes in${e === 0 ? ' **from the front**, because the window wraps around' : ''}. That makes ${s1(ones, 'one')}${more ? ', **a new best**' : ''}.`, view(s), m(), { g: 1 }); }
    ones = best; add('done', `The best window already has ${best} of the four 1s. So **${z - best}** swap is enough. 🎉`, view(at, 'hit'), m(), { win: 1 });
    return z - best;
  }, expect: 1,
  quiz: [['Why is the number of 0s in the window equal to the number of swaps?', ['Every 0 has to move one step at a time to the end', 'Each swap trades a 0 inside for a 1 outside', 'The array has as many 0s as 1s'], 1, 'The window has room for every 1. So for each 0 inside, there’s exactly one 1 still outside.'],
    ['What’s another common way to handle a circular array?', ['Write the array twice in a row', 'Sort the array first', 'Reverse the second half'], 0, 'In `nums + nums`, every circular window is an ordinary one. It just needs more memory.']],
  practice: [[1652, 'Defuse the Bomb', 'defuse-the-bomb', 'Easy'], [1888, 'Minimum Number of Flips to Make the Binary String Alternating', 'minimum-number-of-flips-to-make-the-binary-string-alternating', 'Medium'], [1151, 'Minimum Swaps to Group All 1’s Together', 'minimum-swaps-to-group-all-1s-together', 'Medium', 1]],
},
{
  id: 'word-by-word', emoji: '🧱', name: 'Slide word by word', group: 'A window of fixed size',
  signal: 'The pieces are longer than one letter', lc: [30, 'Substring with Concatenation of All Words', 'substring-with-concatenation-of-all-words', 'Hard'],
  idea: ['If all words have length 2, a solution is made of blocks of two letters. So move in **steps of a whole word**. The window then looks like the ones you know, only with words instead of letters.',
    'But a solution might start at an odd index. So run the whole thing once for **each offset**: start at 0, then at 1. That covers every possible start.',
    'If a word appears too often, drop words from the left until it fits. A word that isn’t on the list is always too often, so it empties the window by itself.'],
  good: 'No word appears more often than allowed.', move: 'While the newest word appears too often.', why: 'Every start index belongs to exactly one offset.', cost: 'O(n · word length) time.',
  problem: 'Find every index where all the words appear back to back, in any order. All words have the same length. Here: `s = "abcdcdabef"`, `words = ["ab","cd"]`.',
  trap: 'A list can contain the same word twice. Compare counts, not sets.',
  code: `from collections import Counter

def findSubstring(s, words):
    width, need, answer = len(words[0]), Counter(words), []¤init
    for offset in range(width):
        left, window = offset, Counter()¤start
        for right in range(offset, len(s) - width + 1, width):
            word = s[right:right + width]¤take
            window[word] += 1¤take
            while window[word] > need[word]:
                window[s[left:left + width]] -= 1¤drop
                left += width¤drop
            if right + width - left == width * len(words):
                answer.append(left)¤hit
    return answer¤done`, jump: 'Next offset ⏭',
  run(add) {
    const s = 'abcdcdabef', W = ['ab', 'cd'], out = [], z = 2; let h = {};
    const m = () => panel('🧱', 'Words in the window (one of each allowed)', chips([['ab', h.ab || 0], ['cd', h.cd || 0], ...Object.keys(h).filter(w => !W.includes(w) && h[w]).map(w => [w, h[w]])]));
    const view = (l = 0, r = -1, f, c = 'a') => row([...s], { label: 's, two letters at a time', names: range(0, 9), cls: x => x >= f && x < f + z ? 'now' : x >= l && x < r ? c : x < l ? 'dim' : '', bars: range(0, 4).map(k => l % 2 + k * 2).filter(k => k >= l && k < r).map(k => [k, k + 1, c, s.slice(k, k + 2)]), room: 1 }) + facts({ 'Found at': out.length ? out.join(', ') : '–' });
    add('init', 'Each word has two letters, so we slide two letters at a time.', view(), m());
    for (let o = 0; o < z; o++) {
      let l = o; h = {}; add('start', `Offset **${o}**: the words start at index ${o}, ${o + 2}, ${o + 4} and so on.`, view(o), m(), { g: 1 });
      for (let r = o; r <= s.length - z; r += z) {
        const w = s.slice(r, r + z), need = W.includes(w) ? 1 : 0; h[w] = (h[w] || 0) + 1;
        const over = h[w] > need;
        add('take', `Next word: **${w}**. ${!need ? 'It isn’t on the list.' : over ? 'Now it’s in there twice.' : 'It’s on the list.'}`, view(l, r + z, r), m());
        if (over) { while (h[w] > need) { h[s.slice(l, l + z)]--; l += z; } add('drop', need ? `Drop words from the left until ${w} appears only once.` : 'Nothing with this word can work. Drop everything and start after it.', view(l, r + z), m()); }
        if (r + z - l === z * W.length) { out.push(l); add('hit', `The window holds all the words. **Index ${l}** is an answer.`, view(l, r + z, -9, 'hit'), m()); }
      }
    }
    add('done', `Both offsets are done. The answers are **${out.join(' and ')}**. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: [0, 4],
  quiz: [['The words have length 5. How many offsets do you need?', ['1', '5', 'As many as there are words'], 1, 'Starting at 0, 1, 2, 3 or 4 covers every index. Offset 5 would repeat offset 0.'],
    ['Why move in steps of a whole word?', ['The words in the window stay lined up', 'It avoids looking at the first letters', 'Python slices are faster that way'], 0, 'So one word enters, one leaves, and all the counts stay valid.']],
  practice: [[438, 'Find All Anagrams in a String', 'find-all-anagrams-in-a-string', 'Medium'], [1297, 'Maximum Number of Occurrences of a Substring', 'maximum-number-of-occurrences-of-a-substring', 'Medium'], [1876, 'Substrings of Size Three with Distinct Characters', 'substrings-of-size-three-with-distinct-characters', 'Easy']],
},
{
  id: 'rolling-code', emoji: '🎰', name: 'Turn the window into a number', group: 'A window of fixed size',
  signal: 'Compare or remember many substrings of one length', lc: [1461, 'Check If a String Contains All Binary Codes of Size K', 'check-if-a-string-contains-all-binary-codes-of-size-k', 'Medium'],
  idea: ['Storing every substring of length k costs k letters each time. Instead, read the window as **one number**, just like the digits of a price tag. Then comparing two windows is comparing two numbers.',
    'The number is easy to slide. Multiply by the base, which moves all digits one place up. Add the new digit. Then `% base ** k` cuts off the digit that left.',
    'With 0s and 1s, the base is 2. For letters you’d use a larger base and a large prime to keep the numbers small. That’s called a **rolling hash**.'],
  good: 'It has k digits.', move: 'Every step. The remainder drops the old digit.', why: 'Two windows of length k have the same code only if they’re the same.', cost: 'O(n) time, no matter how large k is.',
  problem: 'Does the string contain **every** binary code of length `k`? Here: `s = "00001011100"`, `k = 3`.',
  trap: 'Don’t store codes before the window is full. After one digit, `0` looks just like the code for `000`.',
  code: `def hasAllCodes(s, k):
    seen, code = set(), 0¤init
    for i, digit in enumerate(s):
        code = (code * 2 + int(digit)) % 2 ** k¤roll
        if i >= k - 1:
            seen.add(code)¤add
    return len(seen) == 2 ** k¤done`, jump: 'Next code ⏭',
  run(add) {
    const s = [...'00001011100'], k = 3, seen = new Set(), b = x => x.toString(2).padStart(3, '0'); let c = 0;
    const m = h => panel('🎰', 'All eight codes. Green ones we’ve seen', chips(range(0, 7).map(x => [b(x), x, seen.has(x) ? x === h ? 'got now' : 'got' : ''])));
    const view = (l, r, o) => strip(s, l, r, { max: 46, text: '', ptr: { i: r }, ...o });
    add('init', 'There are 2³ = 8 codes to find. We start with the code 0 and no digits.', view(0, -1), m());
    s.forEach((d, i) => {
      const p = c; c = (c * 2 + +d) % 8; const l = Math.max(0, i - 2), f = p * 2 + +d;
      add('roll', `${p} × 2 + ${d} = ${f}${f > 7 ? `, and the remainder by 8 is **${c}**. The old 1 is gone` : i > 2 ? '. The digit that left was a 0' : ''}.`, view(l, i, { fresh: i, text: i > 1 ? 'code ' + c : '' }), m(), i >= 2 ? { g: 1 } : {});
      if (i > 1) { const old = seen.has(c); seen.add(c); add('add', old ? `We already know **${b(c)}**, so nothing changes.` : `**${b(c)}** is new. That’s ${seen.size} of 8.`, view(l, i, { text: 'code ' + c }), m(c)); }
    });
    add('done', 'All eight codes appear, so the answer is **true**. 🎉', view(0, -1), m(), { win: 1 });
    return seen.size === 8;
  }, expect: true,
  quiz: [['With letters and a prime modulus, two **different** windows may get the same number. What do you do then?', ['Use a smaller prime number', 'Ignore it, since it can never really happen', 'Compare the actual letters as well'], 2, 'That’s called a collision. Checking the letters costs O(k), but only on the rare match.'],
    ['Repeated DNA Sequences (LC 187) has four letters. Which base fits?', ['Base 2', 'Base 4', 'Base 26'], 1, 'Four letters are four digits: 0, 1, 2 and 3. Ten of them easily fit into one number.']],
  practice: [[187, 'Repeated DNA Sequences', 'repeated-dna-sequences', 'Medium'], [28, 'Find the Index of the First Occurrence in a String', 'find-the-index-of-the-first-occurrence-in-a-string', 'Easy'], [718, 'Maximum Length of Repeated Subarray', 'maximum-length-of-repeated-subarray', 'Medium'], [1044, 'Longest Duplicate Substring', 'longest-duplicate-substring', 'Hard']],
},
// ------------------------------------------------------------------ stretch and shrink
{
  id: 'two-baskets', emoji: '🧺', name: 'At most k kinds', group: 'Stretch and shrink',
  signal: 'The longest stretch with a limited number of kinds', lc: [904, 'Fruit Into Baskets', 'fruit-into-baskets', 'Medium'],
  idea: ['Always take the next fruit. If the window breaks the rule, drop from the left **until it’s fine again**. Then measure it. That’s the heartbeat of every window with a changing size.',
    'Why is that enough? If a window has too many kinds, making it longer never helps. So once a left edge fails, it fails for every later right edge too, and it’s gone for good.',
    'To know the number of kinds at any time, keep a count per kind. When a count reaches 0, delete the key. Then `len(count)` is your answer.'],
  good: 'It has at most two kinds.', move: 'While there are three kinds.', why: 'A part of a good window is always good. So the first left edge that works gives the longest window.', cost: 'O(n) time. Each fruit enters once and leaves at most once.',
  problem: 'You walk along a row of trees and take one fruit from each, but you have only two baskets, each for one kind. Return the longest stretch you can pick. Here: `fruits = [1,2,1,3,3,1,3,2]`.',
  trap: 'Use `while`, not `if`, to shrink. One dropped fruit may not be enough to get rid of a kind.',
  code: `def totalFruit(fruits):
    count, left, best = {}, 0, 0¤init
    for right, kind in enumerate(fruits):
        count[kind] = count.get(kind, 0) + 1¤take
        while len(count) > 2:
            old = fruits[left]¤drop
            count[old] -= 1¤drop
            if count[old] == 0:¤drop
                del count[old]¤drop
            left += 1¤drop
        best = max(best, right - left + 1)¤fit
    return best¤done`, jump: 'Next fruit ⏭',
  run(add) {
    const a = [1, 2, 1, 3, 3, 1, 3, 2], F = ['', '🍎', '🍌', '🍇'], c = {}; let l = 0, best = 0, at;
    const m = () => panel('🧺', 'Your baskets', chips(Object.entries(c).map(([k, v]) => [F[k], v])));
    const view = (r, o) => strip(a.map(x => F[x]), l, r, { names: a, text: r >= l ? r - l + 1 : '', ...o }) + facts({ Longest: best });
    add('init', 'Two empty baskets. 1 is an apple, 2 a banana, and 3 grapes.', view(-1), m());
    a.forEach((x, r) => {
      c[x] = (c[x] || 0) + 1; const n = Object.keys(c).length; let d = 0;
      add('take', `Take ${F[x]}. ${n > 2 ? 'That’s **three** kinds, one too many.' : n === 1 ? 'That’s one kind, which is fine.' : 'Two kinds, which is fine.'}`, view(r, { fresh: r, tone: n > 2 ? 'bad' : 'a' }), m(), { g: 1 });
      while (Object.keys(c).length > 2) { const y = a[l]; if (!--c[y]) delete c[y]; l++; d++; add('drop', `Drop ${F[y]} from the left. ${c[y] ? `There’s still another ${F[y]}, so keep going.` : `That was the last ${F[y]}, and its basket is free.`}`, view(r, { tone: c[y] ? 'bad' : 'a' }), m()); }
      if (r - l + 1 > best || d) { const more = r - l + 1 > best; if (more) { best = r - l + 1; at = [l, r]; } add('fit', more ? `This stretch has length **${best}**, a new best.` : `This stretch has length ${r - l + 1}. The best is still ${best}.`, view(r, { tone: more ? 'hit' : 'a' }), m()); }
    });
    l = at[0]; add('done', `The longest stretch has **${best}** fruits. 🎉`, view(at[1], { tone: 'hit', ptr: {} }), m(), { win: 1 });
    return best;
  }, expect: 5,
  quiz: [['There’s a `while` inside a `for`. Why is it still O(n)?', ['The inner loop runs at most twice per fruit', 'The window never gets longer than k', 'The left edge moves n times at most'], 2, 'It never goes back. So all the shrinking together costs n steps, not n per fruit.'],
    ['For which rule does this pattern **fail**?', ['Every number appears at least twice', 'Every number appears at most twice', 'The window has at most 5 zeros'], 0, 'Making such a window longer or shorter can both break and fix the rule. The lesson “Fix the number of kinds” rescues it.']],
  practice: [[340, 'Longest Substring with At Most K Distinct Characters', 'longest-substring-with-at-most-k-distinct-characters', 'Medium', 1], [159, 'Longest Substring with At Most Two Distinct Characters', 'longest-substring-with-at-most-two-distinct-characters', 'Medium', 1], [2958, 'Length of Longest Subarray With at Most K Frequency', 'length-of-longest-subarray-with-at-most-k-frequency', 'Medium'], [1695, 'Maximum Erasure Value', 'maximum-erasure-value', 'Medium']],
},
{
  id: 'never-shrink', emoji: '🦺', name: 'Never shrink', group: 'Stretch and shrink',
  signal: 'You only need the length of the longest window', lc: [1004, 'Max Consecutive Ones III', 'max-consecutive-ones-iii', 'Medium'],
  idea: ['Flipping at most k zeros really means this: find the longest window with **at most k zeros**. You never have to flip anything.',
    'Now a neat shortcut. Say you’ve already found a window of length 5. Would you ever care about one of length 4? No! So don’t let the window shrink. If it’s bad, **slide** it: one in, one out, same length.',
    'It grows only when a longer window really works. So at the end, its size is the answer, and you don’t even need a `best` variable.'],
  good: 'It has at most k zeros.', move: 'By one step, and only if the window is bad.', why: 'The size only grows when a good window of that size exists, and a shorter one could never win.', cost: 'O(n) time and O(1) space.',
  problem: 'Flip at most `k` zeros. Return the longest run of 1s you can get. Here: `nums = [1,1,0,0,1,1,0,1,1]`, `k = 1`.',
  trap: 'The window you end with may itself be bad. Only its **length** is right. If you need the actual window, use the version with `while`.',
  code: `def longestOnes(nums, k):
    left = zeros = 0¤init
    for right, num in enumerate(nums):
        zeros += num == 0¤take
        if zeros > k:
            zeros -= nums[left] == 0¤slide
            left += 1¤slide
    return len(nums) - left¤done`, jump: 'Next number ⏭',
  run(add) {
    const a = [1, 1, 0, 0, 1, 1, 0, 1, 1], n = 9; let l = 0, z = 0;
    const m = r => panel('🦺', 'What we track', chips([['zeros', z], ['allowed', 1], ['window size', r - l + 1]]));
    const view = (r, o) => strip(a, l, r, { text: r >= l ? r - l + 1 : '', ...o });
    add('init', 'At most **one** zero may be inside. Watch the size: it will never go down.', view(-1), m(-1));
    for (let r = 0; r < n; r++) {
      if (!a[r]) z++; const bad = z > 1;
      add('take', bad ? `Take ${a[r]}. The window has ${z} zeros, so this size doesn’t work here.` : `Take ${a[r]}. The window is fine, so it **grows** to ${r - l + 1}.`, view(r, { fresh: r, tone: bad ? 'bad' : 'a' }), m(r), { g: 1 });
      if (bad) { const y = a[l]; if (!y) z--; l++; add('slide', `Let one number go on the left. The size is back to ${r - l + 1}${z > 1 ? ', and it’s still a bad window. That’s fine: we’re only looking for something **longer**' : ''}.`, view(r, { tone: z > 1 ? 'bad' : 'a' }), m(r)); }
    }
    add('done', `The final size is **${n - l}**, and that’s the answer. 🎉`, view(n - 1, { tone: 'hit' }), m(n - 1), { win: 1 });
    return n - l;
  }, expect: 5,
  quiz: [['Longest Repeating Character Replacement (LC 424) never lowers its “most common” count. Why is that okay?', ['The count always fixes itself a few steps later on', 'Only a higher count can give a longer window', 'Every letter appears equally often'], 1, 'It’s the same idea. An outdated count can’t make the window grow, and we don’t care about shorter ones.'],
    ['When does this trick **not** work?', ['When you need the shortest window', 'When k is larger than the number of zeros', 'When the array has only zeros'], 0, 'For the shortest window you have to shrink. That’s the whole point there.']],
  practice: [[1493, 'Longest Subarray of 1’s After Deleting One Element', 'longest-subarray-of-1s-after-deleting-one-element', 'Medium'], [2024, 'Maximize the Confusion of an Exam', 'maximize-the-confusion-of-an-exam', 'Medium'], [1208, 'Get Equal Substrings Within Budget', 'get-equal-substrings-within-budget', 'Medium'], [487, 'Max Consecutive Ones II', 'max-consecutive-ones-ii', 'Medium', 1]],
},
{
  id: 'look-outside', emoji: '🔭', name: 'Judge the outside', group: 'Stretch and shrink',
  signal: 'Replace or remove one part so the rest is fine', lc: [1234, 'Replace the Substring for Balanced String', 'replace-the-substring-for-balanced-string', 'Medium'],
  idea: ['You may replace one part of the string with anything you like. So what’s **inside** the window doesn’t matter at all, because you’ll overwrite it. What matters is what’s **outside**.',
    'If each letter appears at most n / 4 times outside, you can fill the window with whatever is missing. If one letter appears more often than that, no filling can fix it.',
    'We want the **shortest** window this time, so the rhythm turns around. Stretch until it’s good. Then shrink as long as it **stays** good, and measure while you shrink.'],
  good: 'Outside, no letter appears more than n / 4 times.', move: 'While the window is still good.', why: 'For each right edge, you shrink to the shortest good window.', cost: 'O(n) time and O(1) space.',
  problem: 'The string has only the letters Q, W, E, R. Each should appear n / 4 times. Return the length of the shortest part you must replace. Here: `s = "WWEQRQQW"`.',
  trap: 'The answer can be 0. The string may already be balanced, and then you replace nothing.',
  code: `from collections import Counter

def balancedString(s):
    outside, limit = Counter(s), len(s) // 4¤init
    best, left = len(s), 0¤init
    for right, letter in enumerate(s):
        outside[letter] -= 1¤take
        while (left < len(s)
               and all(outside[c] <= limit for c in "QWER")):
            best = min(best, right - left + 1)¤good
            outside[s[left]] += 1¤good
            left += 1¤good
    return best¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'WWEQRQQW'], n = 8, o = { Q: 3, W: 3, E: 1, R: 1 }; let l = 0, best = 8, at = [0, 7];
    const over = () => 'QWER'.split('').filter(c => o[c] > 2);
    const m = () => panel('🔭', 'Letters outside the window (at most 2 each)', chips(Object.entries(o).map(([k, v]) => [k, v, v > 2 ? 'miss' : ''])));
    const view = (r, x) => strip(s, l, r, { text: r >= l ? r - l + 1 : '', out: '', ...x }) + facts({ Shortest: best });
    add('init', 'Eight letters, so each should appear **twice**. Right now, W and Q appear three times.', view(-1), m());
    for (let r = 0; r < n; r++) {
      o[s[r]]--; const v = over();
      add('take', `**${s[r]}** moves into the window. Outside, ${v.length ? `${v.join(' and ')} ${v.length > 1 ? 'are' : 'is'} still over the limit.` : 'everything is within the limit. **Good window!**'}`, view(r, { fresh: r, tone: v.length ? 'a' : 'hit' }), m(), { g: 1 });
      while (l < n && !over().length) { const z = r - l + 1, more = z < best; if (more) { best = z; at = [l, r]; } const y = s[l]; o[y]++; l++; add('good', `Length ${z} works${more ? ', **a new best**' : ''}. Can it be shorter? Let the ${y} go. ${over().length ? `Now ${y} is over the limit outside again.` : 'Still good!'}`, view(r, { tone: over().length ? 'a' : 'hit' }), m()); }
    }
    l = at[0]; o.Q = 2; o.W = 2; add('done', `It’s enough to replace **${best}** letters: ${s.slice(at[0], at[1] + 1).join('')} could become ER. 🎉`, view(at[1], { tone: 'hit', ptr: {} }), m(), { win: 1 });
    return best;
  }, expect: 2,
  quiz: [['You want the **shortest** good window. When do you measure it?', ['Inside the loop that shrinks', 'After the loop that shrinks', 'Only once, at the very end'], 0, 'Every time the window is still good, it’s a candidate. After the loop it’s already too short.'],
    ['`s` has 12 letters, and Q appears 7 times. How short can the window be at best?', ['3', '7', '4'], 2, 'Only 3 may stay outside, so at least 4 of the Qs have to be inside.']],
  practice: [[209, 'Minimum Size Subarray Sum', 'minimum-size-subarray-sum', 'Medium'], [2904, 'Shortest and Lexicographically Smallest Beautiful String', 'shortest-and-lexicographically-smallest-beautiful-string', 'Medium'], [1574, 'Shortest Subarray to be Removed to Make Array Sorted', 'shortest-subarray-to-be-removed-to-make-array-sorted', 'Medium']],
},
{
  id: 'sort-then-slide', emoji: '🪜', name: 'Sort first, then slide', group: 'Stretch and shrink',
  signal: 'You may pick any elements, not just neighbors', lc: [1838, 'Frequency of the Most Frequent Element', 'frequency-of-the-most-frequent-element', 'Medium'],
  idea: ['Windows need neighbors, but here you may pick **any** numbers. So bring the ones that belong together next to each other: sort the array.',
    'Which number should everyone become? You can only go up, so choose the largest in the group. And the cheapest numbers to raise are the ones **just below** it. In a sorted array, that’s a window ending there.',
    'The cost is the empty space above the bars: `target × length − sum`. Sliding keeps the sum up to date, so you know the cost right away.'],
  good: 'Raising everyone to the last number costs at most k.', move: 'While it costs too much.', why: 'Skipping a closer number for one further away only makes it more expensive.', cost: 'O(n log n) time for the sort.',
  problem: 'In one step you add 1 to a number, and you have at most `k` steps. How many equal numbers can you get? Here: `nums = [9,1,6,4,5]`, `k = 4`.',
  trap: 'Sorting is only allowed because the order doesn’t matter here. If the problem says **subarray**, keep your hands off.',
  code: `def maxFrequency(nums, k):
    nums.sort()¤init
    left = total = best = 0¤init
    for right, target in enumerate(nums):
        total += target¤take
        window = right - left + 1¤take
        while target * window - total > k:
            total -= nums[left]¤drop
            left += 1¤drop
            window -= 1¤drop
        best = max(best, window)¤fit
    return best¤done`, jump: 'Next target ⏭',
  run(add) {
    const a = [1, 4, 5, 6, 9], k = 4; let l = 0, t = 0, best = 0, at;
    const cost = r => r < l ? 0 : a[r] * (r - l + 1) - t;
    const m = r => panel('🪜', 'Steps needed', chips([['cost', cost(r)], ['allowed', k], ['best', best]]));
    const view = (r, c = 'a') => hills(a, x => x < l || x > r ? '' : c, { left: l, right: r }, 13);
    add('init', 'Sort the numbers. Then raise each group to its **largest** number.', view(-1), m(-1));
    a.forEach((x, r) => {
      t += x; const c = cost(r);
      add('take', `The target is **${x}**. Raising everyone in the window to it costs ${c}${c > k ? ', which is too much' : ''}.`, view(r, c > k ? 'bad' : 'a'), m(r), { g: 1 });
      while (cost(r) > k) { t -= a[l]; l++; add('drop', `${a[l - 1]} is the furthest away. Drop it, and the cost falls to ${cost(r)}.`, view(r, cost(r) > k ? 'bad' : 'a'), m(r)); }
      const more = r - l + 1 > best; if (more) { best = r - l + 1; at = [l, r]; }
      add('fit', `${s1(r - l + 1, 'number')} can become ${x}${more ? ', **a new best**' : ''}.`, view(r, more ? 'win' : 'a'), m(r));
    });
    l = at[0]; t = a.slice(at[0], at[1] + 1).reduce((x, y) => x + y); add('done', `**${best}** numbers can become equal: raise 4 and 5 to 6. 🎉`, view(at[1], 'win'), m(at[1]), { win: 1 });
    return best;
  }, expect: 3,
  quiz: [['Why is the target always a number that’s already in the array?', ['The problem doesn’t allow new values', 'Anything higher only costs more', 'Sorting would no longer work'], 1, 'If everyone stops at the largest number in the group, nobody has to climb any further.'],
    ['Pick k scores so that the highest and lowest are as close as possible (LC 1984). How?', ['Sort, then check every window of size k', 'Take the k smallest scores', 'Try all pairs of scores'], 0, 'In sorted order, the closest group of k always stands side by side.']],
  practice: [[1984, 'Minimum Difference Between Highest and Lowest of K Scores', 'minimum-difference-between-highest-and-lowest-of-k-scores', 'Easy'], [2779, 'Maximum Beauty of an Array After Applying Operation', 'maximum-beauty-of-an-array-after-applying-operation', 'Medium'], [2009, 'Minimum Number of Operations to Make Array Continuous', 'minimum-number-of-operations-to-make-array-continuous', 'Hard']],
},
{
  id: 'light-switches', emoji: '💡', name: 'Track bits in one number', group: 'Stretch and shrink',
  signal: 'No two numbers may share a bit', lc: [2401, 'Longest Nice Subarray', 'longest-nice-subarray', 'Medium'],
  idea: ['Think of every number as a row of light switches. Two numbers can live together only if no switch is on in **both**. So in a good window, each switch is on at most once.',
    'Then a single number can remember everything: `used_bits`, with every switch that’s taken. `used_bits & num` tells you if `num` clashes. `used_bits | num` adds it.',
    'And here’s the lovely part. Because nobody shares a switch, you can take a number out again with `used_bits ^ num`. Normally, OR can’t be undone.'],
  good: 'No bit is on twice.', move: 'While the new number clashes with `used_bits`.', why: 'If two numbers clash, they clash in every window that has both.', cost: 'O(n) time and O(1) space.',
  problem: 'A subarray is nice if no two of its numbers share a bit. Return the length of the longest one. Here: `nums = [5,2,8,3,16,4]`.',
  trap: 'Taking out with `^` only works while the bits don’t overlap. If they may, as in LC 3097, keep a **count for each bit** instead.',
  code: `def longestNiceSubarray(nums):
    used_bits = left = best = 0¤init
    for right, num in enumerate(nums):
        while used_bits & num:¤clash
            used_bits ^= nums[left]¤drop
            left += 1¤drop
        used_bits |= num¤take
        best = max(best, right - left + 1)¤take
    return best¤done`, jump: 'Next number ⏭',
  run(add) {
    const a = [5, 2, 8, 3, 16, 4], B = [16, 8, 4, 2, 1]; let u = 0, l = 0, best = 0, at;
    const bin = x => x.toString(2).padStart(5, '0');
    const m = () => panel('💡', 'Switches in use', chips([['used_bits', bin(u)], ['longest', best]]));
    const view = (r, y, clash) => grid([['', ...B], ...a.map(x => [x, ...B.map(b => x & b ? 1 : 0)])], (i, j) => { if (!i || !j) return 'head slim' + (i && i - 1 >= l && i - 1 <= r ? ' lit' : ''); const x = a[i - 1], on = x & B[j - 1], w = i - 1 >= l && i - 1 <= r; return 'slim ' + (i - 1 === y ? on ? clash && u & B[j - 1] ? 'bad' : 'now' : '' : w ? on ? clash && a[y] & B[j - 1] ? 'bad' : 'a' : '' : 'dim'); }, 54);
    add('init', 'Each row is a number, and each column a switch. No switch has been used yet.', view(-1), m());
    a.forEach((x, r) => {
      let first = true;
      if (u & x) { add('clash', `**${x}** wants a switch that’s already on.`, view(r - 1, r, 1), m(), { g: 1 }); first = false; }
      while (u & x) { u ^= a[l]; l++; add('drop', `Take ${a[l - 1]} out, so its switches are free again. ${u & x ? 'There’s still a clash.' : `Now ${x} fits.`}`, view(r - 1, r, 1), m()); }
      u |= x; const more = r - l + 1 > best; if (more) { best = r - l + 1; at = [l, r]; }
      add('take', `**${x}** moves in. The window has length ${r - l + 1}${more ? ', a new best' : ''}.`, view(r), m(), first ? { g: 1 } : {});
    });
    l = at[0]; add('done', `The longest nice subarray has length **${best}**. 🎉`, view(at[1]), m(), { win: 1 });
    return best;
  }, expect: 4,
  quiz: [['The numbers go up to one billion, which takes 30 bits. How long can a nice subarray be, if every number is at least 1?', ['At most 15', 'At most 1,000', 'At most 30'], 2, 'Every number uses at least one switch, and there are only 30.'],
    ['How do you keep the OR of a window where bits **may** overlap?', ['Use `^` to remove the number', 'Count how many numbers have each bit', 'Sort the numbers by their highest bit'], 1, 'A bit switches off only when its count drops to 0. That’s 30 small counters.']],
  practice: [[3097, 'Shortest Subarray With OR at Least K II', 'shortest-subarray-with-or-at-least-k-ii', 'Medium'], [3209, 'Number of Subarrays With AND Value of K', 'number-of-subarrays-with-and-value-of-k', 'Hard'], [3171, 'Find Subarray With Bitwise OR Closest to K', 'find-subarray-with-bitwise-or-closest-to-k', 'Hard']],
},
{
  id: 'fix-the-kinds', emoji: '🎨', name: 'Fix the number of kinds', group: 'Stretch and shrink',
  signal: 'Growing the window can both help and hurt', lc: [395, 'Longest Substring with At Least K Repeating Characters', 'longest-substring-with-at-least-k-repeating-characters', 'Medium'],
  idea: ['Every letter in the window must appear **at least k times**. Here the usual window gets stuck. A new letter may ruin it, or it may be just what was missing. So should you grow or shrink?',
    'Remove the doubt by deciding one thing in advance: how many **different letters** the window may have. With that fixed, the rule is clear again: too many kinds, shrink. Otherwise, grow.',
    'Then simply try every number of kinds from 1 to 26. That’s 26 easy passes instead of one impossible pass.'],
  good: 'Every letter inside appears at least k times.', move: 'While there are more kinds than this round allows.', why: 'The best window has some number of kinds, and one of the rounds uses exactly that number.', cost: 'O(26 · n) time, which is still linear.',
  problem: 'Return the length of the longest substring in which every letter appears at least `k` times. Here: `s = "cabab"`, `k = 2`.',
  trap: 'Shrink because of the **kinds**, not because a letter is still too rare. A rare letter may get company later.',
  code: `from collections import Counter

def longestSubstring(s, k):
    best = 0
    for kinds in range(1, len(set(s)) + 1):
        count, left = Counter(), 0¤start
        for right, letter in enumerate(s):
            count[letter] += 1¤take
            while len(count) > kinds:
                count[s[left]] -= 1¤drop
                if count[s[left]] == 0:¤drop
                    del count[s[left]]¤drop
                left += 1¤drop
            if all(times >= k for times in count.values()):
                best = max(best, right - left + 1)¤good
    return best¤done`, jump: 'Next round ⏭',
  run(add) {
    const s = [...'cabab'], k = 2; let c = {}, best = 0, l = 0, at = [0, -1];
    const m = () => panel('🎨', 'Letters in the window (each needs 2)', chips(Object.entries(c).map(([x, v]) => [x, v, v >= k ? 'got' : ''])));
    const view = (r, K, o) => strip(s, l, r, o) + facts({ 'Kinds allowed': K, Best: best });
    for (let K = 1; K <= 3; K++) {
      c = {}; l = 0; add('start', `Round ${K}: at most **${s1(K, 'kind')}** of letter in the window.`, view(-1, K), m(), { g: 1 });
      s.forEach((x, r) => {
        c[x] = (c[x] || 0) + 1; const n = Object.keys(c).length, from = l;
        add('take', n > K ? `Take **${x}**. That’s ${n} kinds, too many for this round.` : `Take **${x}**. ${s1(n, 'kind')}, fine.`, view(r, K, { fresh: r, tone: n > K ? 'bad' : 'a' }), m());
        while (Object.keys(c).length > K) { if (!--c[s[l]]) delete c[s[l]]; l++; }
        if (l > from) add('drop', `Drop ${s.slice(from, l).join(' and ')} from the left. Back to ${s1(K, 'kind')}.`, view(r, K), m());
        if (Object.values(c).every(v => v >= k)) { best = Math.max(best, r - l + 1); at = [l, r]; add('good', `Every letter appears at least twice. **Length ${r - l + 1}** works!`, view(r, K, { tone: 'hit' }), m()); }
      });
    }
    l = at[0]; c = { a: 2, b: 2 }; add('done', `The longest one is **${s.slice(at[0], at[1] + 1).join('')}**, with length ${best}. 🎉`, strip(s, at[0], at[1], { tone: 'hit', ptr: {} }) + facts({ Best: best }), m(), { win: 1 });
    return best;
  }, expect: 4,
  quiz: [['The string has a million letters, but only a, b and c. How many rounds do you need?', ['3', '26', 'A million'], 0, 'A window can’t have more kinds than the whole string. That’s what `len(set(s))` is for.'],
    ['What do you gain by fixing the number of kinds?', ['The counts no longer have to be updated', 'You always know whether to grow or shrink', 'The first window you find is the best'], 1, 'Growing never lowers the number of kinds, and shrinking never raises it. That one-way street is what a window needs.']],
  practice: [[1763, 'Longest Nice Substring', 'longest-nice-substring', 'Easy'], [2953, 'Count Complete Substrings', 'count-complete-substrings', 'Hard'], [2067, 'Number of Equal Count Substrings', 'number-of-equal-count-substrings', 'Medium', 1]],
},
// ------------------------------------------------------------------ count
{
  id: 'count-by-end', emoji: '🧮', name: 'Count by the right end', group: 'Count windows',
  signal: 'Count subarrays that stay below a limit', lc: [713, 'Subarray Product Less Than K', 'subarray-product-less-than-k', 'Medium'],
  idea: ['Don’t look for subarrays one by one. Ask for each position: how many good ones **end right here**? Every subarray has exactly one end, so you count each of them once.',
    'Once the window is good, all its shorter versions with the same end are good too, because dropping positive numbers from the left only makes the product smaller.',
    'A window of length 4 has four of these: the whole thing, and with one, two or three numbers missing on the left. So you add **the length of the window**.'],
  good: 'The product is less than k.', move: 'While the product is too large.', why: 'Every subarray is counted at its last number, and only there.', cost: 'O(n) time and O(1) space.',
  problem: 'Count the subarrays whose product is **less than** `k`. All numbers are positive. Here: `nums = [2,5,3,4,1]`, `k = 30`.',
  trap: 'If `k` is 0 or 1, nothing works, and the shrinking loop would run past the window. Handle that first.',
  code: `def numSubarrayProductLessThanK(nums, k):
    if k <= 1:
        return 0
    product, left, answer = 1, 0, 0¤init
    for right, num in enumerate(nums):
        product *= num¤take
        while product >= k:
            product //= nums[left]¤drop
            left += 1¤drop
        answer += right - left + 1¤add
    return answer¤done`, jump: 'Next number ⏭',
  run(add) {
    const a = [2, 5, 3, 4, 1], k = 30; let p = 1, l = 0, ans = 0;
    const m = r => panel('🧮', 'Good subarrays that end here', chips(r === undefined ? [] : range(l, r).map(i => [a.slice(i, r + 1).join(' ')])));
    const view = (r, o) => strip(a, l, r, { text: r >= l ? 'product ' + p : '', ...o }) + facts({ Counted: ans });
    add('init', 'The empty product is 1. We’re looking for products **below 30**.', view(-1), m());
    a.forEach((x, r) => {
      p *= x; const bad = p >= k;
      add('take', `Take ${x}. The product is ${p}${bad ? `, which isn’t below ${k}` : ''}.`, view(r, { fresh: r, tone: bad ? 'bad' : 'a' }), m(), { g: 1 });
      while (p >= k) { p /= a[l]; l++; add('drop', `Drop ${a[l - 1]}. The product falls to ${p}.`, view(r), m()); }
      const n = r - l + 1; ans += n; add('add', `The window has length ${n}, so ${n} good subarray${n > 1 ? 's end' : ' ends'} here: **+${n}**.`, view(r, { tone: 'hit' }), m(r));
    });
    add('done', `There are **${ans}** of them. 🎉`, view(a.length - 1), m(), { win: 1 });
    return ans;
  }, expect: 10,
  quiz: [['What would you count with `right - left` instead of `right - left + 1`?', ['Everything except the one-number subarrays', 'Everything except the longest subarrays', 'Exactly the same subarrays'], 0, 'Each end would lose one subarray, and you can see that as the one with just a single number.'],
    ['Why do the numbers have to be positive?', ['Python can’t divide negative numbers', 'Otherwise the window might be empty', 'Otherwise dropping one could raise the product'], 2, 'With zeros or negative numbers, a shorter window isn’t always a smaller product. Then the pattern breaks.']],
  practice: [[2302, 'Count Subarrays With Score Less Than K', 'count-subarrays-with-score-less-than-k', 'Hard'], [3258, 'Count Substrings That Satisfy K-Constraint I', 'count-substrings-that-satisfy-k-constraint-i', 'Easy'], [2743, 'Count Substrings Without Repeating Character', 'count-substrings-without-repeating-character', 'Medium', 1]],
},
{
  id: 'count-by-start', emoji: '🚀', name: 'Count the starts that work', group: 'Count windows',
  signal: 'Count subarrays that contain enough of something', lc: [1358, 'Number of Substrings Containing All Three Characters', 'number-of-substrings-containing-all-three-characters', 'Medium'],
  idea: ['Now the rule is “**at least**”. Once a window has everything it needs, making it longer never hurts. So all the longer versions to the left work as well.',
    'Shrink as long as the window is still complete, and go **one step too far**. Then `left` is the first start that no longer works. So the starts 0, 1, … up to `left − 1` all work.',
    'How many are there? Exactly `left`. So you add `left`, and not the length of the window.'],
  good: 'It has an a, a b and a c.', move: 'While the window is complete, plus the step that breaks it.', why: 'If one start works for this end, every earlier start does too.', cost: 'O(n) time and O(1) space.',
  problem: 'The string has only the letters a, b and c. Count the substrings that contain all three. Here: `s = "aabcba"`.',
  trap: 'Add `left` on **every** step, even if the loop didn’t run this time. The earlier starts still work for the new end.',
  code: `def numberOfSubstrings(s):
    count = {"a": 0, "b": 0, "c": 0}¤init
    left = answer = 0¤init
    for letter in s:
        count[letter] += 1¤take
        while all(count.values()):
            count[s[left]] -= 1¤drop
            left += 1¤drop
        answer += left¤add
    return answer¤done`, jump: 'Next letter ⏭',
  run(add) {
    const s = [...'aabcba'], c = { a: 0, b: 0, c: 0 }; let l = 0, ans = 0;
    const full = () => c.a && c.b && c.c;
    const m = () => panel('🚀', 'Letters in the window', chips(Object.entries(c).map(([k, v]) => [k, v, v ? '' : 'miss'])));
    const view = (r, o) => strip(s, l, r, { names: range(0, 5), ...o }) + facts({ Counted: ans });
    add('init', 'No letters yet. A window is complete when all three counts are above 0.', view(-1), m());
    s.forEach((x, r) => {
      c[x]++; add('take', `Take **${x}**. ${full() ? 'Now all three are inside!' : 'Something is still missing.'}`, view(r, { fresh: r, tone: full() ? 'hit' : 'a' }), m(), { g: 1 });
      while (full()) { const y = s[l]; c[y]--; l++; add('drop', `Drop ${y} from the left. ${full() ? 'Still complete, so go on.' : `Now ${y} is missing. **One step too far**, just as planned.`}`, view(r, { tone: full() ? 'hit' : 'a' }), m()); }
      ans += l; add('add', l ? `${l === 1 ? 'Start 0 works' : l === 2 ? 'Starts 0 and 1 work' : `Starts 0 to ${l - 1} work`} for this end: **+${l}**.` : 'No start works yet: +0.', view(r, { before: 'g2' }), m());
    });
    add('done', `There are **${ans}** substrings with all three letters. 🎉`, view(5), m(), { win: 1 });
    return ans;
  }, expect: 8,
  quiz: [['When do you add `right - left + 1`, and when do you add `left`?', ['For “at most” the length, for “at least” `left`', 'For “at least” the length, for “at most” `left`', 'Always the larger one of the two'], 0, 'With “at most”, the shorter versions are good. With “at least”, the longer ones are.'],
    ['How else could you count “at least”?', ['Count “at most” and then double the result', 'Count all and subtract the bad ones', 'Sort first and count pairs'], 1, 'There are n · (n + 1) / 2 subarrays in total. The ones with too little are an “at most” problem.']],
  practice: [[2962, 'Count Subarrays Where Max Element Appears at Least K Times', 'count-subarrays-where-max-element-appears-at-least-k-times', 'Medium'], [2799, 'Count Complete Subarrays in an Array', 'count-complete-subarrays-in-an-array', 'Medium'], [3325, 'Count Substrings With K-Frequency Characters I', 'count-substrings-with-k-frequency-characters-i', 'Medium'], [2537, 'Count the Number of Good Subarrays', 'count-the-number-of-good-subarrays', 'Medium']],
},
{
  id: 'exactly-k', emoji: '➖', name: 'Exactly = at most − at most', group: 'Count windows',
  signal: 'Count subarrays with exactly k of something', lc: [992, 'Subarrays with K Different Integers', 'subarrays-with-k-different-integers', 'Hard'],
  idea: ['Finding exactly k is awkward for a window. The good starts sit somewhere in the middle: too far left is too many, and too far right is too few. One left edge can’t mark both borders.',
    'But “**at most** k” is easy, as you’ve seen. And everything with at most 2 kinds is made of two groups: exactly 2 kinds, and at most 1 kind.',
    'So subtract: exactly k = at most k − at most (k − 1). You write **one** simple function and call it twice.'],
  good: 'In each pass, it has at most k kinds.', move: 'While there are too many kinds.', why: 'The subtraction removes precisely the subarrays with too few kinds.', cost: 'O(n) time, two passes.',
  problem: 'Count the subarrays with exactly `k` different numbers. Here: `nums = [1,2,1,3,1]`, `k = 2`.',
  trap: 'Don’t try to make one window handle “exactly”. It works on small examples, and then it silently misses some subarrays.',
  code: `def subarraysWithKDistinct(nums, k):
    def at_most(k):
        count, left, total = {}, 0, 0¤start
        for right, num in enumerate(nums):
            count[num] = count.get(num, 0) + 1
            while len(count) > k:
                old = nums[left]¤drop
                count[old] -= 1¤drop
                if count[old] == 0:¤drop
                    del count[old]¤drop
                left += 1¤drop
            total += right - left + 1¤add
        return total¤back
    return at_most(k) - at_most(k - 1)¤done`, jump: 'Next pass ⏭',
  run(add) {
    const a = [1, 2, 1, 3, 1], T = { 2: [], 1: [] }, tot = x => x.reduce((p, q) => p + q, 0);
    const m = () => panel('➖', 'Subarrays ending at each position', chips([2, 1].map(k => ['at most ' + k, T[k].length ? T[k].join(' + ') : '–'])));
    for (const K of [2, 1]) {
      let c = {}, l = 0;
      add('start', `${K === 2 ? 'First' : 'Second'} pass: count the subarrays with **at most ${K}** different number${K > 1 ? 's' : ''}.`, strip(a, 0, -1, { text: '' }), m(), { g: 1 });
      a.forEach((x, r) => {
        c[x] = (c[x] || 0) + 1; const f = l;
        while (Object.keys(c).length > K) { if (!--c[a[l]]) delete c[a[l]]; l++; }
        if (l > f) add('drop', `Taking ${x} makes ${K + 1} kinds. Drop ${a.slice(f, l).join(' and ')} from the left.`, strip(a, l, r, { fresh: r, text: '' }), m());
        T[K].push(r - l + 1); add('add', `The window has length ${r - l + 1}: **+${r - l + 1}**.`, strip(a, l, r, { tone: 'hit', text: '+' + (r - l + 1) }), m());
      });
      add('back', `At most ${K}: **${tot(T[K])}** subarrays.`, strip(a, 0, -1, { text: '' }), m());
    }
    const r = tot(T[2]) - tot(T[1]); add('done', `${tot(T[2])} − ${tot(T[1])} = **${r}** subarrays with exactly 2 different numbers. 🎉`, strip(a, 0, -1, { text: '' }), m(), { win: 1 });
    return r;
  }, expect: 6,
  quiz: [['How do you count windows with **between 3 and 5** kinds?', ['at most 5 − at most 3', 'at most 5 − at most 2', 'at most 3 + at most 5'], 1, 'Take away everything with 2 kinds or fewer. Subtracting “at most 3” would lose the ones with exactly 3.'],
    ['Count subarrays with exactly k odd numbers (LC 1248). What’s another way, without a window?', ['Prefix counts and a hash map', 'Sort the odd numbers first', 'Two heaps, for odd and even'], 0, 'Turn odd into 1 and even into 0. Then it’s “subarray sum equals k” from the hashing site.']],
  practice: [[930, 'Binary Subarrays With Sum', 'binary-subarrays-with-sum', 'Medium'], [1248, 'Count Number of Nice Subarrays', 'count-number-of-nice-subarrays', 'Medium'], [3306, 'Count of Substrings Containing Every Vowel and K Consonants II', 'count-of-substrings-containing-every-vowel-and-k-consonants-ii', 'Medium']],
},
{
  id: 'last-seen', emoji: '📌', name: 'Remember the last positions', group: 'Count windows',
  signal: 'The window needs some items and must avoid others', lc: [2444, 'Count Subarrays With Fixed Bounds', 'count-subarrays-with-fixed-bounds', 'Hard'],
  idea: ['The smallest number in the window must be `minK` and the largest `maxK`. So it needs both numbers, and nothing outside that range. You could manage that with a complicated window. Or you just **remember three positions**.',
    'Where was the last forbidden number? The start has to come after it. Where were the last `minK` and the last `maxK`? The start can’t come after either one, or the window would lose it.',
    'So the good starts run from just after the forbidden one up to the **earlier** of the other two. Count them with one subtraction.'],
  good: 'It has `minK` and `maxK`, and nothing outside that range.', move: 'There’s no left edge. Three remembered positions replace it.', why: 'Those three positions decide completely which starts work for this end.', cost: 'O(n) time and O(1) space.',
  problem: 'Count the subarrays whose smallest number is `minK` and whose largest is `maxK`. Here: `nums = [3,1,5,2,7,5,1]`, `minK = 1`, `maxK = 5`.',
  trap: 'The difference can be negative, when a needed number lies before the forbidden one. That’s what `max(0, …)` is for.',
  code: `def countSubarrays(nums, minK, maxK):
    last_bad = last_min = last_max = -1¤init
    answer = 0¤init
    for i, num in enumerate(nums):
        if num < minK or num > maxK:¤see
            last_bad = i¤see
        if num == minK:¤see
            last_min = i¤see
        if num == maxK:¤see
            last_max = i¤see
        answer += max(0, min(last_min, last_max) - last_bad)¤add
    return answer¤done`, jump: 'Next end ⏭',
  run(add) {
    const a = [3, 1, 5, 2, 7, 5, 1]; let b = -1, lo = -1, hi = -1, ans = 0;
    const m = () => panel('📌', 'Last positions', chips([['last_bad', b], ['last_min', lo], ['last_max', hi]]));
    const view = (i, g) => row(a, { label: 'Yellow is the current end. Green cells are good starts', names: range(0, 6), cls: x => g && x > b && x <= Math.min(lo, hi) ? 'hit' + (x === i ? ' ring' : '') : x === i ? 'now' : x > i ? 'dim' : '', ptr: { last_min: lo, last_max: hi, last_bad: b } }) + facts({ Counted: ans });
    add('init', 'We haven’t seen anything yet, so all three positions are −1.', view(-1), m());
    a.forEach((x, i) => {
      if (x < 1 || x > 5) b = i; if (x === 1) lo = i; if (x === 5) hi = i;
      add('see', x > 5 ? `**${x}** is forbidden. No window may cross it.` : x === 1 ? `**1** is the minimum we need. Remember its position.` : x === 5 ? '**5** is the maximum we need. Remember its position.' : `**${x}** is allowed, but it isn’t special. Nothing to remember.`, view(i), m(), { g: 1 });
      const e = Math.min(lo, hi), n = Math.max(0, e - b); ans += n;
      add('add', n ? `The start must come after ${num(b)} and no later than ${e}. That’s ${s1(n, 'start')}: **+${n}**.` : e < 0 ? 'We haven’t seen both numbers yet: +0.' : `The last ${lo < hi ? 1 : 5} is at ${e}, and the forbidden number at ${b} is in the way: +0.`, view(i, 1), m());
    });
    add('done', `There are **${ans}** such subarrays. 🎉`, view(-1), m(), { win: 1 });
    return ans;
  }, expect: 5,
  quiz: [['Why the **earlier** of the last `minK` and the last `maxK`?', ['It’s always the smaller number', 'The later one may be forbidden', 'The window has to include both'], 2, 'If you start after the earlier one, that number is no longer inside.'],
    ['What happens when `minK` equals `maxK`?', ['It works, both are set together', 'It always returns 0', 'It counts every subarray twice instead of once'], 0, 'The two separate `if`s take care of it. With `elif`, it would fail.']],
  practice: [[795, 'Number of Subarrays with Bounded Maximum', 'number-of-subarrays-with-bounded-maximum', 'Medium'], [2348, 'Number of Zero-Filled Subarrays', 'number-of-zero-filled-subarrays', 'Medium'], [828, 'Count Unique Characters of All Substrings of a Given String', 'count-unique-characters-of-all-substrings-of-a-given-string', 'Hard']],
},
// ------------------------------------------------------------------ memory
{
  id: 'two-queues', emoji: '👑', name: 'Know the max and the min', group: 'Give the window a memory',
  signal: 'The rule uses the largest or smallest in the window', lc: [1438, 'Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit', 'longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit', 'Medium'],
  idea: ['When the largest number leaves the window, who’s next? A single variable can’t tell you. So keep a **line of successors**: everyone who could still become the largest.',
    'When a new number arrives, everyone smaller at the back of the line gives up. The newcomer is larger **and** stays longer, so they’ll never get their turn. That keeps the line sorted, with the largest in front.',
    'For the smallest number, use a second line the other way around. Now you know both ends of the range at any time, and the normal window takes over.'],
  good: 'Largest minus smallest is at most the limit.', move: 'While the difference is too big.', why: 'Whoever gives up is beaten by someone who stays longer, so they can never be the maximum again.', cost: 'O(n) time. Each number joins and leaves each line once.',
  problem: 'Return the length of the longest subarray in which any two numbers differ by at most `limit`. Here: `nums = [4,2,5,9,7,6]`, `limit = 4`.',
  trap: 'Store **indexes** in the lines, not values. Only then can you tell whether the one in front has already left the window.',
  code: `from collections import deque

def longestSubarray(nums, limit):
    largest, smallest, left, best = deque(), deque(), 0, 0¤init
    for right, num in enumerate(nums):
        while largest and nums[largest[-1]] < num:¤push
            largest.pop()¤push
        while smallest and nums[smallest[-1]] > num:¤push
            smallest.pop()¤push
        largest.append(right)¤push
        smallest.append(right)¤push
        while nums[largest[0]] - nums[smallest[0]] > limit:
            left += 1¤drop
            if largest[0] < left:¤drop
                largest.popleft()¤drop
            if smallest[0] < left:¤drop
                smallest.popleft()¤drop
        best = max(best, right - left + 1)¤fit
    return best¤done`, jump: 'Next number ⏭',
  run(add) {
    const a = [4, 2, 5, 9, 7, 6], K = 4, B = [], S = []; let l = 0, best = 0, at;
    const line = q => q.length ? q.map(i => a[i]).join(' › ') : '–';
    const m = () => panel('👑', 'The two lines, front first', chips([['largest', line(B)], ['smallest', line(S)]]));
    const view = (r, c) => hills(a, x => x < l || x > r ? '' : c || 'a', { left: l, right: r }, 13) + facts({ Longest: best });
    add('init', 'Two empty lines: one for the largest numbers, one for the smallest.', view(-1), m());
    a.forEach((x, r) => {
      const g = [], h = []; while (B.length && a[B.at(-1)] < x) g.push(a[B.pop()]); while (S.length && a[S.at(-1)] > x) h.push(a[S.pop()]); B.push(r); S.push(r);
      const d = () => a[B[0]] - a[S[0]], and = q => q.reverse().join(' and ');
      add('push', `**${x}** joins both lines.${g.length ? ` In the first, ${and(g)} give${g.length > 1 ? '' : 's'} up, being smaller.` : ''}${h.length ? ` In the second, ${and(h)} give${h.length > 1 ? '' : 's'} up, being larger.` : ''} ${a[B[0]]} − ${a[S[0]]} = ${d()}${d() > K ? ', too much' : ''}.`, view(r, d() > K ? 'bad' : 'a'), m(), { g: 1 });
      while (d() > K) { l++; if (B[0] < l) B.shift(); if (S[0] < l) S.shift(); add('drop', `Drop ${a[l - 1]} from the left. Now it’s ${a[B[0]]} − ${a[S[0]]} = ${d()}${d() > K ? ', still too much' : ', which is fine'}.`, view(r, d() > K ? 'bad' : 'a'), m()); }
      const more = r - l + 1 > best; if (more) { best = r - l + 1; at = [l, r]; add('fit', `Length **${best}**, a new best.`, view(r, 'win'), m()); }
    });
    l = at[0]; add('done', `The longest one has length **${best}**. 🎉`, view(at[1], 'win'), m(), { win: 1 });
    return best;
  }, expect: 4,
  quiz: [['The line for the largest holds 9, 6, 4. Now a 7 arrives. What’s in it afterward?', ['9, 7', '9, 7, 6, 4', '7'], 0, '6 and 4 give up. The 9 is larger and stays in front until it leaves the window.'],
    ['Why not use a heap instead?', ['A heap can only find the smallest number', 'It works, but costs O(n log n)', 'A heap can’t store indexes'], 1, 'You’d leave old entries inside and throw them away when they reach the top. The deque is simply faster.']],
  practice: [[239, 'Sliding Window Maximum', 'sliding-window-maximum', 'Hard'], [2762, 'Continuous Subarrays', 'continuous-subarrays', 'Medium'], [2398, 'Maximum Number of Robots Within Budget', 'maximum-number-of-robots-within-budget', 'Hard']],
},
{
  id: 'negatives', emoji: '🌊', name: 'When numbers go negative', group: 'Give the window a memory',
  signal: 'The shortest subarray with a large sum, and negative numbers', lc: [862, 'Shortest Subarray with Sum at Least K', 'shortest-subarray-with-sum-at-least-k', 'Hard'],
  idea: ['With negative numbers, the usual window breaks. Taking a number can lower the sum, and dropping one can raise it. So switch to **prefix sums**: the sum from i to j is `prefix[j] − prefix[i]`.',
    'Now keep a line of possible starts. If a newer prefix is **lower or equal**, all higher ones before it give up. The new one is closer and gives a larger sum, so it’s better in every way.',
    'At the front of the line are the lowest prefixes. If the front one already gives enough, note the length and **throw it away**. A later end would only make it longer.'],
  good: 'The sum is at least k.', move: 'The front start leaves as soon as it has been used.', why: 'Starts leave the line only when they’re beaten, or when they’ve had their shortest result.', cost: 'O(n) time and space.',
  problem: 'Return the length of the shortest subarray with a sum of at least `k`, or −1. Here: `nums = [2,-1,4,-3,5,2]`, `k = 6`.',
  trap: 'The prefix array has one more entry than `nums`, starting with a 0. Without it, you’d miss subarrays that begin at index 0.',
  code: `from collections import deque
from itertools import accumulate

def shortestSubarray(nums, k):
    prefix = [0, *accumulate(nums)]¤init
    starts, best = deque(), len(nums) + 1¤init
    for end, total in enumerate(prefix):
        while starts and total - prefix[starts[0]] >= k:
            best = min(best, end - starts.popleft())¤hit
        while starts and prefix[starts[-1]] >= total:
            starts.pop()¤pop
        starts.append(end)¤push
    return best if best <= len(nums) else -1¤done`, jump: 'Next prefix ⏭',
  run(add) {
    const a = [2, -1, 4, -3, 5, 2], k = 6, P = [0]; a.forEach(x => P.push(P.at(-1) + x)); const q = []; let best = 7;
    const m = f => panel('🌊', 'Possible starts, front first', chips(q.map(i => ['prefix ' + P[i], 'at ' + i, i === f ? 'put' : ''])));
    const view = (i, s = -1) => row(['', ...a.map(num)], { label: 'nums', cls: x => !x ? 'none' : s >= 0 && x > s && x <= i ? 'hit' : x > i ? 'dim' : '' }) + row(P, { label: 'prefix sums', names: range(0, 6), cls: x => x === i ? 'now' : x === s ? 'hit' : q.includes(x) ? 'a' : 'dim' }) + facts({ Shortest: best > 6 ? '–' : best });
    add('init', 'Compute the prefix sums. The line of possible starts is still empty. Blue will mean “in the line”.', view(-1), m());
    P.forEach((p, i) => {
      let g = { g: 1 };
      while (q.length && p - P[q[0]] >= k) { const s = q.shift(), n = i - s, more = n < best; best = Math.min(best, n); add('hit', `${p} − ${num(P[s])} = ${p - P[s]} is enough. Length ${n}${more ? ', **a new best**' : ''}. This start has done its job, so it leaves.`, view(i, s), m(), g); g = {}; }
      while (q.length && P[q.at(-1)] >= p) { const s = q.pop(); add('pop', `The new prefix ${p} is lower than ${P[s]}, and it’s closer. So ${P[s]} gives up.`, view(i), m(), g); g = {}; }
      q.push(i); add('push', `Prefix **${p}** joins the back of the line.`, view(i), m(i), g);
    });
    add('done', `The shortest subarray has length **${best}**: 5 + 2 = 7. 🎉`, view(6, 4), m(), { win: 1 });
    return best;
  }, expect: 2,
  quiz: [['Why can a start leave the line after its **first** success?', ['Later ends only make it longer', 'Its prefix sum has changed', 'Two subarrays can’t share a start'], 0, 'We want the shortest. For this start, the first end that works is the closest one.'],
    ['All numbers are positive. What’s the simpler tool?', ['A heap of prefix sums', 'An ordinary window that shrinks', 'Sorting the numbers'], 1, 'Then the sum grows with every number, as in Minimum Size Subarray Sum (LC 209).']],
  practice: [[209, 'Minimum Size Subarray Sum', 'minimum-size-subarray-sum', 'Medium'], [918, 'Maximum Sum Circular Subarray', 'maximum-sum-circular-subarray', 'Medium'], [1499, 'Max Value of Equation', 'max-value-of-equation', 'Hard']],
},
{
  id: 'feed-a-dp', emoji: '🦘', name: 'Let the window feed a DP', group: 'Give the window a memory',
  signal: 'Each answer needs the best of the last k answers', lc: [1696, 'Jump Game VI', 'jump-game-vi', 'Medium'],
  idea: ['The best score at a position is its own number plus the best of the **previous k scores**. Looking at all k each time costs O(n · k).',
    'But “the best of the last k” is just the maximum of a sliding window. The only new thing: the window slides over **answers you’re still computing**, not over the input.',
    'So use the line of successors again. The front is the best place to jump from. Fronts that are too far away leave, and weaker scores at the back give up.'],
  good: 'It holds the last k scores.', move: 'When the front is more than k steps away.', why: 'You only ever need the maximum, and the front of the line is the maximum.', cost: 'O(n) time instead of O(n · k).',
  problem: 'Start at index 0 and jump forward at most `k` steps at a time until you reach the end. Return the largest sum of the numbers you land on. Here: `nums = [3,-2,-5,4,-1,-6,2]`, `k = 2`.',
  trap: 'First throw out the front that’s too old, then use the front. The other way around, you’d jump too far.',
  code: `from collections import deque

def maxResult(nums, k):
    score, candidates = [nums[0]], deque([0])¤init
    for i in range(1, len(nums)):
        if candidates[0] < i - k:
            candidates.popleft()¤old
        score.append(nums[i] + score[candidates[0]])¤jump
        while (candidates¤push
               and score[candidates[-1]] <= score[i]):¤push
            candidates.pop()¤push
        candidates.append(i)¤push
    return score[-1]¤done`, jump: 'Next position ⏭',
  run(add) {
    const a = [3, -2, -5, 4, -1, -6, 2], k = 2, n = 7, S = [3], q = [0];
    const m = () => panel('🦘', 'Places to jump from, best first', chips(q.map(i => ['score ' + S[i], 'at ' + i])));
    const view = (i, f) => row(a.map(num), { label: 'nums', cls: x => x === i ? 'now' : '' }) + row(pad(S.map(num), n), { label: 'Best score at each position', names: range(0, 6), cls: x => x >= S.length ? 'ghost' : x === f ? 'hit' : x === i ? 'now' : q.includes(x) ? 'a' : 'dim' });
    add('init', 'You start at index 0, so its score is 3. Blue scores are in the line.', view(0), m());
    for (let i = 1; i < n; i++) {
      let g = { g: 1 };
      if (q[0] < i - k) { const o = q.shift(); add('old', `Index ${o} is more than ${k} steps away from ${i}. It leaves the front.`, view(i), m(), g); g = {}; }
      const f = q[0]; S.push(a[i] + S[f]); add('jump', `Jump to ${i} from the best place, index ${f}: ${num(S[f])} ${a[i] < 0 ? '−' : '+'} ${Math.abs(a[i])} = **${num(S[i])}**.`, view(i, f), m(), g);
      const out = []; while (q.length && S[q.at(-1)] <= S[i]) out.push(num(S[q.pop()])); q.push(i);
      add('push', `${out.length ? `${out.reverse().join(' and ')} give${out.length > 1 ? '' : 's'} up, because ${num(S[i])} is at least as good and closer to the end.` : 'Nobody in the line is weaker.'} The score ${num(S[i])} joins the back.`, view(i), m());
    }
    add('done', `The best score at the end is **${S[6]}**. 🎉`, view(6), m(), { win: 1 });
    return S[6];
  }, expect: 6,
  quiz: [['You want the **smallest** cost instead of the largest score. What changes?', ['Go through the array from right to left', 'Use a stack instead of a deque', 'Scores at the back that are larger give up'], 2, 'The line is then sorted with the smallest in front. Everything else stays the same.'],
    ['When does O(n · k) become a real problem?', ['When k is about as large as n', 'When the numbers are negative', 'When all scores are equal'], 0, 'With both at 100,000, that’s ten billion steps. The deque needs about 200,000.']],
  practice: [[1425, 'Constrained Subsequence Sum', 'constrained-subsequence-sum', 'Hard'], [1871, 'Jump Game VII', 'jump-game-vii', 'Medium'], [2944, 'Minimum Number of Coins for Fruits', 'minimum-number-of-coins-for-fruits', 'Medium']],
},
{
  id: 'sorted-window', emoji: '⚖️', name: 'Keep the window sorted', group: 'Give the window a memory',
  signal: 'Median, k-th smallest or closest value in each window', lc: [480, 'Sliding Window Median', 'sliding-window-median', 'Hard'],
  idea: ['The median is the number in the middle **once they’re sorted**. Sorting every window again costs a lot, and yet only one number has changed.',
    'So keep a second copy of the window that’s always sorted. Binary search finds where the new number belongs and where the old one sits. Put one in, take one out, and the order is intact.',
    'Then you can read anything about the order directly: the median, the third smallest, or the closest value to x.'],
  good: 'It has k numbers.', move: 'Every step, once the window is full.', why: 'The sorted copy always has exactly the numbers in the window.', cost: 'O(n · k) at worst, because inserting shifts the list. In Python that’s fast in practice.',
  problem: 'Return the median of every window of size `k`. Here: `nums = [5,2,8,1,9,4]`, `k = 3`.',
  trap: 'For an even k, the median is the average of the **two** middle numbers. `window[~(k // 2)]` counts from the back, so the same line covers both cases.',
  code: `from bisect import bisect_left, insort

def medianSlidingWindow(nums, k):
    window, answer = [], []¤init
    for right, num in enumerate(nums):
        insort(window, num)¤in
        if right >= k:
            old = nums[right - k]¤out
            del window[bisect_left(window, old)]¤out
        if right >= k - 1:
            middle = window[k // 2] + window[~(k // 2)]¤mid
            answer.append(middle / 2)¤mid
    return answer¤done`, jump: 'Next median ⏭',
  run(add) {
    const a = [5, 2, 8, 1, 9, 4], k = 3, W = [], out = [];
    const m = () => panel('⚖️', 'Medians so far', chips(out.map((x, i) => ['window ' + (i + 1), x])));
    const view = (l, r, f, c) => strip(a, l, r, { fresh: f === undefined ? -1 : r }) + row(pad(W, 4), { label: 'The same numbers, sorted', cls: x => x >= W.length ? 'none' : W[x] === f ? 'now' : W[x] === c ? 'hit' : 'a' });
    add('init', 'Two views of the same window: in the original order, and sorted.', view(0, -1), m());
    a.forEach((x, r) => {
      W.push(x); W.sort((p, q) => p - q); add('in', `Binary search finds the place for **${x}**. It goes in, and the order stays right.`, view(Math.max(0, r - k), r, x), m(), r >= k - 1 ? { g: 1 } : {});
      if (r >= k) { const o = a[r - k]; W.splice(W.indexOf(o), 1); add('out', `**${o}** has left the window, so find it in the sorted copy and delete it.`, view(r - k + 1, r), m()); }
      if (r >= k - 1) { out.push(W[1]); add('mid', `The middle one is **${W[1]}**. That’s the median.`, view(r - k + 1, r, undefined, W[1]), m()); }
    });
    add('done', `The medians are **${out.join(', ')}**. 🎉`, view(3, 5), m(), { win: 1 });
    return out;
  }, expect: [5, 2, 8, 4],
  quiz: [['The window gets very large, say 100,000 numbers. Which tool has a better worst case?', ['Two heaps that delete lazily', 'Sorting each window from scratch', 'A deque of successors'], 0, 'One heap for the lower half and one for the upper half. Old numbers are removed only when they reach the top.'],
    ['Is there a pair within k positions whose values differ by at most t (LC 220)? What do you check for each new x?', ['Only the median of the window', 'Its two neighbors in the sorted window', 'The first and last number in the window'], 1, 'If neither neighbor is close enough, nobody else is either.']],
  practice: [[2653, 'Sliding Subarray Beauty', 'sliding-subarray-beauty', 'Medium'], [220, 'Contains Duplicate III', 'contains-duplicate-iii', 'Hard'], [1825, 'Finding MK Average', 'finding-mk-average', 'Hard']],
},
{
  id: 'two-windows', emoji: '👯', name: 'Two windows, no overlap', group: 'Give the window a memory',
  signal: 'Pick two separate subarrays with the best total', lc: [1477, 'Find Two Non-overlapping Sub-arrays Each With Target Sum', 'find-two-non-overlapping-sub-arrays-each-with-target-sum', 'Medium'],
  idea: ['Two windows that must not touch: trying all pairs is slow. So let one window slide, and have the other one **wait in a list**.',
    'For every position, remember the shortest good window that ends **before** it. When you find a new good window starting at `left`, its best partner is already written down at `best_until[left]`.',
    'The list never looks past `left`, so the two can’t overlap. This works for sums, lengths and values, and it’s how you handle three windows as well.'],
  good: 'Its sum is exactly the target.', move: 'While the sum is too large.', why: 'Of the two windows, one comes second. When you reach that one, the best first one is already known.', cost: 'O(n) time and space.',
  problem: 'Find two subarrays that don’t overlap, each with sum `target`. Return the smallest total length, or −1. All numbers are positive. Here: `arr = [1,2,1,1,5,1,3,1]`, `target = 4`.',
  trap: 'Look up `best_until[left]`, not `best_until[right]`. The second one may contain a window that overlaps yours.',
  code: `def minSumOfLengths(arr, target):
    INF = float("inf")¤init
    best_until = [INF] * (len(arr) + 1)¤init
    left = total = 0¤init
    answer = INF¤init
    for right, num in enumerate(arr):
        total += num¤take
        while total > target:
            total -= arr[left]¤drop
            left += 1¤drop
        best_until[right + 1] = best_until[right]¤copy
        if total == target:
            size = right - left + 1¤hit
            answer = min(answer, size + best_until[left])¤hit
            shorter = min(best_until[right], size)¤hit
            best_until[right + 1] = shorter¤hit
    return answer if answer < INF else -1¤done`, jump: 'Next number ⏭',
  run(add) {
    const a = [1, 2, 1, 1, 5, 1, 3, 1], n = 8, I = Infinity, B = [I]; let l = 0, t = 0, ans = I, f = x => x === I ? '–' : x;
    const m = () => panel('👯', 'What we know', chips([['sum', t], ['target', 4], ['answer', f(ans)]]));
    const view = (r, o, p = -1) => strip(a, l, r, { text: r >= l ? 'sum ' + t : '', ...o }) + row(pad(B.map(f), n + 1), { label: 'best: the shortest good window in the first i numbers', names: range(0, n), cls: x => x >= B.length ? 'ghost' : x === p ? 'now' : 'g4', max: 52 });
    add('init', 'The first 0 numbers contain no window, so `best_until[0]` is empty.', view(-1), m());
    a.forEach((x, r) => {
      t += x; const over = t > 4, y = l; add('take', `Take ${x}. The sum is ${t}${over ? ', too large' : ''}.`, view(r, { fresh: r, tone: over ? 'bad' : 'a' }), m(), { g: 1 });
      while (t > 4) t -= a[l++];
      if (l > y) add('drop', `Drop ${a.slice(y, l).join(' and ')} from the left. The sum is ${t}${l > r ? ', and the window is empty' : ''}.`, view(r), m());
      B.push(B[r]);
      if (t === 4) { const z = r - l + 1, c = z + B[l], more = c < ans; ans = Math.min(ans, c); B[r + 1] = Math.min(B[r], z); add('hit', `**Sum 4** with length ${z}. The window starts at ${l}, so its partner is \`best_until[${l}]\`: ${B[l] === I ? 'there isn’t one yet' : `${B[l]}, and ${z} + ${B[l]} = **${c}**${more ? '' : ', no better'}`}.`, view(r, { tone: 'hit' }, l), m()); }
      else add('copy', `No good window ends here, so copy the last value: ${B[r] === I ? 'still nothing' : B[r]}.`, view(r), m());
    });
    add('done', `The smallest total length is **${ans}**. 🎉`, view(7), m(), { win: 1 });
    return ans;
  }, expect: 5,
  quiz: [['The two windows [1, 3] and [3, 1] would give 2 + 2 = 4. Why isn’t that the answer?', ['They don’t have the same sum', 'They share the 3', 'Two windows can’t have equal length'], 1, 'Both use the same 3. Looking up `best_until[left]` rules that out automatically.'],
    ['How do you find **three** separate windows of size k with the largest sum (LC 689)?', ['Run the same loop three times', 'Take the three largest windows', 'Fix the middle one, and look up the best on each side'], 2, 'One list with the best window to the left, and one with the best to the right.']],
  practice: [[1031, 'Maximum Sum of Two Non-Overlapping Subarrays', 'maximum-sum-of-two-non-overlapping-subarrays', 'Medium'], [689, 'Maximum Sum of 3 Non-Overlapping Subarrays', 'maximum-sum-of-3-non-overlapping-subarrays', 'Hard'], [2555, 'Maximize Win From Two Segments', 'maximize-win-from-two-segments', 'Medium']],
},
];

// The six NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[121, 'Best Time to Buy and Sell Stock', 'best-time-to-buy-and-sell-stock', 'Easy'], 'The left edge is the cheapest day so far. Jump there when you find a lower price.'],
  [[3, 'Longest Substring Without Repeating Characters', 'longest-substring-without-repeating-characters', 'Medium'], 'If the new letter is already inside, drop from the left until it isn’t.'],
  [[424, 'Longest Repeating Character Replacement', 'longest-repeating-character-replacement', 'Medium'], 'The window is fine if its length minus its most common letter is at most k.'],
  [[567, 'Permutation in String', 'permutation-in-string', 'Medium'], 'A window of fixed size with the same letter counts is a permutation.'],
  [[76, 'Minimum Window Substring', 'minimum-window-substring', 'Hard'], 'Stretch until every letter is covered. Then shrink while it still is.'],
  [[239, 'Sliding Window Maximum', 'sliding-window-maximum', 'Hard'], 'Keep a line of candidates, largest in front. Smaller ones at the back give up.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
