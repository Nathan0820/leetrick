{
const $ = s => document.querySelector('#app ' + s);
// ---------- the drawer game (Two Sum from memory) ----------
const SUM = 20, DRAWERS = 12, rand = n => Math.floor(Math.random() * n);
let game;
function newGame() {
  const bag = range(1, 9); for (let i = 8; i; i--) { const j = rand(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  // One number from each couple (1+19, 2+18, …), so nothing pairs up before drawer `end`.
  const end = 5 + rand(5), start = rand(end - 2), nums = bag.slice(0, end).map(x => rand(2) ? x : SUM - x);
  nums.push(SUM - nums[start]); while (nums.length < DRAWERS) nums.push(1 + rand(9));
  game = { nums, start, end, at: -1, wrong: 0, over: '' };
}
function drawGame(alarm) {
  const { nums, start, end, at, wrong, over } = game, x = nums[at], was = document.activeElement, inDrawer = !!was?.closest('.cabinet');
  $('.cabinet').classList.toggle('over', !!over);
  $('.cabinet').innerHTML = nums.map((v, i) => {
    const show = i === at || over && i < at, next = !over && i === at + 1;
    const c = [show && 'open', !show && i < at && 'seen', next && 'next', over && (i === start || i === end) && 'pair'].filter(Boolean).join(' ');
    return `<button class="drawer ${c}" ${next ? '' : 'disabled'} aria-label="Drawer ${i + 1}${show ? ': ' + v : i < at ? ', shut again' : next ? ', open it' : ''}">${show ? `<span class="card">${v}</span>` : ''}<span class="face"><b>${i + 1}</b><i></i></span></button>`;
  }).join('');
  const pair = `drawers ${start + 1} and ${end + 1}`, a = nums[start], b = nums[end];
  $('#say').innerHTML = over === 'win' ? `<b>Yes! ${a} + ${b} = ${SUM}, from ${pair}.</b> You kept ${end + 1} numbers in your head${wrong ? `, with ${s1(wrong, 'false alarm')}` : ''}. A hash map does that with millions of them. 🎉`
    : over ? `<b>Too late! ${a} + ${b} = ${SUM}, from ${pair}.</b> A hash map would have called it right there. Try again? 😄`
    : at < 0 ? 'Start with drawer 1. No notes allowed! 😏'
    : alarm ? `<b>Not yet.</b> ${x} needs a ${SUM - x}, and none has gone by. Keep going.`
    : at ? `Drawer ${at + 1} holds <b>${x}</b>. Has its partner gone by?` : `Drawer 1 holds <b>${x}</b>. Remember it, because it’s about to shut.`;
  $('#open').disabled = $('#call').disabled = !!over; if (at < 1) $('#call').disabled = true;
  $('#again').classList.toggle('main', !!over); $('#open').classList.toggle('main', !over);
  if (inDrawer || was?.disabled) (over ? $('#again') : inDrawer ? $('.next') : $('#open')).focus();
}
function openNext() { if (game.over) return; if (game.at === game.end) game.over = 'late'; else game.at++; drawGame(); }

BOOK({
  slug: 'arrays-hashing', key: 'ah-tricks', of: 'hashing', title: 'Hashing is choosing what to remember', farewell: 'I remember everything now, except where I left my cup.',
  intro: `Open the drawers in order. Each one <b>shuts again</b> when you open the next. As soon as the open number and an earlier one add up to <b>${SUM}</b>, call <b>Pair!</b>`,
  table: '<div class="table cabinet"></div>',
  buttons: `<button id="open" class="main">Open the next drawer</button><button id="call">Pair! 🙋</button>`,
  warmup: 'Warm up with the nine classics 🔥',
  recipe: [['What do you remember?', 'store'], ['What do you look up?', 'look'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['A number finds itself', 'Look up first and store second. Otherwise the current number can match itself.'],
    ['The empty start is missing', 'Begin with `{0: 1}` to count, or `{0: -1}` to measure length. Without it, you miss stretches that start at index 0.'],
    ['Reading adds a key', 'With a `defaultdict`, even `if d[x]` puts x into it. Ask `x in d`, or use `d.get(x)`.'],
    ['The loop changes its own map', 'Python stops with an error if you add or delete keys while looping over a dictionary. Loop over `list(d)` instead.']],
  game: () => game, deal: d => { if (d?.nums) game = d; else newGame(); },
  play() {
    drawGame();
  $('.cabinet').onclick = e => { if (e.target.closest('.next')) openNext(); };
  $('#open').onclick = openNext;
  $('#call').onclick = () => { if (game.at === game.end) game.over = 'win'; else game.wrong++; drawGame(!game.over); };
  $('#again').onclick = () => { newGame(); drawGame(); };
  },
});
}
