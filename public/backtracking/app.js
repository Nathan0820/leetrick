{
const $ = s => document.querySelector('#app ' + s);
// ---------- the mule game (Partition to K Equal Sum Subsets, with 8 cheeses on 3 mules) ----------
const rand = n => Math.floor(Math.random() * n), CANDLES = 3;
// Put the cheeses on the first mule that fits, in the given order. True if all of them find a place.
const firstFit = (w, cap) => { const m = [0, 0, 0]; return w.every(x => { const i = m.findIndex(s => s + x <= cap); if (i >= 0) m[i] += x; return i >= 0; }); };
// Big ones first: does it always work, whichever mule you choose?
const bigWins = (w, cap, m = [0, 0, 0], i = 0) => { if (i === w.length) return true; const fit = m.map((s, k) => k).filter(k => m[k] + w[i] <= cap); return fit.length > 0 && fit.every(k => bigWins(w, cap, m.map((s, j) => j === k ? s + w[i] : s), i + 1)); };
let game;
// Deal until packing from left to right and packing the small ones first both get stuck.
function newGame() {
  let w, cap, big; do {
    cap = 11 + rand(4); w = [2, 3, 3].flatMap(n => { let p; do { p = Array.from({ length: n }, () => 2 + rand(8)); } while (p.reduce((a, b) => a + b) !== cap); return p; }).sort(() => Math.random() - .5);
    big = [...w].sort((a, b) => b - a);
  } while (!bigWins(big, cap) || firstFit(w, cap) || firstFit([...big].reverse(), cap));
  game = { w, cap, on: Array(8).fill(-1), order: [], pick: -1, candles: CANDLES };
}
const load = k => game.w.reduce((a, x, i) => game.on[i] === k ? a + x : a, 0), fits = (i, k) => load(k) + game.w[i] <= game.cap;
const state = () => { const left = game.on.flatMap((k, i) => k < 0 ? [i] : []); return !left.length ? 'win' : left.some(i => [0, 1, 2].some(k => fits(i, k))) ? '' : game.candles ? 'stuck' : 'lost'; };
function drawGame(focus) {
  const { w, cap, on, order, pick, candles } = game, st = state(), over = st === 'win' || st === 'lost', left = on.filter(k => k < 0).length;
  $('.crate').innerHTML = w.map((x, i) => `<button class="cheese ${on[i] >= 0 ? 'gone' : ''}" data-i="${i}" aria-pressed="${i === pick}" ${on[i] >= 0 || st ? 'disabled' : ''} aria-label="Cheese with weight ${x}${on[i] >= 0 ? `, on mule ${on[i] + 1}` : ''}"><span>🧀</span>${x}</button>`).join('');
  $('.herd').innerHTML = [0, 1, 2].map(k => `<button class="mule ${load(k) === cap ? 'full' : ''}" data-k="${k}" ${pick >= 0 && !st && fits(pick, k) ? '' : 'disabled'} aria-label="Mule ${k + 1}, carries ${load(k)} of ${cap}"><div class="bin" style="height:${cap * 9 + 4}px">${order.filter(i => on[i] === k).map(i => `<i class="${st === 'win' ? 'hit' : ''}" style="height:${w[i] * 9}px">${w[i]}</i>`).join('')}</div><span class="em">🫏</span>${load(k)} of ${cap}</button>`).join('');
  $('#say').innerHTML = st === 'win' ? `<b>All the cheese is on the road! 🧀🎉</b> ${candles === CANDLES ? 'And without a single step back.' : 'The big ones first, and it’s even easier.'}`
    : st === 'lost' ? `<b>The candles are gone, and ${left === 1 ? 'one cheese stays' : `${left} cheeses stay`} here.</b> Big ones have few places to go. Did you leave them for the end?`
    : st ? `<b>Stuck!</b> Nothing fits any more. Take the last cheese back, and burn a candle.`
    : pick >= 0 ? `Which mule should carry the <b>${w[pick]}</b>? ${[0, 1, 2].some(k => fits(pick, k)) ? 'It fits where you see a green frame.' : 'It doesn’t fit on any of them, so take another cheese.'}` : `Each mule must carry exactly <b>${cap}</b>. Tap a cheese, and then a mule.`;
  $('#undo').innerHTML = `Take one back <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#undo').disabled = over || !order.length || !candles;
  $('#undo').classList.toggle('main', st === 'stuck'); $('#again').classList.toggle('main', over);
  $('.crate').querySelectorAll('.cheese:enabled').forEach(b => b.onclick = () => { game.pick = +b.dataset.i; drawGame(`[data-i="${b.dataset.i}"]`); });
  $('.herd').querySelectorAll('.mule:enabled').forEach(b => b.onclick = () => { game.on[game.pick] = +b.dataset.k; game.order.push(game.pick); game.pick = -1; drawGame('.cheese:enabled'); });
  if (focus) (over ? $('#again') : st ? $('#undo') : $(focus))?.focus();
}

BOOK({
  slug: 'backtracking', key: 'bt-tricks', of: 'backtracking', title: 'Three mules, eight cheeses', farewell: 'I took back three words on this page. You didn’t notice.',
  intro: 'Eight cheeses must go to the market, and all three mules carry <b>exactly the same weight</b>. If you get stuck, you may take the last cheese back. But each time, a <b>candle</b> burns down, and you have only three.',
  table: '<div class="table"><div class="market"><div class="crate"></div><div class="herd"></div></div></div>',
  buttons: '<button id="undo">Take one back</button>',
  warmup: 'Warm up with the nine classics 🔥',
  recipe: [['What do you choose?', 'choice'], ['When do you stop?', 'stop'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['The same list, again and again', '`out.append(path)` stores the list itself, and it’s empty in the end. Store a copy: `path[:]`.'],
    ['A return in the middle', 'If you return between “do” and “undo”, the change stays. Either undo it first, or make sure that the search is over.'],
    ['start + 1 or i + 1?', 'The next call goes on behind the item you’ve **just taken**, so it’s `i + 1`. With `start + 1`, you get items twice.'],
    ['Too much for a search', 'Look at `n` first. Orders work up to about 10, subsets up to about 20, and two halves up to about 40.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.w && d.on) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#undo').onclick = () => { game.on[game.order.pop()] = -1; game.candles--; game.pick = -1; drawGame('.cheese:enabled'); }; drawGame(); },
});
}
