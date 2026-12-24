{
const $ = s => document.querySelector('#app ' + s);
// ---------- the frog game (Two Sum II) ----------
const PADS = 10, rand = n => Math.floor(Math.random() * n);
let game;
function newGame() {
  let nums, i, j, sum;
  do { // exactly one pair may reach the target, and it must take a few hops to get there
    const bag = new Set(); while (bag.size < PADS) bag.add(1 + rand(40)); nums = [...bag].sort((a, b) => a - b);
    i = rand(PADS - 1); j = i + 1 + rand(PADS - 1 - i); sum = nums[i] + nums[j];
  } while (i + PADS - 1 - j < 4 || nums.some((x, a) => nums.some((y, b) => a < b && x + y === sum && a !== i)));
  game = { nums, i, j, sum, l: 0, r: PADS - 1, hops: 0, lucky: 0, over: '' };
}
function hop(left) {
  const g = game, now = g.nums[g.l] + g.nums[g.r]; if (g.over) return;
  const wrong = left !== now < g.sum; left ? g.l++ : g.r--; g.hops++;
  if (wrong) g.lucky++;
  g.over = g.l > g.i || g.r < g.j ? 'lost' : g.l === g.i && g.r === g.j ? 'win' : ''; drawGame(wrong);
}
function drawGame(wrong) {
  const { nums, i, j, sum, l, r, hops, lucky, over } = game, a = nums[l], b = nums[r], left = (r - l + 1) * (r - l) / 2, was = document.activeElement;
  $('.pond').innerHTML = nums.map((v, x) => { const lost = over === 'lost' && (x === i || x === j);
    return `<div class="spot"><span>${x === l || x === r ? '🐸' : ''}</span><div class="pad ${over === 'win' && (x === i || x === j) || lost ? 'w' : x === l ? 'l' : x === r ? 'r' : x < l || x > r ? 'x' : ''}">${v}</div></div>`; }).join('');
  $('#say').innerHTML = over === 'win' ? `<b>${a} + ${b} = ${sum}. Found it in ${hops} hops!</b> There are 45 pairs, and every hop ruled out several at once.${lucky ? ` (${s1(lucky, 'hop')} ${lucky === 1 ? 'was' : 'were'} pure luck, though. 😄)` : ' That’s the whole trick. 🎉'}`
    : over ? `<b>Splash! 💦 You hopped off the answer, ${nums[i]} + ${nums[j]} = ${sum}.</b> Too big? The right frog hops. Too small? The left one does.`
    : wrong ? `<b>Risky!</b> That hop threw away pairs you hadn’t ruled out. Now it’s ${a} + ${b} = <b>${a + b}</b>, and you need <b>${sum}</b>.`
    : `${a} + ${b} = <b>${a + b}</b>, and you need <b>${sum}</b>. ${hops ? `${left} of 45 pairs left.` : 'Who should hop?'}`;
  $('#hopl').disabled = $('#hopr').disabled = !!over; $('#again').classList.toggle('main', !!over);
  if (was?.disabled) $('#again').focus();
}

BOOK({
  slug: 'two-pointers', key: 'tp-tricks', of: 'two pointers', title: 'Two pointers, one good reason to move', farewell: 'My two eyes met in the middle. Time to sleep.',
  intro: `Two frogs sit on sorted lily pads. Get them onto the two numbers that add up to <b id="goal"></b>. They can only hop <b>toward each other</b>, so think before you hop.`,
  table: '<div class="table pond"></div>',
  buttons: `<button id="hopl" style="background:var(--lo)">Left hops →</button><button id="hopr" style="background:var(--hi)">← Right hops</button>`,
  warmup: 'Warm up with the five classics 🔥',
  recipe: [['Where do they start?', 'start'], ['Who moves, and when?', 'move'], ['Why is nothing missed?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Nobody moves', 'Every branch of the loop must move at least one pointer. Otherwise it runs forever.'],
    ['`<` or `<=`?', 'Use `left < right` when you need two different items, and `<=` when a single one left over still counts.'],
    ['Sorting loses the indexes', 'If you have to return positions, sort pairs of `(value, index)`, or use a hash map instead.'],
    ['Reading past the end', 'An inner `while` that skips things needs its own bounds check, and it has to come first.']],
  game: () => game, deal: d => { if (d?.nums) game = d; else newGame(); },
  play() {
    const draw = () => { $('#goal').textContent = game.sum; drawGame(); };
  $('#hopl').onclick = () => hop(true); $('#hopr').onclick = () => hop(false); $('#again').onclick = () => { newGame(); draw(); }; draw();
  },
});
}
