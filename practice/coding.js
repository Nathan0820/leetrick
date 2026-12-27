// Code practice and the mock interview. app.js calls CODING with its helpers.
function CODING({ $, view, head, bar, esc, md, mix, near, today, name, when, state, save, learn, rate, Q, linkTo, go }) {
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
  <section><ol class="rows steps5">${[['🧩', 'Fill the gap', 'The most important line is missing.'], ['🔢', 'Put in order', 'All the lines are there, but not in the right order.'], ['⌨️', 'Write it', 'An empty page, real Python, and tests.']].map(([e, t, d]) => `<li><div class="line"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${d}</small></span></div></li>`).join('')}</ol>
  <div class="next">${next ? `<a class="go" href="#code/${next}">${n ? 'Go on' : 'Start'} with ${esc(Q[next].lc[1])} →</a>` : '<p>You’ve written all of them. Wow! 🎉</p>'}<button id="dice">Surprise me 🎲</button><a class="btn" href="../neetcode/">Choose from the list ✅</a></div></section>
  ${begun.length ? `<section><h2>Not finished yet</h2><ul class="rows">${begun.slice(0, 5).map(id => `<li><a class="line" href="#code/${id}"><span class="e">${{ Easy: '🟢', Medium: '🟡', Hard: '🔴' }[Q[id].lc[3]]}</span><span>${Q[id].lc[0]}. ${esc(Q[id].lc[1])}</span>${dots(lvl(id))}</a></li>`).join('')}</ul></section>` : ''}`;
  $('#dice').onclick = () => { const L = ids.filter(id => lvl(id) < 3); location.hash = `code/${mix(L.length ? L : ids)[0]}`; };
}

// ---------- one problem ----------
function problem(id, at) {
  const P = CODE[id], q = Q[id], level = at >= 1 && at <= 3 ? at - 1 : Math.min(2, lvl(id));
  view.innerHTML = `<section>${head(`LC ${q.lc[0]}, ${name(q.pat)}`, esc(q.lc[1]), ['Which line is missing?', 'Tap the lines in the right order.', 'Now without any help.'][level])}</section>
  <nav class="tabs lv" aria-label="Level">${LEVELS.map(([e, t], i) => `<a href="#code/${id}/${i + 1}"${i === level ? ' aria-current="page"' : ''}><span aria-hidden="true">${lvl(id) > i ? '✅' : e}</span>&nbsp;${t}</a>`).join('')}</nav><div id="lv"></div>
  <section><div class="crumbs"><a href="../neetcode/">← All 150 problems</a><a href="../${id.replace('/', '/#')}">🎬 Watch the animation</a><a href="#patterns/${q.pat}">${name(q.pat)}</a></div></section>`;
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
    if (w) { miss++; b.classList.add('w'); $('#code').innerHTML = pre(gapRows(P, o, 'bad')); $('#why').innerHTML = `<div class="recipe"><p class="verdict no">Not this one.</p><p class="flat">${proof(P, w)}</p></div>`; return near($('#why')); }
    box.querySelectorAll('.q button').forEach(x => x.disabled = true); b.classList.add('r'); $('#code').innerHTML = pre(gapRows(P, right, 'fine')); if (!miss) up(id, 1);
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
      on: m => { if (m.end) return end(res); clearTimeout(clock);
        if ('start' in m) clock = setTimeout(() => { res[m.start] = { ok: false, error: 'slow' }; stop(); end(res); }, LIMIT);
        else { res[m.i] = { ...m.r, printed: m.printed }; } } };
    const w = python(); tell(alive ? 'Running the tests …' : 'Loading Python. The first time, that’s about 6 MB …');
    w.postMessage({ id, n: P.n, name: P.name, code, cases: P.cases });
  });
}
// The text box for code: Tab moves by four spaces, and Enter keeps the indentation.
function editor(box, id, P, passed) {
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
    if (res.broken) { R.innerHTML = '<div class="recipe"><p class="verdict no">Python didn’t load.</p><p class="flat">Are you offline? Your code is still here, so just try it again.</p></div>'; return; }
    const ok = res.filter(r => r?.ok).length, i = res.findIndex(r => !r?.ok), r = res[i], n = P.cases.length, syntax = r && /^(Syntax|Indentation|Tab)Error$/.test(r.error);
    const lineNo = r?.line ? ` in line ${r.line}` : '', src = r?.line ? t.value.split('\n')[r.line - 1] : '';
    R.innerHTML = i < 0 ? `<div class="recipe"><p class="verdict">✓ All ${n} tests pass!</p><p class="flat">${P.cost ? `The lesson’s solution takes ${md(P.cost.replace(/\.$/, ''))}. Is yours as fast? These tests are small, so they can’t tell.` : ''}</p></div>`
      : `<div class="recipe"><p class="verdict no">${syntax ? 'Python can’t read this yet.' : `${ok} of ${n} tests pass.`}</p><dl>${syntax ? '' : `<dt>${P.ops ? 'These calls' : 'This call'}</dt><dd>${callOf(P, P.cases[i][0])}</dd><dt>should give</dt><dd><code>${esc(show(P.cases[i][1]))}</code></dd>`}<dt>${r.error ? `What happened${lineNo}` : 'but you get'}</dt><dd>${r.error === 'slow' ? 'It never comes to an end. Does something change in every round of your loop?' : r.error ? `${esc(r.error)}: ${esc(r.text)}${src?.trim() ? `<br><code>${esc(src.trim())}</code>` : ''}${HELP[r.error] && (r.error !== 'ValueError' || r.line) ? `<br>That means: ${HELP[r.error]}.` : ''}` : `<code>${esc(show(r.got))}</code>${r.got === null ? ' Did you forget to return something?' : ''}`}</dd>${r.printed?.length ? `<dt>Your print lines</dt><dd class="prints">${r.printed.slice(0, 12).map(esc).join('<br>')}</dd>` : ''}</dl></div>`;
    near(R); if (i < 0) passed();
  };
  return t;
}
function write(id, P, q, box) {
  let peek = false;
  box.innerHTML = `<section class="two codetwo wr"><div>${problemBox(P, q)}<div class="recipe panel howto"><dl><dt>How your code is called</dt><dd>${callOf(P, P.cases[0][0])}<br>gives <code>${esc(show(P.cases[0][1]))}</code></dd></dl></div><div class="next"><button id="hint">Show the skeleton 🦴</button><button id="solution">Show the solution</button></div><div id="help"></div></div><div id="edit"></div></section><section id="go"></section>`;
  editor($('#edit'), id, P, () => {
    if (!peek) up(id, 3);
    const next = Object.keys(CODE).filter(x => lvl(x) < 3 && x !== id).sort((a, b) => lvl(b) - lvl(a) || (x => x(b) - x(a))(x => x.split('/')[0] === id.split('/')[0]))[0];
    $('#go').innerHTML = `<div class="next">${peek ? '<button id="again">Now from memory</button>' : ''}<a class="btn" href="${`https://leetcode.com/problems/${q.lc[2]}/`}">Send it to LeetCode ✍️</a>${next ? `<a class="${peek ? 'btn' : 'go'}" href="#code/${next}">Next: ${esc(Q[next].lc[1])} →</a>` : ''}</div>${peek ? '<p class="say">You looked at the solution, so this level doesn’t count yet.</p>' : ''}`;
    if ($('#again')) $('#again').onclick = () => { keepDraft(id, null); write(id, P, q, box); };
  });
  $('#hint').onclick = e => { $('#help').innerHTML = skeleton(q.pat); e.currentTarget.disabled = true; $('#solution').disabled = false; };
  $('#solution').onclick = e => { peek = true; $('#help').innerHTML = `<div class="panel codebox open">${pre(P.code)}</div>`; e.currentTarget.disabled = true; $('#hint').disabled = false; };
}

// ---------- the mock interview ----------
const STEPS = [['🗣️', 'Ask a question', 40], ['🐢', 'The simple way', 60], ['🏷️', 'Name the pattern', 60], ['⏱️', 'Time complexity', 40], ['⌨️', 'The code', 90], ['🔀', 'The follow-up', 45]], FULL = 1500;
const clock = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')}`; let tick = 0;
const goal = (m, i) => i === 4 && m.full ? FULL : STEPS[i][2];
// Interviews from before the simple way was a step: it's null there.
const six = r => { if (r.ok.length < 6 && !r.six) { if (r.at !== 0) for (const k of ['ok', 't', ...r.a ? ['a'] : []]) r[k].splice(1, 0, k === 't' ? 0 : null); if (r.at) r.at++; if (r.o) Object.assign(r.o, { easy: [1, 0, 2], slow: [2, 0, 1] }); r.six = 1; } return r; };
const asked = r => r.ok.filter(x => x !== null).length;
let topic = ''; // the interview is about this topic, if you came from “Am I ready?”
function mock(site) {
  clearInterval(tick); const m = S().mock; S().mocks.forEach(six); if (m) six(m); if (m) m.k = MOCK.findIndex(x => x.n === m.n); if (m && MOCK[m.k]) return m.at < 6 ? interview(m) : report(m);
  topic = CHAPTERS.some(c => c[0] === site) ? site : ''; const about = CHAPTERS.find(c => c[0] === topic), ours = MOCK.map((_, i) => i).filter(i => !topic || MOCK[i].id.startsWith(topic + '/'));
  const L = S().mocks, avg = i => { const x = L.filter(r => r.ok[i] != null); return x.length ? x.filter(r => r.ok[i]).length / x.length : 1; }, weak = L.length > 1 ? [0, 1, 2, 3, 4, 5].sort((a, b) => avg(a) - avg(b))[0] : -1;
  view.innerHTML = `<section>${head('Mock interview', 'One problem, six steps', L.length ? `${L.length} ${L.length === 1 ? 'interview' : 'interviews'} so far` : 'It’s not only about the code. It’s about how you get there.')}</section>
  <section><ol class="rows steps5">${[['Ask a question', 'What must you know before you begin?'], ['The simple way', 'What’s the first idea that works, and how slow is it?'], ['Name the pattern', 'There are no choices this time, just like in a real interview.'], ['Time complexity', 'How fast will your solution be?'], ['The code', 'Fill in the most important line, or write everything.'], ['The follow-up', 'One thing changes. What now?']].map(([t, d], i) => `<li><div class="line"><span class="e" aria-hidden="true">${STEPS[i][0]}</span><span><b>${t}</b><small>${d}</small></span></div></li>`).join('')}</ol>
  ${about ? `<p class="say">This time, the problem comes from ${about[2]} <b>${safe(about[1])}</b>. <a href="#mock">Any topic instead</a></p>` : ''}<div class="next"><button class="main" data-full="0">Short interview, 6 minutes →</button><button data-full="1">Full interview, 30 minutes ⌨️</button></div><p class="say">In the full interview, you write the whole solution. Tip: speak out loud, as if somebody were listening. 🎙️</p></section>
  ${L.length ? `<section><h2>Your last interviews</h2>${weak >= 0 && avg(weak) < 1 ? `<p class="flat" style="margin-top:8px">Your weakest step so far is <b>${STEPS[weak][0]} ${STEPS[weak][1]}</b>: ${Math.round(avg(weak) * 100)}% right.</p>` : ''}<ul class="rows">${L.slice(-5).reverse().map(r => { const q = Q[MOCK.find(x => x.n === r.n)?.id]; return q ? `<li><div class="line"><span class="e">${r.ok.filter(Boolean).length === asked(r) ? '🏆' : '🎤'}</span><span>${linkTo(q)}<small>${r.ok.filter(Boolean).length} of ${asked(r)} steps, ${clock(r.t.reduce((a, b) => a + b, 0))} minutes${r.full ? ', with the whole code' : ''}</small></span></div></li>` : ''; }).join('')}</ul></section>` : ''}`;
  view.querySelectorAll('[data-full]').forEach(b => b.onclick = () => {
    const done = L.slice(-25).map(r => r.n), open = ours.filter(i => !done.includes(MOCK[i].n)), k = mix(open.length ? open : ours)[0], x = MOCK[k];
    S().mock = { k, full: +b.dataset.full, at: 0, t: [], ok: [], a: [], used: 0, n: x.n, six: 1, o: { ask: mix([0, 1, 2]), easy: mix([0, 1, 2]), slow: mix([0, 1, 2]), time: mix([0, 1, 2, 3]), gap: mix([0, 1, 2, 3]), more: mix([0, 1, 2]) } }; save(); mock(); window.scrollTo(0, 0);
  });
}
const bubble = (who, html) => `<div class="say2 ${who}"><span class="face" aria-hidden="true">${who === 'you' ? '🧑‍💻' : '🎤'}</span><div><span class="sr">${who === 'you' ? 'You: ' : 'Interviewer: '}</span>${html}</div></div>`;
function interview(m) {
  const M = MOCK[m.k], q = Q[M.id], P = CODE[M.id], at = m.at, talk = [bubble('they', `<p class="prob2">${md(q.ask)}</p>${example(P.eg)}${P.given ? `<p class="given">${md(P.given)}</p>` : ''}`)], right = bareLine(P.code[P.key]), lines = [right, ...P.wrong.map(w => w[0])];
  const E = M.easy, howSlow = `How slow is that? The limits are: ${esc(E.lim)}.`, easyOf = i => i ? E.no[i - 1][0] : E.way;
  const ASK = ['Before you begin: what would you ask me?', 'What’s the simplest way that always works? It may be slow.', 'So what’s better? Which pattern would you use?', 'Good. What’s the time complexity of that solution?', m.full ? 'Then write it. I’ll run the tests for you.' : 'Here’s the code, but the most important line is missing. Which one is it?', M.more];
  const said = [a => [`“${esc(M.ask[a][0])}”`, `${esc(M.ask[a][1])}${a ? ` I would have asked this first: “${esc(M.ask[0][0])}” ${esc(M.ask[0][1])}` : ''}`], null, a => [name(a), a === q.pat ? `That fits. The words are “${esc(q.hit)}”.` : `Hmm. ${name(a)} fits when ${when(a)}. Look at “${esc(q.hit)}”. Let’s go on with ${name(q.pat)}.`],
    a => [esc(M.time[a]), a ? `Not quite. It’s ${esc(M.time[0])}.` : 'Right.'], a => m.full ? [a ? 'My code passes all the tests.' : 'I’d like to stop here.', a ? 'Very nice.' : 'That’s fine. We’ll look at the solution at the end.'] : [`<code>${py(lines[a])}</code>`, a ? `Let’s test it. ${proof(P, P.wrong[a - 1])}` : 'Yes, that works.']];
  const easy1 = i => [bubble('they', `<p>${ASK[1]}</p>`), bubble('you', `<p>${esc(easyOf(i))}</p>`), bubble('they', `<p>${i ? `That doesn’t always work. ${esc(E.no[i - 1][1])} This does: ${esc(E.way)}` : 'Yes, that always works.'} ${howSlow}</p>`)];
  const easy2 = j => [bubble('you', `<p>${esc(E.costs[j])}</p>`), bubble('they', `<p>${j ? 'Not quite.' : 'Right.'} ${esc(E.cost)}. ${E.fine && !E.waste.includes('fast enough') ? 'So it would even pass. But can you do better? ' : ''}${esc(E.waste.replace('That’s fast enough. But', 'But'))}</p>`)];
  for (let i = 0; i < at; i++) { if (i === 1) { if (m.a[1]) talk.push(...easy1(m.a[1][0]), ...easy2(m.a[1][1])); continue; } const [you, they] = said[i](m.a[i]); talk.push(bubble('they', `<p>${ASK[i]}</p>`), bubble('you', `<p>${you}</p>`), bubble('they', `<p>${they}</p>`)); }
  const half = at === 1 && m.half !== undefined; if (half) talk.push(...easy1(m.half)); else talk.push(bubble('they', `<p>${esc(ASK[at])}</p>`));
  view.innerHTML = `<section>${head(`Mock interview, step ${at + 1} of 6`, STEPS[at][1], '<span id="time" class="clock" role="timer" aria-live="off"></span>', bar(6, at, i => i < at ? m.ok[i] ?? 1 : undefined))}</section><section class="talk">${talk.join('')}<div class="answer" id="answer"></div></section><section><div class="crumbs"><button class="mini2" id="quit">Stop this interview</button></div></section>`;
  // The clock only runs while you're here.
  let last = Date.now(), n = 0; const now = () => { const e = $('#time'); if (!e || S().mock !== m) return clearInterval(tick); const t = Date.now(); m.used += Math.min(t - last, 2000); last = t; if (++n % 10 === 0) save(); const ms = m.used; e.textContent = `${clock(ms)} of about ${clock(goal(m, at) * 1e3)}`; e.classList.toggle('late', ms > goal(m, at) * 1e3); }; now(); tick = setInterval(now, 500);
  const done = (a, ok) => { clearInterval(tick); m.a[at] = a; m.ok[at] = ok ? 1 : 0; m.t[at] = m.used + Math.min(Date.now() - last, 2000); m.at++; m.used = 0; delete m.half;
    if (at === 2) { learn(M.id, ok, q.pat, a); rate(q.pat, ok, 2); } if (at === 4 && ok) { if (lvl(M.id) < (m.full ? 3 : 1)) S().code[M.id] = m.full ? 3 : 1; }
    if (m.at === 6) S().mocks = [...S().mocks, { n: M.n, d: today(), full: m.full, ok: m.ok, t: m.t, six: 1 }].slice(-40);
    moved(); };
  const moved = () => { save(); mock(); if (m.at < 6) { const x = view.querySelector('.talk .say2:last-of-type'); x?.scrollIntoView({ block: 'center' }); $('h1').focus({ preventScroll: true }); } else window.scrollTo(0, 0); };
  const A = $('#answer'), list = (idx, label, f) => { A.innerHTML = `<div class="q lines" role="group" aria-label="Your answer">${idx.map(i => `<button data-i="${i}"><span>${label(i)}</span></button>`).join('')}</div>`; A.querySelectorAll('button').forEach(b => b.onclick = () => f(+b.dataset.i)); };
  if (at === 0) list(m.o.ask, i => esc(M.ask[i][0]), i => done(i, i === 0));
  if (at === 1 && !half) list(m.o.easy, i => esc(easyOf(i)), i => { m.used += Math.min(Date.now() - last, 2000); m.half = i; moved(); });
  if (half) list(m.o.slow, i => esc(E.costs[i]), i => done([m.half, i], !m.half && !i));
  if (at === 2) { A.innerHTML = `<p class="hint2">First the family, then the pattern.</p>${families()}`; openFamilies(A, k => done(k, k === q.pat)); }
  if (at === 3) list(m.o.time, i => esc(M.time[i]), i => done(i, i === 0));
  if (at === 4 && !m.full) { list(m.o.gap, i => `<code>${py(lines[i])}</code>`, i => done(i, i === 0)); A.insertAdjacentHTML('afterbegin', `<div class="panel codebox open">${pre(gapRows(P))}</div>`); }
  if (at === 4 && m.full) { const key = `mock:${M.id}`; A.innerHTML = `<p class="say">For example, ${callOf(P, P.cases[0][0])} gives <code>${esc(show(P.cases[0][1]))}</code>.</p><div id="edit"></div><div class="next"><button id="give">I’d like to stop here</button></div>`; const end = ok => { keepDraft(key, null); done(ok, ok); };
    editor($('#edit'), key, P, () => { setTimeout(() => { if ($('#give')) end(1); }, 1200); }); $('#give').onclick = () => end(0); }
  if (at === 5) list(m.o.more, i => esc(M.more3[i]), i => done(i, i === 0));
  $('#quit').onclick = () => { clearInterval(tick); S().mock = null; save(); mock(); window.scrollTo(0, 0); };
}
const families = () => `<div class="fams">${FAMILIES.map((f, i) => `<div><button class="fam" aria-expanded="false" data-f="${i}">${f}</button><div hidden></div></div>`).join('')}</div>`;
const openFamilies = (box, pick) => { box.querySelectorAll('.fam').forEach(b => b.onclick = () => { const open = b.getAttribute('aria-expanded') === 'true'; box.querySelectorAll('.fam').forEach(x => { const on = x === b && !open; x.setAttribute('aria-expanded', on); x.nextElementSibling.hidden = !on; x.nextElementSibling.innerHTML = on ? `<div class="q" role="group" aria-label="Pattern">${Object.keys(PATTERNS).filter(k => PATTERNS[k][4] === +x.dataset.f).map(k => `<button data-k="${k}"><span>${name(k)}</span></button>`).join('')}</div>` : ''; }); }); box.onclick = e => { const b = e.target.closest('[data-k]'); if (b) pick(b.dataset.k); }; };
function report(m) {
  const M = MOCK[m.k], q = Q[M.id], P = CODE[M.id], ok = m.ok.filter(Boolean).length, total = m.t.reduce((a, b) => a + b, 0), over = m.t.map((t, i) => t / 1e3 / goal(m, i)), slow = over.indexOf(Math.max(...over)), most = Math.max(...m.t);
  const RIGHT = [`“${esc(M.ask[0][0])}”`, `${esc(M.easy.way)} ${esc(M.easy.cost)}.`, name(q.pat), esc(M.time[0]), m.full ? 'The whole solution' : `<code>${py(bareLine(P.code[P.key]))}</code>`, esc(M.more3[0])];
  const bad = m.ok.findIndex(x => x === 0), advice = [`Before you begin, look for the one fact that would change your plan. Here it was: “${esc(M.ask[0][0])}”`, `Say the simplest idea that always works, even if it’s slow. Then ask: what does it do again and again? <a href="#slow">How slow may it be?</a> trains the numbers.`, `The words were “${esc(q.hit)}”. <a href="#patterns/${q.pat}">Look at ${name(q.pat)}</a>, or <a href="#spot/${q.pat}">train it with yes or no</a>.`, `Count how often each thing is touched. Here it’s ${md(P.cost)}`, `<a href="#code/${M.id}">Practice this code</a> with the gap, the order and the empty page.`, `Follow-ups test if you know why your solution works. <a href="#what">What if?</a> trains exactly that.`];
  view.innerHTML = `<section>${head(`Mock interview, LC ${q.lc[0]}`, `${ok} of ${asked(m)} steps`, ok === asked(m) ? 'That’s an offer! 🏆' : ok >= 4 ? 'A solid interview. One more round makes it better.' : 'Now you know what to train. That’s what a mock interview is for.')}</section>
  <section class="two"><div><h2>Step by step</h2><ul class="rows">${STEPS.map(([e, t], i) => m.ok[i] === null ? '' : `<li><div class="line"><span class="e">${m.ok[i] ? '✅<span class="sr">right</span>' : '🔁<span class="sr">missed</span>'}</span><span><b>${t}</b><small>${RIGHT[i]}</small><span class="bar" aria-hidden="true"><i class="${over[i] > 1 ? 'late' : ''}" style="width:${Math.max(2, m.t[i] / most * 100)}%"></i></span></span><span class="mins${over[i] > 1 ? ' late' : ''}">${clock(m.t[i])}</span></div></li>`).join('')}</ul><p class="say">${clock(total)} in total. ${over[slow] > 1 ? `The step “${STEPS[slow][1]}” took you longer than planned: ${clock(m.t[slow])} instead of ${clock(goal(m, slow) * 1e3)}.` : 'Every step was in time. 👏'}</p></div>
  <div><h2>The follow-up</h2><div class="recipe"><dl><dt>${esc(M.more)}</dt><dd>${esc(M.more3[0])}. ${esc(M.why)}</dd></dl></div><h2 style="margin-top:24px">${bad < 0 ? 'What’s next?' : 'Train this first'}</h2><p class="flat" style="margin-top:8px">${bad < 0 ? 'Try the full interview, where you write the whole solution.' : advice[bad]}</p><p class="flat">🎬 ${linkTo(q)}</p><div class="next"><button class="main" id="next">Another interview →</button><a class="btn" href="#code/${M.id}">⌨️ Practice this code</a><a class="btn" href="#ready/${M.id.split('/')[0]}">Am I ready? 📊</a></div></div></section>`;
  $('#next').onclick = () => { S().mock = null; save(); mock(); window.scrollTo(0, 0); };
}
const leave = () => { clearInterval(tick); if (S()?.mock) save(); };
addEventListener('pagehide', () => { if (S()?.mock) save(); });
return { pre, asked,
  code: path => withData(() => { const id = path.slice(0, 2).join('/'); CODE[id] ? problem(id, +path[2]) : hub(); }),
  mock: site => withData(() => mock(site)), leave, skeleton,
};
}
