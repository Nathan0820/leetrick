// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
125: { under: 'one-pardon', emoji: '🪞', test: 'isPalindrome("No, on!")', cost: 'O(n) time and O(1) memory.',
  ask: 'Does the text read the same from both sides? Ignore upper and lower case, and everything that isn’t a letter or a digit.',
  idea: ['Put one finger on the **first** letter, and one on the **last**. If they’re equal, both move inward. If they’re different, it isn’t a palindrome.', 'You don’t have to clean the text first. If a finger stands on a comma or a space, just **skip it**.'],
  code: `def isPalindrome(s):
    left, right = 0, len(s) - 1¤init
    while left < right:
        if not s[left].isalnum():¤skip
            left += 1¤skip
        elif not s[right].isalnum():¤skip
            right -= 1¤skip
        elif s[left].lower() != s[right].lower():¤same!
            return False¤same
        else:
            left, right = left + 1, right - 1¤same
    return True¤done`,
  run(s) { const T = [...'No, on!'], ok = c => /[a-z0-9]/i.test(c); let l = 0, r = T.length - 1; const v = is => row(T.map(c => c === ' ' ? '␣' : c), { ptr: { L: l, R: r }, is: { ...is, dim: i => i < l || i > r } }); s('init', 'One finger at each end.', v());
    while (l < r) { if (!ok(T[l]) || !ok(T[r])) { const L = !ok(T[l]); s('skip', `**${(L ? T[l] : T[r]) === ' ' ? 'A space' : L ? T[l] : T[r]}** isn’t a letter, so skip it.`, v({ bad: L ? l : r })); L ? l++ : r--; } else { s('same', `**${T[l]}** and **${T[r]}** are the same letter. Both fingers move inward.`, v({ hit: [l, r] })); l++; r--; } } s('done', 'The fingers have met, and everything matched. 🎉', v()); return true; } },
167: { under: 'fix-and-squeeze', emoji: '🤏', test: 'twoSum([2, 4, 6, 9, 13], 13)', cost: 'O(n) time and O(1) memory.',
  ask: 'The list is **sorted**. Find two numbers that add up to the target, and return their positions, counted from 1.',
  idea: ['Start with the smallest and the largest number. Is their sum too large? Then the largest one is too large for **every** partner, because it already has the smallest one. So throw it away.', 'Is the sum too small? Then the smallest one is useless. In each step, **one number is gone for good**, so you need at most n steps.'],
  code: `def twoSum(numbers, target):
    left, right = 0, len(numbers) - 1¤init
    while left < right:
        total = numbers[left] + numbers[right]
        if total > target:¤big
            right -= 1¤big!
        elif total < target:¤small
            left += 1¤small
        else:
            return [left + 1, right + 1]¤done`,
  run(s) { const A = [2, 4, 6, 9, 13], T = 13; let l = 0, r = 4; const v = is => row(A, { ptr: { L: l, R: r }, is: { ...is, dim: i => i < l || i > r } }); s('init', 'The target is **13**. We start with the smallest and the largest number.', v());
    for (;;) { const t = A[l] + A[r]; if (t === T) { s('done', `${A[l]} + ${A[r]} = **13**. Found! Counted from 1, that’s ${l + 1} and ${r + 1}. 🎉`, v({ hit: [l, r] })); return [l + 1, r + 1]; } if (t > T) { s('big', `${A[l]} + ${A[r]} = ${t}, too large. Even the smallest partner is too much for ${A[r]}, so it’s **gone**.`, v({ bad: r, now: l })); r--; } else { s('small', `${A[l]} + ${A[r]} = ${t}, too small. ${A[l]} already had the largest partner, so it’s **gone**.`, v({ bad: l, now: r })); l++; } } } },
15: { under: 'fix-and-squeeze', emoji: '3️⃣', test: 'threeSum([-1, 0, 1, 2, -1, -4])', cost: 'O(n²) time.',
  ask: 'Find all the triples of numbers with the sum 0. The same triple may be in the answer only once.',
  idea: ['Sort first. Then **fix one number**, and look for two others with the sum −x on its right. That’s exactly Two Sum II with two fingers.', 'Because the list is sorted, equal numbers stand side by side. So it’s easy to **skip twins**: if the fixed number is the same as before, or if the left finger lands on the same number again, move on.'],
  code: `def threeSum(nums):
    nums.sort()¤init
    result = []¤init
    for i, first in enumerate(nums):
        if i and first == nums[i - 1]:¤twin
            continue¤twin
        left, right = i + 1, len(nums) - 1¤fix!
        while left < right:
            total = first + nums[left] + nums[right]
            if total > 0:¤big
                right -= 1¤big
            elif total < 0:¤small
                left += 1¤small
            else:
                result.append([first, nums[left],¤hit
                               nums[right]])¤hit
                left += 1¤hit
                while (left < right and¤hit
                       nums[left] == nums[left - 1]):¤hit
                    left += 1¤hit
    return result¤done`,
  run(s) { const A = [-4, -1, -1, 0, 1, 2], R = []; let l, r; const v = (i, is = {}) => [row(A, { ptr: i === undefined || l === undefined ? {} : { L: l, R: r }, is: { ...is, now: i, dim: j => j < i } }), chips('Triples', R.map(t => t.map(num).join(' ')), { none: 'None yet' })]; s('init', 'Sorted, so that equal numbers are neighbors.', ...v());
    for (let i = 0; i < 6; i++) { l = undefined; const x = A[i]; if (i && x === A[i - 1]) { s('twin', `**${num(x)}** again? We’ve already had all its triples. Skip it.`, ...v(i)); continue; } l = i + 1; r = 5; if (l >= r) break; s('fix', `Fix **${num(x)}**. The other two must have the sum ${num(-x)}.`, ...v(i)); if (x > 0) { s('big', 'From here on, all the numbers are positive. The sum can’t be 0 anymore.', ...v(i)); break; }
      let few = 0; while (l < r) { const t = x + A[l] + A[r]; if (t > 0) { s('big', `The sum is ${t}, too large. The right finger moves.`, ...v(i, { bad: r })); r--; } else if (t < 0) { if (i) s('small', `The sum is ${num(t)}, too small. The left finger moves.`, ...v(i, { bad: l })); else if (!few++) s('small', `Even with the largest number, the sum is ${num(t)}. The left finger moves, but it’s never enough.`, ...v(i, { bad: l })); l++; } else { R.push([x, A[l], A[r]]); s('hit', `${num(x)} + ${num(A[l])} + ${A[r]} = **0**. That’s a triple!`.replace('+ −', '− '), ...v(i, { hit: [l, r] })); l++; while (l < r && A[l] === A[l - 1]) l++; } } } l = undefined; s('done', `There are **${R.length}** triples. 🎉`, ...v()); return R; } },
11: { under: 'whole-batch', emoji: '🛁', test: 'maxArea([1, 6, 2, 5, 4, 7])', cost: 'O(n) time and O(1) memory.',
  ask: 'You have walls with different heights. Choose two of them, so that they hold the most water between them.',
  idea: ['The water is as high as the **shorter** wall. Start with the outer two, so with the largest width.', 'Now one of them must go. If you keep the shorter one, every other pair with it is narrower, and never higher. So it’s already had its best day. **Move the shorter wall**, and hope for a taller one.'],
  code: `def maxArea(height):
    left, right = 0, len(height) - 1¤init
    best = 0¤init
    while left < right:
        water_level = min(height[left], height[right])¤go
        width = right - left¤go
        best = max(best, water_level * width)¤go
        if height[left] < height[right]:¤go
            left += 1  # the shorter one is done¤go!
        else:
            right -= 1¤go
    return best¤done`,
  run(s) { const A = [1, 6, 2, 5, 4, 7]; let l = 0, r = 5, best = 0, at; const v = is => [hills(A, { ptr: { L: l, R: r }, is: { ...is, dim: i => i < l || i > r } }), facts({ Best: best })]; s('init', 'We start with the outer walls.', ...v({ a: [0, 5] }));
    while (l < r) { const h = Math.min(A[l], A[r]), w = h * (r - l), up = w > best; if (up) { best = w; at = [l, r]; } const L = A[l] < A[r]; s('go', `The lower wall is ${h}, and the width is ${r - l}. That’s ${h} · ${r - l} = **${w}**${up ? ', a new best' : ''}. The ${L ? 'left' : 'right'} wall is ${A[l] === A[r] ? 'not taller' : 'shorter'}, so it moves.`, ...v({ now: L ? l : r, a: L ? r : l })); L ? l++ : r--; } l = at[0]; r = at[1]; s('done', `The best pair is ${A[l]} and ${A[r]}: **${best}**. 🎉`, ...v({ hit: at })); return best; } },
42: { under: 'whole-batch', emoji: '🌧️', test: 'trap([3, 0, 2, 0, 4, 1, 2])', cost: 'O(n) time and O(1) memory.',
  ask: 'It rains on a row of bars. How much water stays between them?',
  idea: ['Above each bar, the water rises up to the **lower one of two walls**: the highest bar on the left, and the highest one on the right.', 'Walk with two fingers, and remember the highest bar on each side. If the left one is lower, you already **know** the water level at the left finger, no matter what’s in the middle. So settle that place, and move on.'],
  code: `def trap(height):
    left, right = 0, len(height) - 1¤init
    left_wall = right_wall = water = 0¤init
    while left <= right:
        left_wall = max(left_wall, height[left])
        right_wall = max(right_wall, height[right])
        if left_wall <= right_wall:  # left is settled¤left!
            water += left_wall - height[left]¤left
            left += 1¤left
        else:
            water += right_wall - height[right]¤right
            right -= 1¤right
    return water¤done`,
  run(s) { const A = [3, 0, 2, 0, 4, 1, 2], W = Array(7).fill(0); let l = 0, r = 6, a = 0, b = 0, t = 0; const v = is => [hills(A, { water: W, ptr: { L: l, R: r }, unit: 20, is }), facts({ 'Highest left': a, 'Highest right': b, Water: t })]; s('init', 'Two fingers, and no walls yet.', ...v({}));
    while (l <= r) { a = Math.max(a, A[l]); b = Math.max(b, A[r]); const L = a <= b, i = L ? l : r, w = Math.min(a, b) - A[i]; W[i] = w; t += w; s(L ? 'left' : 'right', `The ${L ? 'left' : 'right'} wall is ${a === b ? 'not higher' : 'lower'}, so the level at the ${L ? 'left' : 'right'} finger is **${Math.min(a, b)}**. ${w ? `The bar is ${A[i]}, so ${w} water stays there.` : 'The bar is just as high, so no water.'}`, ...v({ now: i, dim: j => j < l || j > r })); L ? l++ : r--; } l = r = -1; s('done', `Together, that’s **${t}** water. 🎉`, ...v({})); return t; } },
}))(KIT);
