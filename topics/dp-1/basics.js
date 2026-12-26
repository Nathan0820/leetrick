// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, facts }) => ({
  title: 'What is dynamic programming?', test: 'fib(6)', fig: 'Every number is the sum of the two before it: 0, 1, 1, 2, 3 … What’s number 6?', ask: 'Dynamic programming (DP) means: **write down the answers to small questions**, so you never answer them twice.',
  what: ['Someone asks you what 1 + 1 + 1 + 1 + 1 is. You count: 5. “And one more?” You say 6 at once, because you **remembered** the 5. That’s all DP is.', 'Always ask the same questions. **1.** What does `answers[i]` mean, in one sentence? **2.** How does it follow from smaller ones? **3.** Which answers do I know from the start? **4.** Where’s the final answer?'],
  ops: [['Fill a list from small to large', 'for i in range(2, n + 1):', 'O(n)'], ['Or: recursion that remembers', '@cache', 'O(n)'], ['The same without remembering', 'fib(n - 1) + fib(n - 2)', 'O(2ⁿ)'], ['If you only need the last two', 'a, b = b, a + b', 'O(1) space']],
  use: ['“In how many ways can you …?”', '“What’s the most or the least …?”', 'Each choice changes what you can do next', 'A recursion would ask the same thing many times'],
  trap: 'If you can’t say in one sentence what `answers[i]` means, don’t start to write code yet. This sentence is the hard part.',
  code: `def fib(n):
    if n < 2:
        return n
    answers = [0, 1] + [0] * (n - 1)¤init
    for i in range(2, n + 1):¤fill
        answers[i] = answers[i - 1] + answers[i - 2]¤fill!
    return answers[n]¤done`,
  run(s) { const A = [0, 1, 0, 0, 0, 0, 0]; let k = 1; const v = (is = {}) => row(A.map((x, i) => i <= k ? x : ''), { label: 'answers', names: true, is: { ...is, ghost: i => i > k } });
    s('init', 'What we know from the start', '`answers[i]` is **number i of the row**. The first two are given: 0 and 1.', v({ hit: [0, 1] }));
    for (let i = 2; i < 7; i++) { A[i] = A[i - 1] + A[i - 2]; k = i; s('fill', `Number ${i} is ${A[i]}`, `Look at the two before it: ${A[i - 2]} + ${A[i - 1]} = **${A[i]}**. ${i === 2 ? 'We only have to read them, and not work them out again.' : i === 5 ? 'Without the list, we’d work out number 2 three times by now.' : ''}`, v({ now: i, a: [i - 1, i - 2] })); }
    s('done', 'The last one is the answer', 'Five small sums. The recursion without a memory would need 25 calls. 🎉', v({ hit: 6 })); return A[6]; },
  tip: 'First the sentence, then the formula, then the code.',
  quiz: [['What’s the first thing to do in a DP problem?', ['Create a list with zeros', 'Say in one sentence what answers[i] means', 'Write two loops'], 1, 'As soon as that’s clear, the formula often follows by itself.'], ['Why is the recursion without a memory so slow?', ['Function calls are slow', 'It answers the same small questions again and again', 'The numbers get too large'], 1, 'fib(6) asks for fib(4) twice, for fib(3) three times, and for fib(2) five times.']],
  first: [70, 746, 198] }))(KIT);
