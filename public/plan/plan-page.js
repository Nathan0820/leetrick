// The page of the interview plan: your date and your time, today's list, the days after it, and what doesn't fit.
{
const app = document.getElementById('app'), $ = s => app.querySelector(s), { part, cost, say } = PLAN;
app.innerHTML = frame('../', 'learn', app.innerHTML, { me: 'plan' }); wire('../');
const view = $('#plan'), chapter = site => CHAPTERS.find(c => c[0] === site), title = site => `${chapter(site)[2]} ${safe(chapter(site)[1])}`, many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const time = m => m < 60 ? `${m} minutes` : m % 60 ? `${Math.floor(m / 60)}½ hours` : many(m / 60, 'hour');
let editing = false, all = false;
const iso = d => new Date(d * 864e5).toISOString().slice(0, 10), number = s => /^\d{4}-\d\d-\d\d$/.test(s) ? Math.round(Date.parse(s + 'T00:00Z') / 864e5) : NaN;

// ---------- your date and your time ----------
function form(p) {
  const d = dayNo(), old = p && p.date > d ? p : null, quick = [[14, '2 weeks'], [30, '1 month'], [60, '2 months']];
  view.innerHTML = `<section><div class="head"><div class="mini" aria-hidden="true">📅</div><div><h1 tabindex="-1">${old ? 'Change your plan' : 'Your interview plan'}</h1><p class="pen">${p && p.date < d ? 'Your interview is over. How did it go? Here you can make a new plan.' : 'Tell me when it is. Then you’ll know what to do each day.'}</p></div></div></section>
  <form class="panel ask3"><div><label for="when">When’s your interview?</label><div class="quick"><input id="when" type="date" required min="${iso(d + 1)}" max="${iso(d + 365)}" value="${old ? iso(old.date) : ''}"><span>${old ? '' : 'or, if you don’t know yet:'}</span>${old ? '' : quick.map(([n, t]) => `<button type="button" data-in="${n}" aria-pressed="false">${t}</button>`).join('')}</div></div>
    <fieldset><legend>How much time do you have per day?</legend><div class="quick">${PLAN.TIMES.map(m => `<label class="pill"><input type="radio" name="mins" value="${m}" ${m === (old?.mins || 60) ? 'checked' : ''}><span>${time(m)}</span></label>`).join('')}</div></fieldset>
    <label class="check"><input type="checkbox" id="base" ${old ? old.base ? 'checked' : '' : ''}><span>Start each topic with its basics 🌱<small>Good if some of the topics are new to you.</small></span></label>
    <p class="oops" role="alert" hidden></p><div class="next"><button class="main">${old ? 'Save the plan' : 'Make my plan →'}</button>${old ? '<button type="button" id="cancel">Cancel</button><button type="button" id="drop" class="quiet">Delete the plan</button>' : ''}</div></form>
  ${old ? '' : `<section><h2>How it works</h2><ul class="cues how"><li>First come the ⭐ must-know tricks and the most common topics.</li><li>Each day has a few old questions, so you don’t forget what you’ve learned.</li><li>In the last days, you practice whole interviews. The day before is a light one.</li><li>If you miss a day, the plan simply changes. You never have to catch up.</li></ul></section>`}`;
  const when = $('#when'), mark = () => view.querySelectorAll('[data-in]').forEach(b => b.setAttribute('aria-pressed', number(when.value) === d + +b.dataset.in));
  view.querySelectorAll('[data-in]').forEach(b => b.onclick = () => { when.value = iso(d + +b.dataset.in); mark(); }); when.oninput = mark;
  $('form').noValidate = true;
  $('form').onsubmit = e => { e.preventDefault(); const date = number(when.value), oops = $('.oops'); if (!(date > d && date <= d + 365)) { oops.textContent = isNaN(date) ? 'Please choose a date first.' : date <= d ? 'Please choose a day after today.' : 'Please choose a day in the next 12 months.'; oops.hidden = false; return when.focus(); }
    const next = { ...(old || { done: {} }), date, mins: +$('[name=mins]:checked').value, base: $('#base').checked ? 1 : 0 }; PLAN.today(next, true); editing = false; draw(true); };
  if ($('#cancel')) $('#cancel').onclick = () => { editing = false; draw(true); };
  if ($('#drop')) $('#drop').onclick = e => { if (e.target.dataset.sure) { PLAN.save(null); editing = false; return draw(true); } e.target.dataset.sure = 1; e.target.textContent = 'Really delete it?'; };
}

// ---------- one thing to do ----------
function task(key) {
  const { kind, site, id } = part(key), P = '../practice/?plan#';
  if (kind === 'day') return ['🎯', 'Today’s practice', 'Short questions, old and new', `${P}today`];
  if (kind === 'full') return ['🎤', 'A full mock interview', 'You write the whole solution. Talk out loud!', `${P}mock`];
  if (kind === 'clues') return ['📄', 'Read the cheat sheets once more', 'Nothing new today. Then stop early, and sleep well. 😴', `${P}sheets`];
  if (kind === 'base') return ['🌱', `The basics: ${safe(chapter(site)[1])}`, 'What it is, and when to use it', `../${site}/?plan#basics`];
  if (kind === 'trick') { const t = INDEX.tricks.find(t => t.site === site && t.id === id); return [t.emoji, t.name, `Learn the trick, ${title(site)}`, `../${site}/?plan#${id}`]; }
  if (kind === 'write') { const c = PLAN.problems[site].find(c => c.id === id); return ['⌨️', c.name, `Write the code, ${title(site)} ${FACE[c.lc[3]]} LC ${c.lc[0]}`, `${P}code/${site}/${id}`]; }
  if (kind === 'round') return ['🏷️', `Recognize ${safe(chapter(site)[1])}`, 'Eight mixed problems', `${P}topic/${site}`];
  return ['🎤', `Explain ${safe(chapter(site)[1])}`, 'A short mock interview', `${P}mock/${site}`];
}
// One day in a few words: “🐸 Two Pointers: 2 tricks, 1 problem”.
function short(day) {
  const sites = [], what = {}; let more = [];
  for (const k of day.keys) { const { kind, site } = part(k); if (kind === 'full') more.push('🎤 Full mock interview'); if (kind === 'clues') more.push('😴 A light day: only repeat'); if (!site) continue; if (!what[site]) { what[site] = {}; sites.push(site); } what[site][kind] = (what[site][kind] || 0) + 1; }
  const list = w => [w.base && 'basics', w.trick && many(w.trick, 'trick'), w.write && many(w.write, 'problem'), w.round && 'recognize', w.talk && 'explain'].filter(Boolean).join(', ');
  more = [...more, ...sites.slice(0, 4).map(s => `<b>${title(s)}</b>: ${list(what[s])}`), ...sites.length > 4 ? [`and ${many(sites.length - 4, 'more topic')}`] : []];
  return more.length ? more.map(x => `<span>${x}</span>`).join('') : '<span>Free time: repeat what you like 🎈</span>';
}
const TIPS = [['🗣️', 'Ask first', 'Is it sorted? Are there negative numbers? How large can it get?'], ['🐢', 'Say the simple way', 'Even if it’s slow. Then say what makes it slow.'], ['🏷️', 'Name the pattern', 'And say which word of the problem gave it away.'], ['⌨️', 'Talk while you write', 'Short names, small steps.'], ['🔎', 'Test it out loud', 'Go through a small example, and then an empty one.']];

// ---------- the plan ----------
function draw(focus) {
  const p = PLAN.load(), d = dayNo(); document.title = 'Your interview plan | Leetrick';
  if (!p || editing || p.date < d) { form(p); if (focus) { $('h1').focus({ preventScroll: true }); scrollTo(0, 0); } return; }
  const left = p.date - d, keys = PLAN.today(p), { closed, did } = PLAN.look(p), now = keys.map(k => did(k, d)), n = now.filter(Boolean).length, first = keys[now.indexOf(false)], rest = left > 1 ? PLAN.build(p, d + 1, keys) : { days: [], out: [], pace: p.mins }, more = keys.reduce((t, k, i) => t + (now[i] ? 0 : cost(k)), 0);
  const lost = PLAN.lost([{ keys }, ...rest.days], rest.out), other = rest.out.filter(k => !lost.includes(part(k).site)), better = rest.out.length && PLAN.enough(p), broad = lost.length && PLAN.enough(p, 'topics');
  const ahead = rest.days.find(x => x.keys.some(k => part(k).site && !closed(k)))?.keys.find(k => part(k).site);
  const row = x => `<li><div class="line day"><span class="date">${say(x.d, { weekday: 'short' })}<b>${say(x.d, { month: 'short', day: 'numeric' })}</b></span><span>${short(x)}</span><em>${x.keys.reduce((t, k) => t + cost(k), 0)} min</em></div></li>`, shown = all ? rest.days : rest.days.slice(0, 6);
  const head = (h, pen) => `<section><div class="head"><div class="mini" aria-hidden="true">${left ? '📅' : '🍀'}</div><div><h1 tabindex="-1">${h}</h1><p class="pen">${pen}</p></div></div></section>`, change = '<button id="change">Change the plan</button>';
  if (!left) { view.innerHTML = `${head('Today’s the day!', 'You’ve prepared for this. Read these five lines, and then take a deep breath.')}<section><ul class="rows">${TIPS.map(([e, t, s]) => `<li><div class="line"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${s}</small></span></div></li>`).join('')}</ul></section><section class="next">${change}</section>`; }
  else view.innerHTML = `${head(left === 1 ? 'Tomorrow is the day' : `${left} days to go`, left === 1 ? say(p.date) : `${say(p.date)}, with about ${time(Math.min(p.mins, rest.pace))} a day`)}
  <section><div class="over"><h2>Today</h2><span class="so">${n === keys.length ? 'All done 🎉' : `${n} of ${keys.length} done, about ${many(more, 'minute')} left`}</span></div><ol class="prog full" aria-hidden="true">${now.map((x, i) => `<li class="${x ? 'ok' : keys[i] === first ? 'now' : ''}"></li>`).join('')}</ol>
    <ul class="rows tasks">${keys.map((k, i) => { const [e, t, s, to] = task(k), auto = now[i] && !p.done[k] && !p.done[`${k}@${d}`]; return `<li class="${now[i] ? 'did' : ''}"><button class="box" data-k="${k}" role="checkbox" aria-checked="${now[i]}" ${auto ? 'disabled' : ''} aria-label="${t}: done"><span aria-hidden="true">${now[i] ? '✓' : ''}</span></button><a class="line" href="${to}"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${s}</small></span><em>${cost(k)} min</em></a></li>`; }).join('')}</ul>
    <div class="next">${first ? `<a class="go" href="${task(first)[3]}">${n ? 'Go on with' : 'Start with'} ${task(first)[0]} ${task(first)[1]} →</a>` : ahead ? `<p class="yay">That’s enough for today. Come back tomorrow, or take one more:</p><button id="more">${task(ahead)[0]} ${task(ahead)[1]}</button>` : '<p class="yay">That’s enough for today. Sleep well!</p>'}</div><p class="hint">It ticks itself when you’ve finished something here. If you solved it somewhere else, tap the box.</p></section>
  ${rest.days.length ? `<section><h2>The days after</h2><ul class="rows">${shown.map(row).join('')}${all || rest.days.length <= 6 ? `<li><div class="line day last"><span class="date">${say(p.date, { weekday: 'short' })}<b>${say(p.date, { month: 'short', day: 'numeric' })}</b></span><span><span><b>🍀 Your interview</b></span></span></div></li>` : ''}</ul>${rest.days.length > 6 ? `<div class="next"><button id="all" aria-expanded="${all}">${all ? 'Show less' : `Show all ${rest.days.length} days`}</button></div>` : ''}</section>` : ''}
  ${left === 1 ? `<section class="next">${change}</section>` : `<section><h2>Does it all fit?</h2><p class="lead">${!rest.out.length ? 'Yes! All the ⭐ tricks and all the goals of <a href="../practice/#ready">Am I ready?</a> are in your plan. 👍' + (rest.pace < p.mins ? ` You even have more time than you need, so it’s only about ${time(rest.pace)} a day.` : '') : `Not everything, so the most useful things come first. ${lost.length ? `Not in your plan: ${lost.map(title).join(', ')}. ${lost.length > 1 ? 'They come' : 'It comes'} up less often.` : ''} ${other.length ? `${lost.length ? 'Also, from the other topics,' : 'From your topics,'} ${many(other.length, 'smaller thing')} ${other.length > 1 ? 'are' : 'is'} left out.` : ''} ${broad && broad !== better ? `With about ${time(broad)} a day, every topic would get a place.` : ''} ${better ? `With about ${time(better)} a day, everything would fit.` : ''}`}</p><p class="lead">The minutes are only a guess. Every morning, the plan is made again from what’s still open.</p><div class="next">${change}</div></section>`}`;
  view.querySelectorAll('.box').forEach(b => b.onclick = () => { const k = b.dataset.k, q = PLAN.load(), key = part(k).site ? k : `${k}@${d}`; if (q.done[key]) delete q.done[key]; else q.done[key] = 1; PLAN.save(q); draw(); view.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); });
  if ($('#more')) $('#more').onclick = () => { const q = PLAN.load(); q.day.keys.push(ahead); PLAN.save(q); draw(); $('.next .go')?.focus({ preventScroll: true }); };
  if ($('#all')) $('#all').onclick = () => { all = !all; draw(); $('#all').focus({ preventScroll: true }); };
  $('#change').onclick = () => { editing = true; draw(true); };
  if (focus) { $('h1').focus({ preventScroll: true }); scrollTo(0, 0); }
}
draw(); addEventListener('pageshow', e => { if (e.persisted) draw(); }); let day = dayNo();
document.addEventListener('visibilitychange', () => { if (!document.hidden && !editing && (PLAN.load() || day !== dayNo())) { day = dayNo(); draw(); } }); // the next morning, or back from another tab
}
