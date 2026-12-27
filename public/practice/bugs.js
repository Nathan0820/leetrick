// Fix the bug: a solution with one wrong line. Find it, and then repair it with real Python. app.js calls FIXIT with its helpers.
// bugs.json has the bugs: bugs.py checked that each one fails, and that the right line repairs it.
function FIXIT({ $, view, head, esc, md, mix, near, state, save, Q, linkTo, coding, log, solved }) {
const { withData, problemBox, pre, run, outcome, OFFLINE, show, callOf, gives, bareLine } = coding, py = paintCode;
const mine = () => state().bugs, kind = k => BUG_KINDS.find(x => x[0] === k), of = site => Object.keys(CODE).filter(id => id.startsWith(site + '/'));
const all = () => CHAPTERS.flatMap(c => of(c[0])), after = id => { const L = all(), at = L.indexOf(id); return [...L.slice(at + 1), ...L.slice(0, at + 1)].find(x => !mine()[x] && x !== id); }; // the next one in the list that isn't fixed yet
const mark = id => mine()[id] === 2 ? '💪<span class="sr">fixed alone</span>' : mine()[id] ? '🙂<span class="sr">fixed with help</span>' : FACE[Q[id].lc[3]];
const checklist = () => `<section><h2>Ten questions that find most bugs</h2><p class="lead">Every bug here belongs to one of them. Ask them about your own code, too.</p><ul class="kinds">${BUG_KINDS.map(([, e, t, ask]) => `<li><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${md(ask)}</small></span></li>`).join('')}</ul></section>`;

function hub() {
  const L = all(), n = L.filter(id => mine()[id]).length, alone = L.filter(id => mine()[id] === 2).length, next = L.find(id => !mine()[id]);
  view.innerHTML = `<section>${head('Drills', 'Fix the bug', n ? `${n} of ${L.length} fixed, and ${alone} without help` : 'Your first version often has a bug. How fast do you find it?')}
  <ol class="rows steps5">${[['👀', 'Read', 'You see a solution, and an input where it goes wrong.'], ['👆', 'Find the line', 'One line is wrong. Follow the input through the code until something isn’t what it should be.'], ['🔧', 'Repair it', 'Change that line, and run the tests with real Python.']].map(([e, t, d]) => `<li><div class="line"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${d}</small></span></div></li>`).join('')}</ol>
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
  const P = CODE[id], q = Q[id], B = BUGS[P.n], [, face, title, ask] = kind(B.kind), right = P.code[B.at], space = right.match(/^ */)[0], code = P.code.map((l, i) => i === B.at ? space + B.line : l), ruled = new Set();
  const cases = [[B.in, B.want], ...P.cases.filter(c => c[0] !== B.in)], bug = { ...P, cases }, part = P.parts.find(p => p[0] <= B.at && B.at <= p[1]);
  let hints = 0, on = -1, peek = false;
  view.innerHTML = `<section>${head(`Fix the bug, LC ${q.lc[0]}`, esc(q.lc[1]), 'One line is wrong. Which one is it?')}</section>
  <section class="two codetwo"><div>${problemBox(P, q)}<div class="recipe panel howto"><dl><dt>Here it goes wrong</dt><dd>With ${P.ops ? 'the calls ' : ''}${callOf(P, B.in)}, ${gives(B.got).replace(/([^?])$/, '$1.')}</dd><dt>It should be</dt><dd><code>${esc(show(B.want))}</code></dd></dl></div></div>
  <div class="hunt"><h2 id="ask2" tabindex="-1">Tap the wrong line</h2><div class="panel codebox open" id="code"></div><div id="why" aria-live="polite"></div><div id="fix"></div><div class="next" id="more"></div></div></section>
  <section id="go"></section><section><div class="crumbs"><a href="#bug/${id.split('/')[0]}">← ${CHAPTERS.find(c => c[0] === id.split('/')[0])[2]} All bugs of this chapter</a><a href="../${id.replace('/', '/#')}">🎬 Watch the animation</a></div></section>`;
  const box = $('#code'), why = $('#why'), say = (cls, t, html) => { why.innerHTML = `<div class="recipe"><p class="verdict ${cls}">${t}</p>${html}</div>`; };
  function draw() {
    box.innerHTML = pre(code.map((l, i) => ruled.has(i) ? { c: 'cleared', html: py(l) } : l), 'The code. Choose the wrong line.');
    const rows = [...box.querySelectorAll('pre>div')], pick = i => { on = on === i ? -1 : i; box.querySelector('.tell')?.remove(); rows.forEach((r, k) => { r.setAttribute('aria-pressed', k === on); }); if (on < 0) return;
      const t = document.createElement('span'); t.className = 'tell'; t.innerHTML = '<button>This line is wrong 🐛</button>'; rows[i].after(t); t.firstChild.onclick = () => sure(i); const r = t.getBoundingClientRect(), low = innerHeight - (innerWidth < 900 ? 84 : 12); if (r.bottom > low) scrollBy({ top: r.bottom - low, behavior: 'instant' }); };
    rows.forEach((r, i) => { if (ruled.has(i)) return; r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', 'false'); r.setAttribute('aria-label', `Line ${i + 1}: ${code[i].trim()}`); r.onclick = () => pick(i); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on === i ? sure(i) : pick(i); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const step = e.key === 'ArrowDown' ? 1 : -1; let k = i + step; while (ruled.has(k)) k += step; rows[k]?.focus(); } }; });
  }
  const HINTS = ['Give me a hint 💭', 'Next hint: what goes wrong 💡', 'Show me the line 👀'];
  const more = () => { $('#more').innerHTML = `<button id="hint">${HINTS[hints]}</button>`; $('#hint').onclick = () => { hints++;
    if (hints === 1) say('mid', `${face} ${title}`, `<p class="flat">${md(ask)}</p>`); else if (hints === 2) say('mid', '💡 What goes wrong', `<p class="flat">${md(B.why)}</p>`); else return found(true);
    more(); near(why); $('#hint').focus({ preventScroll: true }); }; };
  function sure(i) {
    if (i === B.at) return found(false);
    ruled.add(i); on = -1; draw(); const close = part && i >= part[0] && i <= part[1];
    say('no', close ? 'Very close!' : `Line ${i + 1} is fine.`, `<p class="flat">${close ? 'That’s the right place, but the mistake is in the line next to it.' : ruled.size === 1 ? 'Take the input from the box, and go through the code line by line. What’s in each variable?' : ruled.size < 4 ? 'Where does the first wrong value appear? The bug is there, or just before it.' : 'Don’t guess. Take a hint, and then look again.'}</p>`);
    near(why); box.querySelector('[role=button]')?.focus({ preventScroll: true });
  }
  const paint = (line, cls) => { box.innerHTML = pre(code.map((l, i) => i === B.at ? { c: cls, html: py(space + line) } : l)); };
  // The second half: repair it.
  function found(shown) {
    paint(B.line, 'bad'); $('#ask2').textContent = shown ? 'It’s this line' : 'You’ve found it! Now repair it'; $('#more').innerHTML = '';
    if (hints < 2 && !shown) say('', '✓ That’s the line.', '<p class="flat">What should it say?</p>'); else say('mid', '💡 What goes wrong', `<p class="flat">${md(B.why)}</p>`);
    $('#fix').innerHTML = `<div class="panel editor"><header><label for="line">Line ${B.at + 1}</label><button class="mini2" id="back">Undo</button></header><textarea id="line" rows="2" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div><div class="next"><button class="main" id="run">▶ Run the tests</button><button id="peek">Show the right line 📖</button></div><div id="result" aria-live="polite"></div>`;
    const t = $('#line'), R = $('#result'); t.value = B.line; $('#back').onclick = () => { t.value = B.line; paint(B.line, 'bad'); t.focus(); };
    t.oninput = () => { if (t.value.includes('\n')) t.value = t.value.replace(/\s*\n\s*/g, ' '); paint(t.value.trim() || 'pass', 'bad'); };
    t.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('#run').click(); } };
    $('#peek').onclick = () => { peek = true; $('#peek').remove(); R.innerHTML = `<div class="recipe"><p class="verdict mid">📖 The right line</p><p class="flat"><code>${py(right.trim())}</code></p><p class="flat" style="margin-top:8px">Type it above, and run the tests. Then you’ll remember it better.</p></div>`; near(R); };
    $('#run').onclick = async () => {
      const b = $('#run'), line = t.value.trim() || 'pass'; if (b.disabled) return;
      if (line === B.line) { R.innerHTML = '<p class="say">That’s still the old line. Change it first. ✏️</p>'; return; }
      b.disabled = true; const text = code.map((l, i) => i === B.at ? space + line : l).join('\n'), res = await run(bug, text, s => { if (R.isConnected) R.innerHTML = `<p class="say">⏳ ${s}</p>`; }); if (!R.isConnected) return; b.disabled = false;
      if (res.broken) { R.innerHTML = OFFLINE; return; }
      const [ok, , html] = outcome(bug, res, text, ''); if (!ok) { R.innerHTML = html; return near(R); }
      done(line);
    };
    if (matchMedia('(pointer:fine)').matches) { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); } else $('#ask2').focus({ preventScroll: true });
    near($('#fix'));
  }
  function done(line) {
    const alone = !peek && !hints && ruled.size < 2, next = after(id), ours = bareLine(right); paint(line, 'fine');
    if (!peek) mine()[id] = Math.max(mine()[id] || 0, alone ? 2 : 1); if (alone) solved(`bug:${id}`); else log(`bug:${id}`, { m: ruled.size, h: hints, p: +peek, k: B.kind }); save();
    $('#ask2').textContent = 'Fixed!'; $('#fix').innerHTML = '';
    why.innerHTML = `<div class="recipe"><p class="verdict">✓ All ${cases.length} tests pass${alone ? ', and you did it alone! 💪' : '!'}</p><dl><dt>What was wrong</dt><dd>${md(B.why)}</dd><dt>The kind of bug</dt><dd>${face} <b>${title}.</b> ${md(ask)}</dd>${bareLine(line).replace(/\s/g, '') === ours.replace(/\s/g, '') ? '' : `<dt>Our line</dt><dd><code>${py(ours)}</code></dd>`}<dt>See how it works</dt><dd>${linkTo(q)}</dd></dl></div>`;
    $('#go').innerHTML = `<div class="next">${next ? `<a class="go" id="next" href="#bug/${next}">Next: ${esc(Q[next].lc[1])} →</a>` : '<a class="go" id="next" href="#bug">All of them are fixed! 🎉</a>'}<button id="again">Once more</button><a class="btn" href="#bug">All bugs</a></div>${peek ? '<p class="say">You looked at the right line, so this one doesn’t count yet.</p>' : ''}`;
    $('#again').onclick = () => { problem(id); scrollTo({ top: 0, behavior: 'instant' }); }; $('#next').focus({ preventScroll: true }); near($('#go')); near(why);
  }
  draw(); more();
}
return { open: path => withData(() => { const id = path.slice(0, 2).join('/'); CODE[id] ? problem(id) : CHAPTERS.some(c => c[0] === path[0]) ? chapter(path[0]) : hub(); }), state: () => { const n = Object.keys(mine()).length; return n ? `${n} of 150 fixed` : 'Not tried yet'; } };
}
