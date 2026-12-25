// The practice page: five mixed problems a day, look-alikes, the clue guide and weak spots.
{
const $ = s => document.querySelector(s), view = $('#view'), KEY = 'leetrick-practice', FACE = { Easy: '🟢', Medium: '🟡', Hard: '🔴' }, WAIT = [1, 3, 7, 21];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const Q = Object.fromEntries(QUESTIONS.map(q => [q.id, q])), name = k => `${PATTERNS[k][0]} ${PATTERNS[k][1]}`, when = k => md(PATTERNS[k][2]);
const side = x => typeof x === 'string' ? Q[x] : { ...x, lc: x.lc, away: `https://leetcode.com/problems/${x.lc[2]}/` };
const linkTo = q => q.away ? `<a href="${q.away}">LC ${q.lc[0]}. ${q.lc[1]} on LeetCode</a>` : `<a href="../${q.id.replace('/', '/#')}">${q.trick ? `${q.trick} (LC ${q.lc[0]})` : `LC ${q.lc[0]}. ${q.lc[1]}`}</a>`;

// known: recognized at the first try. due: when a missed one comes back. mix: what you take for what. stat: [right, all] per pattern.
let S; const fresh = () => ({ known: {}, seen: {}, due: {}, mix: {}, stat: {}, days: 0, last: 0, only: 0, now: null });
const load = () => { try { S = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { S = fresh(); } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const dueNow = () => Object.keys(S.due).filter(k => S.due[k].d <= today() && (k.startsWith('pair:') ? PAIRS[k.slice(5)] : Q[k]));
function learn(id, ok, right, wrong) {
  S.seen[id] = 1; const d = S.due[id];
  if (!ok) { S.due[id] = { b: 0, d: today() + 1 }; delete S.known[id]; const m = `${right}>${wrong}`; S.mix[m] = (S.mix[m] || 0) + 1; }
  else { S.known[id] = 1; if (d && d.d <= today()) { if (d.b === 3) delete S.due[id]; else S.due[id] = { b: d.b + 1, d: today() + WAIT[d.b + 1] }; } }
  const s = S.stat[right] ||= [0, 0]; s[1]++; if (ok) s[0]++;
}
const back = id => { const d = S.due[id]; if (!d) return ''; const n = d.d - today(); return n === 1 ? 'It comes back tomorrow.' : `It comes back in ${n} days.`; };

// ---------- sessions ----------
const item = q => ({ q: q.id, o: mix([q.pat, ...q.no]) }), pool = () => QUESTIONS.filter(q => !S.only || q.nc);
const pairOk = i => !S.only || PAIRS[i].slice(0, 2).every(x => side(x).nc);
function deal(kind) {
  const due = mix(dueNow()), items = due.slice(0, 3).map(k => k.startsWith('pair:') ? { p: +k.slice(5) } : item(Q[k]));
  if (!items.some(x => 'p' in x)) { const all = PAIRS.map((_, i) => i).filter(pairOk), open = all.filter(i => !S.seen[`pair:${i}`]); const i = mix(open.length ? open : all)[0]; if (i !== undefined) items.push({ p: i }); }
  const used = new Set(items.flatMap(x => 'p' in x ? PAIRS[x.p].slice(0, 2) : [x.q])), pats = new Set(items.map(x => x.q && Q[x.q].pat)), P = mix(pool());
  // New problems first, and half of them from the NeetCode 150, never the same pattern twice.
  for (const rule of [q => !S.seen[q.id] && !pats.has(q.pat) && (q.nc || items.length % 2), q => !S.seen[q.id] && !pats.has(q.pat), q => !pats.has(q.pat), () => true])
    for (const q of P) { if (items.length >= 5) break; if (!used.has(q.id) && rule(q)) { items.push(item(q)); used.add(q.id); pats.add(q.pat); } }
  S.now = { kind, d: today(), items: mix(items), at: 0, res: [] }; save();
}
function duel(a, b) {
  const has = q => (q.pat === a && q.no.includes(b)) || (q.pat === b && q.no.includes(a)), near = QUESTIONS.filter(has), more = QUESTIONS.filter(q => (q.pat === a || q.pat === b) && !has(q));
  S.now = { kind: 'duel', d: today(), items: mix([...mix(near), ...mix(more)].slice(0, 5)).map(item), at: 0, res: [] }; save();
}
// Colors the words that give it away, even if they run through bold text or code.
function paint(box, words) {
  const text = box.textContent, from = text.indexOf(words), to = from + words.length; if (from < 0) return;
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), nodes = []; let at = 0, n;
  while (n = walk.nextNode()) { const a = Math.max(from - at, 0), b = Math.min(to - at, n.length); if (a < b) nodes.push([n, a, b]); at += n.length; }
  for (const [n, a, b] of nodes) { const r = document.createRange(), m = document.createElement('mark'); r.setStart(n, a); r.setEnd(n, b); r.surroundContents(m); }
}
const head = (kick, title, pen) => `<div class="head"><div class="mini" aria-hidden="true">🎯</div><div><p class="kick">${kick}</p><h1 tabindex="-1">${title}</h1><p class="pen">${pen}</p></div></div>`;
const TITLE = { day: 'Today’s five', more: 'Five more', duel: 'Your mix-ups' };
function session() {
  const s = S.now; if (s.at >= s.items.length) return finish();
  const it = s.items[s.at], kick = `${TITLE[s.kind]}, question ${s.at + 1} of ${s.items.length}`;
  const next = `<button class="main" id="next">${s.at + 1 < s.items.length ? 'Next problem →' : 'See the result →'}</button>`;
  const go = () => { s.at++; save(); route(); };
  if ('p' in it) pair(it.p, kick, s.res[s.at], next, go, r => { s.res[s.at] = r; save(); });
  else question(it, kick, s.res[s.at], next, go, r => { s.res[s.at] = r; save(); });
}
function question(it, kick, res, next, go, keep) {
  const q = Q[it.q];
  view.innerHTML = `<section class="band lesson">${head(kick, 'Which pattern is it?', 'No title, no chapter. Just like in an interview.')}</section>
  <section class="band two"><div><p class="prob2" id="ask">${FACE[q.lc[3]]} ${md(q.ask)}</p><div class="q" style="grid-template-columns:0 minmax(0,1fr)">${it.o.map(k => `<button data-k="${k}"><span>${name(k)}</span></button>`).join('')}</div><div class="next" id="go"></div></div><div class="recipe" id="why" aria-live="polite"><h2 style="border:0;padding:0;font-size:25px">Before you tap</h2><dl><dt>1. What do I get?</dt><dd>Sorted or not? Positive numbers? How large is it?</dd><dt>2. What should come out?</dt><dd>One number, yes or no, or all the solutions?</dd><dt>3. Which words give it away?</dt><dd>Finish the sentence: “It must be X, because the problem says Y.”</dd></dl></div></section>${from()}`;
  const bs = [...view.querySelectorAll('.q button')];
  const show = r => {
    bs.forEach(b => { b.disabled = true; b.classList.toggle('r', b.dataset.k === q.pat); b.classList.toggle('w', b.dataset.k === r.k && !r.ok); });
    paint($('#ask'), q.hit);
    $('#why').innerHTML = `<p class="verdict ${r.ok ? '' : 'no'}">${r.ok ? '✓ Yes, you’ve got it!' : 'Not this time.'}</p><dl><dt>${name(q.pat)}</dt><dd>It fits when ${when(q.pat)}.</dd><dt>What gives it away</dt><dd>“${esc(q.hit)}”</dd><dt>The idea here</dt><dd>${md(q.why)}</dd>${r.ok ? '' : `<dt>Why not “${PATTERNS[r.k][1]}”?</dt><dd>That one fits when ${when(r.k)}.</dd>`}<dt>See the animation</dt><dd>${linkTo(q)}${r.ok ? '' : `<br>${back(q.id)}`}</dd></dl>`;
    $('#go').innerHTML = next; $('#next').onclick = go;
  };
  if (res) show(res); else bs.forEach(b => b.onclick = () => { const k = b.dataset.k, r = { k, ok: k === q.pat ? 1 : 0 }; learn(q.id, r.ok, q.pat, k); keep(r); show(r); $('#next').focus({ preventScroll: true }); if (innerWidth < 860) $('#why').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
}
function pair(i, kick, res, next, go, keep) {
  const [x, y, border] = PAIRS[i], two = [side(x), side(y)], opts = [two[0].pat, two[1].pat].sort();
  view.innerHTML = `<section class="band lesson">${head(kick, 'Almost the same?', 'One pattern belongs to each problem. Choose it for one, and the other gets the rest.')}</section>
  <section class="band"><div class="two">${two.map((q, n) => `<div class="card"><p class="kick">Problem ${n ? 'B' : 'A'}</p><p class="prob2" data-ask="${n}">${FACE[q.lc[3]]} ${md(q.ask)}</p><div class="q" style="grid-template-columns:0 minmax(0,1fr)" role="group" aria-label="Pattern for problem ${n ? 'B' : 'A'}">${opts.map(k => `<button data-n="${n}" data-k="${k}"><span>${name(k)}</span></button>`).join('')}</div></div>`).join('')}</div><div id="why" aria-live="polite" style="margin-top:24px"></div><div class="next" id="go"></div></section>${kick.startsWith('Today') || kick.startsWith('Five') ? from() : ''}`;
  const bs = [...view.querySelectorAll('.q button')];
  const show = r => {
    bs.forEach(b => { const right = two[b.dataset.n].pat; b.disabled = true; b.classList.toggle('r', b.dataset.k === right); b.classList.toggle('w', !r.ok && b.dataset.k !== right); });
    two.forEach((q, n) => q.hit && paint($(`[data-ask="${n}"]`), q.hit));
    $('#why').innerHTML = `<div class="recipe"><p class="verdict ${r.ok ? '' : 'no'}">${r.ok ? '✓ Yes, both are right!' : 'It’s the other way around.'}</p><dl><dt>Here’s the border</dt><dd>${md(border)}</dd>${two.map((q, n) => `<dt>${n ? 'B' : 'A'}: ${name(q.pat)}</dt><dd>It fits when ${when(q.pat)}.<br>${linkTo(q)}</dd>`).join('')}</dl>${r.ok ? '' : `<p style="margin:10px 0 0">${back(`pair:${i}`)}</p>`}</div>`;
    $('#go').innerHTML = next; $('#next').onclick = go;
  };
  if (res) show(res); else bs.forEach(b => b.onclick = () => { const q = two[b.dataset.n], ok = b.dataset.k === q.pat ? 1 : 0; learn(`pair:${i}`, ok, q.pat, b.dataset.k); const r = { ok }; keep(r); show(r); $('#next').focus({ preventScroll: true }); $('#why').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
}
const from = () => `<section class="band" style="padding-top:0"><div class="from"><span>Questions from:</span><button data-only="0" aria-pressed="${!S.only}">All ${QUESTIONS.length} problems</button><button data-only="1" aria-pressed="${!!S.only}">Only NeetCode 150</button></div></section>`;
view.addEventListener('click', e => { const b = e.target.closest('[data-only]'); if (!b || +b.dataset.only === S.only) return; S.only = +b.dataset.only;
  // Keep what's already answered, and deal the rest again.
  const old = S.now, n = old ? old.res.filter(Boolean).length : 0; if (old && n < old.items.length && old.kind !== 'duel') { deal(old.kind); const done = old.items.slice(0, n), ids = new Set(done.map(x => x.q ?? `p${x.p}`)); S.now = { ...old, at: Math.min(old.at, n), items: [...done, ...S.now.items.filter(x => !ids.has(x.q ?? `p${x.p}`))].slice(0, 5) }; } save(); route(true); });
function finish() {
  const s = S.now, ok = s.res.filter(r => r.ok).length, n = s.items.length;
  if (s.kind === 'day' && S.last !== s.d) { S.last = s.d; S.days++; save(); }
  const say = ok === n ? 'All of them! The abbot rings the bell. 🔔' : ok >= n - 2 ? 'Good eyes. The missed ones come back tomorrow.' : 'A hard page. That’s where you learn the most.';
  view.innerHTML = `<section class="band lesson">${head(TITLE[s.kind], `${ok} of ${n} recognized`, say)}</section>
  <section class="band two"><div><h2>What you saw</h2><ul class="rows">${s.items.map((it, i) => { const two = 'p' in it ? PAIRS[it.p].slice(0, 2).map(side) : [Q[it.q]];
    return `<li><div class="line"><span class="e">${s.res[i].ok ? '💪' : '🔁'}<span class="sr">${s.res[i].ok ? 'recognized' : 'missed'}</span></span><span>${two.map(q => `${linkTo(q)}<small>${name(q.pat)}</small>`).join('')}</span></div></li>`; }).join('')}</ul></div>
  <div><h2>What’s next?</h2><p style="margin-top:14px">${s.kind === 'day' ? 'Watch the animation of each one that you missed. Tomorrow, there are five new ones.' : 'Watch the animation of each one that you missed.'}</p>${S.days ? `<p class="pen tally">${S.days} ${S.days === 1 ? 'day' : 'days'} of practice ${tally(Math.min(S.days, 30))}</p>` : ''}<div class="next"><button class="main" id="more">Five more →</button><a class="btn" href="#pairs">Look-alikes 👯</a><a class="btn" href="#weak">Weak spots</a></div></div></section>${s.kind === 'duel' ? '' : from()}`;
  $('#more').onclick = () => { deal('more'); route(); };
}

// ---------- look-alikes ----------
function pairs(i) {
  if (PAIRS[i]) { let r; const n = PAIRS.length; return pair(i, `Look-alikes, ${i + 1} of ${n}`, r, `<button class="main" id="next">${i + 1 < n ? 'Next pair →' : 'Back to the list'}</button><a class="btn" href="#pairs">All the pairs</a>`, () => location.hash = i + 1 < n ? `pairs/${i + 1}` : 'pairs', () => save()); }
  const done = PAIRS.filter((_, i) => S.known[`pair:${i}`]).length;
  view.innerHTML = `<section class="band lesson">${head(`${PAIRS.length} pairs`, 'Look-alikes', done ? `${done} of ${PAIRS.length} told apart` : 'You know a pattern best at the place where it stops working.')}</section>
  <section class="band"><ul class="rows">${PAIRS.map((p, i) => { const [a, b] = p.slice(0, 2).map(side); return `<li><a class="line" href="#pairs/${i}"><span class="e">${S.known[`pair:${i}`] ? '💪<span class="sr">told apart</span>' : S.due[`pair:${i}`] ? '🔁<span class="sr">missed</span>' : '👯'}</span><span><b>${a.lc[1]}</b> or <b>${b.lc[1]}</b><small>LC ${a.lc[0]} and LC ${b.lc[0]}</small></span></a></li>`; }).join('')}</ul></section>`;
}

// ---------- the clue guide ----------
function guide(path) {
  const last = path.at(-1) || 'start', G = GUIDE[last], crumbs = path.map((p, i) => { const from = GUIDE[path[i - 1] || 'start']; const t = from?.[1].find(a => a[1] === p)?.[0]; return t ? `<a href="#guide${path.slice(0, i).map(x => '/' + x).join('')}">${t}</a>` : ''; }).filter(Boolean);
  const top = `<section class="band lesson">${head('Clue guide', G ? G[0] : name(last), G ? 'Answer a few questions, and get a pattern to try.' : 'Try this one first.')}</section>`;
  const trail = crumbs.length ? `<div class="crumbs"><span style="padding:9px 0">You said:</span>${crumbs.join('<span aria-hidden="true" style="padding:9px 0">→</span>')}</div>` : '';
  if (G) { view.innerHTML = `${top}<section class="band">${trail}<div class="choices">${G[1].map(([t, to]) => `<a href="#guide/${[...path, to].join('/')}">${t}</a>`).join('')}</div></section>
    ${path.length ? '' : `<section class="band"><h2>How large is n? 📏</h2><p>The size of the input is a clue, too. It tells you how slow you may be.</p><table class="sizes"><tbody>${SIZES.map(([n, t, ps]) => `<tr><td>${n}</td><td>${t}</td><td>${ps.map(k => `<a href="#guide/${k}">${name(k)}</a>`).join('')}</td></tr>`).join('')}</tbody></table></section>`}`; return; }
  const ex = [...QUESTIONS.filter(q => q.pat === last && q.nc), ...QUESTIONS.filter(q => q.pat === last && !q.nc)].slice(0, 6), look = PAIRS.map((p, i) => [p, i]).filter(([p]) => p.slice(0, 2).some(x => side(x).pat === last)), ch = CHAPTERS.find(c => c[0] === PATTERNS[last][3]);
  view.innerHTML = `${top}<section class="band">${trail}<div class="two"><div><h2>When does it fit?</h2><p style="margin-top:14px">It fits when ${when(last)}.</p><p>Not sure? Look for a small example that breaks it. If you find one, <a href="#guide${path.slice(0, -1).map(x => '/' + x).join('')}">go one question back</a>.</p><div class="next"><a class="btn" href="../${ch[0]}/">${ch[2]} Chapter: ${ch[1].replace('&', '&amp;')}</a><a class="btn" href="#guide">Start again</a></div>${look.length ? `<h2 style="margin-top:28px">Easily mixed up</h2><ul class="rows">${look.map(([p, i]) => `<li><a class="line" href="#pairs/${i}"><span class="e">👯</span><span><b>${side(p[0]).lc[1]}</b> or <b>${side(p[1]).lc[1]}</b></span></a></li>`).join('')}</ul>` : ''}</div>
    <div><h2>Problems like this</h2><ul class="rows">${ex.map(q => `<li><a class="line" href="../${q.id.replace('/', '/#')}"><span class="e">${FACE[q.lc[3]]}</span><span><b>${q.trick || q.lc[1]}</b><small>LC ${q.lc[0]}${q.trick ? `, ${q.lc[1]}` : ''}</small></span></a></li>`).join('')}</ul></div></div></section>`;
}

// ---------- weak spots ----------
function weak() {
  const M = Object.entries(S.mix).map(([k, n]) => [...k.split('>'), n]).filter(m => PATTERNS[m[0]] && PATTERNS[m[1]]).sort((a, b) => b[2] - a[2]).slice(0, 6), T = Object.entries(S.stat).filter(([k]) => PATTERNS[k]).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1] || b[1][1] - a[1][1]), n = Object.keys(S.due).length, now = dueNow().length;
  view.innerHTML = `<section class="band lesson">${head('Weak spots', 'What do you mix up?', T.length ? `${T.length} of ${Object.keys(PATTERNS).length} patterns met so far` : 'Nothing here yet.')}</section>
  ${!T.length ? '<section class="band"><p>Answer today’s five problems first. Then this page shows you which patterns you know, and which ones you take for each other.</p><div class="next"><a class="go" href="#today">Start today’s five →</a></div></section>' : `<section class="band two"><div><h2>You take one for the other</h2>${M.length ? M.map(([a, b, c], i) => `<div class="vs"><p style="margin:14px 0 4px">It was <b>${name(a)}</b>, and you said <b>${name(b)}</b>${c > 1 ? ` (${c} times)` : ''}.</p><p style="margin:0 0 8px;color:var(--soft)">The first one fits when ${when(a)}.</p><button data-duel="${i}">Practice these two</button></div>`).join('') : '<p style="margin-top:14px">No mistakes so far. 🎉</p>'}
    ${n ? `<h2 style="margin-top:28px">Coming back</h2><p style="margin-top:14px">${now ? `<b>${now}</b> ${now === 1 ? 'is' : 'are'} due today, and you’ll find ${now === 1 ? 'it' : 'them'} in your next five.` : ''} ${n - now ? `${n - now} more will come back later: after 1, 3, 7 and 21 days.` : ''}</p>` : ''}</div>
    <div><h2>Pattern by pattern</h2><ul class="rows">${T.map(([k, [r, a]]) => `<li><a class="line" href="#guide/${k}"><span class="e">${PATTERNS[k][0]}</span><span><b>${PATTERNS[k][1]}</b><small>${r} of ${a} recognized</small><span class="meter" aria-hidden="true"><i style="width:${r / a * 100}%"></i></span></span></a></li>`).join('')}</ul></div></section>`}`;
  view.querySelectorAll('[data-duel]').forEach(b => b.onclick = () => { const [x, y] = M[b.dataset.duel]; duel(x, y); location.hash = 'today'; });
}

function route(stay) {
  load(); const [tab, ...path] = (location.hash.slice(1) || 'today').split('/');
  document.querySelectorAll('.tabs a').forEach(a => a.getAttribute('href') === `#${tab}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (tab === 'pairs') pairs(path.length ? +path[0] : -1); else if (tab === 'guide') guide(path.filter(p => GUIDE[p] || PATTERNS[p])); else if (tab === 'weak') weak();
  else { if (!S.now || S.now.d !== today() || !S.now.items.every(x => 'p' in x ? PAIRS[x.p] : Q[x.q])) deal('day'); session(); }
  if (stay !== true) scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', route); addEventListener('pageshow', e => { if (e.persisted) route(true); });
document.getElementById('app').insertAdjacentHTML('beforeend', thumbs('../', '')); route();
}
