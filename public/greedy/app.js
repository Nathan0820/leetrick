{
const $ = s => document.querySelector('#app ' + s);
// ---------- just enough bread (Minimum Initial Energy to Finish Tasks) ----------
const N = 5, CANDLES = 3, rand = n => Math.floor(Math.random() * n);
const PLACES = [['🏰', 'The castle'], ['⛵', 'The ferry'], ['🌾', 'The mill'], ['🐝', 'The beekeeper'], ['🔔', 'The bell tower'], ['🐐', 'The goat farm'], ['🧙', 'The hermit'], ['🐉', 'The dragon']];
const ORDERS = (function all(left) { return left.length ? left.flatMap(x => all(left.filter(y => y !== x)).map(o => [x, ...o])) : [[]]; })([...Array(N).keys()]);
// How many loaves does this order need? Each errand is [what it costs, how many you must show].
const needs = (errands, order) => { let start = 0, have = 0; for (const i of order) { const [cost, show] = errands[i]; if (have < show) { start += show - have; have = show; } have -= cost; } return start; };
const by = (errands, key) => errands.map((_, i) => i).sort((a, b) => key(errands[a]) - key(errands[b]) || a - b);
const best = errands => by(errands, e => e[0] - e[1]);
let game;
// Deal until only a few orders work, and the simple ideas (the cheapest first, the strictest first) both fail.
function newGame() {
  let errands, bread; for (;;) {
    errands = Array.from({ length: N }, () => { const cost = 1 + rand(6); return [cost, cost + rand(9)]; }); bread = needs(errands, best(errands));
    if (new Set(errands.map(String)).size === N && [e => e[0], e => -e[1], e => -e[0], e => e[1]].every(k => needs(errands, by(errands, k)) > bread) && ORDERS.filter(o => needs(errands, o) === bread).length <= 8) break;
  }
  const at = PLACES.map((_, i) => i).sort(() => Math.random() - .5).slice(0, N); game = { errands, at, bread, trip: [], candles: CANDLES };
}
const left = () => game.bread - game.trip.reduce((sum, i) => sum + game.errands[i][0], 0);
const can = i => !game.trip.includes(i) && game.errands[i][1] <= left();
const state = () => game.trip.length === N ? 'win' : game.errands.some((_, i) => can(i)) ? '' : game.candles ? 'short' : 'lost';
function drawGame(focus) {
  const { errands, at, bread, trip, candles } = game, st = state(), have = left(), order = st === 'lost' ? best(errands) : trip;
  $('.trip').innerHTML = errands.map(([cost, show], i) => { const no = order.indexOf(i) + 1, ok = !st && can(i), was = trip.includes(i);
    return `<button class="errand ${st === 'win' || st === 'lost' ? 'won' : was ? 'got' : ok ? 'can' : 'shut'}" data-i="${i}" ${ok ? '' : 'disabled'} aria-label="${PLACES[at[i]][1]}: show ${show}, costs ${cost}${was ? ', done' : ok ? '' : ', closed'}"><span class="who">${PLACES[at[i]][0]}</span><span class="name">${PLACES[at[i]][1]}</span><span class="num">show <b>${show}</b></span><span class="num">costs <b>${cost}</b></span><span class="no">${no || (ok ? '' : '🔒')}</span></button>`; }).join('');
  $('.bag').innerHTML = `<span aria-hidden="true">${'🍞'.repeat(have)}${'<i>🍞</i>'.repeat(bread - have)}</span>Loaves: <b>${have}</b> of ${bread}`;
  $('#say').innerHTML = st === 'win' ? `<b>All five errands are done! 🍞🎉</b> ${candles === CANDLES ? 'And on the very first try.' : 'Not one loaf more than necessary.'}`
    : st === 'lost' ? '<b>The candles are gone.</b> The numbers show an order that works. Subtract “costs” from “show”: the <b>largest rest</b> goes first.'
    : st ? `<b>Nobody lets you in any more.</b> You have ${have} ${have === 1 ? 'loaf' : 'loaves'} left. Go home, burn a candle, and try another order.`
    : trip.length ? 'Where do you go next?' : `You have <b>${bread}</b> loaves, and that’s just enough. Where do you go first?`;
  $('#undo').innerHTML = `Go home <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = st === 'win' || st === 'lost' || !trip.length || !candles;
  $('#undo').classList.toggle('main', st === 'short'); $('#again').classList.toggle('main', st === 'win' || st === 'lost');
  $('.trip').querySelectorAll('.errand:enabled').forEach(b => b.onclick = () => { game.trip.push(+b.dataset.i); drawGame('.errand:enabled'); });
  if (focus) (st === 'short' ? $('#undo') : st ? $('#again') : $(focus))?.focus();
}

BOOK({
  slug: 'greedy', key: 'gr-tricks', of: 'greedy', title: 'Just enough bread', farewell: 'I always took the largest piece first. That’s why this book has a stain, and I have no regrets.',
  intro: 'Brother Odo has five errands today and only a few loaves of bread. Each place lets him in only if he can <b>show</b> enough loaves, and then the visit <b>costs</b> some of them. All five are possible, but only in the right order!',
  table: '<div class="table"><p class="bag"></p><div class="trip"></div></div>',
  buttons: '<button id="undo">Go home</button>',
  warmup: 'Warm up with the eight classics 🔥',
  recipe: [['What do we take?', 'take'], ['Why is that safe?', 'safe'], ['When does it fail?', 'fail'], ['What does it cost?', 'cost']],
  bugs: [
    ['It only feels right', 'Greedy is often wrong and still passes the examples. Look for a **small counterexample** first: three numbers are often enough.'],
    ['Coins 1, 3 and 4', 'For 6, the largest coin first gives 4 + 1 + 1. But 3 + 3 is better. If a choice can **spoil something later**, use a DP.'],
    ['The wrong thing to sort by', 'If sorting by one number fails, try the **difference** or the **sum**. Swap two neighbors, and it tells you which.'],
    ['No proof', 'Two questions help: can I **swap** my choice into any best solution? Or do I reach a **lower limit** that nobody can beat?']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.errands && d.trip) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { game.trip = []; game.candles--; drawGame('.errand:enabled'); }; drawGame(); },
});
}
