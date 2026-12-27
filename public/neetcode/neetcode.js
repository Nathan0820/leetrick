// The NeetCode page: the one list of all 150 problems, with what you've watched, recognized and written.
{
// Blind 75: the well-known short list of interview questions. All of them are in the NeetCode 150, too. These are the LeetCode numbers.
const BLIND = new Set([1, 3, 5, 11, 15, 19, 20, 21, 23, 33, 39, 48, 49, 53, 54, 55, 56, 57, 62, 70, 73, 76, 79, 91, 98, 100, 102, 104, 105, 121, 124, 125, 128, 133, 139, 141, 143, 152, 153, 190, 191, 198, 200, 206, 207, 208, 211, 212, 213, 217, 226, 230, 235, 238, 242, 252, 253, 261, 268, 269, 271, 295, 297, 300, 322, 323, 338, 347, 371, 417, 424, 435, 572, 647, 1143]);
const app = document.getElementById('app'), KEY = 'leetrick-list', $ = id => document.getElementById(id);
app.innerHTML = frame('../', 'nc', app.innerHTML); wire('../');
let short = false; try { short = localStorage.getItem(KEY) === 'blind'; } catch {}
const choose = on => { short = on; try { on ? localStorage.setItem(KEY, 'blind') : localStorage.removeItem(KEY); } catch {} draw(); };
$('which').onclick = e => { const b = e.target.closest('button'); if (!b) return; choose(!!b.dataset.blind); };
function draw() {
  $('which').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.blind === short)); $('why').hidden = !short;
  const L = INDEX.classics.filter(c => !short || BLIND.has(+c.lc[0])), { seen, strong, level } = progress(), n = L.filter(seen).length, sure = L.filter(strong).length, full = L.filter(c => level(c) === 3).length, next = L.find(c => !seen(c)), link = c => `../${c.site}/#${c.id}`;
  $('so').textContent = sure === L.length ? `You recognize all ${short ? 'of the Blind 75' : 150}. What a season! 🎉` : n || sure || full ? `${short ? 'Blind 75: ' : ''}${n} watched, ${sure} recognized, ${full} written` : 'Each problem has a short idea, an animation, and the Python code';
  $('next').innerHTML = next ? `<a class="go" href="${link(next)}">${n ? 'Go on' : 'Start'} with ${safe(next.name)} →</a>` : short && !INDEX.classics.every(seen) ? '<button class="go" id="rest">Go on with the other 75 →</button>' : '<a class="go" href="../practice/">Can you still recognize them? Practice →</a>';
  if ($('rest')) $('rest').onclick = () => { choose(false); document.querySelector('#next a').focus(); };
  const open = new Set([...document.querySelectorAll('#list [open]')].map(d => d.dataset.s)); if (!open.size) open.add((next || L[0]).site);
  $('list').innerHTML = CHAPTERS.map(([slug, name, emoji, color]) => { const mine = L.filter(c => c.site === slug); const a = mine.filter(seen).length, b = mine.filter(strong).length;
    return `<details class="panel" data-s="${slug}" style="--k:${color}" ${open.has(slug) ? 'open' : ''}><summary><span class="e" aria-hidden="true">${emoji}</span><b>${safe(name)}</b><small>${b === mine.length ? '<span class="tick">✓ all</span>' : `<span class="sr">watched </span><span aria-hidden="true">👀</span> ${a}/${mine.length}${b ? ` &nbsp;<span class="sr">recognized </span><span aria-hidden="true">💪</span> ${b}` : ''}`}</small></summary>
      <ul>${mine.map(c => { const k = level(c); return `<li><a href="${link(c)}"><span>${FACE[c.lc[3]]} ${c.lc[0]}. ${safe(c.name)}</span><span class="mks">${seen(c) ? WATCHED : ''}${strong(c) ? KNOWN : ''}</span></a><a class="lvl" href="../practice/#code/${c.site}/${c.id}" aria-label="Write the code of ${safe(c.name)}, ${k} of 3 levels done">Code <i aria-hidden="true"><b>${'●'.repeat(k)}</b>${'●'.repeat(3 - k)}</i></a></li>`; }).join('')}</ul></details>`; }).join('');
}
draw(); addEventListener('pageshow', e => { if (e.persisted) draw(); }); // coming back with the browser's Back button
}
