// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, mix, cell, grid, lab } = PLAY; return {
  title: 'A shelf instead of your memory',
  intro: 'The same question, but now you have a <b>shelf</b> with one place for each number. So don’t search through the old numbers. Work out which partner you need, and look in that <b>one place</b>.',
  deal() {
    const sum = 14 + rand(7), end = 4 + rand(3), nums = mix(KIT.range(1, Math.ceil(sum / 2) - 1)).slice(0, end).map(x => rand(2) ? x : sum - x);
    nums.push(sum - nums[rand(end - 1)]); return { sum, nums, at: 0, seen: [] };
  },
  show({ sum, nums, at, seen, over }) {
    const x = nums[at];
    return { over, table: `<div>${lab('The numbers arrive one by one')}${grid(nums.map((v, i) => cell(i <= at ? v : '?', i === at ? over ? 'hit' : 'now' : i < at ? 'dim' : 'ghost')), nums.length, 46)}</div>
      <div>${lab('The shelf: one place for each number')}${grid(KIT.range(1, sum - 1).map(v => { const has = seen.includes(v), c = over && v === sum - x ? 'hit' : has ? 'a' : ''; return cell(has ? `${v}<small>here</small>` : `<small>${v}</small>`, c, over ? undefined : v, `Place ${v}${has ? ', taken' : ', empty'}`); }), 6, 58)}</div>`,
      say: over ? `<b>There’s the ${sum - x}! ${x} + ${sum - x} = ${sum}.</b> You looked only once per number, so ${at + 1} times. Without the shelf, you’d compare each number with all the ones before it.`
        : `You hold the <b>${x}</b>, and the pair must add up to <b>${sum}</b>. Which place do you look at?` };
  },
  act(g, v) {
    const x = g.nums[g.at], need = g.sum - x; v = +v;
    if (v === x) return [false, `That’s the place of the ${x} itself. Which <b>partner</b> does it need to reach ${g.sum}?`];
    if (v !== need) return [false, `${x} + ${v} = ${x + v}, and that’s not ${g.sum}.`];
    if (g.seen.includes(need)) { g.over = true; return [true, '']; }
    g.seen.push(x); g.at++; return [true, `Place ${need} is empty, so the partner hasn’t come yet. The ${x} goes on the shelf, in place ${x}.`];
  },
  best: g => g.sum - g.nums[g.at],
}; })();
const IDEA = {
  to: 'prefix-map',
  line: 'You didn’t search for the partner. You **worked out** what it must be, and asked for it. That’s hashing: choose what to remember, so that one question is enough.',
  code: [['def has_pair(nums, target):', ''], ['    seen = set()', 'The shelf, still empty'], ['    for num in nums:', 'The numbers arrive one by one'], ['        if target - num in seen:', 'You look at **one place**: is the partner there?'], ['            return True', ''], ['        seen.add(num)', 'If not, the number goes on the shelf'], ['    return False', '']],
  ask: ['Now words arrive, and anagrams like “eat” and “tea” belong together. What do you write on the shelf, so that both land in the **same place**?', ['The word itself', 'Its letters, sorted', 'How many letters it has'], 1, 'Both become “aet”. The length isn’t enough: “cat” and “dog” would land together. To find the right key is the real work in this chapter.'],
};
