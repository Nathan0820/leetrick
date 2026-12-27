// The cheat sheets: each chapter on one page, to read once more before an interview. build.js collects the texts from the chapters in SHEETS.
function CHEAT({ $, view, head, esc, md, name, when, Q, skeleton, FACE }) {
const chapter = s => CHAPTERS.find(c => c[0] === s), sites = CHAPTERS.map(c => c[0]);
const list = () => {
  view.innerHTML = `<section>${head('Cheat sheets', 'Each chapter on one page', 'For the evening before your interview, or whenever you want to go over a topic.')}</section>
  <section><ul class="rows">${CHAPTERS.map(([s, t, e]) => `<li><a class="line" href="#sheets/${s}"><span class="e" aria-hidden="true">${e}</span><span><b>${esc(t)}</b><small>${md(SHEETS[s].tip)}</small></span><span class="to" aria-hidden="true">→</span></a></li>`).join('')}</ul></section>
  <section><h2>How to use them</h2><ul class="cues"><li>Read a clue, look away, and say the trick out loud. Then check.</li><li>Do the same with the problems: how would you solve it, in one sentence?</li><li>Write one skeleton from memory. If you can’t, open its chapter again.</li></ul></section>`;
};
// How large the letters may be on paper, so that the page is full but it's still one page: 1 is for a chapter with much to say.
const size = X => { const w = X.pats.reduce((n, k) => n + 5 + SKELETONS[k][1].split('\n').length, 0) + 2.6 * (X.nc.length + X.tricks.length) + 1.5 * X.ops.length + X.use.length + 3.4 * X.bugs.length + 10; return Math.min(1.34, Math.max(.9, Math.sqrt(FULL / w))).toFixed(2); }, FULL = 128;
const sheet = s => {
  const X = SHEETS[s], [, title] = chapter(s), i = sites.indexOf(s), next = chapter(sites[(i + 1) % sites.length]);
  const part = (h, html, cls = '') => `<section class="part ${cls}"><h2>${h}</h2>${html}</section>`;
  view.innerHTML = `<section>${head('Cheat sheet', esc(title), md(X.tip))}<div class="next"><button id="print">Print it, or save it as a PDF 🖨️</button><a class="btn" href="#sheets">← All cheat sheets</a></div></section>
  <div class="sheet" style="--z:${size(X)}"><div>${part('Think of it when … 🔎', `<ul class="cues">${X.use.map(u => `<li>${md(u)}</li>`).join('')}</ul>`)}
    ${part(X.pats.length > 1 ? 'The skeletons 🦴' : 'The skeleton 🦴', X.pats.map(k => `<div class="bone"><h3><a href="#patterns/${k}">${name(k)}</a></h3><p><b>Fits when</b> ${when(k)}.</p><p><b>Breaks when</b> ${md(PATTERNS[k][5])}.</p>${skeleton(k)}</div>`).join(''), 'bones')}</div>
  <div>${part(X.tricks.length > 1 ? 'The must-know tricks ⭐' : 'The must-know trick ⭐', `<ul class="ops">${X.tricks.map(([id, e, t, clue, tip]) => `<li><span class="says">${md(clue)}</span><span class="full"><a href="../${s}/#${id}">${e} ${esc(t)}</a>: ${md(tip)}</span></li>`).join('')}</ul>`)}
    ${part('The NeetCode problems 🔥', `<ul class="ops">${X.nc.map(([id, why, cost]) => `<li><a href="../${id.replace('/', '/#')}">${FACE[Q[id].lc[3]]} ${Q[id].lc[0]}. ${esc(Q[id].lc[1])}</a><b>${esc(cost)}</b><span class="full">${md(why)}</span></li>`).join('')}</ul>`)}
    ${part('What does it cost? ⏱️', `<ul class="ops">${X.ops.map(([say, code, cost]) => `<li><span>${md(say)}</span><b>${esc(cost)}</b><code>${paintCode(code)}</code></li>`).join('')}</ul>`)}
    ${part('Four bugs that bite everyone 🐛', `<ul class="ops">${X.bugs.map(([t, why]) => `<li><span class="says">${md(t)}</span><span class="full">${md(why)}</span></li>`).join('')}</ul>`)}</div></div>
  <section class="next last"><a class="go" href="#sheets/${next[0]}">Next: ${next[2]} ${esc(next[1])} →</a><a class="btn" href="../${s}/">Open the chapter</a></section>`;
  $('#print').onclick = () => print();
};
// Paper is always white.
let was; addEventListener('beforeprint', () => { was ??= document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'light'; }); addEventListener('afterprint', () => { if (was) document.documentElement.dataset.theme = was; was = undefined; });
return { cheat: s => SHEETS[s] ? sheet(s) : list(), title: s => SHEETS[s] && `${chapter(s)[1]}: cheat sheet` };
}
