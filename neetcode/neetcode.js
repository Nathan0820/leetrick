// The NeetCode page: all 150 problems on the roadmap, with what you've watched, recognized and written. A topic opens in a sheet, and its name is in the address (#trees), so the browser's Back button closes it, and brings you back to it from a problem.
{
const app = document.getElementById('app'), KEY = 'leetrick-list', $ = id => document.getElementById(id);
app.innerHTML = frame('../', 'nc', app.innerHTML); wire('../');
let short = false; try { short = localStorage.getItem(KEY) === 'blind'; } catch {}
const choose = on => { short = on; try { on ? localStorage.setItem(KEY, 'blind') : localStorage.removeItem(KEY); } catch {} draw(); };
$('which').onclick = e => { const b = e.target.closest('button'); if (!b) return; choose(!!b.dataset.blind); };
function draw() {
  $('which').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.blind === short)); $('why').hidden = !short;
  const L = INDEX.classics.filter(c => !short || BLIND.has(+c.lc[0])), { seen, strong, level } = progress(), n = L.filter(seen).length, sure = L.filter(strong).length, full = L.filter(c => level(c) === 3).length, skips = stored('leetrick-skip'), skipped = c => !!skips[`${c.site}/${c.id}`] && !seen(c), next = L.find(c => !seen(c) && !skipped(c)) || L.find(c => !seen(c)), link = c => `../${c.site}/${short ? '?blind' : '?nc'}#${c.id}`; // “Next” on that page then follows this list
  document.body.dataset.list = short ? '?blind' : '?nc';
  $('so').textContent = sure === L.length ? `You recognize all ${short ? 'of the Blind 75' : 150}. What a season! 🎉` : n || sure || full ? `${short ? 'Blind 75: ' : ''}${n} watched, ${sure} recognized, ${full} written` : 'Each problem has a short idea, an animation, and the Python code';
  $('next').innerHTML = next ? `<a class="go" href="${link(next)}">${n ? 'Go on' : 'Start'} with ${safe(next.name)} →</a>` : short && !INDEX.classics.every(seen) ? '<button class="go" id="rest">Go on with the other 75 →</button>' : '<a class="go" href="../practice/">Can you still recognize them? Practice →</a>';
  if ($('rest')) $('rest').onclick = () => { choose(false); document.querySelector('#next a').focus(); };
  $('map').innerHTML = roadmap((next || {}).site, ([slug]) => { const mine = L.filter(c => c.site === slug); return { to: `#${slug}`, done: mine.filter(seen).length, all: mine.length, more: 'aria-haspopup="dialog"' }; });
  $('list').innerHTML = CHAPTERS.map(([slug]) => { const mine = L.filter(c => c.site === slug), a = mine.filter(seen).length, b = mine.filter(strong).length;
    return `<ul data-s="${slug}" data-say="${a} of ${mine.length} watched${b ? `, ${b} recognized` : ''}" hidden>${mine.map(c => { const k = level(c); return `<li><a href="${link(c)}"><span>${FACE[c.lc[3]]} ${c.lc[0]}. ${safe(c.name)}</span><span class="mks">${seen(c) ? WATCHED : skipped(c) ? SKIPPED : ''}${strong(c) ? KNOWN : ''}</span></a><a class="lvl" href="../practice/#code/${c.site}/${c.id}" aria-label="Write the code of ${safe(c.name)}, ${k} of 3 levels done">Code <i aria-hidden="true"><b>${'●'.repeat(k)}</b>${'●'.repeat(3 - k)}</i></a></li>`; }).join('')}</ul>`; }).join('');
  sheet();
}
// Opens the topic in the address, or closes the sheet.
function sheet() {
  const box = $('sheet'), c = CHAPTERS.find(c => c[0] === location.hash.slice(1)); if (!c) return box.open && box.close();
  const [slug, name, emoji, color] = c; box.style.setProperty('--k', color); $('face').textContent = emoji; $('topic').textContent = name; $('learn').textContent = `Learn the tricks of ${name} →`; $('learn').href = `../${slug}/`;
  for (const ul of $('list').children) { ul.hidden = ul.dataset.s !== slug; if (!ul.hidden) $('count').textContent = ul.dataset.say; }
  if (!box.open) { box.showModal(); box.scrollTop = 0; }
}
// Closing goes back to the map. If you came here with the topic already in the address, there's nothing to go back to.
const shut = () => { if (history.state?.topic) history.back(); else { history.replaceState(null, '', location.pathname + location.search); sheet(); } };
$('map').onclick = e => { const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); history.pushState({ topic: 1 }, '', a.getAttribute('href')); sheet(); };
$('shut').onclick = shut; $('sheet').oncancel = e => { e.preventDefault(); shut(); }; $('sheet').onclick = e => { if (e.target === $('sheet')) shut(); };
addEventListener('popstate', sheet); addEventListener('hashchange', sheet);
draw(); addEventListener('pageshow', e => { if (e.persisted) draw(); }); // coming back with the browser's Back button
}
