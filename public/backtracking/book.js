// Leetrick: the monk's book. Shared by every topic: the chapter page, the lesson page, and everything handwritten.
// A topic's app.js calls BOOK({...}) once, after lessons.js (LESSONS, CLASSICS, md) and notes.js (NOTES).
const CHAPTERS = [['arrays-hashing', 'Arrays & Hashing', '🗄️', '#7a5426'], ['two-pointers', 'Two Pointers', '🐸', '#2b5273'], ['stack', 'Stack', '🥞', '#4b3b66'], ['sliding-window', 'Sliding Window', '🍣', '#83384c'], ['binary-search', 'Binary Search', '🔍', '#2b5d4b'], ['linked-list', 'Linked List', '🔗', '#5d5a1e'], ['trees', 'Trees', '🌳', '#35602c'], ['heap', 'Heap', '⛰️', '#8c3b22'], ['backtracking', 'Backtracking', '🧭', '#1f5a63'], ['tries', 'Tries', '🔤', '#6d2f5e'], ['graphs', 'Graphs', '🕸️', '#3d3f7d'], ['dp-1', '1-D DP', '🪜', '#7d3a2b'], ['intervals', 'Intervals', '📅', '#46505c'], ['greedy', 'Greedy', '🍬', '#8a4a12'], ['dp-2', '2-D DP', '🧮', '#2f4a78'], ['advanced-graphs', 'Advanced Graphs', '🗺️', '#54542a'], ['bits', 'Bit Manipulation', '🔢', '#5a3d6b'], ['math', 'Math & Geometry', '📐', '#2f5a5e']];
const roman = n => [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const tally = n => { let d = ''; const w = i => 6 + i * 8 + Math.floor(i / 5) * 6; for (let i = 0; i < n; i++) { const x = w(i); d += i % 5 === 4 ? `M${x - 37} 17L${x - 3} 4` : `M${x} ${i % 2}L${x + (i % 3) - 1} ${21 - i % 2}`; } return `<svg width="${w(n)}" height="22" aria-hidden="true"><path d="${d}"/></svg>`; };
// A loop as if drawn around something with a pen. pathLength 1 lets the CSS draw it.
const loopSvg = (x, y, w, h) => `<svg class="penloop" aria-hidden="true" width="${w}" height="${h}" style="left:${x}px;top:${y}px"><path pathLength="1" d="M${w * .12} ${h * .25}C${w * .35} ${-h * .12} ${w * 1.02} ${-h * .05} ${w} ${h * .52}C${w * .97} ${h * 1.12} ${w * .05} ${h * 1.12} 0 ${h * .55}C${-w * .02} ${h * .2} ${w * .3} ${-h * .05} ${w * .62} ${h * .02}"/></svg>`;
const thumbs = (hub, me) => `<div class="thumbs">${CHAPTERS.map(([slug, name, e, k]) => `<a href="${hub}${slug}/" title="${name}" aria-label="Chapter: ${name}" class="${slug === me ? 'me' : ''}" style="--k:${k}">${e}</a>`).join('')}</div>`;

// What you recognized on the practice page, without help: { 'heap/lc-215': 1, … }
const known = () => { try { return JSON.parse(localStorage.getItem('leetrick-practice')).known || {}; } catch { return {}; } };
const mark = (e, say) => `<span class="mk"><span class="sr">${say}</span><span aria-hidden="true">${e}</span></span>`, WATCHED = mark('👀', 'watched'), KNOWN = mark('💪', 'recognized in practice');

function BOOK(site) {
const app = document.getElementById('app'), $ = s => app.querySelector(s), HUB = window.LEETRICK_HUB || '';
const face = { Easy: '🟢', Medium: '🟡', Hard: '🔴' }, KEY = site.key, no = CHAPTERS.findIndex(c => c[0] === site.slug) + 1, [, NAME, EMOJI] = CHAPTERS[no - 1];
const NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth', 'twenty-fifth'];
// What real scribes liked to write on the last line
const FAREWELLS = [site.farewell, 'Three fingers write, and the whole body aches.', 'The candle is short. Good night.', 'Forgive my ink, but check my indexes.', 'Now give the scribe some soup.', 'The page was long, and the ink was cold.'];
let solved = {}; try { solved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(solved)); } catch {} };
const isDone = L => L.quiz.every((_, i) => solved[L.id + i]);
// The NeetCode 150 problems of this chapter: [problem, tip] from lessons.js, and the page with its animation from classics.js, or the trick that already solves it.
const NC = CLASSICS.map(([p, tip]) => { const X = CLASSIC_PAGES[p[0]], own = typeof X === 'string'; return { p, tip, own, X, under: own ? X : X.under, href: own ? X : `lc-${p[0]}`, done: () => own ? isDone(LESSONS.find(L => L.id === X)) : solved[`lc-${p[0]}`] }; });
let mine = {}; const strong = href => !!mine[`${site.slug}/${href}`], tickOf = c => (c.done() ? WATCHED : '') + (strong(c.href) ? KNOWN : '');
let guess = false; try { guess = !!localStorage.getItem('leetrick-guess'); } catch {}
let timer = null, keys = null, sizer = null, speed = 5;
let here = null, resume = null; // which lesson and step is open, so a page update doesn't lose your place
const url = s => `https://leetcode.com/problems/${s}/`;
const run = `<div class="run"><a href="${HUB || '#home'}"${HUB ? ' aria-label="Leetrick home"' : ''}><b>Leetrick</b></a><a href="#home"><i><span class="w">Chapter </span>${roman(no).toUpperCase()} ${EMOJI} ${NAME.replace('&', '&amp;')}</i></a></div>${HUB ? thumbs(HUB, site.slug) : ''}`;

// ---------- the chapter's first page ----------
function home() {
  mine = known(); const groups = [...new Set(LESSONS.map(L => L.group))], done = LESSONS.filter(isDone).length;
  app.innerHTML = `${run}<section class="band"><div class="head"><div class="mini" aria-hidden="true">${EMOJI}</div><div><p class="kick">Chapter ${roman(no).toUpperCase()}: ${NAME.replace('&', '&amp;')}</p><h1>${site.title}</h1></div></div>
    <p class="intro">${site.intro}</p>${site.table}<div class="gamebar"><p id="say" aria-live="polite"></p>${site.buttons}<button id="again">New game</button></div></section>
  <section class="band"><h2>Which trick does your problem need?</h2><p class="pen tally">${done ? done === LESSONS.length ? `All ${done} learned. The abbot is impressed! 🎉` : `${done} of ${LESSONS.length} so far ${tally(done)}` : 'Match your problem to a clue. Pass both exercises to earn a ✓'}</p>
    ${groups.map(g => `<div class="group"><h3>${g}</h3><ul>${LESSONS.map((L, i) => L.group !== g ? '' : `<li><a href="#${L.id}"><span class="num">${roman(i + 1)}.</span><span class="em">${L.emoji}</span><span><b>${L.name}</b><small>${face[L.lc[3]]} LC ${L.lc[0]}</small></span><em>${md(L.signal)}</em><span class="tick">${isDone(L) ? '<span class="sr">done</span><span aria-hidden="true">✓</span>' : ''}${strong(L.id) ? KNOWN : ''}</span></a>${NC.some(c => c.under === L.id) ? `<div class="under">${NC.filter(c => c.under === L.id && !c.own).map(c => `<a href="#${c.href}">🔥 ${c.p[0]}. ${c.p[1]}${tickOf(c)}</a>`).join('')}</div>` : ''}</li>`).join('')}</ul></div>`).join('')}</section>
  ${site.warmup ? `<section class="band"><h2>${site.warmup}</h2><p>These are the NeetCode 150 problems for this topic. Each one has its own explanation and animation, and the tricks above build on them.</p>
    <div class="classics">${NC.map(c => `<div><a href="#${c.href}">${c.p[0]}. ${c.p[1]}</a>${tickOf(c)}<p>${face[c.p[3]]} ${md(c.tip)}</p></div>`).join('')}</div></section>` : ''}
  <section class="band"><h2>Four bugs that bite everyone 🐛</h2><div class="bugs">${site.bugs.map(b => `<div><h3>${md(b[0])}</h3><p>${md(b[1])}</p></div>`).join('')}</div></section>`;
  site.play();
}

// ---------- a lesson ----------
const paint = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/("[^"]*"|'[^']*')|\b(def|class|while|for|in|if|elif|else|return|not|is|and|or|from|import|break|continue|lambda|True|False|None|self)\b|\b(\d[\d.e-]*)\b/g,
    (m, a, b) => `<span class="${a ? 'st' : b ? 'kw' : 'nu'}">${m}</span>`);
// The first word starts with a painted letter. Screen readers get the plain word.
const opening = s => { const m = md(s).match(/^([A-Za-z])([\p{L}’]*)(.*)$/su); return m ? `<span class="sr">${m[1]}${m[2]}</span><span aria-hidden="true"><span class="cap1">${m[1].toLowerCase()}</span>${m[2]}</span>${m[3]}` : md(s); };
function lesson(L, k) {
  const steps = []; L.run((tag, note, view, mem, o = {}) => steps.push({ tag, note, view, mem, ...o }));
  const lines = L.code.split('\n').map(l => l.split('¤')), [num, title, slug, diff, prem] = L.lc, prev = LESSONS[k - 1], next = LESSONS[k + 1];
  const [keyLine, caption, tip, icon, aside, mark] = NOTES[L.id], fig = roman(k + 1).toUpperCase();
  const code = ([l], i) => i === keyLine ? l.match(/^ */)[0] + `<u class="key">${paint(l.trim())}</u>` : paint(l) || ' ';
  app.innerHTML = `${run}<nav aria-label="Lessons"><a class="home" href="#home">Contents</a>${LESSONS.map(x => `<a href="#${x.id}" title="${x.name}" aria-label="${x.name}" class="${isDone(x) ? 'ok' : ''}" ${x === L ? 'aria-current="page"' : ''}>${x.emoji}</a>`).join('')}</nav>
  <section class="band lesson"><div class="head"><div class="mini" aria-hidden="true">${L.emoji}</div><div><p class="kick">The ${NTH[k]} trick of ${site.of}</p><h1>${L.name}</h1><p class="pen">Clue: ${md(L.signal)}</p></div></div>
    <div class="trick"><div>${L.idea.map((p, i) => i ? `<p>${md(p)}</p>` : `<p class="first">${opening(p)}</p>`).join('').replace(/<b>(?=[^<]{1,13}<\/b>)/g, '<b class="whole">')}<p class="pen tip">☞ ${md(tip)}</p></div>
    <div class="recipe"><h3>In short</h3><dl>${site.recipe.map(([q, f]) => `<dt>${q}</dt><dd>${md(L[f])}</dd>`).join('')}</dl></div></div></section>
  <section class="band"><p class="kick">Worked example</p><h2><span class="lc">LC ${num}:</span> ${title}</h2><p class="prob">${face[diff]} ${diff}${prem ? ' 🔒 Premium' : ''}. ${md(L.problem)} <a href="${url(slug)}">Open on LeetCode</a></p>
    <div class="lab2"><div class="stage"><p class="fig">Figure ${fig} <i>${caption}</i></p><div id="view"></div><div id="mem"></div><p id="note" aria-live="polite"></p>
      <div class="ctl"><button id="back" title="Left arrow key">← Back</button><button id="fwd" class="main" title="Right arrow key">Next →</button><button id="play">▶ Play</button><button id="jump">${L.jump || site.jump || 'Next number ⏭'}</button></div>
      <div class="scrub"><input id="scrub" type="range" min="0" max="${steps.length - 1}" value="0" aria-label="Step"><output id="count" for="scrub"></output><label>Speed <input id="speed" type="range" min="1" max="10" value="${speed}"></label></div></div>
    <div class="side"><div class="codebox"><header><p class="fig">The spell <i>in Python</i></p><button id="copy">Copy</button></header><pre tabindex="0">${lines.map((l, i) => `<div>${code(l, i)}</div>`).join('')}</pre></div>
      <div class="trap"><h3>Watch out!</h3><p>${md(L.trap)}</p></div>
      <div class="scribe"><span aria-hidden="true">${icon}</span><p class="pen quiet">${aside}</p></div></div></div></section>
  <section class="band two"><div><h2>Exercises 🧠</h2>${L.quiz.map((q, i) => `<div class="q" data-q="${i}"><p data-n="${i + 1}.">${md(q[0])}</p>${q[1].map((o, j) => `<button data-j="${j}"><span>${md(o)}</span></button>`).join('')}<p class="why" aria-live="polite"></p></div>`).join('')}</div>
    <div><h2>Further problems 🏋️</h2><ul class="prac">${L.practice.map((p, i) => `<li><a href="${url(p[2])}"><b>${p[0]}. ${p[1]}</b><span>${i === L.practice.findIndex(x => !x[4]) ? '<i class="pen">try this!</i>' : ''}<span>${face[p[3]]} ${p[3]}${p[4] ? ' 🔒' : ''}</span></span></a></li>`).join('')}</ul>
      <p class="pen colophon">Here ends the ${NTH[k]} trick.<br>${FAREWELLS[k % FAREWELLS.length]}</p></div></section>
  <section class="ends">${prev ? `<a href="#${prev.id}">← ${prev.emoji} ${prev.name}</a>` : '<a href="#home">← Contents</a>'}<span class="pg">${roman(k + 1)}</span>${next ? `<a href="#${next.id}">${next.emoji} ${next.name} →</a>` : '<a href="#home">🎓 Back to all tricks</a>'}</section>`;

  play(L, k, steps, lines, keyLine, mark);
}

// ---------- a NeetCode 150 problem ----------
function classic(c) {
  const X = c.X, pages = NC.filter(x => !x.own), k = pages.indexOf(c), prev = pages[k - 1], next = pages[k + 1], [n, title, slug, diff, prem] = c.p, T = LESSONS.find(L => L.id === X.under);
  const lines = X.code.split('\n').map(l => { const [a, b = ''] = l.split('¤'); return [a, b.replace('!', '')]; }), keyLine = X.code.split('\n').findIndex(l => l.endsWith('!'));
  app.innerHTML = `${run}<nav aria-label="NeetCode 150 problems"><a class="home" href="#home">Contents</a>${pages.map(x => `<a href="#${x.href}" title="${x.p[1]}" aria-label="${x.p[1]}" class="${x.done() ? 'ok' : ''}" ${x === c ? 'aria-current="page"' : ''}>${x.X.emoji}</a>`).join('')}</nav>
  <section class="band lesson"><div class="head"><div class="mini" aria-hidden="true">${X.emoji}</div><div><p class="kick">NeetCode 150: ${NAME.replace('&', '&amp;')}, ${k + 1} of ${pages.length}</p><h1>${title}</h1><p class="pen">${md(c.tip)}</p></div></div>
    <div class="trick"><div><p class="ask">${face[diff]} ${diff}${prem ? ' 🔒 Premium' : ''}. ${md(X.ask)} <a href="${url(slug)}">Open LC ${n} on LeetCode</a></p>${X.idea.map(p => `<p>${md(p)}</p>`).join('')}</div>
    <div class="recipe"><h3>In short</h3><dl><dt>What does it cost?</dt><dd>${md(X.cost)}</dd><dt>Which trick is next?</dt><dd><a href="#${T.id}">${T.emoji} ${T.name}</a>: ${md(T.signal)}</dd></dl></div></div></section>
  <section class="band"><h2>Step by step</h2><div class="lab2" style="margin-top:16px"><div class="stage"><p class="fig">Figure ${k + 1} <i>${X.fig ? md(X.fig) : `<code>${X.test.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`}</i></p><div id="view"></div><div id="mem"></div><p id="note" aria-live="polite"></p>
      <div class="ctl"><button id="back" title="Left arrow key">← Back</button><button id="fwd" class="main" title="Right arrow key">Next →</button><button id="play">▶ Play</button><button id="jump">To the end ⏭</button></div>
      <div class="scrub"><input id="scrub" type="range" min="0" value="0" aria-label="Step"><output id="count" for="scrub"></output><label>Speed <input id="speed" type="range" min="1" max="10" value="${speed}"></label></div></div>
    <div class="side"><div class="codebox"><header><p class="fig">The spell <i>in Python</i></p><button id="copy">Copy</button></header><pre tabindex="0">${lines.map(([l], i) => `<div>${i === keyLine ? l.match(/^ */)[0] + `<u class="key">${paint(l.trim())}</u>` : paint(l) || ' '}</div>`).join('')}</pre></div>
      ${X.trap ? `<div class="trap"><h3>Watch out!</h3><p>${md(X.trap)}</p></div>` : ''}<div class="more"><p class="kick">Ready for more? The closest trick in this chapter:</p><a href="#${T.id}"><span aria-hidden="true">${T.emoji}</span><b>${T.name}</b></a>${HUB ? `<a href="${HUB}practice/"><span aria-hidden="true">🎯</span><b>Would you recognize it without the title?</b></a>` : ''}</div></div></div></section>
  <section class="ends">${prev ? `<a href="#${prev.href}">← ${prev.X.emoji} ${prev.p[1]}</a>` : '<a href="#home">← Contents</a>'}<span class="pg">${k + 1}</span>${next ? `<a href="#${next.href}">${next.X.emoji} ${next.p[1]} →</a>` : '<a href="#home">🎓 Back to all tricks</a>'}</section>`;
  const steps = KIT.steps(X); $('#scrub').max = steps.length - 1;
  play({ id: c.href, nc: 1, quiz: [] }, k, steps, lines, keyLine);
}

// ---------- the player: steps, code and buttons ----------
function play(L, k, steps, lines, keyLine, mark) {
  let at = 0, asked = -1, tries = 0, right = 0; const pre = $('pre'), rows = [...pre.children], stage = $('.stage');
  const parts = [[$('#view'), s => s.view], [$('#mem'), (s, i) => L.nc ? '' : site.mem ? site.mem(s, i, steps) : s.mem], [$('#note'), s => md(s.note)]];
  // Guess mode: wherever this line was followed by different lines, ask which one comes next.
  const lineOf = t => lines.filter(l => t && l[1] === t).slice(0, 2).map(l => l[0].trim()).join('\n'), after = {};
  steps.forEach((s, i) => { const n = steps[i + 1]; if (n && lineOf(n.tag)) (after[s.tag] ||= new Set()).add(n.tag); });
  const fork = i => { const n = steps[i + 1], o = n && lineOf(n.tag) ? [...after[steps[i].tag]] : []; return new Set(o.map(lineOf)).size === o.length && o.length > 1 ? o : null; };
  const forks = steps.filter((_, i) => fork(i)).length;
  $('.scrub').insertAdjacentHTML('afterend', forks ? '<div class="guess"><button id="guess"></button><div id="quiz" aria-live="polite"></div></div>' : '');
  const label = () => { const b = $('#guess'); if (b) { b.setAttribute('aria-pressed', guess); b.textContent = guess ? '🔮 Guess mode is on' : '🔮 Guess the next step'; } };
  const score = () => tries ? ` ${right} of ${tries} so far.` : '';
  // Returns true if there's a question now. A second "Next" skips it.
  function quiz() {
    const o = guess && asked !== at && fork(at); if (!o) return false;
    asked = at; stop(); const n = steps[at + 1].tag, seen = new Set([n]); for (const t of o) if (seen.size < 4) seen.add(t);
    const opts = lines.map(l => l[1]).filter((t, i, a) => seen.has(t) && a.indexOf(t) === i); // in the order of the code
    $('#quiz').innerHTML = `<p><b>Which line comes next?</b> Look at the picture first.</p>${opts.map(t => `<button data-t="${t}"><code>${paint(lineOf(t))}</code></button>`).join('')}`;
    $('#quiz').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.t === n; tries++; if (ok) right++; show(at + 1); $('#quiz').innerHTML = `<p class="pen${ok ? '' : ' no'}">${ok ? '✓ Right!' : 'Not this time. The yellow line was next.'}${score()}</p>`; $('#fwd').focus({ preventScroll: true }); });
    const r = $('#quiz').getBoundingClientRect(); if (r.bottom > innerHeight) $('#quiz').scrollIntoView({ block: 'nearest' });
    return true;
  }
  const ahead = () => { if (!quiz()) show(at + 1); };
  const stop = () => { clearInterval(timer); timer = null; const b = $('#play'); if (b) b.textContent = '▶ Play'; };
  function show(i) {
    at = Math.max(0, Math.min(steps.length - 1, i)); const s = steps[at]; here = { id: L.id, at }; asked = -1; if ($('#quiz')) $('#quiz').textContent = '';
    const settle = L.nc ? null : site.keep?.($); for (const [el, html] of parts) el.innerHTML = html(s, at); settle?.(s);
    rows.forEach((r, j) => r.classList.toggle('on', lines[j][1] === s.tag));
    const on = pre.querySelector('.on'); if (on && pre.scrollHeight > pre.clientHeight) pre.scrollTop = on.offsetTop - pre.offsetTop - pre.clientHeight / 2;
    $('#scrub').value = at; $('#count').textContent = `${at + 1} of ${steps.length}`;
    $('#back').disabled = !at; $('#fwd').disabled = at === steps.length - 1; $('#jump').disabled = !steps.some((x, j) => j > at && (x.g || x.win));
    if (at === steps.length - 1) { stop(); if (L.nc && !solved[L.id]) { solved[L.id] = 1; save(); $('nav [aria-current]').classList.add('ok'); } }
    circle();
  }
  const answer = () => { const b = [...stage.querySelectorAll('.facts b,.big b')].at(-1); if (b) return [b];
    const cells = [...stage.querySelectorAll('#view :is(.hit,.win)')], y = e => Math.round(e.getBoundingClientRect().bottom / 8); return cells.every(c => y(c) === y(cells[0])) ? cells : []; };
  // The red pen: circle the answer on the last step, or whatever this lesson's note points at.
  function circle() {
    stage.querySelectorAll('.penloop,.say').forEach(e => e.remove());
    const last = at === steps.length - 1, hits = mark?.at === at ? mark.on.map(n => stage.querySelectorAll(mark.in)[n]) : last ? answer() : [];
    if (!hits.length || !hits.every(Boolean)) return;
    const o = stage.getBoundingClientRect(), r = hits.map(e => { const g = document.createRange(); g.selectNodeContents(e); return (e.matches('.facts b,.big b') ? g : e).getBoundingClientRect(); });
    const x = Math.min(...r.map(b => b.left)) - o.left, y = Math.min(...r.map(b => b.top)) - o.top, w = Math.max(...r.map(b => b.right)) - o.left - x, h = Math.max(...r.map(b => b.bottom)) - o.top - y;
    if (!w || w > o.width * .8) return;
    const px = 9, py = hits[0].matches('b') ? 4 : 7;
    stage.insertAdjacentHTML('beforeend', loopSvg(x - px, y - py, w + 2 * px, h + 2 * py) + (mark?.at === at ? `<p class="pen say" aria-hidden="true" style="left:${x + w + 18}px;top:${y - 4}px">${mark.say}</p>` : ''));
  }
  // Put the note next to the underlined line if there is room, otherwise under the code.
  function pin() {
    pre.querySelector('.keynote')?.remove(); $('.codebox>.keynote')?.remove();
    const box = pre.getBoundingClientRect(), end = i => { if (!rows[i]) return 1e9; const g = document.createRange(); g.selectNodeContents(rows[i]); return g.getBoundingClientRect().right - box.left + pre.scrollLeft; };
    const long = ['this line is the whole trick', 'the trick lives right here', 'this one does all the work'][k % 3];
    for (const say of [long, 'the trick!']) for (const [d, arrow] of [[0, '←'], [1, '↑'], [-1, '↓']]) {
      const i = keyLine + d, n = document.createElement('span'); if (!rows[i]) continue;
      n.className = 'pen keynote'; n.textContent = `${arrow} ${say}`; pre.append(n);
      const left = Math.max(end(i) + 12, d ? Math.min(end(keyLine) - 60, pre.clientWidth - n.offsetWidth - 8) : 0);
      if (left + n.offsetWidth <= pre.clientWidth - 4) { n.style.left = left + 'px'; n.style.top = rows[i].offsetTop + 'px'; return; }
      n.remove();
    }
    $('.codebox').insertAdjacentHTML('beforeend', '<span class="pen keynote below">↑ the underlined line is the whole trick</span>');
  }
  // Reserve the tallest step's height so the buttons never move while stepping.
  function reserve() {
    for (const [el, html] of parts) { el.style.minHeight = ''; let h = 0; steps.forEach((s, i) => { el.innerHTML = html(s, i); h = Math.max(h, el.getBoundingClientRect().height); }); el.style.minHeight = Math.ceil(h) + 'px'; }
  }
  const start = () => { clearInterval(timer); $('#play').textContent = '⏸ Pause'; timer = setInterval(ahead, 3600 / (1 + speed * .5)); };
  const go = i => { stop(); show(i); };
  $('#back').onclick = () => go(at - 1); $('#fwd').onclick = () => { stop(); ahead(); }; label();
  if (forks) $('#guess').onclick = () => { guess = !guess; try { localStorage.setItem('leetrick-guess', guess ? 1 : ''); } catch {} label(); $('#quiz').textContent = ''; asked = -1; if (guess && !quiz()) $('#quiz').innerHTML = '<p class="pen">Press Next. I’ll ask you when it gets interesting.</p>'; };
  $('#jump').onclick = () => go(steps.findIndex((x, j) => j > at && (x.g || x.win)));
  $('#play').onclick = () => { if (timer) return stop(); if (at === steps.length - 1) show(0); start(); };
  $('#speed').oninput = e => { speed = +e.target.value; if (timer) start(); };
  $('#scrub').oninput = e => go(+e.target.value);
  $('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(lines.map(l => l[0]).join('\n')); b.textContent = 'Copied ✓'; } catch { b.textContent = 'Select and copy'; } setTimeout(() => b.textContent = 'Copy', 1600); };
  keys = e => { if (e.target.matches('input,pre') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') { stop(); ahead(); } if (e.key === 'ArrowLeft') go(at - 1); };
  app.querySelectorAll('.q').forEach(box => {
    const i = +box.dataset.q, q = L.quiz[i], bs = [...box.querySelectorAll('button')], why = box.querySelector('.why');
    const win = () => { bs.forEach((b, j) => { b.disabled = true; b.classList.toggle('r', j === q[2]); }); why.innerHTML = '✓ ' + md(q[3]); };
    if (solved[L.id + i]) win();
    bs.forEach((b, j) => b.onclick = () => {
      if (j === q[2]) { solved[L.id + i] = 1; save(); win(); if (isDone(L)) $('nav [aria-current]').classList.add('ok'); }
      else { b.classList.add('w'); b.disabled = true; why.textContent = 'Not quite. Have another go. 🤔'; }
    });
  });
  reserve(); show(resume?.id === L.id ? resume.at : 0); resume = null; pin(); sizer = () => { reserve(); show(at); pin(); };
  document.fonts?.ready.then(() => { if (pre.isConnected) sizer(); });
  const cur = $('nav [aria-current]'); $('nav').scrollLeft = cur.offsetLeft - innerWidth / 2;
}
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; sizer?.(); } });
addEventListener('keydown', e => keys?.(e));
function route() {
  clearInterval(timer); timer = keys = sizer = here = null;
  const k = LESSONS.findIndex(L => L.id === location.hash.slice(1));
  const c = NC.find(c => !c.own && c.href === location.hash.slice(1));
  k >= 0 ? lesson(LESSONS[k], k) : c ? classic(c) : home(); scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', route);
function boot(d) { site.deal(d?.game); speed = d?.speed || speed; resume = d?.here || null; route(); }
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ game: site.game(), speed, here }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
