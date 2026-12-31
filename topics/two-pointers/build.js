// "Build it": you write the code line by line, and after every line the picture shows what it does.
// One item for every move of the story (stories.js). line: which line of the better way comes next, after: lines that are already there.
// wrong: [line, what would happen]. same: other ways to type it that also work. near: [what you may type, what's missing].
const BUILD = {
167: {
  tip: 'Why could the 13 go after only one sum? Say it out loud, as if someone asked you in an interview.',
  items: [
    { line: 1, ask: 'Where do the two pointers begin?', more: 'The numbers are sorted. We look at two of them at a time.', say: '`left` stands at the 2, and `right` at the 13.',
      wrong: [['left, right = 0, 1', 'Then both begin at the small end. If the sum is too low, which one should move? You couldn’t tell.'], ['left, right = 0, len(numbers)', 'There are 5 numbers, at the places 0 to 4. Place 5 doesn’t exist.']],
      near: [['left = 0', 'Good start! Now put both into one line: `left, right = …, …`'], ['left, right = 0, -1', 'Python would find the last number like this. But then `right` is smaller than `left`, and later we have to compare them.']],
      yes: 'Now every move is clear: `right` can only make the sum smaller, and `left` can only make it larger.' },
    { line: 3, ask: 'How much do the two make together?', more: 'Put it into `total`.', say: 'The two stand on top of each other: **15**.',
      wrong: [['total = left + right', 'That adds the places: 0 + 4 = 4. We want the numbers that stand there.'], ['total = sum(numbers)', 'That adds all five numbers. We only want the two that we’re looking at.']], same: ['total = numbers[right] + numbers[left]'],
      yes: '`left` is a place, and `numbers[left]` is the number that stands there.' },
    { line: 4, ask: 'We have 15, but the target is 13. How does the code notice that?', more: 'Only ask the question. What we do about it comes next.', say: 'The tower is **higher** than the target.',
      wrong: [['if total < target:', '15 < 13 is false. So the code wouldn’t notice anything.'], ['if numbers[right] > target:', '13 > 13 is false. The 13 alone isn’t too much. It’s the two together.']], same: ['if target < total:'],
      near: [['if total >= target:', 'With 13 it would also say “too much”. But then we’ve found it! So without the =.']],
      yes: '15 > 13 is true, so the line below it will run.' },
    { line: 5, ask: 'The sum has to get smaller. Who moves?', more: 'It’s just one step.', say: 'The 13 is out, and `right` stands at the 9 now.',
      wrong: [['left += 1', 'Then it’s 4 + 13 = 17. That’s even more!'], ['right = left', 'Then both stand at the 2, and you’ve skipped all the numbers in between.']], same: ['right = right - 1'],
      yes: 'The 13 is too much even with the smallest number. So it fits nobody, and it may go.' },
    { line: 2, ask: 'Now the same has to happen again: add, compare, move. How do we repeat it?', more: 'This line goes **above** the ones that you already have.', say: 'Your loop begins again: 2 + 9 = **11**.',
      wrong: [['if left < right:', 'An `if` looks only once. After the first move, the code would be over.'], ['while total != target:', 'In the very first round, there’s no `total` yet. So Python stops with an error.']], same: ['while right > left:', 'while left != right:'],
      near: [['while left <= right:', 'This even passes on LeetCode, because there’s always an answer. But then both may stand at the same number, and you’d use it twice. So leave out the =.'], ['for i in range(len(numbers)):', 'That could even work, but `i` is never used. Say what you really mean: go on **while** `left` is still left of `right`.']],
      yes: 'Did you see the lines slide to the right? Now they belong to the loop.' },
    { line: 6, ask: 'This time we have 11. What’s the next question that the code should ask?', more: 'It wasn’t too much. So what else can it be?', say: 'Now the tower is **too low**.',
      wrong: [['else:', 'Careful! `else` also catches the sum that’s exactly right, and we’d walk past the answer.'], ['elif total == target:', '11 isn’t 13. That’s a question for later.']], same: ['elif target > total:'],
      near: [['if total < target:', 'Nearly! Use `elif` here, so that all the questions belong together. We’ll add an `else` later.'], ['else if total < target:', 'In Python, that’s one word: `elif`.']],
      yes: '`elif` only gets its turn if the `if` above it was false.' },
    { line: 7, ask: 'The sum has to get larger. Who moves?', more: 'Again, it’s just one step.', say: 'The 2 is out, and `left` stands at the 4 now.',
      wrong: [['right -= 1', 'Then it’s 2 + 6 = 8. That’s even less!'], ['left -= 1', 'On the left of the 2, there’s nothing. And in Python, place −1 is the last number!']], same: ['left = left + 1'],
      yes: 'The 2 had the largest partner that was left, and it still wasn’t enough. So the 2 may go.' },
    { watch: 1, ask: 'The loop begins again', more: 'You don’t need a new line for that. Your code already knows what to do. Watch!', say: '4 + 9 = **13**', yes: 'Your loop added the next two all by itself: 4 + 9 = 13.' },
    { line: 9, after: [8], ask: 'It’s not too much, and not too little. What do we return?', more: 'The `else` is already there. Look at the problem again: what does it want?', say: '**Exactly** as high as the target! 🎉',
      wrong: [['return [left, right]', 'Python counts from 0, so that gives [1, 3]. The problem counts from 1, and wants [2, 4].'], ['return [numbers[left], numbers[right]]', 'That gives the numbers 4 and 9. The problem wants their places.']], same: ['return [1 + left, 1 + right]'],
      near: [['return left + 1, right + 1', 'Nearly! The problem wants a list, so put [ ] around it.'], ['return True', 'The problem wants to know where the two numbers are.']],
      yes: '`return` ends the loop, too. We’re done after only 3 of the 10 pairs.' },
  ] },
};
// The same picture as on the page of the better way, with shorter texts. The long ones would give away the next line.
for (const n in BUILD) { const own = STORIES[`lc-${n}`]; STORIES[`lc-${n}/build`] = { ...own, run(S) { const beat = S.beat; let i = 0; S.beat = (lines, title, text, ...rest) => beat.call(S, lines, title, md(BUILD[n].items[i++].say), ...rest); own.run.call(this, S); } }; }
