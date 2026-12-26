// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, mix, until, cell, grid, lab } = PLAY, N = 7; return {
  title: 'Cross out a whole line',
  intro: 'Why may a frog simply hop on? Here are <b>all the pairs</b> in one table: the left number is the row, and the right number is the column. Each sum that you look at crosses out <b>a whole line</b>.',
  deal: () => until(() => { const nums = mix(KIT.range(1, 30)).slice(0, N).sort((a, b) => a - b), i = 1 + rand(3), j = i + 1 + rand(N - 2 - i); return { nums, i, j, sum: nums[i] + nums[j], l: 0, r: N - 1, looks: 1 }; },
    ({ nums, i, j, sum }) => i + N - 1 - j > 3 && nums.every((x, a) => nums.every((y, b) => a >= b || x + y !== sum || a === i && b === j))),
  show({ nums, sum, l, r, looks }) {
    const a = nums[l], b = nums[r], over = a + b === sum, head = v => cell(v, 'bare');
    const table = [head(''), ...nums.slice(1).map(head), ...nums.slice(0, -1).flatMap((v, x) => [head(v), ...nums.slice(1).map((w, k) => { const y = k + 1; return x >= y ? cell('', 'none') : x === l && y === r ? cell(a + b, over ? 'hit' : 'now') : x < l || y > r ? cell('✕', 'dim') : cell('', ''); })])];
    return { over, table: `<div>${lab(`Which pair adds up to ${sum}?`)}${grid(table, N, 46)}</div>`, acts: [['row', `Cross out row ${a}`], ['col', `Cross out column ${b}`]],
      say: over ? `<b>${a} + ${b} = ${sum}. Found!</b> There are 21 pairs, and you looked at only ${looks} of them. That’s why two pointers may skip all the others.`
        : `${a} + ${b} = <b>${a + b}</b>, but you need <b>${sum}</b>. Which line is out completely?` };
  },
  act(g, v) {
    const a = g.nums[g.l], b = g.nums[g.r], small = a + b < g.sum;
    if (v !== (small ? 'row' : 'col')) return [false, small ? `Not the ${b}! It may still fit with a larger partner. But the ${a} already has the <b>largest partner</b> that’s left, and it’s still not enough.` : `Not the ${a}! It may still fit with a smaller partner. But the ${b} already has the <b>smallest partner</b> that’s left, and it’s still too much.`];
    small ? g.l++ : g.r--; g.looks++;
    return [true, small ? `Right. Even with its largest partner, the ${a} is too small. So its whole row is out.` : `Right. Even with its smallest partner, the ${b} is too large. So its whole column is out.`];
  },
  best: g => g.nums[g.l] + g.nums[g.r] < g.sum ? 'row' : 'col',
}; })();
const IDEA = {
  to: 'fix-and-squeeze',
  line: 'You never tried all the pairs. Each look had a **reason to cross out a whole line**: this number already had its best partner, and even that didn’t work.',
  code: [['def two_sum(nums, target):', ''], ['    left, right = 0, len(nums) - 1', 'The corner of the table: smallest and largest'], ['    while left < right:', ''], ['        total = nums[left] + nums[right]', 'The yellow field that you look at'], ['        if total == target:', ''], ['            return [left, right]', ''], ['        if total < target:', 'Too small, even with the largest partner …'], ['            left += 1', '… so cross out the **row**'], ['        else:', 'Too large, even with the smallest partner …'], ['            right -= 1', '… so cross out the **column**']],
  ask: ['The numbers are **not sorted**, but you do exactly the same. What goes wrong?', ['Nothing, it only takes longer', 'You cross out lines that may still hold the answer', 'The two pointers never meet'], 1, 'Only in a sorted list does the right pointer stand on the largest partner. Without that, there’s no reason to cross anything out.'],
};
