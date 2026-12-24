{
const $ = s => document.querySelector('#app ' + s);
// ---------- the pie game (Maximum Number of Events That Can Be Attended, with 6 pies in 6 days) ----------
const DAYS = 6, rand = n => Math.floor(Math.random() * n);
// Eat one pie a day, and let choose() pick among the open ones. Returns how many we get.
const eat = (pies, choose) => { const left = pies.map((_, i) => i); let n = 0; for (let d = 1; d <= DAYS; d++) { const open = left.filter(i => pies[i][0] <= d && d <= pies[i][1]); if (open.length) { left.splice(left.indexOf(choose(open)), 1); n++; } } return n; };
const best = pies => eat(pies, o => o.reduce((a, b) => pies[b][1] < pies[a][1] ? b : a));
let game;
// Deal until the oldest-first and the top-to-bottom way both lose.
function newGame() {
  let p; do p = Array.from({ length: 6 }, () => { const s = 1 + rand(4); return [s, Math.min(DAYS, s + rand(5))]; });
  while (best(p) < 5 || eat(p, o => o[0]) >= best(p) || eat(p, o => o.reduce((a, b) => p[b][0] < p[a][0] ? b : a)) >= best(p));
  game = { pies: p, day: 1, ate: {}, over: false }; skip();
}
const open = i => !game.ate[i] && game.pies[i][0] <= game.day && game.day <= game.pies[i][1];
// Days without any pie pass by themselves.
function skip() { while (game.day <= DAYS && !game.pies.some((_, i) => open(i))) game.day++; if (game.day > DAYS) game.over = Object.keys(game.ate).length === best(game.pies) ? 'win' : 'lost'; }
function drawGame() {
  const { pies, day, ate, over } = game, n = Object.keys(ate).length, top = best(pies), was = document.activeElement?.dataset?.i;
  $('.shelf').innerHTML = `<div class="days"><b>Day</b>${Array.from({ length: DAYS }, (_, d) => `<b class="${d + 1 === day ? 'now' : ''}">${d + 1}</b>`).join('')}</div>` + pies.map(([a, b], i) => { const old = !ate[i] && day > b, on = open(i);
    return `<button class="pie ${ate[i] ? 'ate' : old ? 'old' : ''}" data-i="${i}" ${on ? '' : 'disabled'} aria-label="Pie ${i + 1}, good from day ${a} to day ${b}${ate[i] ? ', eaten' : old ? ', gone bad' : ''}"><span>${ate[i] ? '😋' : '🥧'}</span><i style="grid-column:${a + 1}/${b + 2}">${ate[i] ? '✓' : old ? '✗' : on ? a === b ? '!' : 'eat' : ''}</i></button>`; }).join('');
  $('#say').innerHTML = over === 'win' ? `<b>${n} pies, and nobody could eat more! 🥧🎉</b> Always the one that goes bad first. A heap finds it for you, even with a million pies.`
    : over ? `<b>You ate ${n}, but ${top} were possible.</b> Which pie could have waited until tomorrow, and which one couldn’t?`
    : n ? `It’s <b>day ${day}</b>, and you’ve had ${n} so far. Which one now?` : `It’s <b>day ${day}</b>. The yellow pies are ready. Tap one.`;
  $('.shelf').querySelectorAll('.pie:enabled').forEach(b => b.onclick = () => { game.ate[b.dataset.i] = day; game.day++; skip(); drawGame(); });
  $('#again').classList.toggle('main', !!over); if (was !== undefined) (over ? $('#again') : $('.pie:enabled'))?.focus();
}

BOOK({
  slug: 'heap', key: 'hp-tricks', of: 'the heap', title: 'Every pie has a last day', farewell: 'The top of the pile is done. The rest can wait.',
  intro: 'The monastery kitchen bakes six pies, and you may eat <b>one per day</b>. The bars show when each pie is good. After its last day, it goes bad. Eat <b>as many as you can</b>.',
  table: '<div class="table"><div class="shelf"></div></div>',
  buttons: '',
  warmup: 'Warm up with the seven classics 🔥',
  recipe: [['What’s in the heap?', 'heap'], ['Who’s on top?', 'top'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Python has only a min-heap', 'For the largest on top, push `-x`. And don’t forget the minus again when you pop.'],
    ['A tie that crashes', 'On equal keys, tuples compare the next entry. If that’s a node, you get an error. Put a counter in between.'],
    ['The heap isn’t sorted', 'Only `heap[0]` is certain. The second smallest isn’t always at `heap[1]`, and the largest can be anywhere in the back.'],
    ['Changing what’s inside', 'If you change an entry in the heap, the order breaks silently. Push a new one, and ignore the old one.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.pies) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; drawGame(); },
});
}
