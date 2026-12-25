{
// slug, name, x (percent), row. Topics with a chapter in book.js (CHAPTERS) have a lesson site.
const TOPICS = [
  ['arrays-hashing', 'Arrays & Hashing', 50, 0],
  ['two-pointers', 'Two Pointers', 40, 1], ['stack', 'Stack', 72, 1],
  ['binary-search', 'Binary Search', 14.6, 2], ['sliding-window', 'Sliding Window', 40, 2], ['linked-list', 'Linked List', 65.2, 2],
  ['trees', 'Trees', 40, 3],
  ['tries', 'Tries', 14.6, 4, 'Prefix Tree'], ['heap', 'Heap', 40, 4, 'Priority Queue'], ['backtracking', 'Backtracking', 72, 4],
  ['intervals', 'Intervals', 12.2, 5], ['greedy', 'Greedy', 36.8, 5], ['graphs', 'Graphs', 61.4, 5], ['dp-1', '1-D DP', 86, 5],
  ['advanced-graphs', 'Advanced Graphs', 36.8, 6], ['dp-2', '2-D DP', 61.4, 6], ['bits', 'Bit Manipulation', 86, 6],
  ['math', 'Math & Geometry', 73.7, 7],
];
const LINES = ['arrays-hashing two-pointers', 'arrays-hashing stack', 'two-pointers binary-search', 'two-pointers sliding-window', 'two-pointers linked-list', 'binary-search trees', 'linked-list trees',
  'trees tries', 'trees heap', 'trees backtracking', 'backtracking graphs', 'backtracking dp-1', 'heap intervals', 'heap greedy', 'heap advanced-graphs', 'graphs advanced-graphs', 'graphs dp-2', 'dp-1 dp-2', 'dp-1 bits', 'dp-2 math', 'bits math'];
const CH = Object.fromEntries(CHAPTERS.map(([slug, , emoji, color], i) => [slug, { emoji, color, no: i + 1 }]));
const $ = id => document.getElementById(id), at = Object.fromEntries(TOPICS.map(t => [t[0], t]));
const solved = {};
const read = () => { for (const s in KEYS) try { solved[s] = JSON.parse(localStorage.getItem(KEYS[s])) || {}; } catch { solved[s] = {}; } };
const isDone = t => Array.from({ length: t.quiz }, (_, i) => solved[t.site][t.id + i]).every(Boolean);
const link = t => `${t.site}/#${t.id}`;
// A NeetCode 150 problem has its own page (lc-123), or it’s the main problem of a trick.
const seen = c => c.id.startsWith('lc-') ? !!solved[c.site][c.id] : isDone(TRICKS.find(t => t.site === c.site && t.id === c.id));
const TICK = '<span class="tick"><span class="sr">done</span><span aria-hidden="true">✓</span></span>', FACE = { Easy: '🟢', Medium: '🟡', Hard: '🔴' };
function checklist() {
  const total = CLASSICS.filter(seen).length, first = CLASSICS.find(c => !seen(c)), open = new Set([...document.querySelectorAll('#nc details[open]')].map(d => d.dataset.s));
  if (!open.size && first) open.add(first.site);
  $('nctext').textContent = total === CLASSICS.length ? 'All 150 are done. What a season! 🎉' : `Every problem has its own page, with a short idea, an animation and the Python code. Watch the animation to the end to get a tick.${total ? ` You have ${total} of ${CLASSICS.length}.` : ''}`;
  $('nc').innerHTML = CHAPTERS.map(([slug, name, emoji, color], i) => { const L = CLASSICS.filter(c => c.site === slug), n = L.filter(seen).length;
    return `<details data-s="${slug}" style="--k:${color}" ${open.has(slug) ? 'open' : ''}><summary><span class="n">${roman(i + 1)}.</span><span class="e">${emoji}</span><b>${name}</b>${n === L.length ? TICK : `<small>${n}/${L.length}</small>`}</summary><ul>${L.map(c => `<li><a href="${link(c)}"><span>${FACE[c.lc[3]]} ${c.lc[0]}. ${c.name}</span>${seen(c) ? TICK : ''}</a></li>`).join('')}</ul></details>`; }).join('');
}

// "You're here!" next to the current topic, where the map has room for it. The others only get the pin.
const arrow = (css, d) => `<svg width="34" height="24" style="${css}" aria-hidden="true"><path d="${d}"/></svg>`;
const HERE = { 'arrays-hashing': ['left:67%;top:40px', arrow('left:-46px;top:6px', 'M36 9C24 5 12 6 1 13M10 3L0 14L15 18')], stack: ['left:84.5%;top:118px', arrow('left:4px;top:34px', 'M34 0C31 14 18 20 3 17M11 9L2 17L12 23')],
  'two-pointers': ['left:10%;top:132px', arrow('right:-44px;top:8px', 'M0 8C12 3 24 5 34 12M25 3L35 13L21 17')], 'binary-search': ['left:5%;top:356px', arrow('left:112px;top:-14px', 'M0 22C14 24 24 16 26 2M18 9L26 1L33 11')] };
function map() {
  read();
  const stats = Object.fromEntries(Object.keys(KEYS).map(s => { const all = TRICKS.filter(t => t.site === s); return [s, { n: all.length, done: all.filter(isDone).length }]; }));
  const done = Object.values(stats).reduce((a, s) => a + s.done, 0), next = TRICKS.find(t => !isDone(t)), here = done && next ? next.site : '';
  const lines = `<svg viewBox="0 0 100 800" preserveAspectRatio="none" aria-hidden="true">${LINES.map(l => { const [a, b] = l.split(' ').map(k => at[k]), y = a[3] * 100 + 50, z = b[3] * 100 + 50, m = (y + z) / 2;
    return `<path class="${CH[a[0]] && CH[b[0]] ? 'on' : ''}" d="M${a[2]} ${y}C${a[2]} ${m} ${b[2]} ${m} ${b[2]} ${z}"/>`; }).join('')}</svg>`;
  const node = ([slug, name, x, y]) => { const s = stats[slug], c = CH[slug], pos = `--x:${x};--y:${y}`;
    return s ? `<a class="node ${slug === here ? 'here' : ''} ${name.length > 14 ? 'long' : ''}" href="${slug}/" style="${pos};--k:${c.color}"><span class="n">${roman(c.no)}.</span><span class="e">${c.emoji}</span><span class="name">${name}</span><span class="bar"><i style="width:${s.done / s.n * 100}%"></i></span>${s.done === s.n ? '<small class="tick"><span class="sr">all done</span><span aria-hidden="true">✓</span></small>' : `<small>${s.done ? `${s.done}/${s.n}` : `${s.n} new`}</small>`}</a>`
      : `<div class="node" style="${pos}">${name}</div>`; };
  // Ready topics come first, so on a phone the dragon sits between them and the rest.
  const note = (css, html, cls = 'aside') => `<p class="pen ${cls}" style="${css}">${html}</p>`, now = stats[here];
  $('map').innerHTML = lines + CHAPTERS.map(c => node(at[c[0]])).join('')
    + note('', `<span aria-hidden="true">🐉</span>${TOPICS.every(t => CH[t[0]]) ? 'The dragon sleeps<small>(every chapter<br>is written!)</small>' : 'Here be dragons<small>(dashed chapters are<br>not written yet)</small>'}`, 'dragon')
    + TOPICS.filter(t => !CH[t[0]]).map(node).join('')
    + (HERE[here] ? note(HERE[here][0], `you’re here!${HERE[here][1]}`) : '')
    + (here === 'arrays-hashing' ? '' : note('left:67%;top:26px', '<svg width="34" height="20" style="left:-46px;top:10px" aria-hidden="true"><path d="M36 9C24 5 12 6 1 13M10 3L0 14L15 18"/></svg>start here,<br>as every student does'))
    + (now?.done ? note('left:28px;top:26px', `${at[here][1]}: ${now.done}<br><span style="display:block;margin-top:6px;height:24px;position:relative">${tally(now.done)}</span>`) : note('left:28px;top:26px', 'One trick a day<br>is a book in a season.'))
    + note('', '<span aria-hidden="true">🧭</span>Past Trees the road gets steep.<br>Bring bread. 🥖', 'road');
  $('app').querySelector('.thumbs')?.remove(); $('app').insertAdjacentHTML('beforeend', thumbs('', ''));
  $('intro').textContent = `${TRICKS.length} LeetCode tricks, each explained first and then solved step by step. All of the NeetCode 150 problems are here, too. Start at the top and follow the lines.${done ? ` You’ve finished ${done} so far. 🎉` : ''}`;
  $('go').href = next ? link(next) : 'arrays-hashing/'; $('go').textContent = !next ? 'Visit them again' : done ? `Next: ${next.name} →` : 'Start the first trick →';
}
function find() {
  const words = $('q').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) { $('count').textContent = ''; $('found').innerHTML = ''; return; }
  // Whole numbers match problem numbers exactly; words match the start of any word.
  const hits = (text, w) => /^\d+$/.test(w) ? new RegExp(`(^|\\D)${w}(\\D|$)`).test(text) : text.split(/[^\p{L}\p{N}]+/u).some(x => x.startsWith(w));
  const rank = t => { const own = `${t.name} ${t.clue} ${at[t.site][1]} ${at[t.site][4] || ''} ${t.lc[0]} ${t.lc[1]}`.toLowerCase(), more = t.more.map(m => m.join(' ')).join(' | ').toLowerCase();
    return words.every(w => hits(own, w)) ? 0 : words.every(w => hits(own + ' | ' + more, w)) ? 1 : 2; };
  const basics = CLASSICS.filter(c => words.every(w => hits(`${c.name} ${c.clue} ${at[c.site][1]} ${at[c.site][4] || ''} ${c.lc[0]}`.toLowerCase(), w)));
  const list = TRICKS.map(t => [rank(t), t]).filter(x => x[0] < 2).sort((a, b) => a[0] - b[0]);
  const n = list.length + basics.length;
  $('count').textContent = n ? `${n} ${n === 1 ? 'match' : 'matches'}` : 'Nothing matches. Try a shorter word, like “sum” or “longest”.';
  const item = (t, href, name, small) => `<li><a href="${href}" style="--k:${CH[t.site].color}"><span class="e">${t.emoji}</span><span><b>${name}</b><small>${small}</small></span><span class="clue">${t.clue.replace(/`/g, '').replace(/</g, '&lt;')}</span><span class="tag">${roman(CH[t.site].no)}. ${at[t.site][1]}</span></a></li>`;
  $('found').innerHTML = basics.map(c => item(c, link(c), c.name + (seen(c) ? TICK : ''), `LC ${c.lc[0]}, NeetCode 150`)).join('') + list.map(([r, t]) => { const m = r && t.more.find(m => words.some(w => hits(m.join(' ').toLowerCase(), w)));
    return item(t, link(t), t.name + (isDone(t) ? '<span class="tick">✓</span>' : ''), m ? `Practice: LC ${m[0]}, ${m[1]}` : `LC ${t.lc[0]}, ${t.lc[1]}`); }).join('');
}
map(); checklist(); find();
$('q').oninput = find;
document.querySelectorAll('.try button').forEach(b => b.onclick = () => { $('q').value = b.textContent; find(); });
addEventListener('pageshow', e => { if (e.persisted) { map(); checklist(); find(); } }); // coming back with the browser's Back button
}
