// “Say it”: explain a pattern out loud in about half a minute, and compare it with a good answer. The answers are in say.txt. app.js calls SAY with its helpers.
// Saved as say: { pattern: [how many of the three parts you said, the day] }. What you say or write stays on this page, and is never saved.
function SAY({ $, view, head, esc, md, name, today, state, save, linkTo, Q }) {
const PARTS = [['The idea', 'I walk through … and keep …'], ['Why it works', 'This works because …'], ['How fast it is', 'That’s O(…), because …']], GOAL = 40;
// The most common patterns come first.
const often = k => QUESTIONS.filter(q => q.pat === k && q.nc).length, KEYS = Object.keys(SAYS).sort((a, b) => often(b) - often(a)), of = k => state().say[k];
let tick, now = null; // now: the answer that you're giving. k: the pattern, ms: how long you've talked, text: what you wrote.
const voice = window.speechSynthesis, quiet = () => voice?.cancel(), clock = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')}`;
const leave = () => { clearInterval(tick); quiet(); now = null; };
// First what you missed on an earlier day, then something new, then what you missed today, then the oldest one.
const next = not => { const rank = k => { const s = of(k); return !s ? 1 : s[0] < 3 ? s[1] < today() ? 0 : 2 : 3; }; return KEYS.filter(k => k !== not).sort((a, b) => rank(a) - rank(b) || (of(a)?.[1] || 0) - (of(b)?.[1] || 0) || KEYS.indexOf(a) - KEYS.indexOf(b))[0]; };
const count = () => KEYS.filter(k => of(k)?.[0] === 3).length, stateText = () => { const n = count(); return n ? `${n} of ${KEYS.length} explained` : 'Not tried yet'; };
// For the voice: O(n · 2ⁿ) is “O of n times 2 to the n”.
const spoken = s => s.replace(/O\(/g, 'O of (').replace(/ · /g, ' times ').replace(/ⁿ/g, ' to the n').replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/[()]/g, '');

function list() {
  const k = next();
  view.innerHTML = `<section>${head('Drill', 'Say it like in an interview', count() ? stateText() : 'If you can explain it, you’ve understood it.')}<div class="next"><a class="go" href="#say/${k}">${count() ? 'Go on' : 'Start'} with ${esc(Q[SAYS[k][0]].lc[1])} →</a><a class="btn" href="#drills">All drills</a></div></section>
  <section><h2>A good answer has three parts</h2><ul class="cues">${PARTS.map(([t, s]) => `<li><b>${t}:</b> “${s}”</li>`).join('')}</ul></section>
  <section><h2>One problem for each pattern</h2><ul class="rows sayrows">${KEYS.map(k => { const s = of(k), q = Q[SAYS[k][0]]; return `<li><a class="line" href="#say/${k}"><span class="e">${s ? s[0] === 3 ? '💪<span class="sr">explained</span>' : '🔁<span class="sr">not complete yet</span>' : '🗣️'}</span><span>${esc(q.lc[1])}<small>${name(k)}</small></span>${s && s[0] < 3 ? `<em>${s[0]} of 3 parts</em>` : ''}</a></li>`; }).join('')}</ul></section>`;
}
function ask(k) {
  leave(); now = { k, ms: 0, text: '' }; const me = now, q = Q[SAYS[k][0]];
  view.innerHTML = `<section>${head(`Say it: ${name(k)}`, `How would you solve ${esc(q.lc[1])}?`, 'Explain it out loud, as if somebody were listening.')}</section>
  <section class="two"><div><div class="panel ask"><p class="prob2">${FACE[q.lc[3]]} ${md(q.ask)}</p></div><div class="talk"><p><b id="clock" role="timer">0:00</b> of about ${clock(GOAL * 1e3)}</p><span class="meter" aria-hidden="true"><i style="width:0%"></i></span></div>
    <div class="next"><button class="main" id="next">Start talking 🎙️</button><button id="peek">Show a good answer</button></div>
    <label class="my">You can’t talk right now? Then write it down.<textarea rows="4" maxlength="1500"></textarea></label></div>
  <div class="recipe"><h2>Say these three things</h2><dl>${PARTS.map(([t, s]) => `<dt>${t}</dt><dd>“${s}”</dd>`).join('')}</dl></div></section>`;
  const b = $('#next'), area = view.querySelector('textarea'), done = () => { me.text = area.value.trim(); answer(me); };
  area.oninput = () => { if (!me.on) b.textContent = area.value.trim() ? 'I’m done. Compare →' : 'Start talking 🎙️'; };
  $('#peek').onclick = done;
  b.onclick = () => { if (me.on || area.value.trim()) return done();
    me.on = 1; b.textContent = 'I’m done. Compare →'; const t0 = Date.now(), run = () => { if (now !== me || !$('#clock')) return clearInterval(tick); me.ms = Date.now() - t0; $('#clock').textContent = clock(me.ms); view.querySelector('.talk i').style.width = `${Math.min(100, me.ms / GOAL / 10)}%`; view.querySelector('.talk').classList.toggle('late', me.ms > GOAL * 1500); }; tick = setInterval(run, 250); };
}
function answer(me) {
  clearInterval(tick); const { k, ms, text } = me, [id, ...told] = SAYS[k], q = Q[id], tried = ms > 0 || text, s = ms / 1e3, keep = n => { state().say[k] = [n, today()]; save(); }; if (tried && !of(k)) keep(0);
  const time = !ms ? '' : s < 15 ? 'That was short. Did you say why it works?' : s <= GOAL * 1.5 ? 'That’s a good length.' : 'That was a bit long. Begin with the idea, and stop after the speed.';
  view.innerHTML = `<section>${head(`Say it: ${name(k)}`, 'A good answer', ms ? `You talked for ${Math.max(1, Math.round(s))} ${Math.round(s) > 1 ? 'seconds' : 'second'}. ${time}` : `${esc(q.lc[1])}, in about half a minute`)}</section>
  <section class="narrow">${text ? `<div class="recipe mine"><dl><dt>What you wrote</dt><dd>${esc(text)}</dd></dl></div>` : ''}<p class="lead">${tried ? 'Your words can be different. Tick what you said, too.' : 'Read it once, and then try it in your own words.'}</p>
    <div class="ticks told" ${tried ? 'role="group" aria-label="What did you say?"' : ''}>${told.map((t, i) => tried ? `<label class="panel"><input type="checkbox"><span><b>${PARTS[i][0]}</b><small>${md(t)}</small></span></label>` : `<div class="panel"><b>${PARTS[i][0]}</b><small>${md(t)}</small></div>`).join('')}</div>
    <p class="say" id="mark" aria-live="polite">${tried ? '' : 'Reading it doesn’t count yet.'}</p>
    <div class="next">${tried ? `<a class="go" id="next" href="#say/${next(k)}">Next one →</a><button id="retry">Try again</button>` : '<button class="main" id="retry">Now you 🎙️</button>'}${voice ? '<button id="listen" aria-pressed="false">Listen 🔊</button>' : ''}<a class="btn" href="#say">All of them</a></div><p class="flat" style="margin-top:14px">🎬 ${linkTo(q)}</p></section>`;
  const boxes = [...view.querySelectorAll('.told input')], mark = e => { const n = boxes.filter(b => b.checked).length; if (e) keep(n); $('#mark').textContent = n === 3 ? 'All three parts. That’s an answer they’ll remember! 💪' : n ? `${n} of 3 parts. This one will come back.` : 'Which of the three parts did you say?'; $('#next').href = `#say/${next(k)}`; };
  boxes.forEach(b => b.onchange = mark); if (tried) mark();
  $('#retry').onclick = () => { ask(k); top(); };
  const L = $('#listen'), end = () => { if (L.isConnected) { L.setAttribute('aria-pressed', 'false'); L.textContent = 'Listen 🔊'; } };
  if (L) L.onclick = () => { if (L.getAttribute('aria-pressed') === 'true') { quiet(); return end(); } quiet(); const u = new SpeechSynthesisUtterance(told.map(spoken).join(' ')); u.lang = 'en-US'; u.rate = .95; u.onend = u.onerror = end; L.setAttribute('aria-pressed', 'true'); L.textContent = 'Stop ⏹️'; voice.speak(u); };
  top();
}
const top = () => { scrollTo({ top: 0, behavior: 'instant' }); $('h1').focus({ preventScroll: true }); };
addEventListener('pagehide', quiet);
return { open: k => { if (SAYS[k]) ask(k); else { leave(); list(); } }, leave, state: stateText };
}
