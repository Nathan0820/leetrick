{
const $ = s => document.querySelector('#app ' + s);
// ---------- the lazy scribe (the shortest beginning that belongs to only one name) ----------
const NAMES = 'Martin Martha Marius Marcus Magnus Albert Alfred Alfons Alan Alma Anselm Anna Anton Agnes Berta Bernd Boris Bruno Brian Otto Oswald Oscar Osric Olaf Hugo Hubert Hilda Edgar Edith Edmund Edwin Edward Elsa Elias Elise Godwin Gregor Greta Gerda Gerald Conrad Conan Clara Claus'.split(' ');
const rand = n => Math.floor(Math.random() * n), CANDLES = 3;
const same = (names, pre) => names.filter(x => x.startsWith(pre)).length;
// The fewest letters for each name: walk until only one name is left.
const best = names => names.map(x => { let k = 1; while (k < x.length && same(names, x.slice(0, k)) > 1) k++; return k; });
const sum = a => a.reduce((x, y) => x + y, 0);
let game;
// Deal until the names need at least three different lengths, so that one length for all never works.
function newGame() {
  let names, need; do {
    names = []; while (names.length < 6) { const x = NAMES[rand(NAMES.length)]; if (!names.includes(x)) names.push(x); }
    need = best(names);
  } while (new Set(need).size < 3 || Math.max(...need) < 4 || names.some((x, i) => same(names, x.slice(0, need[i])) > 1));
  game = { names, ink: sum(need), cut: Array(6).fill(0), bad: [], candles: CANDLES, st: '' };
}
function drawGame(focus) {
  const { names, ink, cut, bad, candles, st } = game, used = sum(cut), all = cut.every(Boolean), need = best(names);
  $('.names').innerHTML = names.map((x, i) => `<div class="name ${bad.includes(i) ? 'wrong' : ''}">${[...x].map((c, k) => `<button class="let ${st ? k < need[i] ? 'won' : '' : k < cut[i] ? 'ink' : ''}" data-i="${i}" data-k="${k + 1}" ${st ? 'disabled' : ''} aria-pressed="${k < cut[i]}" aria-label="${x}, stop after ${x.slice(0, k + 1)}${st ? `, ${same(names, x.slice(0, k + 1))} here` : ''}">${c}${st ? `<small>${same(names, x.slice(0, k + 1))}</small>` : ''}</button>`).join('')}</div>`).join('');
  $('#say').innerHTML = st === 'win' ? `<b>The abbot can read every name! ✒️🎉</b> The numbers show how many names pass each letter. You always stopped at the first <b>1</b>.`
    : st === 'lost' ? '<b>The candles are gone, and the abbot is confused.</b> Look at the numbers: that’s how many names pass each letter. Stop at the first <b>1</b>.'
    : used > ink ? `That’s <b>${used - ink} too many</b>. There’s only ink for ${ink} letters, so make some names shorter.`
    : bad.length ? 'The abbot points at the <b>red names</b>: “I can’t tell who that is!” Another name starts the same way.'
    : all ? 'Every name has some ink. Can the abbot tell them apart?' : 'Tap the letter where you <b>stop writing</b>, in every name.';
  $('.well').innerHTML = `Ink: <b class="${used > ink ? 'over' : ''}">${used} of ${ink}</b> letters`;
  $('#send').innerHTML = `Show the abbot <span class="candles">${'🕯️'.repeat(candles) || '💨'}</span>`; $('#send').disabled = !!st || !all || used > ink;
  $('#send').classList.toggle('main', !st && all && used <= ink); $('#again').classList.toggle('main', !!st);
  $('.names').querySelectorAll('.let:enabled').forEach(b => b.onclick = () => { const i = +b.dataset.i; game.cut[i] = +b.dataset.k; game.bad = game.bad.filter(j => j !== i); drawGame(`[data-i="${i}"][data-k="${b.dataset.k}"]`); });
  if (focus) (st ? $('#again') : $(focus))?.focus();
}
// With exactly the smallest amount of ink, every plan is either perfect, or two names look the same.
function send() {
  const { names, cut } = game; game.bad = names.flatMap((x, i) => same(names, x.slice(0, cut[i])) > 1 ? [i] : []);
  if (!game.bad.length) game.st = 'win'; else if (!--game.candles) game.st = 'lost'; drawGame('.wrong .let');
}

BOOK({
  slug: 'tries', key: 'tri-tricks', of: 'tries', title: 'The lazy scribe', farewell: 'I write only “Th” now. Everybody knows how it goes on.',
  intro: 'The scribe has to write down six names, but there’s hardly any ink left. So he writes only the <b>beginning</b> of each name, as short as possible. But no other name on the page may start the same way! You have three candles, so three tries.',
  table: '<div class="table"><div class="names"></div><p class="well"></p></div>',
  buttons: '<button id="send">Show the abbot</button>',
  warmup: 'Warm up with the three classics 🔥',
  recipe: [['What’s on the edges?', 'edge'], ['What does a node remember?', 'node'], ['Why does it work?', 'why'], ['What does it cost?', 'cost']],
  bugs: [
    ['No flag at the end', '“car” is in the trie because of “cart”, but it may not be a word. A path alone isn’t enough: mark the **end**.'],
    ['Back at the root', 'Set `node = root` again for **every** word. If you forget it, the second word hangs below the first one.'],
    ['Looking creates nodes', 'With `defaultdict` or `setdefault`, even a question makes new nodes. When you only look, use `in` or `get`.'],
    ['Do you need a trie at all?', 'For “is this beginning there?”, a set of all beginnings is enough. Build a trie if you need what’s **below** a node.']],
  jump: 'Next step ⏭',
  game: () => game, deal: d => { if (d?.names && d.cut) game = d; else newGame(); },
  play() { $('#again').onclick = () => { newGame(); drawGame(); }; $('#send').onclick = send; drawGame(); },
});
}
