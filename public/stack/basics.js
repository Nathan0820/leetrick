// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, chips }) => ({
  title: 'What is a stack?', test: 'removePairs("abbac")', fig: 'Two equal neighbors cancel each other out. What’s left in the end?', ask: 'A stack is like a **pile of plates**: you put a plate on top, and you take a plate from the top.',
  what: ['The last thing that you put in is the first one that comes out. In Python, a normal list can do that: `append` puts something on top, and `pop` takes it off again.', 'So the top is always **the last thing that isn’t finished yet**. That’s why a stack is good for everything that’s nested, or that waits for something.'],
  ops: [['Put x on top', 'stack.append(x)', 'O(1)'], ['Take the top off', 'stack.pop()', 'O(1)'], ['Look at the top', 'stack[-1]', 'O(1)'], ['Is it empty?', 'if not stack:', 'O(1)']],
  use: ['Brackets, or anything else that’s nested', 'The latest one must be finished first', 'You undo the last thing', 'You look for the next larger or smaller number'],
  trap: 'Before you use `stack[-1]` or `pop()`, check that the stack isn’t empty.',
  code: `def removePairs(word):
    stack = []¤init
    for letter in word:
        if stack and stack[-1] == letter:¤pop!
            stack.pop()¤pop
        else:
            stack.append(letter)¤push
    return ''.join(stack)¤done`,
  run(s) { const W = [...'abbac'], K = [], v = (i, is = {}) => [row(W, { label: 'The word', is: { now: i, dim: j => j < i } }), chips('The stack, the top is on the right', K, { is, none: 'Empty' })];
    s('init', 'An empty pile', 'We go through the word, letter by letter.', ...v(-1));
    W.forEach((c, i) => { if (K.at(-1) === c) { K.pop(); s('pop', `Two times ${c}`, `**${c}** is also on top of the stack. So they cancel each other out, and the top goes.`, ...v(i)); } else { const top = K.at(-1); K.push(c); s('push', `Put ${c} on top`, top ? `The top is ${top}, and that’s not the same. So **${c}** goes on the pile.` : `The stack is empty, so **${c}** simply goes in.`, ...v(i, { now: K.length - 1 })); } });
    s('done', 'Only c is left', 'After the two b’s were gone, the two a’s were neighbors. The stack saw that **by itself**. 🎉', ...v(5, { hit: 0 })); return 'c'; },
  tip: 'The top of the stack is the last thing that still waits.',
  quiz: [['You push 1, 2 and 3. Then you pop once. What comes out?', ['1', '2', '3'], 2, 'The last one in is the first one out. That’s the 3.'], ['Why are the two a’s gone in the example?', ['The word is searched for a second time', 'When both b’s are gone, the first a is on top again', 'All the letters that come twice are deleted'], 1, 'When the b’s leave, the old top comes back. So you never have to go back in the word.']],
  first: [20, 155, 739] }))(KIT);
