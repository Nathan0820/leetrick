{
const $ = s => document.querySelector('#app ' + s);
// ---------- every bridge once (an Euler walk) ----------
const CANDLES = 2, rand = n => Math.floor(Math.random() * n);
const TOWN = [['🥖', 'bakery', 38, 52], ['⛪', 'church', 132, 32], ['🌾', 'mill', 226, 52], ['⚓', 'harbor', 38, 190], ['🏰', 'castle', 132, 122], ['🧺', 'market', 226, 190], ['🍺', 'inn', 132, 212]];
const POOL = [[0, 1], [1, 2], [0, 3], [2, 5], [3, 6], [5, 6], [0, 4], [1, 4], [2, 4], [3, 4], [4, 5], [4, 6]];
const odd = B => TOWN.map((_, i) => i).filter(i => B.filter(b => b.includes(i)).length % 2);
const out = (B, used, at) => B.map((_, i) => i).filter(i => !used.includes(i) && B[i].includes(at));
const over = (b, at) => b[0] === at ? b[1] : b[0];
// How likely is it that somebody who walks at random from here crosses every bridge?
const luck = (B, at, used = []) => { if (used.length === B.length) return 1; const c = out(B, used, at); return c.length ? c.reduce((s, i) => s + luck(B, over(B[i], at), [...used, i]), 0) / c.length : 0; };
// Some walk over every bridge, as a list of bridges.
const solve = (B, at, used = []) => { if (used.length === B.length) return used; for (const i of out(B, used, at)) { const w = solve(B, over(B[i], at), [...used, i]); if (w) return w; } return null; };
let game;
// Deal ten bridges with exactly two odd places. Even from the right start, a random walk can get stuck.
function newGame() {
  for (;;) {
    const B = [...POOL]; while (B.length > 10) B.splice(rand(B.length), 1); const o = odd(B);
    if (o.length === 2 && TOWN.every((_, i) => B.some(b => b.includes(i))) && solve(B, o[0]) && luck(B, o[0]) < .75 && luck(B, o[1]) < .75) { game = { bridges: B, start: -1, walk: [], candles: CANDLES }; return; }
  }
}
const at = () => game.walk.reduce((p, i) => over(game.bridges[i], p), game.start);
const state = () => game.walk.length === game.bridges.length ? 'win' : game.start < 0 || out(game.bridges, game.walk, at()).length ? '' : game.candles ? 'stuck' : 'lost';
function drawGame(focus) {
  const { bridges: B, start, walk, candles } = game, st = state(), me = start < 0 ? -1 : at(), o = odd(B), can = st ? [] : start < 0 ? TOWN.map((_, i) => i) : out(B, walk, me).map(i => over(B[i], me));
  const show = st === 'lost' ? solve(B, o[0]) : st === 'win' ? walk : [];
  $('.town').innerHTML = `<svg viewBox="0 0 264 244" aria-hidden="true">${B.map(([a, b], i) => `<path class="${st === 'lost' || st === 'win' ? 'won' : walk.includes(i) ? 'used' : ''}" d="M${TOWN[a][2]} ${TOWN[a][3]}L${TOWN[b][2]} ${TOWN[b][3]}"/>`).join('')}</svg>`
    + show.map((i, k) => { const [a, b] = B[i].map(x => TOWN[x]); return `<b style="left:${(a[2] + b[2]) / 2}px;top:${(a[3] + b[3]) / 2}px">${k + 1}</b>`; }).join('')
    + TOWN.map(([e, name, x, y], i) => `<button class="place ${i === me && st !== 'lost' ? 'me' : ''} ${st === 'lost' && o.includes(i) ? 'won' : ''} ${can.includes(i) ? 'can' : ''}" style="left:${x}px;top:${y}px" data-i="${i}" ${can.includes(i) ? '' : 'disabled'} aria-label="The ${name}${i === me ? ', you’re here' : ''}. Bridges left to the ${B.filter((b, k) => !walk.includes(k) && b.includes(i)).map(b => TOWN[over(b, i)][1]).join(', ') || 'nobody'}">${e}</button>`).join('');
  $('.left').innerHTML = `Bridges: <b>${walk.length}</b> of ${B.length}`;
  $('#say').innerHTML = st === 'win' ? `<b>Every bridge, and none of them twice! 🌉🎉</b> ${candles === CANDLES ? 'And on the very first try.' : 'The town can sleep.'}`
    : st === 'lost' ? `<b>The candles are gone.</b> Count the bridges of each place: only the ${TOWN[o[0]][1]} and the ${TOWN[o[1]][1]} have an <b>odd</b> number. You must start at one of them, and you end at the other.`
    : st ? `<b>You’re stuck at the ${TOWN[me][1]}.</b> ${B.length - walk.length === 1 ? 'One bridge is' : `${B.length - walk.length} bridges are`} still dark. Start again, and burn a candle.`
    : start < 0 ? 'Where do you want to start? Tap a place. There’s always a way.' : walk.length ? 'Which bridge is next?' : `You start at the ${TOWN[me][1]}. Where to?`;
  $('#undo').innerHTML = `Start again <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = st === 'win' || st === 'lost' || start < 0 || !candles;
  $('#undo').classList.toggle('main', st === 'stuck'); $('#again').classList.toggle('main', st === 'win' || st === 'lost');
  $('.town').querySelectorAll('.place:enabled').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (start < 0) game.start = i; else walk.push(out(B, walk, me).find(k => over(B[k], me) === i)); drawGame('.place:enabled'); });
  if (focus) (st === 'stuck' ? $('#undo') : st ? $('#again') : $(focus))?.focus();
}

BOOK({
  slug: 'advanced-graphs', key: 'adv-tricks', of: 'graphs, part two', title: 'Every bridge once', farewell: 'I walked over every bridge exactly once. Now I’m on the wrong side of the river.',
  intro: 'You’re the night watch. Every evening, you must light the lamps on <b>all the bridges</b>. But they’re old, and each one holds you only <b>once</b> per night. Where do you start, and which way do you go?',
  table: '<div class="table"><div class="town"></div><p class="left"></p></div>',
  buttons: '<button id="undo">Start again</button>',
  warmup: 'Warm up with the six classics 🔥',
  recipe: [['What do we store?', 'track'], ['What’s one step?', 'step'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Old entries in the heap', 'A node can be in the heap several times. Skip it if its value is **out of date**, or it gets slow.'],
    ['Finished too early', 'In Dijkstra, a node is final when it comes **out** of the heap, and not when you put it in.'],
    ['Negative roads', 'Then Dijkstra gives **wrong answers**. Take Bellman–Ford or Floyd–Warshall.'],
    ['The stopover on the inside', 'In Floyd–Warshall, `k` is the **outermost** loop. With `k` inside, many ways are missing.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.bridges && d.walk) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { game.walk = []; game.start = -1; game.candles--; drawGame('.place:enabled'); }; drawGame(); },
});
}
