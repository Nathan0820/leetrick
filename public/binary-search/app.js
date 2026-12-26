{
const $ = s => document.querySelector('#app ' + s);
// ---------- the door game ----------
const DOORS = 24;
let game;
function newGame() { game = { flip: 1 + Math.floor(Math.random() * DOORS), f: 0, t: DOORS, n: 0, open: {} }; probe(12); }
function probe(i) { const ok = i >= game.flip; game.open[i] = ok; game.n++; ok ? game.t = Math.min(game.t, i) : game.f = Math.max(game.f, i); }
function drawGame() {
  const { f, t, n, open } = game, win = f + 1 === t;
  $('.doors').innerHTML = range(1, DOORS).map(i => {
    const known = i <= f ? 'F' : i >= t && (i > t || open[t]) ? 'T' : '';
    const c = win && i === t ? 'k w' : i in open ? 'o o' + (open[i] ? 'T' : 'F') : known ? 'k' : '';
    return `<button class="door ${c}" data-i="${i}" ${c ? 'disabled' : ''} aria-label="Door ${i}${known ? ', ' + (known === 'T' ? 'true' : 'false') : ''}">${win && i === t ? 'T' : known}</button>`;
  }).join('');
  const left = t - f;
  $('#say').innerHTML = win ? `<b>Found it: door ${t}, in ${n} ${n === 1 ? 'guess' : 'guesses'}.</b> ${n <= 5 ? 'As good as binary search. 🎉' : 'Halving never needs more than 5. Try again? 😄'}`
    : n === 1 ? `We opened door 12 for you: it’s <b class="${open[12] ? 'T' : 'F'}">${open[12] ? 'true' : 'false'}</b>, so every door ${open[12] ? 'after' : 'before'} it is too. ${left} doors could still be the first true one. Your turn!`
    : `${n} guesses used, ${left} doors left. You never need more than 5 if you halve every time.`;
  $('#hint').disabled = win; $('#again').classList.toggle('main', win);
}

// ---------- the true/false strip under each figure ----------
function stripHTML(s) {
  if (!s) return `<p>The true/false strip appears here once the search begins.</p>`;
  const q = `<p>${md(s.q)}</p>`;
  if (s.line) {
    const w = x => (x - s.min) / (s.max - s.min) * 100, [a, b] = s.kind === 'first' ? ['F', 'T'] : ['T', 'F'], bg = x => `background:var(--${x.toLowerCase()})`;
    const lw = w(s.lo), hw = 100 - w(s.hi);
    return q + `<div class="line"><div style="width:${lw}%;${bg(a)}">${lw > 5 ? a : ''}</div><div style="width:${100 - lw - hw}%"></div><div style="width:${hw}%;${bg(b)}">${hw > 5 ? b : ''}</div>${s.mid === undefined ? '' : `<s style="left:${w(s.mid)}%"></s>`}</div>
      <div class="nums"><span><i class="p-low">low</i>${num(s.lo)}</span>${s.mid === undefined ? '' : `<span><i class="p-mid">mid</i>${num(s.mid)}</span>`}<span><i class="p-high">high</i>${num(s.hi)}</span></div>`;
  }
  return q + `<div><div class="tf">${s.labels.map((l, i) => `<div class="col ${i < s.lo || i > s.hi ? 'x' : ''} ${i === s.mid ? 'm' : ''}"><div class="v v${s.v[i] === '?' ? '' : s.v[i]}">${s.v[i]}</div><small>${l}</small><div class="ptrs">${tags({ low: i === s.lo, mid: i === s.mid, high: i === s.hi })}</div></div>`).join('')}</div></div>`;
}

BOOK({
  slug: 'binary-search', key: 'bs-tricks', of: 'binary search', title: 'Binary search, minus the sorted array', farewell: 'Half the candle, half the page, half asleep.',
  intro: `Behind these doors the answers read <b class="F">F F F</b>, then <b class="T">T T T</b>. Find the <b>first T</b>. All 15 tricks here are this one game with a cleverer question on the doors.`,
  table: '<div class="table doors"></div>',
  buttons: `<button id="hint">Open the middle one</button>`,
  recipe: [['Where do you search?', 'space'], ['What do you ask?', 'ask'], ['Why does halving work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['The loop never ends', 'If you write `low = mid`, round up: `(low + high + 1) // 2`.'],
    ['The answer is outside the range', 'Check both ends by hand. If the answer may not exist, let `high` be one past the end and test it afterward.'],
    ['Overflow in Java and C++', 'Use `low + (high - low) / 2`. Sums and counts often need `long` too.'],
    ['Off by one with bisect', '`bisect_left` is the first index ≥ x. `bisect_right` is the first index > x.']],
  jump: 'Next guess ⏭',
  // The strip of the step before stays up while the answer is shown.
  mem: (s, i, steps) => { while (i && !steps[i].mem && steps[i].win) i--; return stripHTML(steps[i].mem); },
  // On phones the strip scrolls sideways: keep its place, and bring the middle into view.
  keep: $ => { const left = $('#mem').lastElementChild?.scrollLeft || 0; return s => {
    const box = $('#mem').lastElementChild, m = box?.querySelector('.m') || (s.win && box?.querySelector('.ptrs i')?.closest('.col')); if (!box) return;
    box.scrollLeft = left; if (m && box.scrollWidth > box.clientWidth) box.scrollLeft = m.offsetLeft - box.offsetLeft - box.clientWidth / 2; }; },
  game: () => game, deal: d => { if (d?.open) game = d; else newGame(); },
  play() {
    drawGame();
  $('.doors').onclick = e => { const b = e.target.closest('button'); if (b) { probe(+b.dataset.i); drawGame(); } };
  $('#hint').onclick = () => { probe(game.f + Math.floor((game.t - game.f) / 2)); drawGame(); };
  $('#again').onclick = () => { newGame(); drawGame(); };
  },
});
}
