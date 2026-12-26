// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, facts }) => ({
  title: 'What math do you need?', test: 'gcd(48, 18)', fig: 'What’s the largest number that divides both 48 and 18?', ask: 'Not much! Most of it is **division with a remainder**, and going through a grid without getting lost.',
  what: ['`//` tells you how often something fits, and `%` tells you what’s **left over**. With that, you can take a number apart digit by digit, find out if it’s even, or walk around in a circle.', 'In a grid, you count the rows from top to bottom and the columns from left to right: `grid[r][c]`. Most problems about grids are only careful work with r and c. Draw a small one!'],
  ops: [['The last digit', 'n % 10', 'O(1)'], ['Without the last digit', 'n // 10', 'O(1)'], ['Walk in a circle', '(i + 1) % n', 'O(1)'], ['The largest common divisor', 'gcd(a, b)', 'O(log n)'], ['Is n a prime?', 'try all d with d * d <= n', 'O(√n)']],
  use: ['You turn a picture, or you walk in a spiral', 'You work with the digits of a number', 'The result gets huge (“modulo 10⁹ + 7”)', 'The limit is 10⁹ or more, so a loop is too slow'],
  trap: 'In Python, `-7 // 2` is −4, and `-7 % 2` is 1. It always rounds down. In Java and C++, it’s −3 and −1.',
  code: `def gcd(a, b):
    while b:
        a, b = b, a % b¤step!
    return a¤done`,
  run(s) { let a = 48, b = 18; const v = (is = {}) => [row([a, b], { label: 'a and b', max: 62, is }), facts({ a, b })];
    const say = ['48 = 2 · 18 + **12**. What divides 48 and 18 also divides the 12 that’s left. So we can go on with the smaller numbers 18 and 12.', '18 = 1 · 12 + **6**. Go on with 12 and 6.', '12 = 2 · 6 + **0**. Nothing is left, so 6 divides 12.'];
    s('', 'Two numbers', 'We could try every number from 18 down to 1. But there’s a much faster way, and it’s 2,300 years old.', ...v()); let i = 0;
    while (b) { const h = `${a} divided by ${b} leaves ${a % b}`; [a, b] = [b, a % b]; s('step', h, say[i++], ...v({ now: 1 })); }
    s('done', 'It’s 6', 'b is 0, so **a** is the answer. Three divisions were enough. 🎉', ...v({ hit: 0 })); return a; },
  tip: 'gcd(a, b) = gcd(b, a % b). Go on until nothing is left over.',
  quiz: [['What’s 1234 % 10?', ['4', '123', '1'], 0, 'The remainder is the last digit. And 1234 // 10 gives you the rest, 123.'], ['There are 7 chairs in a circle, numbered 0 to 6. You’re at chair 5, and you go 4 further. How do you find your chair?', ['5 + 4', '(5 + 4) % 7', '(5 + 4) // 7'], 1, 'That’s 9 % 7 = 2. After chair 6 comes chair 0 again, and the % does exactly that.']],
  first: [66, 202, 48] }))(KIT);
