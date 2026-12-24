{
const $ = s => document.querySelector('#app ' + s);
// ---------- one bed, eight guests (Non-overlapping Intervals, turned around) ----------
const N = 8, NIGHTS = 12, CANDLES = 3, rand = n => Math.floor(Math.random() * n), FACES = [...'🐻🦊🐰🐺🦉🐸🐱🐷'];
const clash = (a, b) => a[0] < b[1] && b[0] < a[1];
// Take the guests in this order, whenever the bed is still free.
const take = (guests, order) => order.reduce((got, i) => got.every(j => !clash(guests[i], guests[j])) ? [...got, i] : got, []);
const by = (guests, key) => guests.map((_, i) => i).sort((a, b) => key(guests[a]) - key(guests[b]) || a - b);
const best = guests => take(guests, by(guests, g => g[1]));
let game;
// Is there only one way to take that many?
const only = (guests, need) => { let n = 0; for (let m = 0; m < 1 << N; m++) { const s = guests.filter((_, i) => m >> i & 1); if (s.length === need && s.every((a, i) => s.slice(i + 1).every(b => !clash(a, b)))) n++; } return n === 1; };
// Deal until there's only one best way, and the simple ideas (whoever comes first, the shortest stay) both fail.
function newGame() {
  let guests, need; for (;;) {
    guests = Array.from({ length: N }, () => { const n = 1 + rand(5), a = rand(NIGHTS - n + 1); return [a, a + n]; }); need = best(guests).length;
    if (need >= 4 && new Set(guests.map(String)).size === N && [g => g[0], g => g[1] - g[0]].every(k => take(guests, by(guests, k)).length < need) && only(guests, need)) break;
  }
  game = { guests, need, got: [], candles: CANDLES };
}
const free = i => !game.got.includes(i) && game.got.every(j => !clash(game.guests[i], game.guests[j]));
const state = () => game.got.length >= game.need ? 'win' : game.guests.some((_, i) => free(i)) ? '' : game.candles ? 'short' : 'lost';
function drawGame(focus) {
  const { guests, need, got, candles } = game, st = state(), show = st === 'lost' ? best(guests) : [];
  $('.inn').innerHTML = guests.map(([a, b], i) => {
    const has = got.includes(i), can = !st && free(i);
    return `<button class="guest ${show.includes(i) || st === 'win' && has ? 'won' : has ? 'got' : can ? 'can' : 'full'}" data-i="${i}" ${can ? '' : 'disabled'} aria-label="Guest ${i + 1}: night ${a + 1}${b > a + 1 ? ` to ${b}` : ''}${has ? ', has the bed' : can ? '' : ', the bed is taken'}"><span style="grid-column:${a + 1}/${b + 1}">${has ? '😴' : FACES[i]}</span></button>`;
  }).join('') + `<div class="days" aria-hidden="true">${Array.from({ length: NIGHTS }, (_, i) => `<span>${i + 1}</span>`).join('')}</div>`;
  $('.left').innerHTML = `Guests in the bed: <b>${got.length}</b> of ${need}`;
  $('#say').innerHTML = st === 'win' ? `<b>Nobody could host more! 🛏️🎉</b> ${candles === CANDLES ? 'And on the very first try.' : 'The bed has never been this warm.'}`
    : st === 'lost' ? '<b>The candles are gone.</b> The green guests would have fit. Always take the one who <b>leaves first</b>, and then the next one who fits.'
    : st ? `<b>The bed is full, with only ${got.length} ${got.length === 1 ? 'guest' : 'guests'}.</b> ${need} are possible. Start again, and burn a candle.`
    : got.length ? 'Whoever would overlap has to go. Who’s next?' : `Tap the guests who get the bed. It’s possible to take <b>${need}</b> of them.`;
  $('#undo').innerHTML = `Empty the bed <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = st === 'win' || st === 'lost' || !got.length || !candles;
  $('#undo').classList.toggle('main', st === 'short'); $('#again').classList.toggle('main', st === 'win' || st === 'lost');
  $('.inn').querySelectorAll('.guest:enabled').forEach(b => b.onclick = () => { game.got.push(+b.dataset.i); drawGame('.guest:enabled'); });
  if (focus) (st === 'short' ? $('#undo') : st ? $('#again') : $(focus))?.focus();
}

BOOK({
  slug: 'intervals', key: 'iv-tricks', of: 'intervals', title: 'One bed only', farewell: 'I began this page at nine and ended it at ten. Nothing overlapped, except for the cat.',
  intro: 'Eight guests are at the door, but the monastery has only <b>one bed</b>. Each bar shows from which night to which night a guest wants to stay. Two of them never share the bed. Let in as many as possible!',
  table: '<div class="table"><div class="inn"></div><p class="left"></p></div>',
  buttons: '<button id="undo">Empty the bed</button>',
  warmup: 'Warm up with the six classics 🔥',
  recipe: [['What do we sort by?', 'sort'], ['What do we remember?', 'keep'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Does the end belong to it?', 'Ask this first! For days, [1, 3] and [3, 5] **overlap**. For times, usually not. It decides between `<` and `<=`.'],
    ['Only the last end', 'A long interval can swallow a short one. So always remember the **largest** end, and not the last one.'],
    ['The wrong sort', 'To merge or cover: sort by **start**. To choose as many as possible: sort by **end**.'],
    ['The list grows with the numbers', 'If the times go up to 10⁹, don’t make a list of that size. Use only the **edges**: a dictionary, or a sorted list.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.guests && d.got) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { game.got = []; game.candles--; drawGame('.guest:enabled'); }; drawGame(); },
});
}
