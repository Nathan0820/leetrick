{
// Where each chapter sits on the map: x (percent) and row.
const SPOTS = { 'arrays-hashing': [50, 0], 'two-pointers': [40, 1], stack: [72, 1], 'binary-search': [14.6, 2], 'sliding-window': [40, 2], 'linked-list': [65.2, 2], trees: [40, 3], tries: [14.6, 4], heap: [40, 4], backtracking: [72, 4],
  intervals: [12.2, 5], greedy: [36.8, 5], graphs: [61.4, 5], 'dp-1': [86, 5], 'advanced-graphs': [36.8, 6], 'dp-2': [61.4, 6], bits: [86, 6], math: [73.7, 7] };
const LINES = ['arrays-hashing two-pointers', 'arrays-hashing stack', 'two-pointers binary-search', 'two-pointers sliding-window', 'two-pointers linked-list', 'binary-search trees', 'linked-list trees',
  'trees tries', 'trees heap', 'trees backtracking', 'backtracking graphs', 'backtracking dp-1', 'heap intervals', 'heap greedy', 'heap advanced-graphs', 'graphs advanced-graphs', 'graphs dp-2', 'dp-1 dp-2', 'dp-1 bits', 'dp-2 math', 'bits math'];
const { tricks: TRICKS, classics: PROBLEMS } = INDEX, app = document.getElementById('app');
app.innerHTML = frame('', 'learn', app.innerHTML); wire('');
const $ = id => document.getElementById(id), solved = {}; let mine = {};
const read = () => { mine = known(); for (const c of CHAPTERS) solved[c[0]] = stored(c[4]); };
const isDone = t => Array.from({ length: t.quiz }, (_, i) => solved[t.site][t.id + i]).every(Boolean), link = t => `${t.site}/#${t.id}`;
// A NeetCode 150 problem has its own page (lc-123), or it’s the main problem of a trick.
const seen = c => c.id.startsWith('lc-') ? !!solved[c.site][c.id] : isDone(TRICKS.find(t => t.site === c.site && t.id === c.id));
const strong = c => !!mine[`${c.site}/${c.id}`], marks = c => (seen(c) ? WATCHED : '') + (strong(c) ? KNOWN : '');

function map() {
  read();
  const done = TRICKS.filter(isDone).length, next = TRICKS.find(t => !isDone(t)), here = done && next ? next.site : '';
  $('map').innerHTML = `<svg viewBox="0 0 100 800" preserveAspectRatio="none" aria-hidden="true">${LINES.map(l => { const [[a, r], [b, s]] = l.split(' ').map(k => SPOTS[k]), y = r * 100 + 60, z = s * 100 + 60, m = (y + z) / 2; return `<path d="M${a} ${y}C${a} ${m} ${b} ${m} ${b} ${z}"/>`; }).join('')}</svg>`
    + CHAPTERS.map(([slug, name, e, k, , n]) => { const [x, y] = SPOTS[slug], d = TRICKS.filter(t => t.site === slug && isDone(t)).length;
      return `<a class="node ${slug === here ? 'here' : ''}" href="${slug}/" style="--x:${x};--y:${y};--k:${k}"><span class="e" aria-hidden="true">${e}</span><b>${safe(name)}</b><span class="meter"><i style="width:${Math.round(d / n * 100)}%"></i></span><small>${d === n ? '✓ done' : `${d}/${n}`}</small></a>`; }).join('');
  $('intro').textContent = `${TRICKS.length} tricks and all of the NeetCode 150. Each one is explained in simple words, and then you see it work, step by step.${done ? ` You’ve finished ${done} tricks so far. 🎉` : ''}`;
  $('go').href = next ? link(next) : 'arrays-hashing/'; $('go').textContent = !next ? 'Visit them again →' : done ? `Next: ${next.emoji} ${next.name} →` : 'Start the first trick →';
}
function checklist() {
  const total = PROBLEMS.filter(seen).length, sure = PROBLEMS.filter(strong).length, first = PROBLEMS.find(c => !seen(c)), open = new Set([...document.querySelectorAll('#list details[open]')].map(d => d.dataset.s));
  if (!open.size && first) open.add(first.site);
  $('nctext').textContent = sure === PROBLEMS.length ? 'You recognize all 150. What a season! 🎉' : `Every problem has its own page, with a short idea, an animation and the Python code. Watch it to the end to get 👀. Recognize it in practice, without its title, to get 💪.${total || sure ? ` So far: ${total} watched, ${sure} recognized.` : ''}`;
  $('list').innerHTML = CHAPTERS.map(([slug, name, emoji, color]) => { const L = PROBLEMS.filter(c => c.site === slug), n = L.filter(seen).length, m = L.filter(strong).length;
    return `<details class="panel" data-s="${slug}" style="--k:${color}" ${open.has(slug) ? 'open' : ''}><summary><span class="e" aria-hidden="true">${emoji}</span><b>${safe(name)}</b><small>${m === L.length ? '<span class="tick">✓ all</span>' : `<span class="sr">watched </span><span aria-hidden="true">👀</span> ${n}/${L.length}${m ? ` &nbsp;<span class="sr">recognized </span><span aria-hidden="true">💪</span> ${m}` : ''}`}</small></summary><ul>${L.map(c => `<li><a href="${link(c)}"><span>${FACE[c.lc[3]]} ${c.lc[0]}. ${c.name}</span><span class="mks">${marks(c)}</span></a></li>`).join('')}</ul></details>`; }).join('');
}
function find() {
  const list = search($('q').value); if (!list) { $('count').textContent = ''; $('found').innerHTML = ''; return; }
  $('count').textContent = list.length ? `${list.length} ${list.length === 1 ? 'match' : 'matches'}` : 'Nothing matches. Try a shorter word, like “sum” or “longest”.';
  $('found').innerHTML = list.map(x => { const c = CHAPTERS.find(c => c[0] === x.t.site); return `<li><a class="panel" href="${x.href}" style="--k:${c[3]}"><span class="e" aria-hidden="true">${x.t.emoji}</span><span><b>${x.name}${x.nc ? marks(x.t) : isDone(x.t) ? ' <span class="tick">✓</span>' : ''}</b><small>${x.small}</small></span><span class="clue">${safe(x.t.clue.replace(/`/g, ''))}</span><span class="tag">${c[2]} ${safe(c[1])}</span></a></li>`; }).join('');
}
// The practice page's own notes: today's practice, and what's due again.
function practice() {
  const s = stored('leetrick-practice'), d = new Date(), day = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5), due = Object.values(s.due || {}).filter(x => x.d <= day).length, done = s.last === day, open = s.now?.d === day && s.now.kind === 'day' && s.now.at > 0 && !done;
  $('five').textContent = done ? 'Practice more →' : open ? 'Go on with today’s practice →' : 'Start today’s practice →';
  $('fivetext').textContent = 'In an interview, nobody tells you the chapter. Here you learn to see it yourself, and then to write the code.';
  $('fivesay').textContent = done ? 'You’ve finished today’s practice. 🎉 Tomorrow, there are new questions.' : due ? `${due} ${due === 1 ? 'question that you missed is' : 'questions that you missed are'} back today.` : 'Five problems without their titles. Which words give the pattern away? And in between, two quick questions: how slow may it be?';
  $('fivebar').innerHTML = Array.from({ length: s.now?.d === day && s.now.kind === 'day' ? s.now.items.length : 7 }, (_, i) => { const r = done && s.now?.kind !== 'day' ? { ok: 1 } : s.now?.d === day && s.now.kind === 'day' ? s.now.res[i] : 0, at = open && i === s.now.at; return `<li class="${r && 'ok' in r ? r.ok ? 'ok' : 'no' : at ? 'now' : ''}"><span class="sr">Question ${i + 1}: ${r && 'ok' in r ? r.ok ? 'right' : 'missed' : 'open'}</span></li>`; }).join('');
  const code = Object.values(s.code || {}), full = code.filter(n => n === 3).length, stars = Object.values(s.star || {}).filter(Boolean).length, mocks = (s.mocks || []).length;
  $('ways').innerHTML = [['code', '⌨️', 'Write the code', 'Fill the gap, put it in order, or write it all', code.length ? `${code.length} of 150 started` : '150 problems'], ['mock', '🎤', 'Mock interview', 'One problem, five steps, and a clock', mocks ? `${mocks} so far` : '5 or 30 minutes'], ['drills', '🔀', 'Drills', 'What if, look-alikes, and how slow it may be', '3 minutes each'], ['patterns', '⭐', 'Your patterns', 'When each one fits, and when it breaks', stars ? `${stars} of 47 recognized` : '47 patterns']]
    .map(([to, e, t, say, state]) => `<a class="panel card" href="practice/#${to}"><span class="e" aria-hidden="true">${e}</span><b>${t}</b><span>${say}</span><small>${state}</small></a>`).join('');
  // Your progress, as soon as there is some.
  const learned = TRICKS.filter(isDone).length, watched = PROBLEMS.filter(seen).length, L = [['#map', learned, TRICKS.length, 'tricks learned'], ['#nc', watched, 150, 'problems watched'], ['practice/#code', full, 150, 'solutions written'], ['practice/#patterns', stars, 47, 'patterns recognized']];
  $('stats').hidden = !L.some(x => x[1]); $('stats').innerHTML = L.map(([to, n, all, say]) => `<a class="panel card" href="${to}"><b>${n}</b> <span class="of">of ${all}</span><br>${say}<span class="meter" aria-hidden="true"><i style="width:${Math.round(n / all * 100)}%"></i></span></a>`).join('');
}
// The small animation at the top: the longest part of “abcbade” without a repeated letter.
function demo() {
  const T = [...'abcbade'], steps = []; let l = 0, best = 0;
  const add = (r, say, bad = -1) => steps.push([l, r, bad, say, best]);
  T.forEach((c, r) => { const old = T.slice(l, r).indexOf(c); if (old >= 0) { add(r, `Another ${c}! The window may only have one.`, l + old); l += old + 1; add(r, 'So the left side moves up until the old one is out.'); } const more = r - l + 1 > best; best = Math.max(best, r - l + 1); if (old < 0) add(r, `${c} is new, so the window grows.${more ? ` Best so far: ${best}.` : ''}`); });
  add(T.length - 1, `The longest part without a repeat has ${best} letters. 🎉`); let i = 0;
  const draw = () => { const [a, b, bad, say, top] = steps[i]; MOTION.change($('demo'), `<div class="facts" style="justify-content:flex-start"><span>Window <b>${b - a + 1}</b></span><span>Best <b>${top}</b></span></div><div class="row" style="grid-template-columns:repeat(7,minmax(0,56px))">${T.map((c, x) => `<div class="cell ${x < a ? 'dim' : x === bad ? 'bad' : x === b ? 'now' : x < b ? 'hit' : ''}">${c}</div>`).join('')}${T.map((_, x) => `<div class="ptrs">${x === a ? '<i class="p0">left</i>' : ''}${x === b ? '<i class="p1">right</i>' : ''}</div>`).join('')}<i class="frame" style="grid-area:1/${a + 1}/2/${b + 2}"></i></div>`); $('say').textContent = say; };
  if (MOTION.calm.matches) { i = steps.length - 1; return draw(); }
  draw(); setInterval(() => { if (document.hidden || $('demo').getBoundingClientRect().bottom < 0) return; i = (i + 1) % steps.length; draw(); }, 1900);
}
const all = () => { map(); practice(); checklist(); find(); };
all(); demo();
$('q').oninput = find;
document.querySelectorAll('.try button').forEach(b => b.onclick = () => { $('q').value = b.textContent; find(); });
addEventListener('pageshow', e => { if (e.persisted) all(); }); // coming back with the browser's Back button
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
