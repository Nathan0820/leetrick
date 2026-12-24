{
const $ = s => document.querySelector('#app ' + s);
// ---------- the last cookie (Nim) ----------
const CANDLES = 3, rand = n => Math.floor(Math.random() * n), xor = P => P.reduce((a, b) => a ^ b, 0);
// The moves [plate, how many stay] that leave XOR 0.
const good = P => P.flatMap((p, i) => (p ^ xor(P)) < p ? [[i, p ^ xor(P)]] : []);
const NTH = ['first', 'second', 'third'];
let game;
// Deal until exactly one first move wins, and it isn't simply taking a whole plate.
function newGame() {
  let P; do P = [0, 1, 2].map(() => 1 + rand(7)); while (new Set(P).size < 3 || good(P).length !== 1 || !good(P)[0][1]);
  game = { start: P, plates: [...P], otto: null, won: null, candles: CANDLES };
}
// Otto plays perfectly if he can. If he can't, he takes one cookie and hopes.
function move(i, stay) {
  const P = game.plates; P[i] = stay; game.otto = null; if (!P.some(Boolean)) { game.won = true; return; }
  const g = good(P), full = [0, 1, 2].filter(k => P[k]), [k, s] = g.length ? g[rand(g.length)] : (k => [k, P[k] - 1])(full[rand(full.length)]);
  game.otto = [k, P[k] - s]; P[k] = s; if (!P.some(Boolean)) game.won = false;
}
const state = () => game.won === null ? '' : game.won ? 'win' : game.candles ? 'short' : 'lost';
const cookies = n => `${n} cookie${n > 1 ? 's' : ''}`;
function drawGame(focus) {
  const { start, plates, otto, candles } = game, st = state(), P = st === 'lost' ? start : plates, [gi, gs] = good(start)[0];
  $('.plates').innerHTML = P.map((n, i) => `<div class="plate">${Array.from({ length: start[i] }, (_, k) => `<button class="cookie ${st === 'lost' && i === gi && k >= gs ? 'won' : ''}" data-i="${i}" data-k="${k}" ${k < n && !st ? '' : 'disabled'} aria-label="${NTH[i]} plate: ${k < n ? `take ${cookies(n - k)}` : 'gone'}">${k < n ? '🍪' : ''}</button>`).join('')}</div>`).join('');
  $('.left').innerHTML = st === 'lost' ? `In binary: ${start.map(n => `<b>${n.toString(2).padStart(3, '0')}</b>`).join(' ')}` : `Cookies left: <b>${plates.reduce((a, b) => a + b)}</b>`;
  const told = otto ? `Otto takes <b>${cookies(otto[1])}</b> from the ${NTH[otto[0]]} plate. ` : '';
  $('#say').innerHTML = st === 'win' ? `<b>The last cookie is yours! 🍪🎉</b> ${candles === CANDLES ? 'And on the very first try.' : 'Otto is speechless.'}`
    : st === 'lost' ? `<b>The candles are gone.</b> Look at the binary numbers: the green ones were the right first move. After it, each column has an <b>even</b> number of ones, so the XOR is 0. Leave Otto like that every time, and he’s lost.`
    : st ? `${told}<b>That was the last one.</b> Set the plates again, and burn a candle.`
    : otto ? `${told}Your turn.` : 'You begin. Tap a cookie: you take it, and all the ones to the right of it.';
  $('#undo').innerHTML = `Set them again <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = st === 'win' || st === 'lost' || !otto || !candles;
  $('#undo').classList.toggle('main', st === 'short'); $('#again').classList.toggle('main', st === 'win' || st === 'lost');
  $('.plates').querySelectorAll('.cookie:enabled').forEach(b => b.onclick = () => { move(+b.dataset.i, +b.dataset.k); drawGame('.cookie:enabled'); });
  if (focus) (st === 'short' ? $('#undo') : st ? $('#again') : $(focus))?.focus();
}

BOOK({
  slug: 'bits', key: 'bit-tricks', of: 'bits', title: 'The last cookie', farewell: 'In the end, everything cancels out: my debts, my good deeds, and the cookies.',
  intro: 'Three plates of cookies, and Brother Otto. You take turns, and each time, you take <b>as many as you like from one plate</b>, but at least one. Whoever gets the <b>last cookie</b> wins. Otto hardly ever makes a mistake. But you begin!',
  table: '<div class="table"><div class="plates"></div><p class="left"></p></div>',
  buttons: '<button id="undo">Set them again</button>',
  warmup: 'Warm up with the seven classics 🔥',
  recipe: [['What do we keep?', 'track'], ['What’s the bit trick?', 'step'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Python has no 32 bits', 'Numbers can grow without limit, and `~x` is negative. Cut them off with `& 0xFFFFFFFF`.'],
    ['Shifts and plus', '`1 << i + 1` means `1 << (i + 1)`. If you’re not sure, write the **brackets**.'],
    ['& and ==', 'In Python, `x & 1 == 0` works. In Java and C++, it means `x & (1 == 0)`, so there you **need** brackets.'],
    ['Shifting negative numbers', '`-1 >> 1` is still −1, so a loop `while x` **never ends**. Cut it off first.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.start && d.plates) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { Object.assign(game, { plates: [...game.start], otto: null, won: null, candles: game.candles - 1 }); drawGame('.cookie:enabled'); }; drawGame(); },
});
}
