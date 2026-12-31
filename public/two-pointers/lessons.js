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
function row(arr, { label = '', cls = () => '', names, ptr, bars, room = 0, max = 60, tone = 0 } = {}) {
  // Pointers are blue, pink, yellow in the order given; tone shifts that, so a second row can start with pink.
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}${ptr ? arr.map((_, i) => `<div class="ptrs">${tags(ptr, i, tone)}</div>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

const hills = (a, cls, ptr, unit) => `<div class="hills">${a.map((v, x) => `<div class="col"><div class="hill ${cls(x)}" style="height:${v * unit + 12}px"><b>${v}</b></div><small>${x}</small><div class="ptrs">${tags(ptr, x)}</div></div>`).join('')}</div>`;
// All pairs (i, j) with i < j, one cell each.
const pairs = (a, cls) => `<div class="tri" style="grid-template-columns:repeat(${a.length - 1},minmax(0,74px))">${range(0, a.length - 2).map(i => range(1, a.length - 1).map(j => j > i ? `<span class="${cls(i, j)}">${a[i]}, ${a[j]}</span>` : '<span class="none"></span>').join('')).join('')}</div>`;

// The panel under the drawing. hits: every chip with this value lights up.
const chips = (list, { hits } = {}) => `<div class="chips">${list.map(([k, v]) => `<span class="chip ${hits !== undefined && v === hits ? 'got' : ''}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : '<em>Nothing yet</em>'}</div>`;
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;

const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const LESSONS = [
// ------------------------------------------------------------------ toward each other
{
  id: 'fix-and-squeeze', emoji: '🗜️', name: 'Fix some, squeeze the rest', group: 'Walk toward each other',
  signal: 'Find three, four or more numbers with an exact sum', lc: [18, '4Sum', '4sum', 'Medium'],
  idea: ['You know 3Sum: fix one number, then squeeze two pointers over the rest. That idea stacks. For four numbers, **fix two** and squeeze the last two. Each extra number costs one more loop, but the last two always come at the price of one.',
    'The squeeze needs a sorted array. If the total is too small, only a larger left number can help. If it’s too big, only a smaller right number can.',
    'Sorting also solves the duplicates problem. Equal numbers stand side by side, so at every level you skip a number that equals the one you **just used there**.'],
  start: 'Right after the fixed numbers, and at the end.', move: 'Total too small: left. Too big: right. A match: both.', why: 'If the smallest number left is too small even with the largest partner, no partner can save it.', cost: 'O(n³) time for four numbers, instead of O(n⁴).',
  problem: 'Return all different sets of four numbers that add up to `target`. Here: `nums = [1,0,-1,0,-2,2]`, `target = 0`.',
  trap: 'Write `second > first + 1`, not `second > 0`, when you skip duplicates. The first choice at each level may equal the number before it, or you’d miss sets like `[2,2,2,2]`.',
  code: `def fourSum(nums, target):
    nums.sort()¤init
    n, answer = len(nums), []¤init
    for first in range(n - 3):
        if first > 0 and nums[first] == nums[first - 1]:
            continue
        for second in range(first + 1, n - 2):
            if second > first + 1 and nums[second] == nums[second - 1]:¤dup
                continue¤dup
            left, right = second + 1, n - 1¤fix
            while left < right:
                total = (nums[first] + nums[second]
                         + nums[left] + nums[right])
                if total < target:
                    left += 1¤small
                elif total > target:
                    right -= 1¤big
                else:
                    answer.append([nums[first], nums[second],¤hit
                                   nums[left], nums[right]])¤hit
                    left += 1¤hit
                    right -= 1¤hit
                    while (left < right
                           and nums[left] == nums[left - 1]):
                        left += 1
    return answer¤done`, jump: 'Next pair ⏭',
  run(add) {
    const a = [-2, -1, 0, 0, 1, 2], n = 6, out = [];
    const m = t => panel('🧮', 'The total right now, and what we found', chips([['total', t ?? '–'], ...out.map(q => ['✓', q.map(num).join(' ')])]));
    const view = (i, j, l, r, c) => row(a.map(num), { label: 'Sorted. Yellow numbers are fixed', cls: x => x === i || x === j ? 'now' : x === l || x === r ? (c || (x === l ? 'a' : 'b')) : l !== undefined && (x < l || x > r) ? 'dim' : '', ptr: { left: l, right: r } });
    add('init', 'Sort first. Then fix two numbers and squeeze the other two.', view(), m());
    for (let i = 0; i < n - 3; i++) for (let j = i + 1; j < n - 2; j++) {
      if (j > i + 1 && a[j] === a[j - 1]) { add('dup', `The second fixed number would be ${num(a[j])} again. We’ve just done that one, so skip it.`, view(i, j), m(), { g: 1 }); continue; }
      let l = j + 1, r = n - 1;
      add('fix', `Fix **${num(a[i])}** and **${num(a[j])}**. The other two must add up to ${num(-a[i] - a[j])}.`, view(i, j, l, r), m(), { g: 1 });
      while (l < r) {
        const t = a[i] + a[j] + a[l] + a[r], [p, q] = [l, r];
        if (t < 0) { l++; add('small', `The total is ${num(t)}: too small, even with the largest partner. So ${num(a[p])} is out, and left moves.`, view(i, j, l, r), m(t)); }
        else if (t > 0) { r--; add('big', `The total is ${t}: too big, even with the smallest partner. So ${num(a[q])} is out, and right moves.`, view(i, j, l, r), m(t)); }
        else { out.push([a[i], a[j], a[l], a[r]]); add('hit', `**A match:** ${[a[i], a[j], a[l], a[r]].map(num).join(', ')}. Both pointers move on, because neither number can have a second partner here.`, view(i, j, p, q, 'hit'), m(t)); l++; r--; }
      }
    }
    add('done', `**${out.length}** different sets, and no set twice. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]],
  quiz: [['How long does this take for **five** numbers?', ['O(n³)', 'O(n⁴)', 'O(n⁵)'], 1, 'Fix three numbers with three loops, then squeeze two in O(n).'],
    ['In 3Sum Closest (LC 16), what changes?', ['Remember the total nearest to the target', 'Stop at the first total above the target', 'Move both pointers on every single step'], 0, 'The moves stay the same. You just compare every total with the best one so far.']],
  practice: [[16, '3Sum Closest', '3sum-closest', 'Medium'], [923, '3Sum With Multiplicity', '3sum-with-multiplicity', 'Medium'], [1577, 'Number of Ways Where Square of Number Is Equal to Product of Two Numbers', 'number-of-ways-where-square-of-number-is-equal-to-product-of-two-numbers', 'Medium']],
},
{
  id: 'whole-batch', emoji: '📚', name: 'Count a whole batch', group: 'Walk toward each other',
  signal: 'Count pairs or triples above or below a limit', lc: [611, 'Valid Triangle Number', 'valid-triangle-number', 'Medium'],
  idea: ['Counting pairs one by one is O(n²), no matter how clever your pointers are. So don’t count pairs. **Count batches.**',
    'Say the array is sorted and `nums[left] + nums[right]` is already big enough. Then every number between them works with `right` too, because they’re all at least as large as `nums[left]`. That’s `right - left` pairs from a single comparison.',
    'Now right is finished, since all its partners are counted. And if the sum is too small, left is finished, because it just failed with its best partner.'],
  start: 'At both ends of the part before the longest side.', move: 'Sum big enough: count the batch, then right. Otherwise: left.', why: 'Each move settles **every** pair of one number at once, as counted or as impossible.', cost: 'O(n²) time for triples, instead of O(n³).',
  problem: 'Count the triples that can be the sides of a triangle. Here: `nums = [4,8,3,6,5]`.',
  trap: 'Fix the **largest** side, not the smallest. Then only one check is needed: the two shorter sides must add up to more than it.',
  code: `def triangleNumber(nums):
    nums.sort()¤init
    count = 0¤init
    for longest in range(len(nums) - 1, 1, -1):
        left, right = 0, longest - 1¤fix
        while left < right:
            if nums[left] + nums[right] > nums[longest]:
                count += right - left¤batch
                right -= 1¤batch
            else:
                left += 1¤small
    return count¤done`, jump: 'Next side ⏭',
  run(add) {
    const a = [3, 4, 5, 6, 8]; let count = 0, st = {};
    const m = (k, l, r, f) => panel('🗑️', 'Every pair of shorter sides: green is counted, dark is ruled out', pairs(a.slice(0, 4), (i, j) => k !== undefined && j >= k ? 'none' : (st[i + '' + j] || '') + (i === l && j === r ? ' ring' : '')));
    const view = (k, l, r, bar) => row(a, { label: 'Sorted sides. Yellow is the longest one', cls: x => x === k ? 'now' : x === l ? 'a' : x === r ? 'b' : k !== undefined && (x > k || x < l || x > r) ? 'dim' : '', ptr: { left: l, right: r }, bars: bar ? [bar] : [], room: 1 }) + facts({ 'Triangles so far': count });
    add('init', 'Sort the sides. We’ll fix the longest side and look for the two shorter ones.', view(), m());
    for (let k = 4; k > 1; k--) {
      let l = 0, r = k - 1; st = {};
      add('fix', `The longest side is **${a[k]}**. The other two must add up to more than ${a[k]}.`, view(k, l, r), m(k, l, r), { g: 1 });
      while (l < r) {
        const s = a[l] + a[r];
        if (s > a[k]) { const c = r - l; count += c; for (let i = l; i < r; i++) st[i + '' + r] = 'hit'; add('batch', `${a[l]} + ${a[r]} = ${s} is enough. So is everything from ${a[l]} up to ${a[r - 1]} with ${a[r]}: **+${c}** at once. ${a[r]} is finished.`, view(k, l, r, [l, r - 1, 'hit', '+' + c]), m(k, l, r)); r--; }
        else { for (let j = l + 1; j <= r; j++) st[l + '' + j] ||= 'off'; add('small', `${a[l]} + ${a[r]} = ${s} isn’t more than ${a[k]}. That was the best partner ${a[l]} has left, so ${a[l]} is out.`, view(k, l, r), m(k, l, r)); l++; }
      }
    }
    add('done', `**${count}** triangles, and we never counted them one at a time. 🎉`, view(), panel('🗑️', 'All pairs settled', chips([['triangles', count]])), { win: 1 });
    return count;
  }, expect: 8,
  quiz: [['You want pairs with a sum **below** the target. The sum of left and right is small enough. What now?', ['Count `right - left`, then move left', 'Count `right - left`, then move right', 'Count one pair, then move both pointers'], 0, 'Everything between them is smaller than `nums[right]`, so left works with all of them. Now left is finished.'],
    ['Why can’t you count a batch when the sum must be **exact**?', ['The array may contain negative numbers', 'Sorting would change which pairs exist', 'The numbers in between give other sums'], 2, 'A batch works for “at least” and “at most”, because then all the numbers in between agree.']],
  practice: [[259, '3Sum Smaller', '3sum-smaller', 'Medium', 1], [1498, 'Number of Subsequences That Satisfy the Given Sum Condition', 'number-of-subsequences-that-satisfy-the-given-sum-condition', 'Medium'], [2824, 'Count Pairs Whose Sum is Less than Target', 'count-pairs-whose-sum-is-less-than-target', 'Easy'], [2563, 'Count the Number of Fair Pairs', 'count-the-number-of-fair-pairs', 'Medium']],
},
{
  id: 'heaviest-first', emoji: '🛶', name: 'Pair the extremes', group: 'Walk toward each other',
  signal: 'Pair things up under a limit, as few groups as possible', lc: [881, 'Boats to Save People', 'boats-to-save-people', 'Medium'],
  idea: ['Look at the **heaviest** person. They’re the hardest to place, so decide about them first. If even the lightest person can’t join them, nobody can, and they go alone.',
    'If the lightest person does fit, take them along. Could that be a waste? No. The heaviest left was the pickiest, so anyone else could have shared with whoever remains.',
    'This is a **greedy** choice: settle the most difficult one with the cheapest partner, and never look back.'],
  start: 'At the lightest and the heaviest person.', move: 'Heavy always moves. Light moves only when they share.', why: 'If the lightest person is too heavy a partner, everyone else is as well.', cost: 'O(n log n) time for the sort.',
  problem: 'Each boat carries at most two people and at most `limit` in weight. Return the fewest boats that carry everyone. Here: `people = [2,5,3,6,4,1,3]`, `limit = 6`.',
  trap: 'Use `while light <= heavy`. With `<`, the last person standing alone is left on the shore.',
  code: `def numRescueBoats(people, limit):
    people.sort()¤init
    light, heavy = 0, len(people) - 1¤init
    boats = 0
    while light <= heavy:
        if people[light] + people[heavy] <= limit:¤share
            light += 1¤share
        heavy -= 1¤row
        boats += 1¤row
    return boats¤done`, jump: 'Next boat ⏭',
  run(add) {
    const a = [1, 2, 3, 3, 4, 5, 6], own = Array(7).fill(''), B = []; let l = 0, h = 6;
    const m = () => panel('🛶', 'Boats on the water', chips(B.map((b, i) => [i + 1, b.join(' + ')])));
    const view = c => row(a, { label: 'People by weight', cls: x => own[x] || (x === l && x === h ? 'now' : x === l ? c || 'a' : x === h ? 'b' : ''), ptr: l <= h ? { light: l, heavy: h } : {} });
    add('init', 'Line everyone up by weight. One pointer stands at the lightest, one at the heaviest.', view(), m());
    while (l <= h) {
      const s = a[l] + a[h], ok = s <= 6;
      if (ok) add('share', `${a[h]} + ${a[l]} = ${s}, which fits. The heaviest takes the lightest along.`, view(), m(), { g: 1 });
      B.push(ok ? [a[h], a[l]] : [a[h]]); own[h] = 'dim'; const w = a[h]; if (ok) { own[l] = 'dim'; l++; } h--;
      add('row', ok ? `Boat ${B.length} leaves with both.` : `${w} + ${a[l]} = ${s} is over 6. If ${w} can’t even take the lightest, nobody fits. **${w} goes alone** in boat ${B.length}.`, view(), m(), ok ? {} : { g: 1 });
    }
    add('done', `Everyone is across with **${B.length}** boats. 🎉`, view(), m(), { win: 1 });
    return B.length;
  }, expect: 4,
  quiz: [['The heaviest can share. Why not save the lightest for someone else?', ['The lightest person has to leave first', 'Anyone left is easier to pair than the heaviest', 'It would need a second pass over the array'], 1, 'Whoever would have shared with the lightest is lighter than the heaviest, so they’re no worse off with what remains.'],
    ['LC 1877 wants the largest pair sum to be as small as possible. How do you pair up?', ['Neighbors in sorted order', 'The two largest together', 'Smallest with largest'], 2, 'The largest number has to go somewhere, so give it the smallest partner. Then repeat.']],
  practice: [[1877, 'Minimize Maximum Pair Sum in Array', 'minimize-maximum-pair-sum-in-array', 'Medium'], [2491, 'Divide Players Into Teams of Equal Skill', 'divide-players-into-teams-of-equal-skill', 'Medium'], [948, 'Bag of Tokens', 'bag-of-tokens', 'Medium']],
},
{
  id: 'horse-race', emoji: '🏇', name: 'Win small, lose big', group: 'Walk toward each other',
  signal: 'Match two lists to win as many duels as possible', lc: [870, 'Advantage Shuffle', 'advantage-shuffle', 'Medium'],
  idea: ['An old story: your horses race the king’s, and you choose who meets whom. Start with the king’s **fastest** horse. Can your best one beat it? Then let it, because no one else might.',
    'If your best can’t win, nobody can. The race is lost anyway, so send your **slowest** horse and save the good ones.',
    'So one pointer sits on your best and the other on your worst. Every duel uses one of the two ends.'],
  start: 'At the smallest and the largest of your numbers.', move: 'Your best wins: high moves. It can’t: low is sacrificed.', why: 'If your best loses to someone, that duel is lost whatever you do.', cost: 'O(n log n) time for sorting.',
  problem: 'Reorder `nums1` to win at as many positions as possible, where winning means `nums1[i] > nums2[i]`. Here: `nums1 = [12,24,8,32]`, `nums2 = [13,25,32,11]`.',
  trap: 'The answer has to line up with `nums2` in its **original** order. So sort the positions of `nums2`, not the values.',
  code: `def advantageCount(nums1, nums2):
    mine = sorted(nums1)¤init
    slowest, fastest = 0, len(mine) - 1¤init
    answer = [0] * len(mine)
    rivals = sorted(range(len(nums2)),¤next
                    key=lambda i: nums2[i], reverse=True)¤next
    for i in rivals:  # the fastest one first¤next
        if mine[fastest] > nums2[i]:
            answer[i] = mine[fastest]¤win
            fastest -= 1¤win
        else:
            answer[i] = mine[slowest]¤lose
            slowest += 1¤lose
    return answer¤done`, jump: 'Next duel ⏭',
  run(add) {
    const a = [8, 12, 24, 32], b = [13, 25, 32, 11], ans = Array(4).fill(''), res = Array(4).fill(''); let l = 0, h = 3;
    const m = () => panel('🏁', 'Duels won so far', chips([['won', res.filter(x => x === 'hit').length], ['lost', res.filter(x => x === 'bad').length]]));
    const view = i => row(a, { label: 'My numbers, sorted', cls: x => x < l || x > h ? 'dim' : x === h ? 'b' : x === l ? 'a' : '', ptr: l <= h ? { slowest: l, fastest: h } : {} }) + row(b, { label: 'nums2, the opponents', cls: x => x === i ? 'now' : '' }) + row(ans, { label: 'My answer', cls: x => res[x] || 'ghost' });
    add('init', 'Sort my numbers. Then take on the opponents from strongest to weakest.', view(), m());
    for (const i of [2, 1, 0, 3]) {
      add('next', `The strongest opponent left is **${b[i]}**. My best is ${a[h]}.`, view(i), m(), { g: 1 });
      if (a[h] > b[i]) { ans[i] = a[h]; res[i] = 'hit'; h--; add('win', `${ans[i]} beats ${b[i]}. **Won!** 🏆`, view(i), m()); }
      else { ans[i] = a[l]; res[i] = 'bad'; l++; add('lose', `${a[h]} doesn’t beat ${b[i]}, so nobody can. Sacrifice my weakest, **${ans[i]}**.`, view(i), m()); }
    }
    add('done', `Three wins out of four with **[${ans}]**, and the one loss was unavoidable. 🎉`, view(), m(), { win: 1 });
    return ans;
  }, expect: [24, 32, 8, 12],
  quiz: [['Your best **ties** with the strongest opponent. What do you do?', ['Sacrifice your weakest', 'Send your best anyway', 'Skip this opponent'], 0, 'A tie isn’t a win here, so your best would be wasted.'],
    ['Assign Cookies (LC 455): every child needs a cookie of a certain size. Which way works?', ['Give the biggest cookie to the least greedy child', 'Give cookies in the order the children stand', 'Give each child, least greedy first, the smallest cookie that fits'], 2, 'Same spirit: never spend more than you need to win.']],
  practice: [[455, 'Assign Cookies', 'assign-cookies', 'Easy'], [2592, 'Maximize Greatness of an Array', 'maximize-greatness-of-an-array', 'Medium'], [826, 'Most Profit Assigning Work', 'most-profit-assigning-work', 'Medium']],
},
{
  id: 'one-pardon', emoji: '🩹', name: 'Forgive one mistake', group: 'Walk toward each other',
  signal: '“At most one” change allowed in a palindrome', lc: [680, 'Valid Palindrome II', 'valid-palindrome-ii', 'Easy'],
  idea: ['Walk inward from both ends, as in Valid Palindrome. While the letters match, there’s nothing to decide, and it’s always fine to keep going.',
    'At the first mismatch, one of these **two letters** has to go. That leaves only two options: skip the left one or skip the right one. Try both, and what’s left must be a perfect palindrome.',
    'So the pardon doesn’t cause an explosion of choices. You branch once, at the moment you’re forced to, and each branch is a plain check.'],
  start: 'At both ends.', move: 'Match: both. First mismatch: try skipping either side.', why: 'Matching ends never need a pardon, so you can wait until you’re stuck.', cost: 'O(n) time and O(1) space.',
  problem: 'Can the string become a palindrome if you delete **at most one** letter? Here: `s = "eabcbdae"`.',
  trap: 'Try **both** skips. Many wrong solutions only look at which neighbor matches, and that can send you down the wrong branch.',
  code: `def validPalindrome(s):
    def is_palindrome(left, right):
        while left < right:
            if s[left] != s[right]:
                return False¤bad
            left += 1¤step
            right -= 1¤step
        return True¤good

    left, right = 0, len(s) - 1¤init
    while left < right:
        if s[left] != s[right]:
            return (is_palindrome(left + 1, right)¤fork
                    or is_palindrome(left, right - 1))¤fork
        left += 1¤match
        right -= 1¤match
    return True`, jump: 'Next pair ⏭',
  run(add) {
    const s = [...'eabcbdae']; let ok = new Set(), tries = [];
    const m = () => panel('🩹', 'The one pardon', chips(tries.length ? tries : [['pardon', 'not used yet']]));
    const view = (l, r, c, skip) => row(s, { label: 's', cls: x => x === skip ? 'off' : x === l || x === r ? c || (x === l ? 'a' : 'b') : ok.has(x) ? 'dim' : '', ptr: { left: l, right: r } });
    let l = 0, r = 7;
    add('init', 'Start at both ends and compare.', view(l, r), m());
    while (s[l] === s[r]) { add('match', `**${s[l]}** and **${s[r]}** match. Move both inward.`, view(l, r, 'hit'), m(), { g: 1 }); ok.add(l).add(r); l++; r--; }
    add('fork', `**${s[l]}** and **${s[r]}** don’t match. One of these two has to go, so there are just two things to try.`, view(l, r, 'bad'), m(), { g: 1 });
    const L = l, R = r; let good = false;
    for (const [nm, k, p, q] of [[`skip ${s[L]}`, L, L + 1, R], [`skip ${s[R]}`, R, L, R - 1]]) {
      l = p; r = q; tries.push([nm, '…']); add('fork', `Try to **${nm}**. What’s left in the middle is “${s.slice(l, r + 1).join('')}”.`, view(l, r, '', k), m(), { g: 1 });
      while (l < r && s[l] === s[r]) { add('step', `${s[l]} and ${s[r]} match.`, view(l, r, 'hit', k), m()); l++; r--; }
      const T = tries[tries.length - 1];
      if (l < r) { T[1] = 'no'; add('bad', `${s[l]} and ${s[r]} don’t match, and the pardon is used up. This branch fails.`, view(l, r, 'bad', k), m()); }
      else { T[1] = 'yes'; good = true; add('good', `The pointers met without another mismatch. Without the ${s[k]} it’s a palindrome, so the answer is **true**. 🎉`, view(l, r, 'hit', k), m(), { win: 1 }); return true; }
    }
    return good;
  }, expect: true,
  quiz: [['What would it cost if up to **k** deletions were allowed and you branched every time?', ['O(n)', 'O(k · n)', 'O(2ᵏ · n)'], 2, 'Two choices per mismatch. With larger k, dynamic programming is the better tool, as in LC 1216.'],
    ['Why is it safe to keep going while the letters match?', ['Matching letters can never be deleted', 'Deleting one of them never helps more', 'The string is known to be a palindrome'], 1, 'If a solution deletes one of two matching ends, there’s an equally good one that keeps both.']],
  practice: [[2193, 'Minimum Number of Moves to Make Palindrome', 'minimum-number-of-moves-to-make-palindrome', 'Hard'], [1750, 'Minimum Length of String After Deleting Similar Ends', 'minimum-length-of-string-after-deleting-similar-ends', 'Medium'], [1616, 'Split Two Strings to Make Palindrome', 'split-two-strings-to-make-palindrome', 'Medium']],
},
// ------------------------------------------------------------------ clever starts
{
  id: 'fill-from-back', emoji: '🧳', name: 'Fill from the back', group: 'Start somewhere clever',
  signal: 'Merge or build in place, with free space at the end', lc: [88, 'Merge Sorted Array', 'merge-sorted-array', 'Easy'],
  idea: ['If you merge from the front, you overwrite numbers you still need. But the free space is at the **back**. So write there, and start with the largest numbers.',
    'Compare the last real number of each list, and put the larger one at the write pointer. Then both of those pointers step left.',
    'Can the writer ever catch up with an unread number? No. The gap between them is exactly how many numbers of `nums2` are still waiting.'],
  start: 'At the last number of each list, and at the last free cell.', move: 'The larger number is written, and its pointer steps left.', why: 'The writer always has as much free space as there are numbers left in `nums2`.', cost: 'O(m + n) time and O(1) space.',
  problem: 'Merge `nums2` into `nums1`, which has free cells at its end. Here: `nums1 = [1,4,6,0,0,0]` with `m = 3`, and `nums2 = [2,3,7]`.',
  trap: 'Loop while `last2 >= 0`, not while both lists have numbers. Leftovers in `nums1` are already in place, but leftovers in `nums2` still have to be copied.',
  code: `def merge(nums1, m, nums2, n):
    last1, last2 = m - 1, n - 1¤init
    write = m + n - 1¤init
    while last2 >= 0:¤done
        if last1 >= 0 and nums1[last1] > nums2[last2]:
            nums1[write] = nums1[last1]¤one
            last1 -= 1¤one
        else:
            nums1[write] = nums2[last2]¤two
            last2 -= 1¤two
        write -= 1`,
  run(add) {
    const x = [1, 4, 6, 0, 0, 0], y = [2, 3, 7]; let a = 2, b = 2, w = 5;
    const m = () => panel('🧳', 'Is there room?', chips([['free cells', w - a], ['still in nums2', b + 1]]));
    const view = c => row(x, { label: 'nums1', cls: i => i === c ? 'hit' : i > w ? 'g2' : i === a ? 'a' : i > a ? 'ghost' : '', ptr: { last1: a, '': -1, write: w } }) + row(y, { label: 'nums2', cls: i => i === b ? 'b' : i > b ? 'dim' : '', ptr: { last2: b }, tone: 1 });
    add('init', 'Three pointers: the last number of each list, and the last free cell.', view(), m());
    while (b >= 0) {
      const p = a >= 0 ? x[a] : null, q = y[b], first = p !== null && p > q;
      x[w] = first ? x[a--] : y[b--]; w--;
      add(first ? 'one' : 'two', p === null ? `\`nums1\` has nothing left to compare, so write **${q}**.` : `${p} or ${q}? **${Math.max(p, q)}** is larger, so it goes to the back.`, view(w + 1), m(), { g: 1 });
    }
    add('done', '`nums2` is empty. Whatever is left in `nums1` is already in its place. Merged without a second array. 🎉', row(x, { label: 'nums1', cls: () => 'hit' }) + row(y, { label: 'nums2', cls: () => 'dim' }), m(), { win: 1 });
    return x;
  }, expect: [1, 2, 3, 4, 6, 7],
  quiz: [['Squares of a Sorted Array (LC 977) has negatives too. Where are the largest squares?', ['Always at the right end', 'Somewhere around zero', 'At one of the two ends'], 2, 'So compare both ends, write the larger square at the back, and move that pointer.'],
    ['When does the loop need **no** steps at all?', ['When `nums2` is empty', 'When `nums1` has no numbers of its own', 'When every number in `nums2` is larger'], 0, 'The loop only runs while `nums2` still has something to copy.']],
  practice: [[977, 'Squares of a Sorted Array', 'squares-of-a-sorted-array', 'Easy'], [1089, 'Duplicate Zeros', 'duplicate-zeros', 'Easy'], [360, 'Sort Transformed Array', 'sort-transformed-array', 'Medium', 1]],
},
{
  id: 'right-corner', emoji: '🪜', name: 'Start in the right corner', group: 'Start somewhere clever',
  signal: 'A grid whose rows and columns are both sorted', lc: [240, 'Search a 2D Matrix II', 'search-a-2d-matrix-ii', 'Medium'],
  idea: ['From the top-left corner, both directions get **larger**, so a comparison doesn’t tell you where to go. The top-right corner is different: left gets smaller, and down gets larger.',
    'So one look decides everything. Too big? The whole **column** below is even bigger, so drop it. Too small? The whole **row** to the left is even smaller, so drop it.',
    'It’s two pointers in disguise: one for the row, one for the column. You walk down the grid like a staircase.'],
  start: 'Row 0, last column.', move: 'Too big: go left. Too small: go down.', why: 'Every look rules out a complete row or a complete column.', cost: 'O(rows + columns) time and O(1) space.',
  problem: 'Every row is sorted from left to right, and every column from top to bottom. Is `target` in the grid? Here: a 4 × 4 grid, and `target = 13`.',
  trap: 'The bottom-left corner works too. The other two corners don’t, because there both moves change the value in the same direction.',
  code: `def searchMatrix(matrix, target):
    row, col = 0, len(matrix[0]) - 1¤init
    while row < len(matrix) and col >= 0:
        if matrix[row][col] > target:
            col -= 1¤left
        elif matrix[row][col] < target:
            row += 1¤down
        else:
            return True¤done
    return False`, jump: 'Next look ⏭',
  run(add) {
    const M = [[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], T = 13; let r = 0, c = 3;
    const m = () => panel('🗑️', 'Ruled out', chips([['rows', r], ['columns', 3 - c], ['cells left', (4 - r) * (c + 1)]]));
    const view = k => grid(M, (i, j) => i === r && j === c ? k || 'now' : i < r || j > c ? 'dim' : '', 62);
    add('init', `We’re looking for **13**. Start in the top-right corner, at ${M[0][3]}.`, view(), m());
    while (M[r][c] !== T) {
      const v = M[r][c];
      if (v > T) { c--; add('left', `${v} is too big, and everything below it is bigger still. Drop the whole column and go left.`, view(), m(), { g: 1 }); }
      else { r++; add('down', `${v} is too small, and everything to its left is smaller still. Drop the whole row and go down.`, view(), m(), { g: 1 }); }
    }
    add('done', `**13**, found after ruling out ${r} rows and ${3 - c} columns. 🎉`, view('hit'), m(), { win: 1 });
    return true;
  }, expect: true,
  quiz: [['Why not start in the top-left corner?', ['Both moves make the value larger', 'It only works for square grids', 'The smallest value is stored there'], 0, 'If the value is too small, you couldn’t tell whether to go right or down.'],
    ['How do you count the negative numbers in a grid sorted in **descending** order both ways (LC 1351)?', ['Run one binary search on the whole grid', 'Walk the staircase, one batch per row', 'Look only at the last row and last column'], 1, 'When you hit a negative number, the rest of that row or column is negative as well. That’s the batch trick again.']],
  practice: [[1351, 'Count Negative Numbers in a Sorted Matrix', 'count-negative-numbers-in-a-sorted-matrix', 'Easy'], [1428, 'Leftmost Column with at Least a One', 'leftmost-column-with-at-least-a-one', 'Medium', 1], [1237, 'Find Positive Integer Solution for a Given Equation', 'find-positive-integer-solution-for-a-given-equation', 'Medium']],
},
{
  id: 'grow-outward', emoji: '🎈', name: 'Grow from the middle', group: 'Start somewhere clever',
  signal: 'The answer must contain a certain position', lc: [1793, 'Maximum Score of a Good Subarray', 'maximum-score-of-a-good-subarray', 'Hard'],
  idea: ['Sometimes you know a spot that has to be **inside** the answer. Then don’t squeeze from the ends. Start at that spot and grow outward.',
    'Which side do you grow to? The score is the smallest number times the length. Every step adds one to the length, so what you want to protect is the minimum. Step toward the **larger neighbor**.',
    'Palindromes use the same move. Start at a center, and grow while both sides match.'],
  start: 'Both at the position that must be included.', move: 'The pointer next to the larger neighbor steps outward.', why: 'You reach each length with the largest minimum possible, so the best range is among the ones you visit.', cost: 'O(n) time and O(1) space.',
  problem: 'The score of a subarray is its smallest number times its length. Return the best score among subarrays that contain index `k`. Here: `nums = [1,4,3,7,4,5]`, `k = 3`.',
  trap: 'At an edge, treat the missing neighbor as 0. Then the other side always wins, and you never step outside.',
  code: `def maximumScore(nums, k):
    left = right = k¤init
    lowest = best = nums[k]¤init
    while left > 0 or right < len(nums) - 1:
        left_value = nums[left - 1] if left > 0 else 0
        right_value = 0
        if right < len(nums) - 1:
            right_value = nums[right + 1]
        if left_value > right_value:
            left -= 1¤left
        else:
            right += 1¤right
        lowest = min(lowest, nums[left], nums[right])¤score
        best = max(best, lowest * (right - left + 1))¤score
    return best¤done`, jump: 'Next step out ⏭',
  run(add) {
    const a = [1, 4, 3, 7, 4, 5], n = 6; let l = 3, r = 3, low = 7, best = 7, at = [3, 3];
    const m = () => panel('🎈', 'What we keep', chips([['smallest', low], ['length', r - l + 1], ['best', best]]));
    const view = (c, B = [l, r]) => hills(a, x => x === c ? 'now' : x >= B[0] && x <= B[1] ? 'win' : '', { left: l, right: r }, 17);
    add('init', 'Both pointers start at index 3. On its own, 7 scores 7 × 1 = **7**.', view(), m());
    while (l > 0 || r < n - 1) {
      const p = l > 0 ? a[l - 1] : 0, q = r < n - 1 ? a[r + 1] : 0, s = p > q; s ? l-- : r++;
      const edge = p === 0 || q === 0;
      add(s ? 'left' : 'right', edge ? `There’s nothing more on the ${p === 0 ? 'left' : 'right'}, so take **${s ? p : q}**.` : `The neighbors are ${p} on the left and ${q} on the right. Take the larger one, **${s ? p : q}**.`, view(s ? l : r), m(), { g: 1 });
      low = Math.min(low, a[l], a[r]); const v = low * (r - l + 1), more = v > best; if (more) { best = v; at = [l, r]; }
      add('score', `Smallest number ${low}, length ${r - l + 1}: ${low} × ${r - l + 1} = **${v}**${more ? ', a new best' : ''}.`, view(), m());
    }
    add('done', `The best score is **${best}**, from index ${at[0]} to ${at[1]}. 🎉`, view(undefined, at), m(), { win: 1 });
    return best;
  }, expect: 15,
  quiz: [['For the longest palindromic substring (LC 5), how many centers do you try?', ['n, one per letter', '2n − 1, letters and gaps', 'n / 2, the first half'], 1, 'Palindromes of even length, like “abba”, have their center between two letters.'],
    ['Why does stepping toward the **smaller** neighbor never help?', ['You can still take it later', 'It would make the range shorter', 'The pointers could cross each other'], 0, 'Meanwhile you keep a higher minimum. Every range you skip is no better than one of the same length that you visit.']],
  practice: [[5, 'Longest Palindromic Substring', 'longest-palindromic-substring', 'Medium'], [647, 'Palindromic Substrings', 'palindromic-substrings', 'Medium'], [658, 'Find K Closest Elements', 'find-k-closest-elements', 'Medium']],
},
{
  id: 'read-backward', emoji: '⏪', name: 'Read it backward', group: 'Start somewhere clever',
  signal: 'Later characters change what earlier ones mean', lc: [844, 'Backspace String Compare', 'backspace-string-compare', 'Easy'],
  idea: ['Going forward, you can’t know if a letter survives, because a backspace may come later. Going **backward**, you see the backspace first. So by the time you reach a letter, you know its fate.',
    'Keep a counter of open backspaces. A `#` adds one. A letter uses one up and disappears. When the counter is 0, the letter is real.',
    'Do this in both strings at once and compare the surviving letters pair by pair. No stack, no second string.'],
  start: 'At the last character of each string.', move: 'Each pointer steps left until it finds a letter that survives.', why: 'Only characters further right can delete a letter, and you’ve already seen all of those.', cost: 'O(n + m) time and O(1) space.',
  problem: 'A `#` is a backspace. Do both strings look the same after typing? Here: `s = "xy#z"`, `t = "xzz#"`.',
  trap: 'One backspace can meet another: in `ab##`, both letters go. That’s why you need a counter, not a yes/no flag.',
  code: `def backspaceCompare(s, t):
    def next_letter(text, at):
        to_delete = 0
        while at >= 0 and (text[at] == "#" or to_delete):
            to_delete += 1 if text[at] == "#" else -1¤skip
            at -= 1¤skip
        return at¤land

    i, j = len(s) - 1, len(t) - 1¤init
    while True:
        i, j = next_letter(s, i), next_letter(t, j)
        if i < 0 or j < 0:
            return i == j¤done
        if s[i] != t[j]:
            return False
        i -= 1¤same
        j -= 1¤same`, jump: 'Next letter ⏭',
  run(add) {
    const S = { s: [...'xy#z'], t: [...'xzz#'] }, P = { s: 3, t: 3 }, st = { s: Array(4).fill(''), t: Array(4).fill('') }, kept = [];
    const m = k => panel('⌫', 'Open backspaces, and letters that match', chips([['open', k ?? 0], ['matched', kept.length ? kept.join(' ') : '–']]));
    const view = c => ['s', 't'].map(n => row(S[n], { label: n, cls: x => x === P[n] ? c || (n === 's' ? 'a' : 'b') : st[n][x], ptr: { [n === 's' ? 'i' : 'j']: P[n] }, tone: n === 's' ? 0 : 1 })).join('');
    add('init', 'Start at the end of both strings.', view(), m());
    for (;;) {
      let first = true;
      for (const n of ['s', 't']) {
        let k = 0;
        while (P[n] >= 0 && (S[n][P[n]] === '#' || k)) {
          const ch = S[n][P[n]]; k += ch === '#' ? 1 : -1; st[n][P[n]] = 'off'; P[n]--;
          add('skip', ch === '#' ? `In ${n}: a **#**. The next letter to its left will disappear.` : `In ${n}: **${ch}** is deleted by that backspace. Step over it.`, view(), m(k), first ? { g: 1 } : {}); first = false;
        }
        if (P[n] >= 0) { add('land', `In ${n}: no open backspaces, so **${S[n][P[n]]}** is real.`, view(), m(), first ? { g: 1 } : {}); first = false; }
      }
      if (P.s < 0 || P.t < 0) { add('done', `Both strings ran out at the same time, so they’re the same: **${[...kept].reverse().join('')}**. 🎉`, view(), m(), { win: 1 }); return P.s === P.t; }
      kept.push(S.s[P.s]); add('same', `**${S.s[P.s]}** and **${S.t[P.t]}** match. Move both left.`, view('hit'), m()); st.s[P.s] = st.t[P.t] = 'g2'; P.s--; P.t--;
    }
  }, expect: true,
  quiz: [['Add Strings (LC 415) adds two long numbers written as text. Why start at the back?', ['Text can only be read from the end', 'The carry moves from right to left', 'The longer number comes last'], 1, 'Once a digit is done, only the carry matters for what follows.'],
    ['One string runs out and the other still has a real letter. What do you return?', ['False', 'True', 'It depends on that letter'], 0, 'One text is longer than the other, so `i == j` is false.']],
  practice: [[415, 'Add Strings', 'add-strings', 'Easy'], [67, 'Add Binary', 'add-binary', 'Easy'], [989, 'Add to Array-Form of Integer', 'add-to-array-form-of-integer', 'Easy']],
},
// ------------------------------------------------------------------ same direction
{
  id: 'read-and-write', emoji: '✍️', name: 'One reads, one writes', group: 'Walk the same way',
  signal: 'Remove or keep items in place', lc: [80, 'Remove Duplicates from Sorted Array II', 'remove-duplicates-from-sorted-array-ii', 'Medium'],
  idea: ['Deleting from the middle of an array is slow. So don’t delete. Let one pointer **read** everything, and another **write** only what you keep, packed at the front.',
    'The writer never overtakes the reader, so you never destroy something you haven’t read yet.',
    'The clever bit is what you compare with. `nums[write - 2]` is the number you kept **two places back**. What you keep is sorted, so if that one equals the new number, the one after it does, too. That makes two copies, and the new one would be the third. With `write - k`, the same test handles “at most k”.'],
  start: 'Both at index 0.', move: 'Read moves every time. Write moves only when we keep something.', why: 'Everything before `write` is final, and everything the reader hasn’t seen is untouched.', cost: 'O(n) time and O(1) space.',
  problem: 'The array is sorted. Keep at most **two** copies of each number, in place, and return the new length. Here: `nums = [1,1,1,2,2,3,3,3]`.',
  trap: 'Compare with `nums[write - 2]`, not `nums[read - 2]`. The reader’s neighbors may include copies you’ve decided to drop.',
  code: `def removeDuplicates(nums):
    write = 0¤init
    for num in nums:
        if write < 2 or num != nums[write - 2]:¤skip
            nums[write] = num¤keep
            write += 1¤keep
    return write¤done`,
  run(add) {
    const a = [1, 1, 1, 2, 2, 3, 3, 3], n = 8; let w = 0;
    const m = x => panel('✍️', 'What we compare', chips([['num', x ?? '–'], ['nums[write − 2]', w < 2 ? 'none yet' : a[w - 2]]]));
    const view = (r, c) => row(a, { label: 'Green is kept', names: range(0, 7), cls: x => (x === c ? 'hit' : x < w ? 'g2' : x < r ? 'dim' : '') + (x === r ? ' ring' : '') + (x === w - 2 && c === undefined && r !== undefined ? ' edge' : ''), ptr: { write: w, read: r } });
    add('init', 'The writer starts at index 0. Everything before it is what we keep, so nothing yet.', view(), m());
    for (let r = 0; r < n; r++) {
      const x = a[r], back = a[w - 2], mm = m(x);
      if (w < 2) { a[w] = x; w++; add('keep', `${w - 1 ? 'Only one number is' : 'Nothing is'} kept so far, so there’s **room**. The ${x} stays at index ${w - 1}.`, view(r, w - 1), mm, { g: 1 }); }
      else if (x !== back) { const old = a[w]; a[w] = x; w++; add('keep', `Two places back is a ${back}, and not a ${x}. So there’s **room**: write the ${x} to index ${w - 1}, over the old ${old}.`, view(r, w - 1), mm, { g: 1 }); }
      else add('skip', `Two places back is a ${x}, too. So we already have two copies, and this one would be the **third**. Nothing is written.`, view(r), mm, { g: 1 });
    }
    add('done', `The first **${w}** places are the answer. What’s behind them is left over, and doesn’t matter. 🎉`, view(), panel('✍️', 'New length', chips([['write', w]])), { win: 1 });
    return a.slice(0, w);
  }, expect: [1, 1, 2, 2, 3, 3],
  quiz: [['How do you change the code to keep at most **four** copies?', ['Compare with `nums[write - 4]`', 'Add a hash map that counts every number', 'Run the same loop two times'], 0, 'And start with `write < 4`. The array is sorted, so equal numbers sit together.'],
    ['In Move Zeroes (LC 283), what do you do once the reader is finished?', ['Reverse the whole array', 'Nothing, the zeros are in place', 'Fill everything from `write` on with zeros'], 2, 'Everything before `write` is kept, and the rest is leftover. Swapping instead of copying also works.']],
  practice: [[26, 'Remove Duplicates from Sorted Array', 'remove-duplicates-from-sorted-array', 'Easy'], [27, 'Remove Element', 'remove-element', 'Easy'], [283, 'Move Zeroes', 'move-zeroes', 'Easy'], [443, 'String Compression', 'string-compression', 'Medium']],
},
{
  id: 'chase', emoji: '🐕', name: 'Chase a difference', group: 'Walk the same way',
  signal: 'Pairs with a given difference, not a given sum', lc: [532, 'K-diff Pairs in an Array', 'k-diff-pairs-in-an-array', 'Medium'],
  idea: ['For a **sum**, the pointers start at opposite ends. For a **difference** that fails, because stepping inward from either end makes it smaller. You couldn’t tell which pointer to move.',
    'So let both walk the same way. Moving right makes the difference larger, and moving left makes it smaller. Again there’s one pointer for each direction, and that’s what you need.',
    'It feels like a dog on a leash. Too short? The front one runs ahead. Too long? The back one catches up.'],
  start: 'At the first two numbers.', move: 'Difference too small: right. Too big: left.', why: 'If the difference is too big, every later right makes it bigger still, so left is finished.', cost: 'O(n log n) time for the sort, then O(n).',
  problem: 'Count the **different** pairs whose difference is exactly `k`. Here: `nums = [3,1,4,1,5]`, `k = 2`.',
  trap: 'With `k = 0`, both pointers can land on the same element, and it would pair with itself. That’s what `left == right` is for.',
  code: `def findPairs(nums, k):
    nums.sort()¤init
    left, right, count = 0, 1, 0¤init
    while right < len(nums):
        gap = nums[right] - nums[left]
        if left == right or gap < k:
            right += 1¤small
        elif gap > k:
            left += 1¤big
        else:
            count += 1¤hit
            left += 1¤hit
            right += 1¤hit
            while (right < len(nums)
                   and nums[right] == nums[right - 1]):
                right += 1
    return count¤done`, jump: 'Next look ⏭',
  run(add) {
    const a = [1, 1, 3, 4, 5], k = 2, out = []; let l = 0, r = 1;
    const m = d => panel('📏', 'The leash, and the pairs we found', chips([['difference', d ?? '–'], ...out.map(p => ['✓', p.join(' and ')])]));
    const view = (p = l, q = r, c) => row(a, { label: 'Sorted', cls: x => x === p || x === q ? c || (x === p ? 'a' : 'b') : x < p ? 'dim' : '', ptr: { left: p, right: q }, bars: p < q && q < 5 ? [[p, q, c || 'soft2', a[q] - a[p]]] : [], room: 1 });
    add('init', 'Sort. Both pointers start at the front, and we want a difference of **2**.', view(), m(a[1] - a[0]));
    while (r < 5) {
      const d = a[r] - a[l], [p, q] = [l, r];
      if (l === r || d < k) { r++; add('small', `${a[q]} − ${a[p]} = ${d} is too small. Right runs ahead.`, view(), m(r < 5 ? a[r] - a[l] : d), { g: 1 }); }
      else if (d > k) { l++; add('big', `${a[q]} − ${a[p]} = ${d} is too big. Left catches up.`, view(), m(a[r] - a[l]), { g: 1 }); }
      else { out.push([a[p], a[q]]); l++; r++; while (r < 5 && a[r] === a[r - 1]) r++; add('hit', `${a[q]} − ${a[p]} = 2. **A pair!** Then both move on.`, view(p, q, 'hit'), m(d), { g: 1 }); }
    }
    add('done', `Right has left the array. We found **${out.length}** pairs. 🎉`, view(9, 9), m(), { win: 1 });
    return out.length;
  }, expect: 2,
  quiz: [['You want pairs with a difference of **at most** k. Right is fixed and left is as far back as allowed. How many pairs end at right?', ['`right - left`', '`right - left + 1`', '1'], 0, 'Every number from left up to just before right is close enough. That count is half of LC 719. The other half is binary search.'],
    ['Why not start at both ends and squeeze?', ['The array would have to be sorted first', 'It would find every single pair two times', 'Both moves would shrink the difference'], 2, 'If it’s too big, you couldn’t tell which pointer to move.']],
  practice: [[719, 'Find K-th Smallest Pair Distance', 'find-k-th-smallest-pair-distance', 'Hard'], [1855, 'Maximum Distance Between a Pair of Values', 'maximum-distance-between-a-pair-of-values', 'Medium'], [2367, 'Number of Arithmetic Triplets', 'number-of-arithmetic-triplets', 'Easy']],
},
{
  id: 'two-calendars', emoji: '📅', name: 'Walk two lists together', group: 'Walk the same way',
  signal: 'Two sorted lists to compare, merge or overlap', lc: [986, 'Interval List Intersections', 'interval-list-intersections', 'Medium'],
  idea: ['With two sorted lists, give each its own pointer. Look at the two current items, take what they have in common, then drop **one** of them. The only question is which.',
    'Drop the interval that **ends first**. Everything that comes later in the other list starts even later, so this one can’t overlap with anything new.',
    'The overlap itself runs from the later start to the earlier end. If that comes out backward, there is no overlap.'],
  start: 'At the first interval of each list.', move: 'The one whose interval ends first.', why: 'The interval that ends first has already met everyone it could ever meet.', cost: 'O(n + m) time.',
  problem: 'Two people each have a list of busy times, sorted and without overlaps. Return the times when both are busy. Here: `first_list = [[0,2],[5,10],[13,23]]`, `second_list = [[1,5],[8,12],[15,24]]`.',
  trap: 'Compare with `start <= end`. Intervals that just touch, like `[0,5]` and `[5,9]`, share the single point 5.',
  code: `def intervalIntersection(first_list, second_list):
    i = j = 0¤init
    answer = []
    while i < len(first_list) and j < len(second_list):
        start = max(first_list[i][0], second_list[j][0])¤look
        end = min(first_list[i][1], second_list[j][1])¤look
        if start <= end:
            answer.append([start, end])¤hit
        if first_list[i][1] < second_list[j][1]:
            i += 1¤dropa
        else:
            j += 1¤dropb
    return answer¤done`, jump: 'Next overlap ⏭',
  run(add) {
    const A = [[0, 2], [5, 10], [13, 23]], B = [[1, 5], [8, 12], [15, 24]], out = []; let i = 0, j = 0;
    const m = () => panel('📅', 'Both busy', chips(out.map(x => [x.join(' to ')])));
    const bar = (I, c, t) => `<i class="${c}" style="left:${I[0] / 24.5 * 100}%;width:${Math.max(.5, I[1] - I[0]) / 24.5 * 100}%">${t}</i>`;
    const view = cur => `<div class="times">${[['A', A, i, 'a'], ['B', B, j, 'b']].map(([n, L, k, c]) => `<b>${n}</b><div>${L.map((I, x) => bar(I, x === k ? c : x < k ? 'gone' : '', I[1] - I[0] > 3 ? I.join('–') : '')).join('')}</div>`).join('')}<b>∩</b><div>${out.map(I => bar(I, 'hit', '')).join('')}${cur ? bar(cur, 'now', '') : ''}</div></div>` + facts({ 'A now': i < 3 ? A[i].join(' to ') : 'finished', 'B now': j < 3 ? B[j].join(' to ') : 'finished' });
    add('init', 'One pointer per list. Colored bars are the ones we’re comparing.', view(), m());
    while (i < 3 && j < 3) {
      const s = Math.max(A[i][0], B[j][0]), e = Math.min(A[i][1], B[j][1]);
      add('look', `The later start is ${s} and the earlier end is ${e}. ${s < e ? 'They overlap.' : s === e ? `They just touch at ${s}.` : 'That’s backward, so there’s no overlap.'}`, view(s <= e ? [s, e] : 0), m(), { g: 1 });
      if (s <= e) { out.push([s, e]); add('hit', `Write down **${s} to ${e}**.`, view(), m()); }
      if (A[i][1] < B[j][1]) { const x = A[i]; i++; add('dropa', `A’s interval ends first, at ${x[1]}. Nothing later in B can reach it, so drop it.`, view(), m()); }
      else { const x = B[j]; j++; add('dropb', `B’s interval ends first, at ${x[1]}. Nothing later in A can reach it, so drop it.`, view(), m()); }
    }
    add('done', `One list is finished, so we’re done: **${out.length}** overlaps. 🎉`, view(), m(), { win: 1 });
    return out;
  }, expect: [[1, 2], [5, 5], [8, 10], [15, 23]],
  quiz: [['Both current intervals end at the same time. Which one do you drop?', ['The one that started first', 'Either one', 'Neither, they both stay'], 1, 'Both are finished. The code drops the one from the second list. The other one goes in the next round, without finding anything.'],
    ['You want the numbers two sorted arrays have in common. The current ones are 4 and 9. What now?', ['Move past the 9, since it’s larger', 'Move both pointers one step forward', 'Move past the 4, since it’s smaller'], 2, 'Everything after the 9 is at least 9, so the 4 can’t find a partner anymore.']],
  practice: [[2540, 'Minimum Common Value', 'minimum-common-value', 'Easy'], [2570, 'Merge Two 2D Arrays by Summing Values', 'merge-two-2d-arrays-by-summing-values', 'Easy'], [1229, 'Meeting Scheduler', 'meeting-scheduler', 'Medium', 1], [1537, 'Get the Maximum Score', 'get-the-maximum-score', 'Hard']],
},
{
  id: 'subsequence', emoji: '🔤', name: 'Take the first match', group: 'Walk the same way',
  signal: 'Can this word be made by deleting letters?', lc: [524, 'Longest Word in Dictionary through Deleting', 'longest-word-in-dictionary-through-deleting', 'Medium'],
  idea: ['To check whether a word hides inside `s`, walk through `s` with one pointer and wait at the next letter you need with the other. When they match, both move on.',
    'Always take the **first** match. An earlier spot leaves more of `s` for the rest of the word, so waiting for a later one can never help.',
    'To find the longest word, sort the candidates first: longer before shorter, and alphabetical on a tie. Then the first word that fits is the answer.'],
  start: 'At the first letter of `s` and of the word.', move: 'The pointer in `s` always moves. The one in the word moves on a match.', why: 'Matching as early as possible keeps the most options open.', cost: 'O(words × length of `s`) time, plus the sort.',
  problem: 'Return the longest word you can make by deleting letters from `s`. On a tie, return the one that comes first in the alphabet. Here: `s = "abpcplea"`, `dictionary = ["ale","places","apple"]`.',
  trap: 'Sort by `(-len(word), word)`. Reversing a normal sort would flip the alphabetical order as well.',
  code: `def findLongestWord(s, dictionary):
    dictionary.sort(key=lambda word: (-len(word), word))¤init
    for word in dictionary:
        matched = 0¤word
        for letter in s:¤miss
            if (matched < len(word)
                    and letter == word[matched]):
                matched += 1¤match
        if matched == len(word):¤check
            return word¤done
    return ""`, jump: 'Next word ⏭',
  run(add) {
    const s = [...'abpcplea'], W = ['places', 'apple', 'ale'], tried = [];
    const m = () => panel('🔤', 'Words, longest first', chips(W.map(w => [w, tried.find(t => t[0] === w)?.[1] ?? '?'])));
    const view = (w, i, k, used = [], c) => row(s, { label: 's', cls: x => used.includes(x) ? 'g2' : x === k ? c || 'now' : x < k ? 'dim' : '', ptr: { s: k } }) + row(pad(w ? [...w] : [], 6), { label: 'The word', cls: x => !w || x >= w.length ? 'none' : x < i ? 'g2' : x === i ? 'b' : '', ptr: { matched: i }, tone: 1 });
    add('init', 'Sort the words: longest first, then alphabetical. The first one that fits wins.', view(), m());
    for (const w of W) {
      let i = 0; const used = [];
      add('word', `Try **${w}**. We’re waiting for ${w[0]}.`, view(w, 0), m(), { g: 1 });
      for (let k = 0; k < 8; k++) {
        if (i < w.length && s[k] === w[i]) { used.push(k); i++; add('match', `**${s[k]}** is what we need. ${i < w.length ? `Next we wait for ${w[i]}.` : 'That was the last letter!'}`, view(w, i, k, used), m()); }
        else if (i < w.length) add('miss', `${s[k]} isn’t ${w[i]}. Keep walking.`, view(w, i, k, used), m());
      }
      if (i === w.length) { tried.push([w, 'yes']); add('done', `Every letter found a place, so the answer is **${w}**. No later word can beat it. 🎉`, view(w, i, undefined, used), m(), { win: 1 }); return w; }
      tried.push([w, 'no']); add('check', `\`s\` is over, and we’re still waiting for ${w[i]}. **${w}** doesn’t fit.`, view(w, i, undefined, used), m());
    }
  }, expect: 'apple',
  quiz: [['Why take the first match and not a later one?', ['It leaves more letters for the rest', 'A later match always gives a wrong answer', 'It keeps the word alphabetical'], 0, 'Any solution with a later match still works if you move that match earlier.'],
    ['You must check a **billion** words against the same `s`. What helps?', ['Sort the letters of `s` beforehand', 'Check two words at the same time', 'Store the positions of each letter in `s`'], 2, 'Then binary search jumps straight to the next position of each letter, as in LC 792.']],
  practice: [[392, 'Is Subsequence', 'is-subsequence', 'Easy'], [2486, 'Append Characters to String to Make Subsequence', 'append-characters-to-string-to-make-subsequence', 'Medium'], [2825, 'Make String a Subsequence Using Cyclic Increments', 'make-string-a-subsequence-using-cyclic-increments', 'Medium'], [727, 'Minimum Window Subsequence', 'minimum-window-subsequence', 'Hard', 1]],
},
{
  id: 'skip-blanks', emoji: '🙈', name: 'Skip what doesn’t matter', group: 'Walk the same way',
  signal: 'Can one arrangement turn into another by sliding pieces?', lc: [2337, 'Move Pieces to Obtain a String', 'move-pieces-to-obtain-a-string', 'Medium'],
  idea: ['The rules sound like a puzzle: L pieces slide left, R pieces slide right, and nobody can jump. Simulating the moves would be hopeless. Look for what **never changes** instead.',
    'Pieces can’t pass each other, so their order stays the same. Ignore the blanks, and the k-th piece at the start must be the k-th piece at the end.',
    'So walk both strings, let each pointer skip blanks, and compare piece by piece. It has to be the same letter, and it may only have moved the way it’s allowed to.'],
  start: 'At the front of both strings.', move: 'Each skips blanks. After a good comparison, both step on.', why: 'The order of the pieces is fixed, so each piece has exactly one possible partner.', cost: 'O(n) time and O(1) space.',
  problem: '`L` can only slide left and `R` only right, through blanks. Can `start` become `target`? Here: `start = "_L__R__R_"`, `target = "L______RR"`.',
  trap: 'After skipping, one string may be over while the other still has a piece. Check that before you read a letter.',
  code: `def canChange(start, target):
    i = j = 0¤init
    n = len(start)
    while i < n or j < n:
        while i < n and start[i] == "_":
            i += 1¤skip
        while j < n and target[j] == "_":
            j += 1¤skip
        if i == n or j == n:
            return i == j¤done
        if start[i] != target[j]:
            return False
        if start[i] == "L" and i < j:¤okl
            return False
        if start[i] == "R" and i > j:¤okr
            return False
        i += 1
        j += 1
    return True`, jump: 'Next piece ⏭',
  run(add) {
    const s = [...'_L__R__R_'], t = [...'L______RR'], n = 9, ds = new Set(), dt = new Set(), pr = []; let i = 0, j = 0;
    const show = x => x === '_' ? '·' : x;
    const m = () => panel('🙈', 'Pieces and how they moved', chips(pr));
    const view = c => row(s.map(show), { label: 'start', names: range(0, 8), cls: x => x === i ? c || 'a' : ds.has(x) ? 'g2' : s[x] === '_' ? 'dim' : '', ptr: { i } }) + row(t.map(show), { label: 'target', names: range(0, 8), cls: x => x === j ? c || 'b' : dt.has(x) ? 'g2' : t[x] === '_' ? 'dim' : '', ptr: { j }, tone: 1 });
    add('init', 'Dots are blanks. We only care about the letters.', view(), m());
    while (i < n || j < n) {
      const [p, q] = [i, j]; while (i < n && s[i] === '_') i++; while (j < n && t[j] === '_') j++;
      if (i === n && j === n) { add('skip', 'Skip the last blanks. Both pointers reach the end.', view(), m(), { g: 1 }); break; }
      add('skip', p === i && q === j ? 'No blanks to skip here. Both pointers already stand on a piece.' : 'Skip the blanks until both pointers stand on a piece.', view(), m(), { g: 1 });
      const L = s[i] === 'L', d = Math.abs(i - j); pr.push([s[i], d ? `${i} → ${j}` : 'stays']);
      add(L ? 'okl' : 'okr', `Both are **${s[i]}**. It ${d ? `goes from ${i} to ${j}, which is ${L ? 'left' : 'right'}. That’s allowed.` : `stays at ${i}, which is always allowed.`}`, view('hit'), m());
      ds.add(i); dt.add(j); i++; j++;
    }
    add('done', 'Both strings ran out of pieces together, so the answer is **true**. 🎉', view(), m(), { win: 1 });
    return i === j;
  }, expect: true,
  quiz: [['`start = "R_L"`, `target = "L_R"`. What happens?', ['It fails at the first pair of letters', 'It fails because the R moved too far', 'It works, they swap places'], 0, 'The first piece is R in one and L in the other. Pieces can’t pass each other.'],
    ['Why don’t we check for pieces **blocking** each other?', ['Pieces are allowed to jump over each other if needed', 'With the same order, some sequence always works', 'The blanks guarantee enough space'], 1, 'Every piece moves toward its own target, and the targets are in the same order. So you can always move them one after another without a collision.']],
  practice: [[777, 'Swap Adjacent in LR String', 'swap-adjacent-in-lr-string', 'Medium'], [2109, 'Adding Spaces to a String', 'adding-spaces-to-a-string', 'Medium'], [838, 'Push Dominoes', 'push-dominoes', 'Medium']],
},
{
  id: 'run-by-run', emoji: '🐛', name: 'Jump run by run', group: 'Walk the same way',
  signal: 'Repeated letters or numbers in a row', lc: [809, 'Expressive Words', 'expressive-words', 'Medium'],
  idea: ['When repeats matter, a single character is the wrong unit. Work with **runs**: a letter and how often it repeats in a row.',
    'Finding a run takes two pointers. One stands at its beginning and the other walks to its end. The distance is the length, and the end is where the next run begins.',
    'Here, compare run by run. The letters must be the same, and the longer run must either be equally long or have at least 3 letters, since that’s what stretching does.'],
  start: 'At the first run of each word.', move: 'Both jump to the end of their run.', why: 'Every character belongs to exactly one run, so each is visited once.', cost: 'O(length of `s` + length of the word) per word.',
  problem: 'A word is stretchy if you can get `s` by repeating letters until their run has at least 3. Count the stretchy words. Here: `s = "heeellooo"`, `words = ["hello","hi","helo"]`.',
  trap: 'The `while` loops look nested, but the pointers never go back. It’s still O(n). Just check the bounds **before** you read a letter.',
  code: `def expressiveWords(s, words):
    def stretchy(word):
        i = j = 0¤word
        while i < len(s) and j < len(word):
            if s[i] != word[j]:
                return False¤diff
            s_start, word_start = i, j
            while i < len(s) and s[i] == s[s_start]:
                i += 1¤run
            while (j < len(word)
                   and word[j] == word[word_start]):
                j += 1¤run
            s_run, word_run = i - s_start, j - word_start
            if s_run < word_run or word_run < s_run < 3:
                return False¤short
        return i == len(s) and j == len(word)¤end
    return sum(stretchy(word) for word in words)¤done`, jump: 'Next word ⏭',
  run(add) {
    const s = [...'heeellooo'], W = ['hello', 'hi', 'helo'], v = {}; let count = 0;
    const m = () => panel('🐛', 'Stretchy or not?', chips(W.map(w => [w, v[w] ?? '?'])));
    const view = (w, r, q, c, i = 0, j = 0) => row(s, { label: 's', cls: x => r && x >= r[0] && x < r[1] ? c : x < i ? 'dim' : '', bars: r ? [[r[0], r[1] - 1, 'a', r[1] - r[0]]] : [], room: 1 }) + row(pad(w ? [...w] : [], 9), { label: 'The word', cls: x => !w || x >= w.length ? 'none' : q && x >= q[0] && x < q[1] ? c : x < j ? 'dim' : '', bars: q ? [[q[0], q[1] - 1, 'b', q[1] - q[0]]] : [], room: 1 });
    add('done', 'Cut every word into runs of equal letters, and compare them with the runs of `s`.', view(), m());
    for (const w of W) {
      let i = 0, j = 0, ok = true;
      add('word', `Check **${w}**. Both pointers start at the front.`, view(w), m(), { g: 1 });
      while (i < 9 && j < w.length) {
        if (s[i] !== w[j]) { ok = false; v[w] = 'no'; add('diff', `Different letters, ${s[i]} and ${w[j]}. **${w}** is out.`, view(w, [i, i + 1], [j, j + 1], 'bad', i, j), m()); break; }
        const [a, b] = [i, j]; while (i < 9 && s[i] === s[a]) i++; while (j < w.length && w[j] === w[b]) j++;
        const B = i - a, S = j - b;
        if (B < S || (B > S && B < 3)) { ok = false; v[w] = 'no'; add('short', `The letter ${s[a]}: ${B} against ${S}. Stretching makes runs of 3 or more, so a run of ${B} can’t come from ${S}. **${w}** is out.`, view(w, [a, i], [b, j], 'bad', a, b), m()); break; }
        add('run', `The letter **${s[a]}**: ${B} against ${S}. ${B === S ? 'Equal, fine.' : `Stretched to ${B}, which is allowed.`}`, view(w, [a, i], [b, j], 'hit', a, b), m());
      }
      if (ok) { ok = i === 9 && j === w.length; v[w] = ok ? 'yes' : 'no'; if (ok) count++; add('end', `Both ended together. **${w}** is stretchy.`, view(w, 0, 0, '', i, j), m()); }
    }
    add('done', `**${count}** stretchy word. 🎉`, view(), m(), { win: 1 });
    return count;
  }, expect: 1,
  quiz: [['In String Compression (LC 443), `aaab` becomes `a3b`. How can that be done in place?', ['The result never overtakes the reader', 'The string is reversed before writing', 'Every run is longer than two letters'], 0, 'A run of n letters needs at most n cells. So a write pointer behind the reader is safe.'],
    ['`s = "aa"`, word `"a"`. Stretchy?', ['Yes, one letter was added', 'No, a stretched run has at least 3', 'Only if the word is repeated'], 1, 'That’s the `s_run < 3` check.']],
  practice: [[443, 'String Compression', 'string-compression', 'Medium'], [925, 'Long Pressed Name', 'long-pressed-name', 'Easy'], [1446, 'Consecutive Characters', 'consecutive-characters', 'Easy'], [2414, 'Length of the Longest Alphabetical Continuous Substring', 'length-of-the-longest-alphabetical-continuous-substring', 'Medium']],
},
{
  id: 'glue', emoji: '🧷', name: 'Glue a front to a back', group: 'Walk the same way',
  signal: 'Remove one block from the middle', lc: [1574, 'Shortest Subarray to be Removed to Make Array Sorted', 'shortest-subarray-to-be-removed-to-make-array-sorted', 'Medium'],
  idea: ['If you cut **one block** out of an array, what stays is a front part and a back part. So don’t think about the block. Choose the front, choose the back, and make sure they fit together.',
    'First find the longest sorted tail. Then let `left` walk through the sorted front. For each `left`, the back has to start with a number that’s at least as large.',
    'When `left` moves on, its number gets larger, so `right` never has to go back. Both walk the same way, and the whole search is one pass.'],
  start: 'Left at the front, right where the sorted tail begins.', move: 'Left takes one more number, then right catches up until it fits.', why: 'A larger front number can only push the back further right.', cost: 'O(n) time and O(1) space.',
  problem: 'Remove one block, as short as possible (or empty), so that the rest never goes down. Return its length. Here: `arr = [1,2,3,10,4,2,3,5]`.',
  trap: 'Don’t forget the answer that keeps **no** front at all. That’s why `best` starts at `right`, which means removing everything before the tail.',
  code: `def findLengthOfShortestSubarray(arr):
    n = right = len(arr)¤init
    right -= 1¤init
    while right > 0 and arr[right - 1] <= arr[right]:
        right -= 1¤tail
    if right == 0:
        return 0
    best = right¤base
    for left in range(n):
        if left > 0 and arr[left] < arr[left - 1]:
            break¤stop
        while right < n and arr[right] < arr[left]:
            right += 1¤push
        best = min(best, right - left - 1)¤fit
    return best¤done`, jump: 'Next front ⏭',
  run(add) {
    const a = [1, 2, 3, 10, 4, 2, 3, 5], n = 8; let r = 7, best = '–', at;
    const m = () => panel('✂️', 'Shortest block to remove', chips([['best', best]]));
    const view = (l = -1, c) => row(a, { label: 'Blue front, pink back. Dark is removed', names: range(0, 7), cls: x => x === c ? 'now' : x <= l ? 'a' : x >= r ? 'b' : best === '–' ? '' : 'dim', ptr: c === 'end' ? {} : { left: c ?? l, right: r }, bars: best !== '–' && r - l > 1 ? [[l + 1, r - 1, 'soft2', r - l - 1]] : [], room: 1 });
    add('init', 'First find the sorted tail. Start at the last number.', view(), m());
    while (a[r - 1] <= a[r]) { r--; add('tail', `${a[r]} is at most ${a[r + 1]}, so the tail grows.`, view(), m()); }
    best = r; at = [-1, r];
    add('base', `${a[r - 1]} is larger than ${a[r]}, so the tail stops here. Keeping only the tail means removing **${r}** numbers.`, view(), m(), { g: 1 });
    for (let l = 0; l < n; l++) {
      if (l && a[l] < a[l - 1]) { add('stop', `${a[l]} is smaller than ${a[l - 1]}, so the sorted front ends here.`, view(l - 1, l), m(), { g: 1 }); break; }
      let first = true;
      while (r < n && a[r] < a[l]) { r++; add('push', `The front ends with ${a[l]}, but the back starts with ${a[r - 1]}. Too small, so right moves.`, view(l), m(), first ? { g: 1 } : {}); first = false; }
      const c = r - l - 1, more = c < best; if (more) { best = c; at = [l, r]; }
      add('fit', r < n ? `${a[l]} then ${a[r]} fits. Between them we remove **${c}**${more ? ', a new best' : ''}.` : `Only the front is left. That removes ${c}.`, view(l), m(), first ? { g: 1 } : {});
    }
    r = at[1]; add('done', `Removing **${best}** numbers is enough. 🎉`, view(at[0], 'end'), m(), { win: 1 });
    return best;
  }, expect: 3,
  quiz: [['What does this return for an array that’s already sorted?', ['1', '0', 'n'], 1, 'The tail reaches all the way to index 0, so there’s nothing to remove.'],
    ['Why does `right` never have to go back?', ['The back part is always the longer one', 'The array was sorted at the start', 'The front’s last number only gets larger'], 2, 'So whatever was too small for the back before is still too small.']],
  practice: [[2565, 'Subsequence With the Minimum Score', 'subsequence-with-the-minimum-score', 'Hard'], [1712, 'Ways to Split Array Into Three Subarrays', 'ways-to-split-array-into-three-subarrays', 'Medium'], [2972, 'Count the Number of Incremovable Subarrays II', 'count-the-number-of-incremovable-subarrays-ii', 'Hard']],
},
{
  id: 'many-pointers', emoji: '🐙', name: 'More than two pointers', group: 'Walk the same way',
  signal: 'Merge several sorted streams, or build the next smallest', lc: [264, 'Ugly Number II', 'ugly-number-ii', 'Medium'],
  idea: ['Nothing says you have to stop at two. Whenever several sorted streams feed one result, give **each stream a pointer** and always take the smallest item on offer.',
    'Here the streams come from the answer itself. Every ugly number is an earlier one times 2, 3 or 5. So one list, three pointers: who’s next to be doubled, tripled, or multiplied by 5?',
    'With many streams, a heap finds the smallest offer in O(log k). With three, `min` will do.'],
  start: 'All three at the first ugly number, 1.', move: 'Every pointer whose offer was taken.', why: 'The list is sorted, so each stream is sorted too, and its next offer is its smallest.', cost: 'O(n) time and space.',
  problem: 'Ugly numbers have no prime factors other than 2, 3 and 5. Return the n-th one. Here: `n = 10`.',
  trap: 'Use three separate `if`s, not `elif`. When two offers are equal, like 2 × 3 and 3 × 2, both pointers must move, or 6 shows up twice.',
  code: `def nthUglyNumber(n):
    ugly = [1]¤init
    i2 = i3 = i5 = 0¤init
    while len(ugly) < n:
        double = ugly[i2] * 2¤offer
        triple = ugly[i3] * 3¤offer
        fivefold = ugly[i5] * 5¤offer
        smallest = min(double, triple, fivefold)¤take
        ugly.append(smallest)¤take
        if smallest == double:¤take
            i2 += 1¤take
        if smallest == triple:¤take
            i3 += 1¤take
        if smallest == fivefold:¤take
            i5 += 1¤take
    return ugly[-1]¤done`,
  run(add) {
    const u = [1], I = [0, 0, 0], F = [2, 3, 5];
    const m = x => panel('🐙', 'Three offers', chips(F.map((f, k) => [`${u[I[k]]} × ${f}`, u[I[k]] * f]), { hits: x }));
    const view = c => row(pad(u, 10), { label: 'Ugly numbers so far', cls: x => x >= u.length ? 'ghost' : x === c ? 'hit' : '', ptr: { '×2': I[0], '×3': I[1], '×5': I[2] } });
    add('init', 'The first ugly number is 1. All three pointers start there.', view(), m());
    while (u.length < 10) {
      const o = F.map((f, k) => u[I[k]] * f), x = Math.min(...o), w = [0, 1, 2].filter(k => o[k] === x);
      add('offer', `The offers are ${o[0]}, ${o[1]} and ${o[2]}. The smallest is **${x}**.`, view(), m(x), { g: 1 });
      u.push(x); w.forEach(k => I[k]++);
      add('take', `Add ${x}. ${w.length > 1 ? `**Two** pointers offered it, ×${F[w[0]]} and ×${F[w[1]]}, so both move.` : `Only ×${F[w[0]]} offered it, so only that pointer moves.`}`, view(u.length - 1), m());
    }
    add('done', `The 10th ugly number is **${u[9]}**. 🎉`, view(9), m(), { win: 1 });
    return u[9];
  }, expect: 12,
  quiz: [['You merge **k** sorted lists. What finds the smallest offer fastest?', ['A sorted list of pointers', 'A hash map', 'A heap'], 2, 'It costs O(log k) per item instead of O(k).'],
    ['Smallest Range Covering K Lists (LC 632): which pointer do you move?', ['The one at the smallest number', 'The one at the largest number', 'All of them, one step each'], 0, 'The range runs from the smallest to the largest current number. Only raising the smallest can shrink it.']],
  practice: [[313, 'Super Ugly Number', 'super-ugly-number', 'Medium'], [373, 'Find K Pairs with Smallest Sums', 'find-k-pairs-with-smallest-sums', 'Medium'], [632, 'Smallest Range Covering Elements from K Lists', 'smallest-range-covering-elements-from-k-lists', 'Hard']],
},
// ------------------------------------------------------------------ fast and slow
{
  id: 'tortoise', emoji: '🐢', name: 'Find where the loop starts', group: 'Fast and slow',
  signal: 'A loop in a linked list, with O(1) memory', lc: [142, 'Linked List Cycle II', 'linked-list-cycle-ii', 'Medium'],
  idea: ['Let one pointer take single steps and the other double steps. If there’s a loop, both end up inside it, and the fast one gains **one node per step**. So it can’t miss the slow one.',
    'Now for the magic. Put a new walker at the head and leave the slow one where they met. Move both one step at a time. They meet **exactly at the start of the loop**.',
    'Why? When they met, fast had walked twice as far as slow, so the extra distance is a whole number of laps. That makes slow’s own distance whole laps too. When the walker reaches the loop after `a` steps, slow has gone whole laps plus `a`, so it’s standing on the same node.'],
  start: 'Both at the head.', move: 'Slow takes one step, fast takes two.', why: 'Inside the loop, the gap shrinks by exactly 1 each time, so it hits 0.', cost: 'O(n) time and O(1) space.',
  problem: 'Return the node where the loop begins, or nothing if there is no loop. Here: seven nodes, where the last one points back to node 2.',
  trap: 'Check `fast` **and** `fast.next` before the double step. Without a loop, fast falls off the end.',
  code: `def detectCycle(head):
    slow = fast = head¤init
    while fast and fast.next:
        slow = slow.next¤run
        fast = fast.next.next¤run
        if slow is fast:¤meet
            walker = head¤reset
            while walker is not slow:
                walker = walker.next¤walk
                slow = slow.next¤walk
            return walker¤done
    return None`, jump: 'Next phase ⏭',
  run(add) {
    const nx = i => i === 6 ? 2 : i + 1; let s = 0, f = 0, w, steps = 0;
    const P = [[24, 150], [84, 150], ...range(0, 4).map(k => { const t = Math.PI - k * 2 * Math.PI / 5; return [212 + 68 * Math.cos(t), 100 - 68 * Math.sin(t)]; })]; P[0][1] = P[1][1] = 100;
    const view = win => `<svg class="loop" viewBox="0 0 300 200" role="img" aria-label="A linked list of seven nodes with a loop">${range(0, 6).map(i => { const [x, y] = P[i], [u, v] = P[nx(i)], d = Math.hypot(u - x, v - y), k = 21 / d; return `<line x1="${x + (u - x) * k}" y1="${y + (v - y) * k}" x2="${u - (u - x) * k * 1.25}" y2="${v - (v - y) * k * 1.25}" marker-end="url(#ar)"/>`; }).join('')}<defs><marker id="ar" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>${P.map(([x, y], i) => { const c = win === i ? 'hit' : i === s && (i === f || i === w) ? 'now' : i === s ? 'a' : i === f ? 'b' : i === w ? 'c' : ''; return `<g class="${c}"><circle cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${y + 6}">${i}</text></g>`; }).join('')}</svg>`;
    const m = () => panel('🐢', 'Who is where', chips(w === undefined ? [['slow', 'node ' + s], ['fast', 'node ' + f], ['rounds', steps]] : [['slow', 'node ' + s], ['walker', 'node ' + w]]));
    add('init', 'Both start at node 0. Blue is slow, pink is fast, and yellow means they share a node.', view(), m());
    do { s = nx(s); f = nx(nx(f)); steps++; add('run', `Slow goes to ${s}, and fast to **${f}**.`, view(), m(), steps === 1 ? { g: 1 } : {}); } while (s !== f);
    add('meet', `**They meet** at node ${s} after ${steps} rounds. Slow walked ${steps} steps and fast ${steps * 2}. The difference, ${steps}, is one lap of this loop.`, view(), m(), { g: 1 });
    f = undefined; w = 0; add('reset', 'Send a new walker to the head. Slow stays where it is.', view(), m(), { g: 1 });
    while (w !== s) { w = nx(w); s = nx(s); add('walk', `One step each: the walker is at ${w}, and slow is at ${s}.`, view(), m()); }
    add('done', `They meet at node **${w}**, and that’s where the loop begins. 🎉`, view(w), m(), { win: 1 });
    return w;
  }, expect: 2,
  quiz: [['Why can’t fast jump over slow inside the loop?', ['The loop is always long enough', 'The gap shrinks by exactly 1 per round', 'Fast waits whenever it gets close'], 1, 'A gap that goes 3, 2, 1, 0 can’t skip the 0.'],
    ['Find the Duplicate Number (LC 287) has no linked list. Where’s the loop?', ['Go from index i to index `nums[i]`', 'Sort the numbers and look for repeats', 'Connect every number to its double'], 0, 'Two indexes hold the same number, so two arrows point at the same place. That place is the start of a loop.']],
  practice: [[141, 'Linked List Cycle', 'linked-list-cycle', 'Easy'], [287, 'Find the Duplicate Number', 'find-the-duplicate-number', 'Medium'], [202, 'Happy Number', 'happy-number', 'Easy'], [457, 'Circular Array Loop', 'circular-array-loop', 'Medium']],
},
{
  id: 'fold-in-half', emoji: '🪭', name: 'Fold the list in half', group: 'Fast and slow',
  signal: 'Compare or combine the two halves of a linked list', lc: [234, 'Palindrome Linked List', 'palindrome-linked-list', 'Easy'],
  idea: ['In a linked list you can’t start at the end and walk back. But you can find the **middle**: when fast reaches the end with double steps, slow is halfway.',
    'From there, turn the arrows of the second half around. Now you have two lists that both lead to the middle, one from each end.',
    'So you can walk inward from both ends after all. Three small tricks in a row: find the middle, reverse, compare.'],
  start: 'Slow and fast at the head. Later, one at each end.', move: 'First 1 and 2 steps. Then one step each.', why: 'Fast covers twice the distance, so slow is at the middle when fast is done.', cost: 'O(n) time and O(1) space.',
  problem: 'Does the linked list read the same from both ends? Here: `1 → 2 → 3 → 3 → 2 → 1`.',
  trap: 'You’ve changed the list. If someone else still needs it, reverse the second half again before you return.',
  code: `def isPalindrome(head):
    slow = fast = head¤init
    while fast and fast.next:
        slow = slow.next¤run
        fast = fast.next.next¤run
    back = None¤half
    while slow:
        following = slow.next¤flip
        slow.next = back¤flip
        back = slow¤flip
        slow = following¤flip
    while back:
        if head.val != back.val:
            return False
        head = head.next¤same
        back = back.next¤same
    return True¤done`, jump: 'Next phase ⏭',
  run(add) {
    const a = [1, 2, 3, 3, 2, 1], n = 6, ar = ['→', '→', '→', '→', '→', '∅'], ok = new Set(); let P = { slow: 0, fast: 0 };
    const m = t => panel('🪭', 'Three phases', chips([['1. middle', t > 0 ? 'done' : 'now'], ['2. reverse', t > 1 ? 'done' : t === 1 ? 'now' : '–'], ['3. compare', t > 2 ? 'done' : t === 2 ? 'now' : '–']]));
    const view = c => row(a, { label: 'The arrow under a node shows where it points', names: ar, cls: x => { const k = Object.keys(P).filter(k => P[k] === x); return ok.has(x) ? 'g2' : k.length ? c || (k.length > 1 ? 'now' : k[0] === Object.keys(P)[0] ? 'a' : 'b') : ''; }, ptr: P });
    add('init', 'Phase 1: find the middle. Both start at the head.', view(), m(0));
    while (P.fast < n) { P = { slow: P.slow + 1, fast: P.fast + 2 }; add('run', P.fast < n ? 'Slow takes one step, fast takes two.' : 'Fast has run off the end, so **slow stands at the middle**.', view(), m(0)); }
    let s = P.slow; P = { slow: s }; add('half', 'Phase 2: turn the arrows around, starting at slow.', view(), m(1), { g: 1 });
    let b = -1; while (s < n) { ar[s] = b < 0 ? '∅' : '←'; b = s; s++; P = s < n ? { back: b, slow: s } : { back: b }; add('flip', ar[b] === '∅' ? `This ${a[b]} is the first of the second half, so it now points to nothing.` : `The ${a[b]} now points **back** to the ${a[b - 1]}.`, view(), m(1)); }
    let h = 0; P = { head: h, back: b };
    for (let k = 0; k < 3; k++) { P = { head: h, back: b }; add('same', `${a[h]} and ${a[b]} are **equal**. Both take a step toward the middle.`, view('hit'), m(2), k ? {} : { g: 1 }); ok.add(h).add(b); h++; b--; }
    P = {}; add('done', 'The two halves match, so it’s a palindrome: **true**. 🎉', view(), m(3), { win: 1 });
    return true;
  }, expect: true,
  quiz: [['The list has five nodes. Where does slow end up?', ['At the 2nd node', 'At the 3rd node', 'Between two nodes'], 1, 'Right at the center. It gets compared with itself, and that does no harm.'],
    ['How do you find the k-th node **from the end** in one pass?', ['Let fast take k steps at a time', 'Turn every arrow around first', 'Give fast a head start of k nodes'], 2, 'When fast runs off the end, slow is exactly k nodes behind it.']],
  practice: [[876, 'Middle of the Linked List', 'middle-of-the-linked-list', 'Easy'], [2130, 'Maximum Twin Sum of a Linked List', 'maximum-twin-sum-of-a-linked-list', 'Medium'], [2095, 'Delete the Middle Node of a Linked List', 'delete-the-middle-node-of-a-linked-list', 'Medium'], [143, 'Reorder List', 'reorder-list', 'Medium']],
},
{
  id: 'switch-tracks', emoji: '🛤️', name: 'Switch tracks', group: 'Fast and slow',
  signal: 'Two paths of different length that join up', lc: [160, 'Intersection of Two Linked Lists', 'intersection-of-two-linked-lists', 'Easy'],
  idea: ['Two lists join at some node, but one has a longer way there. Walk both together and they pass the joint at different times. How do you line them up without measuring?',
    'Let each walker do **both** lists: when one ends, continue on the other. Walker one covers A + B, and walker two covers B + A. That’s the same distance!',
    'So they finish together, and the shared part comes last for both. That means they step onto the joint **at the same moment**.'],
  start: 'One at the head of each list.', move: 'Both take one step. At the end, switch to the other list.', why: 'A + B = B + A, so the head start of the shorter list cancels out.', cost: 'O(n + m) time and O(1) space.',
  problem: 'Return the node where two linked lists join, or nothing. Here: `4 → 1` and `5 → 6 → 1` both lead into the shared part `8 → 4 → 5`.',
  trap: 'Compare the **nodes**, not their values. Two different nodes can both hold a 1, as you’ll see here.',
  code: `def getIntersectionNode(headA, headB):
    walker_a, walker_b = headA, headB¤init
    while walker_a is not walker_b:
        walker_a = walker_a.next if walker_a else headB¤walk
        walker_b = walker_b.next if walker_b else headA¤walk
    return walker_a¤done`, jump: 'Next step ⏭',
  run(add) {
    const A = ['4', '1', '8', '4', '5'], B = ['5', '6', '1', '8', '4', '5'], one = [...A, '∅', ...B], two = [...B, '∅', ...A], N = 12; let k = 0;
    const m = () => panel('🛤️', 'Steps taken', chips([['walker a', k], ['walker b', k]]));
    const view = c => row(one, { label: 'Walker a: list A, then list B', cls: x => x === k ? c || 'a' : x < k ? 'dim' : x > 8 ? 'edge' : '', ptr: { walker_a: k } }) + row(two, { label: 'Walker b: list B, then list A', cls: x => x === k ? c || 'b' : x < k ? 'dim' : x > 8 ? 'edge' : '', ptr: { walker_b: k }, tone: 1 });
    add('init', 'Here are both routes in full. ∅ is the end of a list. Notice how the outlined shared part lines up at the end.', view(), m());
    const same = i => i > 8;
    while (!same(k)) {
      k++; if (same(k)) break;
      add('walk', one[k] === '∅' ? 'Walker a reaches the end of A. Next, it switches to B.' : two[k] === '∅' ? 'Walker b reaches the end of B. Next, it switches to A.' : one[k] === two[k] ? `Both nodes hold a ${one[k]}, but they’re **different nodes** in different lists. Keep going.` : `Walker a is on ${one[k]}, and walker b on ${two[k]}. Not the same node.`, view(), m(), { g: 1 });
    }
    add('done', `Both step onto the **same node**, ${one[k]}, at the same moment. That’s the joint. 🎉`, view('hit'), m(), { win: 1 });
    return one[k];
  }, expect: '8',
  quiz: [['The two lists **never** join. What happens?', ['Both reach the end together', 'The walkers go around and around forever', 'The first walker crashes'], 0, 'After A + B steps, both are `None` at the same time. So `walker_a is walker_b`, and the loop stops.'],
    ['What’s another way to do it with O(1) memory?', ['Put all the nodes of one list in a set', 'Sort both lists by value first', 'Measure both, and give the longer a head start'], 2, 'Skip as many nodes as the longer list has extra. It’s the same idea, just with more code.']],
  practice: [[19, 'Remove Nth Node From End of List', 'remove-nth-node-from-end-of-list', 'Medium'], [61, 'Rotate List', 'rotate-list', 'Medium'], [1721, 'Swapping Nodes in a Linked List', 'swapping-nodes-in-a-linked-list', 'Medium'], [1650, 'Lowest Common Ancestor of a Binary Tree III', 'lowest-common-ancestor-of-a-binary-tree-iii', 'Medium', 1]],
},
];

// The five NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[125, 'Valid Palindrome', 'valid-palindrome', 'Easy'], 'Walk inward from both ends, and skip anything that isn’t a letter or digit.'],
  [[167, 'Two Sum II - Input Array Is Sorted', 'two-sum-ii-input-array-is-sorted', 'Medium'], 'Sum too small? Move left. Too big? Move right.'],
  [[15, '3Sum', '3sum', 'Medium'], 'Fix one number, run Two Sum II on the rest, and skip duplicates.'],
  [[11, 'Container With Most Water', 'container-with-most-water', 'Medium'], 'Move the shorter wall. It can’t do better with any closer partner.'],
  [[42, 'Trapping Rain Water', 'trapping-rain-water', 'Hard'], 'The side with the lower maximum decides the water level, so settle that side.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
