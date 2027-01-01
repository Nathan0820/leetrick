{
// Where each chapter sits on the map: x (percent) and row.
const SPOTS = { 'arrays-hashing': [50, 0], 'two-pointers': [40, 1], stack: [72, 1], 'binary-search': [14.6, 2], 'sliding-window': [40, 2], 'linked-list': [65.2, 2], trees: [40, 3], tries: [14.6, 4], heap: [40, 4], backtracking: [72, 4],
  intervals: [12.2, 5], greedy: [36.8, 5], graphs: [61.4, 5], 'dp-1': [86, 5], 'advanced-graphs': [36.8, 6], 'dp-2': [61.4, 6], bits: [86, 6], math: [73.7, 7] };
const LINES = ['arrays-hashing two-pointers', 'arrays-hashing stack', 'two-pointers binary-search', 'two-pointers sliding-window', 'two-pointers linked-list', 'binary-search trees', 'linked-list trees',
  'trees tries', 'trees heap', 'trees backtracking', 'backtracking graphs', 'backtracking dp-1', 'heap intervals', 'heap greedy', 'heap advanced-graphs', 'graphs advanced-graphs', 'graphs dp-2', 'dp-1 dp-2', 'dp-1 bits', 'dp-2 math', 'bits math'];
const { tricks: TRICKS, classics: PROBLEMS } = INDEX, app = document.getElementById('app');
app.innerHTML = frame('', 'learn', app.innerHTML); wire('');
const $ = id => document.getElementById(id), link = t => `${t.site}/#${t.id}`; let G; // G: what you've done so far

function map() {
  const done = TRICKS.filter(G.done).length, stops = STOPS.map(s => TRICKS.find(t => t.site === s.site && t.id === s.id)), stop = stops.find(t => !G.done(t)), next = stop || TRICKS.find(t => !G.done(t)), here = done && next ? next.site : '';
  $('map').innerHTML = `<svg viewBox="0 0 100 800" preserveAspectRatio="none" aria-hidden="true">${LINES.map(l => { const [[a, r], [b, s]] = l.split(' ').map(k => SPOTS[k]), y = r * 100 + 60, z = s * 100 + 60, m = (y + z) / 2; return `<path d="M${a} ${y}C${a} ${m} ${b} ${m} ${b} ${z}"/>`; }).join('')}</svg>`
    + CHAPTERS.map(([slug, name, e, k, , n]) => { const [x, y] = SPOTS[slug], d = TRICKS.filter(t => t.site === slug && G.done(t)).length;
      return `<a class="node ${slug === here ? 'here' : ''}" href="${slug}/" style="--x:${x};--y:${y};--k:${k}"><span class="e" aria-hidden="true">${e}</span><b>${safe(name)}</b><span class="meter"><i style="width:${Math.round(d / n * 100)}%"></i></span><small>${d === n ? '✓ done' : `${d}/${n}`}</small></a>`; }).join('');
  const k = stops.filter(G.done).length, legs = PATH.map(p => p.stops.map(s => stops[STOPS.indexOf(s)])), leg = legs.findIndex(l => l.includes(stop));
  $('pathsay').textContent = !stop ? 'You’ve learned all 60. 🎉 Now pick from the others whatever you like.' : k ? `${k} of 60 learned. You’re in stage ${leg + 1} of 8: ${PATH[leg].name} ${PATH[leg].emoji}` : 'These 60 tricks help the most in interviews. Learn them first, in 8 stages.';
  $('pathbar').innerHTML = legs.map((l, i) => { const d = l.filter(G.done).length; return `<li class="${d === l.length ? 'ok' : i === leg ? 'now' : ''}"><span class="sr">Stage ${i + 1}: ${d} of ${l.length}</span></li>`; }).join('');
  $('intro').textContent = `${TRICKS.length} tricks and all of the NeetCode 150. Each one is explained in simple words, and then you see it work, step by step.${done ? ` You’ve finished ${done} ${done === 1 ? 'trick' : 'tricks'} so far. 🎉` : ''}`;
  // The large card: where you stopped, or else what comes next.
  const card = (kick, head, say, button, href, part = -1) => { $('nextkick').textContent = kick; $('nexthead').textContent = head; $('nextsay').textContent = say; $('go').textContent = button; $('go').href = href; $('nextbar').hidden = part < 0; $('nextbar').firstChild.style.width = `${Math.round(part * 100)}%`; $('go').onclick = part < 0 ? null : () => { try { sessionStorage.setItem('leetrick-back', 1); } catch {} }; };
  const last = stored('leetrick-last'), at = last.id && [...TRICKS, ...PROBLEMS].find(t => t.site === last.site && t.id === last.id), name = s => CHAPTERS.find(c => c[0] === s)[1], list = /^\?(nc|blind)$/.test(last.q || ''), skipped = stored('leetrick-skip');
  const open = at ? !(at.id.startsWith('lc-') ? G.seen(at) : G.done(at)) : last.id === 'basics' && ![0, 1].every(i => stored(CHAPTERS.find(c => c[0] === last.site)[4])[`basics${i}`]), problem = list && !open && PROBLEMS.find(c => !G.seen(c) && !skipped[`${c.site}/${c.id}`] && (last.q === '?nc' || BLIND.has(+c.lc[0])));
  if (open) card('Go on where you stopped', at ? `${at.emoji} ${at.name}` : '🌱 The basics', `${name(last.site)}, ${last.tab === 'learn' ? 'the explanation' : last.tab === 'more' ? at?.id.startsWith('lc-') ? 'after the steps' : 'the quiz' : `step ${last.at + 1} of ${last.n}`}`, 'Continue →', `${last.site}/${last.q || ''}#${last.id}`, last.tab === 'learn' ? 0 : last.tab === 'more' ? 1 : (last.at + 1) / last.n);
  else if (problem) card(`Next in the ${last.q === '?nc' ? 'NeetCode 150' : 'Blind 75'}`, `${FACE[problem.lc[3]]} ${problem.lc[1]}`, name(problem.site), 'Start this problem →', `${problem.site}/${last.q}#${problem.id}`);
  else if (stop) card(done ? 'Next on the must-know path' : 'New here? Start with this one', `${stop.emoji} ${stop.name}`, `${name(stop.site)}, trick ${stops.indexOf(stop) + 1} of 60 on the must-know path`, done ? 'Start this trick →' : 'Start the first trick →', `${stop.site}/?path#${stop.id}`);
  else if (next) card('Next trick', `${next.emoji} ${next.name}`, name(next.site), 'Start this trick →', link(next));
  else card('All done', '🎉 You’ve learned every trick', 'Come back to them whenever you like.', 'Visit them again →', 'arrays-hashing/');
}
// The practice page's own notes: today's practice, and what's due again.
function practice() {
  const s = G.P, day = dayNo(), old = Math.min(2, dueTricks().length), due = Object.values(s.due || {}).filter(x => x.d <= day).length, done = s.last === day, open = s.now?.d === day && s.now.kind === 'day' && s.now.at > 0 && !done;
  $('five').textContent = done ? 'Practice more →' : open ? 'Go on with today’s practice →' : 'Start today’s practice →';
  $('fivesay').textContent = done ? 'You’ve finished today’s practice. 🎉 Tomorrow, there are new questions.' : due ? `${due} ${due === 1 ? 'question that you missed is' : 'questions that you missed are'} back today.` : old ? `${old === 1 ? 'Eight' : 'Nine'} short questions. ${old === 1 ? 'One of your old tricks comes' : 'Two of your old tricks come'} back. Do you still know ${old === 1 ? 'it' : 'them'}?` : 'Seven short questions. Which pattern is it, and how slow may it be?';
  $('fivebar').innerHTML = Array.from({ length: s.now?.d === day && s.now.kind === 'day' ? s.now.items.length : 7 + old }, (_, i) => { const r = done && s.now?.kind !== 'day' ? { ok: 1 } : s.now?.d === day && s.now.kind === 'day' ? s.now.res[i] : 0, at = open && i === s.now.at; return `<li class="${r && 'ok' in r ? r.ok ? 'ok' : 'no' : at ? 'now' : ''}"><span class="sr">Question ${i + 1}: ${r && 'ok' in r ? r.ok ? 'right' : 'missed' : 'open'}</span></li>`; }).join('');
  const code = Object.values(s.code || {}), full = code.filter(n => n === 3).length, stars = Object.values(s.star || {}).filter(Boolean).length;
  // Your progress, as soon as there is some.
  const learned = TRICKS.filter(G.done).length, watched = PROBLEMS.filter(G.seen).length, L = [['#map', learned, TRICKS.length, 'tricks learned'], ['neetcode/', watched, 150, 'problems watched'], ['neetcode/', full, 150, 'solutions written'], ['practice/#patterns', stars, 47, 'patterns recognized']];
  $('stats').hidden = $('ready').hidden = !L.some(x => x[1]); $('stats').innerHTML = L.map(([to, n, all, say]) => `<a class="panel card" href="${to}"><b>${n}</b> <span class="of">of ${all}</span><br>${say}<span class="meter" aria-hidden="true"><i style="width:${Math.round(n / all * 100)}%"></i></span></a>`).join('');
}
// Your interview plan. Today's practice is a part of it, so then it doesn't need its own box.
function plan() {
  const p = PLAN.load(), left = p ? p.date - dayNo() : -1, on = left >= 0; $('myplan').hidden = !on; $('daily').hidden = $('noplan').hidden = on; if (!on) return;
  const now = PLAN.count(p), n = now.filter(Boolean).length, done = n === now.length; $('planhead').textContent = left ? left === 1 ? 'Your interview is tomorrow 📅' : `${left} days to your interview 📅` : 'Your interview is today 🍀';
  $('plansay').textContent = !left ? 'You’ve prepared for this. Good luck!' : done ? 'You’ve done everything for today. 🎉' : `${n} of ${now.length} things done today.`; $('planned').textContent = !left ? 'Five last tips →' : done ? 'See the plan →' : n ? 'Go on with today →' : 'Start today’s plan →';
  if (left && !done) { $('nextkick').textContent = $('planhead').textContent; $('nexthead').textContent = '📋 Today’s plan'; $('nextsay').textContent = $('plansay').textContent; $('nextbar').hidden = false; $('nextbar').firstChild.style.width = `${Math.round(n / now.length * 100)}%`; $('go').onclick = null; $('go').href = 'plan/'; $('go').textContent = `${n ? 'Go on with' : 'Start'} today’s plan →`; }
  $('planbar').innerHTML = now.map((x, i) => `<li class="${x ? 'ok' : i === now.indexOf(false) ? 'now' : ''}"><span class="sr">${i + 1}: ${x ? 'done' : 'open'}</span></li>`).join('');
}
// The small animation at the top (story.js), with the same blocks as in the lessons. It waits while you can't see it, and begins again after a while.
function demo() {
  const box = $('demo'), F = BLOCKS.film('home', box, null, () => {}, () => 1.1), end = F.steps - 1; let at = 0, rest = 0;
  if (MOTION.calm.matches) return F.show(end, true);
  F.show(0); setInterval(() => { if (document.hidden || box.getBoundingClientRect().bottom < 0 || F.busy()) return; if (F.more()) F.next(); else if (at < end) F.show(++at); else if (++rest > 15) { rest = at = 0; F.rewind(); F.show(0); } }, 200);
}
const all = () => { G = progress(); map(); practice(); plan(); };
if (location.hash === '#nc') location.replace('neetcode/'); // the checklist used to be here
all(); demo();
addEventListener('pageshow', e => { if (e.persisted) all(); }); // coming back with the browser's Back button
if (location.hash && location.hash !== '#stuck') document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
