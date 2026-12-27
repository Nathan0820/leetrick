// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, chips, facts, hills, range, num, list }) => ({
121: { under: 'whats-left', emoji: '📈', test: 'maxProfit([7, 2, 5, 1, 6, 4])', cost: 'O(n) time and O(1) memory.',
  ask: 'You know the price of a stock for each day. Buy once, and sell once on a later day. What’s the largest profit?',
  idea: ['Imagine that you sell today. Then you’d have wanted to buy on the **cheapest day so far**. So that’s the only thing you have to remember.', 'It’s a window whose left edge stands on the cheapest day. As soon as you find a cheaper one, the left edge **jumps there**.'],
  code: `def maxProfit(prices):
    cheapest, best = prices[0], 0¤init
    for price in prices:
        cheapest = min(cheapest, price)¤go!
        best = max(best, price - cheapest)¤go
    return best¤done`,
  run(s) { const A = [7, 2, 5, 1, 6, 4]; let c = 0, best = 0, at = []; const v = is => [hills(A, { is, names: range(1, 6).map(i => 'day ' + i) }), facts({ Cheapest: A[c], Best: best })]; s('init', 'Before we start, the cheapest price is the first one.', ...v({}));
    A.forEach((p, i) => { const j = p < A[c]; if (j) c = i; const w = p - A[c], up = w > best; if (up) { best = w; at = [c, i]; } s('go', j ? `**${p}** is a new low. From now on, we would have bought here.` : i ? `If we sell at ${p}, the profit is ${p} − ${A[c]} = **${w}**${up ? ', a new best' : ''}.` : `Day 1: buying and selling at 7 brings nothing.`, ...v({ now: i, a: c, dim: k => k < c })); }); s('done', `Buy at ${A[at[0]]}, and sell at ${A[at[1]]}. The profit is **${best}**. 🎉`, ...v({ hit: at })); return best; } },
3: { under: 'last-seen', emoji: '🚿', test: 'lengthOfLongestSubstring("abcbade")', cost: 'O(n), because each edge only moves to the right.',
  ask: 'How long is the longest piece of the text in which no letter appears twice?',
  idea: ['Stretch the window to the right, one letter at a time. As long as the new letter isn’t inside yet, all is well.', 'If it **is** already inside, the window is broken. Then shrink it from the left until the old one is gone. The window is always the longest valid piece that ends here.'],
  code: `def lengthOfLongestSubstring(s):
    inside, left, best = set(), 0, 0¤init
    for right, letter in enumerate(s):
        while letter in inside:¤shrink!
            inside.remove(s[left])¤shrink
            left += 1¤shrink
        inside.add(letter)¤grow
        best = max(best, right - left + 1)¤grow
    return best¤done`,
  run(s) { const T = [...'abcbade']; let l = 0, best = 0; const v = (r, is = {}) => [row(T, { ptr: { L: l, R: r }, frame: [l, r], is: { ...is, hit: i => i >= l && i <= r, dim: i => i < l } }), facts({ Window: Math.max(0, r - l + 1), Best: best })]; s('init', 'The window is still empty.', ...v(-1));
    T.forEach((c, r) => { while (T.slice(l, r).includes(c)) { l++; s('shrink', `**${c}** is already inside. Throw out the **${T[l - 1]}** on the left.`, ...v(r, { bad: l - 1, now: r })); } const up = r - l + 1 > best; best = Math.max(best, r - l + 1); s('grow', `Now **${c}** fits in. The window is “${T.slice(l, r + 1).join('')}”${up ? ', a new best' : ''}.`, ...v(r, { now: r })); }); s('done', `The longest piece has **${best}** letters. 🎉`, ...v(6)); return best; } },
424: { under: 'never-shrink', emoji: '🎭', test: 'characterReplacement("ABAABBB", 1)', cost: 'O(n) time. The table has at most 26 letters.',
  ask: 'You may change k letters into any others. How long can a piece with only **one kind** of letter get?',
  idea: ['When can you turn a window into one single letter? Keep the most common one, and change **all the others**. So the window is fine if its length minus the most common count is at most k.', 'Stretch it to the right, and if there’s too much to change, push the left edge by one. And here’s a nice detail: the best count never has to go down again, because only a **higher one** could give a longer window.'],
  code: `def characterReplacement(s, k):
    count = defaultdict(int)¤init
    left = most = 0¤init
    for right, letter in enumerate(s):
        count[letter] += 1¤grow
        most = max(most, count[letter])¤grow
        if right - left + 1 - most > k:¤shrink!
            count[s[left]] -= 1¤shrink
            left += 1¤shrink
    return len(s) - left¤done`,
  run(s) { const T = [...'ABAABBB'], C = {}; let l = 0, m = 0; const v = (r, is = {}) => [row(T, { ptr: { L: l, R: r }, frame: [l, r], is: { ...is, hit: i => i >= l && i <= r, dim: i => i < l } }), chips('Counts in the window', Object.entries(C)), facts({ Window: r - l + 1, 'Most common': m, 'To change': Math.max(0, r - l + 1 - m) })]; s('init', 'We may change **one** letter.', ...v(-1));
    T.forEach((c, r) => { C[c] = (C[c] || 0) + 1; m = Math.max(m, C[c]); const n = r - l + 1 - m; if (n > 1) { s('grow', `**${c}** comes in. Now we’d have to change ${n} letters, and that’s too many.`, ...v(r, { now: r })); C[T[l]]--; l++; s('shrink', `So the window doesn’t grow, but moves: the **${T[l - 1]}** on the left goes.`, ...v(r, { now: r })); } else s('grow', `**${c}** comes in. ${n > 0 ? `We’d have to change one letter, and that’s allowed.` : 'Nothing to change.'} The window has ${r - l + 1}.`, ...v(r, { now: r })); }); s('done', `The window never got smaller, so its size is the answer: **${7 - l}**. 🎉`, ...v(6)); return 7 - l; } },
567: { under: 'one-in-one-out', emoji: '🔀', test: 'checkInclusion("ab", "cbdbaa")', cost: 'O(n) time, with at most 26 letters per check.',
  ask: 'Does the long text contain a piece that’s a **shuffled version** of the short one?',
  idea: ['A shuffled version has the same length and the same letters. So the window has a **fixed size**, and only the letter counts matter.', 'In each step, one letter comes in on the right, and one goes out on the left. You only change **two counts**, instead of counting everything again.'],
  code: `def checkInclusion(s1, s2):
    size, need = len(s1), Counter(s1)¤init
    window = Counter(s2[:size])¤init
    for right in range(size, len(s2) + 1):
        if window == need:¤test!
            return True¤test
        if right < len(s2):
            window[s2[right]] += 1¤move
            window[s2[right - size]] -= 1¤move
    return False`,
  run(s) { const T = [...'cbdbaa'], v = (l, is) => { const w = T.slice(l, l + 2); return [row(T, { frame: [l, l + 1], is: { ...is, now: [l, l + 1] } }), chips('We need', [['a', 1], ['b', 1]]), chips('In the window', [...new Set(w)].sort().map(c => [c, w.filter(x => x === c).length]))]; }; s('init', 'We need one a and one b. The first window is “cb”.', ...v(0));
    for (let l = 0; ; l++) { const w = T.slice(l, l + 2); if (w.sort().join('') === 'ab') { s('test', `The window “${T[l] + T[l + 1]}” has one a and one b. **Found!** 🎉`, ...v(l, { hit: [l, l + 1] })); return true; } s('move', `“${T[l] + T[l + 1]}” doesn’t have the right counts. The **${T[l + 2]}** comes in, and the **${T[l]}** goes out.`, ...v(l, { a: l + 2, bad: l })); } } },
76: { under: 'fix-the-kinds', emoji: '🪟', test: 'minWindow("adobecba", "abc")', cost: 'O(n), because each edge only moves to the right.',
  ask: 'Find the shortest piece of s that has all the letters of t, each one often enough.',
  idea: ['First stretch the window to the right until **everything is inside**. Then it’s valid, but probably too long. So shrink it from the left, as long as it stays valid.', 'How do you know that it’s valid, without counting all the letters again? Keep one number: **how many letters are still missing**. At 0, you’re allowed to shrink.'],
  code: `def minWindow(s, t):
    need, missing = Counter(t), len(t)¤init
    left, best = 0, ''¤init
    for right, letter in enumerate(s):
        if need[letter] > 0:¤grow
            missing -= 1¤grow
        need[letter] -= 1¤grow
        while missing == 0:  # valid, so shrink¤shrink!
            size = right - left + 1¤shrink
            if not best or size < len(best):¤shrink
                best = s[left:right + 1]¤shrink
            need[s[left]] += 1¤shrink
            if need[s[left]] > 0:¤shrink
                missing += 1¤shrink
            left += 1¤shrink
    return best¤done`,
  run(s) { const T = [...'adobecba'], N = { a: 1, b: 1, c: 1 }; let m = 3, l = 0, best = ''; const v = (r, is = {}) => [row(T, { ptr: { L: l, R: r }, frame: [l, r], max: 38, is: { ...is, hit: i => i >= l && i <= r && 'abc'.includes(T[i]), a: i => i >= l && i <= r, dim: i => i < l } }), chips('Still needed', Object.entries(N).filter(([k]) => 'abc'.includes(k))), facts({ Missing: m, Best: best || '–' })]; s('init', 'We need an a, a b and a c. So three letters are missing.', ...v(-1));
    T.forEach((c, r) => { const u = (N[c] ?? 0) > 0; if (u) m--; N[c] = (N[c] ?? 0) - 1; s('grow', u ? `**${c}** comes in, and we needed it. Now ${m ? `${m} ${m > 1 ? 'are' : 'is'} missing` : '**nothing is missing**'}.` : `**${c}** comes in. We don’t need it, but it may stay.`, ...v(r, { now: r })); while (!m) { const w = T.slice(l, r + 1).join(''), up = !best || w.length < best.length; if (up) best = w; const c = T[l]; N[c]++; const gone = N[c] > 0; if (gone) m++; s('shrink', `“${w}” is valid${up ? ', and the shortest so far' : ''}. The **${c}** on the left goes. ${gone ? 'Now it’s missing.' : 'We don’t miss it.'}`, ...v(r, { bad: l })); l++; } }); s('done', `The shortest valid piece is **${best}**. 🎉`, ...v(7)); return best; } },
239: { under: 'two-queues', emoji: '🏔️', test: 'maxSlidingWindow([1, 3, -1, -3, 5, 3], 3)', cost: 'O(n), because each number goes in once and out once.',
  ask: 'A window of size k slides over the numbers. What’s the largest number in each window?',
  idea: ['When a large number comes in, all the smaller ones **before it** are finished: they’re smaller, and they leave earlier. They can never be the largest again.', 'So keep a line of candidates. A newcomer throws out the smaller ones **at the back**, and then lines up. That way, the largest one is always **in front**. And if the front has left the window, take it away.'],
  code: `def maxSlidingWindow(nums, k):
    candidates, result = deque(), []  # positions¤init
    for i, num in enumerate(nums):
        while candidates and nums[candidates[-1]] <= num:¤go!
            candidates.pop()¤go
        candidates.append(i)¤go
        if candidates[0] == i - k:  # left the window¤go
            candidates.popleft()¤go
        if i >= k - 1:¤go
            result.append(nums[candidates[0]])¤go
    return result¤done`,
  run(s) { const A = [1, 3, -1, -3, 5, 3], Q = [], R = []; const v = (i, is = {}) => [row(A, { frame: i < 0 ? null : [Math.max(0, i - 2), Math.min(i, A.length - 1)], is: { ...is, now: i, a: j => j > i - 3 && j < i } }), chips('The line of candidates', Q.map(j => A[j]), { is: { hit: 0 } }), chips('Largest per window', R, { none: 'No full window yet' })]; s('init', 'The window has size **3**. Nobody is in line yet.', ...v(-1));
    A.forEach((x, i) => { const out = []; while (Q.length && A[Q.at(-1)] <= x) out.push(A[Q.pop()]); Q.push(i); const old = Q[0] === i - 3; if (old) Q.shift(); if (i > 1) R.push(A[Q[0]]); s('go', `**${num(x)}** comes. ${out.length ? `${list(out.map(num))} ${out.length > 1 ? 'are' : 'is'} smaller, and can go.` : Q.length > 1 ? 'Nobody at the back is smaller, so line up.' : 'It’s the first in line.'}${old ? ' The front has left the window.' : ''}${i > 1 ? ` The largest one is **${num(A[Q[0]])}**.` : ''}`, ...v(i)); }); s('done', 'Each window has its largest number. 🎉', ...v(-9)); return R; } },
}))(KIT);
