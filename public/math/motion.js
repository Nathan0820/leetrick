// Turns one picture into the next one: it changes the page in place, and glides everything that moved.
const MOTION = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const ROW = '.row,.kr,.grid,.hills,.towers,.beads,.tree,.kt,.net,.bins', CELL = '.cell,.hill', PTR = '.ptrs i,.kp i';
  const PART = `${CELL},${PTR},.chip,.frame,.bars i,.ki i,.tl i,.tl u,.plane i,.plane u,.wall i,.towers i,.bagrow span,.peaks i,.poles i,.times i,.city i,.bin i,.gantt i,.tri span,.line s,.planks span`;
  const drawn = html => { const t = document.createElement('template'); t.innerHTML = html;
    // The number cards of a picture belong together.
    const f = [...t.content.children].filter(e => e.matches('.facts')); f.slice(1).forEach(e => { f[0].append(...e.childNodes); e.remove(); });
    return t.content; };
  const chipKey = e => e.dataset.id || (e.firstElementChild?.textContent ?? e.textContent);
  // Trees, networks, linked lists and lines: parts are known by their place, or by their text if the whole drawing shifted.
  const MAP = '.tree,.kt,.net,.beads,svg', kind = e => e.nodeName + (e.nodeName === 'DIV' ? e.classList[0] : '');
  const spot = e => ['style', 'd', 'x', 'y', 'cx', 'cy'].map(n => e.getAttribute(n) || '').join() + (e.nodeName === 'g' && e.firstElementChild ? spot(e.firstElementChild) : '');
  function pairs(old, neu) {
    const A = [...old.children].map(e => ({ e, k: kind(e), s: spot(e), t: e.textContent })), B = [...neu.children].map(e => ({ e, k: kind(e), s: spot(e), t: e.textContent })), to = new Map();
    const free = list => list.filter(b => !to.has(b.e)), take = same => free(B).forEach(b => { const i = A.findIndex(a => a.k === b.k && same(a, b)); if (i >= 0) to.set(b.e, A.splice(i, 1)[0].e); });
    const place = (a, b) => a.s === b.s, text = (a, b) => a.t && a.t === b.t, still = B.some(b => b.k === 'DIVcell') && B.every(b => b.k !== 'DIVcell' || A.some(a => a.k === b.k && place(a, b)));
    take((a, b) => place(a, b) && a.t === b.t); if (still) take(place); take(text); take(place);
    // What's left moved and changed. That's clear only if as many parts came as went.
    for (const k of new Set(B.map(b => b.k))) if (free(B).filter(b => b.k === k).length === A.filter(a => a.k === k).length) take(a => a.k === k);
    return to;
  }
  let born = [];
  // Makes the old nodes look like the new ones, and keeps as many of them as possible.
  function sync(old, neu) {
    const byKey = neu.nodeType === 1 && neu.matches('.chips'), pool = byKey ? [...old.children] : null, count = neu.childNodes.length, map = neu.nodeType === 1 && neu.matches(MAP) ? pairs(old, neu) : null;
    if (map) { const kids = [...neu.children].map(b => { const a = map.get(b); if (a) dress(a, b); else born.push(b); return a || b; }); const keep = new Set(kids); [...old.childNodes].forEach(n => keep.has(n) || n.remove()); kids.forEach((k, i) => { if (old.childNodes[i] !== k) old.insertBefore(k, old.childNodes[i] || null); }); return; }
    [...neu.childNodes].forEach((b, i) => {
      let a = old.childNodes[i];
      if (byKey) { const j = pool.findIndex(c => chipKey(c) === chipKey(b)); if (j >= 0) { const c = pool.splice(j, 1)[0]; if (c !== a) old.insertBefore(c, a || null); a = c; } else { old.insertBefore(b, a || null); return; } }
      if (!a) return old.append(b);
      if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b);
      if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
      if (a.nodeType !== 1) return;
      dress(a, b);
    });
    while (old.childNodes.length > count) old.lastChild.remove();
  }
  function dress(a, b) {
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    sync(a, b);
  }
  // Where every part is, and what's written on it. A pointer is known by its name and its row.
  function look(el) {
    const rows = [...el.querySelectorAll(ROW)], m = new Map(), ptr = new Map();
    for (const e of el.querySelectorAll(PART)) { const row = e.closest(ROW), p = { e, r: e.getBoundingClientRect(), t: e.textContent, row, h: e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1 }; m.set(e, p);
      if (e.matches(PTR)) { p.name = `${rows.indexOf(row)}|${p.t}`; ptr.set(p.name, p); } }
    return { m, ptr, ids: new Map([...m.values()].filter(p => p.e.dataset.id).map(p => [p.e.dataset.id, p])) };
  }
  const run = (e, frames, ms, composite = 'add') => { const a = e.animate(frames, { duration: ms, easing: 'cubic-bezier(.3,.9,.35,1)', composite }); a.id = 'glide'; return a; };
  function glide(p, from, ms, lift) {
    const a = from.r, b = p.r; if (!a.width || !b.width) return;
    const z = p.h || 1, w = Math.abs(a.width - b.width) > 1.5, h = Math.abs(a.height - b.height) > 1.5, dx = (a.left - b.left) / z, dy = h && Math.abs(a.bottom - b.bottom) < 1.5 ? 0 : (a.top - b.top) / z;
    if (Math.abs(dx) > .7 || Math.abs(dy) > .7) run(p.e, lift ? [{ transform: `translate(${dx}px,${dy}px)`, zIndex: 5 }, { transform: `translate(${dx / 2}px,${dy / 2 - 16}px)`, zIndex: 5 }, { transform: 'translate(0,0)', zIndex: 5 }] : { transform: [`translate(${dx}px,${dy}px)`, 'translate(0,0)'] }, ms * (lift ? 1.3 : 1));
    // Bars and frames also change their size.
    if ((w || h) && p.e.matches('.frame,.bars i,.hill,.ki i,.tl i,.plane i,.towers i,.times i,.bin i,.peaks i,.poles i,.cell[style*=height]')) run(p.e, { ...(w && { width: [a.width / z + 'px', b.width / z + 'px'] }), ...(h && { height: [a.height / z + 'px', b.height / z + 'px'] }) }, ms, 'replace');
  }
  function change(el, html, ms = 340) {
    const neu = drawn(html), still = !ms || calm.matches || !el.offsetParent || !el.firstChild;
    if (still) { el.replaceChildren(neu); return; }
    const old = look(el), said = new Map([...el.querySelectorAll('.facts b')].map(b => [b.previousSibling?.textContent, b.textContent]));
    const gone = [...el.querySelectorAll('.chip')].map(c => [c, old.m.get(c).r, c.dataset.id]);
    for (const a of el.getAnimations({ subtree: true })) if (a.id === 'glide') a.cancel();
    born = []; sync(el, neu);
    for (const e of born) if (!e.matches(PART)) run(e, { opacity: [0, 1] }, ms, 'replace');
    const now = look(el), rows = new Map();
    for (const p of now.m.values()) {
      // Parts of a data structure have a number. So they glide even into another box, like from a stack to the ones that left.
      const id = p.e.dataset.id, o = id ? old.ids.get(id) : old.m.get(p.e);
      if (p.name) { const from = old.ptr.get(p.name); from ? glide(p, from, ms) : run(p.e, { opacity: [0, 1] }, ms, 'replace'); continue; }
      if (!o) { if (p.e.matches('.cell.none')) continue; run(p.e, { opacity: [0, 1], scale: ['.7', '1'] }, ms, 'replace'); continue; }
      if (!id && o.t !== p.t && p.e.matches(CELL)) { if (!rows.has(p.row)) rows.set(p.row, []); rows.get(p.row).push([p, o]); }
      else glide(p, o, ms);
    }
    // If the same values only changed places, they swap in the air. Otherwise the new value pops up.
    for (const list of rows.values()) {
      const a = list.map(x => x[0].t).sort().join('|'), b = list.map(x => x[1].t).sort().join('|'), left = list.map(x => x[1]), swap = list.length > 1 && a === b && list.every(x => x[0].t.trim());
      for (const [p, o] of list) if (swap) { let j = 0, best = 1e9; left.forEach((q, i) => { const d = q.t === p.t ? Math.abs(q.r.left - p.r.left) + Math.abs(q.r.top - p.r.top) : 1e9; if (d < best) { best = d; j = i; } }); glide(p, left.splice(j, 1)[0], ms, true); }
        else { glide(p, o, ms); if (p.t.trim()) run(p.e, { scale: ['.78', '1.08', '1'] }, ms, 'replace'); }
    }
    // A chip that leaves fades away where it was.
    for (const [c, r, id] of gone) if (!c.isConnected && r.width && !now.ids.has(id)) { const box = document.createElement('div'); box.className = 'g-old'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = `left:${r.left}px;top:${r.top}px`; box.append(c); document.body.append(box); box.animate({ opacity: [1, 0], translate: ['0', '0 14px'] }, ms).finished.finally(() => box.remove()); }
    // Pages with data structures mark the changes themselves (shapes.js).
    if (!el.querySelector('.shape')) for (const b of el.querySelectorAll('.facts b')) { const t = said.get(b.previousSibling?.textContent); if (t !== b.textContent) { const s = b.parentElement; s.classList.add('fresh'); } }
  }
  return { change, calm };
})();
