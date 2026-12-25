{
const $ = s => document.querySelector('#app ' + s);
// ---------- the abbot's tax (the taxman game) ----------
const CANDLES = 3, SIZES = [9, 10, 12, 13, 15], rand = n => Math.floor(Math.random() * n), sum = A => A.reduce((a, b) => a + b, 0);
const range = n => Array.from({ length: n }, (_, i) => i + 1), join = A => A.length > 1 ? `${A.slice(0, -1).join(', ')} and ${A.at(-1)}` : `${A[0]}`;
// The divisors of v that are still on the table. Without one, v can't be taken.
const dues = (v, left) => left.filter(d => d < v && v % d === 0);
const after = (v, left) => left.filter(x => x !== v && v % x);
// The most you can get from these coins, and the order in which to take them.
function best(left, memo = new Map()) {
  const key = left.join(); if (memo.has(key)) return memo.get(key);
  let top = [0, []]; for (const v of left) if (dues(v, left).length) { const [s, order] = best(after(v, left), memo); if (s + v > top[0]) top = [s + v, [v, ...order]]; }
  memo.set(key, top); return top;
}
let game;
const reset = () => Object.assign(game, { mine: [], tax: [], last: null });
function newGame() { const n = SIZES[rand(SIZES.length)]; if (game && n === game.n) return newGame(); game = { n, candles: CANDLES }; reset(); }
const rest = () => range(game.n).filter(v => !game.mine.includes(v) && !game.tax.includes(v));
function take(v) {
  const left = rest(), pay = dues(v, left); game.mine.push(v); game.tax.push(...pay); game.last = [v, pay, []];
  const now = rest(); if (!now.some(x => dues(x, now).length)) { game.tax.push(...now); game.last[2] = now; }
}
const state = () => rest().length ? '' : sum(game.mine) > sum(game.tax) ? 'win' : game.candles ? 'short' : 'lost';
function drawGame(focus) {
  const { n, mine, tax, last, candles } = game, st = state(), left = rest(), [top, order] = st === 'lost' || st === 'win' ? best(range(n)) : [];
  $('.coins').innerHTML = range(n).map(v => { const k = dues(v, left).length, own = mine.includes(v), his = tax.includes(v), i = st === 'lost' ? order.indexOf(v) : -1;
    return `<button class="coin ${st === 'lost' ? i < 0 ? 'tax' : 'mine' : own ? 'mine' : his ? 'tax' : k ? '' : 'poor'}" data-v="${v}" ${k && !st ? '' : 'disabled'} aria-label="${v}: ${own ? 'yours' : his ? 'the abbot’s' : k ? 'take it' : 'can’t be taken'}">${v}${i >= 0 ? `<small>${i + 1}.</small>` : ''}</button>`; }).join('');
  $('.left').innerHTML = `You: <b>${sum(mine)}</b> · The abbot: <b>${sum(tax)}</b>`;
  const told = last ? `You take the <b>${last[0]}</b>, and the abbot takes ${join(last[1].map(x => `<b>${x}</b>`))}. ` : '', end = last?.[2].length ? `Nothing else can be taken, so he also gets ${join(last[2])}. ` : '';
  $('#say').innerHTML = st === 'win' ? `${told}${end}<b>You have more than the abbot! 🪙🎉</b> ${sum(mine) === top ? 'And more than that isn’t possible.' : `The most possible here is ${top}.`}`
    : st === 'lost' ? `<b>The candles are gone.</b> This was the best order, for ${top} coins. Begin with the <b>largest prime</b>: it only costs you the 1. After that, always ask how many divisors a number still has. The fewer the abbot gets, the better.`
    : st ? `${told}${end}<b>That’s not more than half.</b> Start over, and burn a candle.`
    : last ? `${told}Your turn.` : 'Tap a number. You get as many coins as it says, and the abbot gets all of its divisors.';
  $('#undo').innerHTML = `Start over <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = st === 'win' || st === 'lost' || !last || !candles;
  $('#undo').classList.toggle('main', st === 'short'); $('#again').classList.toggle('main', st === 'win' || st === 'lost');
  $('.coins').querySelectorAll('.coin:enabled').forEach(b => b.onclick = () => { take(+b.dataset.v); drawGame('.coin:enabled'); });
  if (focus) (st === 'short' ? $('#undo') : st ? $('#again') : $(focus))?.focus();
}

BOOK({
  slug: 'math', key: 'math-tricks', of: 'math', title: 'The abbot’s tax', farewell: 'Here ends the last chapter. I’ve counted everything twice, and it’s right at least once.',
  intro: 'On the table are bags with 1, 2, 3, … coins. Take a bag, and it’s yours. But the abbot gets <b>all of its divisors</b> that are still there. If there’s none left for him, you <b>can’t take the bag</b>. At the end, he gets the rest. Try to get <b>more than the abbot</b>!',
  table: '<div class="table"><div class="coins"></div><p class="left"></p></div>',
  buttons: '<button id="undo">Start over</button>',
  warmup: 'Warm up with the eight classics 🔥',
  recipe: [['What do we keep?', 'track'], ['What’s the calculation?', 'step'], ['Why is it right?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Roots are rounded', '`int(sqrt(n))` can be wrong for large n. Use `isqrt(n)`, or test `p * p <= n`.'],
    ['Negative remainders', 'In Python, `-7 % 5` is 3. In Java and C++ it’s −2, so there you write `((x % m) + m) % m`.'],
    ['Comparing fractions', '`0.1 + 0.2 == 0.3` is **false**. Stay with whole numbers: multiply crosswise, or divide by the gcd.'],
    ['Mod comes too late', 'Take the remainder after **each** multiplication. In Java and C++, use `long` for the product.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.n && d.mine && d.tax) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { reset(); game.candles--; drawGame('.coin:enabled'); }; drawGame(); },
});
}
