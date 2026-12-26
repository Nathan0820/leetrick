// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, facts }) => ({
  title: 'What is a sliding window?', test: 'longest([2, 1, 4, 1, 1], 6)', fig: 'How long is the longest part of the list with a sum of at most 6?', ask: 'A window is a **part of a list, without gaps**. It grows on the right, and it shrinks on the left.',
  what: ['If you check every part of the list on its own, you add up the same numbers again and again. A window **keeps its sum**. A new number comes in on the right: add it. An old one leaves on the left: subtract it.', 'Both ends only move to the right. So each number comes in once, and leaves at most once. That’s O(n), even with a loop inside of a loop.'],
  ops: [['A number comes in', 'total += nums[right]', 'O(1)'], ['A number leaves', 'total -= nums[left]', 'O(1)'], ['How long is it?', 'right - left + 1', 'O(1)'], ['Go over the whole list', 'for right in range(n):', 'O(n)']],
  use: ['The problem says “subarray” or “substring”', 'You look for the longest or the shortest one', 'There’s a rule, like “at most k” or “no repeats”', 'You look at k neighbors at a time'],
  trap: 'With negative numbers, a longer window can have a smaller sum. Then you don’t know when to shrink, and you need prefix sums instead.',
  code: `def longest(nums, limit):
    left = total = best = 0¤init
    for right, num in enumerate(nums):
        total += num¤grow
        while total > limit:¤shrink!
            total -= nums[left]¤shrink
            left += 1¤shrink
        best = max(best, right - left + 1)¤best
    return best¤done`,
  run(s) { const N = [2, 1, 4, 1, 1]; let l = 0, t = 0, b = 0; const v = (r, is = {}) => [row(N, { label: 'nums', names: true, is: { ...is, a: i => i >= l && i <= r }, ptr: r < 0 ? {} : { left: l, right: r }, frame: r < 0 ? undefined : [l, r] }), facts({ total: t, limit: 6, best: b })];
    s('init', 'The window is empty', 'left, total and best are all 0.', ...v(-1));
    N.forEach((x, r) => { t += x; s('grow', `The ${x} comes in`, `right moves on, and the sum is now **${t}**.${t > 6 ? ' That’s too much!' : ' That’s fine.'}`, ...v(r, { now: r }));
      if (t > 6) { const y = N[l]; t -= y; l++; s('shrink', `The ${y} leaves`, `The sum is over the limit, so left moves on until it fits again. Now it’s **${t}**.`, ...v(r)); }
      if (r - l + 1 > b) { b = r - l + 1; s('best', `${b} ${b > 1 ? 'numbers' : 'number'}: the best so far`, `This window fits, and it has **${b}** ${b > 1 ? 'numbers' : 'number'}.`, ...v(r)); } });
    s('done', 'The longest one has 3', 'Each number came in once, and left at most once. 🎉', ...v(4)); return b; },
  tip: 'Grow on the right. While the rule is broken, shrink on the left.',
  quiz: [['The window breaks the rule. What do you do?', ['Start again with an empty window', 'Move left until the rule holds again', 'Move right'], 1, 'Only the left end can repair the window. You never start again from the beginning.'], ['There’s a while loop inside of the for loop. Why is it still O(n)?', ['left never moves back, so it makes at most n moves in total', 'The while loop runs only once', 'Because the list is sorted'], 0, 'All rounds of the while loop together make at most n moves.']],
  first: [121, 3, 424] }))(KIT);
