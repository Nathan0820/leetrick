// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ row, facts }) => ({
  title: 'What are two pointers?', test: 'hasPair([1, 3, 4, 6, 9], 9)', fig: 'The list is sorted. Do two of its numbers add up to 9?', ask: 'A pointer is just an **index that moves**. With two of them, you look at two places of a list at the same time.',
  what: ['Often one pointer starts at the left end, and one at the right end, and they walk toward each other. Or both start on the left, and one is faster.', 'Why is that quick? Each time a pointer moves, you **rule out** a number for good. There are only n numbers, so there are only n moves. Two loops would try every pair instead.'],
  ops: [['Start at both ends', 'left, right = 0, len(nums) - 1', 'O(1)'], ['Go on until they meet', 'while left < right:', 'O(n)'], ['Move one of them', 'left += 1', 'O(1)'], ['Swap two numbers', 'a[i], a[j] = a[j], a[i]', 'O(1)']],
  use: ['The list is sorted, or you may sort it', 'You look for a pair, or for three numbers', 'You compare the two ends, like in a palindrome', 'You should change the list without extra space'],
  trap: 'Don’t move both pointers just because you’re not sure. For each move you need a reason why the number that you leave can’t be in the answer.',
  code: `def hasPair(nums, target):
    left, right = 0, len(nums) - 1¤init
    while left < right:
        total = nums[left] + nums[right]¤add!
        if total == target:¤found
            return True¤found
        if total < target:
            left += 1¤left
        else:
            right -= 1¤right
    return False`,
  run(s) { const N = [1, 3, 4, 6, 9], v = (l, r, is = {}) => [row(N, { label: 'nums, sorted', ptr: { left: l, right: r }, names: true, is: { ...is, dim: i => i < l || i > r } }), facts(is.now || is.hit ? { total: N[l] + N[r], target: 9 } : { target: 9 })];
    s('init', 'One pointer at each end', 'left is at the smallest number, and right is at the largest one.', row(N, { label: 'nums, sorted', ptr: { left: 0, right: 4 }, names: true }), facts({ target: 9 }));
    s('add', '1 + 9 is too much', '1 + 9 = **10**. We need 9.', ...v(0, 4, { now: [0, 4] }));
    s('right', '9 can go', 'Even with the **smallest** number, 9 is too much. So 9 can’t be in the pair, and right moves on.', ...v(0, 3));
    s('add', '1 + 6 is too little', '1 + 6 = **7**.', ...v(0, 3, { now: [0, 3] }));
    s('left', '1 can go', 'Even with the **largest** number that’s left, 1 is too little. So left moves on.', ...v(1, 3));
    s('add', '3 + 6 fits', '3 + 6 = **9**.', ...v(1, 3, { now: [1, 3] })); s('found', 'Found it', 'We looked at only 3 of the 10 pairs. 🎉', ...v(1, 3, { hit: [1, 3] })); return true; },
  tip: 'Too much? Move the right one. Too little? Move the left one.',
  quiz: [['Why does the list have to be sorted here?', ['So that the pointers don’t meet too early', 'So that we know which number to rule out', 'It’s only faster that way'], 1, 'Only in a sorted list do you know that moving left makes the sum larger, and moving right makes it smaller.'], ['The sum is too small. Which pointer moves?', ['The left one', 'The right one', 'Both'], 0, 'The left one, because the numbers get larger from left to right.']],
  first: [125, 167, 15] }))(KIT);
