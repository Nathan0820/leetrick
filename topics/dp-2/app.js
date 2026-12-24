{
const $ = s => document.querySelector('#app ' + s);
// ---------- mushrooms before Mass (Minimum Path Sum, turned around) ----------
const N = 5, CANDLES = 3, rand = n => Math.floor(Math.random() * n), END = N * N - 1;
const next = i => [i % N < N - 1 ? i + 1 : -1, i + N <= END ? i + N : -1].filter(j => j > 0);
const back = i => [i % N ? i - 1 : -1, i - N].filter(j => j >= 0);
const sum = (field, path) => path.reduce((s, i) => s + field[i], 0);
// The best sum from each cell to the church, from the back, and how many ways reach it.
function solve(field) {
  const best = [], ways = [];
  for (let i = END; i >= 0; i--) { const n = next(i), top = n.length ? Math.max(...n.map(j => best[j])) : 0; best[i] = field[i] + top; ways[i] = n.length ? n.filter(j => best[j] === top).reduce((s, j) => s + ways[j], 0) : 1; }
  return { best, ways: ways[0] };
}
const follow = (from, step, value) => { const path = [from]; for (;;) { const n = step(path.at(-1)); if (!n.length) return path; path.push(n.reduce((a, b) => value(b) > value(a) ? b : a)); } };
let game;
// Deal until always taking the larger neighbor fails, from both ends.
function newGame() {
  let field, best; for (;;) {
    field = Array.from({ length: N * N }, (_, i) => i && i < END ? 1 + rand(9) : 0); const s = solve(field); best = s.best[0];
    if (s.ways <= 2 && [follow(0, next, j => field[j]), follow(END, back, j => field[j])].every(p => sum(field, p) < best)) break;
  }
  game = { field, best, path: [0], candles: CANDLES };
}
const state = () => game.path.at(-1) !== END ? '' : sum(game.field, game.path) === game.best ? 'win' : game.candles ? 'short' : 'lost';
function drawGame(focus) {
  const { field, best, path, candles } = game, st = state(), got = sum(field, path), can = st ? [] : next(path.at(-1)), table = solve(field).best;
  const show = st === 'lost' ? follow(0, next, j => table[j]) : st === 'win' ? path : [];
  $('.wood').innerHTML = field.map((v, i) => `<button class="spot ${show.includes(i) ? 'won' : path.includes(i) ? 'got' : can.includes(i) ? 'can' : ''}" data-i="${i}" ${can.includes(i) ? '' : 'disabled'} aria-label="Row ${Math.floor(i / N) + 1}, column ${i % N + 1}: ${i === END ? 'the church' : i ? `${v} mushrooms` : 'the gate'}${path.includes(i) ? ', visited' : ''}">${i === END ? '⛪' : i ? `<span>🍄</span><b>${v}</b>` : '🚪'}</button>`).join('');
  $('.left').innerHTML = `Mushrooms: <b>${got}</b> of ${best}`;
  $('#say').innerHTML = st === 'win' ? `<b>Nobody could find more! 🍄🎉</b> ${candles === CANDLES ? 'And on the very first try.' : 'The soup is saved.'}`
    : st === 'lost' ? '<b>The candles are gone.</b> The green way is the best one. Start at the <b>church</b>: write into each field how much you can still get from there.'
    : st ? `<b>You’re at the church with only ${got}.</b> ${best} are possible. Go back to the gate, and burn a candle.`
    : path.length > 1 ? 'Right or down?' : `Go from the gate to the church, only right or down. There’s a way with <b>${best}</b> mushrooms.`;
  $('#undo').innerHTML = `Back to the gate <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = st === 'win' || st === 'lost' || path.length < 2 || !candles;
  $('#undo').classList.toggle('main', st === 'short'); $('#again').classList.toggle('main', st === 'win' || st === 'lost');
  $('.wood').querySelectorAll('.spot:enabled').forEach(b => b.onclick = () => { game.path.push(+b.dataset.i); drawGame('.spot:enabled'); });
  if (focus) (st === 'short' ? $('#undo') : st ? $('#again') : $(focus))?.focus();
}

BOOK({
  slug: 'dp-2', key: 'dp2-tricks', of: '2-D DP', title: 'Mushrooms before Mass', farewell: 'I filled every field of this table by hand. The bottom right corner says: go to bed.',
  intro: 'The bell rings for Mass, but the wood is full of <b>mushrooms</b>. You walk from the gate to the church, and there’s only time to go <b>right or down</b>. Each number is how many mushrooms you find there. Can you bring as many as possible?',
  table: '<div class="table"><div class="wood"></div><p class="left"></p></div>',
  buttons: '<button id="undo">Back to the gate</button>',
  warmup: 'Warm up with the eleven classics 🔥',
  recipe: [['What do we store?', 'state'], ['How do we get it?', 'step'], ['Why is that enough?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['[[0] * n] * m', 'That’s m times **the same row**! If you change one, all of them change. Write `[[0] * n for _ in range(m)]`.'],
    ['The wrong order', 'Before you write the loops, draw one arrow: **which cells** do I need? They must be ready before me.'],
    ['One row, but overwritten', 'If you save memory with a single row, the **diagonal** is gone. Keep it in a variable, or go from the back.'],
    ['Too many numbers in the state', 'Ask for each one: does the future really need it? Often you can **calculate** one from the others, like column = t − row.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.field && d.path) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { game.path = [0]; game.candles--; drawGame('.spot:enabled'); }; drawGame(); },
});
}
