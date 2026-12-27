// Old tricks come back: "What was the clue?" and "Which line does the trick?". app.js calls RECALL with its helpers.
// dueTricks() in book.js knows which ones are due. state().old has { b: how often you knew it, d: the day it comes back } for each of them.
function RECALL({ $, view, head, esc, md, mix, near, today, state, save, linkTo, page, pre, again, log, solved }) {
const LATER = [7, 21, 60], MOST = 2; // after 3 days the first time, then after 7, 21 and 60 more. At most two a day.
let waiting; // old.js has the clues and the code of all the tricks, so it's only loaded when it's needed
const load = () => window.OLD_READY ? Promise.resolve() : waiting ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'old.js'; s.onload = () => { window.OLD_READY = 1; ok(); }; s.onerror = () => { waiting = null; s.remove(); no(); }; document.head.append(s); });
const known = id => (state().old ||= {})[id]?.b || 0, trick = id => `${OLD[id].e} ${esc(OLD[id].name)}`;
// The missed ones first. The clue and the line take turns.
const pick = () => { const due = mix(dueTricks().filter(page)), missed = id => state().old?.[id]?.b === 0; return [...due.filter(missed), ...due.filter(id => !missed(id))].slice(0, MOST).map(r => ({ r, k: known(r) % 2 ? 'line' : 'clue' })); };
const note = (id, ok) => { const b = ok ? known(id) + 1 : 0; state().old[id] = { b, d: today() + (ok ? LATER[b - 1] || 1e6 : 1) }; };
const back = id => { const { b, d } = state().old[id], n = d - today(); return b > LATER.length ? 'You know it by heart now, so it won’t come back.' : `It comes back ${n === 1 ? 'tomorrow' : `in ${n} days`}.`; };
// The four answers. They're kept with the question, so a reload doesn't change them.
function answers(it) {
  const T = OLD[it.r], slug = it.r.split('/')[0]; if (it.k === 'line' && !T.no) it.k = 'clue';
  if (it.k === 'line') return it.o = [T.key, ...T.no].sort((a, b) => a - b);
  const groups = new Set([T.g]), others = mix(Object.keys(OLD).filter(id => id.startsWith(slug + '/'))).filter(id => !groups.has(OLD[id].g) && groups.add(OLD[id].g)).slice(0, 3); // from other parts of the chapter, so only one clue fits
  return it.o = mix([it.r, ...others]);
}
function show(it, kick, res, next, go, keep) {
  if (!window.OLD_READY) { const at = location.hash; view.innerHTML = `<section>${head(kick, 'One moment', 'Looking for your old tricks')}</section>`;
    load().then(() => { if (location.hash === at) again(); }, () => { if (location.hash !== at) return; view.innerHTML = `<section>${head(kick, 'Your old trick didn’t load', 'Are you offline?')}<div class="next"><button class="main" id="next">Try again</button></div></section>`; $('#next').onclick = again; }); return; }
  if (!it.o) { answers(it); save(); }
  const T = OLD[it.r], line = it.k === 'line', right = line ? T.key : it.r, code = i => i === T.key && T.all ? T.all[2] : T.code[i].trim().replace(/\s+#.*$/, '');
  view.innerHTML = `<section>${head(kick, line ? 'Which line does the trick?' : 'What was the clue?', `You’ve learned this one: <b>${esc(T.name)}</b>`)}</section>
  <section class="two"><div>${line ? `<div class="panel codebox open">${pre(T.code)}</div>` : ''}<div class="q${line ? ' lines' : ''}" role="group" aria-label="${line ? 'Lines' : 'Clues'}">${it.o.map((o, i) => `<button data-i="${i}"><span>${line ? `<code>${esc(code(o))}</code>` : md(OLD[o].clue)}</span></button>`).join('')}</div><div class="next" id="go"></div></div>
  <div class="recipe" id="why" aria-live="polite"><h2>Before you look at the answers</h2><dl><dt>Say it in one sentence</dt><dd>${line ? 'What does this code do that the simple way doesn’t?' : 'What must a problem say, so that you think of this trick?'}</dd><dt>Why does it come back?</dt><dd>You remember a thing best if you look for it again just before you forget it.</dd></dl></div></section>`;
  view.querySelector('.mini').textContent = T.e; const B = [...view.querySelectorAll('.q button')];
  const reveal = i => { const mine = it.o[i], ok = mine === right;
    B.forEach((b, j) => { b.disabled = true; b.classList.toggle('r', it.o[j] === right); b.classList.toggle('w', j === i && !ok); });
    if (line) { const rows = view.querySelectorAll('pre div'); const [from, to] = T.all || [right, right]; for (let r = from; r <= to; r++) rows[r].classList.add('fine'); if (!ok) rows[mine].classList.add('bad'); }
    $('#why').innerHTML = `<p class="verdict ${ok ? '' : 'no'}">${ok ? '✓ Yes, you still know it!' : 'Not this time.'}</p><dl>${ok || line ? '' : `<dt>Your answer belongs to</dt><dd><a href="../${mine.replace('/', '/#')}">${trick(mine)}</a></dd>`}<dt>The clue</dt><dd>${md(T.clue)}</dd><dt>Remember</dt><dd>${md(T.tip)}</dd><dt>${ok ? 'See the animation' : 'Watch it once more'}</dt><dd>${linkTo(page(it.r))}<br>${back(it.r)}</dd></dl>`;
    $('#go').innerHTML = next; $('#next').onclick = go; };
  if (res) reveal(res.i); else B.forEach((b, i) => b.onclick = () => { const ok = it.o[i] === right; note(it.r, ok); if (ok) solved(`old:${it.r}`); else log(`old:${it.r}`, { k: it.k, a: line ? code(it.o[i]) : OLD[it.o[i]].clue, r: line ? code(right) : T.clue, tip: T.tip }); keep({ ok: ok ? 1 : 0, i }); reveal(i); $('#next').focus({ preventScroll: true }); if (innerWidth < 860) near($('#why')); });
}
return { pick, show, load };
}
