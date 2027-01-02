// Leetrick: the frame around every page (top bar, chapter list, search) and the engine for the chapters.
// A chapter's app.js calls BOOK({...}) once, after lessons.js (LESSONS, CLASSICS, md) and notes.js (NOTES).
// slug, name, emoji, color, where its progress is kept, number of tricks (build.js checks the last two)
const CHAPTERS = [
  ['arrays-hashing', 'Arrays & Hashing', '🗄️', '#9a5510', 'ah-tricks', 24], ['two-pointers', 'Two Pointers', '🐸', '#1c68ae', 'tp-tricks', 20], ['stack', 'Stack', '🥞', '#6b4bd0', 'st-tricks', 21],
  ['sliding-window', 'Sliding Window', '🍣', '#be2d50', 'sw-tricks', 20], ['binary-search', 'Binary Search', '🔍', '#0d7657', 'bs-tricks', 15], ['linked-list', 'Linked List', '🔗', '#756705', 'll-tricks', 22],
  ['trees', 'Trees', '🌳', '#2d7721', 'tr-tricks', 23], ['heap', 'Heap', '⛰️', '#b93f18', 'hp-tricks', 22], ['backtracking', 'Backtracking', '🧭', '#0b6f82', 'bt-tricks', 22],
  ['tries', 'Tries', '🔤', '#a12f8a', 'tri-tricks', 20], ['graphs', 'Graphs', '🕸️', '#4a4fd0', 'gph-tricks', 22], ['dp-1', '1-D DP', '🪜', '#b23a2a', 'dp1-tricks', 22],
  ['intervals', 'Intervals', '📅', '#4d6078', 'iv-tricks', 22], ['greedy', 'Greedy', '🍬', '#a85208', 'gr-tricks', 22], ['dp-2', '2-D DP', '🧮', '#2b5fc4', 'dp2-tricks', 22],
  ['advanced-graphs', 'Advanced Graphs', '🗺️', '#636710', 'adv-tricks', 22], ['bits', 'Bit Manipulation', '🔢', '#8039b5', 'bit-tricks', 22], ['math', 'Math & Geometry', '📐', '#0f6f7b', 'math-tricks', 22]];
const FACE = { Easy: '🟢', Medium: '🟡', Hard: '🔴' }, safe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// The example of a question: input, output, and why.
// fold: on a low screen, the explanation waits behind a button, so the picture below fits (book.css).
const example = (e, note, fold) => e ? `<dl class="eg"><div><dt>Input</dt><dd>${e[0].map(([k, v]) => `<code>${k ? `<b>${k}</b> = ` : ''}${safe(v)}</code>`).join(' ')}</dd></div><div><dt>Output</dt><dd><code>${safe(e[1])}</code></dd></div><div class="ex"><dt><span>Explanation:</span>${fold ? '<button class="fold" aria-expanded="false">Why?</button>' : ''}</dt><dd>${safe(e[2])}</dd></div>${note ? `<div class="ex"><dd>${note}</dd></div>` : ''}</dl>` : '';
const stored = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
// A problem that has moved to another chapter: [from, to, page]. What you've saved comes along, and an old address leads to the new one.
const MOVED = [['stack', 'backtracking', 'lc-22']];
try { for (const [from, to, id] of MOVED) { const old = new RegExp(`\\b${from}/${id}\\b`, 'g'), key = s => CHAPTERS.find(c => c[0] === s)[4], a = stored(key(from)), now = `${to}/${id}`;
  if (a[id]) { localStorage.setItem(key(to), JSON.stringify({ ...stored(key(to)), [id]: a[id] })); delete a[id]; localStorage.setItem(key(from), JSON.stringify(a)); }
  for (const k of Object.keys(localStorage)) if (k.startsWith('leetrick-') && localStorage[k].search(old) >= 0) localStorage[k] = localStorage[k].replace(old, now);
  if (location.hash.search(old) >= 0) history.replaceState(null, '', location.href.replace(old, now)); } } catch {}
const dayNo = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
// Finished tricks come back on the practice page: ['heap/let-it-sink', …]. The first time after 3 days, and at once if nobody wrote down the day.
function dueTricks() {
  const day = dayNo(), old = stored('leetrick-practice').old || {}, when = stored('leetrick-when');
  return CHAPTERS.flatMap(([slug, , , , key]) => { const s = stored(key); return Object.keys(s).filter(k => k.endsWith('0') && !/^(lc-|basics)/.test(k) && s[k] && s[k.slice(0, -1) + 1]).map(k => `${slug}/${k.slice(0, -1)}`); }).filter(id => (old[id] ? old[id].d : when[id] ? when[id] + 3 : 0) <= day);
}
// What you recognized on the practice page, without help: { 'heap/lc-215': 1, … }
const known = () => stored('leetrick-practice').known || {};
const mark = (e, say) => `<span class="mk"><span class="sr">${say}</span><span aria-hidden="true">${e}</span></span>`, WATCHED = mark('👀', 'watched'), KNOWN = mark('💪', 'recognized in practice'), SKIPPED = mark('⏭', 'skipped');
// What you've done so far, for the pages that have INDEX: tricks learned, and NeetCode 150 problems watched, recognized and written.
function progress() {
  const solved = Object.fromEntries(CHAPTERS.map(c => [c[0], stored(c[4])])), P = stored('leetrick-practice'), done = t => Array.from({ length: t.quiz }, (_, i) => solved[t.site][t.id + i]).every(Boolean);
  // A NeetCode 150 problem has its own page (lc-123), or it’s the main problem of a trick.
  return { P, done, seen: c => c.id.startsWith('lc-') ? !!solved[c.site][c.id] : done(INDEX.tricks.find(t => t.site === c.site && t.id === c.id)), strong: c => !!P.known?.[`${c.site}/${c.id}`], level: c => P.code?.[`${c.site}/${c.id}`] || 0 };
}
// A trick is done when both of its exercises are solved. They're kept as id0 and id1.
const doneIn = key => { const s = stored(key); return Object.keys(s).filter(k => /^(?!lc-|basics).+0$/.test(k) && s[k.slice(0, -1) + 1]).length; };

const pathDone = () => { const s = {}; return STOPS.filter(({ site, id }) => { const d = s[site] ||= stored(CHAPTERS.find(c => c[0] === site)[4]); return d[id + 0] && d[id + 1]; }).length; };

// ---------- light and dark ----------
// The page follows the device, until you choose. If you choose what the device has, it follows the device again.
const THEME = 'leetrick-theme', isDark = () => document.documentElement.dataset.theme === 'dark';
const themeButton = () => `<button id="theme" aria-label="${isDark() ? 'Light mode' : 'Dark mode'}" title="${isDark() ? 'Light mode' : 'Dark mode'}">${icon('moon')}${icon('sun')}</button>`;
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'; const b = document.getElementById('theme'), m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = dark ? '#15131d' : '#f7f3ea'; if (b) b.title = b.ariaLabel = dark ? 'Light mode' : 'Dark mode';
}
const night = () => matchMedia('(prefers-color-scheme:dark)'), themeNow = () => { let t; try { t = localStorage.getItem(THEME); } catch {} setTheme(t ? t === 'dark' : night().matches); };

// ---------- the frame ----------
// Controls have line icons that take the color of the text. Emojis are for the content.
const ICONS = { learn: 'M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zm0 0v13', practice: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-4 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0zm-4 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z', nc: 'M3.5 6 5 7.5 8 4.5M3.5 12.5 5 14l3-3M3.5 19 5 20.5l3-3M12 6h8.5M12 12.5h8.5M12 19h8.5',
  patterns: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM20 16.75a3.25 3.25 0 1 1-6.5 0 3.25 3.25 0 0 1 6.5 0z', close: 'M6 6l12 12M18 6 6 18', fold: 'M9 5l7 7-7 7', menu: 'M4 7h16M4 12h16M4 17h16', moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z', sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4', search: 'M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0zm-2 4.5 5 5' };
const icon = k => `<svg class="ico i-${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
// ---------- sizes: drag the gap between two parts of the page ----------
// KEPT keeps the pixels: left is the chapter list, right the words and the code, card the text of a step. The limits of book.css are the same as in `room`.
const KEPT = stored('leetrick-sizes'), partOf = q => document.querySelector(q), GRIPS = {
  left: { say: 'Width of the list', now: () => partOf('#side').offsetWidth, room: () => [190, Math.min(380, innerWidth - 800)], way: 1 },
  right: { say: 'Width of the code', now: () => partOf('.lright').offsetWidth, room: () => [370, partOf('.lesson').clientWidth - 394], way: -1 },
  card: { say: 'Height of the text', now: () => partOf('.stepcard').offsetHeight, room: () => [130, partOf('#steps').clientHeight - 182], way: 1, down: 1 },
};
const grip = k => `<div class="grip" data-grip="${k}" role="separator" tabindex="0" aria-orientation="${GRIPS[k].down ? 'horizontal' : 'vertical'}" aria-label="${GRIPS[k].say}" aria-valuenow="50" title="Drag to change the size, double-click to reset"></div>`;
const fit = () => { const html = document.documentElement, all = Object.keys(GRIPS).filter(k => KEPT[k] > 0); html.dataset.sizes = all.join(' '); html.dataset.side = KEPT.hidden ? 'off' : 'on'; for (const k in GRIPS) KEPT[k] > 0 ? html.style.setProperty(`--${k}`, KEPT[k] + 'px') : html.style.removeProperty(`--${k}`); };
if (typeof document !== 'undefined') fit(); // build.js reads this file, too
function grips() {
  const of = e => e.target.closest?.('.grip'), percent = g => { const { now, room } = GRIPS[g.dataset.grip], [a, z] = room(); g.setAttribute('aria-valuenow', Math.round(100 * Math.max(0, Math.min(1, (now() - a) / Math.max(1, z - a))))); };
  const set = (k, px) => { const [a, z] = GRIPS[k].room(); if (px === null) delete KEPT[k]; else KEPT[k] = Math.round(Math.max(a, Math.min(z, px))); fit(); };
  const keep = g => { try { localStorage.setItem('leetrick-sizes', JSON.stringify(KEPT)); } catch {} percent(g); dispatchEvent(new Event('sizes')); };
  let drag = null, frame = 0, tapped = 0;
  const move = () => { frame = 0; if (drag) set(drag.k, drag.old + (drag.at - drag.from) * GRIPS[drag.k].way); };
  document.addEventListener('pointerdown', e => { const g = of(e); if (!g || e.button || drag) return; const k = g.dataset.grip, at = GRIPS[k].down ? e.clientY : e.clientX; e.preventDefault(); g.setPointerCapture(e.pointerId); drag = { g, k, id: e.pointerId, from: at, at, old: GRIPS[k].now() }; g.classList.add('held'); document.body.classList.add('sizing'); });
  document.addEventListener('pointermove', e => { if (e.pointerId !== drag?.id) return; drag.at = GRIPS[drag.k].down ? e.clientY : e.clientX; if (!drag.far && Math.abs(drag.at - drag.from) < 3) return; drag.far = 1; frame ||= requestAnimationFrame(move); });
  // Two quick taps bring back the size from before. A finger has no dblclick here, so both are counted by hand.
  const end = e => { if (e.pointerId !== drag?.id) return; const { g, k, far } = drag; if (far) { cancelAnimationFrame(frame); move(); } frame = 0; drag = null; g.classList.remove('held'); document.body.classList.remove('sizing'); if (far) return keep(g); if (e.timeStamp - tapped < 400) { tapped = 0; set(k, null); keep(g); } else tapped = e.timeStamp; };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end); document.addEventListener('focusin', e => of(e) && percent(of(e)));
  document.addEventListener('keydown', e => { const g = of(e), k = g?.dataset.grip; if (!g || e.altKey || e.ctrlKey || e.metaKey) return; const by = (GRIPS[k].down ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 })[e.key]; if (e.key.startsWith('Arrow')) e.stopPropagation(); if (by) set(k, GRIPS[k].now() + by * 20 * GRIPS[k].way); else if (e.key === 'Enter') set(k, null); else return; e.preventDefault(); keep(g); });
}

// hub: the way to the home page. tab: which tab of the top bar is open. me: the open chapter, inside: its lessons.
const daysLeft = () => { const n = stored('leetrick-plan').date - dayNo(); return n > 1 ? `${n} days` : n === 1 ? 'tomorrow' : n === 0 ? 'today' : ''; }; // until your interview
function frame(hub, tab, main, { me = '', inside = '', alone } = {}) {
  const links = [['learn', 'Learn', hub || './'], ['practice', 'Practice', hub + 'practice/'], ['nc', 'NeetCode 150', hub + 'neetcode/'], ['patterns', 'Patterns', hub + 'practice/#patterns']].map(([k, t, to]) => `<a href="${to}" data-nav="${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(k)}${t}</a>`).join('');
  // One level at a time: a lesson shows the list of its own chapter, every other page shows the chapters.
  const back = tab === 'nc' ? [`${hub}neetcode/`, following() === '?blind' ? 'Blind 75' : 'NeetCode 150'] : [hub, 'All chapters'];
  return `<a class="skip" href="#main">Skip to the content</a><header id="bar"><button id="menu" ${saying()} aria-controls="side">${icon('menu')}</button><a class="logo" href="${alone ? '#home' : hub || './'}"${alone ? '' : ' aria-label="Leetrick home"'}>Leetrick</a>${alone ? '' : `<nav aria-label="Main">${links}</nav><div class="search" role="search"><input id="look" type="search" autocomplete="off" placeholder="Search a trick or number" aria-label="Search a trick or number" aria-controls="hits" title="Press / to search"><kbd aria-hidden="true">/</kbd><div id="hits" hidden></div></div><button class="look" id="find" aria-label="Search" aria-expanded="false">${icon('search')}${icon('close')}</button>`}${themeButton()}</header>
  <nav id="side" aria-label="Chapters">${alone ? '' : `<div class="links">${links}</div>${inside ? `<a class="all" href="${back[0]}"><span aria-hidden="true">←</span>${back[1]}</a>` : ''}`}${alone || inside ? '' : `<a class="${me === 'path' ? 'me' : ''}" href="${hub}path/"${me === 'path' ? ' aria-current="page"' : ''}><span aria-hidden="true">⭐</span>Must-know path<small>${pathDone()}/${STOPS.length}</small></a><a class="${me === 'plan' ? 'me' : ''}" href="${hub}plan/"${me === 'plan' ? ' aria-current="page"' : ''}><span aria-hidden="true">📅</span>Interview plan<small>${daysLeft()}</small></a>`}${CHAPTERS.filter(c => !(alone || inside) || c[0] === me).map(([slug, name, e, k, key, n]) => { const d = doneIn(key), on = slug === me;
    return `<a class="${on ? 'me' : ''}" href="${on ? '#home' : `${hub}${slug}/`}"><span aria-hidden="true">${e}</span>${safe(name)}<small>${d === n ? '✓' : `${d}/${n}`}</small></a>${on && inside ? `<div class="in" style="--k:${k}">${inside}</div>` : ''}`; }).join('')}</nav>${alone ? '' : grip('left')}<button class="veil" aria-label="Close the chapter list" tabindex="-1"></button>${main}${alone ? '' : `<nav class="dock" aria-label="Main, at the bottom">${links}</nav>`}`;
}
// The list on the left. On a wide screen, the button hides it to make room, and that's remembered (KEPT.hidden). On other screens, the list slides in above the page.
const WIDE = typeof matchMedia === 'undefined' ? {} : matchMedia('(min-width:1100px)'), saying = () => { const say = !WIDE.matches ? 'Chapters' : KEPT.hidden ? 'Show the list' : 'Hide the list'; return `aria-label="${say}" title="${say}" aria-expanded="${WIDE.matches ? !KEPT.hidden : document.body.classList.contains('menu')}"`; };
const told = () => { const b = document.getElementById('menu'); if (b) for (const [, k, v] of saying().matchAll(/([\w-]+)="([^"]*)"/g)) b.setAttribute(k, v); };
const fold = () => { if (KEPT.hidden) delete KEPT.hidden; else KEPT.hidden = 1; try { localStorage.setItem('leetrick-sizes', JSON.stringify(KEPT)); } catch {} fit(); told(); dispatchEvent(new Event('sizes')); if (!KEPT.hidden) dispatchEvent(new Event('unfold')); };
const menu = open => { document.body.classList.toggle('menu', open); told(); if (open) document.querySelector('#side a')?.focus({ preventScroll: true }); };

// You came from the NeetCode page (?nc in the address, or ?blind for the Blind 75): then “Next” follows that list, and so does the list on the left.
const following = () => document.body.dataset.list || (/^\?(nc|blind)$/.test(location.search) ? location.search : ''), listed = n => following() !== '?blind' || BLIND.has(n);

// ---------- search ----------
// INDEX comes from tricks.js, which only loads when someone searches (the home page and the NeetCode page always have it).
let loading; const withIndex = hub => typeof INDEX !== 'undefined' ? Promise.resolve() : loading ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = hub + 'tricks.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
// Whole numbers match problem numbers exactly; words match the start of any word.
const matches = (text, w) => /^\d+$/.test(w) ? new RegExp(`(^|\\D)${w}(\\D|$)`).test(text) : text.split(/[^\p{L}\p{N}]+/u).some(x => x.startsWith(w));
const ALSO = { tries: 'prefix tree', heap: 'priority queue' };
function search(text) {
  const words = text.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!words.length) return null;
  const ch = t => CHAPTERS.find(c => c[0] === t.site), about = t => `${t.name} ${t.clue} ${ch(t)[1]} ${ALSO[t.site] || ''} ${t.lc[0]}`.toLowerCase(), to = t => `${t.site}/#${t.id}`;
  const nc = INDEX.classics.filter(c => words.every(w => matches(about(c), w))).map(c => ({ t: c, nc: 1, href: `${c.site}/${listed(c.lc[0]) ? following() : ''}#${c.id}`, name: c.name, small: `LC ${c.lc[0]}, NeetCode 150` }));
  const tricks = INDEX.tricks.map(t => { const own = `${about(t)} ${t.lc[1]}`.toLowerCase(), more = t.more.map(m => m.join(' ')).join(' | ').toLowerCase(), rank = words.every(w => matches(own, w)) ? 0 : words.every(w => matches(`${own} | ${more}`, w)) ? 1 : 2, m = rank && t.more.find(m => words.some(w => matches(m.join(' ').toLowerCase(), w)));
    return { t, rank, href: to(t), name: t.name, small: m ? `Practice: LC ${m[0]}, ${m[1]}` : `LC ${t.lc[0]}, ${t.lc[1]}` }; }).filter(x => x.rank < 2).sort((a, b) => a.rank - b.rank);
  const base = words.join('') === 'the' ? [] : CHAPTERS.filter(([site, name]) => words.every(w => matches(`${name} ${ALSO[site] || ''} the basics`.toLowerCase(), w))).slice(0, 3).map(([site, name]) => ({ t: { emoji: '🌱' }, href: `${site}/#basics`, name: `${name}: the basics`, small: 'What it is, and when to use it' }));
  return [...base, ...nc, ...tricks];
}
// The frame's own buttons. hub: the way to the home page.
function wire(hub) {
  grips(); WIDE.addEventListener('change', () => { menu(false); told(); });
  night().addEventListener('change', themeNow); addEventListener('storage', e => { if (e.key === THEME) themeNow(); }); addEventListener('pageshow', e => { if (e.persisted) themeNow(); });
  document.addEventListener('click', e => { if (!e.target.closest?.('#theme')) return; const dark = !isDark(); try { dark === night().matches ? localStorage.removeItem(THEME) : localStorage.setItem(THEME, dark ? 'dark' : 'light'); } catch {} setTheme(dark); });
  const hits = () => document.getElementById('hits'), close = () => { const h = hits(); if (h) h.hidden = true; }, TRY = '<p>Try a clue, like “exactly k” or “palindrome”, or a LeetCode number.</p>';
  // On a phone, the search is behind a button, and it takes the whole top bar.
  const finding = open => { document.body.classList.toggle('finding', open); const b = document.getElementById('find'); if (!b) return; b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', open ? 'Close the search' : 'Search'); if (open) document.getElementById('look').focus(); else close(); };
  document.addEventListener('focusin', e => { if (e.target.id === 'look' && !e.target.value) { hits().hidden = false; hits().innerHTML = TRY; } });
  if (location.hash === '#stuck') document.getElementById('find').offsetParent ? finding(true) : document.getElementById('look').focus(); // the search used to be a part of the home page
  document.addEventListener('click', e => { if (e.target.closest('.skip')) { e.preventDefault(); const m = document.querySelector('main'); m.tabIndex = -1; m.focus(); return; } if (e.target.closest('#menu')) return WIDE.matches ? fold() : menu(!document.body.classList.contains('menu')); if (e.target.closest('#find')) return finding(!document.body.classList.contains('finding')); if (e.target.closest('.veil,#side a')) menu(false); if (!e.target.closest('.search') || e.target.closest('#hits a')) finding(false); });
  document.addEventListener('input', async e => { if (e.target.id !== 'look') return; const box = e.target; try { await withIndex(hub); } catch { hits().hidden = false; hits().innerHTML = '<p>The search didn’t load. Check your connection.</p>'; loading = null; return; }
    const list = search(box.value), h = hits(); h.hidden = false; h.innerHTML = !list ? TRY : list.slice(0, 40).map(x => `<a href="${hub}${x.href}"><span aria-hidden="true">${x.nc ? '✅' : x.t.emoji}</span><b>${safe(x.name)}</b><small>${safe(x.small)}</small></a>`).join('') || '<p>Nothing matches. Try a shorter word, like “sum” or “longest”.</p>'; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (e.target.id === 'look') { e.preventDefault(); e.target.value = ''; } if (document.body.classList.contains('menu')) { menu(false); document.getElementById('menu').focus(); } if (document.body.classList.contains('finding')) { finding(false); document.getElementById('find').focus(); } close(); }
    const box = document.getElementById('look'); if (!box?.offsetParent) return;
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !e.target.matches('input,textarea'))) { e.preventDefault(); box.focus(); box.select(); }
    if (!e.target.closest('.search')) return; const all = [...hits().querySelectorAll('a')], i = all.indexOf(e.target);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); (all[i + (e.key === 'ArrowDown' ? 1 : -1)] || (i > 0 ? all[i] : box)).focus(); }
    if (e.key === 'Enter' && e.target === box && all[0]) all[0].click();
  });
}

// Colors for Python code.
// The lines that belong together: a long statement can take several lines, and an if also takes the one line under it.
const whole = (code, i) => {
  const deep = l => [...l.replace(/'[^']*'|"[^"]*"|#.*$/g, '')].reduce((n, c) => n + ('([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0), 0), inside = l => l.search(/\S/);
  const one = i => { let open = 0, from = 0; for (let j = 0; j < code.length; j++) { if (!open) from = j; open += deep(code[j]); if (j >= i && !open) return [from, j]; } return [i, i]; };
  const [from, to] = one(i); if (!/^\s*(if|elif|else)\b/.test(code[from]) || !/:\s*(#.*)?$/.test(code[to]) || !code[to + 1]) return [from, to];
  const [, end] = one(to + 1); return inside(code[end + 1] || '') > inside(code[from]) ? [from, to] : [from, end];
};
// Each line of the code as [indent, spaces, the rest]. Lines that go on inside of a bracket move closer if they would be too long, and always on phones.
const indents = code => { const out = []; for (let i = 0; i < code.length;) {
  const [, last] = whole(code.map(l => l.replace(/:\s*(#.*)?$/, '')), i), end = Math.max(last, i), at = l => l.search(/\S|$/), first = at(code[i]), more = code.slice(i + 1, end + 1), least = Math.min(...more.map(at)), body = /:\s*(#.*)?$/.test(code[end]) ? 2 : 0, near = more.some(l => l.length > 47) ? Math.max(0, least - first - 4 - body) : 0;
  out.push([first, first / 2], ...more.map(l => [at(l) - near, first / 2 + 2 + body + (at(l) - least) / 2])); i = end + 1; } return out.map(([w, s]) => `--in:${w};--sm:${s}`); };
const spaces = html => html.replace(/^ +/, s => `<span class="in">${s}</span>`);
const paintCode = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/("[^"]*"|'[^']*')|\b(def|class|while|for|in|if|elif|else|return|not|is|and|or|from|import|break|continue|lambda|True|False|None|self)\b|\b(\d[\d.e-]*)\b/g,
    (m, a, b) => `<span class="${a ? 'st' : b ? 'kw' : 'nu'}">${m}</span>`);
function BOOK(site) {
const app = document.getElementById('app'), $ = s => app.querySelector(s), HUB = window.LEETRICK_HUB || '';
const KEY = site.key, no = CHAPTERS.findIndex(c => c[0] === site.slug) + 1, [, NAME, EMOJI, COLOR] = CHAPTERS[no - 1];
let solved = stored(KEY);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(solved)); } catch {} };
const BASE = { id: 'basics', quiz: BASICS.quiz }; // the first page of the chapter, for beginners. It doesn’t count as a trick
const isDone = L => L.quiz.every((_, i) => solved[L.id + i]);
// The NeetCode 150 problems of this chapter: [problem, tip] from lessons.js, and the page with its animation from classics.js, or the trick that already solves it.
const NC = CLASSICS.map(([p, tip]) => { const X = CLASSIC_PAGES[p[0]], own = typeof X === 'string'; return { p, tip, own, X, under: own ? X : X.under, href: own ? X : `lc-${p[0]}`, done: () => own ? isDone(LESSONS.find(L => L.id === X)) : solved[`lc-${p[0]}`] }; });
let mine = {}; const strong = href => !!mine[`${site.slug}/${href}`], tickOf = c => (c.done() ? WATCHED : '') + (strong(c.href) ? KNOWN : '');
let guess = false; try { guess = !!localStorage.getItem('leetrick-guess'); } catch {}
let timer = null, keys = null, sizer = null, speed = 5; try { speed = +localStorage.getItem('leetrick-speed') || 5; } catch {}
let here = null, resume = null; // which lesson and step is open, so a page update doesn't lose your place
// LeetCode opens in a new tab, so the lesson stays where it is.
const AWAY = 'target="_blank" rel="noopener"', url = s => `https://leetcode.com/problems/${s}/`, groups = [...new Set(LESSONS.map(L => L.group))];

// The list on the left: the sections of this chapter, with their tricks, and the NeetCode problems on a line below their trick.
// Only the section you're in is open, and the ones that you opened yourself.
const opened = new Set(), part = g => LESSONS.filter(L => L.group === g), under = L => NC.filter(c => c.under === L.id && !c.own);
const tally = g => { const all = part(g), done = all.filter(isDone).length; return done === all.length ? '✓' : `${done}/${all.length}`; };
// In the NeetCode list, there are only its problems, and the next chapter.
const problems = open => { const mine = theList().filter(x => x[0] === site.slug), next = theList()[theList().indexOf(mine.at(-1)) + 1];
  return mine.map(([, id, name, n]) => { const c = NC.find(c => c.p[0] === n); return `<a href="#${id}" class="${c.done() ? 'ok' : ''}" ${id === open ? 'aria-current="page"' : ''}><span aria-hidden="true">${FACE[c.p[3]]}</span>${safe(name)}</a>`; }).join('') + (next ? `<a class="onward" href="${listLink(next)}"><span aria-hidden="true">→</span>${safe(CHAPTERS.find(c => c[0] === next[0])[1])}</a>` : ''); };
const inside = open => { if (inList()) return problems(open); const row = (href, ok, text) => `<a href="#${href}" class="${ok ? 'ok' : ''}" ${href === open ? 'aria-current="page"' : ''}>${text}</a>`;
  return row('basics', isDone(BASE), '<span aria-hidden="true">🌱</span>The basics') + groups.map((g, i) => { const mine = part(g).some(L => L.id === open || under(L).some(c => c.href === open));
    return `<details data-part="${i}" ${mine || opened.has(i) ? 'open' : ''}><summary>${icon('fold')}<span>${g}</span><small title="Tricks learned">${tally(g)}</small></summary>${part(g).map(L => { const nc = under(L); return row(L.id, isDone(L), `<span aria-hidden="true">${L.emoji}</span>${L.name}`) + (nc.length ? `<div class="subs">${nc.map(c => row(c.href, c.done(), c.p[1])).join('')}</div>` : ''); }).join('')}</details>`; }).join(''); };
app.addEventListener('click', e => { const d = e.target.closest('#side summary')?.parentElement; if (d) opened[d.open ? 'delete' : 'add'](+d.dataset.part); });
// The whole list from top to bottom: each trick, then the NeetCode problems under it. "Next" always goes one line down.
const LIST = [['basics', '🌱', 'The basics'], ...groups.flatMap(g => part(g).flatMap(L => [[L.id, L.emoji, L.name], ...under(L).map(c => [c.href, '🔥', c.p[1], c])]))];
const inList = () => HUB && following(), theList = () => PROBLEMS.filter(x => listed(x[3]));
const listLink = ([to, id], q = following()) => to === site.slug && q === location.search ? `#${id}` : `${to === site.slug ? '' : `${HUB}${to}/`}${q}#${id}`;
// A page that isn't in the list, like the trick behind a problem, is a detour: “Next” brings you back to the problem.
let before = null;
const nextInList = id => { const all = theList(), mine = all.filter(x => x[0] === site.slug), i = all.findIndex(x => x[0] === site.slug && x[1] === id);
  if (i < 0) { const b = all.includes(before) ? before : mine.find(x => NC.some(c => c.p[0] === x[3] && c.under === id)) || mine[0]; return [listLink(b), `Back to ${b[2]}`]; }
  const n = all[i + 1]; return !n ? [`${HUB}neetcode/`, 'the end of the list 🎉'] : [listLink(n), n[0] === site.slug ? `Next: ${n[2]}` : `Next: ${CHAPTERS.find(c => c[0] === n[0])[2]} ${n[2]}`]; };
// Above the title: where you are in the list. On a detour, or without a list, it's the chapter.
const placeIn = (id, usual) => { const all = inList() ? theList() : [], i = all.findIndex(x => x[0] === site.slug && x[1] === id); return i < 0 ? `<a href="#home">Chapter ${no} ${EMOJI} ${safe(NAME)}</a>, ${usual}` : `<a href="${HUB}neetcode/">${following() === '?blind' ? 'Blind 75' : 'NeetCode 150'}</a>, problem ${i + 1} of ${all.length}`; };
// At the end of a problem that you didn't open from the list: a way into it.
const intoList = id => { if (!HUB || inList()) return ''; const i = PROBLEMS.findIndex(x => x[0] === site.slug && x[1] === id), n = PROBLEMS[i + 1]; return i < 0 || !n ? '' : jumpto(listLink(n, '?nc'), '✅', 'Next in the NeetCode 150', safe(n[2])); };
const countOf = () => { if (!inList()) return; const all = NC.filter(c => listed(c.p[0])), d = all.filter(c => c.done()).length, el = $('#side .me small'); if (el) el.textContent = d === all.length ? '✓' : `${d}/${all.length}`; };
const visit = to => { if (to[0] === '#') location.hash = to; else location.href = to; };
const nextOf = id => { if (inList()) return nextInList(id); const n = LIST[LIST.findIndex(x => x[0] === id) + 1]; return n ? [`#${n[0]}`, `Next: ${n[1]} ${n[2]}`] : ['#home', 'Back to all tricks']; };
// Where the last button of a page goes.
const onPath = id => { const stop = walking() ? stopOf(site.slug, id) : -1, way = stop >= 0 && stopLink(stop + 1); return way && [way[0], `Next on the path: ${way[1]}`]; }, onward = id => planned() ? toPlan() : onPath(id) || nextOf(id);
// The button that's always there, for the next question: [where, its name, what it says]. In the NeetCode list, that's the order of NeetCode. Without it, it goes down the chapter list: from a NeetCode problem to the next one, then to the next chapter (#question is its first one). From another page, it's the next line.
const isProblem = id => PROBLEMS.some(x => x[0] === site.slug && x[1] === id);
const nextUp = id => { const way = onPath(id), next = nextOf(id);
  if (inList()) return [...next, /^Next/.test(next[1]) ? 'Next question' : /^Back/.test(next[1]) ? 'To the question' : 'End of the list'];
  if (planned()) return [...toPlan(), 'To your plan']; if (way) return [...way, 'Next trick'];
  if (isProblem(id)) { const n = LIST.slice(LIST.findIndex(x => x[0] === id) + 1).find(x => isProblem(x[0])), c = HUB && CHAPTERS[CHAPTERS.findIndex(c => c[0] === site.slug) + 1];
    if (n) return [`#${n[0]}`, `Next: ${n[2]}`, 'Next question']; if (c) return [`${HUB}${c[0]}/#question`, `Next chapter: ${c[2]} ${c[1]}`, 'Next question']; if (HUB) return [`${HUB}neetcode/`, 'All of the NeetCode 150', 'End of the list']; }
  return [...next, next[0] === '#home' ? 'All tricks' : isProblem(next[0].slice(1)) ? 'Next question' : 'Next trick']; };
// The other way: the question before this one, in the same order. Null at the start of a list, on a detour, and when you came from your plan.
const lastUp = id => { if (planned()) return null; const stop = walking() ? stopOf(site.slug, id) : -1, at = LIST.findIndex(x => x[0] === id);
  if (inList()) { const all = theList(), i = all.findIndex(x => x[0] === site.slug && x[1] === id), b = all[i - 1]; return b ? [listLink(b), `Previous: ${b[2]}`, 'Previous question'] : null; }
  if (stop >= 0) { const way = stop && stopLink(stop - 1); return way ? [way[0], `Before this on the path: ${way[1]}`, 'Previous trick'] : null; }
  if (isProblem(id)) { const b = LIST.slice(0, at).findLast(x => isProblem(x[0])), c = HUB && CHAPTERS[CHAPTERS.findIndex(c => c[0] === site.slug) - 1]; return b ? [`#${b[0]}`, `Previous: ${b[2]}`, 'Previous question'] : c ? [`${HUB}${c[0]}/#last-question`, `Previous chapter: ${c[2]} ${c[1]}`, 'Previous question'] : null; }
  const b = LIST[at - 1]; return b ? [`#${b[0]}`, `Previous: ${b[1]} ${b[2]}`, isProblem(b[0]) ? 'Previous question' : 'Previous trick'] : null; };
// You came from the must-know path (?path in the address): then "Next" goes on to its next stop. In the chapter list, you leave the path.
// ?plan is the same for the interview plan: then “Next” brings you back to it.
const walking = () => HUB && location.search === '?path', planned = () => HUB && location.search === '?plan', toPlan = () => [`${HUB}plan/`, 'Back to your plan 📅'], leave = () => { if (walking() || planned() || inList()) history.replaceState(null, '', location.pathname + location.hash); };
const stopLink = i => { const s = STOPS[i]; return s ? [`${s.site === site.slug ? '' : `${HUB}${s.site}/`}?path#${s.id}`, STOP_NAMES[i]] : [`${HUB}path/`, 'the end 🎉']; };
const level = id => { const i = stopOf(site.slug, id), say = i >= 0 ? `⭐ Must know, ${i + 1} of ${STOPS.length}` : isRare(site.slug, id) ? '🦄 Rare' : '👍 Good to know'; return HUB ? `<a href="${HUB}path/" title="How useful is it in interviews? See the must-know path">${say}</a>` : `<span>${say}</span>`; };
app.addEventListener('click', e => { if (e.target.closest('#side .in a') && !inList()) leave(); });
function put(main, open) {
  const top = $('#side')?.scrollTop, look = $('#look')?.value || '';
  const spot = inList() && theList().find(x => x[0] === site.slug && x[1] === open); if (spot) before = spot;
  app.innerHTML = frame(HUB, inList() ? 'nc' : 'learn', main, { me: site.slug, inside: open ? inside(open) : '', alone: !HUB }); if (look && $('#look')) $('#look').value = look;
  countOf(); if (top !== undefined) $('#side').scrollTop = top; spotted();
}
// The page that you're on is always visible in the list.
const spotted = () => { const side = $('#side'), cur = $('#side [aria-current="page"]:not(.links *)') || $('#side .me'); if (!cur?.offsetParent) return;
  const c = cur.getBoundingClientRect(), s = side.getBoundingClientRect(); if (c.top < s.top + 40 || c.bottom > s.bottom - 40) side.scrollTop += c.top - s.top - s.height / 3;
};
addEventListener('unfold', spotted);
const ticked = () => { const a = $('#side .in [aria-current]'), d = a?.closest('details'), n = LESSONS.filter(isDone).length; if (!a) return; a.classList.add('ok'); if (d) d.querySelector('small').textContent = tally(groups[d.dataset.part]); $('#side .me small').textContent = n === LESSONS.length ? '✓' : `${n}/${LESSONS.length}`; countOf(); };

// ---------- the chapter's first page ----------
const shown = new Map(); // the sections that you opened or folded yourself
let only = false; // only the must-know tricks
const star = id => stopOf(site.slug, id) >= 0 ? '\u00a0<span class="mk"><span class="sr">must know</span><span aria-hidden="true" title="Must know">⭐</span></span>' : isRare(site.slug, id) ? '\u00a0<span class="mk"><span class="sr">rare</span><span aria-hidden="true" title="Rare: seldom asked in interviews">🦄</span></span>' : '';
function home() {
  leave();
  mine = known(); const done = LESSONS.filter(isDone).length, next = LESSONS.find(L => !isDone(L));
  document.title = `${NAME} | Leetrick`;
  put(`<main class="wide" style="--k:${COLOR}"><section><div class="head"><div class="mini" aria-hidden="true">${EMOJI}</div><div><p class="kick">Chapter ${no}</p><h1>${safe(NAME)}</h1><p class="pen">${done ? done === LESSONS.length ? `All ${done} tricks learned. Well done! 🎉` : `${done} of ${LESSONS.length} tricks learned` : `${LESSONS.length} tricks, and the NeetCode 150 problems that go with them`}</p></div></div>
    <div class="starts"><a class="go" href="#${(next || LESSONS[0]).id}">${next ? `${done ? 'Go on with' : 'Start with'} ${next.emoji} ${next.name} →` : 'Visit the first trick again →'}</a><a class="btn" href="#basics">${isDone(BASE) ? 'The basics 🌱 ✓' : 'New here? The basics 🌱'}</a>${HUB ? `<a class="btn" href="${HUB}practice/#sheets/${site.slug}">Cheat sheet 📄</a>` : ''}<button id="togame">Play the game 🎲</button></div></section>
  <section><div class="over"><h2>Which trick does your problem need?</h2><div class="pair"><button id="stars" aria-pressed="false" aria-label="Only the must-know tricks">Only ⭐</button><button id="openall"></button></div></div><p class="lead">Match your problem to a clue. Solve both exercises of a trick to earn a ✓. A 🔥 is a NeetCode 150 problem. ${HUB ? `A ⭐ is on the <a href="${HUB}path/">must-know path</a>` : 'A ⭐ is a must-know trick'}, and a 🦄 is seldom asked.</p>
    ${groups.map((g, i) => `<details class="group panel" data-part="${i}" ${shown.get(i) ?? g === (next || LESSONS[0]).group ? 'open' : ''}><summary>${icon('fold')}<h3>${g}</h3><span class="peek" aria-hidden="true">${part(g).map(L => L.emoji).join(' ')}</span><small title="Tricks learned">${tally(g)}</small></summary><ul>${part(g).map(L => { const own = NC.some(c => c.own && c.href === L.id);
      return `<li${stopOf(site.slug, L.id) < 0 ? ' data-more' : ''}><a href="#${L.id}"><span class="em" aria-hidden="true">${L.emoji}</span><b>${L.name}${star(L.id)}</b><span class="clue">${md(L.signal)}</span><small${own ? ' title="NeetCode 150"' : ''}>${own ? '🔥 ' : ''}${FACE[L.lc[3]]} ${L.lc[0]}</small><span class="tick">${isDone(L) ? '<span class="sr">done</span><span aria-hidden="true">✓</span>' : ''}${strong(L.id) ? KNOWN : ''}</span></a>${NC.filter(c => c.under === L.id && !c.own).map(c => `<a class="sub" href="#${c.href}"><span class="em" aria-hidden="true">🔥</span><span>${c.p[1]}</span><small>${FACE[c.p[3]]} ${c.p[0]}</small><span class="tick">${tickOf(c)}</span></a>`).join('')}</li>`; }).join('')}</ul></details>`).join('')}</section>
  <section class="panel game" id="game"><p class="kick">A small game in three rounds 🎲</p><h2 id="gname"></h2><div class="tabs rounds" id="rounds" role="tablist" aria-label="Rounds"></div><div id="round" role="tabpanel"></div></section>
  <section><h2>Four bugs that bite everyone 🐛</h2><div class="bugs">${site.bugs.map(b => `<div class="panel"><h3>${md(b[0])}</h3><p>${md(b[1])}</p></div>`).join('')}</div></section></main>`);
  // The section with your next trick is open. To compare all the clues, open all of them.
  const folds = [...app.querySelectorAll('.group')], every = () => folds.every(d => d.open), label = () => { $('#openall').textContent = every() ? 'Fold all' : 'Open all'; };
  $('#openall').onclick = () => { const to = !every(); folds.forEach((d, i) => { d.open = to; shown.set(i, to); }); label(); }; label();
  folds.forEach((d, i) => d.firstElementChild.onclick = () => { shown.set(i, !d.open); setTimeout(label); });
  // Only the must-know tricks: the others and the empty sections are hidden.
  const thin = () => { const b = $('#stars'); b.setAttribute('aria-pressed', only); $('main').classList.toggle('thin', only); app.querySelectorAll('.group li[data-more]').forEach(li => { li.hidden = only; }); folds.forEach(d => { d.hidden = only && !d.querySelector('li:not([data-more])'); if (only) d.open = true; }); $('#openall').hidden = only; };
  $('#stars').onclick = () => { only = !only; if (!only) folds.forEach((d, i) => { d.open = shown.get(i) ?? groups[i] === (next || LESSONS[0]).group; }); thin(); label(); }; if (only) thin();
  $('#togame').onclick = () => $('#game').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  ROUNDS(site, app);
}

// ---------- a page with an animation: a trick, or a NeetCode 150 problem ----------
const bigO = (cost, id) => { const X = COSTS[id], m = (X ? X.is[0].split('practically ').pop() : cost).replace(/`/g, '').match(X ? /O\((?:[^()]|\([^()]*\))*\)/ : /^O\([^)]*\)(?=( time)?([.,;]|$))/); return m && m[0].length < 34 ? X ? `<button data-open="cost" title="Time. Tap to see why">⏱ ${safe(m[0])}</button>` : `<span title="Time">⏱ ${safe(m[0])}</span>` : ''; };
// The time and the space of a NeetCode problem (cost.txt), line by line, and how many steps both ways really took (races.json).
const LADDER = [['O(1)', 'the same', '1'], ['O(log n)', 'one step more', '10'], ['O(n)', 'twice as many', '1,000'], ['O(n log n)', 'a bit more than twice', '10,000'], ['O(n²)', '4 times as many', '1,000,000'], ['O(2ⁿ)', 'it explodes', 'forever']];
const O = t => t.replace(/O\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, '<span class="nb">$&</span>'), timesOf = x => x < 1.15 ? 'about as many' : `${x < 10 ? +x.toFixed(1) : Math.round(x).toLocaleString('en-US')} times as many`;
function costs(id, n) {
  const X = COSTS[id]; if (!X) return ''; const say = t => O(md(t)), para = L => L.map(t => `<p>${say(t)}</p>`).join(''), R = RACES[n], [a, b] = R ? [R.rows[0], R.rows.at(-1)] : [], num = x => x.toLocaleString('en-US'), lim = SIMPLE[n]?.[2]?.[1].match(/^With (.*), that’s /)?.[1].replace(/(?<![\wα-ω])([a-zA-Z]) ≤ /g, (m, x) => new RegExp(`(?<!\\w)${x}(?![\\w’])`).test(X.names) ? m : 'up to '), most = SIMPLE[n]?.[3];
  const big = t => { const [o] = t.match(/O\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/), at = t.indexOf(o); return `<b class="${o.length > 13 ? 'long' : ''}">${at ? `<small>${safe(t.slice(0, at))}</small>` : ''}${safe(o.replace(/(log|[·+−/]) /g, '$1\u00a0'))}</b>${t.slice(at + o.length) ? `<small>${O(safe(t.slice(at + o.length).replace(/^, /, '')))}</small>` : ''}`; };
  return `<div class="bigo"><div><span>⏱️ Time</span>${big(X.is[0])}</div><div><span>💾 Space</span>${big(X.is[1])}</div></div><p class="names">${say(X.names)}</p><details class="deep"><summary>New to Big O? Start here</summary><p>Big O doesn’t count seconds. It says <b>how the number of steps grows</b> when the input grows. Imagine that your input gets twice as large:</p><div class="steps"><table><thead><tr><th>Time</th><th>Twice the input</th><th>Steps for n = 1,000</th></tr></thead><tbody>${LADDER.map(([o, t, k]) => `<tr${o === X.is[0] ? ' class="me"' : ''}><th scope="row"><span class="nb">${o}</span></th><td>${t}</td><td>${k}</td></tr>`).join('')}</tbody></table></div><ul><li>Two loops <b>one after the other</b>: you add them.</li><li>A loop <b>inside</b> another one: you multiply them. But only if the inner one begins again each time!</li><li>Fixed numbers and smaller parts disappear: 3 · n + 20 is just O(n).</li><li>A look into a set or a dictionary counts as one step. That’s true on average.</li><li>For the space, you only count what you need <b>extra</b>. The input doesn’t count, and the answer usually doesn’t, either.</li></ul></details>
    <h2>⏱️ Why this time?</h2><ul class="lines">${X.rows.map(([line, often, why]) => `<li><p><code>${paintCode(line)}</code><b>${say(often)}</b></p>${say(why)}</li>`).join('')}</ul>${para(X.time)}
    ${R?.rows.length > 1 && b[0] > a[0] ? `<h2>📈 We counted the steps</h2><div class="steps"><table><thead><tr><th>${safe(R.what[0].toUpperCase() + R.what.slice(1))}</th><th>🐢 Slow way</th><th>🐇 This way</th></tr></thead><tbody>${R.rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${num(x)}</td>` : `<th scope="row">${num(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div><p>From the first row to the last one, the input gets <b>${timesOf(b[0] / a[0]).replace(/ as many$/, '')}</b> as large. The slow way needs ${timesOf(b[1] / a[1])} steps, and this way needs <b>${timesOf(b[2] / a[2])}</b>.${X.counted.length ? ` ${say(X.counted[0])}` : ''}</p>` : ''}
    ${lim && most ? `<p>And with LeetCode’s largest input? ${most.replace(/^Here, that’s/, `With ${O(safe(lim))}, that’s`)}</p>` : ''}
    <h2>💾 Why this space?</h2>${para(X.space)}${X.hidden.length ? `<p class="when"><b>🕵️ One more thing</b>${say(X.hidden[0])}</p>` : ''}
    <h2>💬 Say it in the interview</h2><blockquote>${say(X.say[0])}</blockquote>`;
}
const toCosts = id => { const X = COSTS[id]; return X ? `<button class="jumpto" data-open="cost"><span aria-hidden="true">⏱️</span><span>What does it cost?<small>Time ${O(safe(X.is[0]))}, space ${O(safe(X.is[1]))}. See why, line by line.</small></span></button>` : ''; };
const problem = ([n, , slug, diff, prem]) => `<a href="${url(slug)}" ${AWAY} title="Open on LeetCode, in a new tab">${FACE[diff]} LC ${n}${prem ? ' 🔒' : ''} ↗</a>`;
// tabs: [[id, name, html], …] for everything but the steps, which are always in the middle.
// Which lines light up: RAN is recorded from the running code (practice/steps.py). "5,6|3": 5 and 6 run in this step, and 3 ran on the way there.
const RUNS = '<span><i></i>runs now</span><span><i class="by"></i>ran on the way</span>';
function page({ id, kick, title, pills, prob, fig, code, tip, learn, more, cost = '', steps, jump, eg, egNote, ways = '', whatif = '', remember = '💡 <b>Remember:</b>', keynote = `${RUNS}<span><u>the key line</u></span>` }) {
  document.title = `${title} | Leetrick`; const n = steps.length;
  put(`<main class="lesson" data-tab="learn"><div class="lmid"><div class="ttl"><div><p class="kick">${kick}</p><h1>${title}</h1></div><p class="pills">${pills}</p></div>${ways}<p class="prob">${prob.replace(/<code>([^<]{1,12})<\/code>/g, '<code class="nb">$1</code>')}</p>${example(eg, egNote, 1)}
    <div class="panel stage"><div class="tools${eg && !egNote && /^<code>\w+\([^]*<\/code>$/.test(fig) ? ' call' : ''}"><p class="fig">${fig}</p></div><div id="view"></div><div id="mem"></div></div>
    <div class="panel track"><div><button id="play">▶ Play</button><output id="count" class="sr" for="scrub"></output><label>Speed <input id="speed" type="range" min="1" max="10" value="${speed}"></label><button id="jump">${jump}</button></div>
      <div class="dots${n > 14 ? ' many' : n > 10 ? ' some' : ''}" style="--n:${n}">${steps.map((_, i) => `${i ? '<u></u>' : ''}<i aria-hidden="true">${i + 1}</i>`).join('')}<input id="scrub" type="range" min="0" max="${n - 1}" value="0" aria-label="Step"></div></div></div>
  <div class="lright">${grip('right')}<div class="tabs" role="tablist" aria-label="Parts of this page">${[['learn', learn[0]], ['steps', '🎬 Steps'], ...cost ? [['cost', '⏱️ Big O']] : [], ['more', more[0]]].map(([k, t]) => `<button role="tab" id="t-${k}" aria-controls="${k}" data-tab="${k}">${cost ? `<i aria-hidden="true">${t.split(' ')[0]}</i> ${t.slice(t.indexOf(' ') + 1)}` : t}</button>`).join('')}</div>
    <section class="pane panel" id="learn" role="tabpanel" aria-labelledby="t-learn" tabindex="0">${learn[1]}</section>
    <section class="pane" id="steps" role="tabpanel" aria-labelledby="t-steps"><div class="panel stepcard"><p class="kick" id="nth"></p><div aria-live="polite" aria-atomic="true"><h2 id="head"></h2><p id="note"></p></div>${steps[0].delta ? '<p id="delta"></p>' : ''}<p class="keyidea">${remember} ${tip}</p>${whatif ? `<div id="whatif" hidden>${whatif}</div>` : ''}<div id="quiz" aria-live="polite"></div></div>${grip('card')}
      <div class="panel codebox"><header>The code<button id="guess" hidden></button><button id="copy">Copy</button></header><pre tabindex="0" aria-label="Python code">${code}</pre><p class="keynote">${keynote}</p></div></section>
    ${cost ? `<section class="pane panel" id="cost" role="tabpanel" aria-labelledby="t-cost" tabindex="0">${cost}</section>` : ''}
    <section class="pane panel" id="more" role="tabpanel" aria-labelledby="t-more" tabindex="0">${more[1]}</section>
    <div class="goes"><div class="hops"><button id="last" hidden></button><button id="skip"></button></div><button id="back" title="Left arrow key">← Back</button><button id="fwd" class="main" title="Right arrow key"></button></div></div></main>`, id.split('/')[0]); wordy($('main.lesson'));
}
// The question itself. If its last sentence only repeats the input, the example already says it.
const asks = t => md(t.replace(/ Here: (.+)\.$/, (all, x) => /\d\)/.test(x) || x.replace(/`[^`]*`|\w+ (?:=|is) [−-]?\d+/g, '').replace(/\b(?:and|with|plus|into)\b|[\s,]/g, '') ? all : ''));
const jumpto = (to, e, t, small) => `<a class="jumpto" href="${to}"${to.startsWith('https:') ? ` ${AWAY}` : ''}><span aria-hidden="true">${e}</span><span>${t}<small>${small}</small></span></a>`;
// The link from a lesson to its page in the pattern book.
const toPattern = id => { const p = HUB && PATTERN_OF[id], nc = id.startsWith('lc-') || CLASSICS.some(([p]) => CLASSIC_PAGES[p[0]] === id); return p ? (nc ? jumpto(`${HUB}practice/#code/${site.slug}/${id}`, '⌨️', 'Write the code yourself', 'In three levels, with tests') : '') + jumpto(`${HUB}practice/#patterns/${p[0]}`, p[1], p[2], 'The pattern: when it fits, and when it breaks') : ''; };
const codeRows = (lines, keyLine, bugs) => { const code = lines.map(l => l[0]), [from, to] = keyLine < 0 ? [1, 0] : whole(code, keyLine), pad = indents(code); return code.map((l, i) => `<div style="${pad[i]}">${spaces((bugs ? bugs.includes(i) : i >= from && i <= to) ? l.match(/^ */)[0] + `<u class="key">${paintCode(l.trim())}</u>` : paintCode(l)) || ' '}</div>`).join(''); };
// Every step has a short headline. heads.txt picks it by the step's tag, and by words in its text.
const headlines = (id, steps) => steps.forEach(s => { const text = s.note.replace(/\*\*|`/g, ''); s.head = HEADS[id].find(([tag, , words]) => tag === s.tag && (!words || text.includes(words)))[1]; });
// A NeetCode problem begins with the simple way: how it works, what it costs, and what it wastes. simple.txt has the texts.
const pace = cost => cost ? `<p class="pace${cost[3] ? ' fine' : ''}"><b>${cost[0]}</b><span>${cost[1].replace(/((?:[a-z], )*[a-z]) ≤ ([\d,]*\d)/g, '<span class="nb">$&</span>')} <b>${cost[2]}</b></span></p>` : '';
// The switch between the slow way and the better way. SLOW_WAYS has the numbers of the problems with a slow way.
const canBuild = n => typeof BUILD !== 'undefined' && BUILD[n];
const ways = (n, id, on = '') => SLOW_WAYS.includes(n) ? `<nav class="ways" aria-label="Ways to solve it">${[['/slow', '🐢 Slow <b>way</b>'], ['', '🐇 Better <b>way</b>'], ...typeof WRONG !== 'undefined' && WRONG[n] ? [['/wrong', '💥 Wrong <b>way</b>']] : [], ...RACES[n] ? [['/race', '🏁 Race']] : [], ...canBuild(n) ? [['/build', '🧩 Build <b>it</b>']] : []].map(([to, t]) => `<a href="#${id}${to}"${to === on ? ' aria-current="page"' : ''}><i aria-hidden="true">${t.split(' ')[0]}</i> <span>${t.slice(t.indexOf(' ') + 1)}</span></a>`).join('')}</nav>` : '';
// The long explanation of a page (topics/*/explain.txt), before the animation. Without one, the short idea has to do.
const PART = { try: '👣 Try it by hand', why: '🔑 Why it works', code: '🐍 In the code', other: '🔄 Another way to see it' };
// A line with moves can be tapped: [text, [[step, move], …]]. The picture then plays these moves.
const tapped = ([text, moves]) => `<li class="see" data-moves="${moves.map(m => m.join('.')).join(' ')}"><span>${md(unbroken(text))}</span> <button aria-label="Show this line in the picture" title="Show it in the picture">▶</button></li>`;
// A short sum stays on one line.
const unbroken = t => t.replace(/−?\d+ [+−×÷] −?\d+ = (?:\*\*)?−?\d+/g, x => x.replace(/ /g, '\u00a0'));
function explained(id, short) {
  const E = typeof EXPLAIN !== 'undefined' && EXPLAIN[id]; if (!E) return `<div class="idea">${short.map(p => `<p>${md(p)}</p>`).join('')}</div>`;
  const list = x => x.map(t => Array.isArray(t) ? tapped(t) : `<li>${md(unbroken(t))}</li>`).join(''), some = x => x.some(Array.isArray), draw = { p: x => `<p>${md(unbroken(x))}</p>`, h: x => `<h3>${PART[x]}</h3>`, ol: x => `${some(x) ? '<p class="taphint">Tap a line, and the picture shows it.</p>' : ''}<ol${some(x) ? ' class="taps"' : ''}>${list(x)}</ol>`, ul: x => `<ul>${list(x)}</ul>`, pic: x => `<pre class="sketch">${safe(x.join('\n'))}</pre>` };
  const all = L => L.map(([kind, x]) => draw[kind](x)).join(''), k = E.findIndex(([kind, x]) => kind === 'h' && x === 'other');
  return `<div class="idea">${all(k < 0 ? E : E.slice(0, k))}${k < 0 ? '' : `<button class="again" aria-expanded="false"><span aria-hidden="true">🔄</span><span>Still unclear? <b>Explain it another way</b></span></button><div class="other" hidden>${all(E.slice(k))}</div>`}</div>`;
}
// The explainer video of a page. It comes from GitHub Pages, loads when someone presses play, and never starts by itself.
function clip(id, title) {
  const V = HUB && typeof VIDEOS !== 'undefined' && VIDEOS[id]; if (!V) return ''; const [name, seconds, w, h] = V, src = `${VIDEOS_AT}${name}.mp4`, long = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return `<figure class="clip"><video controls playsinline preload="none" poster="${HUB}videos/${name}.jpg" src="${src}" width="${w}" height="${h}" aria-label="Video: ${safe(title)}, explained"><a href="${src}">Open the video</a></video><figcaption>🎥 <b>Watch it</b> in ${long} minutes, or read on below.</figcaption></figure>`;
}
// Difficult words: the first time one comes up in a text, it gets a dotted line. A tap opens its card (words.txt).
function wordy(box) {
  if (typeof WORDS === 'undefined' || !box) return; const left = new Map(WORDS.flatMap((w, i) => w[0].map(n => [n.toLowerCase(), i]))), used = new Set(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const any = new RegExp(`(?<![\\w-])(${[...left.keys()].sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\w²-])`, 'gi'), walk = document.createTreeWalker(box, 4, n => n.parentElement.closest('code,pre,button,a,summary,h1,h2,h3,th,.bigo,[data-q]') ? 2 : 1), texts = []; while (walk.nextNode()) texts.push(walk.currentNode);
  for (const n of texts) { const out = []; let from = 0; for (const m of n.data.matchAll(any)) { const i = left.get(m[0].toLowerCase()); if (used.has(i)) continue; used.add(i); const b = document.createElement('button'); b.className = 'defn'; b.dataset.word = i; b.textContent = m[0]; b.setAttribute('aria-haspopup', 'dialog'); out.push(n.data.slice(from, m.index), b); from = m.index + m[0].length; } if (out.length) n.replaceWith(...out, n.data.slice(from)); }
}
let card = null, from = null, was = 0;
const shut = back => { if (!card) return; card.remove(); card = null; from?.classList.remove('open'); if (back) from?.focus({ preventScroll: true }); from = null; };
function openWord(b) {
  const same = from === b; shut(); if (same) return; const [names, says, eg] = WORDS[b.dataset.word]; from = b; b.classList.add('open');
  card = document.createElement('div'); card.className = 'wordcard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', names[0]); card.tabIndex = -1;
  card.innerHTML = `<b>${safe(names[0])}</b><button aria-label="Close">✕</button><p>${md(says)}</p><p class="forx"><i>For example:</i> ${md(eg)}</p>`; document.body.append(card);
  const r = [...b.getClientRects()][0]; was = r.top; const w = card.offsetWidth, h = card.offsetHeight, low = innerHeight - (innerWidth < 900 ? 86 : 12); card.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px'; card.style.top = (r.bottom + 9 + h <= low ? r.bottom + 9 : Math.max(8, r.top - h - 9)) + 'px'; card.focus({ preventScroll: true });
}
addEventListener('click', e => { const b = e.target.closest?.('.defn'); if (b) return openWord(b); if (card && (!card.contains(e.target) || e.target.closest('button'))) shut(card.contains(e.target)); });
addEventListener('keydown', e => { if (e.key === 'Escape' && card) { e.stopImmediatePropagation(); shut(true); } }, true);
addEventListener('scroll', e => { if (card && !card.contains(e.target) && Math.abs(from.getClientRects()[0].top - was) > 40) shut(); }, true); addEventListener('resize', () => shut()); addEventListener('hashchange', () => shut());
function simple(n, idea, id) {
  const [way, waste, cost] = SIMPLE[n] || []; if (!way) return idea;
  return waste ? `<h2>🐢 The simple way first</h2><p>${md(way)}</p>${pace(cost)}<p>${md(waste)}</p>${SLOW_WAYS.includes(n) ? jumpto(`#${id}/slow`, '🎬', 'Watch the slow way', 'Step by step, with its code') : ''}<h2>🐇 The better way</h2>${idea}` : `<h2>🐢 No slow way here</h2><p>${md(way)}</p><h2>💡 The idea</h2>${idea}`;
}
const asking = (q, i) => `<div class="q" data-q="${i}"><p data-n="${i + 1}.">${md(q[0])}</p>${q[1].map((o, j) => `<button data-j="${j}"><span>${md(o)}</span></button>`).join('')}<p class="why" aria-live="polite"></p></div>`;
function lesson(L, k) {
  const stop = stopOf(site.slug, L.id), way = HUB && stop >= 0 && stopLink(stop + 1);
  const steps = []; L.run((tag, note, view, mem, o = {}) => steps.push({ tag, note, view, mem, ...o })); headlines(L.id, steps); SHAPES.dress(steps, recorded(L.id), !!site.mem);
  const lines = L.code.split('\n').map(l => l.split('¤')), [keyLine, caption, tip, icon, aside, glow] = NOTES[L.id], idea = explained(L.id, L.idea), own = NC.some(c => c.own && c.href === L.id), deep = site.recipe.filter(([, f]) => f !== 'cost'); // the cost has its own tab
  page({ id: L.id, steps, title: L.name, kick: placeIn(L.id, `trick ${k + 1} of ${LESSONS.length}`), cost: costs(L.id, own && L.lc[0]), pills: problem(L.lc) + bigO(L.cost, L.id) + level(L.id), prob: `<b>${L.lc[1]}:</b> ${asks(L.problem)}`, eg: EXAMPLES[L.id], fig: caption, code: codeRows(lines, keyLine), tip: md(tip), jump: L.jump || site.jump || 'Next number ⏭', ways: own ? ways(L.lc[0], L.id) : '',
    learn: ['💡 The trick', `${clip(L.id, L.lc[1])}<p class="when"><b>🔎 The clue</b>${md(L.signal)}</p>${own ? simple(L.lc[0], idea, L.id) : idea}${toCosts(L.id)}<p class="trap"><b>⚠️ Watch out</b>${md(L.trap)}</p><details class="deep"><summary>Go deeper: ${deep.length} short answers</summary><dl>${deep.map(([q, f]) => `<dt>${q}</dt><dd>${md(L[f])}</dd>`).join('')}</dl></details>`],
    more: ['🧠 Quiz', `<h2>Did it stick?</h2>${L.quiz.map(asking).join('')}
      <h2>More problems 🏋️</h2><ul class="prac">${L.practice.map((p, i) => `<li><a href="${url(p[2])}" ${AWAY}><b>${p[0]}. ${p[1]}</b><span>${i === L.practice.findIndex(x => !x[4]) ? '<i class="pen">try this!</i>' : ''}${FACE[p[3]]} ${p[3]}${p[4] ? ' 🔒' : ''}</span></a></li>`).join('')}</ul>${HUB && (PATTERN_OF[L.id] || way) ? `<h2>Keep going 🚀</h2>${toPattern(L.id)}${way && !walking() ? jumpto(way[0], '⭐', `Next on the must-know path`, way[1]) : ''}${intoList(L.id)}` : ''}<p class="aside"><span aria-hidden="true">${icon}</span>${aside}</p>`] });
  play({ id: L.id, ran: linesOf(L.id), quiz: L.quiz, last: 'Take the quiz 🧠', next: onward(L.id), done: isDone }, steps, lines, glow);
}
// What the running code did in each step. A page with a story can say it better for some steps (stories.js).
// A story can correct what was recorded: `said` has the values of a step, and `ran` its lines.
const linesOf = id => { const own = typeof STORIES === 'undefined' ? null : STORIES[id]?.ran; return own ? RAN[id].map((l, i) => own[i] ?? l) : RAN[id]; };
const recorded = id => { const { said: own, list } = typeof STORIES !== 'undefined' && STORIES[id] || {}, all = INSIDE[id]; return own || list ? { ...all, said: all.said.map((s, i) => own?.[i] || s), list: list || all.list } : all; };
function classic(c) {
  const X = c.X, pages = LIST.filter(x => x[3]), k = pages.findIndex(x => x[3] === c), T = LESSONS.find(L => L.id === X.under), W = typeof WRONG !== 'undefined' && WRONG[c.p[0]];
  const lines = X.code.split('\n').map(l => { const [a, b = ''] = l.split('¤'); return [a, b.replace('!', '')]; }), keyLine = X.code.split('\n').findIndex(l => l.endsWith('!')), steps = KIT.steps(X); headlines(c.href, steps); SHAPES.dress(steps, recorded(c.href));
  page({ id: c.href, steps, title: c.p[1], kick: placeIn(c.href, `NeetCode problem ${k + 1} of ${pages.length}`), cost: costs(c.href, c.p[0]), pills: problem(c.p) + bigO(X.cost, c.href), prob: `<b>The problem:</b> ${md(X.ask)}`, eg: EXAMPLES[c.href], fig: X.fig ? md(X.fig) : `<code>${safe(X.test)}</code>`, code: codeRows(lines, keyLine), tip: md(c.tip), jump: 'To the end ⏭', ways: ways(c.p[0], c.href), whatif: W && jumpto(`#${c.href}/wrong`, '💥', W.ask, W.small),
    learn: ['💡 The idea', `${clip(c.href, c.p[1])}${simple(c.p[0], explained(c.href, X.idea), c.href)}${toCosts(c.href)}${X.trap ? `<p class="trap"><b>⚠️ Watch out</b>${md(X.trap)}</p>` : ''}`],
    more: ['🚀 What’s next', `<h2>Your turn</h2>${canBuild(c.p[0]) ? jumpto(`#${c.href}/build`, '🧩', 'Build the code yourself', 'Line by line, and the picture runs it') : ''}${toPattern(`lc-${c.p[0]}`)}${jumpto(`#${T.id}`, T.emoji, T.name, `The closest trick. Its clue: ${md(T.signal)}`)}${jumpto(url(c.p[2]), '✍️', 'Solve it on LeetCode', `Problem ${c.p[0]}`)}${intoList(c.href)}`] });
  play({ id: c.href, ran: linesOf(c.href), nc: 1, whatif: W && W.at, quiz: [], last: 'What’s next 🚀', next: nextOf(c.href) }, steps, lines);
}

// The slow way of a NeetCode problem. slow.js has the steps, recorded while the code was running. It's only loaded when someone looks.
let slowSteps;
// The basics: what it is, what it can do, when to use it, and one small example. basics.js has the texts.
function basics() {
  const B = BASICS, steps = [], code = B.code.split('\n').map(l => { const [a, b = ''] = l.split('¤'); return [a, b.replace('!', '')]; }), keyLine = B.code.split('\n').findIndex(l => l.endsWith('!'));
  const answer = B.run((tag, head, note, ...v) => steps.push({ tag, head, note, view: v.join('') })); Object.assign(steps.at(-1), { win: 1 }).view += KIT.facts({ Answer: KIT.show(answer) }); SHAPES.dress(steps, INSIDE.basics);
  page({ id: 'basics', steps, title: B.title, kick: `<a href="#home">Chapter ${no} ${EMOJI} ${safe(NAME)}</a>, the basics`, pills: '<span>🌱 For beginners</span>', prob: md(B.ask), fig: md(B.fig), code: codeRows(code, keyLine), tip: md(B.tip), jump: 'To the end ⏭',
    learn: ['🌱 The basics', `${explained('basics', [])}<h2>What can you do with it?</h2><ul class="ops">${B.ops.map(([say, code, cost]) => `<li><span>${md(say)}</span><b>${cost}</b><code>${paintCode(code)}</code></li>`).join('')}</ul><h2>When do you use it?</h2><ul class="cues">${B.use.map(u => `<li>${md(u)}</li>`).join('')}</ul><p class="trap"><b>⚠️ Watch out</b>${md(B.trap)}</p>`],
    more: ['🧠 Quiz', `<h2>Did it stick?</h2>${B.quiz.map(asking).join('')}<h2>Try these first 🏋️</h2>${B.first.map(n => { const c = NC.find(c => c.p[0] === n); return jumpto(`#${c.href}`, FACE[c.p[3]], c.p[1], `LC ${n}, ${c.p[3].toLowerCase()}`); }).join('')}`] });
  play({ id: 'basics', ran: RAN.basics, nc: 1, base: 1, quiz: B.quiz, last: 'Take the quiz 🧠', next: onward('basics'), done: isDone }, steps, code);
}
const slowData = () => slowSteps ||= new Promise((yes, no) => { const s = document.createElement('script'); s.src = 'slow.js'; s.onload = () => yes(SLOW); s.onerror = () => { slowSteps = null; s.remove(); no(); }; document.head.append(s); });
function slowly(c) {
  const id = `${c.href}/slow`, n = c.p[0], L = c.own && LESSONS.find(L => L.id === c.href), ask = L ? L.problem : c.X.ask, name = c.p[1];
  put(`<main class="wide"><section><h1>${name}</h1><p class="lead" role="status">Loading the slow way …</p></section></main>`, c.href);
  slowData().then(all => { if (location.hash.slice(1) !== id) return;
    const X = all[n], [way, waste, cost] = SIMPLE[n], steps = X.steps.map(([tag, head, note, view]) => ({ tag, head, note, view: view.map(KIT.draw).join('') })), end = steps.at(-1); end.win = 1; end.view += KIT.facts({ [X.bad ? 'Result ❌' : 'Answer']: KIT.show(X.answer) }); SHAPES.dress(steps, X);
    const better = jumpto(`#${c.href}`, '🐇', 'Now the better way', L ? `The trick: ${L.emoji} ${L.name}` : 'The same problem, but faster or simpler');
    page({ id, steps, title: name, kick: `<a href="#home">Chapter ${no} ${EMOJI} ${safe(NAME)}</a>, the slow way`, pills: problem(c.p) + (cost ? `<span title="Time">⏱ ${safe(cost[0])}</span>` : ''), prob: `<b>The problem:</b> ${L ? asks(ask) : md(ask)}`, eg: EXAMPLES[c.href], egNote: X.other && 'The animation of the slow way uses another example.', fig: md(X.fig), code: codeRows(X.code, X.key), tip: md(waste), jump: 'To the end ⏭', ways: ways(n, c.href, '/slow'), remember: '🐢 <b>What it wastes:</b>', keynote: X.key === null ? '' : 'The <u>underlined</u> line does most of the work.',
      learn: ['🐢 The idea', `<h2>What would you try first?</h2><p>${md(way)}</p>${pace(cost)}<p>Watch it step by step. The code runs next to the picture.</p>`],
      more: ['🐇 Better?', `<h2>What’s wrong with it?</h2><p>${md(waste)}</p>${SIMPLE[n][3] ? `<h2>Is there a better way?</h2><p>Yes! ${SIMPLE[n][3]}</p>` : ''}${better}${RACES[n] ? jumpto(`#${c.href}/race`, '🏁', 'Let them race', 'Both ways, the same input, and a counter for each') : ''}`] });
    play({ id, nc: 1, slow: 1, quiz: [], last: 'What’s wrong with it?', next: [`#${c.href}`, 'Now the better way 🐇'] }, steps, X.code);
  }).catch(e => { if (e) throw e; const p = $('main .lead'); if (p) p.innerHTML = `This page didn’t load. <a href="#${c.href}">Go to the better way</a>, or try again later.`; });
}

// The wrong way of a NeetCode problem: a mistake that sounds right. wrong.js has the texts, the code and the story.
function wrongly(c) {
  const n = c.p[0], W = WRONG[n], id = `${c.href}/wrong`, name = c.p[1], X = CLASSIC_PAGES[n], good = X.code.split('\n').map(l => l.split('¤')[0]), lines = W.code.split('\n').map(l => [l, '']), bugs = [W.bug].flat();
  const [off, fine] = (W.two || [lines.map(l => l[0]), good].map(c => bugs.map(i => c[i].trim().replace(/\s+#.*$/, '')).join('\n'))).map(t => t.split('\n').map(l => `<code>${paintCode(l)}</code>`).join(''));
  const steps = W.steps.map(([head, note]) => ({ tag: '', head, note, view: '' })); SHAPES.dress(steps, { said: W.said }); W.ran.forEach((r, i) => { if (r === '|') steps[i].delta = '<b>Looking back</b><span>No code runs here. We go back and look again.</span>'; });
  page({ id, steps, title: name, kick: `<a href="#home">Chapter ${no} ${EMOJI} ${safe(NAME)}</a>, a wrong way`, pills: problem(c.p), prob: `<b>The problem:</b> ${md(X.ask)}`, eg: W.eg || EXAMPLES[c.href], fig: `<code>${safe(W.test)}</code>`, code: codeRows(lines, -1, bugs), tip: md(W.tip), jump: 'To the end ⏭', ways: ways(n, c.href, '/wrong'), remember: '💡 <b>Ask yourself:</b>', keynote: `${RUNS}<span><u>the mistake</u></span>`,
    learn: ['💥 Mistake', `<h2>It sounds right, but it isn’t</h2>${W.idea.map(p => `<p>${md(p)}</p>`).join('')}<div class="twolines"><p><b>💥 Wrong</b>${off}</p><p><b>🐇 Right</b>${fine}</p></div>${W.easy ? `<h2>Why it’s easy to miss</h2><p class="easy">LeetCode’s own example works: <code>${safe(W.easy[0])}</code> gives <code>${safe(W.easy[1])}</code>, and that’s right. So we need a better test. Watch what happens with this one!</p>` : ''}`],
    more: ['💡 Why?', `<h2>${W.head}</h2>${W.why.map(p => `<p>${md(p)}</p>`).join('')}<h2>How do you notice it yourself?</h2><p>${md(W.tip)}</p><p>${md(W.spot)}</p>${jumpto(`#${c.href}`, '🐇', 'Now watch the better way', W.better)}`] });
  $('.codebox').classList.add('oops'); play({ id, ran: W.ran, bugs, nc: 1, slow: 1, quiz: [], last: 'Why is it wrong? 💡', next: [`#${c.href}`, 'Now the better way 🐇'] }, steps, lines);
}

// ---------- the race: both ways get the same input. races.py counted the steps while the code was running ----------
const times = x => x < 10 ? `${+x.toFixed(1)}` : Math.round(x).toLocaleString('en-US');
function race(c) {
  const n = c.p[0], { what, rows } = RACES[n], [way, waste, cost] = SIMPLE[n], L = c.own && LESSONS.find(L => L.id === c.href), name = c.p[1], fast = (L ? L.cost : c.X.cost).replace(/`/g, '').match(/^O\((?:[^()]|\([^()]*\))*\)/)?.[0], many = rows.length > 1, num = x => x.toLocaleString('en-US'), seen = new Set();
  const lane = (k, e, t, o) => `<div class="lane" data-k="${k}"><p><b>${t}</b>${o}<output>0 steps</output></p><div class="runway"><i></i><span aria-hidden="true">${e}</span><em aria-hidden="true">🏁</em></div></div>`;
  document.title = `${name}: the race | Leetrick`;
  put(`<main class="wide race"><section><div class="ttl"><div><p class="kick"><a href="#home">Chapter ${no} ${EMOJI} ${safe(NAME)}</a>, the race</p><h1>${name}</h1></div><p class="pills">${problem(c.p)}</p></div>${ways(n, c.href, '/race')}
    <p class="lead">Both ways get the same input, and every step takes the same time. Who’s done first?</p>
    <div class="panel ring">${many ? `<div class="pick" role="group" aria-label="Size of the input">${rows.map((r, i) => `<button data-i="${i}">${num(r[0])}</button>`).join('')}<span>${what}</span></div>` : `<div class="pick"><b>${num(rows[0][0])}</b><span>${what}</span></div>`}
      ${lane(1, '🐢', 'Slow way', cost ? `<small>${safe(cost[0])}</small>` : '')}${lane(2, '🐇', 'Better way', fast ? `<small>${safe(fast)}</small>` : '')}
      <div class="bar2"><button id="go" class="main"></button><button id="more" hidden></button></div><div id="won" aria-live="polite"></div></div></section>
    <section><h2>The numbers</h2><div class="panel tally"><table><thead><tr><th>${what[0].toUpperCase() + what.slice(1)}</th><th>🐢 Slow way</th><th>🐇 Better way</th></tr></thead><tbody></tbody></table></div><p class="grow"></p>
      <details class="deep"><summary>What counts as a step?</summary><p>Each line of code counts as one step. A line that reads a whole list, like <code>sorted(nums)</code> or <code>x in nums</code>, counts one step for each number that it reads. Both codes really ran, and these are their steps. The inputs keep them busy, so a lucky find at the start doesn’t end the race early. With other inputs, the gap can be smaller. And steps aren’t seconds: some take longer than others, like adding or multiplying very long numbers.</p></details></section></main>`, c.href);
  const lanes = [...app.querySelectorAll('.lane')], go = $('#go'), more = $('#more'), won = $('#won'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let at = 0, run = 0;
  const draw = (k, done) => { const all = rows[at][k + 1], l = lanes[k]; l.querySelector('output').textContent = `${num(Math.round(done))} steps`; l.querySelector('.runway').style.setProperty('--at', done / all); l.classList.toggle('home', done >= all); };
  const table = () => { $('tbody').innerHTML = rows.map((r, i) => `<tr><th>${num(r[0])}</th>${[1, 2].map(k => `<td>${seen.has(i) ? num(r[k]) : '?'}</td>`).join('')}</tr>`).join('');
    const S = [...seen].sort((a, b) => a - b), [a, b] = [rows[S[0]], rows[S.at(-1)]]; $('.grow').innerHTML = S.length > 1 ? `📈 <b>From ${num(a[0])} to ${num(b[0])}</b>: the slow way needs ${times(b[1] / a[1])}× as many steps, and the better way ${times(b[2] / a[2])}×.` : many ? 'Race with another size, too. Then you see how fast the steps grow.' : ''; };
  const word = () => { const [, a, b] = rows[at], q = a / b, [, a0, b0] = rows[0], [, a9, b9] = rows.at(-1), flat = many && a9 / b9 < 1.5 * a0 / b0;
    return q < .8 ? ['🐢 The slow way wins?!', q < .1 ? 'It needs far fewer steps here. But that’s because Python multiplies the long numbers itself, and that only counts as one step.' : 'Yes, it needs fewer steps here. But the number of steps isn’t everything.']
      : q < 1.55 ? ['🤝 Almost a tie', `${q < 1.25 ? 'Both need about the same number of steps.' : `The slow way needs only <b>${times(q)}×</b> as many steps.`}${many && !flat ? ' But the difference grows with the input. Try a larger one!' : ''}`]
      : ['🐇 The better way wins', `The slow way needs <b>${times(q)}×</b> as many steps${flat ? ', and that hardly changes with a larger input. So both grow at the same speed' : ''}.`]; };
  function end() { cancelAnimationFrame(run); run = 0; [0, 1].forEach(k => draw(k, rows[at][k + 1])); app.querySelector('.ring').classList.remove('fast'); seen.add(at); table(); const [h, t] = word(); won.innerHTML = `<h2>${h}</h2><p>${t}</p><p><b>What the slow way does:</b> ${md(way)} ${md(waste)}</p>`; go.textContent = '↺ Race again'; go.classList.toggle('main', at === rows.length - 1); more.hidden = at === rows.length - 1; if (!more.hidden) more.textContent = `Now with ${num(rows[at + 1][0])} →`; }
  // The first one needs 2.6 seconds. If the other one is still far away then, it goes on in fast forward.
  function start() {
    if (run) return end(); won.innerHTML = ''; more.hidden = true; go.classList.add('main'); if (still) return end(); go.textContent = 'Skip to the end'; const all = rows[at].slice(1), first = Math.min(...all), last = Math.max(...all), pace = first / 2600, far = last > 2.5 * first; let t0, said = 0;
    const tick = now => { if (!go.isConnected) return; t0 ??= now; const t = now - t0; let d = t * pace;
      if (far && t > 2600) { d = first; if (!said) { said = 1; won.innerHTML = `<p>${all[0] > all[1] ? '🐇 The better way is done! By then, the slow way' : '🐢 The slow way is done! By then, the better way'} had only made <b>${first / last < .01 ? 'less than 1' : Math.round(first / last * 100)}%</b> of its steps.</p>`; } const u = Math.min(1, Math.max(0, t - 5000) / 2600); if (u) app.querySelector('.ring').classList.add('fast'); d += (last - first) * u * u; }
      if (d >= last) return end(); [0, 1].forEach(k => draw(k, Math.min(d, all[k]))); run = requestAnimationFrame(tick); };
    run = requestAnimationFrame(tick);
  }
  function choose(i) { cancelAnimationFrame(run); run = 0; at = i; app.querySelectorAll('.pick button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); [0, 1].forEach(k => draw(k, 0)); app.querySelector('.ring').classList.remove('fast'); won.innerHTML = ''; more.hidden = true; go.classList.add('main'); go.textContent = 'Start the race'; }
  app.querySelectorAll('.pick button').forEach((b, i) => b.onclick = () => choose(i)); go.onclick = start; more.onclick = () => { choose(at + 1); start(); go.focus({ preventScroll: true }); }; choose(0); table();
}

// ---------- build it: you add the next line, and the picture runs it. build.js has the questions ----------
// Without spaces, without a comment, and without needless brackets.
const words = s => s.replace(/#.*$/, '').match(/\w+/g) || [];
const bare = s => s.replace(/#.*$/, '').replace(/[–−]/g, '-').replace(/\s+/g, '').replace(/^(if|elif|while)\((.*)\):$/, '$1$2:');
function building(c) {
  const n = c.p[0], id = `${c.href}/build`, { tip, names } = BUILD[n], X = c.X, code = X.code.split('\n').map(l => l.split('¤')[0].replace(/\s+#.*$/, '').trimEnd()), deep = l => l.search(/\S/), page = `${HUB || 'https://leetrick.vercel.app/'}practice/#code/${site.slug}/${c.href}/3`;
  // A watch item has one turn for each of its moves. mine: the line in one piece, even if the page has it in two. past: how many moves are over before item k.
  const items = BUILD[n].items.flatMap(x => x.watch ? Array.from({ length: x.watch }, (_, j) => ({ ...x, nth: j + 1, yes: j === x.watch - 1 && x.yes })) : [x]), mine = x => [x.line, ...x.with || []].map(i => code[i].trim()).join(' '), past = k => items.slice(0, k).filter(x => !x.quiet).length;
  const above = code.map((l, i) => { const out = []; for (let j = i - 1, d = deep(l); j >= 0 && d; j--) if (deep(code[j]) < d) { out.push(j); d = deep(code[j]); } return out; }), jobs = items.filter(x => !x.watch).length;
  document.title = `${c.p[1]}: build it | Leetrick`;
  put(`<main class="lesson building" data-tab="steps"><div class="lmid"><div class="ttl"><div><p class="kick"><a href="#home">Chapter ${no} ${EMOJI} ${safe(NAME)}</a>, build the code</p><h1>${c.p[1]}</h1></div><p class="pills">${problem(c.p)}</p></div>${ways(n, c.href, '/build')}<p class="prob"><b>The problem:</b> ${md(X.ask)}</p><div class="panel stage"><div id="view"></div></div></div>
  <div class="lright">${grip('right')}<div class="tabs" role="group" aria-label="How much help do you want?"><button data-lv="1">🧩 Pick it</button><button data-lv="2">⌨️ Type it</button><a href="${page}"${HUB ? '' : ' target="_blank" rel="noopener"'}>📄 Empty page</a></div>
    <section class="pane" id="steps"><div class="panel stepcard" aria-live="polite"><p class="kick" id="nth"></p><h2 id="head" tabindex="-1"></h2><p id="note"></p><div class="q lines" id="choose" role="group" aria-label="Lines"></div><div id="why"></div></div>
      <div class="panel codebox"><header>Your code<span id="many"></span></header><pre tabindex="0" aria-label="Your code so far"></pre></div></section>
    <div class="goes"><button id="back">← Back</button><button id="again" hidden aria-label="See this move again" title="See this move again">↻</button><button id="on" hidden>⏭ Skip</button><button id="fwd" class="main"></button></div></div></main>`, c.href);
  // k: which item, done: its line is in the code, bad: wrong lines you picked, own: what you typed, help: items where you took a hint
  const fresh = () => ({ k: 0, done: false, bad: {}, own: {}, help: {}, mix: items.map(x => x.watch ? [] : [mine(x), ...x.wrong.map(w => w[0])].map(l => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map(x => x[1])) }), plays = { 1: fresh(), 2: fresh() };
  let lv = 1, P = plays[1], lit = [], word = null, seen = 0; const pre = $('.codebox pre'), view = $('#view'), rows = {}, typing = () => lv === 2 && !P.done && P.k < items.length && !items[P.k].watch && !P.help[P.k];
  const film = BLOCKS.film(id, view, null, on => { lit = [...on]; paint(); }, () => 1), moves = Array.from({ length: film.steps }, (_, i) => BLOCKS.tell(STORIES[id], false).steps[i].map((_, b) => [i, b])).flat();
  // Shows the picture after m moves. The next one moves, and all others are there at once.
  function seek(m) {
    if (m === seen) return; const [i, b] = moves[m - 1] || [], next = m === seen + 1; seen = m;
    if (!m) { film.rewind(); view.querySelector('.saying').textContent = ''; return; }
    if (next) return b ? film.next() : film.show(i); film.show(i, true); while (film.at() > b) film.back();
  }
  function paint() {
    const x = items[P.k], asks = x && !x.watch && !P.done, there = new Set([0]), hole = asks ? x.line : -1;
    items.slice(0, P.k + (P.done ? 1 : 0)).forEach(y => [...y.watch ? [] : [y.line], ...y.after || [], ...y.also || [], ...P.own[y.line] ? [] : y.with || []].forEach(i => there.add(i))); if (asks) (x.after || []).forEach(i => there.add(i));
    let last = null; code.forEach((l, i) => {
      const on = there.has(i) || i === hole; if (!on) { rows[i]?.remove(); delete rows[i]; return; }
      const r = rows[i] ||= document.createElement('div'), kind = i === hole ? typing() ? 'input' : 'hole' : 'line', text = P.own[i] || l.trim(), was = r.dataset.kind + r.dataset.text, d = above[i].filter(j => there.has(j)).length;
      r.style.setProperty('--in', d * 4); r.style.setProperty('--sm', d * 2);
      if (was !== kind + text) { r.dataset.kind = kind; r.dataset.text = text; r.innerHTML = kind === 'line' ? paintCode(text) : kind === 'hole' ? '<b class="hole"><span class="sr">The next line goes here</span></b>' : `<input id="line" aria-label="Type the next line" placeholder="type this line" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">`; }
      r.className = kind !== 'line' ? 'gap' : P.done && !x.quiet && lit.includes(i) ? 'on' : ''; r.classList.toggle('fresh', P.done && !x.watch && i === x.line);
      if (last ? last.nextSibling !== r : pre.firstChild !== r) last ? last.after(r) : pre.prepend(r); last = r;
    });
    $('#many').textContent = `${items.slice(0, P.k + (P.done ? 1 : 0)).filter(y => !y.watch).length} of ${jobs} lines`;
  }
  const draw = () => { fill(); follow(); };
  function fill() {
    const x = items[P.k], f = $('#fwd'), say = t => { f.innerHTML = `<span>${t}</span><span aria-hidden="true">→</span>`; }, end = !x;
    app.querySelectorAll('.tabs button').forEach(b => b.dataset.lv == lv ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    seek(past(P.k) + (P.done && !x.quiet ? 1 : 0)); paint(); $('#back').disabled = !P.k && !P.done; $('#again').hidden = !P.done || end || x.quiet; $('#on').hidden = !x?.watch || x.watch - x.nth < (P.done ? 2 : 1) || x.watch < 3; f.disabled = false; $('#choose').innerHTML = ''; $('#why').innerHTML = '';
    if (end) {
      const wrong = Object.values(P.bad).reduce((n, l) => n + l.length, 0), hints = Object.keys(P.help).length; $('#nth').textContent = 'Done'; $('#head').textContent = 'You built it! 🎉';
      $('#note').innerHTML = `All ${jobs} lines are there${lv === 1 ? wrong ? `, after ${wrong} wrong ${wrong === 1 ? 'pick' : 'picks'}` : ', without a wrong pick' : hints ? `, with ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ', and you typed them all without a hint'}. ${lv === 1 ? 'Now try it without the choices.' : 'Now try it without the picture, too.'}`;
      $('#why').innerHTML = `<p class="tell"><b>🎤 One more thing</b> ${md(tip)}</p>`; return say(lv === 1 ? 'Now type it yourself ⌨️' : 'Write it on an empty page 📄');
    }
    const at = items.slice(0, P.k + 1).filter(y => !y.watch).length; $('#nth').textContent = x.watch ? x.watch > 1 ? `Your code runs: move ${x.nth} of ${x.watch}` : 'No new line' : `Line ${at} of ${jobs}`; $('#head').innerHTML = md(x.ask); $('#note').innerHTML = md(x.more); $('#note').hidden = P.done && !(x.watch && !x.yes);
    if (P.done) { $('#why').innerHTML = x.yes ? `<p class="yes">✓ ${md(x.yes)}</p>` : ''; return say(P.k === items.length - 1 ? 'Finish' : x.nth < x.watch ? 'Next move' : 'Go on'); }
    if (x.watch) return say('Run it');
    if (typing()) { $('#why').innerHTML = word ? `<p class="no">${word}</p>` : ''; $('#choose').innerHTML = '<button class="hint" id="hint">💡 Show me some lines to pick from</button>'; $('#hint').onclick = () => { P.help[P.k] = 1; word = null; draw(); }; say('Check my line'); if (matchMedia('(pointer:fine)').matches) $('#line').focus({ preventScroll: true }); return; }
    const bad = P.bad[P.k] || []; $('#choose').innerHTML = P.mix[P.k].map((l, i) => `<button data-i="${i}"${bad.includes(l) ? ' class="w" disabled' : ''}><span><code>${paintCode(l)}</code></span></button>`).join('');
    if (bad.length) $('#why').innerHTML = `<p class="no">${md(x.wrong.find(w => w[0] === bad.at(-1))[1])}</p>`;
    $('#choose').onclick = e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; const l = P.mix[P.k][b.dataset.i]; if (l === mine(x)) return right(); (P.bad[P.k] ||= []).push(l); draw(); }; $('#note').hidden = innerWidth >= 900 && bad.length > 0; f.innerHTML = '<span>Pick a line first</span>'; f.disabled = true;
  }
  // Keeps the new line in sight, once the card above has its new height.
  function follow() { const at = pre.querySelector('.gap,.fresh'); if (at) pre.scrollTo({ top: at.offsetTop - pre.clientHeight / 2 + 14, behavior: MOTION.calm.matches ? 'instant' : 'smooth' }); }
  const show = () => { if (innerWidth < 900) scrollTo({ top: $('.stage').getBoundingClientRect().top + scrollY - $('#bar').offsetHeight - 8, behavior: MOTION.calm.matches ? 'instant' : 'smooth' }); };
  function right(text) { const i = items[P.k].line; if (text) P.own[i] = text; else delete P.own[i]; word = null; P.done = true; draw(); $('#fwd').focus({ preventScroll: true }); show(); }
  function check() {
    const x = items[P.k], raw = $('#line').value.trim(), v = bare(raw), all = [mine(x), ...x.same || []], good = all.map(bare), no = [...x.wrong, ...x.near || []].find(([l]) => [bare(l), bare(l).replace(/:$/, '')].includes(v)), keep = t => { word = md(t); const s = $('#line').value; draw(); $('#line').value = s; };
    if (!v) return keep('Type the line into the dashed box first, or take a hint.');
    if (good.includes(v)) { const real = words(all[good.indexOf(v)]), glued = words(raw).find(w => !real.includes(w)); return glued ? keep(`Nearly! There’s a space missing in \`${glued}\`.`) : right(raw.replace(/\s+/g, ' ')); }
    if (good.includes(v + ':')) return keep('Nearly! In Python, a line like this ends with a colon.');
    if (no) return keep(no[1]); if (good.some(g => g.toLowerCase() === v.toLowerCase())) return keep('Nearly! Look at the capital letters. In Python, they matter.');
    keep('That’s not the line I’m looking for. Read the question again, and use the names ' + names + '.');
  }
  const go = () => { const x = items[P.k]; if (!x) { if (lv === 2) return $('.building .tabs a').click(); lv = 2; P = plays[2]; word = null; draw(); return show(); } if (P.done) { P.done = x.nth < x.watch; P.k++; draw(); return show(); } if (x.watch) { P.done = true; draw(); return show(); } if (typing()) check(); };
  $('#fwd').onclick = go; $('#back').onclick = () => { const x = items[P.k]; word = null; if (P.done && x?.nth > 1) P.k--; else if (P.done) P.done = false; else { P.k--; P.done = true; } draw(); }; $('#on').onclick = () => { while (items[P.k]?.watch) P.k++; P.done = false; draw(); show(); }; $('#again').onclick = () => { view.querySelector('.beats [aria-current]').click(); show(); };
  app.querySelector('.building .tabs').onclick = e => { const b = e.target.closest('[data-lv]'); if (!b) return; lv = +b.dataset.lv; P = plays[lv]; word = null; draw(); };
  pre.onkeydown = e => { if (e.key === 'Enter' && e.target.id === 'line') { e.preventDefault(); check(); } };
  keys = e => { if (e.target.matches('input,pre') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight' && !$('#fwd').disabled) go(); if (e.key === 'ArrowLeft' && !$('#back').disabled) $('#back').click(); };
  draw();
}

// ---------- the player: steps, code and buttons ----------
function play(L, steps, lines, glow) {
  const mine = L.id.split('/')[0], skipTo = nextUp(mine), costly = !!$('#cost');
  let at = 0, asked = -1, tries = 0, right = 0, tab = 'learn', sized = 0; const pre = $('.codebox pre'), rows = [...pre.children], ran = L.ran?.map(s => s.split('|').map(x => new Set(x ? x.split(',').map(Number) : []))), stage = $('.stage'), view = $('#view'), mem = $('#mem'), head = $('#head'), note = $('#note'), delta = $('#delta'), root = $('.lesson'), dots = [...$('.dots').querySelectorAll('i,u')], end = steps.length - 1;
  // Some pages have a picture made of blocks, which moves line by line (blocks.js).
  const light = (on, by) => { rows.forEach((r, j) => { r.classList.toggle('on', on.has(j)); r.classList.toggle('by', by.has(j)); }); follow([...on]); };
  // A small code box follows the lines that run now. If they don’t all fit, the first one counts, or the one with the mistake.
  const follow = on => {
    if (!on.length || pre.scrollHeight <= pre.clientHeight + 2) return; const bug = L.bugs?.find(j => on.includes(j)), H = pre.clientHeight, a = rows[Math.min(...on)], z = rows[Math.max(...on)], from = a.offsetTop - 6, to = z.offsetTop + z.offsetHeight + 6, y = pre.scrollTop;
    const top = bug !== undefined ? rows[bug].offsetTop - H / 2 + 10 : to - from > H ? from : from < y ? from : to > y + H ? to - H : y; if (Math.abs(top - y) > 1) pre.scrollTo({ top, behavior: 'smooth' });
  };
  const film = typeof BLOCKS === 'undefined' ? null : BLOCKS.film(L.id, view, ran, light, () => 2 ** ((5 - speed) / 4)); // from half as fast to more than twice as fast
  const memOf = i => L.nc || film ? '' : (site.mem ? site.mem(steps[i], i, steps) : steps[i].mem) || '';
  // Guess mode: wherever this line was followed by different lines, ask which one comes next.
  const lineOf = t => lines.filter(l => t && l[1] === t).slice(0, 2).map(l => l[0].trim()).join('\n'), after = {};
  const asks = i => i <= end && lineOf(steps[i].tag) && (!ran || ran[i][0].size);
  if (!L.slow) steps.forEach((s, i) => { const n = steps[i + 1]; if (asks(i + 1)) (after[s.tag] ||= new Set()).add(n.tag); });
  const fork = i => { const o = asks(i + 1) ? [...after[steps[i].tag] || []] : []; return new Set(o.map(lineOf)).size === o.length && o.length > 1 ? o : null; };
  const guessB = $('#guess'); guessB.hidden = !steps.some((_, i) => fork(i));
  const label = () => { guessB.setAttribute('aria-pressed', guess); guessB.textContent = guess ? '🔮 Guessing: on' : '🔮 Guess mode'; };
  // Returns true if there's a question now. A second "Next" skips it.
  function quiz() {
    const o = guess && asked !== at && fork(at); if (!o) return false;
    asked = at; stop(); const n = steps[at + 1].tag, seen = new Set([n]); for (const t of o) if (seen.size < 4) seen.add(t);
    const opts = lines.map(l => l[1]).filter((t, i, a) => seen.has(t) && a.indexOf(t) === i); // in the order of the code
    $('#quiz').innerHTML = `<p><b>Which line comes next?</b> Look at the picture first.</p>${opts.map(t => `<button data-t="${t}"><code>${paintCode(lineOf(t))}</code></button>`).join('')}`;
    $('#quiz').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.t === n; tries++; if (ok) right++; show(at + 1); $('#quiz').innerHTML = `<p class="pen${ok ? '' : ' no'}">${ok ? '✓ Right!' : 'Not this time. The yellow line was next.'} ${right} of ${tries} so far.</p>`; $('#fwd').focus({ preventScroll: true }); });
    const r = $('#quiz').getBoundingClientRect(); if (innerWidth < 900 && r.bottom > innerHeight - 90) $('#quiz').scrollIntoView({ block: 'end' });
    return true;
  }
  const ahead = () => { if (film?.more()) film.next(); else if (!quiz()) show(at + 1); };
  const stop = () => { clearInterval(timer); timer = null; const b = $('#play'); if (b) b.textContent = '▶ Play'; };
  const start = () => { clearInterval(timer); $('#play').textContent = '⏸ Pause'; timer = film ? setInterval(() => film.busy() || ahead(), 150) : setInterval(ahead, 3600 / (1 + speed * .5)); };
  // A tap on a line of the explanation plays its moves, one after another. Later, the steps still begin at the first one.
  let toured = false;
  // The home page brings you back to where you stopped. The slow ways, races and wrong ways don't count.
  const place = () => { if (HUB && !toured && !L.id.includes('/')) try { localStorage.setItem('leetrick-last', JSON.stringify({ site: site.slug, id: L.id, at, n: steps.length, tab, q: location.search })); } catch {} };
  const untap = () => app.querySelectorAll('.see.cur').forEach(x => x.classList.remove('cur'));
  function tour(li) {
    const moves = li.dataset.moves.split(' ').map(m => m.split('.').map(Number)), again = li.classList.contains('cur'), small = innerWidth < 900; stop(); untap(); toured = true;
    if (again && small && root.classList.contains('onshow')) return root.classList.remove('onshow');
    li.classList.add('cur'); root.classList.add('onshow'); if (small) { scrollTo({ top: stage.getBoundingClientRect().top + scrollY - $('#bar').offsetHeight - 6, behavior: 'instant' }); const p = $('#learn'); p.scrollTop += li.getBoundingClientRect().top - p.getBoundingClientRect().top - 12; } else rise(true);
    let n = 0; const go = () => { const [i, b] = moves[n++]; if (!film) return show(i); if (!i && !b) { film.rewind(); return show(0); } if (b) { if (at !== i || film.at() !== b - 1) { show(i, true); film.stay(b - 1); } return film.next(); } if (at !== i - 1 || film.more()) { show(i - 1, true); film.stay(); } show(i); };
    go(); if (moves.length > 1) timer = setInterval(() => { if (film?.busy()) return; n < moves.length ? go() : stop(); }, film ? 150 : 1900);
  }
  function show(i, still) {
    at = Math.max(0, Math.min(end, i)); const s = steps[at]; here = { id: L.id, at: toured ? 0 : at, tab }; place(); asked = -1; $('#quiz').textContent = '';
    const settle = L.nc ? null : site.keep?.($), ms = still ? 0 : timer ? Math.min(340, 1800 / (1 + speed * .5)) : 340;
    if (!film) MOTION.change(view, drawing(at), ms); MOTION.change(mem, memOf(at), ms); settle?.(s);
    head.textContent = s.head; note.innerHTML = md(s.note); if (delta) delta.innerHTML = s.delta; $('#nth').textContent = `Step ${at + 1} of ${steps.length}`; $('.stepcard').scrollTop = 0;
    if ($('#whatif')) $('#whatif').hidden = at !== L.whatif; // first, because it takes room from the code box
    if (film) film.show(at, still); else light(ran ? ran[at][0] : new Set(lines.flatMap((l, j) => s.tag && l[1] === s.tag ? [j] : [])), ran ? ran[at][1] : new Set());
    const on = !film && pre.querySelector('.on'); if (on && pre.scrollHeight > pre.clientHeight + 2) { const y = on.offsetTop - pre.clientHeight / 2 + 10; still ? pre.scrollTop = y : pre.scrollTo({ top: y, behavior: 'smooth' }); }
    dots.forEach((d, j) => { const n = d.tagName === 'I' ? j / 2 : (j - 1) / 2; d.className = d.tagName === 'I' ? n < at ? 'past' : n === at ? 'now' : '' : n < at ? 'past' : ''; });
    $('#scrub').value = at; $('#scrub').setAttribute('aria-valuetext', `Step ${at + 1} of ${steps.length}: ${s.head}`); $('#count').textContent = `${at + 1} of ${steps.length}`;
    $('#jump').disabled = !steps.some((x, j) => j > at && (x.g || x.win));
    if (at === end) { stop(); if (L.nc && !L.slow && !L.base && tab === 'steps' && !solved[L.id]) { solved[L.id] = 1; save(); ticked(); } }
    for (const e of glow?.at === at ? glow.on.map(n => stage.querySelectorAll(glow.in)[n]) : at === end ? answer() : []) e?.classList.add('glow');
    buttons();
  }
  // The answer: the last number card, or the green cells of the last picture.
  const answer = () => { const b = [...stage.querySelectorAll('.facts b,.big b')].at(-1); if (b) return [b.closest('.facts') ? b.parentElement : b];
    const cells = [...stage.querySelectorAll('#view :is(.hit,.win):not(path,circle)')], y = e => Math.round(e.getBoundingClientRect().bottom / 8); return cells.every(c => y(c) === y(cells[0])) ? cells : []; };
  function buttons() {
    const f = $('#fwd'), t = tab === 'learn' ? 'Start the steps' : tab === 'steps' ? film?.more() ? 'Next move' : at < end ? 'Next step' : costly ? 'Time and space ⏱️' : L.last : tab === 'cost' ? L.last : L.next[1];
    f.innerHTML = `<span>${safe(t)}</span><span aria-hidden="true">→</span>`; $('#back').disabled = tab === 'learn';
  }
  function open(t, quiet) {
    if (t !== 'steps') stop(); if (t !== 'learn') $('.clip video')?.pause(); tab = root.dataset.tab = t; if (toured && t === 'steps') { toured = false; stop(); untap(); root.classList.remove('onshow'); film?.rewind(); at = 0; quiet ||= 0; }
    app.querySelectorAll('.tabs button').forEach(b => { const on = b.dataset.tab === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    for (const p of ['learn', 'steps', 'cost', 'more']) if ($('#' + p)) $('#' + p).hidden = p !== t;
    if (view.offsetParent && (!sized || sized !== (t === 'steps' ? 2 : 1) && (!film || t === 'steps') && t !== 'more' && t !== 'cost')) size(); else if (!quiet) show(at, true); else buttons(); here = { id: L.id, at, tab }; place();
    if (innerWidth < 900 && quiet !== 2) scrollTo({ top: t === 'learn' ? 0 : $('.tabs').offsetTop - $('#bar').offsetHeight - 6, behavior: 'instant' });
    // On a large screen, the picture moves up if it sticks out at the bottom.
    if (quiet !== 2) rise();
  }
  const rise = now => { if (innerWidth < 900 || tab !== 'steps' && now !== true) return; const up = Math.min(document.documentElement.scrollHeight - innerHeight, stage.getBoundingClientRect().top + scrollY - $('#bar').offsetHeight - 10); if (up > scrollY + 4) scrollTo({ top: up, behavior: MOTION.calm.matches ? 'instant' : 'smooth' }); };
  // On a low screen, a picture with parts below each other may be too tall, with empty space on both sides. Then its parts stand next to each other.
  // plan: how many parts are on the left, the widths of the columns, and the space above each half. It's the same in every step, so nothing jumps.
  let plan = null, chosen = null; const SIMPLE_ROW = e => e.matches('.rowwrap') && e.children.length === 2 && e.children[0].matches('.lab') && e.children[1].matches('.row');
  const partsOf = el => { const out = []; for (const e of el.children) if (!e.matches('.facts')) out.at(-1)?.length === 1 && out.at(-1)[0].matches('.lab') ? out.at(-1).push(e) : out.push([e]); return out; };
  const drawing = i => { if (!plan) return steps[i].view; const t = document.createElement('template'), out = document.createElement('div'); t.innerHTML = steps[i].view; out.className = 'beside'; out.style.cssText = plan.css;
    const half = (list, k) => { const h = document.createElement('div'); h.className = `half${plan.aside[k] ? ' aside' : ''}`; h.style.paddingTop = `${plan.top?.[k] || 0}px`; list.forEach(p => h.append(...p)); out.append(h); }, parts = partsOf(t.content);
    const f = document.createElement('div'); f.className = 'facts'; t.content.querySelectorAll(':scope>.facts').forEach(e => f.append(...e.childNodes)); if (plan.facts < 0) out.append(f);
    half(parts.slice(0, plan.cut), 0); if (plan.two) half(parts.slice(plan.cut), 1); if (plan.facts >= 0 && f.firstChild) out.children[plan.facts].append(f); return out.outerHTML; };
  function beside(W, H, now) {
    const P = [], rect = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }; let facts = 0, tall = 0, together = 0;
    steps.forEach((s, i) => { MOTION.change(view, s.view, 0); const f = view.querySelector(':scope>.facts'); if (f) { facts = Math.max(facts, ...[...f.children].map(e => e.getBoundingClientRect().width)); together = Math.max(together, [...f.children].reduce((n, e) => n + e.getBoundingClientRect().width + 8, 0)); tall = Math.max(tall, [...f.children].reduce((n, e) => n + e.getBoundingClientRect().height + 8, 0)); }
      partsOf(view).forEach((els, k) => { const p = P[k] ??= { w: 0, h: 0, lab: 0, row: 0, cells: 0, easy: true }, lab = els.map(e => e.matches('.lab') ? e : e.querySelector(':scope>.lab')).find(Boolean); let l = 1e9, r = 0;
        els.forEach(e => [e, ...e.querySelectorAll('*')].forEach(x => { if (x.closest('.lab') || x.closest('svg') && x.nodeName !== 'svg') return; let b = x.getBoundingClientRect(); if (b.width > W * .9) { if (x.firstElementChild || !x.textContent) return; b = rect(x); } if (b.width) { l = Math.min(l, b.left); r = Math.max(r, b.right); } }));
        p.w = Math.max(p.w, r - l); p.h = Math.max(p.h, els.at(-1).getBoundingClientRect().bottom - els[0].getBoundingClientRect().top); if (lab) p.lab = Math.max(p.lab, rect(lab).width); p.easy &&= SIMPLE_ROW(els[0]); if (p.easy) p.cells = els[0].querySelectorAll('.row>.cell').length; if (p.easy) p.row = Math.max(p.row, els[0].children[1].getBoundingClientRect().height); }); });
    const n = P.length, GAP = 30, L = Math.ceil(Math.min(118, Math.max(...P.map(p => p.lab)))), wide = (list, a) => Math.ceil(Math.max(...list.map(p => a ? L + 14 + p.w : Math.max(p.w, Math.min(p.lab, 230))))) + 4, high = (list, a) => list.reduce((h, p) => h + (a ? Math.max(p.row, Math.ceil(p.lab / L * 1.1) * 20) : p.h + (p.lab > Math.max(p.w, 230) ? 20 : 0)) + 14, 2);
    // Rows with the same number of cells belong together, so you can compare them: they stay below each other (apart).
    // The numbers on cards (facts) get a column on the left (-1), or a place below one of the halves (0, 1).
    let best = null; for (let cut = 1; cut <= n; cut++) { const both = [P.slice(0, cut), P.slice(cut)].filter(x => x.length), may = both.map(x => x.length > 1 && x.every(p => p.easy));
      for (const aside of [[false, false], may]) for (const at of facts ? [-1, 0, 1].slice(0, both.length + 1) : [9]) { if (cut === n && at >= 0 && !aside[0]) continue;
        const w = both.map((x, k) => Math.max(wide(x, aside[k]), at === k ? Math.ceil(together) : 0)), h = Math.max(at < 0 ? tall : 0, ...both.map((x, k) => high(x, aside[k]) + (at === k ? 66 : 0))), total = w.reduce((a, b) => a + b + GAP, at < 0 ? Math.ceil(facts) + GAP : 0) - GAP, z = Math.min(1.25, W / total, H / h), apart = both[1] && both[0].some(a => a.easy && a.cells > 1 && both[1].some(b => b.easy && b.cells === a.cells)), good = z * (aside.some(Boolean) ? .94 : 1) * (apart ? .7 : 1); if (!best || good > best.good + .01) best = { z, good, wide: total + 2, cut, two: both.length > 1, aside, facts: at, w }; } }
    if (!best || best.z < now * 1.1) return null;
    best.css = `grid-template-columns:${[...best.facts < 0 ? [Math.ceil(facts)] : [], ...best.w].map(x => `${x}px`).join(' ')};--lab:${L}px`;
    plan = best; const tops = [0, 0]; steps.forEach((s, i) => { MOTION.change(view, drawing(i), 0); [...view.querySelectorAll('.half')].forEach((h, k) => { tops[k] = Math.max(tops[k], h.getBoundingClientRect().height); }); });
    best.top = tops.map(h => Math.floor((Math.max(...tops) - h) / 2)); return best;
  }
  // Makes the picture as large as the space allows, and keeps the tallest step's height, so nothing jumps around.
  function size() {
    if (!view.offsetParent) { sized = 0; return; } sized = note.offsetParent ? 2 : 1; // the text next to the picture can only be measured while it's open, and the example above it takes room only in the first tab
    const all = f => steps.reduce((h, _, i) => Math.max(h, f(i)), 0), near = el => { const p = [...el.querySelectorAll('.ptrs,.kp')].flatMap(x => [...x.children]).map(e => e.getBoundingClientRect()); return p.some((a, i) => p.some((b, j) => j > i && Math.abs(a.top - b.top) < 8 && a.left < b.right + 1 && b.left < a.right + 1)); },
      // Pointers that touch become plain words. If even the words touch, each pointer gets a line of its own.
      touch = el => { for (const c of ['slimptr', 'stair']) if (!el.classList.contains(c) && near(el)) el.classList.add(c); }, hold = (el, html) => { el.style.minHeight = ''; const h = all(i => { el.innerHTML = html(i); touch(el); return el.getBoundingClientRect().height; }); return h; };
    view.classList.remove('slimptr', 'stair'); mem.classList.remove('slimptr', 'stair'); view.style.zoom = view.style.minHeight = ''; view.style.setProperty('--small', 1);
    mem.style.minHeight = Math.ceil(hold(mem, memOf)) + 'px'; if (delta) delta.style.minHeight = Math.ceil(hold(delta, i => steps[i].delta)) + 'px'; const nh = hold(note, i => md(steps[i].note)); note.style.minHeight = nh ? Math.ceil(nh) + 'px' : ''; const hh = hold(head, i => safe(steps[i].head)); head.style.minHeight = hh ? Math.ceil(hh) + 'px' : '';
    if (film) return show(at, true);
    view.style.flex = 'none';
    plan = null; let wide = 0, high = 0; const box = view.getBoundingClientRect(), measure = () => { wide = high = 0; steps.forEach((s, i) => { MOTION.change(view, drawing(i), 0); high = Math.max(high, view.getBoundingClientRect().height); let l = 1e9, r = 0; view.querySelectorAll('.cell,.chip,svg,.hill,i,small').forEach(e => { const b = e.getBoundingClientRect(); if (b.width) { l = Math.min(l, b.left); r = Math.max(r, b.right); } }); wide = Math.max(wide, r - l); touch(view); }); };
    measure(); if (view.classList.contains('stair')) measure(); let z = 1, held = 0;
    if (innerWidth >= 900) { const mid = $('.lmid'), room = parseFloat(getComputedStyle(mid).minHeight) - mid.offsetHeight + stage.clientHeight - $('.tools').offsetHeight - (mem.offsetHeight ? mem.offsetHeight + 14 : 0) - (innerHeight < 1040 ? 21 : 34); if (innerHeight < 1040) { const first = room + (mem.offsetHeight ? mem.offsetHeight + 14 : 0); const key = `${innerHeight} ${Math.round(box.width)}`; if (chosen?.key !== key || tab === 'learn') chosen = { key, plan: first / high < .76 ? beside(box.width, first, first / high) : null }; plan = chosen.plan; if (plan) measure(); } // the Steps tab does the same as the first one
      // In the Steps tab, the page moves up until the picture touches the top bar (rise), so there's more space. Only what doesn't fit even then gets a little smaller.
      const whole = innerHeight - $('#bar').offsetHeight - 10 - $('.track').offsetHeight - (stage.offsetHeight - view.offsetHeight) - 8, least = plan ? Math.min(tab === 'learn' ? .6 : .85, box.width / plan.wide) : tab === 'learn' ? .85 : innerHeight < 1040 ? Math.max(.75, Math.min(1, whole / high)) : 1; z = Math.max(least, Math.min(plan ? 1.25 : 1.6, plan ? box.width / plan.wide : Math.max(1, box.width / wide), room / high)); z = Math.floor(z * 20) / 20; const grow = () => { view.style.zoom = z; view.style.setProperty('--small', 1 / Math.max(z, z < 1 ? .87 : 1)); measure(); }; if (z !== 1) { grow(); if (high > room + 1 && z > least) { z = Math.max(least, Math.floor(z * room / high * 20) / 20); grow(); } }
      // In the first tab, a later step may be taller than the space: the frame grows then. But the first picture has to fit, so for that one, everything gets a little smaller.
      if (!plan && tab === 'learn' && high > room + 1) { const one = () => { MOTION.change(view, drawing(0), 0); return view.getBoundingClientRect().height; }; for (let h = one(); h > room + 1 && z > .6; h = one()) { z = Math.max(.6, Math.min(z - .05, Math.floor(z * room / h * 20) / 20)); grow(); } held = Math.min(high, room); } }
    view.style.flex = ''; view.style.setProperty('--caps', Math.min(1.2, Math.max(1, 1 / z))); view.style.minHeight = Math.floor((held || Math.ceil(high)) / z) + 'px'; show(at, true);
  }
  root.querySelectorAll('.see').forEach(li => li.onclick = e => { if (!e.target.closest('.defn') && !getSelection().toString()) tour(li); });
  root.querySelectorAll('.fold').forEach(b => b.onclick = () => { const on = b.closest('.eg').classList.toggle('open'); b.setAttribute('aria-expanded', on); b.textContent = on ? 'Close' : 'Why?'; size(); });
  root.querySelectorAll('.again').forEach(b => b.onclick = () => { const o = b.nextElementSibling, on = o.hidden; o.hidden = !on; b.setAttribute('aria-expanded', on); b.lastChild.innerHTML = on ? 'Close the other way' : 'Still unclear? <b>Explain it another way</b>'; if (on) { const p = $('#learn'); p.scrollTo({ top: p.scrollTop + b.getBoundingClientRect().top - p.getBoundingClientRect().top - 12, behavior: MOTION.calm.matches ? 'instant' : 'smooth' }); } });
  const go = i => { stop(); show(i); }; if (film) { film.touched = stop; film.changed = () => { delta?.classList.toggle('later', at > 0 && film.more()); buttons(); }; } // “What changed” comes with the last move of a step
  $('#back').onclick = () => { if (tab === 'more' && costly) return open('cost'); if (tab === 'more' || tab === 'cost') return open('steps'); stop(); if (film?.back()) return; if (!at) return open('learn'); go(at - 1); };
  { const b = $('#last'), to = lastUp(mine); if (to) { b.hidden = false; b.innerHTML = `<span aria-hidden="true">«</span> ${to[2]}`; b.title = to[1]; b.onclick = () => visit(to[0]); } }
  // You can go to the next question at any time. In the NeetCode list, a problem that you didn't finish counts as skipped: the NeetCode page marks it, and doesn't suggest it again.
  { const b = $('#skip'); b.innerHTML = `${skipTo[2]} <span aria-hidden="true">»</span>`; b.title = skipTo[1];
    b.onclick = () => { const c = inList() && theList().some(x => x[0] === site.slug && x[1] === mine) && NC.find(c => c.href === mine); if (c && !c.done()) try { localStorage.setItem('leetrick-skip', JSON.stringify({ ...stored('leetrick-skip'), [`${site.slug}/${mine}`]: 1 })); } catch {} visit(skipTo[0]); }; }
  $('#fwd').onclick = () => { if (tab === 'learn') return open('steps'); if (tab === 'more') return visit(L.next[0]); if (tab === 'cost') return open('more'); stop(); at === end && !film?.more() ? open(costly ? 'cost' : 'more') : ahead(); }; label();
  guessB.onclick = () => { guess = !guess; try { localStorage.setItem('leetrick-guess', guess ? 1 : ''); } catch {} if (tab !== 'steps') open('steps'); label(); $('#quiz').textContent = ''; asked = -1; if (guess && !quiz()) $('#quiz').innerHTML = '<p class="pen">Press Next. I’ll ask you when it gets interesting.</p>'; };
  $('#jump').onclick = () => { if (tab !== 'steps') open('steps', 1); go(steps.findIndex((x, j) => j > at && (x.g || x.win))); };
  $('#play').onclick = () => { if (timer) return stop(); if (tab !== 'steps') open('steps', 1); if (at === end && !film?.more()) { film?.rewind(); show(0); } start(); };
  $('#speed').oninput = e => { speed = +e.target.value; try { localStorage.setItem('leetrick-speed', speed); } catch {} if (timer) start(); };
  $('#scrub').oninput = e => { if (tab !== 'steps') open('steps', 1); go(+e.target.value); };
  $('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(lines.map(l => l[0]).join('\n')); b.textContent = 'Copied ✓'; } catch { b.textContent = 'Select and copy'; } setTimeout(() => b.textContent = 'Copy', 1600); };
  root.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { open(b.dataset.open); $('#' + b.dataset.open).scrollTop = 0; });
  $('.tabs').onclick = e => { const b = e.target.closest('button'); if (b) open(b.dataset.tab); };
  $('.tabs').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.stopPropagation(); const all = [...e.currentTarget.children], b = all[(all.indexOf(document.activeElement) + d + all.length) % all.length]; open(b.dataset.tab); b.focus(); };
  keys = e => { if (e.target.matches('input,pre,video') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') { if (tab === 'learn') open('steps'); else if (tab === 'steps') { stop(); ahead(); } else if (tab === 'cost') open('more'); } if (e.key === 'ArrowLeft') $('#back').disabled || $('#back').click(); };
  app.querySelectorAll('.q').forEach(box => {
    const i = +box.dataset.q, q = L.quiz[i], bs = [...box.querySelectorAll('button')], why = box.querySelector('.why');
    const win = () => { bs.forEach((b, j) => { b.disabled = true; b.classList.toggle('r', j === q[2]); }); why.innerHTML = '✓ ' + md(q[3]); };
    if (solved[L.id + i]) win();
    bs.forEach((b, j) => b.onclick = () => {
      if (j === q[2]) { solved[L.id + i] = 1; save(); win(); if (L.done(L)) { ticked(); if (!L.base) try { localStorage.setItem('leetrick-when', JSON.stringify({ [`${site.slug}/${L.id}`]: dayNo(), ...stored('leetrick-when') })); } catch {} } }
      else { b.classList.add('w'); b.disabled = true; why.textContent = 'Not quite. Have another go. 🤔'; }
    });
  });
  if (resume?.id === L.id) at = resume.at; const first = resume?.id === L.id && resume.tab || 'learn'; resume = null;
  open(first, 2); if (!sized) show(at, true); sizer = () => { size(); rise(); }; document.fonts?.ready.then(() => { if (pre.isConnected) size(); });
}
let width = innerWidth, height = innerHeight, wait;
addEventListener('resize', () => { if (innerWidth === width && (innerWidth < 900 || innerHeight === height)) return; width = innerWidth; height = innerHeight; clearTimeout(wait); wait = setTimeout(() => sizer?.(), 60); });
addEventListener('sizes', () => sizer?.());
addEventListener('keydown', e => keys?.(e));
function route() {
  if (/^#(last-)?question$/.test(location.hash)) return location.replace(`#${LIST[location.hash === '#question' ? 'find' : 'findLast'](x => isProblem(x[0]))[0]}`);
  const gone = HUB && MOVED.find(([from, , id]) => from === site.slug && location.hash.slice(1).split('/')[0] === id); if (gone) return location.replace(`${HUB}${gone[1]}/${location.search}${location.hash}`);
  clearInterval(timer); timer = keys = sizer = here = null; solved = stored(KEY);
  const k = LESSONS.findIndex(L => L.id === location.hash.slice(1));
  const c = NC.find(c => !c.own && c.href === location.hash.slice(1));
  const w = NC.find(c => `${c.href}/slow` === location.hash.slice(1) && SLOW_WAYS.includes(c.p[0]));
  const oops = typeof WRONG !== 'undefined' && NC.find(c => `${c.href}/wrong` === location.hash.slice(1) && WRONG[c.p[0]]);
  const both = NC.find(c => `${c.href}/race` === location.hash.slice(1) && RACES[c.p[0]]);
  const made = NC.find(c => `${c.href}/build` === location.hash.slice(1) && canBuild(c.p[0]));
  k >= 0 ? lesson(LESSONS[k], k) : made ? building(made) : w ? slowly(w) : oops ? wrongly(oops) : both ? race(both) : location.hash === '#basics' ? basics() : c ? classic(c) : home(); scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', route); wire(HUB);
function boot(d) { site.deal(d?.game); speed = d?.speed || speed; resume = d?.here || null; try { if (sessionStorage.getItem('leetrick-back')) { sessionStorage.removeItem('leetrick-back'); const l = stored('leetrick-last'); if (l.site === site.slug && `#${l.id}` === location.hash) resume = l; } } catch {} route(); }
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ game: site.game(), speed, here }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
