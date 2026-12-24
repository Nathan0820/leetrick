{
const $ = s => document.querySelector('#app ' + s);
// ---------- the apple game (House Robber III on a full tree with 7 nodes) ----------
const UP = [-1, 0, 0, 1, 1, 2, 2], X = [50, 25, 75, 10, 40, 60, 90], Y = [32, 116, 116, 204, 204, 204, 204], rand = n => Math.floor(Math.random() * n);
const joined = (a, b) => UP[a] === b || UP[b] === a, sum = (v, set) => set.reduce((s, i) => s + v[i], 0);
// All 128 choices are few enough to simply try them.
const best = v => { let top = []; for (let m = 0; m < 128; m++) { const set = v.map((_, i) => i).filter(i => m >> i & 1); if (set.every(a => set.every(b => !joined(a, b))) && sum(v, set) > sum(v, top)) top = set; } return top; };
const greedy = v => v.map((_, i) => i).sort((a, b) => v[b] - v[a]).reduce((set, i) => set.some(j => joined(i, j)) ? set : [...set, i], []);
let game;
// Deal until taking the largest apple first is not the best way.
function newGame() { let v; do v = UP.map(() => 1 + rand(9)); while (sum(v, greedy(v)) >= sum(v, best(v)) || v.every((x, i) => i < 3 || best(v).includes(i))); game = { v, pick: [], over: false }; }
function drawGame() {
  const { v, pick, over } = game, top = over ? best(v) : [], got = sum(v, pick), was = document.activeElement?.dataset?.i;
  $('.orchard').innerHTML = `<svg viewBox="0 0 100 236" preserveAspectRatio="none" aria-hidden="true">${UP.map((p, i) => p < 0 ? '' : `<path d="M${X[p]} ${Y[p]}Q${X[i]} ${Y[p] + 14} ${X[i]} ${Y[i]}"/>`).join('')}</svg>`
    + v.map((x, i) => { const on = pick.includes(i), shaky = !on && pick.some(j => joined(i, j)); return `<button class="apple ${on ? 'picked' : shaky ? 'shaky' : ''} ${top.includes(i) ? 'best' : ''}" data-i="${i}" style="left:${X[i]}%;top:${Y[i]}px" ${over || shaky ? 'disabled' : ''} aria-pressed="${on}" aria-label="Apple worth ${x}">${x}</button>`; }).join('');
  $('#say').innerHTML = over === 'win' ? `<b>${got} coins, and nobody could do better! 🍎🎉</b> At every fork, there were two answers: the best <b>with</b> this apple, and the best <b>without</b> it. That’s the first trick below.`
    : over ? `<b>You got ${got} coins, but ${sum(v, top)} were possible.</b> The best apples are green now. A big one isn’t worth it if it costs you its neighbors.`
    : pick.length ? `Your basket is worth <b>${got}</b>. ${pick.length > 1 ? 'Tap an apple again to put it back.' : 'The gray ones are too close now.'}` : 'Tap the apples you want.';
  $('.orchard').querySelectorAll('.apple:enabled').forEach(b => b.onclick = () => { const i = +b.dataset.i; game.pick = pick.includes(i) ? pick.filter(j => j !== i) : [...pick, i]; drawGame(); });
  $('#done').disabled = !!over || !pick.length; $('#again').classList.toggle('main', !!over);
  if (was !== undefined) $(`.apple[data-i="${was}"]`)?.focus();
}

BOOK({
  slug: 'trees', key: 'tr-tricks', of: 'the tree', title: 'The abbot’s apple tree', farewell: 'I climbed down again, and nobody saw me.',
  intro: 'The abbot sells his apples, and the numbers are the prices. Fill your basket with the <b>most valuable</b> ones. But if you take two that are <b>joined by a branch</b>, it shakes and wakes him up.',
  table: '<div class="table"><div class="orchard"></div></div>',
  buttons: '<button id="done" style="background:var(--t)">That’s my basket 🧺</button>',
  warmup: 'Warm up with the fifteen classics 🔥',
  recipe: [['What does each call send up?', 'up'], ['What does it pass down?', 'down'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['The empty tree', 'Decide first what `None` should return: 0, −1, ∞, or something else. Half of all tree bugs are a wrong answer for nothing.'],
    ['Two different numbers', 'What you **return** to the parent and what you **record** as the answer are often not the same. A path can bend for the record, but not for the parent.'],
    ['Only looking at the children', 'In a search tree, a node must fit **all** its ancestors. Comparing it with its parent isn’t enough.'],
    ['The one-sided leaf', 'A node with one child isn’t a leaf. For the shortest path to a leaf, `min(left, right)` gives you a 0 that doesn’t exist.']],
  jump: 'Next node ⏭',
  game: () => game, deal: d => { if (d?.pick) game = d; else newGame(); },
  play() { $('#done').onclick = () => { game.over = sum(game.v, game.pick) === sum(game.v, best(game.v)) ? 'win' : 'lost'; drawGame(); $('#again').focus(); }; $('#again').onclick = () => { newGame(); drawGame(); }; drawGame(); },
});
}
