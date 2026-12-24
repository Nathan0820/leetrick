{
const $ = s => document.querySelector('#app ' + s);
// ---------- the digit game (smallest number after throwing out THROWS digits) ----------
const DIGITS = 8, THROWS = 3, rand = n => Math.floor(Math.random() * n);
let game;
// The best result, by the same rule the player should follow. chain: most throws for a single newcomer.
function solve(d) {
  const s = []; let k = THROWS, chain = 0, first = -1;
  d.forEach((x, i) => { let c = 0; while (k && s.length && s.at(-1) > x) { s.pop(); k--; c++; if (first < 0) first = i; } chain = Math.max(chain, c); s.push(x); });
  return { best: s.slice(0, DIGITS - THROWS).join(''), left: k, chain, first };
}
function newGame() {
  let d, r;
  do { // all throws are needed, one newcomer throws out two, and it doesn't start right away
    d = Array.from({ length: DIGITS }, () => 1 + rand(9)); r = solve(d);
  } while (r.left || r.chain !== 2 || r.first < 2);
  game = { d, best: r.best, stack: [], i: 0, k: THROWS, over: false };
}
function play(keep) {
  const g = game, { d, stack, i } = g; if (g.over) return;
  const top = stack.at(-1), next = d[i], should = g.k > 0 && top > next, hint = keep && should ? `<b>Hmm!</b> ${top} now stands in front of the smaller ${next}. ` : !keep && !should ? `<b>Careful!</b> ${top} wasn’t larger than ${next}. ` : '';
  if (keep) { stack.push(next); g.i++; } else { stack.pop(); g.k--; }
  if (g.i === DIGITS) { g.over = true; if (g.k) stack.splice(-g.k); }
  drawGame(hint);
}
function drawGame(hint = '') {
  const { d, best, stack, i, k, over } = game, mine = stack.join(''), was = document.activeElement;
  const tiles = (list, cls) => `<div class="tiles">${Array.from({ length: DIGITS }, (_, x) => `<div class="tile ${list[x] === undefined ? 'no' : cls(x)}">${list[x] ?? ''}</div>`).join('')}</div>`;
  $('.table').innerHTML = `<p>Your stack</p>${tiles(stack, x => over ? mine === best ? 'good' : '' : x === stack.length - 1 ? 'top' : '')}<p>${over ? 'The best possible' : 'Still to come'}</p>${over ? tiles([...best], () => 'good') : tiles(d.slice(i), x => x ? 'wait' : 'next')}`;
  $('#say').innerHTML = over ? mine === best ? `<b>${mine} is the smallest possible! 🎉</b> You threw out larger digits in front of smaller ones. That’s a monotonic stack.` : `<b>You got ${mine}, but ${best} was possible.</b> Throw out the top whenever the next digit is smaller.`
    : hint + (stack.length ? `The top is <b>${stack.at(-1)}</b>, and <b>${d[i]}</b> comes next. ${k ? `You can throw out ${k} more.` : 'You have no throws left.'}` : `The first digit is <b>${d[i]}</b>.`);
  $('#keep').disabled = over; $('#toss').disabled = over || !k || !stack.length; $('#again').classList.toggle('main', over);
  if (was?.disabled) (over ? $('#again') : $('#keep')).focus();
}

BOOK({
  slug: 'stack', key: 'st-tricks', of: 'the stack', title: 'Last in, first out', farewell: 'My hand is tired, but my stack is empty.',
  intro: `Eight digits arrive one by one. Put each one on your stack, but you may <b>throw out the top</b> first, three times in all. Five digits stay in the end. Make the <b>smallest number</b> you can.`,
  table: '<div class="table"></div>',
  buttons: `<button id="toss" style="background:var(--lo)">Throw out top</button><button id="keep" style="background:var(--hi)">Add next digit</button>`,
  warmup: 'Warm up with the seven classics 🔥',
  recipe: [['What goes on the stack?', 'push'], ['When do you pop?', 'pop'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['Popping from nothing', 'Always check `while stack and …` before you look at `stack[-1]`. The order matters.'],
    ['Forgetting the leftovers', 'What’s still on the stack at the end often counts. Handle it, or add a dummy item that clears it.'],
    ['`<` or `<=`?', 'Decide what equal items should do. In counting problems, the wrong choice counts them twice.'],
    ['Values instead of indexes', 'If you need a distance or a width, push indexes. You can always look up the value.']],
  game: () => game, deal: d => { if (d?.stack) game = d; else newGame(); },
  play() {
    const draw = () => drawGame();
  $('#keep').onclick = () => play(true); $('#toss').onclick = () => play(false); $('#again').onclick = () => { newGame(); draw(); }; draw();
  },
});
}
