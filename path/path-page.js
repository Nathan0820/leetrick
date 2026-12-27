// The page of the must-know path: 8 stages, 60 stops, and where you are.
{
const app = document.getElementById('app'), $ = id => document.getElementById(id);
app.innerHTML = frame('../', 'learn', app.innerHTML, { me: 'path' }); wire('../');
const trick = s => INDEX.tricks.find(t => t.site === s.site && t.id === s.id), link = s => `../${s.site}/?path#${s.id}`, shown = new Map(); // the stages that you opened or folded yourself
function draw() {
  const { done } = progress(), P = stored('leetrick-practice').known || {}, ok = s => done(trick(s)), n = STOPS.filter(ok).length, next = STOPS.find(s => !ok(s)), all = STOPS.length;
  $('so').textContent = n === all ? 'All 60 learned. You’re ready! 🎉' : n ? `${n} of ${all} learned` : `${PATH.length} stages, ${all} tricks`;
  $('next').innerHTML = next ? `<a class="go" href="${link(next)}">${n ? 'Go on with' : 'Start with'} ${trick(next).emoji} ${trick(next).name} →</a>` : '<a class="go" href="../practice/">Do you still know them? Practice →</a>';
  $('stages').innerHTML = PATH.map((p, i) => { const d = p.stops.filter(ok).length, full = d === p.stops.length;
    return `<details class="group panel leg" data-i="${i}" ${shown.get(i) ?? p.stops.includes(next || STOPS[0]) ? 'open' : ''}><summary>${icon('fold')}<span class="pic" aria-hidden="true">${p.emoji}</span><span><h2>${i + 1}. ${p.name}</h2><p>${p.about}</p></span><small title="Tricks learned">${full ? '<span class="tick">✓</span><span class="sr"> all learned</span>' : `${d}/${p.stops.length}`}</small></summary><p class="new"><span aria-hidden="true">🌱</span> New to this? Read the basics: ${[...new Set(p.stops.map(s => s.site))].map((k, i, all) => `<span class="nb"><a href="../${k}/#basics">${safe(CHAPTERS.find(c => c[0] === k)[1])}</a>${all[i + 1] ? ',' : ''}</span>`).join(' ')}</p>
      <ul>${p.stops.map(s => { const t = trick(s); return `<li><a href="${link(s)}" ${s === next ? 'class="on"' : ''}><span class="em" aria-hidden="true">${t.emoji}</span><b>${t.name}</b><span class="clue">${s.why}</span><small>${FACE[t.lc[3]]} ${t.lc[0]}</small><span class="tick">${ok(s) ? '<span class="sr">done</span><span aria-hidden="true">✓</span>' : s === next ? '<span class="sr">you’re here</span><span aria-hidden="true">📍</span>' : ''}${P[`${s.site}/${s.id}`] ? KNOWN : ''}</span></a></li>`; }).join('')}</ul></details>`; }).join('');
  $('stages').querySelectorAll('summary').forEach(s => s.onclick = () => { const d = s.parentElement; shown.set(+d.dataset.i, !d.open); });
}
const rare = Object.values(RARE).join(' ').split(' ').length;
$('kinds').innerHTML = [['⭐ Must know', STOPS.length, 'Learn these first. In the chapters, they have a star.'], ['👍 Good to know', INDEX.tricks.length - STOPS.length - rare, 'They come up now and then. Pick the ones from your weak topics.'], ['🦄 Rare', rare, 'Beautiful, but seldom asked. Save them for the fun of it.']].map(([h, n, p]) => `<div class="panel"><h3>${h}: ${n}</h3><p>${p}</p></div>`).join('');
draw(); addEventListener('pageshow', e => { if (e.persisted) draw(); }); // coming back with the browser's Back button
}
