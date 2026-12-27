// "How slow may it be?": put the limit into the formula, and see if the steps fit. build.js uses the first part to check slow.txt and limits.txt.
const STEPS = (() => {
  const val = { '2^(n/2)': v => 2 ** (v.n / 2), '2^(n²)': v => 2 ** (v.n * v.n), 'n^(2n)': v => v.n ** (2 * v.n), '2ⁿ': v => 2 ** v.n, '3ⁿ': v => 3 ** v.n, 'n!': v => { let x = 1; for (let i = 2; i <= v.n && x < 1e300; i++) x *= i; return x; }, '√n': v => Math.sqrt(v.n) }, pow = { '²': 2, '³': 3, '⁴': 4 };
  // 'n log k' with { n: 100000, k: 10 } → how many steps that is
  const count = (cost, v) => cost.split(' + ').reduce((sum, term) => { let x = 1;
    const rest = term.replace(/2\^\(n\/2\)|2\^\(n²\)|n\^\(2n\)|2ⁿ|3ⁿ|n!|√n|log ([a-zA-Z])|([a-zA-Z])([²³⁴]?)/g, (t, l, a, p) => { const y = val[t] ? val[t](v) : l ? Math.max(1, Math.log2(v[l])) : v[a] ** (pow[p] || 1); if (Number.isNaN(y)) throw Error('no limit for ' + t); x *= y; return ''; });
    if (/[^ ·]/.test(rest)) throw Error('what is ' + cost); return sum + Math.min(x, 1e300); }, 0);
  const limits = text => Object.fromEntries(text.split(/, (?=[a-zA-Z] ≤)/).map(t => { const m = t.match(/^([a-zA-Z]) ≤ ([\d,]+)$/); if (!m) throw Error('limits: ' + text); return [m[1], +m[2].replace(/,/g, '')]; }));
  // Python does about 20 million simple steps in a second. Up to 50 million are fine. From 500 million on, it's clearly too slow.
  const fits = x => x <= 5e7, late = x => x >= 4.9e8;
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', round = x => { const p = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; }, plain = x => x === 1e12 ? '10¹²' : x === 1e18 ? '10¹⁸' : Math.round(x).toLocaleString('en-US');
  const say = x => { if (x < 1e6) return plain(x); if (x >= 1e300) return 'more than 10³⁰⁰'; const r = round(x); for (const [k, w] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (r >= k && r < 1e15) return `${+(r / k).toFixed(1)} ${w}`; return `10${String(Math.round(Math.log10(x))).replace(/\d/g, d => SUP[d])}`; };
  const some = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const time = x => { const s = x / 2e7; if (s < 1) return 'less than a second'; if (s < 100) return some(Math.round(s), 'second'); if (s < 5400) return some(Math.round(s / 60), 'minute'); if (s < 1.3e5) return some(Math.round(s / 3600), 'hour'); if (s < 6e7) return some(Math.round(s / 86400), 'day'); const y = s / 3.156e7; return y < 1000 ? `${Math.round(y)} years` : y < 1e6 ? 'thousands of years' : y < 1.4e10 ? 'millions of years' : 'longer than the universe is old'; };
  const CLASSES = ['log n', '√n', 'n', 'n log n', 'n²', 'n³', '2ⁿ', 'n!'], SIZE = [10, 20, 300, 5000, 100000, 1000000, 1e9, 1e18];
  // 'm, n ≤ 300 rows, k ≤ 9 stops' → { m: 300, n: 300, k: 9 }
  const LIM = /(?<![a-zA-Z])((?:[a-zA-Z], )*[a-zA-Z]) ≤ ([\d,]*\d)/g, read = text => Object.fromEntries([...text.matchAll(LIM)].flatMap(([, v, x]) => v.split(', ').map(k => [k, +x.replace(/,/g, '')])));
  const upto = x => `${x >= 1e300 ? '' : 'up to '}${say(x < 1000 ? x : round(x))} ${Math.round(x) === 1 ? 'step' : 'steps'}`;
  // What the limit of a NeetCode problem says: is the simple idea fast enough, and what does the solution cost?
  const says = ({ t, c, w, x }) => { if (x) return x; const v = read(t), it = `This solution is O(${c}): ${upto(count(c, v))}.`;
    if (!w) return /[ⁿ!]/.test(c) ? `${it} With such a small limit, you may try everything.` : `${it} That’s less than a second.`;
    const y = count(w[1], v), idea = `${w[0]} is O(${w[1]}): ${upto(y)}`; return fits(y) ? `${idea}. Here, that’s fast enough, too, so the limit doesn’t give the pattern away. ${it}` : `${idea}, ${time(y)}. That’s ${y < 2e8 ? 'risky' : 'too slow'}. ${it}`; };
  return { LIM, read, says, count, limits, fits, late, say, time, plain, CLASSES, SIZE };
})();

function SLOW({ $, view, head, bar, esc, md, mix, near, name, pre, state, save, secs, log, solved }) {
const { count, fits, late, say, time, plain, CLASSES, SIZE } = STEPS, N = 10, O = c => `O(${c})`, WORDS = { 'log n': 'halve it', '√n': 'up to the square root', n: 'one walk', 'n log n': 'a sort, or a heap', 'n²': 'two loops', 'n³': 'three loops', '2ⁿ': 'all the subsets', 'n!': 'all the orders' };
const DOES = { 'log n': 'halves n in each round', '√n': 'stops at the square root of n', n: 'walks through everything once', 'n log n': 'is about one sort', 'n²': 'has one loop inside of another', 'n³': 'has three loops inside of each other', '2ⁿ': 'tries all the subsets', 'n!': 'tries all the orders' };
let run = null, size = 100000, dice = Math.random;
// The same seed gives the same choices in the same order, so a reload doesn't change the question.
const roll = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const card = (id, seed) => { const [k, x] = [id[0], id.slice(2)]; dice = roll(seed); return { id, seed, ...KINDS[k].card(k === 'R' ? x : +x) }; }, seed = () => Math.floor(Math.random() * 2 ** 31);
const all = kinds => [...kinds].flatMap(k => KINDS[k].ids.map(i => `${k}:${i}`)), has = id => all('LRIC').includes(id);
const mark = (id, ok) => { const M = mine(); (M.seen ||= {})[id] = 1; M.back ||= {}; if (ok) delete M.back[id]; else M.back[id] = 1; };
const mine = () => state().slow ||= {}, order = (list, key) => list.sort((a, b) => key(a) - key(b));
// Four choices, and the right one can be at any place: all the others too slow, all of them fine, or anything between.
const around = (list, i) => { const at = shuffle([0, 1, 2, 3].filter(k => k <= i && 3 - k <= list.length - 1 - i))[0]; return at === undefined ? list.slice(-4) : [...shuffle(list.slice(0, i)).slice(0, at), list[i], ...shuffle(list.slice(i + 1)).slice(0, 3 - at)]; };

// ---------- the four kinds of questions ----------
// Each card: id, ask, extra, options [text, right?, what it means], why, link
const KINDS = {
  // the limit is given: how slow may it be?
  L: { ids: [8, 10, 15, 20, 100, 300, 1000, 5000, 100000, 200000, 1000000, 1e9, 1e18], card(n) {
    const S = c => count(c, { n }), list = CLASSES.filter(c => fits(S(c)) || late(S(c))), i = list.findLastIndex(c => fits(S(c)));
    return { kind: 'You see the limit', ask: `n ≤ ${plain(n)}`, sub: 'What’s the slowest that still works?', options: order(around(list, i), c => CLASSES.indexOf(c)).map(c => [`<b>${O(c)}</b> <small>${WORDS[c]}</small>`, c === list[i], fact(S(c))]), short: `n ≤ ${plain(n)}`, right: O(list[i]),
      why: `Put ${plain(n)} into ${O(list[i])}: that’s ${about(S(list[i]))} ${steps(S(list[i]))}. ${list[i + 1] ? `${O(list[i + 1])} would need ${about(S(list[i + 1]))}.` : 'With such a small n, you may try everything.'}` }; } },
  // the speed is given: how large may n be?
  R: { ids: CLASSES, card(c) {
    const S = n => count(c, { n }), list = [10, 20, 50, 300, 5000, 100000, 1000000, 1e9, 1e12, 1e18].filter(n => fits(S(n)) || late(S(n))), i = list.findLastIndex(n => fits(S(n)));
    return { kind: 'You have an idea', ask: `Your idea is ${O(c)}`, sub: 'What’s the largest n that still works?', options: order(around(list, i), n => n).map(n => [`<b>n = ${plain(n)}</b>`, n === list[i], fact(S(n))]), short: `Your idea is ${O(c)}`, right: `n up to about ${plain(list[i])}`,
      why: `${O(c)} ${DOES[c]}. ${c === 'log n' ? 'It’s so fast that n hardly matters.' : `With n = ${plain(list[i])}, that’s ${about(S(list[i]))} ${steps(S(list[i]))}. With ${plain(list[i + 1])}, it’s ${about(S(list[i + 1]))}.`}` }; } },
  // three ideas, and only one is fast enough
  I: { ids: IDEAS.map((_, i) => i), card(i) {
    const X = IDEAS[i], v = STEPS.limits(X.lim); return { kind: 'Three ideas', ask: md(X.ask), long: 1, lim: X.lim, sub: 'All three are correct. Which one is fast enough?', options: shuffle(X.ideas).map(([t, c]) => [esc(t), c === X.ideas[0][1] && t === X.ideas[0][0], `${O(c)}: ${fact(count(c, v))}`]), short: X.ask, right: X.ideas[0][0], why: md(X.why), pat: X.pat }; } },
  // code with hidden loops
  C: { ids: SNIPS.map((_, i) => i), card(i) {
    const X = SNIPS[i], x = count(X.cost, STEPS.limits(X.lim)); return { kind: 'You see the code', ask: 'Is this fast enough?', lim: X.lim, code: X.code, sub: '', options: [['🐇 Yes, it’s fast enough', X.ok === 1, ''], ['🐢 No, it’s too slow', X.ok === 0, '']], short: `<code>${esc(X.code.find(l => l.startsWith('def')).match(/def (\w+)/)[1])}</code> with ${nice(X.lim)}`, html: 1, right: `${X.ok ? 'fast enough' : 'too slow'}, ${O(X.cost)}`, why: md(X.why), fix: X.fix && md(X.fix), cost: `${O(X.cost)}: ${fact(x).replace('about', 'up to')}` }; } } };
const nice = lim => lim.replace('1,000,000,000,000,000,000', '10¹⁸');
const steps = x => Math.round(x) === 1 ? 'step' : 'steps', about = x => x < 1e6 || x >= 1e300 ? say(x) : `about ${say(x)}`, fact = x => `${about(x)} ${steps(x)}, ${time(x)}`;
function deal() {
  const M = mine(), back = M.back || {}, seen = M.seen || {}, take = (k, n) => { const ids = mix(all(k)), old = ids.filter(id => id in back).slice(0, Math.ceil(n / 2)); // at most half of them were missed before, so there's always something new
    return mix([...old, ...order(ids.filter(id => !(id in back)), id => +(id in seen)), ...ids.filter(id => id in back && !old.includes(id))].slice(0, n)); };
  const L = take('L', 3), R = take('R', 2), ids = [...mix([L[0], L[1], R[0]]), ...mix([...take('I', 3), ...take('C', 2), L[2], R[1]])]; // it begins with the easy kinds
  return { cards: ids.map(id => card(id, seed())), at: 0, res: [], ms: 0 };
}

// ---------- the ladder ----------
const ladder = () => `<div class="ladder panel"><div class="ladn" role="group" aria-label="Size of the input"><span>n =</span>${SIZE.map(n => `<button data-size="${n}" aria-pressed="${n === size}">${n < 1e9 ? plain(n) : n === 1e9 ? 'a billion' : '10¹⁸'}</button>`).join('')}</div>
  <ul aria-live="polite">${CLASSES.map(c => { const x = count(c, { n: size }), ok = fits(x); return `<li class="${ok ? 'ok' : 'no'}"><b>${O(c)}</b><span>${WORDS[c]}</span><i aria-hidden="true"><u style="width:${Math.max(2, Math.min(100, Math.log10(Math.max(1.2, x)) / 7.7 * 62))}%"></u></i><small>${ok ? '✓' : '✕'} ${about(x)} ${steps(x)}<br>${time(x)}</small></li>`; }).join('')}</ul></div>`;
function intro(top) {
  const B = mine();
  view.innerHTML = `${top || `<section>${head('Speed drill', 'How slow may it be?', B.ok !== undefined ? `Your best: ${B.ok} of ${N} in ${secs(B.ms)}` : 'The limit in the problem tells you how fast your idea must be.')}<div class="next"><button class="main" id="next">Start, ten questions 🐢</button><a class="btn" href="#drills">All drills</a></div></section>`}
  <section><h2>Put n into the formula 📏</h2><p style="margin:8px 0 14px">Python does roughly 20 million simple steps in a second. So stay below about <b>50 million</b>. Tap a size, and see what still works. The small line on each bar marks the 50 million.</p><div id="lad">${ladder()}</div></section>`;
  $('#lad').onclick = e => { const b = e.target.closest('[data-size]'); if (!b) return; size = +b.dataset.size; $('#lad').innerHTML = ladder(); $(`#lad [data-size="${size}"]`).focus({ preventScroll: true }); };
  $('#next').onclick = () => { run = deal(); show(); };
}
function result(s) {
  const M = mine(), ok = s.res.filter(Boolean).length, had = M.ok !== undefined, top = !had || ok > M.ok || ok === M.ok && s.ms < M.ms; if (top) Object.assign(M, { ok, ms: s.ms }); save(); run = null;
  intro(`<section>${head('Speed drill', `${ok} of ${N} in ${secs(s.ms)}`, top ? 'That’s your new best! 🏁' : `Your best: ${M.ok} of ${N} in ${secs(M.ms)}`)}<ul class="rows">${s.cards.map((c, i) => `<li><div class="line"><span class="e">${s.res[i] ? '💪<span class="sr">right</span>' : '🔁<span class="sr">missed</span>'}</span><span>${c.html ? c.short : esc(c.short)}<small>${esc(c.right)}</small></span></div></li>`).join('')}</ul>${ok < N ? '<p style="margin:14px 0 0">🔁 The ones that you missed will come back in one of your next rounds.</p>' : ''}<div class="next"><button class="main" id="next">Ten more 🐢</button><a class="btn" href="#drills">All drills</a></div></section>`);
}
// One question. i: the answer that was given before a reload.
function draw(c, kick, prog, i, note, next, go, given) {
  view.innerHTML = `<section>${head(kick, c.long ? 'Which idea is fast enough?' : c.ask, c.long ? 'All three are correct, but only one is fast.' : c.sub, prog)}</section>
  <section class="narrow">${c.long ? `<div class="prob2 panel">${c.ask}<p class="lim">${esc(nice(c.lim))}</p></div>` : c.code ? `<p class="lim">${esc(nice(c.lim))}</p><div class="panel codebox open">${pre(c.code)}</div>` : ''}<div class="q costs" role="group" aria-label="Answers">${c.options.map(([t], i) => `<button data-i="${i}"><span>${t}</span></button>`).join('')}</div><div id="why" aria-live="polite"></div><div class="next" id="go"></div></section>`;
  view.querySelector('.mini').textContent = '🐢'; const B = [...view.querySelectorAll('.q button')];
  const reveal = i => { const ok = !!c.options[i][1];
    B.forEach((x, j) => { const [, right, means] = c.options[j]; x.disabled = true; x.classList.toggle('r', right); x.classList.toggle('w', j === i && !ok); if (means) x.querySelector('span').insertAdjacentHTML('beforeend', `<em>${means}</em>`); });
    $('#why').innerHTML = `<div class="recipe"><p class="verdict ${ok ? '' : 'no'}">${ok ? '✓ Right!' : 'Not this time.'}</p><dl>${c.cost ? `<dt>What does it cost?</dt><dd>${c.cost}</dd>` : ''}<dt>Why?</dt><dd>${c.why}</dd>${c.fix ? `<dt>How to fix it</dt><dd>${c.fix}</dd>` : ''}${c.pat ? `<dt>The pattern</dt><dd><a href="#patterns/${c.pat}">${name(c.pat)}</a></dd>` : ''}</dl>${ok ? '' : note()}</div>`;
    $('#go').innerHTML = next; $('#next').onclick = go; };
  if (i !== undefined) reveal(i); else B.forEach((b, i) => b.onclick = () => { given(!!c.options[i][1], i); reveal(i); $('#next').focus({ preventScroll: true }); near($('#go')); });
}
function show() {
  const s = run, c = s.cards[s.at], t0 = performance.now(); if (!c) { result(s); return top(); }
  draw(c, `${c.kind}, question ${s.at + 1} of ${N}`, bar(N, s.at, i => s.res[i]), undefined, () => '', `<button class="main" id="next">${s.at + 1 < N ? 'Go on →' : 'See the result →'}</button>`, () => { if (run !== s) return; s.at++; show(); if (run) top(); },
    (ok, i) => { if (ok) solved(`slow:${c.id}`); else log(`slow:${c.id}`, { seed: c.seed, i }); s.ms += performance.now() - t0; s.res[s.at] = ok; mark(c.id, ok); save(); $('.prog').remove(); $('.head>div:last-child').insertAdjacentHTML('beforeend', bar(N, s.at, i => s.res[i])); });
}
// Two for each day: one about a limit, and one about ideas or code. First the ones that are due, then missed ones from the drill, then new ones.
function pick(due) {
  const M = mine(), waits = state().due, out = due.slice(0, 2), rank = id => id in (M.back || {}) ? 0 : id in (M.seen || {}) ? 2 : 1;
  for (const g of mix(['LR', 'IC'])) if (out.length < 2 && !out.some(id => g.includes(id[0]))) { const ids = mix(all(g)), free = ids.filter(id => !(`slow:${id}` in waits)); out.push(order(free.length ? free : ids, rank)[0]); }
  return out.map(s => ({ s, seed: seed() }));
}
const top = () => { scrollTo({ top: 0, behavior: 'instant' }); $('h1').focus({ preventScroll: true }); };
return { open: () => run ? show() : intro(), leave: () => { run = null; }, pick, has, card, mark, draw, again: id => ({ s: id, seed: seed() }) };
}
