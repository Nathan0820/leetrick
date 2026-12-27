// Draws the data structures of a page (a heap, a stack, a queue, a deque, a dictionary or a set), and marks what changed in every step.
// The contents come from the running code: practice/steps.py records them for the pages in practice/shapes.txt.
const SHAPES = (() => {
  const safe = s => String(s).replace(/\binf\b/g, '∞').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const NAME = { heap: '⛰️ Heap', stack: '🥞 Stack', queue: '🚶 Queue', deque: '🚂 Deque', dict: '🗂️ Dictionary', set: '🎯 Set' }, LEFT = { heap: 'Popped', stack: 'Popped', dict: 'Removed', set: 'Removed' };
  const most = (B, f) => Math.max(0, ...B.steps.map(f)), outs = s => s.out || [];
  // One entry: [number, what's on it, the small text next to it, what the code really stores].
  const chip = (B, [u, v, sub], c = '') => `<span class="chip ${c}" data-id="${B.name}${u}"><b>${safe(v)}</b>${sub ? `<i>${safe(sub)}</i>` : ''}</span>`;
  const mark = (s, x) => s.new?.includes(x[0]) ? 'xnew' : '', gone = (B, list) => list.map(x => chip(B, x, 'xgone')).join('');
  // What left in this step waits next to the structure, crossed out. The space is always there, so nothing jumps.
  const tray = (B, s) => most(B, t => outs(t).length) ? `<div class="xtray"><small${outs(s).length ? '' : ' class="xoff"'}>${LEFT[B.kind]}</small><div class="chips">${gone(B, outs(s))}</div></div>` : '';
  const DRAW = {
    heap(B, s) {
      const SHOW = 15, n = Math.min(SHOW, most(B, t => t.now.length)), deep = Math.floor(Math.log2(Math.max(1, n))), subs = B.steps.some(t => t.now.some(x => x[2])), long = (k, w) => w * Math.max(0, ...B.steps.map(t => Math.max(0, ...t.now.map(x => String(x[k] ?? '').length)))), H = subs ? 70 : 47, h = deep * H + (subs ? 60 : 42), d = i => Math.floor(Math.log2(i + 1)), X = i => (i + 1.5 - 2 ** d(i)) / 2 ** d(i) * 100, Y = i => d(i) * H + 20, now = s.now.slice(0, SHOW);
      return `<div class="kt xheap" style="height:${h}px;--deep:${2 ** deep};--w:${Math.max(52, long(1, 9) + 20, long(2, 7) + 10)}px"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true">${now.map((_, i) => i ? `<path d="M${X((i - 1) >> 1)} ${Y((i - 1) >> 1) + (subs ? 36 : 0)}L${X(i)} ${Y(i)}"/>` : '').join('')}</svg>${now.map((x, i) => `<div class="cell ${i ? '' : 'xtop'} ${mark(s, x)}" data-id="${B.name}${x[0]}" style="left:${X(i)}%;top:${Y(i)}px">${safe(x[1])}</div>${x[2] ? `<small data-id="${B.name}${x[0]}t" style="left:${X(i)}%;top:${Y(i) + 18}px">${safe(x[2])}</small>` : ''}`).join('')}</div>${tray(B, s)}
        <div class="xbehind"><small>The list behind it</small><div class="chips">${now.map(x => `<span class="chip" data-id="${B.name}${x[0]}r"><b>${safe(x[3])}</b></span>`).join('') || '<em>Empty</em>'}${s.now.length > SHOW ? `<em>+${s.now.length - SHOW}</em>` : ''}</div></div>`;
    },
    stack(B, s) {
      const SHOW = 6, n = Math.min(SHOW, most(B, t => t.now.length)), now = s.now.slice(-SHOW), hid = s.now.length - now.length;
      return `<div class="xtower" style="--n:${n};--w:${Math.max(0, ...B.steps.flatMap(t => t.now.map(x => `${x[1]}${x[2] || ''}`.length + (x[2] ? 5 : 0)))) * 9 + 34}px"><div class="chips">${[...now].reverse().map((x, i) => chip(B, x, `${i ? '' : 'xtop'} ${mark(s, x)}`)).join('')}</div><small>${hid ? `+${hid} more below` : now.length ? 'bottom' : 'empty'}</small></div>${tray(B, s)}`;
    },
    queue(B, s) {
      const SHOW = 8, now = s.now.slice(0, SHOW), at = end => outs(s).filter(x => x[3] === end), wide = end => most(B, t => outs(t).filter(x => x[3] === end).length);
      return `<div class="xouts" style="--n:${wide('front')}"><div class="chips">${gone(B, at('front'))}</div></div><div class="xpipe"><div class="chips">${now.map((x, i) => chip(B, x, `${i ? '' : 'xtop'} ${mark(s, x)}`)).join('') || '<em>Empty</em>'}${s.now.length > SHOW ? `<em>+${s.now.length - SHOW}</em>` : ''}</div><small>${B.kind === 'deque' ? '⇄ front' : '← front, out'}</small><small>${B.kind === 'deque' ? 'back ⇄' : 'back, in ←'}</small></div><div class="xouts xend" style="--n:${wide('back')}"><div class="chips">${gone(B, at('back').reverse())}</div></div>`;
    },
    dict(B, s) {
      const val = (v, was) => Array.isArray(v) ? v.map((y, i) => was && i >= was.length ? `<ins>${safe(y)}</ins>` : safe(y)).join(', ') || '[ ]' : safe(v), one = Array.isArray(s.now[0]?.[2]), n = most(B, t => t.now.length), two = n > 3 && B.steps.every(t => t.now.every(x => `${x[1]}`.length < 9 && [].concat(x[2]).join(', ').length + `${t.was?.[x[0]] ?? ''}`.length < 12)), head = '<small>key</small><small>value</small>';
      return `<div class="xpairs${two ? ' xtwo' : ''}" style="--n:${two ? Math.ceil(n / 2) : n};--all:${n}"><p>${head}${two ? head : ''}</p><div class="chips">${s.now.map(x => { const was = s.was?.[x[0]]; return `<span class="chip ${mark(s, x)} ${was === undefined ? '' : 'xturn'}" data-id="${B.name}${x[0]}"><b>${safe(x[1])}</b><i${was === undefined || one ? '' : ` data-was="${safe(was)}"`}>${val(x[2], was)}</i></span>`; }).join('') || '<em>Empty</em>'}</div></div>${tray(B, s)}`;
    },
    set(B, s) { return `<div class="xbag"><div class="chips">${[...s.now].sort((a, b) => a[0] - b[0]).map(x => chip(B, x, mark(s, x))).join('') || '<em>Empty</em>'}</div></div>${tray(B, s)}`; },
  };
  DRAW.deque = DRAW.queue;
  const shape = (B, s) => `<div class="shape s-${B.kind}"><p class="lab"><b>${NAME[B.kind]}</b> <code>${safe(B.name)}</code>${B.note ? `, ${safe(B.note)}` : ''}</p><div class="xbody">${DRAW[B.kind](B, s)}</div></div>`;

  // ---------- what changed ----------
  // The marks are attributes and classes, so the text of a cell stays as it is.
  const text = e => e.textContent.trim(), key = e => e.firstElementChild ? text(e.firstElementChild) : text(e), clean = s => safe(s.replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+/u, ''));
  const say = (name, ...what) => `<span>${name ? `<i>${name}</i> ` : ''}${what.join(' ')}</span>`, plus = t => `<ins>＋${/^[−-]/.test(t) ? '\u00a0' : ''}${safe(t)}</ins>`, minus = t => `<s>${safe(t)}</s>`, word = t => t === '' ? '""' : safe(t), turn = (a, b) => a !== '' ? `${safe(a)} → <b>${word(b)}</b>` : `<b>${word(b)}</b>`;
  // Marks the parts of a picture that are different from the picture before, and says it in words.
  const ROWS = '.kr,.row,.grid', PTR = '.kp,.ptrs', label = e => { const l = e.previousElementSibling; return l?.matches('p') ? text(l) : ''; };
  function compare(old, now) {
    const said = [], twin = (e, sel) => { const A = [...old.querySelectorAll(sel)], B = [...now.querySelectorAll(sel)], l = label(e); return A.length === B.length ? A[B.indexOf(e)] : l && A.filter(a => label(a) === l).length === 1 && A.find(a => label(a) === l); };
    const change = (c, a, b, many, name = '') => { if (!a) c.classList.add('xnew'); else if (many || a.length > 5) c.classList.add('xturn'); else c.dataset.was = a; said.push(say(name, a ? turn(a, b) : plus(b))); };
    for (const f of now.querySelectorAll('.facts span')) { const b = f.querySelector('b'), k = text(f).slice(0, -text(b).length), o = [...old.querySelectorAll('.facts span')].find(x => text(x).slice(0, -text(x.querySelector('b')).length) === k)?.querySelector('b'); if (o && text(o) !== text(b)) { b.dataset.was = text(o); said.push(say(clean(k), turn(text(o), text(b)))); } }
    for (const r of now.querySelectorAll(ROWS)) {
      const o = twin(r, ROWS); if (!o || r.matches('.still')) continue;
      const A = [...o.querySelectorAll(':scope>.cell')], B = [...r.querySelectorAll(':scope>.cell')], from = [...o.querySelectorAll(PTR)], to = [...r.querySelectorAll(PTR)], where = (L, n) => L.findIndex(p => [...p.children].some(i => text(i) === n));
      const other = B.filter((c, i) => A[i] && text(A[i]) !== text(c)).length, grew = B.length > A.length && !other && !r.matches('.kg,.grid'), l = clean(label(r).split(/[,:]/)[0]), name = (other === 1 || grew && B.length === A.length + 1) && l.length < 25 ? l : '';
      // If nearly everything is different, it's another picture, and marks would only confuse.
      if (A.length === B.length && (other < 5 || other < B.length * .6)) B.forEach((c, i) => { const a = text(A[i]), b = text(c); if (a !== b && b) change(c, a, b, other > 6, name); });
      else if (grew && A.length) B.slice(A.length).forEach(c => text(c) && change(c, '', text(c), false, name));
      if (from.length === to.length) to.forEach((p, i) => [...p.children].forEach(e => { const n = text(e), j = where(from, n); if (j === i) return; said.push(say(clean(n), j < 0 ? `at <b>${i}</b>` : turn(j, i))); if (j >= 0 && to[j] && !to[j].children.length) to[j].dataset.old = n; }));
    }
    // The nodes of a tree: the same place, but another text.
    for (const r of now.querySelectorAll('.tree,.kt')) {
      const o = twin(r, '.tree,.kt'); if (!o) continue; const at = new Map([...o.children].map(e => [e.nodeName + e.getAttribute('style'), e]));
      const both = [...r.children].filter(e => e.matches('.cell,small')).map(e => [e, at.get(e.nodeName + e.getAttribute('style'))]).filter(x => x[1]), other = both.filter(([e, a]) => text(e) !== text(a)); if (other.length > 4 && other.length > both.length * .6) continue;
      for (const [e, a] of other) if (text(e)) { if (e.matches('.cell')) change(e, text(a), text(e)); else { e.classList.add('xsub'); said.push(say('', text(a) ? turn(text(a), text(e)) : plus(text(e)))); } }
    }
    for (const l of now.querySelectorAll('.chips')) {
      const o = twin(l, '.chips'); if (!o || l.matches('.still')) continue; const real = '.chip:not(.miss)', A = [...o.querySelectorAll(real)], C = [...l.querySelectorAll(real)], bag = [...A], went = [], came = [], stay = [];
      // A list with equal values, like the heights of columns: the place counts.
      if (A.length === C.length && [A, C].some(L => new Set(L.map(key)).size < L.length && !L[0].children[1])) { C.forEach((c, i) => { const a = key(A[i]), b = key(c); if (a !== b) { if (a.length > 5) c.classList.add('xturn'); else c.dataset.was = a; said.push(say('', turn(a, b))); } }); continue; }
      for (const c of C) { const i = bag.findIndex(a => key(a) === key(c)); stay.push(i < 0 ? null : bag.splice(i, 1)[0]); }
      if (A.length > 1 && C.length > 1 && !stay.some(Boolean)) continue;
      C.forEach((c, i) => { if (!stay[i]) { c.classList.add('xnew'); return came.push(plus(key(c))); } const v = c.children[1], w = stay[i].children[1]; if (v && w && text(v) !== text(w)) { v.dataset.was = text(w); came.push(`${safe(key(c))}: ${turn(text(w), text(v))}`); } });
      if (bag.length < 4) for (const a of bag) { const g = a.cloneNode(true), i = A.indexOf(a); g.className = 'chip xgone'; [...l.children].find(e => e.matches('em') && !e.textContent.includes('←'))?.remove(); l.insertBefore(g, l.children[i] || null); }
      went.push(...bag.map(a => minus(key(a)))); if (went.length || came.length) said.push(say(clean(label(l).split(',')[0]), ...went, ...came));
    }
    return said;
  }
  const few = (list, n = 6) => list.length > n ? [...list.slice(0, n - 1), `and ${list.length - n + 1} more`] : list;
  const inside = (B, s) => { const name = `<code>${safe(B.name)}</code>`, bits = [...few(outs(s).map(x => minus(x[1]))), ...few(s.now.filter(x => s.new?.includes(x[0])).map(x => plus(x[1])))];
    for (const x of s.now) if (s.was && x[0] in s.was) { const w = s.was[x[0]]; bits.push(`${safe(x[1])}: ${Array.isArray(w) && Array.isArray(x[2]) ? x[2].slice(w.length).map(plus).join(' ') || turn(w.join(', '), x[2].join(', ')) : turn(w, x[2])}`); }
    return bits.length ? `<span>${name} ${bits.join(' ')}</span>` : ''; };
  // The variables, as steps.py recorded them: [name, old, new], [function, '↩', value], [name, '…', how many more], [name, 0, [new ones]], [name, [gone ones], 0]
  const spoken = ([name, a, b]) => { const code = `<code>${safe(name)}</code>`;
    return `<span>${a === '↩' ? `${code} returns <b>${word(b)}</b>` : a === '…' ? `and ${b} more in ${code}` : Array.isArray(a) || Array.isArray(b) ? `${code} ${[...few((a || []).map(minus)), ...few((b || []).map(plus))].join(' ')}` : a === '' ? `${code} = <b>${word(b)}</b>` : `${code} ${turn(a, b)}`}</span>`; };
  // It stays one or two lines: very long values are only mentioned if there's nothing else, and the most important changes come first.
  function brief(list, room) {
    const all = []; for (const [n, a, b] of list) { const l = all.at(-1); if (l && l[0] === n && Array.isArray(l[1]) && Array.isArray(b)) l[2] = b; else all.push([n, a, b]); }
    const long = ([, a, b]) => !Array.isArray(a) && !Array.isArray(b) && `${a}${b}`.length > 30, short = all.filter(x => !long(x)); let used = 0;
    return (short.length ? short : all.slice(0, 1)).map(x => [x, spoken(x)]).filter(([x, h], i) => { const n = h.replace(/<[^>]+>/g, '').length + 2; if (i && used + n > room) { used = 1e3; return false; } used += n; return true; }).map(x => x[1]);
  }
  const parse = h => { const t = document.createElement('template'); t.innerHTML = h || ''; return t.content; }, html = d => { const b = document.createElement('div'); b.append(d); return b.innerHTML; };
  // A structure takes the place of the old panel. If a chip there had a color (like the one that was just found), it keeps it.
  function swap(d, B, s) {
    const l = [...d.querySelectorAll('p')].find(l => l.nextElementSibling?.matches('.chips') && text(l).startsWith(B.for)); if (!l) return null;
    const box = l.nextElementSibling, own = parse(shape(B, s)).firstElementChild, mine = [...own.querySelectorAll('.chip,.xheap .cell')].filter(c => !c.matches('.xgone,.xbehind *'));
    for (const c of box.querySelectorAll('.chip')) { const color = [...c.classList].filter(x => !['chip', 'top'].includes(x)); if (!color.length) continue; const same = mine.filter(m => (m.matches('.cell') ? text(m) : key(m)) === key(c)); if (color.includes('miss') && !same.length) own.querySelector('.xpairs .chips,.xbag .chips')?.append(c.cloneNode(true));
      if (same.length) { same[0].classList.add(...color); mine.splice(mine.indexOf(same[0]), 1); } }
    if (l.parentElement?.matches('.kc')) { l.parentElement.remove(); return [own]; }
    box.remove(); l.replaceWith(own); return [own, true];
  }
  // Adds the structures and the marks to the steps of a page. X: what steps.py recorded for this page.
  function dress(steps, X, keepMem) {
    if (!X?.said) return; const list = X.list || [];
    const bare = steps.map(s => [parse(s.view), keepMem ? null : parse(s.mem)]), pics = steps.map((s, i) => { const [v, m] = bare[i].map(d => d?.cloneNode(true)), late = []; let last;
      for (const B of list) { const on = B.for && (swap(v, B, B.steps[i]) || m && swap(m, B, B.steps[i])); const [own, placed] = on || [parse(shape(B, B.steps[i])).firstElementChild]; if (placed) last = own; else if (last && !on) { last.after(own); last = own; } else late.push(own); }
      return [v, m, late]; });
    const plain = pics.map(p => p.slice(0, 2).map(d => { const c = d?.cloneNode(true); c?.querySelectorAll('.shape').forEach(e => { e.replaceChildren(); }); return c; }));
    steps.forEach((s, i) => {
      const [v, m, late] = pics[i], seen = [];
      // The structures know their changes themselves, so they stay out of the comparison.
      if (i) [v, m].forEach((d, k) => { if (!d) return; const own = [...d.querySelectorAll('.shape')], holes = own.map(e => { const h = e.cloneNode(); e.replaceWith(h); return h; }); seen.push(...compare(plain[i - 1][k], d)); holes.forEach((h, j) => h.replaceWith(own[j])); });
      v.append(...late); s.view = html(v); if (m) s.mem = html(m);
      const mine = i ? list.map(B => inside(B, B.steps[i])).filter(Boolean) : [], said = [...mine, ...brief(X.said[i], 62 - mine.join('').replace(/<[^>]+>/g, '').length)], named = x => x.match(/<i>(.*?)<\/i>/)?.[1], calm = seen.filter(x => /<i>(?!No |Extra )/.test(x) && !seen.some(y => named(y) && named(x).startsWith(named(y) + ' ')) && x.replace(/<[^>]+>/g, '').length < 32), all = said.length ? said : calm.length ? calm.slice(0, 3) : seen.length < 3 ? seen : [], look = d => (d?.textContent || '').replace(/\s+/g, ' '), other = i && bare[i].some((d, k) => look(d) !== look(bare[i - 1][k]));
      s.delta = `<b>${i ? 'What changed' : 'The start'}</b>${all.join('') || `<span>${i === steps.length - 1 ? 'Nothing more. We’re done.' : other ? 'Look at the picture: it shows what’s new.' : i ? 'No value changed in this step.' : 'Press Next, and watch what moves.'}</span>`}`;
    });
  }
  // For “Fix the bug”: one structure, from its old and its new contents (texts). It finds out by itself what came and what left.
  function one(kind, name, was, now) {
    const kept = new Map(), A = was || [], n = A.length, m = now.length;
    if (kind === 'stack') for (let i = 0; i < Math.min(n, m) && A[i] === now[i]; i++) kept.set(i, i);
    else if (kind === 'heap') { const bag = A.map((x, i) => [x, i]); now.forEach((x, i) => { const j = bag.findIndex(b => b[0] === x); if (j >= 0) kept.set(i, bag.splice(j, 1)[0][1]); }); }
    else { const T = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === now[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]); for (let i = 0, j = 0; i < n && j < m;) if (A[i] === now[j]) kept.set(j++, i++); else T[i + 1][j] >= T[i][j + 1] ? i++ : j++; }
    const bare = x => /^"[^"]*"$/.test(x) ? x.slice(1, -1) : x, label = x => bare(kind === 'heap' && x[0] === '(' ? x.slice(1).split(', ')[0].replace(/[,)]+$/, '') : x), row = (x, u) => [u, label(x), '', x], stay = new Set(kept.values()), last = Math.max(-1, ...stay);
    const s = { now: now.map((x, i) => row(x, kept.has(i) ? 'o' + kept.get(i) : 'n' + i)), new: was ? now.map((_, i) => 'n' + i).filter((_, i) => !kept.has(i)) : [], out: A.map((x, i) => stay.has(i) ? null : [...row(x, 'o' + i).slice(0, 3), kind === 'queue' || i < last || !stay.size && kind !== 'deque' ? 'front' : 'back']).filter(Boolean) };
    return shape({ kind, name, steps: [s] }, s);
  }
  return { dress, one };
})();
