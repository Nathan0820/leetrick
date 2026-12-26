// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, until, cell, grid, lab } = PLAY, N = 7, cost = (g, l, r) => g.price.slice(l, r + 1).reduce((a, b) => a + b, 0);
  const first = (g, r) => { let l = 0; while (cost(g, l, r) > g.coins) l++; return l; }; return {
  title: 'The stairs of the left edge',
  intro: 'The plates come one by one, and the new one <b>always</b> belongs to your row. You only decide where the row <b>begins</b>, so that it’s as long as possible and you can still pay. Watch the blue rows below!',
  deal: () => until(() => ({ price: Array.from({ length: N }, () => 1 + rand(8)), coins: 10 + rand(7), r: 1, starts: [0] }), g => { const s = KIT.range(0, N - 1).map(r => first(g, r)), d = s.slice(1).map((x, i) => x - s[i]); return d.filter(x => x > 1).length === 1 && d.filter(x => x === 1).length > 1 && d.filter(x => !x).length > 1; }),
  show(g) {
    const { price, coins, r, starts } = g, over = r === N, was = starts.at(-1), top = Math.max(...starts.map((l, i) => i - l + 1));
    return { over, table: `<div>${lab(`The prices. You have ${coins} coins`)}${grid(price.map((p, i) => over || i > r ? cell(over ? p : i > r ? '?' : p, over ? '' : 'ghost') : cell(p, i === r ? 'now' : i >= was ? 'a' : '', i, `Begin at plate ${i + 1}, price ${p}`)), N, 50)}</div>
      <div class="full">${lab('Your row after each plate')}${grid(starts.flatMap((l, k) => KIT.range(0, N - 1).map(i => cell('', `slim ${i >= l && i <= k ? k - l + 1 === top && over ? 'hit' : 'a' : 'ghost'}`))), N, 50)}</div>`,
      say: over ? `<b>The longest row has ${top} plates.</b> Look at the stairs: the left edge <b>never goes back</b>. So each plate comes in once and leaves at most once. That’s at most ${2 * N} moves, although there are ${N * (N + 1) / 2} different rows.`
        : `A new plate for <b>${price[r]}</b>. With the old row, that’s ${cost(g, was, r)} of ${coins} coins. Tap the plate where your row begins now.` };
  },
  act(g, v) {
    const { r, starts, coins } = g, was = starts.at(-1), right = first(g, r); v = +v;
    if (v < was) return [false, `That beginning was already too expensive <b>before</b> the new plate came. It can only get worse, so never go back.`];
    if (v < right) return [false, `From there, it costs ${cost(g, v, r)}, and you only have ${coins}.`];
    if (v > right) return [false, `You can pay for that, but you give away too much. From one plate earlier, it’s ${cost(g, v - 1, r)}, and that still fits.`];
    starts.push(right); g.r++; return [true, right === was ? 'It still fits, so the left edge stays.' : `Right: now it costs ${cost(g, right, r)}. The left edge moved ${KIT.s1(right - was, 'step')}.`];
  },
  best: g => first(g, g.r),
}; })();
const IDEA = {
  to: 'two-baskets',
  line: 'You never started over. The new plate comes in on the right, and what’s too much goes out on the left. **Neither edge ever goes back.**',
  code: [['def longest_row(price, coins):', ''], ['    left = total = best = 0', ''], ['    for right in range(len(price)):', 'A new plate comes, one after the other'], ['        total += price[right]', 'Only the **new** price is added. You don’t count again'], ['        while total > coins:', 'Too expensive?'], ['            total -= price[left]', 'The first plate goes back …'], ['            left += 1', '… and the edge moves one step, never back'], ['        best = max(best, right - left + 1)', 'The length of your blue row'], ['    return best', '']],
  ask: ['Now some plates have a **negative price**: you get coins for taking them. Does the same trick still work?', ['Yes, it doesn’t matter', 'No, because a beginning that was too expensive can become fine again', 'Yes, but only from right to left'], 1, 'The whole trick stands on “it can only get worse”. With negative numbers, that’s no longer true, and you need prefix sums.'],
};
