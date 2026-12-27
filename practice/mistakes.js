// The mistake notebook. Every wrong answer on the practice page lands here by itself. app.js calls MISTAKES with its helpers.
// state().log has one entry for each question: { n: how often, d: the last day, t: when exactly, ok: the day you got it right again, x: 1 if you removed it, my: your own note, … and what you said }.
// The keys: 'heap/lc-215' a pattern, pair:3, what:7, slow:L:100, clue:…, old:heap/let-it-sink, gap:, write:, bug: and mock:215.
function MISTAKES({ $, view, head, esc, md, name, when, today, state, save, Q, page, side, linkTo, back, again, duel, tools }) {
const MOST = 200, FEW = 8, L = () => state().log;
const log = (key, x) => { const old = L()[key]; L()[key] = { n: (old?.n || 0) + 1, ...old?.my && { my: old.my }, d: today(), t: Date.now(), ...x };
  const keys = Object.keys(L()); if (keys.length > MOST) { const [drop] = keys.sort((a, b) => !!L()[b].ok - !!L()[a].ok || L()[a].t - L()[b].t); delete L()[drop]; } }; // the oldest one goes, and first the ones that are solved
const solved = key => { const e = L()[key]; if (e && !e.ok) e.ok = today(); };
// The first time: what you missed before there was a notebook.
const start = () => { const S = state(); if (S.log) return; S.log = {}; for (const k in S.due) S.log[k] = { n: 1, d: 0, t: 0 }; };

const lost = 'It isn’t there anymore', dl = L => `<dl>${L.filter(Boolean).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`, tick = s => `<code>${paintCode(s)}</code>`, lc = q => `LC ${q.lc[0]}. ${esc(q.lc[1])}`, ofCode = id => Q[id] && { q: Q[id], title: lc(Q[id]) };
const SAID = ['Ask a question', 'The simple way', '', 'Time complexity', 'The code', 'Test it', 'The follow-up'];
// How each kind looks: which group, picture, title, one short line, the long text, and where you can try it again (nothing: in a round on this page).
const LOOK = {
  pattern(id, e) { const q = Q[id]; if (!q) return; return { g: 'p', e: '🏷️', title: lc(q), short: e.a ? `You said ${name(e.a)}, and it was ${name(q.pat)}.` : e.no ? `It was ${name(q.pat)}, and you didn’t see it.` : `It was ${name(q.pat)}.`,
    html: `<p>${md(q.ask)}</p>` + dl([['The words that give it away', `“${esc(q.hit)}”${e.c ? `<br>You tapped “${esc(e.c)}”.` : ''}`], [name(q.pat), `It fits when ${when(q.pat)}.`], e.a && PATTERNS[e.a] && e.a !== q.pat && [`Why not ${name(e.a)}?`, `That one fits when ${when(e.a)}.`], ['See the animation', linkTo(q)]]) }; },
  pair(i) { const p = PAIRS[i]; if (!p) return; const two = p.slice(0, 2).map(side); return { g: 'p', e: '👯', title: `${esc(two[0].lc[1])} or ${esc(two[1].lc[1])}`, short: 'You mixed up these two.', html: dl([['Here’s the border', md(p[2])], ...two.map(q => [name(q.pat), `It fits when ${when(q.pat)}.<br>${linkTo(q)}`])]) }; },
  what(i) { const t = TWISTS[i]; if (!t) return; return { g: 'p', e: '🔀', title: `LC ${t.n}, with a small change`, short: t.was === t.now ? `The pattern survives: ${name(t.now)}.` : `Now it’s ${name(t.now)}.`, html: `<p>${md(t.text.replace(/\[(.+?) → (.+?)\]/g, (_, a, b) => `**${b}**`))}</p>` + dl([['Why', md(t.why)]]) }; },
  clue(text, e) { if (!PATTERNS[e.p]) return; return { g: 'p', e: '⚡', title: esc(text), short: `You said ${name(e.a)}, and it was ${name(e.p)}.`, html: dl([[name(e.p), `It fits when ${when(e.p)}.`], [`Why not ${name(e.a)}?`, `That one fits when ${when(e.a)}.`]]), to: '#speed', say: 'Speed round ⚡' }; },
  old(id, e) { const q = page(id); if (!q) return; return { g: 'p', e: '🔁', title: esc(q.trick || q.lc[1]), short: e.k === 'line' ? 'You didn’t find the line that does the trick.' : 'You didn’t remember the clue.', html: dl([[e.k === 'line' ? 'The line' : 'The clue', e.k === 'line' ? tick(e.r) : md(e.r)], ['You said', e.k === 'line' ? tick(e.a) : md(e.a)], ['Remember', md(e.tip)], ['See the animation', linkTo(q)]]) }; },
  slow(id, e) { const { slow } = tools(); if (!slow.has(id)) return; const c = slow.card(id, e.seed || 1), said = e.seed !== undefined && c.options[e.i]?.[0]; return { g: 's', e: '🐢', title: c.html ? c.short : esc(c.short), short: `The answer is ${esc(c.right)}.`.replace(/\.\.$/, '.'), html: dl([c.lim && ['The limit', esc(c.lim)], said && ['You said', said], ['Why', c.why]]) }; },
  gap(id, e) { const x = ofCode(id); return x && { g: 'c', e: '🧩', title: x.title, short: 'You filled the gap with the wrong line.', html: dl([['You chose', tick(e.w)], ['The right line', tick(e.r)], ['The idea', md(x.q.why)]]), to: `#code/${id}/1`, say: 'Fill the gap again' }; },
  write(id, e) { const x = ofCode(id); return x && { g: 'c', e: '⌨️', title: x.title, short: e.ok ? `It took ${e.n + 1} runs until all tests passed.` : e.e ? e.e === 'slow' ? 'Your code never came to an end.' : `Your code stopped with ${esc(e.e)}.` : 'Your code gave a wrong result.', html: dl([['The input', `<code>${esc(e.at)}</code>`], ['It should give', `<code>${esc(e.want)}</code>`], e.e ? ['What happened', e.e === 'slow' ? 'A loop that never ends.' : `${esc(e.e)}${help(e.e) ? `: ${help(e.e)}.` : ''}`] : ['But you got', `<code>${esc(e.got)}</code>`]]), to: `#code/${id}/3`, say: 'Write it again' }; },
  bug(id, e) { const x = ofCode(id), [, face, t, ask] = BUG_KINDS.find(k => k[0] === e.k) || []; return x && face && { g: 'c', e: '🐛', title: x.title, short: e.p ? 'You looked at the right line.' : `You needed ${[e.h && `${e.h} ${e.h === 1 ? 'hint' : 'hints'}`, e.m && `${e.m} wrong ${e.m === 1 ? 'line' : 'lines'}`].filter(Boolean).join(' and ')} to fix the bug.`, html: dl([['The kind of bug', `${face} ${t}`], ['The question that finds it', md(ask)]]), to: `#bug/${id}`, say: 'Fix it again' }; },
  mock(n, e) { const q = Object.values(Q).find(q => q.nc && q.lc[0] === +n); return q && { g: 'm', e: '🎤', title: lc(q), short: `You missed: ${e.miss.map(([i]) => SAID[i].toLowerCase()).join(', ')}.`, html: dl(e.miss.map(([i, s]) => [SAID[i], i === 4 ? tick(s) : md(s)])), to: `#mock/${q.id.split('/')[0]}`, say: 'Another interview' }; },
};
const help = e => { const h = tools().coding.HELP[e]; return h || ''; };
const GROUPS = [['', 'All'], ['p', 'Patterns'], ['s', 'Speed'], ['c', 'Code'], ['m', 'Interview']];
const look = key => { const m = key.match(/^([a-z]+):([\s\S]*)$/), e = L()[key]; if (e.x) return; let v; try { v = m && LOOK[m[1]] ? LOOK[m[1]](/^(pair|what)$/.test(m[1]) ? +m[2] : m[2], e) : LOOK.pattern(key, e); } catch { return; } return v && { ...v, icon: v.e, key, e }; };

// ---------- your habits: what happens more than once ----------
function habits(all) {
  const S = state(), out = [], count = list => Object.entries(list.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1])[0];
  const M = Object.entries(S.mix).map(([k, n]) => [...k.split('>'), n]).filter(m => PATTERNS[m[0]] && PATTERNS[m[1]] && m[2] > 1).sort((a, b) => b[2] - a[2]);
  M.slice(0, 2).forEach(([a, b, n]) => { const p = PAIRS.find(p => { const x = p.slice(0, 2).map(x => side(x).pat); return x.includes(a) && x.includes(b); }); out.push([n, '🔀', `You say ${name(b)}, but it’s ${name(a)}`, p ? md(p[2]) : `The right one fits when ${when(a)}.`, `<button data-a="${a}" data-b="${b}">Practice these two</button>`]); });
  const clue = all.filter(x => x.g === 'p' && x.e.c !== undefined); if (clue.length > 1) out.push([clue.length, '🔎', 'You look at the wrong words', 'Before you name a pattern, find the one sentence that makes the problem hard. Cover it. Would the problem be easy without it?', '<a class="btn" href="#today">Train it with Today’s practice</a>']);
  const err = count(all.filter(x => x.key.startsWith('write:') && x.e.e).map(x => x.e.e)); if (err?.[1] > 1) out.push([err[1], '💥', err[0] === 'slow' ? 'Your loops don’t end' : `${err[0]} stops your code`, `${help(err[0]) ? `That means: ${help(err[0])}. `.replace(/\?\. $/, '? ') : ''}Go through your code with the smallest input before you run it.`, '<a class="btn" href="#python">Python toolbox 🐍</a>']);
  const bug = count(all.filter(x => x.key.startsWith('bug:')).map(x => x.e.k)), K = bug && BUG_KINDS.find(k => k[0] === bug[0]); if (bug?.[1] > 1 && K) out.push([bug[1], K[1], `You don’t see this kind of bug: ${K[2].toLowerCase()}`, md(K[3]), '<a class="btn" href="#bug">Fix the bug 🐛</a>']);
  const sl = all.filter(x => x.g === 's').length; if (sl > 2) out.push([sl, '🐢', 'You guess the speed', 'Put n into the formula, and compare it with 50 million steps. Then you know it.', '<a class="btn" href="#slow">Put n into the formula 📏</a>']);
  const step = count(all.filter(x => x.g === 'm').flatMap(x => x.e.miss.map(m => m[0]))); if (step?.[1] > 1) out.push([step[1], '🎤', `In interviews, you miss one step: ${SAID[step[0]].toLowerCase()}`, 'Think of this step before the interviewer asks for it.', '<a class="btn" href="#mock">Mock interview 🎤</a>']);
  return out.sort((a, b) => b[0] - a[0]).slice(0, 3);
}

let filter = '', many = false; const unfolded = new Set();
const day = d => { const n = today() - d; return !d ? 'earlier' : n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
const slip = v => `<details class="panel nudge slip" data-key="${esc(v.key).replace(/"/g, '&quot;')}"${unfolded.has(v.key) ? ' open' : ''}><summary><span class="pic" aria-hidden="true">${v.icon}</span><span class="what"><b>${v.title}</b><small>${v.short}</small></span><em>${v.e.n > 1 ? `${v.e.n}×` : ''}</em></summary><div></div></details>`;
function open(stay) {
  const all = Object.keys(L()).map(look).filter(Boolean).sort((a, b) => b.e.t - a.e.t), now = all.filter(v => !v.e.ok), done = all.filter(v => v.e.ok), H = habits(all), has = GROUPS.filter(([g]) => !g || now.some(v => v.g === g)); if (!has.some(([g]) => g === filter)) filter = '';
  const list = now.filter(v => !filter || v.g === filter), round = list.filter(v => !v.to).slice(0, FEW), shown = many ? list : list.slice(0, 10);
  view.innerHTML = `<section>${head('Mistake notebook', all.length ? 'What your mistakes tell you' : 'No mistakes yet', all.length ? `${now.length} open, and ${done.length} solved since then` : 'They arrive here by themselves while you practice. And that’s good: you learn the most from them.')}${all.length ? '' : '<div class="next"><a class="go" href="#today">Today’s practice →</a><a class="btn" href="#bug">Fix the bug 🐛</a></div>'}</section>
  ${all.length ? `<section><h2>Your habits</h2>${H.length ? `<div class="cards habits">${H.map(([n, e, t, text, b]) => `<div class="panel"><p class="kick">${n} times</p><h3><span aria-hidden="true">${e}</span> ${t}</h3><p>${text}</p>${b}</div>`).join('')}</div>` : '<p class="lead">If the same thing happens twice, you’ll see it here. So far, there’s no pattern in your mistakes.</p>'}</section>
  <section><h2>Still open</h2>${now.length ? `${has.length > 2 ? `<div class="pick kinds2" role="group" aria-label="Which ones?">${has.map(([g, t]) => `<button data-g="${g}" aria-pressed="${g === filter}">${t} ${g ? now.filter(v => v.g === g).length : now.length}</button>`).join('')}</div>` : ''}${round.length ? `<div class="next"><button class="main" id="round">${round.length > 1 ? `Try ${round.length} of them again` : 'Try it again'} →</button></div>` : ''}<div class="slips">${shown.map(slip).join('')}</div>${list.length > shown.length ? `<div class="next"><button id="many">Show all ${list.length}</button></div>` : ''}` : '<p class="lead">Nothing is open. You got all of them right again! 🎉</p>'}</section>
  ${done.length ? `<section><details class="set"${unfolded.has('done') ? ' open' : ''} id="done"><summary>Solved since then<small>${done.length} ${done.length === 1 ? 'mistake' : 'mistakes'} that you don’t make anymore</small></summary><div class="slips">${done.slice(0, 40).map(slip).join('')}</div></details></section>` : ''}
  <section><p class="lead">A mistake is solved as soon as you get the same question right. The notebook keeps the last ${MOST}, and it stays in this browser.</p></section>` : ''}`;
  view.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { filter = b.dataset.g; many = false; redo(`[data-g="${filter}"]`); });
  if ($('#many')) $('#many').onclick = () => { many = true; redo('.slip:nth-child(11)>summary'); };
  if ($('#round')) $('#round').onclick = () => again(round.map(v => v.key));
  view.querySelectorAll('.habits [data-a]').forEach(b => b.onclick = () => duel(b.dataset.a, b.dataset.b));
  if ($('#done')) $('#done').firstElementChild.onclick = () => unfolded[$('#done').open ? 'delete' : 'add']('done');
  view.querySelectorAll('.slip').forEach(d => { const v = all.find(v => v.key === d.dataset.key), box = d.lastElementChild;
    const fill = () => { if (box.firstChild) return; const { e } = v, due = !v.to && state().due[v.key];
      box.innerHTML = `<div class="recipe flat2">${v.html}</div><label class="my">What will you watch out for next time?<textarea rows="2" maxlength="300"></textarea></label><div class="next">${v.to ? `<a class="btn" href="${v.to}">${v.say}</a>` : '<button data-try>Try it again</button>'}<button class="mini2" data-drop>Remove</button><span class="say">${e.ok ? `Missed ${day(e.d)}, solved ${day(e.ok)}` : `Missed ${day(e.d)}`}${due && due.d > today() && !e.ok ? `. ${back(v.key)}` : '.'}</span></div>`;
      const t = box.querySelector('textarea'); t.value = e.my || ''; t.oninput = () => { if (t.value.trim()) e.my = t.value; else delete e.my; save(); };
      if (box.querySelector('[data-try]')) box.querySelector('[data-try]').onclick = () => again([v.key]);
      box.querySelector('[data-drop]').onclick = () => { L()[v.key] = { n: 0, x: 1, d: e.d, t: e.t }; save(); redo('#view h1'); }; };
    if (d.open) fill(); d.firstElementChild.onclick = () => { unfolded[d.open ? 'delete' : 'add'](v.key); fill(); }; });
}
// Draws the page again, and you stay at the same place.
const redo = sel => { const y = scrollY; open(); scrollTo({ top: y, behavior: 'instant' }); $(sel)?.focus({ preventScroll: true }); };
return { log, solved, start, open };
}
