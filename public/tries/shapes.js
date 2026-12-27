// Draws the data structures of a page (a heap, a stack, a queue, a deque, a dictionary or a set), and marks what changed in every step.
// The contents come from the running code: practice/steps.py records them for the pages in practice/shapes.txt.
const SHAPES = (() => {
  const safe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const NAME = { heap: '⛰️ Heap', stack: '🥞 Stack', queue: '🚶 Queue', deque: '🚂 Deque', dict: '🗂️ Dictionary', set: '🎯 Set' }, LEFT = { heap: 'Popped', stack: 'Popped', dict: 'Removed', set: 'Removed' };
  const most = (B, f) => Math.max(0, ...B.steps.map(f)), outs = s => s.out || [];
  // One entry: [number, what's on it, the small text next to it, what the code really stores].
  const chip = (B, [u, v, sub], c = '') => `<span class="chip ${c}" data-id="${B.name}${u}"><b>${safe(v)}</b>${sub ? `<i>${safe(sub)}</i>` : ''}</span>`;
  const mark = (s, x) => s.new?.includes(x[0]) ? 'xnew' : '', gone = (B, list) => list.map(x => chip(B, x, 'xgone')).join('');
  // What left in this step waits next to the structure, crossed out. The space is always there, so nothing jumps.
  const tray = (B, s) => most(B, t => outs(t).length) ? `<div class="xtray"><small${outs(s).length ? '' : ' class="xoff"'}>${LEFT[B.kind]}</small><div class="chips">${gone(B, outs(s))}</div></div>` : '';
  const DRAW = {
    heap(B, s) {
      const SHOW = 15, n = Math.min(SHOW, most(B, t => t.now.length)), deep = Math.floor(Math.log2(Math.max(1, n))), H = 47, h = deep * H + 42, d = i => Math.floor(Math.log2(i + 1)), X = i => (i + 1.5 - 2 ** d(i)) / 2 ** d(i) * 100, Y = i => d(i) * H + 20, now = s.now.slice(0, SHOW);
      return `<div class="kt xheap" style="height:${h}px;--deep:${2 ** deep}"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true">${now.map((_, i) => i ? `<path d="M${X((i - 1) >> 1)} ${Y((i - 1) >> 1)}L${X(i)} ${Y(i)}"/>` : '').join('')}</svg>${now.map((x, i) => `<div class="cell ${i ? '' : 'xtop'} ${mark(s, x)}" data-id="${B.name}${x[0]}" style="left:${X(i)}%;top:${Y(i)}px">${safe(x[1])}</div>`).join('')}</div>${tray(B, s)}
        <div class="xbehind"><small>The list behind it</small><div class="chips">${now.map(x => `<span class="chip" data-id="${B.name}${x[0]}r"><b>${safe(x[3])}</b></span>`).join('') || '<em>Empty</em>'}${s.now.length > SHOW ? `<em>+${s.now.length - SHOW}</em>` : ''}</div></div>`;
    },
    stack(B, s) {
      const SHOW = 6, n = Math.min(SHOW, most(B, t => t.now.length)), now = s.now.slice(-SHOW), hid = s.now.length - now.length;
      return `<div class="xtower" style="--n:${n}"><div class="chips">${[...now].reverse().map((x, i) => chip(B, x, `${i ? '' : 'xtop'} ${mark(s, x)}`)).join('')}</div><small>${hid ? `+${hid} more below` : now.length ? 'bottom' : 'empty'}</small></div>${tray(B, s)}`;
    },
    queue(B, s) {
      const SHOW = 8, now = s.now.slice(0, SHOW), at = end => outs(s).filter(x => x[3] === end), wide = end => most(B, t => outs(t).filter(x => x[3] === end).length);
      return `<div class="xouts" style="--n:${wide('front')}"><div class="chips">${gone(B, at('front'))}</div></div><div class="xpipe"><div class="chips">${now.map((x, i) => chip(B, x, `${i ? '' : 'xtop'} ${mark(s, x)}`)).join('') || '<em>Empty</em>'}${s.now.length > SHOW ? `<em>+${s.now.length - SHOW}</em>` : ''}</div><small>${B.kind === 'deque' ? '⇄ front' : '← front, out'}</small><small>${B.kind === 'deque' ? 'back ⇄' : 'back, in ←'}</small></div><div class="xouts xend" style="--n:${wide('back')}"><div class="chips">${gone(B, at('back').reverse())}</div></div>`;
    },
    dict(B, s) {
      const val = (v, was) => Array.isArray(v) ? v.map((y, i) => was && i >= was.length ? `<ins>${safe(y)}</ins>` : safe(y)).join(', ') || '[ ]' : safe(v), one = Array.isArray(s.now[0]?.[2]);
      return `<div class="xpairs" style="--n:${most(B, t => t.now.length)}"><p><small>key</small><small>value</small></p><div class="chips">${s.now.map(x => { const was = s.was?.[x[0]]; return `<span class="chip ${mark(s, x)} ${was === undefined ? '' : 'xturn'}" data-id="${B.name}${x[0]}"><b>${safe(x[1])}</b><i${was === undefined || one ? '' : ` data-was="${safe(was)}"`}>${val(x[2], was)}</i></span>`; }).join('') || '<em>Empty</em>'}</div></div>${tray(B, s)}`;
    },
    set(B, s) { return `<div class="xbag"><div class="chips">${[...s.now].sort((a, b) => a[0] - b[0]).map(x => chip(B, x, mark(s, x))).join('') || '<em>Empty</em>'}</div></div>${tray(B, s)}`; },
  };
  DRAW.deque = DRAW.queue;
  const shape = (B, s) => `<div class="shape s-${B.kind}"><p class="lab"><b>${NAME[B.kind]}</b> <code>${safe(B.name)}</code>${B.note ? `, ${safe(B.note)}` : ''}</p><div class="xbody">${DRAW[B.kind](B, s)}</div></div>`;

  // ---------- what changed ----------
  // The marks are attributes and classes, so the text of a cell stays as it is.
  const text = e => e.textContent.trim(), key = e => e.firstElementChild ? text(e.firstElementChild) : text(e), clean = s => safe(s.replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+/u, ''));
  const say = (name, ...what) => `<span>${name ? `<i>${name}</i> ` : ''}${what.join(' ')}</span>`, plus = t => `<ins>＋${/^[−-]/.test(t) ? '\u00a0' : ''}${safe(t)}</ins>`, minus = t => `<s>${safe(t)}</s>`, turn = (a, b) => a !== '' ? `${safe(a)} → <b>${safe(b)}</b>` : `<b>${safe(b)}</b>`;
  function compare(old, now) {
    const said = [], twin = (e, sel) => { const all = [...now.querySelectorAll(sel)]; return [...old.querySelectorAll(sel)][all.indexOf(e)]; };
    for (const f of now.querySelectorAll('.facts span')) { const b = f.querySelector('b'), k = text(f).slice(0, -text(b).length), o = [...old.querySelectorAll('.facts span')].find(x => text(x).slice(0, -text(x.querySelector('b')).length) === k)?.querySelector('b'); if (o && text(o) !== text(b)) { b.dataset.was = text(o); said.push(say(clean(k), turn(text(o), text(b)))); } }
    for (const r of now.querySelectorAll('.kr,.row,.grid')) {
      const o = twin(r, '.kr,.row,.grid'); if (!o) continue;
      const A = [...o.querySelectorAll(':scope>.cell')], B = [...r.querySelectorAll(':scope>.cell')], P = '.kp,.ptrs', from = [...o.querySelectorAll(P)], to = [...r.querySelectorAll(P)], where = (L, n) => L.findIndex(p => [...p.children].some(i => text(i) === n));
      if (A.length === B.length) B.forEach((c, i) => { const a = text(A[i]), b = text(c); if (a === b || !b) return; if (a) c.dataset.was = a; else c.classList.add('xnew'); said.push(say('', a ? turn(a, b) : plus(b))); });
      to.forEach((p, i) => [...p.children].forEach(e => { const n = text(e), j = where(from, n); if (j === i) return; said.push(say(clean(n), j < 0 ? `at <b>${i}</b>` : turn(j, i))); if (j >= 0 && to[j] && !to[j].children.length) to[j].dataset.old = n; }));
    }
    for (const l of now.querySelectorAll('.chips')) {
      const o = twin(l, '.chips'); if (!o) continue; const A = [...o.querySelectorAll('.chip')], bag = [...A], went = [], came = [];
      for (const c of l.querySelectorAll('.chip')) { const i = bag.findIndex(a => key(a) === key(c)); if (i < 0) { c.classList.add('xnew'); came.push(plus(key(c))); continue; } const [a] = bag.splice(i, 1), v = c.children[1], w = a.children[1]; if (v && w && text(v) !== text(w)) { v.dataset.was = text(w); came.push(`${safe(key(c))}: ${turn(text(w), text(v))}`); } }
      for (const a of bag) { const g = a.cloneNode(true), i = A.indexOf(a); g.className = 'chip xgone'; went.push(minus(key(a))); l.querySelector('em')?.remove(); l.insertBefore(g, l.children[i] || null); }
      if (went.length || came.length) said.push(say(clean(l.previousElementSibling ? text(l.previousElementSibling).split(',')[0] : ''), ...went, ...came));
    }
    return said;
  }
  const inside = (B, s) => { const name = `<code>${safe(B.name)}</code>`, bits = [...outs(s).map(x => minus(x[1])), ...s.now.filter(x => s.new?.includes(x[0])).map(x => plus(x[1]))];
    for (const x of s.now) if (s.was && x[0] in s.was) { const w = s.was[x[0]]; bits.push(`${safe(x[1])}: ${Array.isArray(w) && Array.isArray(x[2]) ? x[2].slice(w.length).map(plus).join(' ') || turn(w.join(', '), x[2].join(', ')) : turn(w, x[2])}`); }
    return bits.length ? `<span>${name} ${bits.join(' ')}</span>` : ''; };
  const parse = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content; };
  // Adds the structures and the marks to the steps of a page.
  function dress(steps, list) {
    if (!list) return;
    const bare = steps.map(s => { const d = parse(s.view); for (const B of list) if (B.for) for (const l of d.querySelectorAll('.lab')) if (text(l).startsWith(B.for)) l.parentElement.remove(); return d; });
    steps.forEach((s, i) => {
      const now = bare[i].cloneNode(true), said = i ? [...list.map(B => inside(B, B.steps[i])), ...compare(bare[i - 1], now)].filter(Boolean) : [], box = document.createElement("div"); box.append(now);
      s.view = box.innerHTML + list.map(B => shape(B, B.steps[i])).join('');
      s.delta = `<b>${i ? 'What changed' : 'The start'}</b>${said.join('') || `<span>${i === steps.length - 1 ? 'Nothing more. We’re done.' : i ? 'Nothing this time.' : 'Press Next, and watch what moves.'}</span>`}`;
    });
  }
  return { dress };
})();
