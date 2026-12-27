// Fix the bug: a solution with one wrong line. Find an input that breaks it, step through the code, find the line, and repair it with real Python. app.js calls FIXIT with its helpers.
// bugs.json has the bugs: bugs.py checked that each one fails, and that the right line repairs it.
function FIXIT({ $, view, head, esc, md, mix, near, state, save, Q, linkTo, coding, log, solved }) {
const { withData, problemBox, pre, run, outcome, OFFLINE, show, callOf, gives, bareLine } = coding, py = paintCode;
const mine = () => state().bugs, kind = k => BUG_KINDS.find(x => x[0] === k), of = site => Object.keys(CODE).filter(id => id.startsWith(site + '/'));
const all = () => CHAPTERS.flatMap(c => of(c[0])), after = id => { const L = all(), at = L.indexOf(id); return [...L.slice(at + 1), ...L.slice(0, at + 1)].find(x => !mine()[x] && x !== id); }; // the next one in the list that isn't fixed yet
const mark = id => mine()[id] === 3 ? '🏆<span class="sr">broken, found and fixed alone</span>' : mine()[id] === 2 ? '💪<span class="sr">fixed alone</span>' : mine()[id] ? '🙂<span class="sr">fixed with help</span>' : FACE[Q[id].lc[3]];
const checklist = () => `<section><h2>Ten questions that find most bugs</h2><p class="lead">Every bug here belongs to one of them. Ask them about your own code, too.</p><ul class="kinds">${BUG_KINDS.map(([, e, t, ask]) => `<li><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${md(ask)}</small></span></li>`).join('')}</ul></section>`;

function hub() {
  const L = all(), n = L.filter(id => mine()[id]).length, alone = L.filter(id => mine()[id] > 1).length, next = L.find(id => !mine()[id]);
  view.innerHTML = `<section>${head('Drills', 'Fix the bug', n ? `${n} of ${L.length} fixed, and ${alone} without help` : 'Your first version often has a bug. How fast do you find it?')}
  <ol class="rows steps5">${[['🧪', 'Break it', 'This solution has one wrong line. Find an input that gives a wrong result.'], ['👣', 'Follow it', 'Step through the code, and watch the variables. Where does the first wrong value appear?'], ['👆', 'Find the line', 'Tap the line that’s wrong.'], ['🔧', 'Repair it', 'Change that line, and run the tests with real Python.']].map(([e, t, d]) => `<li><div class="line"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${d}</small></span></div></li>`).join('')}</ol>
  <div class="next">${next ? `<a class="go" href="#bug/${next}">${n ? 'Go on' : 'Start'} with ${esc(Q[next].lc[1])} →</a>` : '<p>You’ve fixed all of them. Wow! 🎉</p>'}<button id="dice">Surprise me 🎲</button><a class="btn" href="#drills">All drills</a></div></section>
  ${checklist()}
  <section><h2>Chapter by chapter</h2><ul class="rows">${CHAPTERS.map(([s, t, e]) => { const ids = of(s), k = ids.filter(id => mine()[id]).length; return `<li><a class="line" href="#bug/${s}"><span class="e" aria-hidden="true">${e}</span><span>${esc(t)}</span><em class="count">${k} of ${ids.length}</em><span class="to" aria-hidden="true">→</span></a></li>`; }).join('')}</ul></section>`;
  $('#dice').onclick = () => { const open = L.filter(id => !mine()[id]); location.hash = `bug/${mix(open.length ? open : L)[0]}`; };
}
function chapter(site) {
  const [, t, e] = CHAPTERS.find(c => c[0] === site), ids = of(site), n = ids.filter(id => mine()[id]).length;
  view.innerHTML = `<section>${head('Fix the bug', `${e} ${esc(t)}`, `${n} of ${ids.length} fixed`)}</section>
  <section><ul class="rows">${ids.map(id => `<li><a class="line" href="#bug/${id}"><span class="e">${mark(id)}</span><span>${Q[id].lc[0]}. ${esc(Q[id].lc[1])}</span><span class="to" aria-hidden="true">→</span></a></li>`).join('')}</ul><div class="next"><a class="btn" href="#bug">← All chapters</a></div></section>`;
}

function problem(id) {
  const P = CODE[id], q = Q[id], B = BUGS[P.n], [, face, title, ask] = kind(B.kind), right = P.code[B.at], space = right.match(/^ */)[0], code = P.code.map((l, i) => i === B.at ? space + B.line : l), bad = code.join('\n'), ruled = new Set();
  const part = P.parts.find(p => p[0] <= B.at && B.at <= p[1]), told = `<p class="verdict mid">${face} ${title}</p><p class="flat">${md(ask)}</p>`, site = id.split('/')[0];
  let hints = 0, on = -1, peek = false, own = false, I = null; // I: the input that shows the bug, own: you found it
  view.innerHTML = `<section>${head(`Fix the bug, LC ${q.lc[0]}`, esc(q.lc[1]), 'Break it, find the wrong line, and repair it.')}</section>
  <section class="two codetwo hunting" id="hunting"><div class="given2">${problemBox(P, q)}</div>
  <div class="hunt"><div class="codehead"><h2 id="ask2" tabindex="-1">This code has a bug</h2><span id="stepbar"></span></div><div class="panel codebox open" id="code"></div><div id="walk"></div><div id="why" aria-live="polite"></div><div id="fix"></div><div class="next" id="more"></div></div>
  <div id="fail"></div></section>
  <section id="go"></section><section><div class="crumbs"><a href="#bug/${site}">← ${CHAPTERS.find(c => c[0] === site)[2]} All bugs of this chapter</a><a href="../${id.replace('/', '/#')}">🎬 Watch the animation</a></div></section>`;
  const box = $('#code'), why = $('#why'), F = $('#fail'), say = (cls, t, html) => { why.innerHTML = `<div class="recipe"><p class="verdict ${cls}">${t}</p>${html}</div>`; };
  const wait = el => s => { if (el.isConnected) el.innerHTML = `<p class="say">⏳ ${s}</p>`; }, lost = x => x.broken ? OFFLINE : '<div class="recipe"><p class="verdict no">That took too long.</p><p class="flat">Try a smaller input.</p></div>';

  // ---------- first: find an input where it fails ----------
  const label = m => P.n === 141 && m === 'pos' ? 'The last node points back to place … (or None)' : `<code>${m}</code>`;
  function breakIt() {
    box.innerHTML = pre(code, 'The code with the bug'); let misses = 0; const tried = [];
    F.innerHTML = `<h2 id="ask1" tabindex="-1">First, break it 🧪</h2><p class="lead">Change the input until the result is wrong.</p><div class="fields panel">${B.names.map((m, i) => `<label>${label(m)}<textarea data-in="${i}" rows="1" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></label>`).join('')}${B.calls ? `<label>The calls, one in each line<textarea data-in="${B.names.length}" data-calls rows="4" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></label><p class="flat">You can use ${B.calls.map(c => `<code>${esc(c)}</code>`).join(', ')}.</p>` : ''}</div>
    <div class="next"><button class="main" id="try">Try it ▶</button><button id="tip">Give me a hint 💭</button><button id="shown">Show me the input 👀</button></div><div id="hinted" aria-live="polite"></div><div id="out" aria-live="polite"></div>`;
    const T = [...F.querySelectorAll('textarea')], out = $('#out'), fit = t => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 3}px`; };
    T.forEach((t, i) => { t.value = B.try[i]; fit(t); t.oninput = () => fit(t); t.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && !('calls' in t.dataset)) { e.preventDefault(); $('#try').click(); } }; });
    $('#tip').onclick = () => { hints = 1; $('#hinted').innerHTML = `<div class="recipe">${told}</div>`; $('#tip').remove(); near($('#hinted')); };
    $('#shown').onclick = () => broken({ args: B.in, want: B.want, got: B.got, seed: B.seed || 1 }, false);
    $('#try').onclick = async () => {
      const b = $('#try'); if (b.disabled) return; b.disabled = true; const x = await coding.job('attempt', { n: P.n, name: P.name, good: P.code.join('\n'), bad, names: B.names, fields: T.map(t => t.value) }, wait(out)); if (!out.isConnected) return; b.disabled = false;
      if (x.broken || x.crash) { out.innerHTML = lost(x); return near(out); }
      if (x.no) { out.innerHTML = `<div class="recipe"><p class="verdict mid">That input doesn’t count.</p><p class="flat">${md(x.no)}</p></div>`; return near(out); }
      if (x.hit) return broken(x, true);
      const old = tried.includes(x.args), was = tried.filter(a => a !== x.args).slice(-4); if (!old) { tried.push(x.args); misses++; }
      out.innerHTML = `<div class="recipe"><p class="verdict mid">${old ? 'You’ve already tried that one.' : 'Still right.'}</p><p class="flat">With ${P.ops ? 'the calls ' : ''}${callOf(P, x.args)}, ${gives(x.got)}, and that’s correct. ${misses < 3 ? 'Think of special inputs: very small ones, equal ones, or the last one in a row.' : hints ? 'Look at each line: which input would make it go wrong?' : 'A hint may help.'}</p>${was.length ? `<p class="flat tried">Already tried: ${was.map(a => `<code>${esc(a)}</code>`).join(' ')}</p>` : ''}</div>`; near(out);
    };
  }
  function broken(x, by) {
    I = { ...x, in: x.args }; own = by; $('#hunting').classList.add('broke');
    F.innerHTML = `<div class="recipe panel howto">${by ? '<p class="verdict" id="ask1" tabindex="-1">You broke it! 💥</p>' : ''}<dl><dt>Here it goes wrong</dt><dd>With ${P.ops ? 'the calls ' : ''}${callOf(P, I.in)}, ${gives(I.got).replace(/([^?.])$/, '$1.')}</dd><dt>It should be</dt><dd><code>${esc(show(I.want))}</code></dd></dl></div>`;
    $('#ask2').textContent = 'Tap the wrong line'; $('#stepbar').innerHTML = '<button id="step">Step through it 👣</button>'; $('#step').onclick = walk; draw(); more();
    if (hints) why.innerHTML = `<div class="recipe">${told}</div>`; (by ? $('#ask1') : $('#ask2')).focus({ preventScroll: true }); F.scrollIntoView({ block: innerWidth < 861 ? 'start' : 'nearest', behavior: 'instant' });
  }

  // ---------- then: go through the code, one step at a time ----------
  let W = null; // the recording, and where you are in it
  async function walk() {
    const X = $('#walk'), b = $('#step'); if (b.disabled) return; b.disabled = true; near(X);
    const r = await coding.job('watch', { n: P.n, name: P.name, bad, args: I.in, seed: I.seed || 1 }, wait(X)); if (!X.isConnected || !$('#step')) return; b.disabled = false; if (r.broken || r.crash) { X.innerHTML = lost(r); return near(X); }
    W = { ...r, at: 0, done: new Set() }; b.hidden = true; const n = W.steps.length;
    X.innerHTML = `<div class="panel walk"><div class="moves"><button id="prev" aria-label="One step back">◀</button><button class="main" id="fwd">Step ▶</button><input type="range" id="where" min="0" max="${n}" value="0" aria-label="Step"><button class="mini2" id="off">Close</button></div><div id="now" aria-live="polite"></div><div id="vars"></div></div>`;
    $('#prev').onclick = () => to(W.at - 1); $('#fwd').onclick = () => to(W.at + 1); $('#where').oninput = e => to(+e.target.value); $('#off').onclick = () => { off(); $('#step').focus({ preventScroll: true }); };
    box.classList.add('low'); to(0); $('#fwd').focus({ preventScroll: true }); box.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  const off = () => { W = null; $('#walk').innerHTML = ''; box.classList.remove('low'); box.querySelectorAll('.runs').forEach(r => r.classList.remove('runs')); if ($('#step')) $('#step').hidden = false; };
  const lines = s => s.e ? `Lines ${s.l + 1} to ${s.e + 1}` : `Line ${s.l + 1}`;
  function light() { // the line that runs next, always visible in its box
    if (!W) return; const s = W.steps[Math.min(W.at, W.steps.length - 1)], over = W.at === W.steps.length, rows = [...box.querySelectorAll('pre>div')];
    rows.forEach((r, i) => r.classList.toggle('runs', i >= s.l && i <= (s.e ?? s.l) && !(over && !W.got?.error)));
    const c = box.getBoundingClientRect(), a = rows[s.l].getBoundingClientRect().top - c.top, z = rows[s.e ?? s.l].getBoundingClientRect().bottom - c.bottom; if (a < 30) box.scrollTop += a - 60; else if (z > -30) box.scrollTop += Math.min(z + 60, a - 10);
  }
  function to(k, note = '') {
    const L = W.steps, n = L.length; W.at = Math.max(0, Math.min(n, k)); const over = W.at === n, s = L[Math.min(W.at, n - 1)], f = W.frames[s.f], fn = `<code class="call">${esc(f[0])}(${esc(f[1].map(x => x.length > 26 ? x.slice(0, 24) + '…' : x).join(', '))})</code>`; let deep = 0; for (let u = s.f; W.frames[u]?.[2] >= 0; u = W.frames[u][2]) deep++;
    $('#where').value = W.at; $('#where').setAttribute('aria-valuetext', over ? 'The end' : `Step ${W.at + 1} of ${n}`); $('#prev').disabled = !W.at; $('#fwd').disabled = over; light();
    // The variables: what the step before has changed is marked.
    let old = null, before = {}; for (let i = Math.min(W.at, n) - 1; i >= 0; i--) if (L[i].f === s.f) { old = L[i].v; before = L[i].t; break; }
    if (over) { old = s.v; before = s.t; } const drawn = Object.entries(W.kinds).filter(([k]) => s.t[k] && s.t[k].length < 13), V = Object.entries(s.v).filter(([k]) => !drawn.some(d => d[0] === k)), short = x => x !== undefined && x.length < 14 && !x.includes('\n'); const nu = V.filter(([k, x]) => old && old[k] !== x), say2 = note || !nu.length || over ? '' : `<p class="flat did">${nu.filter(([, x]) => x.length < 40 && !x.includes('\n')).slice(-2).map(([k, x]) => `<code>${esc(k)}</code> is <code>${esc(x)}</code> now.`).join(' ')}</p>`;
    const q = !over && s.q && !W.done.has(W.at) ? s.q : null;
    $('#now').innerHTML = `${note}${say2}<p class="flat step"><small>${over ? '' : `Step ${W.at + 1} of ${n}`}</small>${over ? W.more ? `Those were the first ${n} steps. ${W.got?.error === 'slow' || W.got?.error === 'RecursionError' ? 'And it goes on like this forever.' : 'A smaller input is easier to follow.'}` : W.got?.error ? `<b>Here it stops:</b> ${gives(W.got).replace(/([^?.])$/, '$1.')}` : `<b>The end.</b> ${gives(W.got).replace(/^y/, 'Y')}, but it should be <code>${esc(show(I.want))}</code>.` : 'r' in s ? `${fn} ${s.r === 'None' ? 'is done.' : `gives back <code>${esc(s.r)}</code>.`}` : `<b>${lines(s)}</b> ${s.e ? 'run' : 'runs'} next.`}</p>${q ? `<div class="ask3"><p class="flat">${q.v ? `What will <code>${esc(q.v)}</code> be after ${s.e ? 'them' : 'it'}?` : 'Is this condition true now?'}</p><div class="pick">${(q.v ? q.o : ['Yes', 'No']).map((o, i) => `<button data-o="${i}">${o}</button>`).join('')}</div></div>` : ''}`;
    $('#now').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const said = q.v ? q.o[b.dataset.o] : +!+b.dataset.o, truth = q.v ? q.a : q.c, ok = said === truth, was = W.at; W.done.add(was); to(was + 1, `<p class="flat told ${ok ? 'yes' : 'no'}">${ok ? '✓ Right.' : '✗ Not quite.'} ${q.v ? `<code>${esc(q.v)}</code> is ${esc(q.a)} now.` : `In line ${s.l + 1}, the condition was ${q.c ? 'true' : 'false'}.`}</p>`); $(`#${$('#fwd').disabled ? 'prev' : 'fwd'}`).focus({ preventScroll: true }); });
    $('#vars').innerHTML = `<p class="kick">Inside ${fn}${deep ? `, ${deep + 1} calls deep` : ''}</p>${V.length ? `<dl>${V.map(([k, x]) => { const nu = old && old[k] !== x; return `<div${nu ? ' class="new"' : ''}><dt>${esc(k)}</dt><dd>${nu && s.t[k] && before[k] && !x.includes('\n') ? marked(before[k], s.t[k], x) : `${nu && short(old[k]) && short(x) ? `<s>${esc(old[k])}</s> → ` : ''}${esc(x)}`}${nu ? '<span class="sr"> (changed)</span>' : ''}</dd></div>`; }).join('')}</dl>` : drawn.length ? '' : '<p class="flat">No variables yet.</p>'}${drawn.map(([k, kind]) => SHAPES.one(kind, k, old && (before[k] || []), s.t[k])).join('')}`;
  }
  // A list, a dictionary or a set: the new entries are bold, and the ones that just left are crossed out.
  function marked(a, b, x) {
    const two = Array.isArray(a[0] || b[0]), at = i => two ? b.find(y => y[0] === a[i][0]) : b[i], hit = y => `<ins>${y}</ins>`, off = y => `<s>${y}</s>`, out = [];
    if (two) { for (const [k, v] of b) { const w = a.find(y => y[0] === k); out.push(!w ? hit(`${esc(k)}: ${esc(v)}`) : w[1] === v ? `${esc(k)}: ${esc(v)}` : `${esc(k)}: ${off(esc(w[1]))} → ${hit(esc(v))}`); } a.forEach((y, i) => { if (!at(i)) out.push(off(`${esc(y[0])}: ${esc(y[1])}`)); }); }
    else if (x[0] === '[' && a.length === b.length) b.forEach((y, i) => out.push(a[i] === y ? esc(y) : `${off(esc(a[i]))} → ${hit(esc(y))}`));
    else if (x[0] === '[') { let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++; out.push(...b.slice(0, i).map(esc), ...a.slice(i, a.length - j).map(y => off(esc(y))), ...b.slice(i, b.length - j).map(y => hit(esc(y))), ...b.slice(b.length - j).map(esc)); }
    else { b.forEach(y => out.push(a.includes(y) ? esc(y) : hit(esc(y)))); a.forEach(y => { if (!b.includes(y)) out.push(off(esc(y))); }); }
    const [p, q] = x[0] === '[' ? '[]' : '{}'; return p + out.join(', ') + q;
  }

  // ---------- which line is it? ----------
  function draw() {
    box.innerHTML = pre(code.map((l, i) => ruled.has(i) ? { c: 'cleared', html: py(l) } : l), 'The code. Choose the wrong line.');
    const rows = [...box.querySelectorAll('pre>div')], pick = i => { on = on === i ? -1 : i; box.querySelector('.tell')?.remove(); rows.forEach((r, k) => { if (r.hasAttribute('role')) r.setAttribute('aria-pressed', k === on); }); if (on < 0) return;
      const t = document.createElement('span'); t.className = 'tell'; t.innerHTML = '<button>This line is wrong 🐛</button>'; rows[i].after(t); t.firstChild.onclick = () => sure(i); if (W) return near(t); const r = t.getBoundingClientRect(), low = innerHeight - (innerWidth < 900 ? 84 : 12); if (r.bottom > low) scrollBy({ top: r.bottom - low, behavior: 'instant' }); };
    rows.forEach((r, i) => { if (ruled.has(i)) return; r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', 'false'); r.setAttribute('aria-label', `Line ${i + 1}: ${code[i].trim()}`); r.onclick = () => pick(i); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on === i ? sure(i) : pick(i); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const step = e.key === 'ArrowDown' ? 1 : -1; let k = i + step; while (ruled.has(k)) k += step; rows[k]?.focus(); } }; });
    light();
  }
  const HINTS = ['Give me a hint 💭', 'Next hint: what goes wrong 💡', 'Show me the line 👀'];
  const more = () => { $('#more').innerHTML = `<button id="hint">${HINTS[hints]}</button>`; $('#hint').onclick = () => { hints++;
    if (hints === 1) why.innerHTML = `<div class="recipe">${told}</div>`; else if (hints === 2) say('mid', '💡 What goes wrong', `<p class="flat">${md(B.why)}</p>`); else return found(true);
    more(); near(why); $('#hint').focus({ preventScroll: true }); }; };
  function sure(i) {
    if (i === B.at) return found(false);
    ruled.add(i); on = -1; draw(); const close = part && i >= part[0] && i <= part[1];
    say('no', close ? 'Very close!' : `Line ${i + 1} is fine.`, `<p class="flat">${close ? 'That’s the right place, but the mistake is in the line next to it.' : ruled.size === 1 ? 'Step through the code 👣, and look at the variables. Which one is wrong first?' : ruled.size < 4 ? 'Where does the first wrong value appear? The bug is there, or just before it.' : 'Don’t guess. Take a hint, and then look again.'}</p>`);
    near(why); box.querySelector('[role=button]')?.focus({ preventScroll: true });
  }
  const paint = (line, cls) => { box.innerHTML = pre(code.map((l, i) => i === B.at ? { c: cls, html: py(space + line) } : l)); };

  // ---------- and at last: repair it ----------
  const cases = () => [[I.in, I.want], ...[[B.in, B.want], ...P.cases].filter(c => c[0] !== I.in)].filter((c, i, L) => L.findIndex(x => x[0] === c[0]) === i);
  function found(shown) {
    off(); $('#stepbar').innerHTML = ''; paint(B.line, 'bad'); $('#ask2').textContent = shown ? 'It’s this line' : 'You’ve found it! Now repair it'; $('#more').innerHTML = '';
    if (hints < 2 && !shown) say('', '✓ That’s the line.', '<p class="flat">What should it say?</p>'); else say('mid', '💡 What goes wrong', `<p class="flat">${md(B.why)}</p>`);
    $('#fix').innerHTML = `<div class="panel editor"><header><label for="line">Line ${B.at + 1}</label><button class="mini2" id="back">Undo</button></header><textarea id="line" rows="2" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div><div class="next"><button class="main" id="run">▶ Run the tests</button><button id="peek">Show the right line 📖</button></div><div id="result" aria-live="polite"></div>`;
    const t = $('#line'), R = $('#result'), bug = { ...P, cases: cases() }; t.value = B.line; $('#back').onclick = () => { t.value = B.line; paint(B.line, 'bad'); t.focus(); };
    t.oninput = () => { if (t.value.includes('\n')) t.value = t.value.replace(/\s*\n\s*/g, ' '); paint(t.value.trim() || 'pass', 'bad'); };
    t.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('#run').click(); } };
    $('#peek').onclick = () => { peek = true; $('#peek').remove(); R.innerHTML = `<div class="recipe"><p class="verdict mid">📖 The right line</p><p class="flat"><code>${py(right.trim())}</code></p><p class="flat" style="margin-top:8px">Type it above, and run the tests. Then you’ll remember it better.</p></div>`; near(R); };
    $('#run').onclick = async () => {
      const b = $('#run'), line = t.value.trim() || 'pass'; if (b.disabled) return;
      if (line === B.line) { R.innerHTML = '<p class="say">That’s still the old line. Change it first. ✏️</p>'; return; }
      b.disabled = true; const text = code.map((l, i) => i === B.at ? space + line : l).join('\n'), res = await run(bug, text, wait(R)); if (!R.isConnected) return; b.disabled = false;
      if (res.broken) { R.innerHTML = OFFLINE; return; }
      const [ok, , html] = outcome(bug, res, text, ''); if (!ok) { R.innerHTML = html; return near(R); }
      done(line, bug.cases.length);
    };
    if (matchMedia('(pointer:fine)').matches) { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); } else $('#ask2').focus({ preventScroll: true });
    near($('#fix'));
  }
  function done(line, n) {
    const alone = !peek && !hints && ruled.size < 2, next = after(id), ours = bareLine(right); paint(line, 'fine');
    if (!peek) mine()[id] = Math.max(mine()[id] || 0, alone ? own ? 3 : 2 : 1); if (alone) solved(`bug:${id}`); else log(`bug:${id}`, { m: ruled.size, h: hints, p: +peek, k: B.kind }); save();
    $('#ask2').textContent = 'Fixed!'; $('#fix').innerHTML = '';
    why.innerHTML = `<div class="recipe"><p class="verdict">✓ All ${n} tests pass${alone ? own ? '. You broke it, found it and fixed it alone! 🏆' : ', and you did it alone! 💪' : '!'}</p><dl><dt>What was wrong</dt><dd>${md(B.why)}</dd><dt>The kind of bug</dt><dd>${face} <b>${title}.</b> ${md(ask)}</dd>${own && I.in !== B.in ? `<dt>Our input</dt><dd>${callOf(P, B.in)}</dd>` : ''}${bareLine(line).replace(/\s/g, '') === ours.replace(/\s/g, '') ? '' : `<dt>Our line</dt><dd><code>${py(ours)}</code></dd>`}<dt>See how it works</dt><dd>${linkTo(q)}</dd></dl></div>`;
    $('#go').innerHTML = `<div class="next">${next ? `<a class="go" id="next" href="#bug/${next}">Next: ${esc(Q[next].lc[1])} →</a>` : '<a class="go" id="next" href="#bug">All of them are fixed! 🎉</a>'}<button id="again">Once more</button><a class="btn" href="#bug">All bugs</a></div>${peek ? '<p class="say">You looked at the right line, so this one doesn’t count yet.</p>' : alone && !own ? '<p class="say">Next time, find the input yourself. Then you get the 🏆.</p>' : ''}`;
    $('#again').onclick = () => { problem(id); scrollTo({ top: 0, behavior: 'instant' }); }; $('#next').focus({ preventScroll: true }); near($('#go')); near(why);
  }
  breakIt();
}
return { open: path => withData(() => { const id = path.slice(0, 2).join('/'); CODE[id] ? problem(id) : CHAPTERS.some(c => c[0] === path[0]) ? chapter(path[0]) : hub(); }), state: () => { const n = Object.keys(mine()).length; return n ? `${n} of 150 fixed` : 'Not tried yet'; } };
}
