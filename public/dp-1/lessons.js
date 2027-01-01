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

const LESSONS = [
// ------------------------------------------------------------------ the state
{
  id: 'turn-it-into-houses', emoji: '🏘️', name: 'Turn it into houses', group: 'Find the right state',
  signal: 'If you take x, you lose x − 1 and x + 1', lc: [740, 'Delete and Earn', 'delete-and-earn', 'Medium'],
  idea: ['Many new problems are old problems in **disguise**. Here you take numbers, and each one that you take destroys the numbers next to it in value. That sounds new. But haven’t you seen this rule before?',
    'It’s House Robber! If you take one house, you can’t take the neighbors. Only here, the houses aren’t places in the array, but **values**. So build the street first: house 3 holds the sum of all the threes.',
    'After that, it’s two lines of code that you already know. Whenever a problem says “if you take this, you can’t take that”, ask yourself: along **which line** are these two neighbors? Often you have to sort or count first to see it.'],
  state: 'The best sum with the values from 0 to v.', step: 'Leave v out, or take all the v’s and jump over v − 1.', why: 'If you take one 3, the 2s and 4s are lost anyway. So take all the 3s.', cost: 'O(n + largest value).',
  problem: 'If you take a number x, you get x points, but all x − 1 and x + 1 disappear. How many points can you get? Here: `[2, 2, 3, 3, 3, 4, 6]`.',
  trap: 'Don’t forget the **empty houses**. There’s no 5 here, so 4 and 6 aren’t neighbors.',
  code: `def deleteAndEarn(nums):
    street = [0] * (max(nums) + 1)¤street
    for num in nums:¤street
        street[num] += num¤street
    before, best = 0, 0
    for points in street:
        before, best = best, max(best, before + points)¤rob
    return best¤done`, jump: 'Next house ⏭',
  run(add) {
    const A = [2, 2, 3, 3, 3, 4, 6], S = Array(7).fill(0), D = Array(7).fill(null); A.forEach(x => S[x] += x);
    const view = (cur, from, h) => row(A, { label: 'The numbers', max: 40, cls: i => cur !== undefined && A[i] === cur ? 'now' : '' }) + row(h ? S.map(x => x || '–') : S.map(() => ''), { label: 'The street: one house for each value', max: 46, names: S.map((_, i) => i), cls: i => i === cur ? 'now' : h ? '' : 'ghost' }) + line(D, 'Best sum up to this house', { cur, from });
    add('street', 'The numbers come in any order. Which of them are neighbors isn’t easy to see.', view(), ''); add('street', 'Build the **street**: house 3 holds 3 + 3 + 3 = 9 points, and house 5 is empty.', view(undefined, undefined, 1), '', { g: 1 });
    S.forEach((p, i) => { const b = D[i - 2] ?? 0, a = D[i - 1] ?? 0; D[i] = Math.max(a, b + p); if (i < 2) { if (i) add('rob', 'The houses 0 and 1 are empty, so the best sum is 0.', view(1, undefined, 1), ''); return; } add('rob', p ? `House **${i}**: leave it out and keep ${a}, or take it: ${b} + ${p} = ${b + p}. The better one is **${D[i]}**.` : `House **${i}** is empty. We keep **${a}**, and the next house has no neighbor to fear.`, view(i, [i - 2, i - 1], 1), '', { g: 1 }); });
    add('done', `The best is **${D[6]}** points: all the threes, and the 6. 🎉`, view(undefined, undefined, 1) + facts({ Points: D[6] }), '', { win: 1 });
    return D[6];
  }, expect: 15,
  quiz: [['The numbers go up to 10⁹, but there are only 1,000 of them. What do you do?', ['Build a street with a billion houses', 'Take the largest number again and again', 'Sort the values, compare neighbors'], 2, 'If two values in the sorted list differ by more than 1, they aren’t neighbors, and you may take both.'],
    ['If you take x, everything up to x − 2 and x + 2 disappears. What changes?', ['You need a second street, just for x + 2', 'Nothing at all', 'You look three houses back'], 2, 'After taking house v, the last house that’s allowed is v − 3.']],
  practice: [[3186, 'Maximum Total Damage With Spell Casting', 'maximum-total-damage-with-spell-casting', 'Medium'], [198, 'House Robber', 'house-robber', 'Medium'], [213, 'House Robber II', 'house-robber-ii', 'Medium'], [2320, 'Count Number of Ways to Place Houses', 'count-number-of-ways-to-place-houses', 'Medium']],
},
{
  id: 'one-joker', emoji: '🃏', name: 'One joker', group: 'Find the right state',
  signal: 'You may break the rule once', lc: [1186, 'Maximum Subarray Sum with One Deletion', 'maximum-subarray-sum-with-one-deletion', 'Medium'],
  idea: ['You know the largest sum of a piece of an array: Kadane’s algorithm. Now you may **delete one number**. Trying every number would be O(n²). But a DP can simply remember whether you’ve already used your chance.',
    'Keep two results side by side. The first one: the best piece that ends here, and the **joker is still in your hand**. The second one: the best piece that ends here, and it’s been played.',
    'How do you get to the second one? Either it was played before, and you add the number as usual. Or you play it **right now**: then this number is left out, and you take over the first result from the place before. This works for every “once” or “at most two times”.'],
  state: 'The best piece that ends here, with the joker or without it.', step: 'Add the number, or play the joker on it.', why: 'It’s only important if the joker is gone, and not where it was played.', cost: 'O(n), with two numbers.',
  problem: 'Find the largest sum of a piece of the array. You may delete one number from it, but at least one must stay. Here: `[3, -4, 5, -6, 7]`.',
  trap: 'At the beginning, the joker can’t have been played yet. So start with **−∞**, or an empty piece sneaks in.',
  code: `def maximumSum(arr):
    keep, used = arr[0], float('-inf')¤init
    best = arr[0]¤init
    for num in arr[1:]:
        used = max(used + num, keep)¤used
        keep = max(keep + num, num)¤keep
        best = max(best, keep, used)¤keep
    return best¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [3, -4, 5, -6, 7], K = [3, null, null, null, null], U = ['−∞', null, null, null, null]; let best = 3;
    const view = (i = -1, w) => row(A.map(num), { label: 'The array', max: 52, cls: k => k === i ? 'now' : '' }) + line(K, 'The joker is still in the hand', { cur: w === 'k' ? i : -1, from: i > 0 ? [i - 1] : [], max: 52 }) + line(U, 'The joker has been played', { cur: w === 'u' ? i : -1, from: w === 'u' ? [i - 1] : [], max: 52 }) + facts({ Best: num(best) });
    add('init', 'The first number: 3. The joker can’t have been played yet, because one number must stay.', view(0), '');
    let k = 3, u = -Infinity; for (let i = 1; i < 5; i++) { const x = A[i], a = u + x, b = k; u = Math.max(a, b); U[i] = u; add('used', `Number **${num(x)}**. Play the joker on it: that leaves ${num(b)}.${i > 1 ? ` Or it was played before: ${num(U[i - 1])} ${x < 0 ? '−' : '+'} ${Math.abs(x)} = ${num(a)}.` : ''}${i > 1 ? ` The better one is **${num(u)}**.` : ' That’s our only choice, so it’s **3**.'}`, view(i, 'u'), '', { g: 1 });
      const o = k; k = Math.max(k + x, x); K[i] = k; best = Math.max(best, k, u); add('keep', o < 0 ? `Without the joker, the old piece is negative. So start again with only **${num(k)}**.` : `Without the joker, it’s the normal Kadane: ${num(o)} ${x < 0 ? '−' : '+'} ${Math.abs(x)} = **${num(k)}**.`, view(i, 'k'), ''); }
    add('done', `The best is **${best}**: 5 and 7, with the joker on the −6. 🎉`, view(), '', { win: 1 });
    return best;
  }, expect: 12,
  quiz: [['You may delete up to **two** numbers. How many results do you keep per place?', ['2', '3', '4'], 1, 'No joker played, one played, and two played.'],
    ['You may **double** one number, and not delete it. What’s the new line for `used`?', ['max(used + x, keep + 2 * x)', 'max(used + 2 * x, keep)', 'max(used, keep) * 2'], 0, 'Played before: add x. Played now: add 2x to the result with the joker still in the hand. (And a new start with 2x, if keep is negative.)']],
  practice: [[1746, 'Maximum Subarray Sum After One Operation', 'maximum-subarray-sum-after-one-operation', 'Medium', 1], [1493, 'Longest Subarray of 1\'s After Deleting One Element', 'longest-subarray-of-1s-after-deleting-one-element', 'Medium'], [152, 'Maximum Product Subarray', 'maximum-product-subarray', 'Medium'], [2321, 'Maximum Score Of Spliced Array', 'maximum-score-of-spliced-array', 'Hard']],
},
{
  id: 'hold-or-not', emoji: '🤲', name: 'Hold it or not', group: 'Find the right state',
  signal: 'Buy and sell, sleep and work, on and off', lc: [714, 'Best Time to Buy and Sell Stock with Transaction Fee', 'best-time-to-buy-and-sell-stock-with-transaction-fee', 'Medium'],
  idea: ['Every evening, you’re in one of **two situations**: you have a stock in your hands, or you don’t. Everything else that happened before is only one number: how much money you have.',
    'Draw the situations as circles, and draw arrows for what you can do. From “nothing”, you can buy. From “stock”, you can sell. Or you **wait** and stay where you are. That’s called a state machine.',
    'Now each circle needs one line of code: the best of all the arrows that lead **into** it. All the stock problems on LeetCode are this same picture, only with a few more circles: a day of rest is one, and at most two sales are four.'],
  state: 'The most money at the end of the day, with a stock or without one.', step: 'Wait, buy or sell.', why: 'With the same situation and more money, you can do everything at least as well.', cost: 'O(n), with two numbers.',
  problem: 'You may buy and sell as often as you like, but hold only one stock at a time. Each sale costs a fee. How much can you earn? Here: the prices `[1, 3, 2, 8, 4, 9]`, and the fee 2.',
  trap: 'Pay the fee only **once** for each round, when you buy or when you sell. Here it’s when you sell.',
  code: `def maxProfit(prices, fee):
    cash, stock = 0, -prices[0]¤init
    for price in prices[1:]:
        sell = stock + price - fee¤cash
        buy = cash - price¤stock
        cash = max(cash, sell)¤cash
        stock = max(stock, buy)¤stock
    return cash¤done`, jump: 'Next day ⏭',
  run(add) {
    const P = [1, 3, 2, 8, 4, 9], C = [0, ...Array(5).fill(null)], S = [-1, ...Array(5).fill(null)];
    const view = (i = -1, w) => row(P, { label: 'The price of each day', max: 48, cls: k => k === i ? 'now' : '' }) + line(C, 'Without a stock', { cur: w === 'c' ? i : -1, from: i > 0 && w ? [i - 1] : [] , max: 48 }) + line(S, 'With a stock', { cur: w === 's' ? i : -1, from: i > 0 && w ? [i - 1] : [], max: 48 });
    add('init', 'The first evening: either we did nothing, or we bought for 1. So we have 0, or **−1** and a stock.', view(0), '');
    for (let i = 1; i < 6; i++) { const p = P[i], a = C[i - 1], b = S[i - 1], s = b + p - 2, y = a - p; C[i] = Math.max(a, s); add('cash', `Day ${i + 1}, price **${p}**. Without a stock: wait with ${a}, or sell for ${num(b)} + ${p} − 2 = ${num(s)}. **${C[i]}** is better.`, view(i, 'c'), '', { g: 1 }); S[i] = Math.max(b, y); add('stock', `With a stock: keep it with ${num(b)}, or buy now for ${a} − ${p} = ${num(y)}. **${num(S[i])}** is better.`, view(i, 's'), ''); }
    add('done', `The most money is **${C[5]}**: buy for 1, sell for 8, buy for 4, sell for 9, and pay two fees. 🎉`, view() + facts({ Money: C[5] }), '', { win: 1 });
    return C[5];
  }, expect: 8,
  quiz: [['After each sale, you must rest for one day. What do you add?', ['A second fee', 'A third situation', 'A loop over all earlier days'], 1, '“Just sold” is a circle of its own. From there, you can’t buy at once.'],
    ['At the end, why do you return `cash` and not the larger one of both?', ['The loop doesn’t calculate it on the last day', 'The number for the stock is always larger', 'An unsold stock isn’t worth anything here'], 2, 'You’ve paid for it and never sold it. So `cash` is never the worse one.']],
  practice: [[309, 'Best Time to Buy and Sell Stock with Cooldown', 'best-time-to-buy-and-sell-stock-with-cooldown', 'Medium'], [123, 'Best Time to Buy and Sell Stock III', 'best-time-to-buy-and-sell-stock-iii', 'Hard'], [122, 'Best Time to Buy and Sell Stock II', 'best-time-to-buy-and-sell-stock-ii', 'Medium'], [1911, 'Maximum Alternating Subsequence Sum', 'maximum-alternating-subsequence-sum', 'Medium']],
},
{
  id: 'swapped-or-not', emoji: '🔀', name: 'Swapped or not', group: 'Find the right state',
  signal: 'A choice at each place, and neighbors must fit', lc: [801, 'Minimum Swaps To Make Sequences Increasing', 'minimum-swaps-to-make-sequences-increasing', 'Hard'],
  idea: ['At each place, you can do one of two things: swap, or leave it. That’s 2ⁿ plans in total. But whether place i is fine depends only on its **neighbor** i − 1. What happened further back doesn’t matter anymore.',
    'So for each place, keep two numbers: the smallest number of swaps if this place is **left alone**, and the smallest number if it’s **swapped**. For the next place, you look at both of them.',
    'There are only four combinations: old or swapped on the left, and old or swapped on the right. Check which ones **fit together**, and take the cheapest. This pattern is everywhere: paint houses, turn dominoes, or flip cards.'],
  state: 'The fewest swaps up to i, if i is left alone, or if it’s swapped.', step: 'From each choice on the left to each one that fits.', why: 'The next place only wants to know which two numbers stand here.', cost: 'O(n), with two numbers.',
  problem: 'You may swap the two numbers at the same place in both arrays. How many swaps do you need until both go strictly up? Here: `[1, 3, 5, 4, 9]` and `[1, 2, 3, 7, 8]`.',
  trap: 'Both conditions can be true **at the same time**. So use two `if`, and no `else`.',
  code: `def minSwap(nums1, nums2):
    keep, swap = 0, 1¤init
    for i in range(1, len(nums1)):
        prev1, prev2 = nums1[i - 1], nums2[i - 1]
        num1, num2 = nums1[i], nums2[i]
        new_keep = new_swap = float('inf')
        if prev1 < num1 and prev2 < num2:  # both or none¤same
            new_keep = keep¤same
            new_swap = swap + 1¤same
        if prev1 < num2 and prev2 < num1:  # only one of them¤cross
            new_keep = min(new_keep, swap)¤cross
            new_swap = min(new_swap, keep + 1)¤cross
        keep, swap = new_keep, new_swap
    return min(keep, swap)¤done`, jump: 'Next place ⏭',
  run(add) {
    const A = [1, 3, 5, 4, 9], B = [1, 2, 3, 7, 8], K = [0, null, null, null, null], S = [1, null, null, null, null];
    const view = (i = -1, end) => row(A, { label: 'First array', max: 48, cls: k => k === i ? 'now' : k === i - 1 ? 'a' : '' }) + row(B, { label: 'Second array', max: 48, cls: k => k === i ? 'now' : k === i - 1 ? 'a' : '' }) + line(K, 'Swaps, if this place is left alone', { cur: i, from: [i - 1], max: 48 }) + line(S, 'Swaps, if this place is swapped', { cur: i, from: [i - 1], max: 48 });
    add('init', 'The first place: leave it for **0**, or swap it for **1**.', view(0), '');
    for (let i = 1; i < 5; i++) { const [a, b, c, d] = [A[i - 1], B[i - 1], A[i], B[i]], st = a < c && b < d, cr = a < d && b < c; let k = Infinity, s = Infinity; if (st) { k = K[i - 1]; s = S[i - 1] + 1; } if (cr) { k = Math.min(k, S[i - 1]); s = Math.min(s, K[i - 1] + 1); } K[i] = k; S[i] = s;
      const t1 = st ? `${a} < ${c} and ${b} < ${d}, so it fits if you swap **both or none**.` : `${a >= c ? `${a} isn’t less than ${c}` : `${b} isn’t less than ${d}`}, so “both or none” **doesn’t work**.`, t2 = cr ? `${a} < ${d} and ${b} < ${c}, so it ${st ? 'also ' : ''}fits if you swap **only one** of them.` : `${a >= d ? `${a} isn’t less than ${d}` : `${b} isn’t less than ${c}`}, so “only one” doesn’t work.`;
      add(cr ? 'cross' : 'same', `Place ${i}. ${t1} ${t2} That gives **${k}** and **${s}**.`, view(i), '', { g: 1 }); }
    const r = Math.min(K[4], S[4]); add('done', `The smaller one at the end is **${r}**. Swap only the 4 and the 7. 🎉`, view() + facts({ Swaps: r }), '', { win: 1 });
    return r;
  }, expect: 1,
  quiz: [['You paint houses in three colors, and neighbors must be different. How many numbers per house?', ['1', '3', '9'], 1, 'One for each color of this house. For each of them, take the cheapest other color of the house before.'],
    ['Why isn’t one number per place enough here?', ['The next place must know what stands here', 'You couldn’t return the answer then', 'Because there are two arrays to read'], 0, 'The cheapest plan up to here may be the wrong one for the next place.']],
  practice: [[926, 'Flip String to Monotone Increasing', 'flip-string-to-monotone-increasing', 'Medium'], [2771, 'Longest Non-decreasing Subarray From Two Arrays', 'longest-non-decreasing-subarray-from-two-arrays', 'Medium'], [1824, 'Minimum Sideway Jumps', 'minimum-sideway-jumps', 'Medium'], [2826, 'Sorting Three Groups', 'sorting-three-groups', 'Medium']],
},
{
  id: 'only-the-remainder', emoji: '➗', name: 'Only the remainder', group: 'Find the right state',
  signal: 'A sum that must be divisible by k', lc: [1262, 'Greatest Sum Divisible by Three', 'greatest-sum-divisible-by-three', 'Medium'],
  idea: ['You look for the largest sum that you can divide by 3. If you remembered all possible sums, there would be far too many. But what does the future really want to know about a sum? Only its **remainder**.',
    'Two sums with the same remainder behave in the same way: whatever you add later, both of them work, or neither does. So the **larger one** is always better, and you can forget the smaller one.',
    'That leaves only three numbers: the largest sum with remainder 0, with remainder 1, and with remainder 2. Always ask: which things look **different** to the future? Everything else, you can throw together.'],
  state: 'The largest sum with each remainder.', step: 'Add x to each of the sums, and see which remainder comes out.', why: 'The remainder of s + x depends only on the remainder of s.', cost: 'O(n · k), and here k is 3.',
  problem: 'Choose some of the numbers, so that their sum is divisible by three, and as large as possible. Here: `[3, 6, 5, 1, 8]`.',
  trap: 'Go through a **copy** of the list. Otherwise, you add the same number twice.',
  code: `def maxSumDivThree(nums):
    best = [0, 0, 0]¤init
    for num in nums:
        for total in best[:]:  # a copy
            total += num¤add
            rest = total % 3¤add
            best[rest] = max(best[rest], total)¤add
    return best[0]¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [3, 6, 5, 1, 8], B = [0, 0, 0];
    const view = (i = -1, ch = [], end) => row(A, { label: 'The numbers', max: 52, cls: k => k === i ? 'now' : k < i || end ? 'a' : '' }) + row(B.map((x, r) => x || (r ? '–' : 0)), { label: 'The largest sum with each remainder', max: 92, names: ['remainder 0', 'remainder 1', 'remainder 2'], cls: r => end ? r ? '' : 'hit' : ch.includes(r) ? 'now' : '' });
    add('init', 'We haven’t taken anything, so the sum is 0, with the remainder 0.', view(), '');
    A.forEach((x, i) => { const old = [...B], ch = [], T = []; for (const s of [...new Set(old)]) { const r = (s + x) % 3; if (s + x > B[r]) { B[r] = s + x; if (!ch.includes(r)) ch.push(r); } T.push(`${s} + ${x} = ${s + x}`); } add('add', `The number **${x}**. ${T.join(', ')}. New best sums: ${ch.sort().map(r => `**${B[r]}** for remainder ${r}`).join(', ') || 'none'}.`, view(i, ch), '', { g: 1 }); });
    add('done', `The largest sum with the remainder 0 is **${B[0]}**: 3 + 6 + 1 + 8. 🎉`, view(-1, [], 1) + facts({ Sum: B[0] }), '', { win: 1 });
    return B[0];
  }, expect: 18,
  quiz: [['You count the pieces of an array whose sum is odd. What do you remember for each place?', ['The sum of each piece that ends at this place', 'The longest odd piece that we’ve seen so far', 'How many odd and even pieces end here'], 2, 'Odd or even is the remainder with 2. An odd number swaps the two counts.'],
    ['The sum must be divisible by 7. How many numbers do you keep?', ['3', '14', '7'], 2, 'One for each remainder from 0 to 6.']],
  practice: [[1524, 'Number of Sub-arrays With Odd Sum', 'number-of-sub-arrays-with-odd-sum', 'Medium'], [2435, 'Paths in Matrix Whose Sum Is Divisible by K', 'paths-in-matrix-whose-sum-is-divisible-by-k', 'Hard'], [1027, 'Longest Arithmetic Subsequence', 'longest-arithmetic-subsequence', 'Medium'], [3202, 'Find the Maximum Length of Valid Subsequence II', 'find-the-maximum-length-of-valid-subsequence-ii', 'Medium']],
},
// ------------------------------------------------------------------ the direction
{
  id: 'start-at-the-end', emoji: '🔚', name: 'Start at the end', group: 'Choose a good direction',
  signal: 'A choice now changes what you may do later', lc: [2140, 'Solving Questions With Brainpower', 'solving-questions-with-brainpower', 'Medium'],
  idea: ['If you answer a question, you must skip the next few. How many, depends on the question that you **take**. From the front, that’s awkward: when you stand at question 5, you’d have to know which earlier ones forbid it.',
    'So turn it around, and ask: “If I **start** at question i, how many points can I still get?” Then the choice is simple. Skip it, and go to i + 1. Or take it, and go to the first question after the break.',
    'Both answers lie further **right**. So calculate from right to left, and everything you need is already there. The rule: if a choice blocks something behind it, the state should look **forward**, and the loop goes backward.'],
  state: 'The most points if you start at question i.', step: 'Skip it, or take it and jump over the break.', why: 'What you did before i doesn’t matter for the points after it.', cost: 'O(n).',
  problem: 'Each question has points and a break. If you solve it, you must skip as many questions as the break says. How many points can you get? Here: `[2,1], [5,3], [4,1], [6,2], [3,1], [4,0]`.',
  trap: 'The jump can go **beyond the end**. So limit it to n, where the answer is 0.',
  code: `def mostPoints(questions):
    n = len(questions)
    best = [0] * (n + 1)¤init
    for i in reversed(range(n)):
        points, skipped = questions[i]
        after = min(n, i + skipped + 1)¤take
        best[i] = max(best[i + 1],¤take
                      points + best[after])¤take
    return best[0]¤done`, jump: 'Next question ⏭',
  run(add) {
    const Q = [[2, 1], [5, 3], [4, 1], [6, 2], [3, 1], [4, 0]], B = [...Array(6).fill(null), 0];
    const view = (i = -1, f = []) => row([...Q.map(q => q[0]), 'end'], { label: 'The points, and below them the break', max: 44, names: [...Q.map(q => `+${q[1]}`), '&nbsp;'], cls: k => k === i ? 'now' : i >= 0 && k > i && k <= i + Q[i]?.[1] ? 'dim' : '' }) + line(B, 'The most points from here', { cur: i, from: f, max: 44 });
    add('init', 'Behind the last question, there are 0 points left. We start **there**.', view(6), '');
    for (let i = 5; i >= 0; i--) { const [p, r] = Q[i], a = Math.min(6, i + r + 1), s = B[i + 1], t = p + B[a]; B[i] = Math.max(s, t); add('take', `Question ${i}, with ${p} points and a break of ${r}. Skip it: ${s}. Take it: ${p} + ${B[a]} = ${t}. ${t > s ? `So take it: **${t}**.` : `So skip it: **${s}**.`}`, view(i, [i + 1, a]), '', { g: 1 }); }
    add('done', `From the beginning, it’s **${B[0]}** points: the questions 0, 2 and 5. 🎉`, view() + facts({ Points: B[0] }), '', { win: 1 });
    return B[0];
  }, expect: 10,
  quiz: [['Which question needs a state that looks **forward**?', ['How many ways lead to step i?', 'What’s the longest piece that ends at i?', 'How much can I still win from i on?'], 2, 'The word “from” shows it. The other two look back, so their loops go from left to right.'],
    ['You write it with recursion and a cache. In which order is `best` filled?', ['From left to right', 'From the end to the front', 'In any order'], 1, 'Recursion calls question 0 first, but it can only finish when the later ones are done.']],
  practice: [[2944, 'Minimum Number of Coins for Fruits', 'minimum-number-of-coins-for-fruits', 'Medium'], [1105, 'Filling Bookcase Shelves', 'filling-bookcase-shelves', 'Medium'], [403, 'Frog Jump', 'frog-jump', 'Hard'], [2147, 'Number of Ways to Divide a Long Corridor', 'number-of-ways-to-divide-a-long-corridor', 'Hard']],
},
{
  id: 'days-not-tickets', emoji: '📅', name: 'Days, not tickets', group: 'Choose a good direction',
  signal: 'Things that are valid for some time', lc: [983, 'Minimum Cost For Tickets', 'minimum-cost-for-tickets', 'Medium'],
  idea: ['You can buy tickets for 1 day, 7 days or 30 days. If you think in **tickets**, it gets messy: which ones are still valid, and since when? The trick is to choose another line to walk along: the **calendar**.',
    'Ask for each day: what’s the cheapest way to have everything paid up to **today**? On a day without a trip, it costs nothing extra. On a day with a trip, there must be a ticket that covers today, and its last day may as well be today.',
    'So look back 1, 7 or 30 days, take the price from there, and add the ticket. The same change of view helps with taxi rides, jobs and delivery times: let the index be the **time or the place**, and not the number of the item.'],
  state: 'The lowest price for all trips up to day d.', step: 'Which ticket covers today? Go back by its length.', why: 'A ticket that ends today was bought 1, 7 or 30 days ago, and before that, everything is already calculated.', cost: 'O(last day), and that’s 365 at most.',
  problem: 'You know the days when you travel. Tickets for 1, 7 or 30 days cost `costs`. What’s the lowest price for all trips? Here: the days `[1, 3, 4, 5, 6, 10]` and the costs `[2, 7, 15]`.',
  trap: 'If you look back further than day 0, use **day 0**. A ticket may be valid before your first trip.',
  code: `def mincostTickets(days, costs):
    travel = set(days)
    price = [0] * (days[-1] + 1)¤init
    for day in range(1, len(price)):
        if day not in travel:
            price[day] = price[day - 1]¤free
            continue
        price[day] = min(¤trip
            price[max(0, day - length)] + cost¤trip
            for length, cost in zip((1, 7, 30), costs))¤trip
    return price[-1]¤done`, jump: 'Next trip ⏭',
  run(add) {
    const T = [1, 3, 4, 5, 6, 10], C = [2, 7, 15], P = [0, ...Array(10).fill(null)];
    const view = (d = -1, f = []) => row(range(0, 10).map(x => T.includes(x) ? '🐴' : ''), { label: 'The calendar, with a horse for each trip', max: 32, names: range(0, 10), cls: x => x === d ? 'now slim' : 'slim' }) + line(P, 'The lowest price up to this day', { cur: d, from: f, max: 32 });
    add('init', 'Day 0: nothing is paid, and nothing is needed.', view(0), '');
    for (let d = 1; d <= 10; d++) { if (!T.includes(d)) { P[d] = P[d - 1]; add('free', `Day ${d}: no trip. So the price stays at **${P[d]}**.`, view(d, [d - 1]), ''); continue; }
      const B = [1, 7, 30].map(n => Math.max(0, d - n)), o = B.map((b, i) => P[b] + C[i]); P[d] = Math.min(...o); const k = o.indexOf(P[d]); add('trip', `Day **${d}**. One day: ${P[B[0]]} + 2 = ${o[0]}. A week: ${P[B[1]]} + 7 = ${o[1]}. A month: ${o[2]}. The cheapest is **${P[d]}**${k ? ', with the **ticket for a week**' : ''}.`, view(d, [B[k]]), '', { g: 1 }); }
    add('done', `**${P[10]}** for all trips: one ticket for the first week, and a single one for day 10. 🎉`, view() + facts({ Price: P[10] }), '', { win: 1 });
    return P[10];
  }, expect: 9,
  quiz: [['A taxi drives from 1 to n, and each passenger wants to go from a to b. What’s the index of the DP?', ['The number of the passenger', 'The money earned so far', 'The place on the street'], 2, 'At each place, look at who gets out here, and go back to where they got in.'],
    ['The days go up to 10⁹, but there are only 100 trips. What now?', ['Use the trips as the index, with binary search', 'Make a list with 10⁹ prices, and hope for the best', 'It isn’t possible with DP anymore'], 0, 'That’s the trick from the Binary Search chapter: look up the last trip before the ticket began.']],
  practice: [[2008, 'Maximum Earnings From Taxi', 'maximum-earnings-from-taxi', 'Medium'], [1235, 'Maximum Profit in Job Scheduling', 'maximum-profit-in-job-scheduling', 'Hard'], [2830, 'Maximize the Profit as the Salesman', 'maximize-the-profit-as-the-salesman', 'Medium'], [1326, 'Minimum Number of Taps to Open to Water a Garden', 'minimum-number-of-taps-to-open-to-water-a-garden', 'Hard']],
},
{
  id: 'the-last-piece', emoji: '🍞', name: 'The last piece', group: 'Choose a good direction',
  signal: 'Cut an array into pieces', lc: [1043, 'Partition Array for Maximum Sum', 'partition-array-for-maximum-sum', 'Medium'],
  idea: ['Cut an array into pieces of at most k numbers. There are lots of ways to cut, and it’s hard to know where to begin. So don’t begin at the front. Ask only one question: how long is the **last piece**?',
    'It can have 1, 2, …, or k numbers. For each of these, the rest in front of it is the **same problem again**, only shorter, and you already know its best answer. So try all the lengths, and take the best one.',
    'While the last piece grows to the left, you can keep its largest number **on the way**, without starting again. This question about the last piece solves nearly every problem with cutting: bookshelves, words, palindromes, or days of work.'],
  state: 'The best sum for the first i numbers.', step: 'Try each length for the last piece.', why: 'The last piece and the rest don’t influence each other.', cost: 'O(n · k).',
  problem: 'Cut the array into pieces with at most `k` numbers. Then each number becomes the largest one in its piece. How large can the sum be? Here: `[1, 6, 4, 8, 3]`, and k is 3.',
  trap: '`best[i]` belongs to the first **i** numbers, so number i is `arr[i − 1]`. Mixing these up is the most common mistake.',
  code: `def maxSumAfterPartitioning(arr, k):
    n = len(arr)
    best = [0] * (n + 1)¤init
    for i in range(1, n + 1):
        largest = 0
        for size in range(1, min(k, i) + 1):
            largest = max(largest, arr[i - size])¤size
            total = best[i - size] + size * largest¤size
            best[i] = max(best[i], total)¤size
    return best[n]¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [1, 6, 4, 8, 3], B = [0, ...Array(5).fill(null)];
    const view = (i = 0, s = 0, f = -1) => row(['', ...A], { label: 'The array, with the last piece in yellow', max: 48, cls: x => !x ? 'none' : x <= i && x > i - s ? 'now' : '' }) + line(B, 'The best sum up to here', { cur: s ? i : -1, from: f >= 0 ? [f] : [], max: 48, names: B.map((_, x) => x) });
    add('init', 'With 0 numbers, the sum is 0. That’s our beginning.', view(), '');
    for (let i = 1; i <= 5; i++) { let top = 0; const T = []; let w = 0; B[i] = 0; for (let s = 1; s <= Math.min(3, i); s++) { top = Math.max(top, A[i - s]); const t = B[i - s] + s * top; T.push(`${s}: ${B[i - s]} + ${s} · ${top} = ${t}`); if (t > B[i]) { B[i] = t; w = s; } } add('size', `The first ${i === 1 ? 'number' : `${i} numbers`}. Length of the last piece → ${T.join('; ')}. The best is **${B[i]}**, with length **${w}**.`, view(i, w, i - w), '', { g: 1 }); }
    add('done', `The best sum is **${B[5]}**: the pieces are 1, 6 and 4, 8, 3, so 6 + 6 + 8 + 8 + 8. 🎉`, view() + facts({ Sum: B[5] }), '', { win: 1 });
    return B[5];
  }, expect: 36,
  quiz: [['You put books on shelves, in the given order. What’s the “last piece”?', ['The books on the last shelf', 'The thickest one of all the books', 'The last book in the list'], 0, 'Try 1, 2, 3 … books on the last shelf, as long as they fit.'],
    ['There’s no limit k, and n is 1,000. How many steps does this take?', ['About 1,000', 'About half a million', 'About a billion'], 1, 'n · (n + 1) / 2 pairs of beginning and end, if you calculate the piece on the way.']],
  practice: [[1105, 'Filling Bookcase Shelves', 'filling-bookcase-shelves', 'Medium'], [2369, 'Check if There is a Valid Partition For The Array', 'check-if-there-is-a-valid-partition-for-the-array', 'Medium'], [2522, 'Partition String Into Substrings With Values at Most K', 'partition-string-into-substrings-with-values-at-most-k', 'Medium'], [2767, 'Partition String Into Minimum Beautiful Substrings', 'partition-string-into-minimum-beautiful-substrings', 'Medium']],
},
{
  id: 'lowest-first', emoji: '🏔️', name: 'Lowest first', group: 'Choose a good direction',
  signal: 'You can only go down, but in both directions', lc: [1340, 'Jump Game V', 'jump-game-v', 'Hard'],
  idea: ['From each hill, you can jump to the left **and** to the right. So a loop from left to right doesn’t work, because you’d need results that don’t exist yet. Neither does one from right to left. What now?',
    'Look for something else that always goes in **one direction**. Here, you can only jump down. So every hill depends on lower hills only. Sort them by height, and calculate the **lowest first**. Then everything you need is there.',
    'So the order of a DP doesn’t have to be the order in the array! It can be the height, the length of a word, the size of a number, or the time. If you can’t find an order, let **recursion with a cache** find it for you.'],
  state: 'The most hills you can visit if you start here.', step: 'Look left and right, until a hill is too high or too far.', why: 'Each jump goes down, so there can be no circle.', cost: 'O(n log n + n · d).',
  problem: 'You may jump at most `d` places to the left or right, but only onto lower hills, and no hill in between may be as high as yours. How many hills can you visit at most? Here: `[6, 3, 5, 8, 2, 7, 4]`, and d is 2.',
  trap: 'As soon as a hill blocks the way, **stop** in that direction. A lower one behind it is out of reach.',
  code: `def maxJumps(arr, d):
    n = len(arr)
    visits = [1] * n¤init
    for i in sorted(range(n), key=lambda i: arr[i]):¤look
        for step in 1, -1:
            for j in range(i + step, i + step * (d + 1), step):
                if not 0 <= j < n or arr[j] >= arr[i]:
                    break¤look
                visits[i] = max(visits[i], 1 + visits[j])¤look
    return max(visits)¤done`, jump: 'Next hill ⏭',
  run(add) {
    const A = [6, 3, 5, 8, 2, 7, 4], V = A.map(() => null), O = A.map((_, i) => i).sort((a, b) => A[a] - A[b]);
    const view = (i = -1, f = [], end) => `<div class="peaks">${A.map((h, k) => `<div><i class="${end && k === end.i ? 'hit' : k === i ? 'now' : f.includes(k) ? 'a' : V[k] === null ? '' : 'dim'}" style="height:${h * 15 + 8}px">${h}</i></div>`).join('')}</div>` + line(V, 'Hills you can visit from here', { cur: i, from: f, max: 44 });
    add('init', 'Seven hills. Every jump goes down, so begin with the **lowest one**.', view(), '');
    for (const i of O) { const f = []; for (const s of [1, -1]) for (let j = i + s; Math.abs(j - i) <= 2; j += s) { if (j < 0 || j > 6 || A[j] >= A[i]) break; f.push(j); } V[i] = 1 + Math.max(0, ...f.map(j => V[j])); const w = [...f].sort((a, b) => V[b] - V[a])[0]; add('look', f.length ? `Height **${A[i]}**. We can get to ${f.length > 1 ? 'the heights ' : 'height '}${list(f.map(j => A[j]))}. ${f.length > 1 ? 'The best one of them' : 'It'} has ${V[w]}, so it’s 1 + ${V[w]} = **${V[i]}**.` : `Height **${A[i]}**. There’s no lower hill that we can get to. So only this one: **1**.`, view(i, f), '', { g: 1 }); }
    const m = Math.max(...V); add('done', `The most is **${m}** hills, for example 6, 5, 3. 🎉`, view(-1, [], { i: 0 }) + facts({ Hills: m }), '', { win: 1 });
    return m;
  }, expect: 3,
  quiz: [['A word can follow another one if it has exactly one letter more. In which order do you calculate?', ['By the alphabet', 'By length, the shortest first', 'As they are in the list'], 1, 'Each word depends only on shorter ones. That’s Longest String Chain.'],
    ['When is there no order at all?', ['When there are two directions', 'When there are cycles', 'When the numbers aren’t sorted'], 1, 'If a needs b, and b needs a, no DP helps. Then you need something like BFS.']],
  practice: [[1048, 'Longest String Chain', 'longest-string-chain', 'Medium'], [823, 'Binary Trees With Factors', 'binary-trees-with-factors', 'Medium'], [1626, 'Best Team With No Conflicts', 'best-team-with-no-conflicts', 'Medium'], [2297, 'Jump Game VIII', 'jump-game-viii', 'Medium', 1]],
},
{
  id: 'only-the-lead', emoji: '♟️', name: 'Only the lead', group: 'Choose a good direction',
  signal: 'Two players, and both play perfectly', lc: [1406, 'Stone Game III', 'stone-game-iii', 'Hard'],
  idea: ['Two players take stones, one after the other, and both want to win. If you keep the points of both players, you get a lot of cases: whose turn is it, and who has how much? But only one number counts: **how far ahead** am I?',
    'So ask: “If it’s my turn, and the stones from i on are left, what’s the best **lead** I can get?” I take a few stones and get their points. And then? Then it’s the other one’s turn, and they get their best lead.',
    'Their lead is my deficit. So **subtract** it: my points minus the best lead from there. With this one minus sign, you need only one line for both players, because each of them thinks in exactly the same way.'],
  state: 'The best lead for whoever has the turn at i.', step: 'Take 1, 2 or 3 stones, minus the lead of the other one.', why: 'What’s good for the other player is just as bad for me.', cost: 'O(n), because there are only three choices.',
  problem: 'Alice and Bob take 1, 2 or 3 stones from the front, one after the other. Alice begins, and the higher sum wins. Who wins? Here: `[2, 4, -3, 5]`.',
  trap: 'Stones can have **negative** values. So start the maximum with −∞, and not with 0.',
  code: `def stoneGameIII(values):
    n = len(values)
    lead = [0] * (n + 1)¤init
    for i in reversed(range(n)):
        points, best = 0, float('-inf')
        for j in range(i, min(i + 3, n)):
            points += values[j]¤take
            best = max(best, points - lead[j + 1])¤take
        lead[i] = best¤take
    if lead[0] == 0:
        return 'Tie'
    return 'Alice' if lead[0] > 0 else 'Bob'¤done`, jump: 'Next stone ⏭',
  run(add) {
    const A = [2, 4, -3, 5], L = [null, null, null, null, 0];
    const view = (i = -1, k = 0) => row([...A.map(num), 'end'], { label: 'The stones, and what the player takes', max: 52, cls: x => i >= 0 && x >= i && x < i + k ? 'now' : '' }) + line(L, 'The best lead for whoever has the turn', { cur: i, from: k ? [i + k] : [], max: 52 });
    add('init', 'No stones left: nobody can get ahead anymore. The lead is **0**.', view(4), '');
    for (let i = 3; i >= 0; i--) { let p = 0, b = -Infinity, w = 0; const T = []; for (let j = i; j < Math.min(i + 3, 4); j++) { p += A[j]; const v = p - L[j + 1]; T.push(`${j - i + 1}: ${num(p)} − ${L[j + 1] < 0 ? `(${num(L[j + 1])})` : L[j + 1]} = ${num(v)}`); if (v > b) { b = v; w = j - i + 1; } } L[i] = b; add('take', `From place ${i}. Take how many? → ${T.join('; ')}. The best lead is **${num(b)}**, with **${s1(w, 'stone')}**.`, view(i, w), '', { g: 1 }); }
    add('done', `Alice can get **${L[0]}** points more than Bob: take 2 and 4, and leave −3 and 5 for Bob. 🎉`, view() + facts({ Winner: 'Alice' }), '', { win: 1 });
    return 'Alice';
  }, expect: 'Alice',
  quiz: [['The total is 20, and the best lead at the beginning is 4. How many points does Alice get?', ['12', '16', '24'], 0, 'A + B = 20 and A − B = 4. So A is (20 + 4) / 2.'],
    ['In a game, whoever can’t move **loses**. What do you store instead of a lead?', ['The number of moves up to the end', 'True or False', 'The names of both players'], 1, 'I win if there’s a move after which the other one loses.']],
  practice: [[1510, 'Stone Game IV', 'stone-game-iv', 'Hard'], [877, 'Stone Game', 'stone-game', 'Medium'], [1140, 'Stone Game II', 'stone-game-ii', 'Medium'], [486, 'Predict the Winner', 'predict-the-winner', 'Medium']],
},
// ------------------------------------------------------------------ counting
{
  id: 'order-or-no-order', emoji: '🪙', name: 'Does the order count?', group: 'Count without mistakes',
  signal: 'In how many ways can you make a sum?', lc: [377, 'Combination Sum IV', 'combination-sum-iv', 'Medium'],
  idea: ['Is 1 + 3 the same as 3 + 1? For coins in your pocket, yes. For steps on a staircase, no. The code for both questions looks **almost the same**, with two loops. Only their order is different, and it’s easy to choose the wrong one.',
    'If the **sum is outside**, you ask for each sum: which number came last? It could be any number. So 1 + 3 and 3 + 1 are counted as two different ways, and that’s what we want here.',
    'If the **numbers are outside**, you first use up all the 1s, then all the 2s, and so on. Then there’s only one order, 1 + 3, and each group is counted once. So remember: sum outside, order counts. Numbers outside, order doesn’t count.'],
  state: 'The number of ways to get the sum t.', step: 'Which number came last? Add up the ways to t − x.', why: 'Every way has exactly one last number, so nothing is counted twice.', cost: 'O(target · numbers).',
  problem: 'In how many ways can you add up the numbers to get the target? You can use them as often as you like, and a different order is a different way. Here: `[1, 2, 3]` and the target 4.',
  trap: 'There’s exactly **one** way to get the sum 0: take nothing. With a 0 there, everything stays 0.',
  code: `def combinationSum4(nums, target):
    ways = [1] + [0] * target¤init
    for total in range(1, target + 1):  # the sum is outside
        for num in nums:
            if num <= total:¤add
                ways[total] += ways[total - num]¤add
    return ways[target]¤done`, jump: 'Next sum ⏭',
  run(add) {
    const N = [1, 2, 3], W = [1, null, null, null, null], L = [['']]; let mem = '';
    const view = (t = -1, f = [], c) => line(W, 'The number of ways to each sum', { cur: t, from: f, max: 56, names: range(0, 4) }) + (c ? line([1, 1, 2, 3, 4], 'With the loops the other way around', { max: 56, names: range(0, 4), cls: () => 'dim' }) : '');
    const m = t => panel('🪙', t ? `The ways to ${t}` : 'The ways', chips(t ? L[t].map(x => [x]) : [], 'Only one: take nothing'));
    add('init', 'The sum 0 can be made in **1** way: take nothing at all.', view(0), m());
    for (let t = 1; t <= 4; t++) { W[t] = 0; L[t] = []; const f = N.filter(x => x <= t).map(x => { W[t] += W[t - x]; L[t].push(...L[t - x].map(s => s ? `${s}+${x}` : `${x}`)); return t - x; }); add('add', `Sum **${t}**. ${f.length > 1 ? `The last number is ${list(N.slice(0, f.length)).replace(' and ', ' or ')}` : 'The last number is 1'}: ${f.map(x => W[x]).join(' + ')}${f.length > 1 ? ` = **${W[t]}**` : ''}.`, view(t, f), m(t), { g: 1 }); }
    add('add', 'And if we **swap the loops**? Then it’s only 4: 1+1+1+1, 1+1+2, 2+2 and 1+3. The order doesn’t count anymore.', view(-1, [], 1), m(4), { g: 1 });
    add('done', `The order counts here, so it’s **${W[4]}** ways. 🎉`, view() + facts({ Ways: W[4] }), m(4), { win: 1 });
    return W[4];
  }, expect: 7,
  quiz: [['You climb a staircase with steps of 1 or 2. Which loop is outside?', ['The one over the steps you can take', 'The one over the height', 'It makes no difference'], 1, '1 + 2 and 2 + 1 are different ways to climb. So the sum, that’s the height, is outside.'],
    ['You want to know the **smallest number** of coins. Which loop must be outside?', ['The sum', 'The coins', 'It makes no difference'], 2, 'For a minimum, it doesn’t matter if you see the same group twice. Only counting is dangerous.']],
  practice: [[518, 'Coin Change II', 'coin-change-ii', 'Medium'], [2466, 'Count Ways To Build Good Strings', 'count-ways-to-build-good-strings', 'Medium'], [2787, 'Ways to Express an Integer as Sum of Powers', 'ways-to-express-an-integer-as-sum-of-powers', 'Medium'], [279, 'Perfect Squares', 'perfect-squares', 'Medium']],
},
{
  id: 'subtract-the-last-time', emoji: '♻️', name: 'Subtract the last time', group: 'Count without mistakes',
  signal: 'Count different things, although letters repeat', lc: [940, 'Distinct Subsequences II', 'distinct-subsequences-ii', 'Hard'],
  idea: ['How many different subsequences does a string have? Each new letter **doubles** the number: you can take all the old ones, and all the old ones with the new letter behind them. For different letters, that’s already the whole solution.',
    'But if the letter has been there before, some of the new ones are **old friends**. Which ones exactly? Those that you made when this letter came the last time. Back then, you also put it behind everything that existed.',
    'So remember for each letter how many there were **before it came the last time**, and subtract that number. Double, and subtract what you’ve already counted: with this, you can count without ever writing anything down.'],
  state: 'The number of different subsequences so far, with the empty one.', step: 'Double it, and subtract the ones from the last time.', why: 'The doubles are exactly the texts that got this letter last time.', cost: 'O(n), with one number for each letter.',
  problem: 'How many different, non-empty subsequences does the string have? Here: `abab`.',
  trap: 'The empty one helps while you calculate, but it isn’t part of the answer. So take **1 away** at the end.',
  code: `def distinctSubseqII(s):
    MOD = 10**9 + 7
    total = 1  # only the empty one¤init
    last_added = {}¤init
    for letter in s:
        before = total
        repeated = last_added.get(letter, 0)¤add
        total = (2 * total - repeated) % MOD¤add
        last_added[letter] = before¤note
    return (total - 1) % MOD¤done`, jump: 'Next letter ⏭',
  run(add) {
    const S = 'abab', T = [1, null, null, null, null], last = {}; let set = [''];
    const view = (i = -1) => row(['', ...S], { label: 'The string', max: 52, cls: k => !k ? 'none' : k === i ? 'now' : k < i ? 'a' : '' }) + line(T, 'Different ones so far, with the empty one', { cur: i, from: i > 0 ? [i - 1] : [], max: 52 });
    const m = (neu = []) => panel('♻️', 'All of them', chips(set.map(x => [x || 'empty', undefined, neu.includes(x) ? 'got' : '']))) + panel('📝', 'Before the letter came the last time', chips(Object.entries(last), 'No letter yet'));
    add('init', 'Before the first letter, there’s only the **empty** one.', view(0), m());
    [...S].forEach((c, i) => { const b = T[i], l = last[c]; T[i + 1] = 2 * b - (l || 0); const old = set; set = [...new Set([...old, ...old.map(x => x + c)])]; const neu = set.slice(old.length); add('add', l ? `Another **${c}**. Double it: 2 · ${b} = ${2 * b}. But when ${c} came the last time, there ${l > 1 ? `were ${l}, and they’d` : 'was only 1, and it’d'} be counted twice. So subtract ${l > 1 ? 'them' : 'it'}: **${T[i + 1]}**. The green ones are really new.` : `The letter **${c}** is new. So double it: 2 · ${b} = **${T[i + 1]}**. The green ones have come in.`, view(i + 1), m(neu), { g: 1 }); last[c] = b; if (l) add('note', `Write down for ${c}: before it came, there were **${b}**.`, view(i + 1), m()); });
    add('done', `${T[4]} − 1 for the empty one: **${T[4] - 1}** different subsequences. 🎉`, view() + facts({ Subsequences: T[4] - 1 }), m(), { win: 1 });
    return T[4] - 1;
  }, expect: 11,
  quiz: [['How many different subsequences does `aaa` have, without the empty one?', ['3', '7', '6'], 0, 'a, aa and aaa. In the code: 1, 2, 4 − 1 = 3, 6 − 2 = 4, and minus the empty one.'],
    ['Why isn’t it enough to subtract **1** for each repeated letter?', ['The empty one would then be counted twice', 'It only works if the string is sorted', 'Many texts got this letter last time'], 2, 'All the texts that got this letter last time come out a second time.']],
  practice: [[1987, 'Number of Unique Good Subsequences', 'number-of-unique-good-subsequences', 'Hard'], [115, 'Distinct Subsequences', 'distinct-subsequences', 'Hard'], [2484, 'Count Palindromic Subsequences', 'count-palindromic-subsequences', 'Hard'], [1955, 'Count Number of Special Subsequences', 'count-number-of-special-subsequences', 'Hard']],
},
{
  id: 'the-ragged-edge', emoji: '🧩', name: 'The ragged edge', group: 'Count without mistakes',
  signal: 'Tiles that don’t end in a straight line', lc: [790, 'Domino and Tromino Tiling', 'domino-and-tromino-tiling', 'Medium'],
  idea: ['In how many ways can you fill a 2 × n board with dominoes? That’s Fibonacci. But now there are also pieces that look like an **L**. After an L, the edge isn’t straight anymore, and one cell sticks out. So the old formula breaks.',
    'Don’t try to find one clever formula. Give the ragged edge its **own number**: in how many ways can you fill i columns, plus one single cell of the next one? Now there are two kinds of edges, straight and ragged.',
    'For each edge, ask only one question: what was the **last piece**? That gives you a few small pictures, and you add them up. If something doesn’t fit into your states, it isn’t a mistake. It’s a state that you’re still missing.'],
  state: 'The number of ways to a straight edge, and to a ragged one.', step: 'Which piece was the last one?', why: 'Every way has exactly one last piece, and only these few pictures are possible.', cost: 'O(n).',
  problem: 'In how many ways can you fill a 2 × n board with dominoes and L-shaped pieces? Here: `n = 4`.',
  trap: 'The single cell can stick out at the top **or** at the bottom. So the ragged edge counts twice.',
  code: `def numTilings(n):
    MOD = 10**9 + 7
    full = [1, 1]  # a straight edge after i columns¤init
    ragged = [0, 1]  # one more cell, at the top¤init
    for i in range(2, n + 1):
        full.append((full[i-1] + full[i-2]¤full
                     + 2 * ragged[i-2]) % MOD)¤full
        ragged.append((full[i-1] + ragged[i-1]) % MOD)¤ragged
    return full[n]¤done`, jump: 'Next column ⏭',
  run(add) {
    const F = [1, 1, null, null, null], R = [0, 1, null, null, null];
    const pic = (w, a, b, n, t) => `<div>${grid([0, 1].map(r => range(1, w).map(() => '')), (r, c) => { const k = r ? b : a; return `slim ${k[c] === '#' ? 'a' : k[c] === 'x' ? 'now' : k[c] === 'y' ? 'nb' : 'ghost'}`; }, 26)}<small>${t} <b>${n}</b></small></div>`;
    const view = (i = -1, w, p = '') => line(F, 'Ways to a straight edge', { cur: w === 'f' ? i : -1, from: w === 'f' ? [i - 1, i - 2] : w === 'r' ? [i - 1] : [], max: 50, names: range(0, 4) }) + line(R, 'Ways to a ragged edge', { cur: w === 'r' ? i : -1, from: w === 'f' ? [i - 2] : w === 'r' ? [i - 1] : [], max: 50, names: range(0, 4) }) + lab('Blue is full already, and the other colors come last') + `<div class="pics">${p}</div>`;
    add('init', 'An empty board can be filled in **1** way, and one column with one standing domino. After column 1, an L sticks out in **1** way.', view(1, '', pic(2, 'x.', 'x.', 1, 'straight') + pic(2, 'xx', 'x.', 1, 'ragged')), '');
    for (let i = 2; i <= 4; i++) { F[i] = F[i - 1] + F[i - 2] + 2 * R[i - 2]; R[i] = F[i - 1] + R[i - 1];
      add('full', `Column **${i}**, with a straight edge. One domino standing, or two lying down, or an L that fills a ragged edge, at the top or at the bottom: ${F[i - 1]} + ${F[i - 2]} + 2 · ${R[i - 2]} = **${F[i]}**.`, view(i, 'f', pic(3, '##x', '##x', F[i - 1], 'standing') + pic(3, '#xx', '#yy', F[i - 2], 'lying') + pic(3, '##x', '#xx', `2 · ${R[i - 2]}`, 'an L')), '', { g: 1 });
      if (i < 4) add('ragged', `And with a ragged edge: an L after a straight edge, or a lying domino in the gap of a ragged one: ${F[i - 1]} + ${R[i - 1]} = **${R[i]}**.`, view(i, 'r', pic(3, '#xx', '#x.', F[i - 1], 'an L') + pic(3, '#xx', '##.', R[i - 1], 'lying')), ''); }
    add('done', `A 2 × 4 board can be filled in **${F[4]}** ways. 🎉`, view(-1, '', pic(4, '###x', '###x', F[3], 'standing') + pic(4, '##xx', '##yy', F[2], 'lying') + pic(4, '###x', '##xx', `2 · ${R[2]}`, 'an L')) + facts({ Ways: F[4] }), '', { win: 1 });
    return F[4];
  }, expect: 11,
  quiz: [['With dominoes only, how many ways are there for a 2 × 4 board?', ['4', '5', '8'], 1, '1, 2, 3, 5: one standing or two lying, so it’s Fibonacci.'],
    ['A formula gives 9, but you find 11 ways by hand. What’s the best next step?', ['Add 2 to the result of the formula', 'Test the formula with a larger board', 'Look which last piece you’ve forgotten'], 2, 'Draw the missing ways, and look at their last piece. Often it needs an edge that you haven’t got yet.']],
  practice: [[70, 'Climbing Stairs', 'climbing-stairs', 'Easy'], [1411, 'Number of Ways to Paint N × 3 Grid', 'number-of-ways-to-paint-n-3-grid', 'Hard'], [276, 'Paint Fence', 'paint-fence', 'Medium', 1], [552, 'Student Attendance Record II', 'student-attendance-record-ii', 'Hard']],
},
{
  id: 'best-and-how-many', emoji: '👯', name: 'The best, and how many', group: 'Count without mistakes',
  signal: 'How many solutions are the best?', lc: [673, 'Number of Longest Increasing Subsequence', 'number-of-longest-increasing-subsequence', 'Medium'],
  idea: ['You can find the length of the longest increasing subsequence. But **how many** of that length are there? You could first look for the best one, and then count. It’s easier to do both at the same time.',
    'Each place gets **two numbers**: the best length that ends here, and in how many ways you can reach it. Then look at all the smaller numbers before it, one after the other.',
    'If one of them gives a **longer** result, forget the old count and take over the new one. If it gives the **same** length, add its count. If it’s shorter, do nothing. These three lines work for every “best and how many”: shortest paths, cheapest ways, or longest words.'],
  state: 'The best length that ends here, and how many ways there are.', step: 'Longer: take over. Equal: add. Shorter: ignore.', why: 'Each way has exactly one number before the last one, so nothing is counted twice.', cost: 'O(n²).',
  problem: 'How many longest strictly increasing subsequences are there? Here: `[1, 4, 3, 5, 2, 6]`.',
  trap: 'At the end, add up the counts of **all** the places with the best length. There may be more than one.',
  code: `def findNumberOfLIS(nums):
    n = len(nums)
    length, count = [1] * n, [1] * n¤init
    for i in range(n):
        for j in range(i):
            if nums[j] >= nums[i]:
                continue
            if length[j] + 1 > length[i]:
                length[i] = length[j] + 1¤more
                count[i] = count[j]¤more
            elif length[j] + 1 == length[i]:
                count[i] += count[j]¤same
    longest = max(length)¤done
    return sum(ways for size, ways in zip(length, count)¤done
               if size == longest)¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [1, 4, 3, 5, 2, 6], S = A.map(() => null), C = A.map(() => null);
    const view = (i = -1, f = [], top) => row(A, { label: 'The numbers', max: 48, cls: k => k === i ? 'now' : f.includes(k) ? 'a' : '' }) + line(S, 'The best length that ends here', { cur: i, from: f, max: 48, cls: k => top && S[k] === top ? 'hit' : '' }) + line(C, 'In how many ways', { cur: i, from: f, max: 48, cls: k => top && S[k] === top ? 'hit' : '' });
    add('init', 'Each number alone is a subsequence of length 1, and there’s 1 way.', view(), '');
    A.forEach((x, i) => { S[i] = 1; C[i] = 1; const sm = range(0, i - 1).filter(j => A[j] < x); let eq = 0; sm.forEach(j => { if (S[j] + 1 > S[i]) { S[i] = S[j] + 1; C[i] = C[j]; eq = 0; } else if (S[j] + 1 === S[i]) { C[i] += C[j]; eq = 1; } }); const b = sm.filter(j => S[j] + 1 === S[i]);
      add(eq ? 'same' : 'more', sm.length ? `The **${x}**. Smaller ones before it with the best length: ${list(b.map(j => A[j]))}. So the length is **${S[i]}**, and ${b.length > 1 ? `the ways are added: ${b.map(j => C[j]).join(' + ')} = **${C[i]}**` : `the count is taken over: **${C[i]}**`}.` : `The **${x}**: nothing smaller comes before it. Length **1**, in **1** way.`, view(i, b), '', { g: 1 }); });
    const t = Math.max(...S), r = S.reduce((a, s, i) => a + (s === t ? C[i] : 0), 0); add('done', `The best length is ${t}, and there are **${r}** ways: 1, 4, 5, 6 and 1, 3, 5, 6. 🎉`, view(-1, [], t) + facts({ 'Longest ones': r }), '', { win: 1 });
    return r;
  }, expect: 2,
  quiz: [['A place has the length 4 in 3 ways. Now you find a way of length 5 with the count 2. What do you write down?', ['5 and 2', '5 and 5', '4 and 5'], 0, 'Longer: the old ways don’t count anymore.'],
    ['All the numbers are equal, like `[2, 2, 2]`. What’s the answer?', ['1', '3', '0'], 1, 'The best length is 1, and each of the three numbers is one.']],
  practice: [[300, 'Longest Increasing Subsequence', 'longest-increasing-subsequence', 'Medium'], [1301, 'Number of Paths with Max Score', 'number-of-paths-with-max-score', 'Hard'], [2370, 'Longest Ideal Subsequence', 'longest-ideal-subsequence', 'Medium'], [2407, 'Longest Increasing Subsequence II', 'longest-increasing-subsequence-ii', 'Hard']],
},
{
  id: 'what-does-the-new-one-add', emoji: '➕', name: 'What does the new one add?', group: 'Count without mistakes',
  signal: 'A sum over all the pieces of a string', lc: [2262, 'Total Appeal of A String', 'total-appeal-of-a-string', 'Hard'],
  idea: ['The appeal of a piece is the number of different letters in it. You need the sum over **all pieces** of the string. With 100,000 letters, there are 5 billion of them. So you can’t even look at each one once.',
    'Sort the pieces by where they **end**. When a new letter comes, all the pieces that ended one place before get longer by this letter. Plus a new one that’s only the letter itself. So what does the new letter add?',
    'It adds 1 to each piece in which it **hasn’t been yet**. These are the pieces that begin after its last place. So you only need to know: where was this letter the last time? That gives you the new sum from the old one, in a single step.'],
  state: 'The sum over all the pieces that end here.', step: 'Add 1 for each piece in which the letter is new.', why: 'Each piece ends at exactly one place, so all of them are counted once.', cost: 'O(n), instead of O(n²) or more.',
  problem: 'The appeal of a string is the number of different letters in it. Add up the appeal of all substrings. Here: `abba`.',
  trap: 'You need **two sums**: one for the pieces that end here, and one for everything so far.',
  code: `def appealSum(s):
    last_index = {}¤init
    ending_here = total = 0¤init
    for i, letter in enumerate(s):
        ending_here += i - last_index.get(letter, -1)¤here
        last_index[letter] = i¤here
        total += ending_here¤total
    return total¤done`, jump: 'Next letter ⏭',
  run(add) {
    const S = 'abba', last = {}, H = [null, null, null, null], T = [null, null, null, null]; let h = 0, t = 0;
    const view = (i = -1, w, from = 99) => row([...S], { label: 'The string', max: 54, names: range(0, 3), cls: k => k === i ? 'now' : k >= from && k < i ? 'a' : '' }) + line(H, 'The sum of the pieces that end here', { cur: w === 'h' ? i : -1, from: w === 't' ? [i] : [i - 1], max: 54 }) + line(T, 'Everything so far', { cur: w === 't' ? i : -1, from: [i - 1], max: 54 });
    const m = (i, none = 'No letter yet') => panel('➕', 'The pieces that end here, with their appeal', chips(i === undefined ? [] : range(0, i).map(a => { const p = S.slice(a, i + 1); return [p, new Set(p).size]; }), none));
    add('init', 'We don’t know any letter yet, and both sums are 0.', view(), m());
    [...S].forEach((c, i) => { const l = last[c] ?? -1, n = i - l; h += n; H[i] = h; add('here', `The letter **${c}**. ${l < 0 ? `It’s new everywhere, so it adds 1 to ${n > 1 ? `all **${n}** pieces` : 'the only piece'}` : `It was at place ${l} before. So it’s new only in the **${n}** ${n > 1 ? 'pieces that begin' : 'piece that begins'} after that`}: ${h - n} + ${n} = **${h}**.`, view(i, 'h', l + 1), m(i), { g: 1 }); last[c] = i; t += h; T[i] = t; add('total', `Add it to the total: ${t - h} + ${h} = **${t}**.`, view(i, 't'), m(i)); });
    add('done', `The sum over all ten pieces is **${t}**. 🎉`, view() + facts({ Sum: t }), m(undefined, 'All of them are counted'), { win: 1 });
    return t;
  }, expect: 15,
  quiz: [['The string is `aaaa`. How much does each letter add?', ['1, 2, 3 and 4', '1 each time', '4 each time'], 1, 'The last a is always right before it. So it’s new only in the piece “a” itself.'],
    ['You add up the **number of vowels** in all substrings. How much does a vowel at place i add to the pieces that end there?', ['1', 'The number of vowels so far', 'i + 1'], 2, 'It counts in every piece, even if there’s another vowel. And i + 1 pieces end at place i.']],
  practice: [[828, 'Count Unique Characters of All Substrings of a Given String', 'count-unique-characters-of-all-substrings-of-a-given-string', 'Hard'], [2063, 'Vowels of All Substrings', 'vowels-of-all-substrings', 'Medium'], [413, 'Arithmetic Slices', 'arithmetic-slices', 'Medium'], [2110, 'Number of Smooth Descent Periods of a Stock', 'number-of-smooth-descent-periods-of-a-stock', 'Medium']],
},
// ------------------------------------------------------------------ speed
{
  id: 'a-running-count', emoji: '🪟', name: 'A running count', group: 'Make it fast',
  signal: 'dp[i] adds up a whole range of older results', lc: [1871, 'Jump Game VII', 'jump-game-vii', 'Medium'],
  idea: ['From each place, you can jump between minJump and maxJump places. So for place i, you ask: is there **anybody** in this whole range before me who can jump here? If the range is long, that costs O(n · range), and it’s too slow.',
    'But from i to i + 1, the range moves by only **one place**. One result comes in at the front, and one goes out at the back. Everything in the middle stays the same. So why count it again?',
    'Keep a running count, like in a sliding window: **add** the one that comes in, and **subtract** the one that goes out. The DP is its own array for the window. That works for sums and counts. For a maximum, you’d need a queue instead.'],
  state: 'Can you reach place i?', step: 'Is there at least one good place in the range before it?', why: 'Neighboring ranges are the same, except for two results.', cost: 'O(n), however long the jumps are.',
  problem: 'You begin at place 0, and may only land on a 0. Each jump goes between `minJump` and `maxJump` places to the right. Can you reach the last place? Here: `01001010`, with jumps of 2 to 3.',
  trap: 'First the one that comes in, and then the one that goes out. Look carefully at the **edges**: i − minJump, and i − maxJump − 1.',
  code: `def canReach(s, minJump, maxJump):
    n = len(s)
    reachable = [True] + [False] * (n - 1)¤init
    count = 0
    for i in range(1, n):
        if i >= minJump:
            count += reachable[i - minJump]¤good
        if i > maxJump:
            count -= reachable[i - maxJump - 1]¤good
        reachable[i] = s[i] == '0' and count > 0¤good
    return reachable[-1]¤done`, jump: 'Next place ⏭',
  run(add) {
    const S = '01001010', G = [1, ...Array(7).fill(null)]; let c = 0;
    const view = (i = -1, w) => row([...S], { label: 'The string', max: 42, names: range(0, 7), cls: k => k === i ? 'now' : i > 0 && k >= i - 3 && k <= i - 2 ? 'a' : '' }) + line(G.map(g => g === null ? null : g ? '✓' : '–'), 'Can we get here?', { cur: w ? i : -1, from: i > 0 ? range(Math.max(0, i - 3), i - 2) : [], max: 42 }) + facts({ 'Good ones in the range': c || '0' });
    add('init', 'We stand on place 0. Blue will be the range from where a jump can come: 2 to 3 places back.', view(0, 1), '');
    for (let i = 1; i < 8; i++) { const a = i >= 2 ? G[i - 2] : null, b = i > 3 ? G[i - 4] : null; if (a) c++; if (b) c--; const T = []; if (a !== null) T.push(`place ${i - 2} comes in${a ? ' and is **good**' : ', but it isn’t good'}`); if (b !== null) T.push(`place ${i - 4} goes out${b ? ', and it **was good**' : ', and it wasn’t good'}`); G[i] = S[i] === '0' && c > 0 ? 1 : 0;
      add('good', `Place **${i}**: ${T.length ? `${T.join(', and ')}. So ${c} in the range` : 'no jump is that short'}. ${S[i] === '1' ? 'But here’s a 1, so we **can’t land**.' : c ? 'And here’s a 0: **we can get here**.' : 'Nobody can jump here.'}`, view(i, 1), '', { g: 1 }); }
    add('done', 'The last place can be reached: 0, 3, 5, 7. 🎉', view().replace(/<div class="facts">.*?<\/div>/, facts({ 'The end': 'reached' })), '', { win: 1 });
    return true;
  }, expect: true,
  quiz: [['`dp[i]` is the **largest** of the last k results. Can you use a running number here?', ['Yes, subtract the largest one when it goes out', 'No, you don’t know the second largest', 'Yes, if k is smaller than 100'], 1, 'You need a queue with falling values. That’s in the Sliding Window chapter: “feed a DP”.'],
    ['`dp[i]` is the sum of **all** the results before it. What’s the fastest way?', ['A loop over all the older ones', 'A single number that only grows', 'A window with the length k'], 1, 'Nothing ever goes out. So one running sum is enough.']],
  practice: [[837, 'New 21 Game', 'new-21-game', 'Medium'], [1155, 'Number of Dice Rolls With Target Sum', 'number-of-dice-rolls-with-target-sum', 'Medium'], [1997, 'First Day Where You Have Been in All the Rooms', 'first-day-where-you-have-been-in-all-the-rooms', 'Medium'], [2327, 'Number of People Aware of a Secret', 'number-of-people-aware-of-a-secret', 'Medium']],
},
{
  id: 'ask-the-dictionary', emoji: '📒', name: 'Ask the dictionary', group: 'Make it fast',
  signal: 'You know exactly which value must come before', lc: [1218, 'Longest Arithmetic Subsequence of Given Difference', 'longest-arithmetic-subsequence-of-given-difference', 'Medium'],
  idea: ['The usual subsequence DP has two loops: for each number, look at **all the earlier ones**. That’s O(n²), and with 100,000 numbers, it’s far too slow. But do you really need to look at all of them?',
    'Here the difference is fixed. If x is 5 and the difference is −2, then the number before it must be **exactly 7**. Nobody else is interesting. So don’t search. Ask directly!',
    'Use a dictionary, and the key isn’t the place, but the **value**: how long is the best subsequence that ends with 7? The newest answer for a value is always the best one, so you can simply write over it. Whenever you know what you’re looking for, a dictionary replaces the inner loop.'],
  state: 'The longest one that ends with the value `num`.', step: 'Ask for `num − difference`, and add 1.', why: 'There’s only one value that may come before `num`.', cost: 'O(n).',
  problem: 'Find the longest subsequence in which the difference is always the same. Here: `[7, 1, 5, 8, 3, 5, 1]`, and the difference is −2.',
  trap: '**Subtract** the difference. With −2, the number before 5 is 5 − (−2) = 7.',
  code: `def longestSubsequence(arr, difference):
    best = {}¤init
    for num in arr:
        best[num] = best.get(num - difference, 0) + 1¤ask
    return max(best.values())¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [7, 1, 5, 8, 3, 5, 1], B = {}, V = A.map(() => null);
    const view = i => row(A, { label: 'The numbers', max: 44, cls: k => k === i ? 'now' : k < i ? 'dim' : '' }) + line(V, 'The longest one that ends here', { cur: i, max: 44 }), m = (x, y) => panel('📒', 'The longest one for each last value', chips(Object.entries(B).map(([k, v]) => [k, v, +k === x ? 'got' : +k === y ? 'top' : ''])));
    add('init', 'An empty dictionary. The number before each one must always be **2 larger**.', view(-1), m());
    A.forEach((x, i) => { const o = B[x + 2], w = B[x]; B[x] = V[i] = (o || 0) + 1; add('ask', `The **${x}**. Is there a ${x + 2}? ${o ? `Yes, with the length ${o}. So it’s ${o} + 1 = **${B[x]}**.` : 'No. So a new one begins, with the length **1**.'}${w ? ` The old value for ${x} was ${w}, and we write over it.` : ''}`, view(i), m(x, x + 2), { g: 1 }); });
    const r = Math.max(...Object.values(B)); add('done', `The longest one has **${r}** numbers: 7, 5, 3, 1. 🎉`, view(-1) + facts({ Longest: r }), m(), { win: 1 });
    return r;
  }, expect: 4,
  quiz: [['The next number must be the **square** of the last one. What do you do?', ['Two loops, because squares grow so fast', 'A dictionary, and ask for the root of x', 'Sort by the number of digits'], 1, 'If x has no whole root, a new one begins. Everything else stays the same.'],
    ['Neighbors may differ by **at most 2**. Is a dictionary still good?', ['No, there are too many possible values', 'Yes, but only if the numbers are sorted', 'Yes, ask for five values: x − 2 to x + 2'], 2, 'Five questions per number are still O(n).']],
  practice: [[2501, 'Longest Square Streak in an Array', 'longest-square-streak-in-an-array', 'Medium'], [1027, 'Longest Arithmetic Subsequence', 'longest-arithmetic-subsequence', 'Medium'], [873, 'Length of Longest Fibonacci Subsequence', 'length-of-longest-fibonacci-subsequence', 'Medium'], [2370, 'Longest Ideal Subsequence', 'longest-ideal-subsequence', 'Medium']],
},
{
  id: 'shift-the-whole-row', emoji: '🎚️', name: 'Shift the whole row', group: 'Make it fast',
  signal: 'Which sums can you make?', lc: [1049, 'Last Stone Weight II', 'last-stone-weight-ii', 'Medium'],
  idea: ['You know the knapsack: a row of True and False, one for each sum. Each new number x changes the row: whatever was possible before is now also possible **x places further right**. With a loop, that’s one step per sum.',
    'But look at the whole row at once: you **shift** it by `stone` to the right, and lay it over the old one. Computers have an operation for that! If you write the row as the bits of one large number, it’s simply `sums | sums << stone`.',
    'Python’s numbers can have as many bits as you like. So the inner loop disappears, and 64 sums are done in one go. It’s the same DP, only much faster. And the stones? They’re a **disguised knapsack**: split them into two groups that are as equal as possible.'],
  state: 'Bit k is 1 if you can make the sum k.', step: 'Shift by x, and combine it with the old row.', why: 'Shifting by x adds x to all the sums at the same time.', cost: 'O(n · sum / 64).',
  problem: 'Two stones smash into each other, and only the difference stays. What’s the smallest last stone? That’s the smallest difference between two groups. Here: `[2, 1, 6]`.',
  trap: 'This row only knows **yes or no**. If you need the number of ways, you have to go back to the loop.',
  code: `def lastStoneWeightII(stones):
    sums = 1  # only the sum 0¤init
    for stone in stones:
        sums |= sums << stone¤shift
    total = sum(stones)¤half
    return min(abs(total - 2 * pile)¤done
               for pile in range(total + 1)¤done
               if sums >> pile & 1)¤done`, jump: 'Next stone ⏭',
  run(add) {
    const A = [2, 1, 6]; let B = [1, ...Array(9).fill(0)];
    const r = (v, l, c = 'a', n) => row(v.map(x => x || ''), { label: l, max: 34, names: n && range(0, 9), cls: k => `slim ${v[k] ? typeof c === 'function' ? c(k) : c : ''}` });
    const view = (o, s, x, end) => row(A, { label: 'The stones', max: 44, cls: k => k === x ? 'now' : '' }) + r(o, 'The row before') + r(s, 'Shifted to the right', 'now') + r(B, 'Both together: the sums that are possible', k => end ? k === 3 ? 'hit' : 'a' : 'a', 1), Z = Array(10).fill(0);
    add('init', 'Without a stone, only the sum **0** is possible.', view(B, Z), '');
    A.forEach((x, i) => { const o = B, s = o.map((_, k) => k >= x ? o[k - x] : 0); B = o.map((v, k) => v | s[k]); add('shift', `The stone **${x}**. Shift the whole row by ${x}, and lay it over the old one. Possible are ${list(B.flatMap((v, k) => v ? [`**${k}**`] : []))}.`, view(o, s, i), '', { g: 1 }); });
    add('half', 'All stones together weigh 9. One group should be as close to **half** as possible, and that’s 4.5.', view(B, Z), '', { g: 1 });
    add('done', 'The closest sum is 3, and the rest is 6. So **3** stays. 🎉', view(B, Z, -1, 1) + facts({ 'Last stone': 3 }), '', { win: 1 });
    return 3;
  }, expect: 3,
  quiz: [['`sums` is 13, in binary 1101. Which sums are possible?', ['1, 1, 0 and 1', '13', '0, 2 and 3'], 2, 'Bits 0, 2 and 3 are set. You read them from the right.'],
    ['Why don’t you have to go **backward** here, like in the normal knapsack?', ['The shift uses only the old row', 'The stones are sorted by weight', 'Each stone may be used many times'], 0, 'The new row is calculated from the old one as a whole. So no stone can be used twice.']],
  practice: [[416, 'Partition Equal Subset Sum', 'partition-equal-subset-sum', 'Medium'], [2915, 'Length of the Longest Subsequence That Sums to Target', 'length-of-the-longest-subsequence-that-sums-to-target', 'Medium'], [474, 'Ones and Zeroes', 'ones-and-zeroes', 'Medium'], [3181, 'Maximum Total Reward Using Operations II', 'maximum-total-reward-using-operations-ii', 'Hard']],
},
{
  id: 'jump-in-powers-of-two', emoji: '🚀', name: 'Jump in powers of two', group: 'Make it fast',
  signal: 'The same step, again and again, and n is huge', lc: [1220, 'Count Vowels Permutation', 'count-vowels-permutation', 'Hard'],
  idea: ['Each vowel may be followed only by certain others. A simple DP counts for each last letter, and does the **same step** n times. That’s fine for n = 20,000. But what if n is 10¹⁸? Then you’d never be finished.',
    'Write the step as a table: from which letter can you get to which one, and in how many ways? If you **multiply this table by itself**, you get the table for 2 steps. Again, and it’s the table for 4 steps, then for 8, and so on.',
    'So you don’t walk, you jump. 5 steps are 4 + 1, and you only need the tables that belong to the bits of n. For 10¹⁸, that’s about **60 jumps**. This works whenever the new numbers are always the same sum of the old ones: Fibonacci, dice, or a knight on a phone.'],
  state: 'A table: the ways from letter a to letter b in k steps.', step: 'Multiply the table by itself: k becomes 2k.', why: 'Each way of 2k steps has a middle letter. Add up over all of them.', cost: 'O(letters³ · log n).',
  problem: 'Count the strings of length n made of vowels. After a comes e. After e comes a or i. After i comes anything but i. After o comes i or u. After u comes a. Here: `n = 6`.',
  trap: 'A string of length n has only **n − 1** steps. The first letter is free.',
  code: `def countVowelPermutation(n):
    MOD = 10**9 + 7
    after = [[1], [0, 2], [0, 1, 3, 4], [2, 4], [0]]
    step = [[int(j in after[i]) for j in range(5)]¤table
            for i in range(5)]¤table
    def multiply(first, second):
        return [[sum(a * b for a, b in zip(row, col)) % MOD
                 for col in zip(*second)] for row in first]

    jump = [[int(i == j) for j in range(5)]
            for i in range(5)]
    n -= 1¤table
    while n:
        if n & 1:¤use
            jump = multiply(jump, step)¤use
        step = multiply(step, step)¤double
        n >>= 1
    return sum(map(sum, jump)) % MOD¤done`, jump: 'Next table ⏭',
  run(add) {
    const N = 'aeiou', AF = [[1], [0, 2], [0, 1, 3, 4], [2, 4], [0]], mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0))); let st = range(0, 4).map(i => range(0, 4).map(j => +AF[i].includes(j))), J = null, k = 1, done = 0;
    const tab = (T, c) => grid([['', ...N], ...range(0, 4).map(i => [N[i], ...(T ? T[i] : Array(5).fill(''))])], (r, x) => !r || !x ? 'slim head' : `slim ${T && T[r - 1][x - 1] ? c : ''}`, 40);
    const view = (w) => lab(`From the letter on the left to the one above, in <b>${s1(k, 'step')}</b>`) + tab(st, w === 'd' ? 'now' : 'a') + lab(done ? `What we have so far: <b>${s1(done, 'step')}</b>` : 'What we have so far: nothing') + tab(J, w === 'u' ? 'hit' : 'nb');
    add('table', 'A string of 6 letters has 5 steps. And 5 = **4 + 1**. Here’s the table for one step: a 1 means that this letter may come next.', view(), '');
    J = st; done = 1; add('use', 'We need the **1**, so take over this table.', view('u'), '', { g: 1 }); st = mul(st, st); k = 2; add('double', 'Multiply the table by itself. Now it’s good for **2** steps. From i to a, for example, there are 2 ways: i-e-a and i-u-a.', view('d'), '', { g: 1 });
    add('use', 'There’s no 2 in 5 = 4 + 1. So we don’t need this one.', view(), ''); st = mul(st, st); k = 4; add('double', 'By itself again: a table for **4** steps.', view('d'), '', { g: 1 });
    J = mul(J, st); done = 5; add('use', 'We need the **4**. Multiply it with what we have, and we get the table for 5 steps.', view('u'), '', { g: 1 });
    const r = J.flat().reduce((a, b) => a + b); add('done', `Add up all the numbers in the result table: **${r}** strings. 🎉`, view('u') + facts({ Strings: r }), '', { win: 1 });
    return r;
  }, expect: 129,
  quiz: [['You need 100 steps. Which tables do you use?', ['64, 32 and 4', '50 and 50', 'All from 1 to 64'], 0, '100 is 1100100 in binary: 64 + 32 + 4.'],
    ['When is the normal loop **better**?', ['When you need the result modulo something', 'With many states, and a small n', 'When the numbers get very large'], 1, 'With 1,000 states, one multiplication costs a billion steps. The simple loop is much cheaper there.']],
  practice: [[935, 'Knight Dialer', 'knight-dialer', 'Medium'], [1137, 'N-th Tribonacci Number', 'n-th-tribonacci-number', 'Easy'], [552, 'Student Attendance Record II', 'student-attendance-record-ii', 'Hard'], [3337, 'Total Characters in String After Transformations II', 'total-characters-in-string-after-transformations-ii', 'Hard']],
},
// ------------------------------------------------------------------ special cases
{
  id: 'leave-a-trail', emoji: '🥾', name: 'Leave a trail', group: 'Special cases',
  signal: 'Return the solution, and not only its size', lc: [368, 'Largest Divisible Subset', 'largest-divisible-subset', 'Medium'],
  idea: ['A DP tells you **how large** the best solution is. But sometimes you have to return the solution itself. Many people store whole lists in every cell. That’s slow, and it takes a lot of memory.',
    'One small number is enough: **where did I come from?** Whenever a cell takes over a better result, it writes down the place it got it from. That’s like a footprint in the snow.',
    'At the end, go to the best cell, and follow the footprints **back to the beginning**. You get the solution from the back to the front, so turn it around. This works with every DP, and also with BFS and Dijkstra.'],
  state: 'The largest set that ends with this number, and the number before.', step: 'Look at all the smaller ones that divide x.', why: 'After sorting, it’s enough if x is divisible by the last one. Then it’s divisible by all the others.', cost: 'O(n²), with two numbers per cell.',
  problem: 'Find the largest group of numbers in which, for each pair, one divides the other. Here: `[8, 3, 2, 9, 1, 4]`.',
  trap: '**Sort first**. Otherwise you’d have to check each new number against the whole group.',
  code: `def largestDivisibleSubset(nums):
    nums = sorted(nums)¤sort
    n = len(nums)
    length, came_from = [1] * n, [-1] * n¤sort
    for i in range(n):
        for j in range(i):
            fits = nums[i] % nums[j] == 0
            if fits and length[j] >= length[i]:
                length[i] = length[j] + 1¤look
                came_from[i] = j¤look
    i = length.index(max(length))¤back
    answer = []
    while i >= 0:
        answer.append(nums[i])¤back
        i = came_from[i]¤back
    return answer[::-1]¤done`, jump: 'Next idea ⏭',
  run(add) {
    const A = [1, 2, 3, 4, 8, 9], S = A.map(() => null), C = A.map(() => null); const out = [];
    const view = (i = -1, f = [], on = []) => row(A, { label: 'The numbers, sorted', max: 48, names: range(0, 5), cls: k => on.includes(k) ? 'hit' : k === i ? 'now' : f.includes(k) ? 'a' : '' }) + line(S, 'The largest group that ends here', { cur: i, from: f, max: 48 }) + line(C.map(x => x === -1 ? '–' : x), 'The footprint: which place it came from', { cur: i, max: 48, cls: k => on.includes(k) ? 'hit' : '' });
    add('sort', 'Sort the numbers. Then each one can only be divided by those on its left.', view(), '');
    A.forEach((x, i) => { S[i] = 1; C[i] = -1; const d = range(0, i - 1).filter(j => x % A[j] === 0); d.forEach(j => { if (S[j] >= S[i]) { S[i] = S[j] + 1; C[i] = j; } }); add('look', d.length ? `The **${x}** can be divided by ${list(d.map(j => A[j]))}. The best one is ${A[C[i]]}, so the size is **${S[i]}**, and the footprint is place **${C[i]}**.` : `The **${x}** is the first one. Size 1, and no footprint.`, view(i, C[i] >= 0 ? [C[i]] : []), '', { g: 1 }); });
    let i = S.indexOf(Math.max(...S)); const on = []; add('back', `The largest group has ${S[i]} numbers, and it ends with **${A[i]}**. Now follow the footprints.`, view(i), '', { g: 1 });
    while (i >= 0) { on.push(i); out.push(A[i]); const c = C[i]; add('back', c >= 0 ? `Take the **${A[i]}**, and go to place ${c}.` : `Take the **${A[i]}**. There’s no footprint, so we’re at the beginning.`, view(-1, [], [...on]), ''); i = c; }
    out.reverse(); add('done', `Turned around: **${out.join(', ')}**. 🎉`, view(-1, [], on) + facts({ Group: out.join(', ') }), '', { win: 1 });
    return out;
  }, expect: [1, 2, 4, 8],
  quiz: [['You need the **path** through a grid with the lowest sum. What does each cell remember?', ['Whether you came from above or the left', 'The whole path from the beginning up to here', 'The number of cells on the path'], 0, 'One bit is enough. Then walk back from the goal.'],
    ['Why is the result turned around at the end?', ['The numbers were sorted in the wrong order', 'So that the largest one comes first', 'The footprints lead from the end to the beginning'], 2, 'Each cell knows only who came before it, and not who comes after it.']],
  practice: [[2901, 'Longest Unequal Adjacent Groups Subsequence II', 'longest-unequal-adjacent-groups-subsequence-ii', 'Medium'], [1449, 'Form Largest Integer With Digits That Add up to Target', 'form-largest-integer-with-digits-that-add-up-to-target', 'Hard'], [1713, 'Minimum Operations to Make a Subsequence', 'minimum-operations-to-make-a-subsequence', 'Hard'], [873, 'Length of Longest Fibonacci Subsequence', 'length-of-longest-fibonacci-subsequence', 'Medium']],
},
{
  id: 'grow-from-the-middle', emoji: '🎈', name: 'Grow from the middle', group: 'Special cases',
  signal: 'Cut a string into palindromes', lc: [132, 'Palindrome Partitioning II', 'palindrome-partitioning-ii', 'Hard'],
  idea: ['You know the “last piece” trick: cut the string, and try all the last pieces. But here, a piece must be a **palindrome**. Checking each one costs O(n), and so it’s O(n³) in total. A big table with all palindromes would be O(n²) memory.',
    'Go through the string differently: not over the ends, but over the **middles**. From each middle, let the palindrome grow like a balloon, as long as the letters on both sides are equal.',
    'Every time it grows, you’ve found a palindrome from l to r. So the first r letters need at most one cut more than the first l letters. **Update it at once**. You need no table and no checking, only a single row of numbers.'],
  state: 'The fewest cuts for the first i letters.', step: 'For each palindrome from l to r: cuts before l, plus 1.', why: 'All palindromes that end before l have their middle further left. So that number is final.', cost: 'O(n²) time, and O(n) memory.',
  problem: 'Cut the string into palindromes, with as few cuts as possible. Here: `abacca`.',
  trap: 'There are **two kinds** of middles: on a letter, and between two letters.',
  code: `def minCut(s):
    n = len(s)
    cuts = list(range(-1, n))¤init
    for middle in range(n):
        for left, right in ((middle, middle),
                            (middle, middle + 1)):
            while (left >= 0 and right < n
                   and s[left] == s[right]):
                cuts[right + 1] = min(cuts[right + 1],¤grow
                                  cuts[left] + 1)¤grow
                left -= 1¤grow
                right += 1¤grow
    return cuts[n]¤done`, jump: 'Next middle ⏭',
  run(add) {
    const S = 'abacca', n = 6, C = range(-1, 5);
    const view = (l = 9, r = -1, a = -1, b = -1) => row(['', ...S], { label: 'The string', max: 46, cls: k => !k ? 'none' : k - 1 >= l && k - 1 <= r ? 'now' : '' }) + line(C, 'The fewest cuts up to this letter', { cur: b, from: a >= 0 ? [a] : [], max: 46 });
    add('init', 'At worst, each letter is its own piece: 0, 1, 2 … cuts. The **−1** at the front makes sure that the first piece costs nothing.', view(), '');
    for (let m = 0; m < n; m++) for (const [L, R] of [[m, m], [m, m + 1]]) { let l = L, r = R, z = 0; while (l >= 0 && r < n && S[l] === S[r]) { const o = C[r + 1], v = C[l] + 1; C[r + 1] = Math.min(o, v); if (l !== r || v < o) add('grow', `${z || L === R && l !== r ? z ? 'It grows' : `From the middle **${S[m]}**, it grows` : L === R ? `Middle on the **${S[m]}**` : `Middle between two letters **${S[m]}**`}: “${S.slice(l, r + 1)}” is a palindrome. ${num(C[l])} + 1 = ${v}${v < o ? `, and that’s better than ${o}. Write down **${v}**.` : `, and that’s not better than ${o}.`}`, view(l, r, l, r + 1), '', { g: l === L }); z = 1; l--; r++; } }
    add('done', `**${C[n]}** cuts are enough: aba | cc | a. 🎉`, view() + facts({ Cuts: C[n] }), '', { win: 1 });
    return C[n];
  }, expect: 2,
  quiz: [['How many middles does a string with 10 letters have?', ['10', '19', '45'], 1, '10 letters, and 9 gaps between them.'],
    ['The whole string is a palindrome. What’s in the last cell?', ['0', '1', '−1'], 0, 'cuts[0] + 1 = −1 + 1 = 0. That’s what the −1 is for.']],
  practice: [[5, 'Longest Palindromic Substring', 'longest-palindromic-substring', 'Medium'], [647, 'Palindromic Substrings', 'palindromic-substrings', 'Medium'], [2472, 'Maximum Number of Non-overlapping Palindrome Substrings', 'maximum-number-of-non-overlapping-palindrome-substrings', 'Hard'], [1278, 'Palindrome Partitioning III', 'palindrome-partitioning-iii', 'Hard']],
},
{
  id: 'digit-by-digit', emoji: '🔢', name: 'Digit by digit', group: 'Special cases',
  signal: 'Count the numbers up to n with a certain property', lc: [902, 'Numbers At Most N Given Digit Set', 'numbers-at-most-n-given-digit-set', 'Hard'],
  idea: ['How many numbers up to a billion can you write with the digits 1, 3 and 5? You can’t try all of them. But you can count them in **big blocks**, if you build the numbers from the front, digit by digit.',
    'Shorter numbers are easy: they’re all smaller, so every digit is free. For the same length, walk along the digits of n. If you choose a digit that’s **smaller** than the one in n, the number is surely smaller. Then all the places behind it are free: multiply!',
    'If you choose the **same** digit, nothing is decided yet, and you go on to the next place. If that digit isn’t allowed, you’re done. So at each place, there’s only one path that’s still “tight”, and all the others are counted in one go. That’s called digit DP.'],
  state: 'Are we still equal to n, or already smaller?', step: 'Count the smaller digits, and stay equal with the same one.', why: 'The first place that’s different decides which number is smaller.', cost: 'O(number of digits of n).',
  problem: 'How many numbers from 1 to n can you write with the given digits? You may use each digit as often as you like. Here: the digits 1, 3 and 5, and `n = 352`.',
  trap: 'If you get to the end with equal digits everywhere, then **n itself** is one of the numbers. So add 1.',
  code: `def atMostNGivenDigitSet(digits, n):
    text, choices = str(n), len(digits)
    size = len(text)
    total = sum(choices**i for i in range(1, size))¤short
    for i, digit in enumerate(text):
        smaller = sum(option < digit for option in digits)¤free
        total += smaller * choices**(size - i - 1)¤free
        if digit not in digits:¤stop
            return total¤stop
    return total + 1¤done`, jump: 'Next place ⏭',
  run(add) {
    const D = [1, 3, 5], N = [3, 5, 2]; let t = 0;
    const view = (i = -1, sm = [], ok) => row(N, { label: 'n, digit by digit', max: 56, cls: k => k === i ? 'now' : k < i ? 'a' : '' }) + row(D, { label: 'Our digits', max: 56, cls: k => sm.includes(D[k]) ? 'hit' : i >= 0 && D[k] === N[i] ? 'a' : i >= 0 ? 'dim' : '' }) + lab('Free places behind it') + row(range(1, 2).map(k => i >= 0 && k <= 2 - i ? '3 ways' : ''), { max: 84, cls: k => i >= 0 && k < 2 - i ? 'hit' : 'ghost' }) + facts({ 'Counted so far': t || '0' });
    add('short', 'We count the numbers up to **352** that we can write with 1, 3 and 5.', view(), '');
    t = 12; add('short', 'All **shorter** numbers are small enough: 3 with one digit, and 3 · 3 = 9 with two. That’s 12.', view(), '', { g: 1 });
    for (let i = 0; i < 3; i++) { const sm = D.filter(d => d < N[i]), f = 3 ** (2 - i), eq = D.includes(N[i]); t += sm.length * f; add('free', `Place ${i + 1}: n has a **${N[i]}**. ${sm.length > 1 ? `${list(sm)} are smaller` : `Only ${sm[0]} is smaller`}, and ${2 - i ? `the ${2 - i > 1 ? 'two places' : 'place'} behind ${2 - i > 1 ? 'are' : 'is'} free: ${sm.length} · ${f} = **${sm.length * f}** more` : `nothing comes behind it: **${sm.length}** more`}.`, view(i, sm), '', { g: 1 }); add('stop', eq ? `We also have the ${N[i]} itself. So stay **equal**, and go on to the next place.` : `But we don’t have a **${N[i]}** ourselves. So we can’t stay equal, and we’re done.`, view(i), ''); }
    add('done', `**${t}** numbers, from 1 to 351. 🎉`, view().replace('Counted so far', 'Numbers'), '', { win: 1 });
    return t;
  }, expect: 28,
  quiz: [['Now you want only the numbers **from a to b**. If f(n) counts up to n, what’s the answer?', ['Begin the loop at a, and end it at b', 'f(b) − f(a − 1)', 'f(b − a)'], 1, 'Everything up to b, minus everything below a. The same trick as with prefix sums.'],
    ['Now each digit may be used **only once**. What else do you have to remember?', ['Which digits have already been used', 'The sum of all the digits', 'The number with its digits turned around'], 0, 'One bit for each digit. That’s Count Special Integers.']],
  practice: [[600, 'Non-negative Integers without Consecutive Ones', 'non-negative-integers-without-consecutive-ones', 'Hard'], [2376, 'Count Special Integers', 'count-special-integers', 'Hard'], [1012, 'Numbers With Repeated Digits', 'numbers-with-repeated-digits', 'Hard'], [2719, 'Count of Integers', 'count-of-integers', 'Hard']],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[70, 'Climbing Stairs', 'climbing-stairs', 'Easy'], 'The last step was 1 or 2, so add up the two before.'],
  [[746, 'Min Cost Climbing Stairs', 'min-cost-climbing-stairs', 'Easy'], 'The cheaper one of the last two steps, plus this one.'],
  [[198, 'House Robber', 'house-robber', 'Medium'], 'Take this house and jump over one, or leave it.'],
  [[213, 'House Robber II', 'house-robber-ii', 'Medium'], 'Rob the row twice: without the first house, and without the last.'],
  [[5, 'Longest Palindromic Substring', 'longest-palindromic-substring', 'Medium'], 'Let a palindrome grow from each middle.'],
  [[647, 'Palindromic Substrings', 'palindromic-substrings', 'Medium'], 'The same balloons, but count each time they grow.'],
  [[91, 'Decode Ways', 'decode-ways', 'Medium'], 'The last letter has one digit or two.'],
  [[322, 'Coin Change', 'coin-change', 'Medium'], 'Which coin was the last one? Take the best, plus 1.'],
  [[152, 'Maximum Product Subarray', 'maximum-product-subarray', 'Medium'], 'Keep the largest and the smallest, because a minus swaps them.'],
  [[139, 'Word Break', 'word-break', 'Medium'], 'Does a word end here, with a good place in front of it?'],
  [[300, 'Longest Increasing Subsequence', 'longest-increasing-subsequence', 'Medium'], 'Keep the smallest last number for each length.'],
  [[416, 'Partition Equal Subset Sum', 'partition-equal-subset-sum', 'Medium'], 'Can you make half of the sum?'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
