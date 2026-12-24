{
const $ = s => document.querySelector('#app ' + s);
// ---------- the messenger with one hammer (Shortest Path in a Grid with Obstacles Elimination, 6 × 6, k = 1) ----------
const N = 6, CANDLES = 3, rand = n => Math.floor(Math.random() * n), GOAL = N * N - 1;
const near = i => [i + N, i - N, i % N < N - 1 ? i + 1 : -1, i % N ? i - 1 : -1].filter(j => j >= 0 && j < N * N);
// Steps from one cell to all others without a hammer. Walls get a number, too, but nobody goes on from there.
const steps = (wall, from) => { const d = Array(N * N).fill(Infinity); d[from] = 0; for (const q = [from]; q.length;) { const i = q.shift(); if (wall[i]) continue; for (const j of near(i)) if (d[j] === Infinity) { d[j] = d[i] + 1; q.push(j); } } return d; };
// The reachable wall that's closest to the castle on the map. It looks good, so it must be a wrong one.
const close = (a, wall) => a.map((s, i) => [10 - Math.floor(i / N) - i % N, i]).filter(([, i]) => wall[i] && a[i] < Infinity).sort((x, y) => x[0] - y[0])[0][1];
let game;
// Deal until there's exactly one right wall for the hammer, a wrong one comes up early, and it isn't a straight way.
function newGame() {
  let wall, need, right; for (;;) {
    wall = Array.from({ length: N * N }, () => Math.random() < .4 ? 1 : 0); wall[0] = wall[GOAL] = 0;
    const a = steps(wall, 0), b = steps(wall, GOAL), cost = wall.map((w, i) => w ? a[i] + b[i] : Infinity);
    need = Math.min(...cost); right = cost.indexOf(need);
    if (need >= 12 && need < 19 && a[GOAL] > need && cost.filter(c => c === need).length === 1 && a.filter((s, i) => wall[i] && s < Infinity).length > 5 && a.some((s, i) => wall[i] && s <= 3 && i !== right) && close(a, wall) !== right) break;
  }
  game = { wall, need, right, way: [0], broke: -1, candles: CANDLES };
}
const tired = () => game.way.length > game.need;
const state = () => game.way.at(-1) === GOAL ? 'win' : !tired() ? '' : game.candles ? 'tired' : 'lost';
// The best way, to show at the end.
function best() {
  const { wall, right } = game, w = wall.map((x, i) => i === right ? 0 : x), b = steps(w, GOAL), way = [0]; while (way.at(-1) !== GOAL) way.push(near(way.at(-1)).find(j => !w[j] && b[j] === b[way.at(-1)] - 1)); return way;
}
function drawGame(focus) {
  const { wall, need, way, broke, candles } = game, st = state(), me = way.at(-1), left = need - way.length + 1, show = st === 'lost' ? best() : [];
  $('.maze').innerHTML = wall.map((w, i) => {
    const solid = w && i !== broke, can = !st && near(me).includes(i) && (!solid || broke < 0);
    return `<button class="tile ${solid ? 'solid' : ''} ${show.includes(i) || st === 'win' && way.includes(i) ? 'won' : way.includes(i) ? 'been' : ''} ${can ? 'can' : ''}" data-i="${i}" ${can ? '' : 'disabled'} aria-label="Row ${Math.floor(i / N) + 1}, column ${i % N + 1}${i === me ? ', the messenger' : ''}${i === GOAL ? ', the castle' : ''}${solid ? ', a wall' : ''}">${i === me ? '🏃' : i === GOAL ? '🏰' : solid ? '🧱' : i === broke ? '💥' : ''}</button>`;
  }).join('');
  $('.left').innerHTML = `Steps left: <b>${left}</b> <span>${broke < 0 ? '🔨 one hammer' : '💨 no hammer'}</span>`;
  $('#say').innerHTML = st === 'win' ? `<b>The letter is at the castle! 🏰🎉</b> ${candles === CANDLES ? 'And on the very first try.' : 'The hammer had to wait for the right wall.'}`
    : st === 'lost' ? '<b>It’s dark, and the letter is late.</b> The green way shows the only good wall for the hammer. All the others are too early, too late, or too far away.'
    : st ? '<b>The gate closes!</b> No steps left. Go back to the start, and burn a candle.'
    : way.length === 1 ? `The gate closes after <b>${need} steps</b>. Tap a cell next to the messenger. A wall is fine, too, but only <b>once</b>.`
    : broke >= 0 ? 'The hammer is broken. From now on, walls are walls.' : 'You still have the hammer. Which wall is worth it?';
  $('#undo').innerHTML = `Back to the start <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = st === 'win' || st === 'lost' || way.length === 1 || !candles;
  $('#undo').classList.toggle('main', st === 'tired'); $('#again').classList.toggle('main', st === 'win' || st === 'lost');
  $('.maze').querySelectorAll('.tile:enabled').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (game.wall[i] && i !== game.broke) game.broke = i; game.way.push(i); drawGame('.tile:enabled'); });
  if (focus) (st === 'tired' ? $('#undo') : st ? $('#again') : $(focus))?.focus();
}

BOOK({
  slug: 'graphs', key: 'gph-tricks', of: 'graphs', title: 'Only one hammer', farewell: 'I connected all the words on this page. It was a tree, until the cat came.',
  intro: 'A letter must get to the castle before the gate closes, and there are only just enough steps. The messenger has <b>one hammer</b>, and it breaks after one wall. If the way is too long, he may start again. But each time, a <b>candle</b> burns down.',
  table: '<div class="table"><div class="maze"></div><p class="left"></p></div>',
  buttons: '<button id="undo">Back to the start</button>',
  warmup: 'Warm up with the thirteen classics 🔥',
  recipe: [['What’s a node?', 'node'], ['What’s an edge?', 'edge'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Marked too late', 'In a normal BFS, mark a node when you put it **into** the queue. If you wait until it comes out, it’s in there many times.'],
    ['Too deep for Python', 'A recursive DFS stops at about 1,000 calls. For a big grid, use your own **stack**.'],
    ['Only one start', 'The graph may have several parts. So start from **every** node that you haven’t visited yet.'],
    ['Back to the parent', 'Without directions, each edge leads back to where you came from. That’s **not** a cycle, so leave out the parent.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.wall && d.way) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { game.way = [0]; game.broke = -1; game.candles--; drawGame('.tile:enabled'); }; drawGame(); },
});
}
