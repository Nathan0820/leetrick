// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, facts, chips }) => ({
  title: 'What are bits?', test: 'toBinary(13)', fig: 'How do you write 13 with only 0 and 1?', ask: 'A computer stores every number as a **row of switches**, each one on (1) or off (0).',
  what: ['From right to left, the switches are worth 1, 2, 4, 8, 16 and so on. So 1101 is 8 + 4 + 1 = 13.', 'You only need a few signs. `&` (and): both are on. `|` (or): at least one is on. `^` (XOR): **exactly one** is on, so they’re different. `<<` and `>>` push all the switches to the left or to the right.'],
  ops: [['Is switch k on?', 'n >> k & 1', 'O(1)'], ['Turn it on', 'n | 1 << k', 'O(1)'], ['Turn it off', 'n & ~(1 << k)', 'O(1)'], ['Flip it', 'n ^ 1 << k', 'O(1)'], ['Turn off the lowest one that’s on', 'n & (n - 1)', 'O(1)']],
  use: ['Everything comes twice, except one', 'You may not use extra space', 'You try all the groups of up to 20 things', 'The problem talks about AND, OR or XOR'],
  trap: 'When you’re not sure what comes first, use brackets. `1 << k + 1` means `1 << (k + 1)`. And in Java or C++, you have to write `(n & 1) == 0`, although Python doesn’t need the brackets there.',
  code: `def toBinary(n):
    bits = ''¤init
    while n:
        bits = str(n & 1) + bits¤read!
        n >>= 1¤push
    return bits or '0'¤done`,
  run(s) { let n = 13, b = ''; const W = [8, 4, 2, 1], B = [1, 1, 0, 1]; let k = 0; const v = (is = {}) => [row(B.map((_, i) => i < k ? 0 : B[i - k]), { label: 'n as switches. Below: what each one is worth', names: W, is: { ...is, dim: i => i < k } }), facts({ n, bits: b || '–' })];
    s('init', '13 as switches', 'We read the switches one by one, from the right. (Python’s `bin(13)` could do it, too.)', ...v());
    while (n) { const x = n & 1; b = x + b; s('read', `The last one is ${x ? 'on' : 'off'}`, `\`n & 1\` looks only at the switch on the right. It’s **${x}**, so ${n} is ${x ? 'odd' : 'even'}.`, ...v({ now: 3 })); const o = n; n >>= 1; k++; s('push', 'Push it out', `All the switches move one place to the right, and the last one falls out. ${o} becomes **${n}**: that’s half of it, rounded down.`, ...v()); }
    s('done', 'It’s 1101', '8 + 4 + 1 = 13. We needed only 4 rounds, because 13 has 4 switches. 🎉', ...v()); return b; },
  tip: 'n & 1 reads the last switch, and n >> 1 throws it away.',
  quiz: [['What’s 5 ^ 5?', ['0', '5', '10'], 0, 'XOR asks “are they different?”. All the switches are the same, so everything is off. That’s why pairs cancel out.'], ['What does n >> 1 do?', ['It doubles n', 'It halves n, rounded down', 'It turns the last switch on'], 1, 'The last switch falls out, and all the others are worth half as much as before.']],
  first: [136, 191, 268] }))(KIT);
