// The NeetCode page: the one list of all 150 problems, with what you've watched, recognized and written.
{
const app = document.getElementById('app'), L = INDEX.classics, $ = id => document.getElementById(id);
app.innerHTML = frame('../', 'nc', app.innerHTML); wire('../');
function draw() {
  const { seen, strong, level } = progress(), n = L.filter(seen).length, sure = L.filter(strong).length, full = L.filter(c => level(c) === 3).length, next = L.find(c => !seen(c)), link = c => `../${c.site}/#${c.id}`;
  $('so').textContent = sure === 150 ? 'You recognize all 150. What a season! 🎉' : n || sure || full ? `${n} watched, ${sure} recognized, ${full} written` : 'Each problem has a short idea, an animation, and the Python code';
  $('next').innerHTML = next ? `<a class="go" href="${link(next)}">${n ? 'Go on' : 'Start'} with ${safe(next.name)} →</a>` : '<a class="go" href="../practice/">Can you still recognize them? Practice →</a>';
  const open = new Set([...document.querySelectorAll('#list [open]')].map(d => d.dataset.s)); if (!open.size) open.add((next || L[0]).site);
  $('list').innerHTML = CHAPTERS.map(([slug, name, emoji, color]) => { const mine = L.filter(c => c.site === slug), a = mine.filter(seen).length, b = mine.filter(strong).length;
    return `<details class="panel" data-s="${slug}" style="--k:${color}" ${open.has(slug) ? 'open' : ''}><summary><span class="e" aria-hidden="true">${emoji}</span><b>${safe(name)}</b><small>${b === mine.length ? '<span class="tick">✓ all</span>' : `<span class="sr">watched </span><span aria-hidden="true">👀</span> ${a}/${mine.length}${b ? ` &nbsp;<span class="sr">recognized </span><span aria-hidden="true">💪</span> ${b}` : ''}`}</small></summary>
      <ul>${mine.map(c => { const k = level(c); return `<li><a href="${link(c)}"><span>${FACE[c.lc[3]]} ${c.lc[0]}. ${safe(c.name)}</span><span class="mks">${seen(c) ? WATCHED : ''}${strong(c) ? KNOWN : ''}</span></a><a class="lvl" href="../practice/#code/${c.site}/${c.id}" aria-label="Write the code of ${safe(c.name)}, ${k} of 3 levels done">Code <i aria-hidden="true"><b>${'●'.repeat(k)}</b>${'●'.repeat(3 - k)}</i></a></li>`; }).join('')}</ul></details>`; }).join('');
}
draw(); addEventListener('pageshow', e => { if (e.persisted) draw(); }); // coming back with the browser's Back button
}
