{
const $ = s => document.querySelector('#app ' + s);
// ---------- jam at midnight (Solving Questions With Brainpower, with ten jars) ----------
const N = 10, CANDLES = 3, rand = n => Math.floor(Math.random() * n);
// from[i] = the most spoons if you start at jar i. Calculated from the end, like in the lesson.
const from = jars => { const f = Array(N + 1).fill(0); for (let i = N - 1; i >= 0; i--) f[i] = Math.max(f[i + 1], jars[i][0] + f[Math.min(N, i + jars[i][1] + 1)]); return f; };
// What you get if you take the jars in this order of preference, as long as they fit together.
const greedy = (jars, order) => { const got = []; for (const i of order) if (got.every(j => i > j ? i > j + jars[j][1] : j > i + jars[i][1])) got.push(i); return got.reduce((s, i) => s + jars[i][0], 0); };
let game;
// Deal until there's only one best way, and the simple ideas (the next jar, the largest one, the quietest one, the best price) all fail.
function newGame() {
  let jars, f; for (;;) {
    jars = Array.from({ length: N }, () => { const r = rand(5); return [Math.max(1, r * 2 + rand(5)), r]; }); f = from(jars);
    const ways = Array(N + 1).fill(1); for (let i = N - 1; i >= 0; i--) { const e = Math.min(N, i + jars[i][1] + 1), t = jars[i][0] + f[e]; ways[i] = (f[i + 1] === f[i] ? ways[i + 1] : 0) + (t === f[i] ? ways[e] : 0); }
    const ids = jars.map((_, i) => i), by = k => [...ids].sort((a, b) => k(jars[b]) - k(jars[a]) || a - b), tries = [ids, by(j => j[0]), by(j => -j[1]), by(j => j[0] / (j[1] + 1))];
    if (ways[0] === 1 && best(jars, f).length >= 3 && tries.every(o => greedy(jars, o) < f[0]) && jars.every(j => j[0] < 13)) break;
  }
  game = { jars, need: f[0], got: [], candles: CANDLES };
}
function best(jars, f) { const way = []; for (let i = 0; i < N;) if (f[i] === f[i + 1]) i++; else { way.push(i); i += jars[i][1] + 1; } return way; }
const sum = () => game.got.reduce((s, i) => s + game.jars[i][0], 0);
const next = () => game.got.length ? game.got.at(-1) + game.jars[game.got.at(-1)][1] + 1 : 0;
const state = () => sum() >= game.need ? 'win' : next() < N ? '' : game.candles ? 'short' : 'lost';
function drawGame(focus) {
  const { jars, need, got, candles } = game, st = state(), at = next(), show = st === 'lost' ? best(jars, from(jars)) : [];
  $('.shelf').innerHTML = jars.map(([p, r], i) => {
    const has = got.includes(i), sleep = !has && i < at && got.some(j => i > j && i <= j + jars[j][1]), can = !st && i >= at;
    return `<button class="jar ${show.includes(i) || st === 'win' && has ? 'won' : has ? 'got' : sleep ? 'asleep' : i < at ? 'past' : ''} ${can ? 'can' : ''}" data-i="${i}" ${can ? '' : 'disabled'} aria-label="Jar ${i + 1}: ${p} spoons, then hide for ${r}${has ? ', taken' : ''}"><span>${has ? '😋' : sleep ? '🫣' : '🍯'}</span><b>${p}</b><small>${r ? `hide ${r}` : 'quiet'}</small></button>`;
  }).join('');
  $('.left').innerHTML = `Spoons of jam: <b>${sum()}</b> of ${need}`;
  $('#say').innerHTML = st === 'win' ? `<b>Every possible spoon! 🍯🎉</b> ${candles === CANDLES ? 'And on the very first night.' : 'It’s good that nobody counts the candles.'}`
    : st === 'lost' ? '<b>The candles are gone.</b> The green jars were the best way. You find it if you start at the last jar and go back.'
    : st ? `<b>Only ${sum()} spoons.</b> The shelf ends here, and there was more to get. Go back, and burn a candle.`
    : got.length ? `Go on from jar ${at + 1}. You may also walk past some jars.` : `Tap the jars from left to right. The best way gives exactly <b>${need} spoons</b>.`;
  $('#undo').innerHTML = `Back to the first jar <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = st === 'win' || st === 'lost' || !got.length || !candles;
  $('#undo').classList.toggle('main', st === 'short'); $('#again').classList.toggle('main', st === 'win' || st === 'lost');
  $('.shelf').querySelectorAll('.jar:enabled').forEach(b => b.onclick = () => { game.got.push(+b.dataset.i); drawGame('.jar:enabled'); });
  if (focus) (st === 'short' ? $('#undo') : st ? $('#again') : $(focus))?.focus();
}

BOOK({
  slug: 'dp-1', key: 'dp1-tricks', of: '1-D DP', title: 'Midnight jam', farewell: 'I wrote each page only once, and remembered it. That’s the whole trick.',
  intro: 'It’s midnight, and there are ten jars in the cellar. The number is how many <b>spoons of jam</b> you get. But each jar makes a noise. Then the cook comes down, and you must <b>hide</b> while you pass the next few jars. Can you get as much as possible?',
  table: '<div class="table"><div class="shelf"></div><p class="left"></p></div>',
  buttons: '<button id="undo">Back to the first jar</button>',
  warmup: 'Warm up with the twelve classics 🔥',
  recipe: [['What do we store?', 'state'], ['How do we get it?', 'step'], ['Why is that enough?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['No sentence for dp[i]', 'Before you write any code, say in **one sentence** what `dp[i]` means. “Ends at i” and “up to i” are two different things.'],
    ['The wrong first value', 'For counting, the empty way is **1**. For a minimum, everything starts with ∞, and only the beginning is 0.'],
    ['One place too far', 'With n + 1 cells, number i is at `nums[i − 1]`. Check it by hand with the **first two** cells.'],
    ['The answer isn’t at the end', 'If `dp[i]` means “ends at i”, the best one can be anywhere. Then return the **maximum of all**.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.jars && d.got) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { game.got = []; game.candles--; drawGame('.jar:enabled'); }; drawGame(); },
});
}
