{
const $ = s => document.querySelector('#app ' + s);
// ---------- the sushi belt (longest stretch within a budget) ----------
const DISHES = 10, FOOD = [...'🍣🍤🍙🍡🍥🥟🍢🍱🍘🍛'], rand = n => Math.floor(Math.random() * n);
let game;
const cost = g => g.price.slice(g.l, g.r).reduce((a, b) => a + b, 0);
// The best stretch, by the same rule the player should follow.
function solve(price, coins) {
  let l = 0, sum = 0, top = 0, at = 0;
  price.forEach((p, r) => { sum += p; while (sum > coins) sum -= price[l++]; if (r - l + 1 > top) { top = r - l + 1; at = l; } });
  return { top, at };
}
function newGame() {
  let price, coins, s, first;
  do { // the best stretch must not be the first one you can afford
    price = Array.from({ length: DISHES }, () => 1 + rand(9)); coins = 12 + rand(8); s = solve(price, coins);
    first = 0; for (let sum = 0; sum + price[first] <= coins; first++) sum += price[first];
  } while (s.top < 4 || s.top > 6 || first >= s.top);
  game = { price, coins, ...s, l: 0, r: 0, best: 0, moves: 0, early: 0, over: false };
}
function play(take) {
  const g = game, broke = cost(g) > g.coins; let hint = ''; if (g.over) return;
  if (take && broke) hint = 'broke';
  else { take ? g.r++ : g.l++; g.moves++; if (!take && !broke) { g.early++; hint = 'early'; } }
  if (cost(g) <= g.coins) { g.best = Math.max(g.best, g.r - g.l); g.over = g.r === DISHES; }
  drawGame(hint);
}
function drawGame(hint) {
  const g = game, { price, coins, l, r, best, top, at, moves, early, over } = g, sum = cost(g), broke = sum > coins, was = document.activeElement;
  $('.belt').innerHTML = price.map((p, x) => `<div class="dish ${over ? x >= at && x < at + top ? 'win' : 'gone' : x >= l && x < r ? broke ? 'over' : 'in' : x < l ? 'gone' : ''}"><span>${FOOD[x]}</span><b>${p}</b></div>`).join('');
  $('#say').innerHTML = over ? best === top ? `<b>Delicious! 🎉 ${top} plates in a row is the best you can do, and it took ${moves} moves.</b> You picked up each plate once and put it back at most once. That’s why a sliding window is so fast.`
      : `<b>You got ${best} plates in a row, but ${top} were possible.</b> They’re green now. Only put a plate back when you can’t pay.`
    : hint === 'broke' ? `<b>You can’t pay for that!</b> You’re at ${sum} of ${coins} coins. Put the first plate back.`
    : hint === 'early' ? `<b>Careful!</b> You could still pay, so there was no need to put one back. That may cost you the longest stretch.`
    : !r ? `Take the first plate. The number is its price.`
    : `${s1(r - l, 'plate')} for <b>${sum}</b> of ${coins} coins. ${broke ? '<b>Too expensive!</b> What now?' : `Your best so far: <b>${best}</b> in a row.`}`;
  $('#take').disabled = over || r === DISHES; $('#back').disabled = over || l === r; $('#again').classList.toggle('main', over);
  if (was?.disabled) (over ? $('#again') : $('#take').disabled ? $('#back') : $('#take')).focus();
}

BOOK({
  slug: 'sliding-window', key: 'sw-tricks', of: 'the sliding window', title: 'Slide, don’t start over', farewell: 'The window is shut, and so are my eyes.',
  intro: `You have <b id="goal"></b> coins. What’s the <b>longest row of plates</b> you can afford, with no gaps? Take plates on the right, and put them back on the left.`,
  table: '<div class="table belt"></div>',
  buttons: `<button id="back" style="background:var(--lo)">Put first back</button><button id="take" style="background:var(--hi)">Take next →</button>`,
  warmup: 'Warm up with the six classics 🔥',
  recipe: [['When is a window good?', 'good'], ['When does the left edge move?', 'move'], ['Why is nothing missed?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Negative numbers', 'If a number can lower the sum, a normal window breaks. Use prefix sums with a hash map or a deque.'],
    ['Measuring too early', 'For the longest window, measure **after** shrinking. For the shortest, measure **while** shrinking.'],
    ['Keys with count 0', 'A count of 0 still sits in the map. Delete it, or `len(count)` is wrong.'],
    ['`if` or `while`?', 'Shrink with `while`, since one step may not be enough. Use `if` only for a window that never shrinks.']],
  game: () => game, deal: d => { if (d?.price) game = d; else newGame(); },
  play() {
    const draw = () => { $('#goal').textContent = game.coins; drawGame(); };
  $('#take').onclick = () => play(true); $('#back').onclick = () => play(false); $('#again').onclick = () => { newGame(); draw(); }; draw();
  },
});
}
