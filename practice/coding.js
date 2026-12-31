// Code practice and the mock interview. app.js calls CODING with its helpers.
function CODING({ $, view, head, bar, esc, md, mix, near, today, name, when, state, save, learn, rate, Q, linkTo, go, log, solved }) {
const S = () => state(), py = paintCode, FILE = 'code.js', DRAFTS = 'leetrick-code';
let waiting; // code.js has the solutions and tests, so it's only loaded when it's needed
const data = () => window.CODE_READY ? Promise.resolve() : waiting ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = FILE; s.onload = () => { window.CODE_READY = 1; ok(); }; s.onerror = () => { waiting = null; s.remove(); no(); }; document.head.append(s); });
const withData = f => { if (window.CODE_READY) return f(); const at = location.hash; view.innerHTML = `<section>${head('One moment', 'Loading the exercises', '')}</section>`; data().then(() => { if (location.hash === at) f(); }, () => { view.innerHTML = `<section>${head('Oh no', 'The exercises didn’t load', 'Are you offline?')}<div class="next"><button class="main" id="next">Try again</button></div></section>`; $('#next').onclick = () => go(); }); };
const drafts = () => { try { return JSON.parse(localStorage.getItem(DRAFTS)) || {}; } catch { return {}; } }, keepDraft = (id, text) => { try { const d = drafts(); if (text === null) delete d[id]; else d[id] = text; localStorage.setItem(DRAFTS, JSON.stringify(d)); } catch {} };
const lvl = id => S().code[id] || 0, up = (id, n) => { if (lvl(id) < n) { S().code[id] = n; save(); } };
const LEVELS = [['🧩', 'Fill the gap'], ['🔢', 'Put in order'], ['⌨️', 'Write it']], dots = n => `<span class="stars"><span class="sr">${n} of 3 levels</span><span aria-hidden="true">${'●'.repeat(n)}<i>${'●'.repeat(3 - n)}</i></span></span>`;
const pre = (rows, label = 'Python code') => `<pre tabindex="0" aria-label="${label}">${((R, pad) => R.map((r, i) => `<div class="${r.c || ''}" style="${pad[i]}">${spaces(r.html)}</div>`))(...(R => [R, indents(R.map(r => r.html.replace(/<[^>]*>|&\w+;/g, '')))])(rows.map(r => typeof r === 'string' ? { html: py(r) || ' ' } : r))).join('')}</pre>`;
const show = x => x === null ? 'None' : x === true ? 'True' : x === false ? 'False' : x === 'inf' || x === '-inf' ? x : Array.isArray(x) ? `[${x.map(show).join(', ')}]` : JSON.stringify(x);
const PAIR = { 271: 'encode', 297: 'serialize' }; // these two are tested together with their partner
const callOf = (P, args) => { const a = esc(args.replace(/\bnull\b/g, 'None')), x = PAIR[P.n]; return `<code>${P.ops ? a : x ? `${P.name}(${x}(${a}))` : `${P.name}(${a})`}</code>`; };
// What went wrong, in one sentence.
const HELP = { slow: 'it never comes to an end. Does something change in every round of the loop?', IndexError: 'it looks at a place that doesn’t exist', KeyError: 'it looks up something that isn’t in the dictionary', RecursionError: 'it calls itself forever', AttributeError: 'it asks for something that isn’t there, like the next node of None', TypeError: 'it mixes types that don’t fit together', NameError: 'it uses a name before it has a value', UnboundLocalError: 'it uses a name before it has a value', ValueError: 'it runs into a value that makes no sense there', StopIteration: 'it asks for more, but there’s nothing left' };
const gives = got => got && got.error ? got.text ? `it breaks: ${esc(got.text)}` : `it breaks: ${HELP[got.error] || esc(got.error)}` : `you get <code>${esc(show(got))}</code>`;
const problemBox = (P, q) => `<div class="prob2 panel">${{ Easy: '🟢', Medium: '🟡', Hard: '🔴' }[q.lc[3]]} ${md(q.ask)}${example(P.eg)}${P.given ? `<p class="given">${md(P.given)}</p>` : ''}</div>`;

// ---------- the list ----------
function hub() {
  const ids = Object.keys(CODE), n = ids.filter(lvl).length, full = ids.filter(id => lvl(id) === 3).length, begun = ids.filter(id => lvl(id) && lvl(id) < 3), score = id => (S().known[id] ? 0 : 2) + (S().seen[id] ? 0 : 1);
  // First what you've begun, then problems whose pattern you know, easy ones first.
  const E = { Easy: 0, Medium: 1, Hard: 2 }, next = [...ids].filter(id => lvl(id) < 3).sort((a, b) => (lvl(b) > 0) - (lvl(a) > 0) || E[Q[a].lc[3]] - E[Q[b].lc[3]] || score(a) - score(b))[0];
  view.innerHTML = `<section>${head('Code', 'Write it yourself', n ? `${n} of ${ids.length} started, and ${full} written from memory` : 'Reading code feels easy. Writing it is what counts.')}</section>
  <section><ol class="rows steps5">${[['🧩', 'Fill the gap', 'The most important line is missing.'], ['🔢', 'Put in order', 'All the lines are there, but not in the right order.'], ['⌨️', 'Write it', 'An empty page, real Python, and tests. If you’re stuck, there are hints.']].map(([e, t, d]) => `<li><div class="line"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${d}</small></span></div></li>`).join('')}</ol>
  <div class="next">${next ? `<a class="go" href="#code/${next}">${n ? 'Go on' : 'Start'} with ${esc(Q[next].lc[1])} →</a>` : '<p>You’ve written all of them. Wow! 🎉</p>'}<button id="dice">Surprise me 🎲</button><a class="btn" href="../neetcode/">Choose from the list ✅</a></div></section>
  ${begun.length ? `<section><h2>Not finished yet</h2><ul class="rows">${begun.slice(0, 5).map(id => `<li><a class="line" href="#code/${id}"><span class="e">${{ Easy: '🟢', Medium: '🟡', Hard: '🔴' }[Q[id].lc[3]]}</span><span>${Q[id].lc[0]}. ${esc(Q[id].lc[1])}</span>${dots(lvl(id))}</a></li>`).join('')}</ul></section>` : ''}`;
  $('#dice').onclick = () => { const L = ids.filter(id => lvl(id) < 3); location.hash = `code/${mix(L.length ? L : ids)[0]}`; };
}

// ---------- one problem ----------
function problem(id, at) {
  const P = CODE[id], q = Q[id], level = at >= 1 && at <= 3 ? at - 1 : Math.min(2, lvl(id));
  view.innerHTML = `<section>${head(`LC ${q.lc[0]}, ${name(q.pat)}`, esc(q.lc[1]), ['Which line is missing?', 'Tap the lines in the right order.', 'Write it yourself. If you’re stuck, take one hint at a time.'][level])}</section>
  <nav class="tabs lv" aria-label="Level">${LEVELS.map(([e, t], i) => `<a href="#code/${id}/${i + 1}"${i === level ? ' aria-current="page"' : ''}><span aria-hidden="true">${lvl(id) > i ? '✅' : e}</span>&nbsp;${t}</a>`).join('')}</nav><div id="lv"></div>
  <section><div class="crumbs"><a href="../neetcode/">← List of problems</a><a href="../${id.replace('/', '/#')}">🎬 Watch the animation</a><a href="#patterns/${q.pat}">${name(q.pat)}</a>${level === 2 ? '<a href="#python">🐍 Python toolbox</a>' : ''}</div></section>`;
  [gap, order, write][level](id, P, q, $('#lv'));
}
const after = (id, n, good) => `<div class="next">${good ? '' : '<button id="again">Try it again</button>'}<a class="${good ? 'go' : 'btn'}" id="next" href="#code/${id}${n < 3 ? `/${n + 1}` : ''}">${n < 3 ? `${LEVELS[n][0]} ${LEVELS[n][1]} →` : ''}</a></div>`;

// ---------- level 1: the most important line is missing ----------
const gapRows = (P, line, cls) => P.code.map((l, i) => i !== P.key ? l : { c: 'gap ' + (cls || ''), html: l.match(/^ */)[0] + (line ? py(line) : '<b class="hole">?</b>') });
const bareLine = l => l.replace(/^((?:[^'"#]|'[^']*'|"[^"]*")*?)\s*#.*$/, '$1').trim();
const proof = (P, w) => `With <code>${esc(w[0])}</code> and ${P.ops ? 'the calls ' : ''}${callOf(P, P.cases[w[1]][0])}, ${gives(w[2]).replace(/([^?])$/, '$1.')} It should be <code>${esc(show(P.cases[w[1]][1]))}</code>.`;
function gap(id, P, q, box) {
  const right = bareLine(P.code[P.key]), opts = mix([right, ...P.wrong.map(w => w[0])]); let miss = 0;
  box.innerHTML = `<section class="two codetwo"><div>${problemBox(P, q)}<div class="panel codebox open" id="code">${pre(gapRows(P))}</div></div><div><h2>Which line belongs there?</h2><div class="q lines" role="group" aria-label="Lines">${opts.map((o, i) => `<button data-i="${i}"><span><code>${py(o)}</code></span></button>`).join('')}</div><div id="why" aria-live="polite"></div><div id="go"></div></div></section>`;
  box.querySelectorAll('.q button').forEach(b => b.onclick = () => {
    const o = opts[b.dataset.i], w = P.wrong.find(w => w[0] === o); b.disabled = true;
    if (w) { miss++; log(`gap:${id}`, { w: w[0], r: right }); save(); b.classList.add('w'); $('#code').innerHTML = pre(gapRows(P, o, 'bad')); $('#why').innerHTML = `<div class="recipe"><p class="verdict no">Not this one.</p><p class="flat">${proof(P, w)}</p></div>`; return near($('#why')); }
    box.querySelectorAll('.q button').forEach(x => x.disabled = true); b.classList.add('r'); $('#code').innerHTML = pre(gapRows(P, right, 'fine')); if (!miss) { up(id, 1); solved(`gap:${id}`); save(); }
    $('#why').innerHTML = `<div class="recipe"><p class="verdict">${miss ? '✓ That’s the one.' : '✓ Yes, right away!'}</p><dl><dt>The idea</dt><dd>${md(q.why)}</dd>${miss < 3 ? `<dt>And if you write it differently?</dt><dd>${proof(P, P.wrong.find(w => !box.querySelector(`[data-i="${opts.indexOf(w[0])}"]`).classList.contains('w')))}</dd>` : ''}</dl></div>`;
    $('#go').innerHTML = after(id, 1, !miss); if ($('#again')) $('#again').onclick = () => gap(id, P, q, box); $('#next').focus({ preventScroll: true }); near($('#go'));
  });
}

// ---------- level 2: the lines are mixed up ----------
function order(id, P, q, box) {
  const T = P.parts.map(([a, b]) => P.code.slice(a, b + 1)), text = i => T[i].map((l, k) => k ? l.trim() : bareLine(l)).join(' '), placed = [], left = new Set(P.parts.map((p, i) => p[2] ? -1 : i).filter(i => i >= 0)); let miss = 0, say = '';
  // Seven lines at a time are enough. Lines that may swap places stay together.
  const groups = [[]]; for (const i of left) { const g = groups.at(-1), run = P.parts[i][4] === i ? P.parts[i][5] - i + 1 : 1; if (g.length && g.length + (run <= 6 ? run : 1) > 7) groups.push([i]); else g.push(i); }
  const pools = groups.map(mix);
  const fixed = () => { for (let i = 0; i < P.parts.length; i++) { if (left.has(i)) return; if (!placed.includes(i)) placed.push(i); } };
  const may = i => { const first = Math.min(...left); if (i === first) return true; const [, , , need, from, to] = P.parts[i]; return from !== undefined && first >= from && first <= to && need.every(k => !left.has(k)); };
  fixed();
  box.innerHTML = `<section class="two codetwo"><div>${problemBox(P, q)}<div class="panel codebox open" id="code"></div></div><div><h2 id="ask2">Which line comes next?</h2><div id="pool"></div><p class="say" id="say" aria-live="polite"></p><div id="why"></div><div id="go"></div></div></section>`;
  const draw = moved => {
    const now = placed.at(-1), done = !left.size, was = $('#pool').getBoundingClientRect().top, side = $('#pool').parentElement, phone = innerWidth <= 860;
    side.style.minHeight = phone && moved && !done ? `${side.offsetHeight}px` : ''; // or the page gets shorter at its end, and jumps
    $('#code').innerHTML = pre([...placed.flatMap(i => T[i].map(l => i === now && moved ? { c: 'fine', html: py(l) || ' ' } : l)), ...(done ? [] : [{ c: 'gap', html: P.code[P.parts[Math.min(...left)][0]].match(/^ */)[0] + '<b class="hole">?</b>' }])]);
    const pool = pools.find(g => g.some(i => left.has(i))); $('#say').textContent = say;
    if (!done) { $('#pool').innerHTML = `<div class="q lines" role="group" aria-label="Lines">${pool.map(i => `<button data-i="${i}"${left.has(i) ? '' : ' class="gone" disabled'}><span><code>${py(text(i))}</code></span></button>`).join('')}</div>`;
      // On a phone, the code above gets longer. Scroll along, so the lines stay under your finger.
      if (moved && phone) window.scrollBy({ top: $('#pool').getBoundingClientRect().top - was, behavior: 'instant' });
      box.querySelectorAll('.q button').forEach(b => b.onclick = () => {
        // The same line can be there twice. Then it doesn't matter which one you tap.
        let i = +b.dataset.i; if (!may(i)) i = [...left].find(k => may(k) && text(k) === text(i)) ?? i;
        if (!may(i)) { miss++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); say = 'Not yet. Something else must happen before this line.'; $('#say').textContent = say; return; }
        if (i !== +b.dataset.i) { const g = pools.find(g => g.includes(i)), h = pools.find(g => g.includes(+b.dataset.i)), x = g.indexOf(i), y = h.indexOf(+b.dataset.i); g[x] = +b.dataset.i; h[y] = i; }
        left.delete(i); placed.push(i); fixed(); say = ''; draw(1);
      }); return; }
    const good = miss <= 2; if (good) up(id, 2); $('#ask2').textContent = 'Done!'; $('#pool').innerHTML = '';
    $('#why').innerHTML = `<div class="recipe"><p class="verdict">${miss ? `✓ It’s complete, with ${miss} wrong ${miss === 1 ? 'tap' : 'taps'}.` : '✓ Perfect, without a wrong tap!'}</p><dl><dt>The skeleton of ${name(q.pat)}</dt><dd>${esc(SKELETONS[q.pat][0])}</dd><dt>What does it cost?</dt><dd>${md(P.cost)}</dd></dl>${good ? '' : '<p class="flat">With two wrong taps or fewer, this level counts.</p>'}</div>`;
    $('#go').innerHTML = after(id, 2, good); if ($('#again')) $('#again').onclick = () => order(id, P, q, box); $('#next').focus({ preventScroll: true }); near($('#go'));
  };
  draw();
}

// ---------- the skeleton of a pattern ----------
const skeleton = k => { const [tip, code] = SKELETONS[k]; return `<div class="panel codebox open skel">${pre(code.split('\n').map(l => ({ html: l.split(/(‹[^›]*›)/).map(x => x[0] === '‹' ? `<i class="fill">${esc(x.slice(1, -1))}</i>` : py(x)).join('') || ' ' })), 'Code skeleton')}<p class="keynote">${esc(tip)}</p></div>`; };

// What the tests say: [is everything right?, the first test that failed, the text].
function outcome(P, res, text, fine) {
  const ok = res.filter(r => r?.ok).length, i = res.findIndex(r => !r?.ok), r = res[i], n = P.cases.length, syntax = r && /^(Syntax|Indentation|Tab)Error$/.test(r.error);
  const lineNo = r?.line ? ` in line ${r.line}` : '', src = r?.line ? text.split('\n')[r.line - 1] : '';
  return [i < 0, syntax ? null : r && { r, args: P.cases[i][0], want: P.cases[i][1] }, i < 0 ? `<div class="recipe"><p class="verdict">✓ All ${n} tests pass!</p><p class="flat">${fine}</p></div>`
    : `<div class="recipe"><p class="verdict no">${syntax ? 'Python can’t read this yet.' : `${ok} of ${n} tests pass.`}</p><dl>${syntax ? '' : `<dt>${P.ops ? 'These calls' : 'This call'}</dt><dd>${callOf(P, P.cases[i][0])}</dd><dt>should give</dt><dd><code>${esc(show(P.cases[i][1]))}</code></dd>`}<dt>${r.error ? `What happened${lineNo}` : 'but you get'}</dt><dd>${r.error === 'slow' ? 'It never comes to an end. Does something change in every round of your loop?' : r.error ? `${esc(r.error)}: ${esc(r.text)}${src?.trim() ? `<br><code>${esc(src.trim())}</code>` : ''}${HELP[r.error] && (r.error !== 'ValueError' || r.line) ? `<br>That means: ${HELP[r.error]}.` : ''}` : `<code>${esc(show(r.got))}</code>${r.got === null ? ' Did you forget to return something?' : ''}`}</dd>${r.printed?.length ? `<dt>Your print lines</dt><dd class="prints">${r.printed.slice(0, 12).map(esc).join('<br>')}</dd>` : ''}</dl></div>`];
}
const OFFLINE = '<div class="recipe"><p class="verdict no">Python didn’t load.</p><p class="flat">Are you offline? Your code is still here, so just try it again.</p></div>';

// ---------- level 3: write it, and run it ----------
let worker = null, busy = null, alive = 0;
const LIMIT = 6000;
function python() {
  if (worker) return worker; alive = 0;
  worker = new Worker('runner.js', { type: 'module' });
  worker.onmessage = ({ data: m }) => { if (m.ready) alive = 1; if (m.broken) { stop(); busy?.broken(m.broken); return; } if (m.ready) return busy?.awake(); if (busy && m.id === busy.id) busy.on(m); };
  worker.onerror = e => { e.preventDefault?.(); stop(); busy?.broken(e.message || 'Python didn’t start'); };
  return worker;
}
const stop = () => { worker?.terminate(); worker = null; alive = 0; };
// Resolves to a list of results, one for each test, or to { broken }.
function run(P, code, tell) {
  return new Promise(done => {
    const id = Math.random(), res = []; let clock = 0, prints = [];
    const end = x => { clearTimeout(clock); busy = null; done(x); };
    busy = { id, awake: () => tell('Running the tests …'), broken: why => end({ broken: why }),
      on: m => { if (m.end) { if (res.some(r => r?.error === 'Crash')) stop(); return end(res); } clearTimeout(clock);
        if ('start' in m) clock = setTimeout(() => { res[m.start] = { ok: false, error: 'slow' }; stop(); end(res); }, LIMIT);
        else { res[m.i] = { ...m.r, printed: m.printed }; } } };
    const w = python(); tell(alive ? 'Running the tests …' : 'Loading Python. The first time, that’s about 6 MB …');
    w.postMessage({ id, n: P.n, name: P.name, code, cases: P.cases });
  });
}
// The other jobs of hunt.py, for “Fix the bug”: try an input, or write down every step. Resolves to its answer, or to { broken }.
function job(kind, data, tell) {
  return new Promise(done => {
    const id = Math.random(); let clock = 0; const end = x => { clearTimeout(clock); busy = null; done(x); }, wait = () => { tell(kind === 'watch' ? 'Writing down every step …' : 'Trying it …'); clock = setTimeout(() => { stop(); end({ crash: 'slow' }); }, 2.5 * LIMIT); };
    busy = { id, awake: wait, broken: why => end({ broken: why }), on: m => { if (m.out.crash) stop(); end(m.out); } }; // after a crash, only a new Python is safe
    const w = python(); if (alive) wait(); else tell('Loading Python. The first time, that’s about 6 MB …'); w.postMessage({ id, job: kind, data: JSON.stringify(data) });
  });
}
// The text box for code: Tab moves by four spaces, and Enter keeps the indentation.
function editor(box, id, P, passed, ran) {
  const start = P.start, old = drafts()[id];
  box.innerHTML = `<div class="panel editor"><header><span>Your code</span><button class="mini2" id="reset">Start over</button></header><textarea id="mycode" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Your Python code" aria-describedby="keys"></textarea><p class="keynote" id="keys">Tab moves by four spaces. To leave the box with the keyboard, press Esc and then Tab.</p></div><div class="next"><button class="main" id="run">▶ Run the tests</button><button id="indent" class="touch">⇥ Indent</button><button id="dedent" class="touch">⇤ Back</button></div><div id="result" aria-live="polite"></div>`;
  const t = $('#mycode'); let esc1 = false; t.value = old ?? start; const fit = () => t.rows = Math.min(30, Math.max(10, t.value.split('\n').length + 2)), changed = () => { keepDraft(id, t.value === start ? null : t.value); fit(); }; fit();
  const put = (a, b, text) => { t.setRangeText(text, a, b, 'end'); changed(); };
  const shift = back => { const a = t.selectionStart, b = t.selectionEnd, from = t.value.lastIndexOf('\n', a - 1) + 1, part = t.value.slice(from, b);
    if (!back && a === b) return put(a, b, ' '.repeat(4 - (a - from) % 4));
    const neu = part.split('\n').map(l => back ? l.replace(/^ {1,4}/, '') : l && '    ' + l).join('\n'), d = neu.split('\n')[0].length - part.split('\n')[0].length; t.setRangeText(neu, from, b, 'preserve'); t.setSelectionRange(Math.max(from, a + d), Math.max(from, b + neu.length - part.length)); changed(); };
  t.oninput = changed;
  t.onkeydown = e => {
    if (e.key === 'Escape') { esc1 = true; return; }
    if (e.key === 'Tab' && !esc1) { e.preventDefault(); shift(e.shiftKey); }
    else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#run').click(); }
    else if (e.key === 'Enter' && !e.isComposing) { const a = t.selectionStart, line = t.value.slice(t.value.lastIndexOf('\n', a - 1) + 1, a), deep = line.match(/^ */)[0].length + (/:\s*(#.*)?$/.test(line) ? 4 : 0) - (/^\s*(return|break|continue|pass)\b/.test(line) ? 4 : 0); e.preventDefault(); put(a, t.selectionEnd, '\n' + ' '.repeat(Math.max(0, deep))); }
    else if (e.key === 'Backspace' && t.selectionStart === t.selectionEnd) { const a = t.selectionStart, line = t.value.slice(t.value.lastIndexOf('\n', a - 1) + 1, a); if (line && /^ +$/.test(line)) { e.preventDefault(); put(a - ((line.length - 1) % 4 + 1), a, ''); } }
    if (e.key !== 'Shift') esc1 = false;
  };
  $('#indent').onclick = () => { t.focus(); shift(false); }; $('#dedent').onclick = () => { t.focus(); shift(true); };
  $('#reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure || t.value === start) { t.value = start; changed(); b.textContent = 'Start over'; delete b.dataset.sure; } else { b.dataset.sure = 1; b.textContent = 'Really delete it?'; setTimeout(() => { b.textContent = 'Start over'; delete b.dataset.sure; }, 3000); } };
  $('#run').onclick = async () => {
    const b = $('#run'), R = $('#result'); if (b.disabled) return; b.disabled = true; const tell = s => { if (R.isConnected) R.innerHTML = `<p class="say">⏳ ${s}</p>`; };
    const res = await run(P, t.value, tell); if (!R.isConnected) return; b.disabled = false;
    if (res.broken) { R.innerHTML = OFFLINE; return; }
    ran?.(); const [ok, bad, html] = outcome(P, res, t.value, P.cost ? `The lesson’s solution takes ${md(P.cost.replace(/\.$/, ''))}. Is yours as fast? These tests are small, so they can’t tell.` : ''), key = `write:${id.replace('mock:', '')}`;
    if (ok) solved(key); else if (bad) log(key, { e: bad.r.error || '', at: bad.args, want: show(bad.want), got: bad.r.error ? '' : show(bad.r.got) }); save();
    R.innerHTML = html;
    near(R); if (ok) passed();
  };
  return t;
}
// The hints come one by one, from a small push to the solution.
const HINTS = [['💭', 'A question first'], ['💡', 'The idea'], ['🦴', 'The skeleton'], ['🗺️', 'The plan in words'], ['🔑', 'The most important line'], ['📖', 'The solution']], SOLVE = HINTS.length - 1;
// The most important line, with the lines that it stands under.
function keyRows(P) {
  const [a, b] = P.parts.find(p => p[0] <= P.key && P.key <= p[1]), deep = i => P.code[i].match(/^ */)[0].length, show = []; let d = deep(a);
  for (let i = a - 1; i >= 0 && d; i--) if (P.code[i].trim() && deep(i) < d) { d = deep(i); const p = P.parts.find(p => p[0] <= i && i <= p[1]); for (let k = p[1]; k >= p[0]; k--) show.unshift(k); i = p[0]; d = deep(i); }
  const rows = []; let was = -1; const gap = i => { if (i > was + 1) rows.push({ c: 'hidden-lines', html: ' '.repeat(deep(i)) + '…' }); was = i; };
  for (const i of show) { gap(i); rows.push(P.code[i]); }
  for (let i = a; i <= b; i++) { gap(i); rows.push({ c: 'fine', html: py(P.code[i]) }); }
  if (b < P.code.length - 1) rows.push({ c: 'hidden-lines', html: '…' });
  return rows;
}
const hintText = [
  (P) => `<p>${md(P.hint[0])}</p>`,
  (P, q) => `<p>${md(P.hint[2] || q.why)}</p>`,
  (P, q) => `<p>This is what ${name(q.pat)} often looks like. Some parts can be different here.</p>${skeleton(q.pat)}`,
  (P) => `<ol>${P.hint[1].map(s => `<li>${md(s)}</li>`).join('')}</ol>`,
  (P) => `<p>Can you build the rest around it?</p><div class="panel codebox open keyline">${pre(keyRows(P))}</div>`,
  (P) => `<div class="panel codebox open">${pre(P.code)}</div>`];
function write(id, P, q, box) {
  const H = S().hints; if (H[id] && !drafts()[id] && H[id][1] !== today()) { delete H[id]; save(); } // a new day, an empty page, and no hints
  let n = H[id]?.[0] || 0, won = false;
  const forget = () => { delete H[id]; save(); };
  box.innerHTML = `<section class="two codetwo wr"><div>${problemBox(P, q)}<div class="recipe panel howto"><dl><dt>How your code is called</dt><dd>${callOf(P, P.cases[0][0])}<br>gives <code>${esc(show(P.cases[0][1]))}</code></dd></dl></div><div id="help"></div><div class="next" id="more"></div></div><div id="edit"></div></section><section id="go"></section>`;
  const card = (i, open) => { $('#help').insertAdjacentHTML('beforeend', `<details class="panel nudge"${open ? ' open' : ''}><summary><span aria-hidden="true">${HINTS[i][0]}</span>${HINTS[i][1]}</summary><div>${hintText[i](P, q)}</div></details>`); return $('#help').lastElementChild; };
  const button = () => { const i = won ? SOLVE : n; $('#more').innerHTML = n > SOLVE ? '' : `<button id="hint">${won ? 'Compare it with our solution' : !n ? 'Give me a hint' : n < SOLVE ? `Next hint: ${HINTS[n][1].toLowerCase()}` : 'Show the solution'} ${HINTS[i][0]}</button><span class="say">${won ? '' : n ? `${n} of ${SOLVE} hints` : `${SOLVE} small hints, and then the solution`}</span>`;
    if ($('#hint')) $('#hint').onclick = () => { $('#help').querySelectorAll('details').forEach(d => d.open = false); const d = card(i, true); if (won) $('#more').innerHTML = ''; else { H[id] = [++n, today()]; save(); button(); } d.firstElementChild.focus({ preventScroll: true });
      // The older hints fold, so the page moves. Bring the new one back, with its button if both fit.
      const top = parseFloat(getComputedStyle(d).scrollMarginTop) || 0, r = d.getBoundingClientRect(), end = $('#more').getBoundingClientRect().bottom + (innerWidth <= 860 ? 90 : 20), by = r.top < top ? r.top - top : Math.min(r.top - top, Math.max(0, end - innerHeight));
      if (by) window.scrollBy({ top: by, behavior: 'instant' }); }; };
  for (let i = 0; i < n; i++) card(i, i === n - 1); button();
  const afresh = () => { keepDraft(id, null); forget(); write(id, P, q, box); };
  editor($('#edit'), id, P, () => {
    const peek = n > SOLVE, best = S().helped[id]; if (!peek) { up(id, 3); if (!(best <= n)) { S().helped[id] = n; save(); } }
    const say = peek ? 'You looked at the solution, so this level doesn’t count yet.' : !n ? 'And you did it without a single hint! 💪' : `You needed ${n} of ${SOLVE} hints.${best > n ? ` Last time, it was ${best}. 📈` : best < n ? ` Your best is ${best || 'none at all'}.` : ''}`;
    if (!won && !peek) { won = true; button(); }
    const next = Object.keys(CODE).filter(x => lvl(x) < 3 && x !== id).sort((a, b) => lvl(b) - lvl(a) || (x => x(b) - x(a))(x => x.split('/')[0] === id.split('/')[0]))[0];
    $('#go').innerHTML = `<div class="next">${n ? `<button id="again">${peek ? 'Now from memory' : 'Now with fewer hints'}</button>` : ''}<a class="btn" href="${`https://leetcode.com/problems/${q.lc[2]}/`}" target="_blank" rel="noopener">Send it to LeetCode ✍️</a>${next ? `<a class="${peek ? 'btn' : 'go'}" href="#code/${next}">Next: ${esc(Q[next].lc[1])} →</a>` : ''}</div><p class="say">${say}</p>`;
    if ($('#again')) $('#again').onclick = () => { afresh(); near(box); };
  });
  // On a wide screen, your code stays next to the hints. If it's too long for the screen, its lower end stays.
  const E = $('#edit'), stay = () => { E.style.top = `${Math.min(parseFloat(getComputedStyle(E).scrollMarginTop) || 0, innerHeight - E.offsetHeight - 14)}px`; }, eye = new ResizeObserver(() => E.isConnected ? stay() : eye.disconnect()); eye.observe(E); stay();
  // An empty page is a new try, so the hints are gone, too.
  $('#reset').addEventListener('click', () => { if ($('#mycode').value === P.start) { afresh(); $('#reset').focus({ preventScroll: true }); } });
}

// ---------- the mock interview ----------
const STEPS = [['🗣️', 'Ask a question', 40], ['🐢', 'The simple way', 60], ['🏷️', 'Name the pattern', 60], ['⏱️', 'Time complexity', 40], ['⌨️', 'The code', 90], ['🧪', 'Test it', 50], ['🔀', 'The follow-up', 45]], FULL = 1500, LAST = STEPS.length;
const clock = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')}`; let tick = 0;
const goal = (m, i) => i === 4 && m.full ? FULL : STEPS[i][2];
// Interviews from before the simple way was a step: it's null there.
const six = r => { if (r.ok.length < 6 && !r.six) { if (r.at !== 0) for (const k of ['ok', 't', ...r.a ? ['a'] : []]) r[k].splice(1, 0, k === 't' ? 0 : null); if (r.at) r.at++; if (r.o) Object.assign(r.o, { easy: [1, 0, 2], slow: [2, 0, 1] }); r.six = 1; } return r; };
// And from before testing was a step.
const seven = r => { six(r); if (!r.seven) { if (r.at === undefined ? r.ok.length === 6 : r.at === 6) { r.ok.splice(5, 0, null); r.t.splice(5, 0, 0); r.a?.splice(5, 0, null); if (r.at) r.at++; } if (r.o) Object.assign(r.o, { test: [1, 0, 2], out: [1, 0, 2] }); r.seven = 1; } return r; };
const asked = r => r.ok.filter(x => x !== null).length;
let topic = ''; // the interview is about this topic, if you came from “Am I ready?”
function mock(site) {
  clearInterval(tick); const m = S().mock; S().mocks.forEach(seven); if (m) seven(m); if (m) m.k = MOCK.findIndex(x => x.n === m.n); if (m && MOCK[m.k]) return m.at < LAST ? interview(m) : m.say ? report(m) : aloud(m);
  topic = CHAPTERS.some(c => c[0] === site) ? site : ''; const about = CHAPTERS.find(c => c[0] === topic), ours = MOCK.map((_, i) => i).filter(i => !topic || MOCK[i].id.startsWith(topic + '/'));
  const L = S().mocks;
  view.innerHTML = `<section>${head('Mock interview', 'One problem, seven steps', L.length ? `${L.length} ${L.length === 1 ? 'interview' : 'interviews'} so far` : 'It’s not only about the code. It’s about how you get there.')}</section>
  <section><ol class="rows steps5">${[['Ask a question', 'What must you know before you begin?'], ['The simple way', 'What’s the first idea that works, and how slow is it?'], ['Name the pattern', 'There are no choices this time, just like in a real interview.'], ['Time complexity', 'How fast will your solution be?'], ['The code', 'Fill in the most important line, or write everything.'], ['Test it', 'Which input shows a bug? That’s often forgotten.'], ['The follow-up', 'One thing changes. What now?']].map(([t, d], i) => `<li><div class="line"><span class="e" aria-hidden="true">${STEPS[i][0]}</span><span><b>${t}</b><small>${d}</small></span></div></li>`).join('')}</ol>
  ${about ? `<p class="say">This time, the problem comes from ${about[2]} <b>${safe(about[1])}</b>. <a href="#mock">Any topic instead</a></p>` : ''}<div class="next"><button class="main" data-full="0">Short interview, 7 minutes →</button><button data-full="1">Full interview, 30 minutes ⌨️</button></div><p class="say">In the full interview, you write the whole solution. Tip: speak out loud, as if somebody were listening. 🎙️</p></section>
  ${L.length ? `${soFar(L.slice(-5))}<section><h2>Your last interviews</h2><ul class="rows">${L.slice(-5).reverse().map(r => { const q = Q[MOCK.find(x => x.n === r.n)?.id]; return q ? `<li><div class="line"><span class="e">${verdict(r)[0]}</span><span>${linkTo(q)}<small>${points(r).join(' of ')} points, ${clock(r.t.reduce((a, b) => a + b, 0))} minutes${r.full ? ', with the whole code' : ''}</small></span></div></li>` : ''; }).join('')}</ul></section>` : ''}`;
  view.querySelectorAll('[data-full]').forEach(b => b.onclick = () => {
    const last = i => L.findLastIndex(r => r.n === MOCK[i].n), k = mix(ours).sort((a, b) => last(a) - last(b))[0], x = MOCK[k]; // first the ones that you never had, then the oldest one
    S().mock = { k, full: +b.dataset.full, at: 0, t: [], ok: [], a: [], used: 0, tries: 0, n: x.n, six: 1, seven: 1, o: { test: mix([0, 1, 2]), out: mix(x.test.out.map((_, i) => i)), ask: mix([0, 1, 2]), easy: mix([0, 1, 2]), slow: mix([0, 1, 2]), time: mix([0, 1, 2, 3]), gap: mix([0, 1, 2, 3]), more: mix([0, 1, 2]) } }; save(); mock(); window.scrollTo(0, 0);
  });
}
const bubble = (who, html) => `<div class="say2 ${who}"><span class="face" aria-hidden="true">${who === 'you' ? '🧑‍💻' : '🎤'}</span><div><span class="sr">${who === 'you' ? 'You: ' : 'Interviewer: '}</span>${html}</div></div>`;
function interview(m) {
  const M = MOCK[m.k], q = Q[M.id], P = CODE[M.id], at = m.at, talk = [bubble('they', `<p class="prob2">${md(q.ask)}</p>${example(P.eg)}${P.given ? `<p class="given">${md(P.given)}</p>` : ''}`)], right = bareLine(P.code[P.key]), lines = [right, ...P.wrong.map(w => w[0])];
  const E = M.easy, howSlow = `How slow is that? The limits are: ${esc(E.lim)}.`, easyOf = i => i ? E.no[i - 1][0] : E.way;
  const ASK = ['Before you begin: what would you ask me?', 'What’s the simplest way that always works? It may be slow.', E.best ? 'Then let’s do it that way. Which pattern is it?' : 'So what’s better? Which pattern would you use?', 'Good. What’s the time complexity of that solution?', m.full ? 'Then write it. I’ll run the tests for you.' : 'Here’s the code, but the most important line is missing. Which one is it?', `Now this is somebody else’s solution, and ${M.test.line === 'pass' ? 'at the marked place, a line is missing' : 'the marked line is wrong'}. Which input shows the bug?`, M.more], T = M.test, inp = i => callOf(P, T.in[i]);
  const said = [a => [`“${esc(M.ask[a][0])}”`, `${esc(M.ask[a][1])}${a ? ` I would have asked this first: “${esc(M.ask[0][0])}” ${esc(M.ask[0][1])}` : ''}`], null, a => [name(a), a === q.pat ? `That fits. The words are “${esc(q.hit)}”.` : `Hmm. ${name(a)} fits when ${when(a)}. Look at “${esc(q.hit)}”. Let’s go on with ${name(q.pat)}.`],
    a => [esc(M.time[a]), a ? `Not quite. It’s ${esc(M.time[0])}.` : 'Right.'], a => m.full ? [a ? 'My code passes all the tests.' : 'I’d like to stop here.', a ? 'Very nice.' : 'That’s fine. We’ll look at the solution at the end.'] : [`<code>${py(lines[a])}</code>`, a ? `Let’s test it. ${proof(P, P.wrong[a - 1])}` : 'Yes, that works.']];
  const easy1 = i => [bubble('they', `<p>${ASK[1]}</p>`), bubble('you', `<p>${esc(easyOf(i))}</p>`), bubble('they', `<p>${i ? `That doesn’t always work. ${esc(E.no[i - 1][1])} This does: ${esc(E.way)}` : 'Yes, that always works.'} ${howSlow}</p>`)];
  const easy2 = j => [bubble('you', `<p>${esc(E.costs[j])}</p>`), bubble('they', `<p>${j ? 'Not quite.' : 'Right.'} ${esc(E.cost)}. ${E.fine && !E.best && !E.waste.includes('fast enough') ? 'So it would even pass. But can you do better? ' : ''}${esc(E.waste.replace('That’s fast enough. But', 'But'))}</p>`)];
  const test1 = i => [bubble('they', `<p>${ASK[5]}</p>`), bubble('you', `<p>${inp(i)}</p>`), bubble('they', `<p>${i ? `With that one, even the wrong code is right. This one shows it: ${inp(0)}.` : 'Good choice.'} And what should come out there?</p>`)];
  const test2 = j => [bubble('you', `<p><code>${esc(show(T.out[j]))}</code></p>`), bubble('they', `<p>${j ? `Not quite. It should be <code>${esc(show(T.out[0]))}</code>.` : 'Right.'} ${T.line === 'pass' ? 'Without the line' : 'With the wrong line'}, ${gives(T.got).replace(/([^?.])$/, '$1.')} ${md(T.why)}</p>`)];
  for (let i = 0; i < at; i++) { if (i === 5) { if (m.a[5]) talk.push(...test1(m.a[5][0]), ...test2(m.a[5][1])); continue; } if (i === 1) { if (m.a[1]) talk.push(...easy1(m.a[1][0]), ...easy2(m.a[1][1])); continue; } const [you, they] = said[i](m.a[i]); talk.push(bubble('they', `<p>${ASK[i]}</p>`), bubble('you', `<p>${you}</p>`), bubble('they', `<p>${they}</p>`)); }
  const half = m.half !== undefined; if (half) talk.push(...(at === 1 ? easy1 : test1)(m.half)); else talk.push(bubble('they', `<p>${esc(ASK[at])}</p>`));
  view.innerHTML = `<section>${head(`Mock interview, step ${at + 1} of ${LAST}`, STEPS[at][1], '<span id="time" class="clock" role="timer" aria-live="off"></span>', bar(LAST, at, i => i < at ? m.ok[i] ?? 1 : undefined))}</section><section class="talk">${talk.join('')}<div class="answer" id="answer"></div></section><section><div class="crumbs"><button class="mini2" id="quit">Stop this interview</button></div></section>`;
  // The clock only runs while you're here.
  let last = Date.now(), n = 0; const now = () => { const e = $('#time'); if (!e || S().mock !== m) return clearInterval(tick); const t = Date.now(); m.used += Math.min(t - last, 2000); last = t; if (++n % 10 === 0) save(); const ms = m.used; e.textContent = `${clock(ms)} of about ${clock(goal(m, at) * 1e3)}`; e.classList.toggle('late', ms > goal(m, at) * 1e3); }; now(); tick = setInterval(now, 500);
  const done = (a, ok) => { clearInterval(tick); m.a[at] = a; m.ok[at] = ok ? 1 : 0; m.t[at] = m.used + Math.min(Date.now() - last, 2000); m.at++; m.used = 0; delete m.half;
    if (at === 2) { learn(M.id, ok, q.pat, a); rate(q.pat, ok, 2); } if (at === 4 && ok) { if (lvl(M.id) < (m.full ? 3 : 1)) S().code[M.id] = m.full ? 3 : 1; }
    if (m.at === LAST) S().mocks = [...S().mocks, { n: M.n, d: today(), full: m.full, ok: m.ok, t: m.t, test: m.a[5]?.map(x => x ? 0 : 1), tries: m.tries, six: 1, seven: 1 }].slice(-MOCK.length);
    if (m.at === LAST) { const say = [M.ask[0][0], `${E.way} ${E.cost}.`, , M.time[0], right, T.why, `${M.more} ${M.more3[0]}.`], miss = say.map((s, i) => s && !m.ok[i] && !(i === 4 && m.full) ? [i, s] : 0).filter(Boolean); if (miss.length) log(`mock:${M.n}`, { miss }); else solved(`mock:${M.n}`); }
    moved(); };
  const moved = () => { save(); mock(); if (m.at < LAST) { const x = [...view.querySelectorAll('.say2')].at(-1); x?.scrollIntoView({ block: 'center' }); const a = $('#answer'), room = innerHeight - (innerWidth < 900 ? 90 : 24); if (x && a.getBoundingClientRect().bottom > room) scrollBy(0, Math.min(a.getBoundingClientRect().bottom - room, x.getBoundingClientRect().top - 90)); $('h1').focus({ preventScroll: true }); } else window.scrollTo(0, 0); };
  const A = $('#answer'), list = (idx, label, f) => { A.innerHTML = `<div class="q lines" role="group" aria-label="Your answer">${idx.map(i => `<button data-i="${i}"><span>${label(i)}</span></button>`).join('')}</div>`; A.querySelectorAll('button').forEach(b => b.onclick = () => f(+b.dataset.i)); };
  if (at === 0) list(m.o.ask, i => esc(M.ask[i][0]), i => done(i, i === 0));
  const first = i => { m.used += Math.min(Date.now() - last, 2000); m.half = i; moved(); };
  if (at === 1 && !half) list(m.o.easy, i => esc(easyOf(i)), first);
  if (at === 1 && half) list(m.o.slow, i => esc(E.costs[i]), i => done([m.half, i], !m.half && !i));
  if (at === 2) { A.innerHTML = `<p class="hint2">First the family, then the pattern.</p>${families()}`; openFamilies(A, k => done(k, k === q.pat)); }
  if (at === 3) list(m.o.time, i => esc(M.time[i]), i => done(i, i === 0));
  if (at === 4 && !m.full) { list(m.o.gap, i => `<code>${py(lines[i])}</code>`, i => done(i, i === 0)); A.insertAdjacentHTML('afterbegin', `<div class="panel codebox open">${pre(gapRows(P))}</div>`); }
  if (at === 4 && m.full) { const key = `mock:${M.id}`; A.innerHTML = `<p class="say">For example, ${callOf(P, P.cases[0][0])} gives <code>${esc(show(P.cases[0][1]))}</code>.</p><div id="edit"></div><div class="next"><button id="give">I’d like to stop here</button></div>`; const end = ok => { keepDraft(key, null); done(ok, ok); };
    editor($('#edit'), key, P, () => { setTimeout(() => { if ($('#give')) end(1); }, 1200); }, () => { m.tries = (m.tries || 0) + 1; save(); }); $('#give').onclick = () => end(0); }
  if (at === 5) { half ? list(m.o.out.filter(i => i < T.out.length), i => `<code>${esc(show(T.out[i]))}</code>`, i => done([m.half, i], !m.half && !i)) : list(m.o.test, inp, first);
    A.insertAdjacentHTML('afterbegin', `<div class="panel codebox open">${pre(P.code.map((l, i) => i === T.at ? { c: 'bad', html: l.match(/^ */)[0] + py(T.line) } : l))}</div>`); }
  if (at === 6) list(m.o.more, i => esc(M.more3[i]), i => done(i, i === 0));
  $('#quit').onclick = () => { clearInterval(tick); S().mock = null; save(); mock(); window.scrollTo(0, 0); };
}
const families = () => `<div class="fams">${FAMILIES.map((f, i) => `<div><button class="fam" aria-expanded="false" data-f="${i}">${f}</button><div hidden></div></div>`).join('')}</div>`;
const openFamilies = (box, pick) => { box.querySelectorAll('.fam').forEach(b => b.onclick = () => { const open = b.getAttribute('aria-expanded') === 'true'; box.querySelectorAll('.fam').forEach(x => { const on = x === b && !open; x.setAttribute('aria-expanded', on); x.nextElementSibling.hidden = !on; x.nextElementSibling.innerHTML = on ? `<div class="q" role="group" aria-label="Pattern">${Object.keys(PATTERNS).filter(k => PATTERNS[k][4] === +x.dataset.f).map(k => `<button data-k="${k}"><span>${name(k)}</span></button>`).join('')}</div>` : ''; }); }); box.onclick = e => { const b = e.target.closest('[data-k]'); if (b) pick(b.dataset.k); }; };
// ---------- the scorecard ----------
// Four areas, and one point for each thing that went well. What you did out loud, only you can know.
const ALOUD = [['I said what I was thinking', 'Not only the result, but also how I got there', 'Your thoughts, out loud'], ['I said my plan before the code', 'In one or two sentences', 'Your plan before the code'], ['I said why my solution works', 'Not only that it does', 'Why your solution works'], ['I tried my code on a small example', 'Line by line, before I trusted it', 'A small example, line by line']];
const AREAS = [['🗣️', 'Communication'], ['🧠', 'Problem solving'], ['⌨️', 'Code'], ['🧪', 'Testing']], RUNS = 3;
// [the point, did you get it?, which step, which advice]. Old interviews don't have all of them.
const card = r => { const { ok, t, full, say, test } = r, own = i => [ALOUD[i][2], say?.[i], -1, 's' + i], fast = ok[4] && t[4] / 1e3 <= goal(r, 4);
  return [
    [['The most useful question', ok[0], 0, 'ask'], own(0), own(1), own(2)],
    [['A simple way, and how slow it is', ok[1], 1, 'easy'], ['The right pattern', ok[2], 2, 'pattern'], ['The time complexity', ok[3], 3, 'time'], ['An answer to the follow-up', ok[6], 6, 'more']],
    full ? [['Code that passes all the tests', ok[4], 4, 'write'], r.tries != null && [`At most ${RUNS} runs of the tests`, ok[4] && r.tries <= RUNS, -1, 'runs'], ['You were in time', fast, 4, 'fast']] : [['The missing line', ok[4], 4, 'write'], ['You were in time', fast, 4, 'fast']],
    [['The input that shows the bug', test?.[0], 5, 'input'], ['What should come out', test?.[1], 5, 'out'], own(3)],
  ].map(L => L.filter(x => x && x[1] != null).map(([a, b, c, d]) => [a, b ? 1 : 0, c, d])); };
const sum = L => L.reduce((a, b) => a + b, 0), count = L => [sum(L.map(x => x[1])), L.length], points = r => count(card(r).flat());
// A real interviewer wants to see something of everything, so one weak area counts more than a few points.
const verdict = r => { const C = card(r).filter(L => L.length).map(count).map(([a, b]) => a / b), [a, b] = points(r), low = Math.min(...C), all = a / b;
  return all >= .85 && low >= .6 ? ['🏆', 'A strong yes', 'You’d make it to the next round.'] : all >= .65 && low >= .5 ? ['👍', 'A yes', 'That was a solid interview.'] : all >= .5 ? ['🤏', 'Almost', all >= .65 ? 'One area is still too weak for a yes.' : 'You’re close. A few points are missing.'] : ['🌱', 'Not yet', 'Now you know what to train. That’s what a mock interview is for.']; };
const weakest = C => { const s = C.map(count), at = [1, 2, 3, 0].filter(i => s[i][1] && s[i][0] < s[i][1]); return at.sort((a, b) => s[a][0] / s[a][1] - s[b][0] / s[b][1])[0] ?? -1; };
const meter = (a, b) => `<span class="meter" aria-hidden="true"><i style="width:${Math.round(a / b * 100)}%"></i></span>`;
// On the first page: the last interviews together.
function soFar(L) {
  const C = L.map(card).reduce((all, c) => all.map((x, i) => [...x, ...c[i]]), AREAS.map(() => [])), w = weakest(C), miss = w >= 0 && C[w].filter(x => !x[1]).map(x => x[3]), most = miss && [...miss].sort((a, b) => miss.filter(x => x === b).length - miss.filter(x => x === a).length)[0];
  return `<section><h2>Your scorecard</h2><p class="lead">${L.length > 1 ? `Your last ${L.length} interviews together` : 'From your first interview'}</p><div class="four">${AREAS.map(([e, t], i) => { const [a, b] = count(C[i]); return `<div class="panel"><p><span aria-hidden="true">${e}</span> ${t}</p>${b ? `<b>${a}</b> <span class="of">of ${b} points</span>${meter(a, b)}` : '<span class="of">Not tested yet</span>'}</div>`; }).join('')}</div>${most ? `<p class="flat" style="margin-top:14px">Your weakest area is <b>${AREAS[w][0]} ${AREAS[w][1]}</b>. ${GENERAL[most]}</p>` : ''}</section>`;
}
// Advice that fits every problem.
const GENERAL = {
  ask: 'Before you begin, look for the one fact that would change your plan: is it sorted, can it be negative, how large is it?', s0: 'Say half sentences like “I’m looking for …” or “That would be too slow, because …”. If you’re silent, nobody knows how much you know.',
  s1: 'Before you type, say: “First I’ll …, and then I’ll …. Does that sound good?” The interviewer can still help you there.', s2: 'After the code, say: “This works because …”. If you can’t finish the sentence, look at the trick again. <a href="#say">Say it</a> trains exactly that.',
  easy: 'Say the simplest idea that always works, even if it’s slow. Then ask: what does it do again and again? <a href="#slow">How slow may it be?</a> trains the numbers.', pattern: 'Look for the words that give the pattern away. <a href="#drills">The drills</a> train exactly that.', time: 'Count how often each thing is touched. If each item comes in once and leaves once, it’s O(n), even with a loop in a loop.', more: 'Follow-ups test if you know why your solution works. <a href="#what">What if?</a> trains exactly that.',
  write: 'Write a few solutions from memory. <a href="#code">The code page</a> begins with one line, and ends with an empty page.', runs: 'Read your code once more before you run it. In many interviews, you can’t run it at all.', fast: 'Write the main loop first and the special cases after it. Then you have something to show early.',
  input: 'Four inputs find most bugs: nothing at all, equal numbers, no answer, and the answer at the very end.', out: 'First work out by hand what should come out. Otherwise, you don’t notice when it’s wrong.', s3: 'After the code, take an example with three or four items, and walk through it line by line. Say out loud what each variable is.',
};
function aloud(m) {
  const q = Q[MOCK[m.k].id];
  view.innerHTML = `<section>${head(`Mock interview, LC ${q.lc[0]}`, 'And what did you say out loud?', 'I can’t hear you, so tick what you really did. Nobody else will see it. 😉')}</section>
  <section><div class="ticks" role="group" aria-label="What did you do?">${ALOUD.map(([t, d], i) => `<label class="panel"><input type="checkbox" data-i="${i}"><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div><div class="next"><button class="main" id="next">Show my scorecard →</button></div></section>`;
  $('#next').onclick = () => { m.say = ALOUD.map((_, i) => +view.querySelector(`[data-i="${i}"]`).checked); const r = S().mocks.at(-1); if (r?.n === m.n) r.say = m.say; save(); mock(); window.scrollTo(0, 0); $('h1').focus({ preventScroll: true }); };
}
function report(m) {
  const M = MOCK[m.k], q = Q[M.id], P = CODE[M.id], r = { ...m, test: m.a[5]?.map(x => x ? 0 : 1) }, C = card(r), [a, b] = points(r), v = verdict(r), w = weakest(C), miss = w >= 0 && C[w].find(x => !x[1])[3];
  const RIGHT = { ask: `“${esc(M.ask[0][0])}”`, easy: `${esc(M.easy.way)} ${esc(M.easy.cost)}.`, pattern: name(q.pat), time: esc(M.time[0]), more: `${esc(M.more3[0])}.`, write: m.full ? '' : `<code>${py(bareLine(P.code[P.key]))}</code>`, runs: `You needed ${m.tries}.`, fast: `${clock(m.t[4])} of about ${clock(goal(m, 4) * 1e3)} minutes`, input: callOf(P, M.test.in[0]), out: `<code>${esc(show(M.test.out[0]))}</code>` };
  // Where it helps, the advice is about this problem.
  const HERE = { ask: `Before you begin, look for the one fact that would change your plan. Here it was: “${esc(M.ask[0][0])}”`, pattern: `The words were “${esc(q.hit)}”. <a href="#patterns/${q.pat}">Look at ${name(q.pat)}</a>, or <a href="#spot/${q.pat}">train it with yes or no</a>.`, time: `Count how often each thing is touched. Here it’s ${md(P.cost)}`, write: `<a href="#code/${M.id}">Practice this code</a> with the gap, the order and the empty page.`, input: `${md(M.test.why)} ${GENERAL.input}` };
  view.innerHTML = `<section>${head(`Mock interview, LC ${q.lc[0]}`, `${v[1]} <span aria-hidden="true">${v[0]}</span>`, `${a} of ${b} points in ${clock(sum(m.t))} minutes. ${v[2]}`)}</section>
  <section><h2 class="sr">Your scorecard</h2><div class="score">${AREAS.map(([e, t], i) => { const [x, y] = count(C[i]); return y ? `<div class="panel${i === w ? ' weak' : ''}"><h3><span aria-hidden="true">${e}</span> ${t}<em>${x} of ${y}</em></h3>${meter(x, y)}<ul>${C[i].map(([what, ok, , k]) => `<li class="${ok ? 'yes' : 'no'}"><span aria-hidden="true">${ok ? '✓' : '✕'}</span><span><span class="sr">${ok ? 'Got it: ' : 'Missed: '}</span>${what}${RIGHT[k] ? `<small>${RIGHT[k]}</small>` : ''}</span></li>`).join('')}</ul></div>` : ''; }).join('')}</div></section>
  <section class="two"><div><h2>${miss ? `Train this first: ${AREAS[w][0]} ${AREAS[w][1]}` : 'Nothing to complain about! 🎉'}</h2><p class="flat" style="margin-top:8px">${miss ? HERE[miss] || GENERAL[miss] : m.full ? 'Try a topic that you don’t like so much.' : 'Try the full interview next, where you write the whole solution.'}</p><p class="flat">🎬 ${linkTo(q)}</p></div>
  <div><h2>The follow-up</h2><div class="recipe"><dl><dt>${esc(M.more)}</dt><dd>${esc(M.more3[0])}. ${esc(M.why)}</dd></dl></div></div></section>
  <section><div class="next"><button class="main" id="next">Another interview →</button><a class="btn" href="#code/${M.id}">⌨️ Practice this code</a><a class="btn" href="#ready/${M.id.split('/')[0]}">Am I ready? 📊</a></div><p class="say">Each ✓ is one point. For a “yes”, you need about two thirds of them, and at least half in each area. Every company has its own rules, so take this as a guide.</p></section>`;
  $('#next').onclick = () => { S().mock = null; save(); mock(); window.scrollTo(0, 0); };
}
const leave = () => { clearInterval(tick); if (S()?.mock) save(); };
addEventListener('pagehide', () => { if (S()?.mock) save(); });
return { pre, asked, withData, problemBox, run, job, outcome, OFFLINE, show, callOf, gives, HELP, bareLine, STEPS,
  code: path => withData(() => { const id = path.slice(0, 2).join('/'); CODE[id] ? problem(id, +path[2]) : hub(); }),
  mock: site => withData(() => mock(site)), leave, skeleton,
};
}
