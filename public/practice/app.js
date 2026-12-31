// The practice page: five mixed problems, two questions about speed and up to two old tricks a day, drills, and the pages of Patterns: the pattern book, the clue guide and the input sizes.
{
document.getElementById('app').innerHTML = frame('../', 'practice', document.getElementById('app').innerHTML); wire('../');
if (location.search === '?plan') document.querySelector('.wide').insertAdjacentHTML('afterbegin', '<a class="btn toplan" href="../plan/">← Back to your plan 📅</a>');
const $ = s => document.querySelector(s), view = $('#view'), KEY = 'leetrick-practice', WAIT = [1, 3, 7, 21];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = s => esc(s).replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const today = dayNo;
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const Q = Object.fromEntries(QUESTIONS.map(q => [q.id, q])), name = k => `${PATTERNS[k][0]} ${PATTERNS[k][1]}`, when = k => md(PATTERNS[k][2]);
const page = id => Q[id] || REST[id]; // some tricks have no question about their pattern
const side = x => typeof x === 'string' ? Q[x] : { ...x, lc: x.lc, away: `https://leetcode.com/problems/${x.lc[2]}/` };
const linkTo = q => q.away ? `<a href="${q.away}" target="_blank" rel="noopener">LC ${q.lc[0]}. ${q.lc[1]} on LeetCode</a>` : `<a href="../${q.id.replace('/', '/#')}">${q.trick ? `${q.trick} (LC ${q.lc[0]})` : `LC ${q.lc[0]}. ${q.lc[1]}`}</a>`;

// code: 0 to 3 levels per problem. mock: the interview that's running. mocks: the ones before.
// known: recognized at the first try. due: when a missed one comes back. mix: what you take for what. stat: [right, all] per pattern.
// hints: [how many are open, since which day] per problem. helped: the fewest hints you needed to write it.
// bugs: 1 if you fixed it with help, 2 without. log: the mistake notebook.
// star: 0 to 3 per pattern, for how little help you need. now: today's practice. run: a drill. best: the speed round. slow: how slow may it be? old: the tricks that come back. say: explained out loud.
let S; const fresh = () => ({ known: {}, seen: {}, due: {}, mix: {}, stat: {}, star: {}, days: 0, last: 0, only: 0, easy: 0, now: null, run: null, best: null, old: {}, code: {}, mocks: [], mock: null, rounds: {}, hints: {}, helped: {}, bugs: {}, log: null, say: {} });
const load = () => { try { S = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { S = fresh(); } book.start(); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const dueNow = () => Object.keys(S.due).filter(k => S.due[k].d <= today() && (k.startsWith('pair:') ? PAIRS[k.slice(5)] : k.startsWith('what:') ? TWISTS[k.slice(5)] : k.startsWith('slow:') ? slow.has(k.slice(5)) : Q[k]));
// A missed one comes back tomorrow. Each time you know it, it waits longer.
function again(id, ok) {
  S.seen[id] = 1; const d = S.due[id]; if (ok) book.solved(id);
  if (!ok) { S.due[id] = { b: 0, d: today() + 1 }; delete S.known[id]; }
  else { S.known[id] = 1; if (d && d.d <= today()) { if (d.b === 3) delete S.due[id]; else S.due[id] = { b: d.b + 1, d: today() + WAIT[d.b + 1] }; } }
}
function learn(id, ok, right, wrong) {
  again(id, ok); if (!ok) { book.log(id, { a: wrong }); const m = `${right}>${wrong}`; S.mix[m] = (S.mix[m] || 0) + 1; }
  const s = S.stat[right] ||= [0, 0]; s[1]++; if (ok) s[0]++;
}
// The help fades: four choices, then find the clue first, then no choices.
const stars = k => S.star[k] ?? (S.stat[k]?.[0] ? 1 : 0), mode = k => S.easy ? 0 : Math.min(2, stars(k)), starry = n => `<span class="stars"><span class="sr">${n} of 3 stars</span><span aria-hidden="true">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span></span>`;
function rate(k, ok, lv) { const n = stars(k); S.star[k] = ok ? Math.max(n, lv + 1) : Math.max(0, n - 1); return S.star[k] > n ? S.star[k] : 0; }
const back = id => { const d = S.due[id]; if (!d) return ''; const n = d.d - today(); return n === 1 ? 'It comes back tomorrow.' : `It comes back in ${n} days.`; };

// ---------- sessions ----------
const item = q => ({ q: q.id, o: mix([q.pat, ...q.no]), lv: mode(q.pat) }), pool = () => QUESTIONS.filter(q => !S.only || q.nc);
const pairOk = i => !S.only || PAIRS[i].slice(0, 2).every(x => side(x).nc), whatOk = i => !S.only || TWISTS[i].see.some(id => Q[id].nc);
const idOf = x => 'p' in x ? `pair:${x.p}` : 't' in x ? `what:${x.t}` : 's' in x ? `slow:${x.s}` : 'r' in x ? `old:${x.r}` : x.q;
function deal(kind) {
  const due = mix(dueNow()), items = due.filter(k => !k.startsWith('slow:')).slice(0, 3).map(k => k.startsWith('pair:') ? { p: +k.slice(5) } : k.startsWith('what:') ? { t: +k.slice(5) } : item(Q[k]));
  // One of the five puts two problems next to each other: look-alikes, or a small change.
  if (items.every(x => x.q)) { const all = [...PAIRS.map((_, p) => ({ p })).filter(x => pairOk(x.p)), ...TWISTS.map((_, t) => ({ t })).filter(x => whatOk(x.t))], open = all.filter(x => !S.seen[idOf(x)]), from = open.length ? open : all, kinds = mix(['p', 't'].filter(k => from.some(x => k in x))); const x = mix(from.filter(x => kinds[0] in x))[0]; if (x) items.push(x); }
  const used = new Set(items.flatMap(x => 'p' in x ? PAIRS[x.p].slice(0, 2) : [x.q])), pats = new Set(items.map(x => x.q && Q[x.q].pat)), P = mix(pool());
  // One of them is about a pattern that you've mixed up. Then new problems, half of them from the NeetCode 150, never the same pattern twice.
  const mixed = new Set(Object.keys(S.mix).flatMap(k => k.split('>')).filter(k => stars(k) < 3)); let extra = 1;
  for (const rule of [q => extra && mixed.has(q.pat) && !S.seen[q.id] && !pats.has(q.pat) && !(extra = 0), q => !S.seen[q.id] && !pats.has(q.pat) && (q.nc || items.length % 2), q => !S.seen[q.id] && !pats.has(q.pat), q => !pats.has(q.pat), () => true])
    for (const q of P) { if (items.length >= 5) break; if (!used.has(q.id) && rule(q)) { items.push(item(q)); used.add(q.id); pats.add(q.pat); } }
  // Two quick questions about speed go in between, and it always starts with a problem.
  const list = mix(items); slow.pick(due.filter(k => k.startsWith('slow:')).map(k => k.slice(5))).forEach((x, i) => list.splice(i * 3 + 1 + Math.floor(Math.random() * 3), 0, x));
  // Tricks that you've finished come back, too.
  recall.pick().forEach((x, i) => list.splice(i * 4 + 2, 0, x));
  S.now = { kind, d: today(), items: list, at: 0, res: [] }; save();
}
const drill = (kind, items, k) => { S.run = { kind, k, items, at: 0, res: [], d: today() }; save(); };
function duel(a, b) {
  const has = q => (q.pat === a && q.no.includes(b)) || (q.pat === b && q.no.includes(a)), near = QUESTIONS.filter(has), more = QUESTIONS.filter(q => (q.pat === a || q.pat === b) && !has(q));
  drill('duel', mix([...mix(near), ...mix(more)].slice(0, 5)).map(q => ({ ...item(q), lv: 0, duel: 1 })));
}
// Yes or no: one pattern against the problems that look like it.
const yes = k => QUESTIONS.filter(q => q.pat === k), looks = k => QUESTIONS.filter(q => q.no.includes(k)), canSpot = k => yes(k).length > 2 && looks(k).length > 2;
function spot(k) {
  const y = mix(yes(k)).slice(0, 3 + Math.floor(Math.random() * 3)), n = mix(looks(k)).sort((a, b) => (S.mix[`${b.pat}>${k}`] || 0) - (S.mix[`${a.pat}>${k}`] || 0));
  drill('spot', mix([...y, ...n.slice(0, 8 - y.length)]).map(q => ({ q: q.id })), k);
}
// One topic: five of its problems that you don't recognize yet, NeetCode problems first, and three from other topics, so you still have to think.
function topic(slug) {
  const mine = q => q.id.startsWith(slug + '/'), rank = q => (S.known[q.id] ? 4 : 0) + (q.nc ? 0 : 1), five = mix(QUESTIONS.filter(mine)).sort((a, b) => rank(a) - rank(b)).slice(0, 5), pats = new Set(five.map(q => q.pat));
  drill('topic', mix([...five, ...mix(QUESTIONS.filter(q => !mine(q) && q.nc && !pats.has(q.pat))).slice(0, 3)]).map(item), slug);
}
// Colors the words that give it away, even if they run through bold text or code.
function paint(box, words) {
  const text = box.textContent, from = text.indexOf(words), to = from + words.length; if (from < 0) return;
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), nodes = []; let at = 0, n;
  while (n = walk.nextNode()) { const a = Math.max(from - at, 0), b = Math.min(to - at, n.length); if (a < b) nodes.push([n, a, b]); at += n.length; }
  for (const [n, a, b] of nodes) { const r = document.createRange(), m = document.createElement('mark'); r.setStart(n, a); r.setEnd(n, b); r.surroundContents(m); }
}
// Each part of the page has its own picture, and a pattern has its own emoji.
const FACES = { drills: '🏋️', what: '🔀', pairs: '👯', speed: '⚡', slow: '🐢', say: '🗣️', code: '⌨️', mock: '🎤', patterns: '🧩', weak: '🧩', guide: '🧭', sheets: '📄', limits: '📏', python: '🐍', ready: '📊', bug: '🐛', mistakes: '📓' }, NAMES = { today: 'Today’s practice', drills: 'Drills', what: 'What if?', pairs: 'Look-alikes', speed: 'Speed round', slow: 'How slow may it be?', say: 'Say it', code: 'Write the code', mock: 'Mock interview', patterns: 'Patterns', guide: 'Clue guide', sheets: 'Cheat sheets', limits: 'Input size', python: 'Python toolbox', ready: 'Am I ready?', bug: 'Fix the bug', mistakes: 'Mistake notebook' };
const here = () => (location.hash.slice(1) || 'today').split('/'), face = () => { const [tab, k] = here(); return tab === 'patterns' && PATTERNS[k]?.[0] || tab === 'run' && { duel: '👀', again: '📓', spot: '🚦', topic: CHAPTERS.find(c => c[0] === S.run?.k)?.[2] }[S.run?.kind] || FACES[tab] || '🎯'; };
const head = (kick, title, pen, more = '') => `<div class="head"><div class="mini" aria-hidden="true">${face()}</div><div><p class="kick">${kick}</p><h1 tabindex="-1">${title}</h1><p class="pen">${pen}</p>${more}</div></div>`;
// A small bar: which questions are done, and which one is open.
const bar = (n, at, ok) => `<ol class="prog" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<li class="${i < at || ok(i) !== undefined ? ok(i) ? 'ok' : 'no' : i === at ? 'now' : ''}"></li>`).join('')}</ol>`;
const TITLE = { day: 'Today’s practice', more: 'More practice', duel: 'Your mix-ups', spot: 'Yes or no?', topic: 'One topic', again: 'Your mistakes' }, isDone = r => r && 'ok' in r;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', near = e => e.scrollIntoView({ block: 'nearest', behavior: calm() });
function session(s) {
  if (s.at >= s.items.length) return finish(s);
  const it = s.items[s.at], kick = `${TITLE[s.kind]}, question ${s.at + 1} of ${s.items.length}`;
  const next = `<button class="main" id="next">${s.at + 1 < s.items.length ? 'Next question →' : 'See the result →'}</button>`;
  const go = () => { s.at++; save(); route(); };
  const keep = r => { s.res[s.at] = r; save(); }, args = [kick, s.res[s.at], next, go, keep];
  const show = () => { const h = $('.head>div:last-child'); h.querySelector('.prog')?.remove(); h.insertAdjacentHTML('beforeend', bar(s.items.length, s.at, i => isDone(s.res[i]) ? s.res[i].ok : undefined)); }; args[4] = r => { keep(r); show(); };
  if ('p' in it) pair(it.p, ...args); else if ('t' in it) what(it.t, ...args); else if ('s' in it) speedy(it, ...args); else if ('r' in it) recall.show(it, ...args); else if (s.kind === 'spot') yesNo(s.k, it, ...args); else question(it, ...args); show();
}
// Cuts a text into pieces that you can tap. The words that give it away stay in one piece.
function cut(q) {
  const plain = s => s.replace(/\*\*|`/g, ''), at = q.ask.search(/ Here(:|,| are| is)/), text = at < 0 ? q.ask : q.ask.slice(0, at), rest = at < 0 ? '' : q.ask.slice(at), from = plain(text).indexOf(q.hit), to = from + q.hit.length; if (from < 0) return null;
  const JOIN = /^(and|or|so|with|without|in|where|which|if|when|from|to|by|at|that|but|as|until)$/, words = text.split(' '), out = []; let now = '', pos = 0;
  words.forEach((w, i) => {
    now += (now ? ' ' : '') + w; const n = plain(now).length, end = pos + n, even = (now.match(/\*\*/g) || []).length % 2 === 0 && (now.match(/`/g) || []).length % 2 === 0 && (now.match(/[([]/g) || []).length === (now.match(/[)\]]/g) || []).length, left = words.slice(i + 1).join(' ').split(/[.?!:;,]( |$)/)[0].length;
    if (i === words.length - 1 || even && (end <= from || end >= to) && (/[.?!:;]\**$/.test(w) && n > 9 || /,\**$/.test(w) && n > 15 && left > 11 && !/^\W*[\d(]/.test(w) && !/^\W*\d/.test(words[i + 1]) || JOIN.test(words[i + 1]) && !JOIN.test(w) && !/^\W*\d+$/.test(w) && n > 17 && left > 12 || end === from - 1 && n > 17 || end === to && end - Math.max(pos, 0) >= q.hit.length && left > 12)) { out.push([now, pos <= from && end >= to]); pos = end + 1; now = ''; }
  });
  for (let i = out.length - 1; i > 0; i--) if (out[i][0].length < 12 && !out[i][1]) out[i - 1][0] += ' ' + out.splice(i, 1)[0][0]; // no crumbs
  return out.length > 2 ? { parts: out.map(x => x[0]), right: out.findIndex(x => x[1]), rest } : null;
}
// How large the input can be on LeetCode, and what that means.
const size = q => q.lim ? `<p class="size"><span aria-hidden="true">📏</span> ${esc(q.lim.t).replace(STEPS.LIM, '<b>$&</b>')}</p>` : '', sizeSays = q => q.lim ? `<dt>What the limit says</dt><dd>${esc(STEPS.says(q.lim)).replace(/O\((?:[^()]|\([^()]*\))*\)/g, '<span class="nb">$&</span>')}</dd>` : '';
const bare = s => esc(s.replace(/\*\*|`/g, '').replace(/[.,:;]+$/, ''));
const HOW = [['Which pattern is it?', 'No title, no chapter. Just like in an interview.'], ['Which words give it away?', 'Tap them first. Then name the pattern.'], ['No choices this time', 'Find the clue, and then name the pattern yourself.']];
const TIPS = '<h2>Before you tap</h2><dl><dt>1. What do I get?</dt><dd>Sorted or not? Positive numbers? How large is it?</dd><dt>2. What should come out?</dt><dd>One number, yes or no, or all the solutions?</dd><dt>3. Which words give it away?</dt><dd>Finish the sentence: “It must be X, because the problem says Y.”</dd></dl>';
function question(it, kick, r, next, go, keep) {
  const q = Q[it.q], lv = it.lv || 0, C = lv ? cut(q) : null, [title, pen] = HOW[lv === 1 && !C ? 0 : lv]; r = { ...r };
  view.innerHTML = `<section>${head(kick, title, lv === 2 && !C ? 'You know this pattern well. Can you name it yourself?' : pen)}</section>
  <section class="two"><div><div class="prob2 panel" id="ask"></div><div id="tap"></div><div class="next" id="go"></div></div><div class="recipe" id="why" aria-live="polite">${TIPS}</div></section>${it.duel ? '' : from()}`;
  const ask = $('#ask'), tap = $('#tap'), why = $('#why');
  const answer = k => {
    if (k !== q.pat && lv === 2 && !r.h) { r.h = k; const m = `${q.pat}>${k}`; S.mix[m] = (S.mix[m] || 0) + 1; keep(r); return draw(1); } // one more try, with the clue and four choices
    r.k = k; r.ok = k === q.pat ? 1 : 0;
    const lost = C && r.c !== C.right && { c: r.c < 0 ? '' : C.parts[r.c].replace(/\*\*|`/g, '') }; // the words that you tapped instead
    if (r.ok && r.h) { book.log(q.id, { a: r.h, ...lost }); S.seen[q.id] = 1; S.due[q.id] = { b: 0, d: today() + 1 }; } else { learn(q.id, r.ok, q.pat, k); if (!r.ok && lost) Object.assign(S.log[q.id], lost); r.up = rate(q.pat, r.ok, lv); }
    keep(r); draw(1);
  };
  const choices = o => `<div class="q" role="group" aria-label="Pattern">${o.map(k => `<button data-k="${k}"${k === r.h ? ' disabled class="w"' : ''}><span>${name(k)}</span></button>`).join('')}</div>`;
  function draw(moved) {
    const done = 'ok' in r, clue = C && r.c === undefined && !done, found = C && r.c === C.right;
    ask.innerHTML = `${FACE[q.lc[3]]} ${clue ? C.parts.map((p, i) => `<button class="bit" data-c="${i}">${md(p)}</button>`).join(' ') + md(C.rest) : md(q.ask)}${size(q)}`; ask.classList.toggle('bits', !!clue);
    if (done || r.h || lv === 1 && !clue) paint(ask, q.hit);
    if (clue) { tap.innerHTML = '<div class="next"><button id="dunno">I don’t see it</button></div>'; ask.querySelectorAll('.bit').forEach(b => b.onclick = () => { r.c = +b.dataset.c; keep(r); draw(1); }); $('#dunno').onclick = () => { r.c = -1; keep(r); draw(1); }; return; }
    if (!done) {
      const say = r.h ? `<p class="verdict no">Not that one.</p><dl><dt>${name(r.h)}</dt><dd>It fits when ${when(r.h)}.</dd><dt>Try again</dt><dd>Now the words that give it away are marked, and there are only ${it.o.includes(r.h) ? 'three' : 'four'} left.</dd></dl>`
        : C ? `<p class="verdict${lv === 1 && !found ? ' mid' : ''}">${lv === 2 ? 'Good. Keep it in mind.' : found ? '✓ That’s the clue!' : r.c < 0 ? 'Look at the marked words.' : 'Almost. The strongest clue is marked.'}</p><dl><dt>Your sentence</dt><dd>“It must be … , because the problem says <b>${bare(lv === 1 ? q.hit : r.c < 0 ? '…' : C.parts[r.c])}</b>.”</dd></dl>` : TIPS;
      why.innerHTML = say;
      if (lv < 2 || r.h) tap.innerHTML = (C || r.h ? '<h2 class="ask2" tabindex="-1">So which pattern is it?</h2>' : '') + choices(it.o);
      else tap.innerHTML = `<h2 class="ask2" tabindex="-1">So which pattern is it?</h2><p class="hint2">First the family, then the pattern.</p><div class="fams">${FAMILIES.map((f, i) => `<div><button class="fam" aria-expanded="false" data-f="${i}">${f}</button><div hidden></div></div>`).join('')}</div>`;
      tap.querySelectorAll('.fam').forEach(b => b.onclick = () => { const open = b.getAttribute('aria-expanded') === 'true'; tap.querySelectorAll('.fam').forEach(x => { const on = x === b && !open; x.setAttribute('aria-expanded', on); x.nextElementSibling.hidden = !on; x.nextElementSibling.innerHTML = on ? choices(Object.keys(PATTERNS).filter(k => PATTERNS[k][4] === +x.dataset.f)) : ''; }); });
      tap.onclick = e => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) answer(b.dataset.k); };
      if (moved) { $('.ask2')?.focus({ preventScroll: true }); near(innerWidth < 860 && r.h ? ask : tap); }
      return;
    }
    tap.onclick = null; tap.innerHTML = lv < 2 || r.h ? choices(it.o) : choices([...new Set([q.pat, r.k])]);
    tap.querySelectorAll('button').forEach(b => { b.disabled = true; b.classList.toggle('r', b.dataset.k === q.pat); b.classList.toggle('w', b.dataset.k !== q.pat && (b.dataset.k === r.k || b.dataset.k === r.h)); });
    const up = ['', 'Next time with this pattern, you’ll find the clue first.', 'Next time with this pattern, there are no choices.', 'You name this pattern without any help!'][r.up || 0];
    why.innerHTML = `<p class="verdict ${r.ok ? '' : 'no'}">${r.ok ? r.h ? '✓ Yes, with a hint.' : '✓ Yes, you’ve got it!' : 'Not this time.'}</p>${r.up && !S.easy ? `<p class="up">${starry(r.up)} ${up}</p>` : ''}<dl><dt>${name(q.pat)}</dt><dd>It fits when ${when(q.pat)}.</dd><dt>What gives it away</dt><dd>“${esc(q.hit)}”${C ? found ? ' <b class="tick">✓ You found it.</b>' : r.c >= 0 ? `<br>You chose “${bare(C.parts[r.c])}”.` : '' : ''}</dd><dt>The idea here</dt><dd>${md(q.why)}</dd>${sizeSays(q)}${r.ok ? '' : `<dt>Why not “${PATTERNS[r.k][1]}”?</dt><dd>That one fits when ${when(r.k)}.</dd>`}<dt>See the animation</dt><dd>${linkTo(q)}${r.ok && !r.h ? '' : `<br>${back(q.id)}`}</dd></dl>`;
    $('#go').innerHTML = next; $('#next').onclick = go;
    if (moved) { $('#next').focus({ preventScroll: true }); if (innerWidth < 860) near(why); }
  }
  draw();
}
// One pattern, yes or no.
function yesNo(k, it, kick, res, next, go, keep) {
  const q = Q[it.q], is = q.pat === k;
  view.innerHTML = `<section>${head(kick, `Is it “${PATTERNS[k][1]}”?`, `It fits when ${when(k)}.`)}</section>
  <section class="two"><div><div class="prob2 panel" id="ask">${FACE[q.lc[3]]} ${md(q.ask)}${size(q)}</div><div class="q yn" role="group" aria-label="${PATTERNS[k][1]}?"><button data-y="1"><span>Yes, it fits</span></button><button data-y="0"><span>No, something else</span></button></div><div class="next" id="go"></div></div><div class="recipe" id="why" aria-live="polite"><h2>Try to break it</h2><dl><dt>${name(k)} breaks when</dt><dd>${md(PATTERNS[k][5])}.</dd></dl></div></section>`;
  const show = r => {
    view.querySelectorAll('.q button').forEach(b => { b.disabled = true; b.classList.toggle('r', !!+b.dataset.y === is); b.classList.toggle('w', !r.ok && !!+b.dataset.y !== is); }); paint($('#ask'), q.hit);
    $('#why').innerHTML = `<p class="verdict ${r.ok ? '' : 'no'}">${r.ok ? '✓ Right!' : is ? 'It does fit.' : 'It doesn’t fit.'}</p><dl><dt>${is ? 'Yes' : 'No, it’s'} ${name(q.pat)}</dt><dd>${is ? '' : `It fits when ${when(q.pat)}. `}The words are “${esc(q.hit)}”.</dd><dt>The idea here</dt><dd>${md(q.why)}</dd>${sizeSays(q)}<dt>See the animation</dt><dd>${linkTo(q)}</dd></dl>`;
    $('#go').innerHTML = next; $('#next').onclick = go;
  };
  if (res) show(res); else view.querySelectorAll('.q button').forEach(b => b.onclick = () => { const ok = !!+b.dataset.y === is ? 1 : 0, r = { ok }; if (!ok) book.log(q.id, is ? { no: k } : { a: k }); if (!ok && !is) { const m = `${q.pat}>${k}`; S.mix[m] = (S.mix[m] || 0) + 1; } keep(r); show(r); $('#next').focus({ preventScroll: true }); if (innerWidth < 860) near($('#why')); });
}
// The same problem with one small change.
const CHANGE = /\[(.+?) → (.+?)\]/g, before = t => md(t.text.replace(CHANGE, (_, a) => a === 'nothing' ? '' : `⟦${a}⟧`)).replace(/⟦(.*?)⟧/g, '<u class="old">$1</u>'), after = t => md(t.text.replace(CHANGE, (_, a, b) => `⟦${b}⟧`)).replace(/⟦(.*?)⟧/g, '<mark>$1</mark>');
function what(i, kick, res, next, go, keep) {
  const t = TWISTS[i], keys = Object.keys(PATTERNS), opts = [...new Set([t.was, t.now, ...t.no])].sort((a, b) => keys.indexOf(a) - keys.indexOf(b)), same = t.was === t.now;
  view.innerHTML = `<section>${head(kick, 'What if one thing changes?', 'You know how to solve the first one. Does the pattern survive?')}</section>
  <section class="two"><div class="panel ask"><p class="kick">Before</p><p class="prob2">${before(t)}</p><p class="was">Solved with <b>${name(t.was)}</b></p></div>
  <div class="panel ask"><p class="kick">After the change</p><p class="prob2">${after(t)}</p><div class="q" role="group" aria-label="Pattern after the change">${opts.map(k => `<button data-k="${k}"><span>${k === t.was ? `Still ${name(k)}` : name(k)}</span></button>`).join('')}</div></div></section>
  <section><div id="why" aria-live="polite"></div><div class="next" id="go"></div></section>`;
  const show = r => {
    view.querySelectorAll('.q button').forEach(b => { b.disabled = true; b.classList.toggle('r', b.dataset.k === t.now); b.classList.toggle('w', !r.ok && b.dataset.k === r.k); });
    $('#why').innerHTML = `<div class="recipe"><p class="verdict ${r.ok ? '' : 'no'}">${r.ok ? same ? '✓ Yes, it survives!' : '✓ Yes, that changes everything!' : same ? 'Not this time. The pattern survives.' : 'Not this time.'}</p><dl><dt>${same ? 'Why it still works' : `Now it’s ${name(t.now)}`}</dt><dd>${md(t.why)}</dd>${same ? '' : `<dt>${name(t.was)} breaks when</dt><dd>${md(PATTERNS[t.was][5])}.</dd>`}${t.see.length ? `<dt>See ${t.see.length > 1 ? 'the animations' : 'an animation'}</dt><dd>${t.see.map(id => linkTo(Q[id])).join('<br>')}</dd>` : ''}</dl>${r.ok ? '' : `<p style="margin:10px 0 0">${back(`what:${i}`)}</p>`}</div>`;
    $('#go').innerHTML = next; $('#next').onclick = go;
  };
  if (res) show(res); else view.querySelectorAll('.q button').forEach(b => b.onclick = () => { const k = b.dataset.k, r = { k, ok: k === t.now ? 1 : 0 }; learn(`what:${i}`, r.ok, t.now, k); keep(r); show(r); $('#next').focus({ preventScroll: true }); near($('#why')); });
}
function pair(i, kick, res, next, go, keep) {
  const [x, y, border] = PAIRS[i], two = [side(x), side(y)], opts = [two[0].pat, two[1].pat].sort();
  view.innerHTML = `<section>${head(kick, 'Almost the same?', 'One pattern belongs to each problem. Choose it for one, and the other gets the rest.')}</section>
  <section><div class="two">${two.map((q, n) => `<div class="panel ask"><p class="kick">Problem ${n ? 'B' : 'A'}</p><p class="prob2" data-ask="${n}">${FACE[q.lc[3]]} ${md(q.ask)}</p><div class="q" role="group" aria-label="Pattern for problem ${n ? 'B' : 'A'}">${opts.map(k => `<button data-n="${n}" data-k="${k}"><span>${name(k)}</span></button>`).join('')}</div></div>`).join('')}</div><div id="why" aria-live="polite" style="margin-top:24px"></div><div class="next" id="go"></div></section>${kick.startsWith('Today') || kick.startsWith('More') ? from() : ''}`;
  const bs = [...view.querySelectorAll('.q button')];
  const show = r => {
    bs.forEach(b => { const right = two[b.dataset.n].pat; b.disabled = true; b.classList.toggle('r', b.dataset.k === right); b.classList.toggle('w', !r.ok && b.dataset.k !== right); });
    two.forEach((q, n) => q.hit && paint($(`[data-ask="${n}"]`), q.hit));
    $('#why').innerHTML = `<div class="recipe"><p class="verdict ${r.ok ? '' : 'no'}">${r.ok ? '✓ Yes, both are right!' : 'It’s the other way around.'}</p><dl><dt>Here’s the border</dt><dd>${md(border)}</dd>${two.map((q, n) => `<dt>${n ? 'B' : 'A'}: ${name(q.pat)}</dt><dd>It fits when ${when(q.pat)}.<br>${linkTo(q)}</dd>`).join('')}</dl>${r.ok ? '' : `<p style="margin:10px 0 0">${back(`pair:${i}`)}</p>`}</div>`;
    $('#go').innerHTML = next; $('#next').onclick = go;
  };
  if (res) show(res); else bs.forEach(b => b.onclick = () => { const q = two[b.dataset.n], ok = b.dataset.k === q.pat ? 1 : 0; learn(`pair:${i}`, ok, q.pat, b.dataset.k); const r = { ok }; keep(r); show(r); $('#next').focus({ preventScroll: true }); $('#why').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
}
// How slow may it be? The same cards as in the drill.
function speedy(it, kick, res, next, go, keep) {
  const c = slow.card(it.s, it.seed), id = `slow:${it.s}`;
  slow.draw(c, kick, '', res?.i, () => `<p style="margin:10px 0 0">${back(id)}</p>`, next, go, (ok, i) => { again(id, ok); if (!ok) book.log(id, { seed: it.seed, i }); slow.mark(it.s, ok); keep({ ok: ok ? 1 : 0, i }); });
}
// The settings stay closed, but they say what they are.
let openSet = false; view.addEventListener('toggle', e => { if (e.target.matches('.set')) openSet = e.target.open; }, true);
const sort = x => 's' in x ? 's' : 'r' in x ? 'r' : '';
const from = () => `<section><details class="set"${openSet ? ' open' : ''}><summary>Settings<small>${S.easy ? 'always four choices' : 'the help fades'}, ${S.only ? 'only NeetCode 150' : `all ${QUESTIONS.length} problems`}</small></summary><div class="from"><span>Help:</span><button data-easy="0" aria-pressed="${!S.easy}">Fades as you learn</button><button data-easy="1" aria-pressed="${!!S.easy}">Always four choices</button></div><div class="from"><span>Questions from:</span><button data-only="0" aria-pressed="${!S.only}">All ${QUESTIONS.length} problems</button><button data-only="1" aria-pressed="${!!S.only}">Only NeetCode 150</button></div></details></section>`;
view.addEventListener('click', e => { const b = e.target.closest('[data-easy]'); if (!b || +b.dataset.easy === S.easy) return; S.easy = +b.dataset.easy; const s = S.now; s?.items.forEach((x, i) => { if (x.q && !isDone(s.res[i])) { x.lv = mode(Q[x.q].pat); delete s.res[i]; } }); save(); route(true); });
view.addEventListener('click', e => { const b = e.target.closest('[data-only]'); if (!b || +b.dataset.only === S.only) return; S.only = +b.dataset.only;
  // Keep what's already answered, and deal the rest again.
  const old = S.now, n = old ? old.res.filter(isDone).length : 0; if (old && n < old.items.length) { deal(old.kind); const items = old.items.slice(0, n), ids = new Set(items.map(idOf)); for (const x of S.now.items) if (!ids.has(idOf(x)) && items.filter(y => sort(y) === sort(x)).length < (sort(x) ? 2 : 5)) items.push(x); S.now = { ...old, res: old.res.slice(0, n), at: Math.min(old.at, n), items }; } save(); route(true); });
function finish(s) {
  const ok = s.res.filter(r => r.ok && !r.h).length, n = s.items.length, daily = s.kind === 'day' || s.kind === 'more';
  if (s.kind === 'day' && S.last !== s.d) { S.last = s.d; S.days++; save(); }
  if (s.kind === 'topic' && s.d && S.rounds[s.k] !== s.d) { S.rounds[s.k] = s.d; save(); } // for the interview plan
  const say = ok === n ? 'All of them! That’s a perfect round. 🔔' : s.kind === 'spot' ? 'Look at the missed ones again. What made them look alike?' : ok >= n - 2 ? 'Good eyes. The missed ones come back tomorrow.' : 'A hard round. That’s where you learn the most.';
  const C = s.items.map((x, i) => x.lv && s.res[i].c !== undefined ? s.res[i].c === cut(Q[x.q])?.right : null).filter(x => x !== null), line = (icon, sr, html) => `<li><div class="line"><span class="e">${icon}<span class="sr">${sr}</span></span><span>${html}</span></div></li>`;
  view.innerHTML = `<section>${head(TITLE[s.kind], `${ok} of ${n} ${s.kind === 'duel' ? 'recognized' : 'right'}`, say)}</section>
  <section class="two"><div><h2>What you saw</h2><ul class="rows">${s.items.map((it, i) => { const r = s.res[i], t = TWISTS[it.t], c = 's' in it && slow.card(it.s, it.seed), html = it.r ? `🔁 ${linkTo(page(it.r))}<small>${it.k === 'line' ? 'The line that does the trick' : 'The clue of the trick'}</small>` : c ? `🐢 ${c.html ? c.short : esc(c.short)}<small>${esc(c.right)}</small>` : t ? `${t.see.length ? linkTo(Q[t.see.at(-1)]) : `LC ${t.n}`}<small>${t.was === t.now ? `Still ${name(t.now)}` : `${name(t.was)} → ${name(t.now)}`}</small>` : ('p' in it ? PAIRS[it.p].slice(0, 2).map(side) : [Q[it.q]]).map(q => `${linkTo(q)}<small>${name(q.pat)}</small>`).join('');
    return line(...(r.ok ? r.h ? ['🙂', 'with a hint'] : ['💪', 'recognized'] : ['🔁', 'missed']), html); }).join('')}</ul></div>
  <div><h2>What’s next?</h2><p style="margin-top:14px">${s.items.some((x, i) => sort(x) !== 's' && !s.res[i].ok) ? 'Watch the animation of each one that you missed. ' : ''}${s.items.some((x, i) => 's' in x && !s.res[i].ok) ? 'Too slow or fast enough? <a href="#slow">Put n into the formula 📏</a>. ' : ''}${s.kind === 'day' ? 'Tomorrow, there are new ones.' : ''}</p>${C.length ? `<p>You found the clue in <b>${C.filter(Boolean).length} of ${C.length}</b> texts.</p>` : ''}${ok < n && s.kind !== 'again' ? '<p>What you missed is in your <a href="#mistakes">mistake notebook 📓</a>.</p>' : ''}${daily && S.days ? `<p class="pen">${S.days} ${S.days === 1 ? 'day' : 'days'} of practice 🔥</p>` : ''}<div class="next">${s.kind === 'again' ? '<a class="go" id="more" href="#mistakes">Back to your notebook →</a>' : `<button class="main" id="more">${s.kind === 'spot' || s.kind === 'topic' ? 'Another round' : 'Practice more'} →</button>`}${s.kind === 'spot' ? `<a class="btn" href="#patterns/${s.k}">Back to the pattern</a>` : s.kind === 'topic' ? `<a class="btn" href="#ready/${s.k}">Am I ready? 📊</a>` : ''}<a class="btn" href="#drills">Drills 🏋️</a><a class="btn" href="#patterns">My patterns 🧩</a></div></div></section>${daily ? from() : ''}`;
  if (s.kind !== 'again') $('#more').onclick = () => { if (s.kind === 'spot') { spot(s.k); return route(); } if (s.kind === 'topic') { topic(s.k); return route(); } deal('more'); location.hash === '#run' ? location.hash = 'today' : route(); };
}

// ---------- drills ----------
function drills() {
  const told = PAIRS.filter((_, i) => S.known[`pair:${i}`]).length, kept = TWISTS.filter((_, i) => S.known[`what:${i}`]).length, k = Object.keys(PATTERNS).filter(canSpot).sort((a, b) => missed(b) - missed(a) || stars(a) - stars(b))[0];
  const best = b => b?.ok !== undefined ? `Best: ${b.ok} of 10 in ${secs(b.ms)}` : 'Not tried yet';
  view.innerHTML = `<section>${head('Drills', 'Train one thing at a time', 'Each drill takes about three minutes.')}</section>
  <section><ul class="rows drills">${[['#what', '🔀', 'What if?', 'One word of the problem changes. Does your pattern survive?', `${kept} of ${TWISTS.length} seen through`], ['#pairs', '👯', 'Look-alikes', 'Two problems that sound the same. Which pattern belongs to which?', `${told} of ${PAIRS.length} told apart`], ['#speed', '⚡', 'Speed round', 'Ten short clues. Name the pattern before you start to think.', best(S.best)], ['#slow', '🐢', 'How slow may it be?', 'n ≤ 100,000. Is your idea fast enough? Often that rules out half of the patterns.', best(S.slow)], [`#spot/${k}`, '🚦', 'Yes or no?', 'Eight problems, and one pattern. Does it fit, or does it only look like it?', `Next: ${name(k)}`], ['#bug', '🐛', 'Fix the bug', 'One line of the solution is wrong. Break it, find the line, and repair it with real Python.', fixit.state()], ['#say', '🗣️', 'Say it like in an interview', 'Explain a pattern in half a minute, and compare it with a good answer.', say.state()]]
    .map(([to, e, t, text, state]) => `<li><a class="line" href="${to}"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${text}</small></span><em>${state}</em><span class="to" aria-hidden="true">→</span></a></li>`).join('')}</ul></section>`;
}
const missed = k => Object.entries(S.mix).reduce((n, [m, c]) => n + (m.split('>').includes(k) ? c : 0), 0), secs = ms => { const n = Math.max(1, Math.round(ms / 1000)); return `${n} second${n === 1 ? '' : 's'}`; };

// ---------- what if ----------
function whats(i) {
  const n = TWISTS.length;
  if (TWISTS[i]) return what(i, `What if? ${i + 1} of ${n}`, undefined, `<button class="main" id="next">${i + 1 < n ? 'Next one →' : 'Back to the list'}</button><a class="btn" href="#what">All of them</a>`, () => location.hash = i + 1 < n ? `what/${i + 1}` : 'what', () => save());
  const kept = TWISTS.filter((_, i) => S.known[`what:${i}`]).length, short = s => { s = s.trim().replace(/^, /, ''); return s.length > 70 ? s.slice(0, 66).replace(/ \S*$/, '') + ' …' : s; };
  view.innerHTML = `<section>${head(`${n} small changes`, 'What if?', kept ? `${kept} of ${n} seen through` : 'If you know why a pattern breaks, you know the pattern.')}</section>
  <section><ul class="rows">${TWISTS.map((t, i) => { const [, a, b] = [...t.text.matchAll(CHANGE)][0]; return `<li><a class="line" href="#what/${i}"><span class="e">${S.known[`what:${i}`] ? '💪<span class="sr">seen through</span>' : S.due[`what:${i}`] ? '🔁<span class="sr">missed</span>' : '🔀'}</span><span>${a === 'nothing' ? 'A new rule: ' : `${md(short(a))} → `}<b>${md(short(b))}</b><small>LC ${t.n}</small></span></a></li>`; }).join('')}</ul></section>`;
}

// ---------- the speed round ----------
let quick = null;
function speed() {
  const B = S.best;
  if (!quick) { view.innerHTML = `<section>${head('Speed round', 'Ten short clues', B ? `Your best: ${B.ok} of 10 in ${secs(B.ms)}` : 'In an interview, the first idea should come fast.')}</section><section><p>You’ll see one clue at a time. Tap the pattern that comes to your mind. Only your thinking time counts, so read the answers as long as you like.</p><div class="next"><button class="main" id="next">Start ⚡</button><a class="btn" href="#drills">All drills</a></div></section>`;
    $('#next').onclick = () => { const seen = new Set(); quick = { cards: mix(CLUES).filter(c => !seen.has(c[1]) && seen.add(c[1])).slice(0, 10), at: 0, res: [], ms: 0 }; speed(); }; return; }
  const s = quick, c = s.cards[s.at];
  if (!c) { const ok = s.res.filter(k => k === 1).length, top = !B || ok > B.ok || ok === B.ok && s.ms < B.ms; if (top) { S.best = { ok, ms: s.ms }; save(); }
    view.innerHTML = `<section>${head('Speed round', `${ok} of 10 in ${secs(s.ms)}`, top ? 'That’s your new best! 🏁' : `Your best: ${B.ok} of 10 in ${secs(B.ms)}`)}</section><section><h2>The clues again</h2><ul class="rows">${s.cards.map((c, i) => `<li><a class="line" href="#patterns/${c[1]}"><span class="e">${s.res[i] === 1 ? '💪<span class="sr">right</span>' : '🔁<span class="sr">missed</span>'}</span><span>${esc(c[0])}<small>${name(c[1])}${s.res[i] === 1 ? '' : `, and you said ${name(s.res[i])}`}</small></span></a></li>`).join('')}</ul><div class="next"><button class="main" id="next">Ten more ⚡</button><a class="btn" href="#drills">All drills</a></div></section>`;
    quick = null; $('#next').onclick = () => { speed(); $('#next').click(); }; return; }
  view.innerHTML = `<section>${head(`Speed round, clue ${s.at + 1} of 10`, esc(c[0]), 'Which pattern is it?')}</section><section class="narrow"><div class="q" role="group" aria-label="Pattern">${mix(c.slice(1)).map(k => `<button data-k="${k}"><span>${name(k)}</span></button>`).join('')}</div><div id="why" aria-live="polite"></div><div class="next" id="go"></div></section>`;
  const t0 = performance.now(), go = () => { if (quick !== s || !location.hash.startsWith('#speed')) return; s.at++; speed(); $('h1').focus({ preventScroll: true }); };
  view.querySelectorAll('.q button').forEach(b => b.onclick = () => { const k = b.dataset.k, ok = k === c[1]; if (ok) book.solved(`clue:${c[0]}`); else book.log(`clue:${c[0]}`, { a: k, p: c[1] }); save(); s.ms += performance.now() - t0; s.res[s.at] = ok ? 1 : k;
    view.querySelectorAll('.q button').forEach(x => { x.disabled = true; x.classList.toggle('r', x.dataset.k === c[1]); x.classList.toggle('w', x === b && !ok); });
    if (ok) return void setTimeout(go, 550);
    const m = `${c[1]}>${k}`; S.mix[m] = (S.mix[m] || 0) + 1; save(); $('#why').innerHTML = `<div class="recipe" style="margin-top:16px"><dl><dt>${name(c[1])}</dt><dd>It fits when ${when(c[1])}.</dd><dt>Why not “${PATTERNS[k][1]}”?</dt><dd>That one fits when ${when(k)}.</dd></dl></div>`; $('#go').innerHTML = '<button class="main" id="next">Go on →</button>'; $('#next').onclick = go; $('#next').focus({ preventScroll: true }); near($('#go')); });
}

// ---------- look-alikes ----------
function pairs(i) {
  if (PAIRS[i]) { let r; const n = PAIRS.length; return pair(i, `Look-alikes, ${i + 1} of ${n}`, r, `<button class="main" id="next">${i + 1 < n ? 'Next pair →' : 'Back to the list'}</button><a class="btn" href="#pairs">All the pairs</a>`, () => location.hash = i + 1 < n ? `pairs/${i + 1}` : 'pairs', () => save()); }
  const done = PAIRS.filter((_, i) => S.known[`pair:${i}`]).length;
  view.innerHTML = `<section>${head(`${PAIRS.length} pairs`, 'Look-alikes', done ? `${done} of ${PAIRS.length} told apart` : 'You know a pattern best at the place where it stops working.')}</section>
  <section><ul class="rows">${PAIRS.map((p, i) => { const [a, b] = p.slice(0, 2).map(side); return `<li><a class="line" href="#pairs/${i}"><span class="e">${S.known[`pair:${i}`] ? '💪<span class="sr">told apart</span>' : S.due[`pair:${i}`] ? '🔁<span class="sr">missed</span>' : '👯'}</span><span><b>${a.lc[1]}</b> or <b>${b.lc[1]}</b><small>LC ${a.lc[0]} and LC ${b.lc[0]}</small></span></a></li>`; }).join('')}</ul></section>`;
}

// ---------- the clue guide ----------
function guide(path) {
  const last = path.at(-1) || 'start', G = GUIDE[last], crumbs = path.map((p, i) => { const from = GUIDE[path[i - 1] || 'start']; const t = from?.[1].find(a => a[1] === p)?.[0]; return t ? `<a href="#guide${path.slice(0, i).map(x => '/' + x).join('')}">${t}</a>` : ''; }).filter(Boolean);
  const top = `<section>${head('Clue guide', G ? G[0] : name(last), G ? 'Answer a few questions, and get a pattern to try.' : 'Try this one first.')}</section>`;
  const trail = crumbs.length ? `<div class="crumbs"><span class="sep">You said:</span>${crumbs.join('<span aria-hidden="true" class="sep">→</span>')}</div>` : '';
  if (G) { view.innerHTML = `${top}<section>${trail}<div class="choices">${G[1].map(([t, to, e]) => `<a href="#guide/${[...path, to].join('/')}">${e ? `<span class="e" aria-hidden="true">${e}</span>` : ''}<span>${t}</span></a>`).join('')}</div></section>`; return; }
  pattern(last, top, trail, `<p>Not sure? Look for a small example that breaks it. If you find one, <a href="#guide${path.slice(0, -1).map(x => '/' + x).join('')}">go one question back</a>.</p>`, '<a class="btn" href="#guide">Start again</a>');
}

// ---------- the size of the input ----------
function sizes() {
  view.innerHTML = `<section>${head('Input size', 'How large is n?', 'The size of the input is a clue, too. It tells you how slow you may be.')}</section>
  <section><table class="sizes panel"><tbody>${SIZES.map(([n, t, ps]) => `<tr><td>${n}</td><td>${t}</td><td>${ps.map(k => `<a href="#patterns/${k}">${name(k)}</a>`).join('')}</td></tr>`).join('')}</tbody></table><div class="next"><a class="btn" href="#slow">Practice this 🐢</a></div></section>`;
}

// ---------- the pattern book ----------
function pattern(k, top, trail, note, more) {
  const ex = [...QUESTIONS.filter(q => q.pat === k && q.nc), ...QUESTIONS.filter(q => q.pat === k && !q.nc)].slice(0, 6), ch = CHAPTERS.find(c => c[0] === PATTERNS[k][3]);
  const look = [...PAIRS.map((p, i) => [`pairs/${i}`, '👯', p.slice(0, 2).map(x => side(x).pat), `<b>${side(p[0]).lc[1]}</b> or <b>${side(p[1]).lc[1]}</b>`]), ...TWISTS.map((t, i) => [`what/${i}`, '🔀', [t.was, t.now], (([, a, b]) => `What if “<b>${esc(b.trim().replace(/^, |\.$/g, ''))}</b>”?`)([...t.text.matchAll(CHANGE)][0])])].filter(x => x[2].includes(k)).slice(0, 7);
  view.innerHTML = `${top}<section>${trail}<div class="two"><div><div class="recipe"><dl><dt>It fits when</dt><dd>${when(k)}.</dd><dt>It breaks when</dt><dd>${md(PATTERNS[k][5])}.</dd></dl></div>${note}<h2 style="margin-top:26px">The code skeleton 🦴</h2>${coding.skeleton(k)}<div class="next">${canSpot(k) ? `<a class="go" href="#spot/${k}">Yes or no? Eight problems →</a>` : ''}<a class="btn" href="#say/${k}">Say it 🗣️</a><a class="btn" href="../${ch[0]}/">${ch[2]} Chapter: ${ch[1].replace('&', '&amp;')}</a>${more}</div>${look.length ? `<h2 style="margin-top:26px">Where it ends</h2><ul class="rows">${look.map(([to, e, , t]) => `<li><a class="line" href="#${to}"><span class="e" aria-hidden="true">${e}</span><span>${t}</span></a></li>`).join('')}</ul>` : ''}</div>
    <div><h2>Words that gave it away</h2><ul class="rows">${ex.map(q => `<li><a class="line" href="../${q.id.replace('/', '/#')}"><span class="e">${FACE[q.lc[3]]}</span><span>“<b>${esc(q.hit)}</b>”<small>LC ${q.lc[0]}, ${q.trick || q.lc[1]}</small></span></a></li>`).join('')}</ul></div></div></section>`;
}
function patterns(k) {
  if (PATTERNS[k]) return pattern(k, `<section>${head(starry(stars(k)), PATTERNS[k][1], S.stat[k] ? `${S.stat[k][0]} of ${S.stat[k][1]} recognized` : 'You haven’t met this one in practice yet.')}</section>`, '<div class="crumbs"><a href="#patterns">← All patterns</a></div>', '', '');
  const M = Object.entries(S.mix).map(([k, n]) => [...k.split('>'), n]).filter(m => PATTERNS[m[0]] && PATTERNS[m[1]]).sort((a, b) => b[2] - a[2]).slice(0, 4), n = Object.keys(S.due).length, now = dueNow().length, keys = Object.keys(PATTERNS), got = keys.filter(stars).length, full = keys.filter(k => stars(k) === 3).length;
  view.innerHTML = `<section>${head('Patterns', 'Your pattern book', got ? `${got} of ${keys.length} recognized, and ${full} without any help` : `${keys.length} patterns solve almost everything. When does each one fit, and when does it break?`)}</section>
  ${M.length || n ? `<section id="mix">${M.length ? `<h2>You take one for the other</h2><div class="cards" style="margin-top:12px">${M.map(([a, b, c], i) => `<div class="vs panel"><p style="margin:14px 0 4px">It was <b>${name(a)}</b>, and you said <b>${name(b)}</b>${c > 1 ? ` (${c} times)` : ''}.</p><p style="margin:0 0 8px;color:var(--soft)">The first one fits when ${when(a)}.</p><button data-duel="${i}">Practice these two</button></div>`).join('')}</div>` : ''}${n ? `<p style="margin-top:16px">🔁 ${now ? `<b>${now}</b> ${now === 1 ? 'question that you missed is' : 'questions that you missed are'} due today. You’ll find ${now === 1 ? 'it' : 'them'} in your next practice.` : ''} ${n - now ? `${n - now}${now ? ' more' : n === 1 ? ' question that you missed' : ' questions that you missed'} will come back later: after 1, 3, 7 and 21 days.` : ''}</p>` : ''}</section>` : ''}
  <section>${got ? `<div class="legend"><span>${starry(1)} with four choices</span><span>${starry(2)} after finding the clue</span><span>${starry(3)} without any choices</span></div>` : ''}<div class="fams2">${FAMILIES.map((f, i) => `<div class="panel"><h2>${f}</h2><ul>${keys.filter(k => PATTERNS[k][4] === i).map(k => `<li><a class="line" href="#patterns/${k}"><span class="e" aria-hidden="true">${PATTERNS[k][0]}</span><span>${PATTERNS[k][1]}</span>${stars(k) || S.stat[k] ? starry(stars(k)) : ''}</a></li>`).join('')}</ul></div>`).join('')}</div></section>`;
  view.querySelectorAll('[data-duel]').forEach(b => b.onclick = () => { const [x, y] = M[b.dataset.duel]; duel(x, y); location.hash = 'run'; });
}

const book = MISTAKES({ $, view, head, esc, md, name, when, today, state: () => S, save, Q, page, side, linkTo, back, again: keys => { drill('again', keys.map(k => k.startsWith('pair:') ? { p: +k.slice(5) } : k.startsWith('what:') ? { t: +k.slice(5) } : k.startsWith('slow:') ? slow.again(k.slice(5)) : k.startsWith('old:') ? { r: k.slice(4), k: S.log[k].k } : item(Q[k]))); location.hash = 'run'; }, duel: (a, b) => { duel(a, b); location.hash = 'run'; }, tools: () => ({ slow, coding }) }), { log, solved } = book;
const coding = CODING({ $, view, head, bar, esc, md, mix, near, today, name, when, state: () => S, save, learn, rate, Q, linkTo, go: () => route(), log, solved }), slow = SLOW({ $, view, head, bar, esc, md, mix, near, name, pre: coding.pre, state: () => S, save, secs, log, solved }), fixit = FIXIT({ $, view, head, esc, md, mix, near, state: () => S, save, Q, linkTo, coding, log, solved }), say = SAY({ $, view, head, esc, md, name, today, state: () => S, save, linkTo, Q }), tools = TOOLBOX({ $, view, head, esc, md, Q, pre: coding.pre }),
  recall = RECALL({ $, view, head, esc, md, mix, near, today, state: () => S, save, linkTo, page, pre: coding.pre, again: () => route(true), log, solved }), { ready } = READY({ $, view, head, esc, state: () => S, QUESTIONS, asked: coding.asked }), { cheat, title } = CHEAT({ $, view, head, esc, md, name, when, Q, skeleton: coding.skeleton, FACE });
// Two places of the site live on this page. Each one has its own tabs.
const TABS = { practice: [['today', 'Today'], ['drills', 'Drills'], ['code', 'Code'], ['mock', 'Interview', 'Mock'], ['mistakes', 'Mistakes'], ['ready', 'Ready?']], patterns: [['patterns', 'All patterns', 'All'], ['guide', 'Clue guide', 'Clues'], ['sheets', 'Cheat sheets', 'Sheets'], ['limits', 'Input size', 'Sizes'], ['python', 'Python tools', 'Python']] }; // the last word is for phones
function route(stay) {
  coding.leave(); load(); const [tab, ...path] = (location.hash.slice(1) || 'today').split('/');
  document.title = `${tab === 'patterns' && PATTERNS[path[0]]?.[1] || tab === 'sheets' && title(path[0]) || NAMES[tab] || 'Practice'} | Leetrick`;
  const area = ['patterns', 'weak', 'guide', 'sheets', 'limits', 'python'].includes(tab) ? 'patterns' : 'practice', tabs = $('.wide>.tabs');
  if (tabs.dataset.area !== area) { tabs.dataset.area = area; tabs.ariaLabel = NAMES[area] || 'Practice'; tabs.innerHTML = TABS[area].map(([to, t, s]) => `<a href="#${to}">${s ? `<span class="longer">${t}</span><span class="shorter">${s}</span>` : t}</a>`).join(''); }
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === area ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const TAB = { pairs: 'drills', what: 'drills', speed: 'drills', slow: 'drills', say: 'drills', spot: 'drills', bug: 'drills', topic: 'drills', run: { topic: 'ready', again: 'mistakes' }[S.run?.kind] || 'drills', weak: 'patterns' }[tab] || tab; if (tab !== 'speed') quick = null; if (tab !== 'slow') slow.leave(); say.leave();
  tabs.querySelectorAll('a').forEach(a => a.getAttribute('href') === `#${TAB}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (tab === 'code') coding.code(path); else if (tab === 'mock') coding.mock(path[0]); else if (tab === 'ready') ready(CHAPTERS.some(c => c[0] === path[0]) && path[0]); else if (tab === 'pairs') pairs(path.length ? +path[0] : -1); else if (tab === 'limits') sizes(); else if (tab === 'sheets') cheat(path[0]); else if (tab === 'python') tools.open(path[0]); else if (tab === 'bug') fixit.open(path); else if (tab === 'mistakes') book.open(); else if (tab === 'guide') guide(path.filter(p => GUIDE[p] || PATTERNS[p])); else if (tab === 'patterns' || tab === 'weak') patterns(path[0]);
  else if (tab === 'drills') drills(); else if (tab === 'what') whats(path.length ? +path[0] : -1); else if (tab === 'speed') speed(); else if (tab === 'slow') slow.open(); else if (tab === 'say') say.open(path[0]);
  else if (tab === 'spot' && PATTERNS[path[0]] && canSpot(path[0])) { spot(path[0]); return void location.replace('#run'); }
  else if (tab === 'topic' && CHAPTERS.some(c => c[0] === path[0])) { topic(path[0]); return void location.replace('#run'); }
  else if (tab === 'run' && S.run) session(S.run);
  else { if (!S.now || S.now.d !== today() || !TITLE[S.now.kind] || !S.now.items.every(x => 'p' in x ? PAIRS[x.p] : 't' in x ? TWISTS[x.t] : 's' in x ? slow.has(x.s) : 'r' in x ? page(x.r) : Q[x.q])) deal('day'); session(S.now); }
  if (stay !== true) scrollTo({ top: 0, behavior: 'instant' });
}
// A, B, C, D or 1, 2, 3, 4 on the keyboard.
addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,textarea')) return; const i = e.key.length === 1 ? 'abcdefgh'.indexOf(e.key.toLowerCase()) >= 0 ? 'abcdefgh'.indexOf(e.key.toLowerCase()) : +e.key - 1 : -1, Q = view.querySelectorAll('.q'); if (i >= 0 && Q.length === 1) { const b = Q[0].querySelectorAll('button')[i]; if (b && !b.disabled) { e.preventDefault(); b.click(); } } });
addEventListener('hashchange', () => route()); addEventListener('pageshow', e => { if (e.persisted) route(true); });
route();
}
