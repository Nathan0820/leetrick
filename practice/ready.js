// "Am I ready?": what you can already do in each topic, and what to do next. It only reads what the other pages have saved. app.js calls READY with its helpers.
// A topic is ready when all four goals are reached. The goals are small on purpose: they say that you're ready for an interview, and not that you know everything.
function READY({ $, view, head, esc, state, QUESTIONS, asked }) {
const GOALS = { spot: 5, write: 3, talk: 1 }, SKILLS = [['⭐', 'Know the tricks', 'tricks'], ['🏷️', 'Recognize the pattern', 'problems'], ['⌨️', 'Write the code', 'solutions'], ['🎤', 'Explain it', 'interviews']];
const of = site => QUESTIONS.filter(q => q.id.startsWith(site + '/')), hard = { Easy: 0, Medium: 1, Hard: 2 };
// [what you've done, the goal] for each of the four skills
function look([site, name, emoji, , key]) {
  const S = state(), done = stored(key), all = of(site), nc = all.filter(q => q.nc), stops = STOPS.filter(s => s.site === site), learned = s => done[s.id + 0] && done[s.id + 1], nums = new Set(nc.map(q => q.lc[0]));
  const good = S.mocks.filter(r => nums.has(r.n) && r.ok.filter(Boolean).length >= asked(r) - 1).length, open = nc.filter(q => S.code[q.id] !== 3).sort((a, b) => (S.code[b.id] || 0) - (S.code[a.id] || 0) || hard[a.lc[3]] - hard[b.lc[3]])[0], stop = stops.find(s => !learned(s));
  const got = [[stops.filter(learned).length, stops.length], [all.filter(q => S.known[q.id]).length, GOALS.spot], [nc.filter(q => S.code[q.id] === 3).length, Math.min(GOALS.write, nc.length)], [good, GOALS.talk]].map(([a, b]) => [Math.min(a, b), b]);
  const next = [stop && [`../${site}/#${stop.id}`, STOP_NAMES[STOPS.indexOf(stop)]], [`#topic/${site}`, 'Eight mixed problems'], open && [`#code/${open.id}`, `${FACE[open.lc[3]]} ${esc(open.lc[1])}`], [`#mock/${site}`, 'A mock interview']];
  return { site, name: safe(name), emoji, got, next, base: !!(done.basics0 && done.basics1), part: got.reduce((t, [a, b]) => t + a / b, 0) / 4 };
}
const full = ([a, b]) => a >= b, meter = (a, b) => `<span class="meter" aria-hidden="true"><i style="width:${Math.round(a / b * 100)}%"></i></span>`;
const todo = (t, i) => `<li><a class="line" href="${t.next[i][0]}"><span class="e" aria-hidden="true">${SKILLS[i][0]}</span><span><b>${SKILLS[i][1]}</b><small>${t.next[i][1]}</small></span><em>${t.got[i][0]} of ${t.got[i][1]}</em><span class="to" aria-hidden="true">→</span></a></li>`;
const shown = new Set(); // the topics that you opened
function ready(site) {
  const T = CHAPTERS.map(look), done = T.filter(t => t.got.every(full)), sum = i => T.reduce((s, t) => [s[0] + t.got[i][0], s[1] + t.got[i][1]], [0, 0]), sums = [0, 1, 2, 3].map(sum), any = T.some(t => t.part);
  // First finish what you've begun. Then the next one on the roadmap.
  const open = T.filter(t => !done.includes(t)), now = [...open].sort((a, b) => b.part - a.part)[0], low = [0, 1, 2, 3].sort((a, b) => sums[a][0] / sums[a][1] - sums[b][0] / sums[b][1])[0]; if (site) shown.add(site);
  view.innerHTML = `<section>${head('Am I ready?', open.length ? `${done.length} of ${T.length} topics are ready` : 'You’re ready! 🎉', any ? open.length ? `Your weakest skill so far: ${SKILLS[low][0]} ${SKILLS[low][1].toLowerCase()}` : 'All the goals are reached. Keep them fresh with Today.' : 'Nothing here yet. It fills up while you learn and practice.')}
    <div class="four">${SKILLS.map(([e, t, what], i) => `<div class="panel"><p><span aria-hidden="true">${e}</span> ${t}</p><b>${sums[i][0]}</b> <span class="of">of ${sums[i][1]} ${what}</span>${meter(...sums[i])}</div>`).join('')}</div></section>
  ${now ? `<section><h2>Do this next: ${now.emoji} ${now.name}</h2><p class="lead">${now.part ? 'You’ve begun this topic, so finish it first.' : 'It’s the next one on the roadmap.'}${now.base || now.got.every(g => g[0]) ? '' : ` Is it new to you? Then read <a href="../${now.site}/#basics">the basics 🌱</a> first.`}</p><ul class="rows goals">${[0, 1, 2, 3].filter(i => !full(now.got[i])).map(i => todo(now, i)).join('')}</ul></section>` : ''}
  <section><h2>Topic by topic</h2><p class="lead">A topic is ready when you know its ⭐ tricks, recognize ${GOALS.spot} problems, write up to ${GOALS.write} solutions from memory, and do well in ${GOALS.talk === 1 ? 'one interview' : `${GOALS.talk} interviews`}.</p>
    ${T.map(t => `<details class="group panel topic" id="r-${t.site}" data-site="${t.site}" ${shown.has(t.site) ? 'open' : ''}><summary>${icon('fold')}<span class="pic" aria-hidden="true">${t.emoji}</span><h3>${t.name}</h3><span class="pips">${t.got.map((g, i) => `<span class="${full(g) ? 'ok' : g[0] ? 'some' : ''}"><span aria-hidden="true">${SKILLS[i][0]}</span><span class="sr">${SKILLS[i][1]}: ${g[0]} of ${g[1]}.</span></span>`).join('')}</span><small>${t.got.every(full) ? '<span class="tick">✓</span><span class="sr"> ready</span>' : `${Math.round(t.part * 100)}%`}</small></summary>
      <ul class="goals"><li><a class="line" href="../${t.site}/#basics"><span class="e" aria-hidden="true">🌱</span><span><b>The basics</b><small>If the topic is new to you</small></span><em>${t.base ? '✓' : ''}</em><span class="to" aria-hidden="true">→</span></a></li>${[0, 1, 2, 3].map(i => full(t.got[i]) ? `<li><div class="line"><span class="e" aria-hidden="true">${SKILLS[i][0]}</span><span><b>${SKILLS[i][1]}</b><small>${t.got[i][1]} of ${t.got[i][1]} ${SKILLS[i][2]}</small></span><em class="yes">✓</em></div></li>` : todo(t, i)).join('')}</ul></details>`).join('')}</section>
  <section><p class="lead">These goals are a guide, and not a promise. If you miss a pattern in practice, it no longer counts until you recognize it again. So this page always shows what you know <b>now</b>.</p></section>`;
  view.querySelectorAll('.topic>summary').forEach(s => s.onclick = () => { const d = s.parentElement; shown[d.open ? 'delete' : 'add'](d.dataset.site); });
  if (site) $(`#r-${site}`)?.scrollIntoView({ block: 'center' });
}
return { ready };
}
