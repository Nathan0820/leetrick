// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, facts }) => ({
  title: 'What is binary search?', test: 'firstAtLeast([2, 3, 5, 8, 8, 13, 21], 8)', fig: 'Where’s the first number that is 8 or more?', ask: 'You look for a word in a dictionary: open it in the middle, and you know which **half** you can forget.',
  what: ['Each look in the middle throws away half of what’s left. So a million numbers need only about 20 looks.', 'Think of it as a row of answers: **no, no, no, yes, yes, yes**. You look for the first yes. It doesn’t even have to be a list. It’s enough that all the no’s come first, and then all the yeses.'],
  ops: [['The middle', 'mid = (left + right) // 2', 'O(1)'], ['The whole search', 'while left < right:', 'O(log n)'], ['First place with x or more', 'bisect_left(nums, x)', 'O(log n)'], ['First place with more than x', 'bisect_right(nums, x)', 'O(log n)']],
  use: ['The list is sorted', 'You look for the first or the last one that fits', 'They ask for the smallest number that is enough', 'They want O(log n)'],
  trap: 'If mid could be the answer, keep it: `right = mid`. With `right = mid - 1` you’d throw the answer away.',
  code: `def firstAtLeast(nums, target):
    left, right = 0, len(nums)¤init
    while left < right:
        mid = (left + right) // 2¤mid
        if nums[mid] >= target:¤yes!
            right = mid¤yes
        else:
            left = mid + 1¤no
    return left¤done`,
  run(s) { const N = [2, 3, 5, 8, 8, 13, 21]; let l = 0, r = 7; const v = (m, is = {}) => [row(N, { label: 'nums, sorted', names: true, is: { ...is, now: m, dim: i => i < l || i > r }, ptr: r < 7 ? { left: l, right: r } : { left: l } }), facts({ left: l, right: r, ...m >= 0 && { mid: m } })];
    s('init', 'Everything is possible', 'The answer can be any index from 0 to 6. Or 7, if all the numbers are too small.', ...v(-1));
    while (l < r) { const m = (l + r) >> 1; s('mid', `Look at the ${N[m]}`, `The middle of ${l} and ${r} is **${m}**, and there’s the number **${N[m]}**.`, ...v(m));
      if (N[m] >= 8) { r = m; s('yes', 'Yes, that’s enough', `That’s 8 or more. So the answer is here, or further to the left. right moves to **${m}**.`, ...v(-1)); } else { l = m + 1; s('no', 'No, that’s too small', `Then everything to its left is too small, too. left moves to **${l}**.`, ...v(-1)); } }
    s('done', 'They meet at the first 8', 'left and right are both **3**. There’s only one place left, so that’s the answer. 🎉', ...v(-1, { hit: 3 })); return l; },
  tip: 'Yes: keep mid. No: go past it.',
  quiz: [['How many looks do you need for 1,000 numbers?', ['About 500', 'About 10', 'About 100'], 1, 'If you halve 1,000 ten times, only one number is left.'], ['nums[mid] is too small. Why is it left = mid + 1, and not left = mid?', ['mid is ruled out, and otherwise the loop might never end', 'It’s only a matter of taste', 'So that the search is twice as fast'], 0, 'We know that mid isn’t the answer. And with left = mid, two neighbors would stay the same forever.']],
  first: [704, 74, 875] }))(KIT);
