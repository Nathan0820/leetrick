// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
136: { under: 'split-them-by-one-bit', emoji: '💞', test: 'singleNumber([4, 1, 2, 1, 2])', cost: 'O(n) time and O(1) memory.',
  ask: 'Each number is there twice, except for one. Find it with O(1) memory.',
  idea: ['XOR compares bit by bit: the same gives 0, and different gives 1. So **x ^ x = 0**, and x ^ 0 = x.', 'The order doesn’t matter. So if you XOR everything, all the pairs cancel each other out, and the single one is left.'],
  code: `def singleNumber(nums):
    result = 0¤init
    for num in nums:
        result ^= num¤go!
    return result¤done`,
  run(s) { const A = [4, 1, 2, 1, 2], b = x => [...x.toString(2).padStart(3, '0')]; let r = 0; const v = (i, o) => [row(A, { is: { now: i, dim: j => j < i } }), ...(i >= 0 && i < 5 ? [row(b(o), { label: `The result so far: ${o}`, max: 38, still: 1 }), row(b(A[i]), { label: `XOR ${A[i]}`, max: 38, still: 1, is: { now: j => b(A[i])[j] === '1' } })] : []), row(b(r), { label: `Result: ${r}`, max: 38, still: 1, is: { hit: j => b(r)[j] === '1' } })]; s('init', 'We begin with 0. Below, you see the numbers in binary.', ...v(-1)); A.forEach((x, i) => { const o = r; r ^= x; s('go', `${o} ^ ${x} = **${r}**. Where the ${x} has a 1, the bit is flipped.`, ...v(i, o)); }); s('done', `The pairs are gone, and the **${r}** is left. 🎉`, ...v(9)); return r; } },
191: { under: 'jump-over-the-ones', emoji: '💡', test: 'hammingWeight(44)', cost: 'O(number of ones).',
  ask: 'How many ones does the number have in binary?',
  idea: ['You could look at each bit. But there’s a trick that jumps directly **from one 1 to the next**.', 'If you subtract 1, the last 1 becomes a 0, and all the zeros behind it become ones. With `n & (n - 1)`, exactly this part disappears. So each round deletes the **last 1**.'],
  code: `def hammingWeight(n):
    count = 0¤init
    while n:
        n &= n - 1  # deletes the last 1¤go!
        count += 1¤go
    return count¤done`,
  run(s) { let n = 44, k = 0; const b = x => [...x.toString(2).padStart(6, '0')]; s('init', '44 is 101100 in binary.', row(b(n), { label: 'n = 44', is: { a: j => b(44)[j] === '1' } }), facts({ Count: 0 })); while (n) { const l = b(n).lastIndexOf('1'), m = n - 1, o = n; n &= m; k++; s('go', `The last 1 is gone. Now n is **${n}**.`, row(b(o), { still: 1, label: `n = ${o}`, is: { bad: l, a: j => b(o)[j] === '1' } }), row(b(m), { still: 1, label: `n − 1 = ${m}`, is: { a: j => b(m)[j] === '1' } }), row(b(n), { still: 1, label: `n & (n − 1) = ${n}`, is: { hit: j => b(n)[j] === '1' } }), facts({ Count: k })); } s('done', `It took **${k}** rounds, so there are ${k} ones. 🎉`, row(b(44), { label: '44', is: { hit: j => b(44)[j] === '1' } })); return k; } },
338: { under: 'the-columns-have-a-rhythm', emoji: '🧮', test: 'countBits(8)', cost: 'O(n) time.',
  ask: 'For all the numbers from 0 to n: how many ones do they have in binary?',
  idea: ['Don’t count each number from the beginning. If you cut off the last bit of i, you get **i // 2**, and you already know the answer for that one.', 'So you only have to add the last bit: 1 if i is odd, and 0 if it’s even.'],
  code: `def countBits(n):
    ones = [0] * (n + 1)¤init
    for i in range(1, n + 1):
        ones[i] = ones[i // 2] + i % 2¤go!
    return ones¤done`,
  run(s) { const O = [0, '', '', '', '', '', '', '', '']; const v = i => [row(O, { label: 'Ones', names: true, max: 34, is: { now: i, a: i >> 1, ghost: j => O[j] === '' } }), ...(i > 0 ? [row([...i.toString(2)], { label: `${i} in binary`, max: 34, is: { now: i.toString(2).length - 1, a: () => 1 } })] : [])]; s('init', 'The 0 has no ones.', ...v(0)); for (let i = 1; i <= 8; i++) { O[i] = O[i >> 1] + i % 2; s('go', `**${i}**: without the last bit, it’s ${i >> 1}, with ${O[i >> 1]}. The last bit is ${i % 2}. Together, that’s **${O[i]}**.`, ...v(i)); } s('done', 'Each answer takes only one step. 🎉', row(O, { label: 'Ones', names: true, max: 34, is: { hit: () => 1 } })); return O; } },
190: { under: 'one-column-at-a-time', emoji: '🔁', test: 'reverseBits(11)', cost: 'O(32), so it’s constant.',
  ask: 'Turn the 32 bits of a number around: the last one becomes the first one.',
  idea: ['Take the **last bit** of n away, and push it into the result from the right. The result moves one place to the left each time.', 'So the bit that came first moves the farthest to the left. After exactly 32 rounds, everything is turned around.'],
  trap: 'Always do 32 rounds, even if n is already 0. The zeros in front matter, too.',
  code: `def reverseBits(n):
    result = 0¤init
    for _ in range(32):
        result = result * 2 + n % 2¤go!
        n //= 2¤go
    return result¤done`,
  run(s) {
    let N = [...'00001011'], R = []; const v = is => [row([...Array(8 - N.length).fill(''), ...N], { label: 'What’s left of n (the last 8 bits)', max: 38, still: 1, is: { now: is ? 7 : -1, ghost: i => i < 8 - N.length } }), row([...Array(8 - R.length).fill(''), ...R], { label: 'The result', max: 38, still: 1, is: { hit: is ? 7 : -1, ghost: i => i < 8 - R.length } })];
    s('init', '11 is 1011 in binary. We only show 8 of the 32 bits.', ...v());
    for (let k = 0; k < 4; k++) { const x = N.at(-1); s('go', `Take the **${x}** from the back of n, and push it into the result from the right.`, ...(() => { const o = v(1); return [o[0]]; })(), ...(() => { N.pop(); R.push(x); return [v(1)[1]]; })()); }
    N = []; R = [...'11010000']; s('go', 'From now on, only zeros come. After 8 rounds, the result is 11010000, which is **208**.', ...v());
    let n = 11, r = 0; for (let i = 0; i < 32; i++) { r = r * 2 + n % 2; n = n >> 1; }
    s('go', 'But a number has 32 bits. So 24 more zeros come, and each one **doubles** the result.', row([...'11010000'], { label: 'The first 8 of 32 bits, then 24 zeros', max: 38, still: 1, is: { hit: [0, 1, 3] } }));
    s('done', `The whole number is **${r}**. 🎉`, row([...'11010000'], { label: 'The first 8 of 32 bits, then 24 zeros', max: 38, still: 1, is: { hit: [0, 1, 3] } })); return r; } },
268: { under: 'equal-means-zero', emoji: '🕵️', test: 'missingNumber([3, 0, 4, 1])', cost: 'O(n) time and O(1) memory.',
  ask: 'The list has n different numbers from 0 to n. Which one is missing?',
  idea: ['Put the positions 0 to n next to the numbers. Then each number is there twice: once as a position, and once in the list. Only the missing one is there **once**.', 'That’s “Single Number” again! XOR everything, and all the pairs cancel each other out.'],
  code: `def missingNumber(nums):
    result = len(nums)  # position n isn't in the list¤init
    for i, num in enumerate(nums):
        result ^= i ^ num¤go!
    return result¤done`,
  run(s) { const A = [3, 0, 4, 1], c = {}; let r = 4; const flip = x => c[x] = !c[x]; flip(4); const v = i => [row(A, { names: true, is: { now: i, dim: j => j < i } }), row(range(0, 4), { label: 'Which ones are there an odd number of times?', is: { hit: x => c[x], dim: () => 1 } }), facts({ Result: r })]; s('init', 'n is 4. We begin with it, because there’s no position 4.', ...v(-1)); A.forEach((x, i) => { r ^= i ^ x; flip(i); flip(x); s('go', `Position ${i} and number ${x}: the result is now **${r}**.`, ...v(i)); }); s('done', `All the pairs are gone. The **${r}** is missing. 🎉`, ...v(9)); return r; } },
371: { under: 'what-and-and-or-share', emoji: '➕', test: 'getSum(11, 6)', cost: 'O(32), so it’s constant.',
  ask: 'Add two numbers without + and −.',
  idea: ['Split the addition into two parts. **XOR** adds each place without the carry: 1 + 1 gives 0. And **AND** finds the places with a carry, where both have a 1.', 'The carry belongs one place further to the left, so `<< 1`. Then add these two in the same way, until there’s **no carry left**.'],
  trap: 'In Python, numbers have no end, so a negative one would run forever. The mask cuts everything off after 32 bits.',
  code: `def getSum(a, b):
    mask = 0xFFFFFFFF  # 32 bits¤init
    while b & mask:
        carry = (a & b) << 1¤go
        a, b = a ^ b, carry¤go!
    if b:  # something was cut off¤done
        a &= mask¤done
    return a¤done`,
  run(s) { let a = 11, b = 6; const B = x => [...x.toString(2).padStart(5, '0')], w = (x, l, is) => row(B(x), { label: `${l} = ${x}`, max: 38, still: 1, is: { [is]: j => B(x)[j] === '1' } }); s('init', '11 + 6, in binary.', w(a, 'a', 'a'), w(b, 'b', 'nb')); while (b) { const x = a ^ b, c = (a & b) << 1; s('go', c ? `Without the carry, it’s ${x}. And the carry, moved to the left, is **${c}**.` : `Without the carry, it’s **${x}**. And nothing is carried anymore.`, w(a, 'a', 'a'), w(b, 'b', 'nb'), w(x, 'a ^ b', 'hit'), w(c, '(a & b) << 1', 'now')); a = x; b = c; } s('done', `The carry is 0, so the sum is **${a}**. 🎉`, w(a, 'a', 'hit')); return a; } },
7: { under: 'double-and-double-again', emoji: '🔄', test: 'reverse(-1230)', cost: 'O(log x), once for each digit.',
  ask: 'Turn the digits of a number around. If the result doesn’t fit into 32 bits, return 0.',
  idea: ['`x % 10` is the last digit, and `x // 10` is the rest. So take the digits **from the back**, and push them into the result: times 10, plus the new digit.', 'Take the sign away first, and put it back at the end. And zeros at the end disappear by themselves, because 0 · 10 + 0 is still 0.'],
  code: `def reverse(x):
    sign, x = (-1 if x < 0 else 1), abs(x)¤init
    result = 0¤init
    while x:
        x, digit = divmod(x, 10)¤go
        result = result * 10 + digit¤go!
    result *= sign¤done
    return result if -2**31 <= result < 2**31 else 0¤done`,
  run(s) { let x = 1230, r = 0; const v = d => [row([...'' + (x || ' ')], { label: 'What’s left', is: { a: () => 1 } }), facts({ Digit: d ?? '–', Result: r })]; s('init', 'Remember the minus. We go on with **1230**.', ...v()); while (x) { const d = x % 10, o = r; x = x / 10 | 0; r = r * 10 + d; s('go', `Take the **${d}** from the back: ${o} · 10 + ${d} = **${r}**.`, ...v(d)); } s('done', 'Put the minus back: **−321**. That fits into 32 bits. 🎉', facts({ Limit: '−2,147,483,648' })); return -r; } },
}))(KIT);
