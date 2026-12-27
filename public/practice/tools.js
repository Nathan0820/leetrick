// The Python toolbox: what each tool does, what it costs, and its trap. The texts are in tools.txt, and tools.py checked every result by running the code.
function TOOLBOX({ $, view, head, esc, md, Q, pre }) {
const opened = new Set();
// “code  # → result” becomes the code, and the result at the right side.
const rows = (code, hide) => code.map((l, i) => { const [a, b] = l.split('# → '), html = a.trimEnd().match(/^ */)[0] + paintCode(a.trim()); return { html: b === undefined ? html : `${html} <span class="gives">${hide && i === code.length - 1 ? '<b>?</b>' : `<span class="sr">gives </span><span aria-hidden="true">→ </span>${esc(b)}`}</span>` }; });
const block = (code, hide, label) => `<div class="panel codebox open">${pre(rows(code, hide), label)}</div>`;
const card = t => `<div class="two"><div><h4>What it can do</h4>${block(t.code, 0, `${t.name}: examples`)}</div>
  <div><h4>What it costs ⏱️</h4><ul class="ops">${t.costs.map(([a, b]) => `<li><span>${md(a)}</span><b>${esc(b)}</b></li>`).join('')}</ul>${t.used.length ? `<p class="flat used"><b>${t.used.length}</b> of the 150 solutions ${t.used.length === 1 ? 'uses' : 'use'} it${t.used.length > 3 ? ', for example' : ''}: ${t.used.slice(0, 3).map(id => `<a href="../${id.replace('/', '/#')}">${esc(Q[id].lc[1])}</a>`).join(', ')}.</p>` : ''}</div></div>
  <div class="trap"><h4>⚠️ The trap</h4><p class="flat">${md(t.ask)}</p><div class="two"><div class="before">${block(t.trap, 1, 'The trap')}<button data-show>Think first, then check 👀</button></div><div class="answer2" hidden tabindex="-1"><p class="flat">${md(t.why)}</p>${block(t.better, 0, 'The better way')}</div></div></div>`;
function open(id) {
  const all = TOOLS.flatMap(g => g[1]); if (all.some(t => t.id === id)) opened.add(id);
  view.innerHTML = `<section>${head('Python', 'The Python toolbox', `${all.length} tools that you need again and again: what they do, what they cost, and where they trick you.`)}</section>
  ${TOOLS.map(([g, L]) => `<section><h2>${g}</h2>${L.map(t => `<details class="group panel tool" id="t-${t.id}" data-id="${t.id}"${opened.has(t.id) ? ' open' : ''}><summary>${icon('fold')}<span class="pic" aria-hidden="true">${t.emoji}</span><span class="what"><h3>${esc(t.name)}</h3><small>${md(t.what)}</small></span></summary><div class="inside"></div></details>`).join('')}</section>`).join('')}
  <section><h2>The imports</h2><p class="lead">LeetCode does this for you. In a real interview, you may have to write it yourself, so know these lines.</p>${block(['from collections import Counter, defaultdict, deque', 'from bisect import bisect_left, bisect_right', 'from functools import cache', 'from math import inf', 'import heapq'], 0, 'The imports')}</section>`;
  const fill = d => { const box = d.querySelector('.inside'), t = all.find(t => t.id === d.dataset.id); if (box.firstChild) return; box.innerHTML = card(t);
    box.querySelector('[data-show]').onclick = e => { const a = box.querySelector('.answer2'); e.target.remove(); a.hidden = false; box.querySelector('.before').innerHTML = block(t.trap, 0, 'The trap'); a.focus({ preventScroll: true }); if (a.getBoundingClientRect().bottom > innerHeight - 90) a.scrollIntoView({ block: 'nearest' }); }; };
  view.querySelectorAll('.tool').forEach(d => { if (d.open) fill(d); d.querySelector('summary').onclick = () => { opened[d.open ? 'delete' : 'add'](d.dataset.id); fill(d); }; });
  if (id) requestAnimationFrame(() => $(`#t-${id}`)?.scrollIntoView({ block: 'start' }));
}
return { open };
}
