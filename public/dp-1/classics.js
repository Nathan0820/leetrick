// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
70: { under: 'the-ragged-edge', emoji: '🪜', test: 'climbStairs(6)', cost: 'O(n) time and O(1) memory.',
  ask: 'You climb n stairs, and take 1 or 2 at a time. In how many ways can you get to the top?',
  idea: ['Look at the **last step**. You came either from the stair right below, or from the one below that. So the number of ways is the sum of both: `ways(n) = ways(n − 1) + ways(n − 2)`.', 'Calculate it from the bottom up. For each new number, you only need the last two, so you don’t even need a list.'],
  code: `def climbStairs(n):
    before, now = 1, 1  # stairs 0 and 1¤init
    for _ in range(n - 1):
        before, now = now, before + now¤go!
    return now¤done`,
  run(s) { const W = [1, 1, '', '', '', '', '']; const v = is => row(W, { label: 'Ways to each stair', names: true, is: { ...is, ghost: i => W[i] === '' } }); s('init', 'On stair 0 and on stair 1, there’s exactly one way.', v({ now: [0, 1] })); for (let i = 2; i <= 6; i++) { W[i] = W[i - 1] + W[i - 2]; s('go', `To stair ${i}, you come from ${i - 1} or from ${i - 2}: ${W[i - 1]} + ${W[i - 2]} = **${W[i]}**.`, v({ now: i, a: [i - 1, i - 2] })); } s('done', 'There are **13** ways. 🎉', v({ hit: 6 })); return 13; } },
746: { under: 'days-not-tickets', emoji: '💰', test: 'minCostClimbingStairs([10, 15, 20, 5, 10])', cost: 'O(n) time and O(1) memory.',
  ask: 'Each stair has a price that you pay when you step on it. From there, you climb 1 or 2 stairs. You may begin at stair 0 or 1. What does it cost to get to the top?',
  idea: ['Ask for each stair: what do I have to pay **in total**, if I step on it? Its own price, plus the cheaper one of the two stairs before.', 'The top is behind the last stair. You get there from the last or from the second to last one, so take the cheaper one of these two.'],
  code: `def minCostClimbingStairs(cost):
    two_back, one_back = 0, 0  # total for the last two stairs¤init
    for price in cost:
        total = price + min(two_back, one_back)¤go!
        two_back, one_back = one_back, total¤go
    return min(two_back, one_back)¤done`,
  run(s) { const C = [10, 15, 20, 5, 10], T = ['', '', '', '', '']; const v = is => [row(C, { label: 'Price', names: true, is: { now: is.now ?? -1 } }), row(T, { label: 'Total, if you step on it', is: { ...is, ghost: i => T[i] === '' } })]; s('init', 'Before the first stair, we haven’t paid anything.', ...v({})); C.forEach((p, i) => { const a = T[i - 2] || 0, b = T[i - 1] || 0, m = i < 2 ? 0 : Math.min(a, b); T[i] = p + m; s('go', i < 2 ? `You may begin at stair ${i}, so it costs just **${p}**.` : `Stair ${i}: ${p} + the cheaper one of ${a} and ${b} = **${T[i]}**.`, ...v({ now: i, a: i < 2 ? [] : [i - 1, i - 2] })); }); s('done', `To the top: the cheaper one of ${T[3]} and ${T[4]}, so **${Math.min(T[3], T[4])}**. 🎉`, ...v({ hit: T[3] < T[4] ? 3 : 4, a: [3, 4] })); return Math.min(T[3], T[4]); } },
198: { under: 'turn-it-into-houses', emoji: '🏠', test: 'rob([2, 7, 9, 3, 1])', cost: 'O(n) time and O(1) memory.',
  ask: 'You’re a burglar in a street. In each house there’s money, but if you rob two neighbors, the alarm goes off. What’s the most you can get?',
  idea: ['At each house, there are only two possibilities. **Skip** it: then you have as much as before. Or **take** it: then you have its money, plus the best result up to the house before the last one.', 'Take the better one of both. You only need the last two results.'],
  code: `def rob(nums):
    before, best = 0, 0¤init
    for money in nums:
        take = before + money¤go!
        before, best = best, max(best, take)¤go
    return best¤done`,
  run(s) { const A = [2, 7, 9, 3, 1], T = ['', '', '', '', '']; const v = is => [row(A, { label: 'Money', names: ['🏠', '🏠', '🏠', '🏠', '🏠'], is: { now: is.now ?? -1, hit: is.h || [] } }), row(T, { label: 'The best up to here', is: { now: is.now ?? -1, a: is.a || [], ghost: i => T[i] === '' } })]; s('init', 'We walk down the street, house by house.', ...v({})); A.forEach((x, i) => { const p = T[i - 1] || 0, q = T[i - 2] || 0; T[i] = Math.max(p, q + x); s('go', `Skip it: ${p}. Take it: ${q} + ${x} = ${q + x}. ${q + x > p ? '**Take it.**' : '**Skip it.**'}`, ...v({ now: i, a: [i - 1, i - 2] })); }); s('done', `The best is **${T[4]}**: 2 + 9 + 1. 🎉`, ...v({ h: [0, 2, 4] })); return T[4]; } },
213: { under: 'turn-it-into-houses', emoji: '⭕', test: 'rob([4, 1, 2, 7, 5])', cost: 'O(n) time. The two copies of the street need O(n) memory.',
  ask: 'Now the houses stand in a circle, so the first one and the last one are neighbors, too.',
  idea: ['What’s new is only this: you can’t have the first **and** the last house. So in any case, one of them is left out.', 'Then just solve the normal street **twice**: once without the last house, and once without the first one. The better one of both is the answer. Turning a new problem into an old one is a great habit.'],
  code: `def rob(nums):
    def street(houses):
        before, best = 0, 0¤street
        for money in houses:¤street
            take = before + money¤street
            before, best = best, max(best, take)¤street
        return best¤street
    if len(nums) == 1:
        return nums[0]
    return max(street(nums[:-1]), street(nums[1:]))¤done!`,
  run(s) { const A = [4, 1, 2, 7, 5], R = []; s('done', 'The 4 and the 5 are neighbors, because the street is a circle.', row(A, { is: { bad: [0, 4] } })); for (const [a, b, t] of [[0, 3, 'without the last house'], [1, 4, 'without the first house']]) { const T = ['', '', '', '', ''], v = (is = {}) => [row(A, { label: 'Money, ' + t, is: { dim: i => i < a || i > b, now: is.now ?? -1 } }), row(T, { label: 'The best up to here', is: { ...is, ghost: i => T[i] === '' } })]; for (let i = a; i <= b; i++) { const p = T[i - 1] || 0, q = T[i - 2] || 0; T[i] = Math.max(p, q + A[i]); s('street', i === a ? `The street **${t}**. The first one is easy: ${A[i]}.` : `Skip: ${p}. Take: ${q} + ${A[i]} = ${q + A[i]}. The better one is **${T[i]}**.`, ...v({ now: i })); } R.push(T[b]); } s('done', `${R[0]} or ${R[1]}? The better one is **${Math.max(...R)}**. 🎉`, chips('Without the last | without the first', R, { is: { hit: R[0] >= R[1] ? 0 : 1 } })); return Math.max(...R); } },
5: { under: 'grow-from-the-middle', emoji: '🪞', test: 'longestPalindrome("cabbad")', cost: 'O(n²) time and O(1) memory.',
  ask: 'Find the longest part of the text that reads the same forward and backward.',
  idea: ['A palindrome is a mirror. So begin **in the middle**, and grow outward as long as both sides are the same.', 'The middle can be a letter, as in “aba”, or a gap between two letters, as in “abba”. So there are 2n − 1 middles. From each one, you need at most n steps.'],
  code: `def longestPalindrome(s):
    best = ''¤init
    for i in range(len(s)):
        for j in (i, i + 1):  # a letter, or a gap¤grow!
            left, right = i, j¤grow
            while (left >= 0 and right < len(s)¤grow
                   and s[left] == s[right]):¤grow
                left -= 1¤grow
                right += 1¤grow
            if right - left - 1 > len(best):¤best
                best = s[left + 1:right]¤best
    return best¤done`,
  run(s) { const T = [...'cabbad']; let best = ''; const v = is => [row(T, { names: true, is }), facts({ Best: best || '–' })]; s('init', 'We try each middle.', ...v({})); for (let i = 0; i < 6; i++) for (const j of [i, i + 1]) { let a = i, b = j, n = 0; while (a >= 0 && b < 6 && T[a] === T[b]) { a--; b++; n++; } const w = T.slice(a + 1, b).join(''); if (i === 2 && j === 3) { s('grow', 'The middle is the gap between the two **b**’s. They’re the same!', ...v({ hit: [2, 3] })); s('grow', 'Grow: on both sides, there’s an **a**.', ...v({ hit: [1, 2, 3, 4] })); s('grow', 'Grow again: **c** and **d** are different. Stop.', ...v({ hit: [1, 2, 3, 4], bad: [0, 5] })); } else if (i === j) s('grow', `The middle is the letter **${T[i]}**. ${a >= 0 && b < 6 ? `Next to it are ${T[a]} and ${T[b]}. They’re different.` : 'It’s at the edge, so it can’t grow.'}`, ...v({ now: i, bad: a >= 0 && b < 6 ? [a, b] : [] })); if (w.length > best.length) { best = w; if (n > 1) s('best', `“**${w}**” is the longest one so far.`, ...v({ hit: range(a + 1, b - 1) })); } } s('done', `The longest one is “**${best}**”. 🎉`, ...v({ hit: [1, 2, 3, 4] })); return best; } },
647: { under: 'grow-from-the-middle', emoji: '🔢', test: 'countSubstrings("abba")', cost: 'O(n²) time and O(1) memory.',
  ask: 'How many parts of the text are palindromes? A single letter counts, too, and equal parts at different places count separately.',
  idea: ['It’s the same method as for the longest one: begin at each middle, and grow outward.', 'And the counting comes for free: **each successful growth** is one more palindrome.'],
  code: `def countSubstrings(s):
    count = 0¤init
    for i in range(len(s)):
        for j in (i, i + 1):  # a letter, or a gap
            left, right = i, j¤grow
            while (left >= 0 and right < len(s)¤grow
                   and s[left] == s[right]):¤grow
                count += 1¤grow!
                left -= 1¤grow
                right += 1¤grow
    return count¤done`,
  run(s) { const T = [...'abba']; let n = 0; const v = is => [row(T, { is }), facts({ Count: n })]; s('init', 'Nothing is counted yet.', ...v({})); for (let i = 0; i < 4; i++) for (const j of [i, i + 1]) { let a = i, b = j; while (a >= 0 && b < 4 && T[a] === T[b]) { n++; s('grow', `“**${T.slice(a, b + 1).join('')}**” is a palindrome. That’s number ${n}.`, ...v({ hit: k => k >= a && k <= b })); a--; b++; } } s('done', `There are **${n}** palindromes. 🎉`, ...v({})); return n; } },
91: { under: 'the-last-piece', emoji: '🔐', test: 'numDecodings("2261")', cost: 'O(n) time and O(1) memory.',
  ask: 'A is 1, B is 2, …, Z is 26. In how many ways can you turn the digits back into letters?',
  idea: ['Look at the **last letter**. It was made either from one digit, or from two. So add up both possibilities: the ways up to the digit before, and the ways up to the one before that.', 'But both have to be allowed. A single digit can’t be **0**, and two digits must be between **10 and 26**.'],
  code: `def numDecodings(s):
    before, now = 0, 1  # the empty text: one way¤init
    for i, digit in enumerate(s):
        ways = 0
        if digit != '0':¤go
            ways += now             # one digit¤go!
        if i and 10 <= int(s[i - 1:i + 1]) <= 26:¤go
            ways += before          # two digits¤go
        before, now = now, ways¤go
    return now¤done`,
  run(s) { const T = [...'2261'], W = [1, '', '', '', '']; const v = is => [row(['', ...T], { label: 'Digits', is: { now: is.now, a: is.two ? [is.now - 1] : [], none: 0 } }), row(W, { label: 'Ways up to here', is: { now: is.now, a: is.a || [], ghost: i => W[i] === '' } })]; s('init', 'For the empty text, there’s exactly one way: do nothing.', ...v({ now: 0 })); T.forEach((c, i) => { const k = i + 1, two = i ? +(T[i - 1] + c) : 0, ok = two >= 10 && two <= 26; W[k] = W[k - 1] + (ok ? W[k - 2] : 0); s('go', `The **${c}** alone is ${String.fromCharCode(64 + +c)}: ${W[k - 1]}. ${i ? ok ? `And **${two}** together is ${String.fromCharCode(64 + two)}: ${W[k - 2]}. That’s ${W[k]}.` : `But ${two} together is larger than 26. So it stays at ${W[k]}.` : 'There’s nothing before it.'}`, ...v({ now: k, two: ok, a: ok ? [k - 1, k - 2] : [k - 1] })); }); s('done', `**${W[4]}** ways: 2 2 6 1, 22 6 1, and 2 26 1. 🎉`, ...v({ now: 4 })); return W[4]; } },
322: { under: 'order-or-no-order', emoji: '🪙', test: 'coinChange([1, 3, 4], 6)', cost: 'O(amount · coins) time.',
  ask: 'You can use each coin as often as you like. What’s the smallest number of coins for exactly this amount? If it’s impossible, return −1.',
  idea: ['Always taking the largest coin doesn’t work: for 6, that would be 4 + 1 + 1, but **3 + 3** is better.', 'Look at the **last coin** instead. If it was a 4, you had 2 before that, and you already know the best answer for 2. So try every coin as the last one, and take the best: one coin more than before.'],
  code: `def coinChange(coins, amount):
    fewest = [0] + [inf] * amount¤init
    for total in range(1, amount + 1):
        for coin in coins:¤go
            if coin <= total:¤go
                with_coin = fewest[total - coin] + 1¤go!
                fewest[total] = min(fewest[total], with_coin)¤go
    return fewest[amount] if fewest[amount] < inf else -1¤done`,
  run(s) { const C = [1, 3, 4], B = [0, '', '', '', '', '', '']; const v = is => row(B, { label: 'The fewest coins for each amount', names: true, is: { ...is, ghost: i => B[i] === '' } }); s('init', 'For the amount 0, you need 0 coins.', v({ now: 0 }), chips('Coins', C)); for (let a = 1; a <= 6; a++) { const O = C.filter(c => c <= a); B[a] = Math.min(...O.map(c => B[a - c])) + 1; s('go', `Amount **${a}**: ${list(O.map(c => `with a ${c}, ${B[a - c]} + 1`))}. The best is **${B[a]}**.`, v({ now: a, a: O.map(c => a - c) }), chips('Coins', C, { is: { hit: O.findIndex(c => B[a - c] + 1 === B[a]) } })); } s('done', `**${B[6]}** coins: 3 + 3. 🎉`, v({ hit: 6 }), chips('Coins', C)); return B[6]; } },
152: { under: 'swapped-or-not', emoji: '✖️', test: 'maxProduct([2, -3, 4, -1, 0, 3])', cost: 'O(n) time. The idea needs O(1) memory, and only `nums[1:]` makes a copy.',
  ask: 'Which part of the list, without gaps, has the largest product?',
  idea: ['With sums, you’d only keep the best so far. With products, there’s a surprise: a **negative** number turns the smallest one into the largest one.', 'So keep **both**: the largest and the smallest product that ends here. For the next number x, there are three candidates: x alone, x · largest and x · smallest.'],
  code: `def maxProduct(nums):
    best = largest = smallest = nums[0]¤init
    for num in nums[1:]:
        options = (num, num * largest, num * smallest)¤go!
        largest, smallest = max(options), min(options)¤go
        best = max(best, largest)¤go
    return best¤done`,
  run(s) { const A = [2, -3, 4, -1, 0, 3], H = [2], L = [2]; let b = 2; const p = X => A.map((_, i) => X[i] === undefined ? '' : X[i]), v = i => [row(A, { label: 'Numbers', is: { now: i } }), row(p(H), { label: 'The largest that ends here', is: { hit: i, ghost: j => j >= H.length } }), row(p(L), { label: 'The smallest that ends here', is: { bad: i, ghost: j => j >= L.length } }), facts({ Best: b })]; s('init', 'The first number is the largest and the smallest at the same time.', ...v(0)); for (let i = 1; i < 6; i++) { const x = A[i], O = [x, x * H[i - 1], x * L[i - 1]].map(y => y || 0); H.push(Math.max(...O)); L.push(Math.min(...O)); b = Math.max(b, H[i]); s('go', `**${num(x)}**: the candidates are ${list(O.map(num))}.${x === -1 ? ' The minus turns the smallest one into the largest one!' : x === 0 ? ' The 0 deletes everything before it.' : ''}`, ...v(i)); } s('done', `The largest product is **${b}** = 2 · −3 · 4 · −1. 🎉`, ...v(-1)); return b; } },
139: { under: 'the-last-piece', emoji: '🔡', test: 'wordBreak("catsand", ["cat", "cats", "and", "sand"])', cost: 'O(n · words) checks. Each one compares the letters of a word.',
  ask: 'Can you cut the text into pieces that are all in the word list? You may use a word several times.',
  idea: ['Ask for each place: “can the text **up to here** be cut?” For the empty text, the answer is yes.', 'For a place i, look at the last word. If a word from the list ends exactly here, and the place **where it begins** is a yes, then this one is a yes, too.'],
  code: `def wordBreak(s, words):
    can_build = [True] + [False] * len(s)¤init
    for i in range(1, len(s) + 1):
        for word in words:¤go
            start = i - len(word)¤go
            if s[:i].endswith(word) and can_build[start]:¤go!
                can_build[i] = True¤go
    return can_build[-1]¤done`,
  run(s) { const T = 'catsand', W = ['cat', 'cats', 'and', 'sand'], O = ['✓', '', '', '', '', '', '', '']; const v = (i, a = [], w) => [row(['', ...T], { label: 'Text', max: 38, is: { now: j => a.length && j > a[0] && j <= i, none: 0 } }), row(O, { label: 'Can it be cut up to here?', max: 38, is: { now: i, a, hit: j => O[j] === '✓', ghost: j => O[j] === '' } }), chips('Words', W, { is: { hit: W.indexOf(w) } })]; s('init', 'The empty text is always a yes.', ...v(0)); for (let i = 1; i <= 7; i++) { const w = W.filter(w => T.slice(0, i).endsWith(w) && O[i - w.length] === '✓')[0]; O[i] = w ? '✓' : '✗'; s('go', w ? `“${T.slice(0, i)}” ends with **${w}**, and before that there’s a ✓. So yes!` : `“${T.slice(0, i)}”: no word ends here.`, ...v(i, w ? [i - w.length] : [], w)); } s('done', 'The last place is a ✓. For example: cats + and. 🎉', ...v(7)); return true; } },
300: { under: 'best-and-how-many', emoji: '📈', test: 'lengthOfLIS([5, 2, 3, 7, 4, 6])', cost: 'O(n²) time. With binary search, it even works in O(n log n).',
  ask: 'You may leave out numbers, but you can’t change the order. How long is the longest list that always goes up?',
  idea: ['Ask for each number: how long is the longest one that **ends exactly here**? To find out, look at all the numbers before it that are smaller.', 'Your number can follow each of them. So take the longest one, plus 1. If nobody before it is smaller, you begin a new one with length 1. At the end, the best one of all counts, and not just the last one.'],
  code: `def lengthOfLIS(nums):
    best = [1] * len(nums)¤init
    for i in range(len(nums)):
        for j in range(i):¤go
            if nums[j] < nums[i]:¤go
                best[i] = max(best[i], best[j] + 1)¤go!
    return max(best)¤done`,
  run(s) { const A = [5, 2, 3, 7, 4, 6], B = Array(6).fill(''); const v = is => [row(A, { label: 'Numbers', is }), row(B, { label: 'The longest that ends here', is: { ...is, ghost: i => B[i] === '' } })]; s('init', 'For each number, we look back at the smaller ones.', ...v({})); A.forEach((x, i) => { const J = range(0, i - 1).filter(j => A[j] < x); B[i] = 1 + Math.max(0, ...J.map(j => B[j])); s('go', J.length ? `**${x}**: smaller ones before it are ${list(J.map(j => A[j]))}. The longest of them has ${B[i] - 1}, so ${B[i] - 1} + 1 = **${B[i]}**.` : `**${x}**: nobody before it is smaller. So **1**.`, ...v({ now: i, a: J })); }); s('done', `The longest one has **${Math.max(...B)}** numbers: 2, 3, 4, 6. 🎉`, ...v({ hit: [1, 2, 4, 5] })); return Math.max(...B); } },
416: { under: 'shift-the-whole-row', emoji: '⚖️', test: 'canPartition([1, 5, 3, 3])', cost: 'O(n · sum) time.',
  ask: 'Can you split the numbers into two groups with the same sum?',
  idea: ['Both groups together are the whole sum. So each one has **half** of it. If the sum is odd, it’s impossible right away.', 'The question is now: can some of the numbers reach exactly this half? Keep a **set of all the sums** that you can reach. Each new number adds itself to all of them, and the old ones stay.'],
  code: `def canPartition(nums):
    half, odd = divmod(sum(nums), 2)¤init
    if odd:¤init
        return False¤init
    sums = {0}¤init
    for num in nums:
        sums |= {total + num for total in sums}¤go!
    return half in sums¤done`,
  run(s) { let S = [0]; const v = N => row(range(0, 12), { max: 30, label: 'Which sums can we reach?', is: { now: i => N && N.includes(i), hit: i => S.includes(i), ghost: () => 1, ptr: 0 }, ptr: { half: 6 } }); s('init', 'The sum is 12, so each group needs **6**. With nothing, you reach the 0.', v()); for (const x of [1, 5, 3, 3]) { const N = S.map(y => y + x).filter(y => !S.includes(y)); S = [...S, ...N]; s('go', `**${x}**: add it to all the sums so far. New: ${list(N.sort((a, b) => a - b))}.${N.includes(6) ? ' The 6 is there!' : ''}`, v(N)); } s('done', 'We can reach the 6: 1 + 5 on one side, 3 + 3 on the other. 🎉', v()); return true; } },
}))(KIT);
