// Pictures made of blocks: lists stand on shelves, stacks are piles, and trees and heaps have branches. You see them from above and a little from the side, and one thing moves after another.
// STORIES has the pages that use them (topics/*/stories.js). Every step is a list of beats, and every beat is one move with its lines of code. All the other pages use motion.js.
const BLOCKS = (() => {
// ---------- telling a story ----------
// A scene says where everything is. `beat` changes it, and keeps a copy. So a story only names what's different.
//   block: { x: place, s: height of the shelf or of the pile below, z: how high it floats, o: 1 if you see it, c: color, label, sub: a second line, w: width, h: height }     mark: small words at the edge of a shelf
//   tree: how many places of a heap are taken, { heap: number }. story.trees says where it stands: { heap: { x: middle, s: the lowest row, n: most blocks, a / b: how far the 2nd / 3rd row goes to the sides, v: from row to row, w / h: size of a block } }. Every place is a small shelf of its own.
//   up: the branches of a tree, { block: the block above it }. They stay with their blocks.
//   over: a block with a larger number is drawn over the others, for example a wall in front of the water (c: 'water'). c: 'window' is a box of glass around some blocks
//   y: how far to the back a block stands, and d: how deep it is. A grid has rows behind each other. story.back: where one step to the back goes, story.deep: how deep the blocks are, story.flat: 1 if their text is on top
//   link: lines between blocks, { name: color, or null }. story.links says which: { name: [block, block, 1 for an arrow] }
//   to / low: the arrows above and below the blocks, { block: block }
//   c: 'sign' is a block without a body, only its text: + or < between two others
//   sum: the line above the picture, like 3 + 4 = 7 or 12 < 16. Copies of the blocks fly up to it, and the result flies back down to its place. It stays until the next beat.
//   pin: { name: block }, the pointers. story.pins says where they stand: up or down, or at the side of their block     was: old arrows, dotted     tie: dotted lines between two shelves     flag: a sign over a block     tray: a line of text with values
const spot = (t, i) => { const row = Math.floor(Math.log2(i + 1)), side = k => k % 2 ? -1 : 1, rows = Math.floor(Math.log2(t.n)); return [t.x + (row === 2 ? side((i - 1) >> 1) * t.a + side(i) * t.b : row ? side(i) * t.a : 0), t.s + (rows - row) * t.v]; };
// The place i of a tree, counted like in a heap: the root is 0, and below i are 2i + 1 and 2i + 2. t: { x, s: where the root is, a: how far each row goes to the sides, v: from row to row }
const place = (t, i) => { let x = t.x, n = 0; const path = []; for (let j = i; j; j = (j - 1) >> 1) path.unshift(j % 2 ? -1 : 1); for (const d of path) x += d * t.a[n++]; return [x, t.s - n * (t.v ?? .95)]; };
// A short formula stays on one line. A long one may only break before a sign.
const whole = t => t.replace(/\d+–\d+/g, r => `<span class="nb">${r}</span>`).replace(/[^\s(]+(?: [·=+−×÷] [^\s]+)+/g, f => f.replace(/<[^>]+>/g, '').length < 23 ? f.replace(/ /g, '\u00a0') : f.replace(/([·=+−×÷]) /g, '$1\u00a0'));
function tell(story, narrow) {
  let now = { block: {}, to: {}, low: {}, pin: {}, lane: {}, was: {}, tie: {}, shelf: {}, mark: {}, tree: {}, up: {}, link: {}, flag: null, tray: '', sum: null, cam: null }; let sums = 0; const steps = [], copy = x => JSON.parse(JSON.stringify(x));
  const has = o => Object.keys(o), S = { narrow,
    shelf(id, a, b, s = 0, o = 1) { now.shelf[id] = { a, b, s, o }; },
    // A plate on the ground, from a to b, and from the front to the back. A grid stands on it.
    floor(id, a, b, f, k, s = 0) { now.shelf[id] = { a, b, s, o: 1, f, k }; },
    // A block on a plate, at x and y.
    put(id, x, y, { s = 0, label = '', c = '', o = 1, w = .92, h = .1, d } = {}) { now.block[id] = { x, y, s, z: 0, o, c, w, h, d, label: `${label}` }; now.to[id] = null; },
    slide(id, x, y, s = 0) { const b = now.block[id]; Object.assign(b, { x, y, s, z: 0 }); delete b.air; },
    // Lines between blocks. color: '' is black, and null takes them away.
    link(color, ...names) { for (const n of names) now.link[n] = color; },
    // Blocks in a row, from x on. link: arrows from each one to the next.
    row(ids, x, s = 0, { link = 1, c = '', o = 1, labels, w = .62, h = .56, gap = 1 } = {}) { ids.forEach((id, i) => { now.block[id] = { x: x + i * gap, s, z: 0, o, c, w, h, label: `${labels ? labels[i] : id.replace(/^\D+(?=\d)/, '')}` }; if (link && i) now.to[ids[i - 1]] = id; now.to[id] ??= null; }); },
    none(id, x, s = 0) { now.block[id] = { x, s, z: 0, o: 1, c: '', w: .62, h: .56, label: 'None', none: 1 }; },
    // Block number n of a pile, counted from 0, stands on the ones below it.
    pile(id, x, n, s = 0, z = 0) { S.move(id, x, s + n * .58, z); }, label(id, text, sub = '') { Object.assign(now.block[id], { label: `${text}`, sub: `${sub}` }); }, size(id, w, h) { Object.assign(now.block[id], { w, h }); }, mark(id, text, x, s = 0, y) { now.mark[id] = { text, x, s, y, o: 1 }; },
    // A heap, with the smallest key on top. It works like heapq in Python, and every swap is one move.
    // push(id) and pop() change it at once, and give back the moves for a beat, and `met`: the blocks that changed places with this one.
    // With `show`, the two numbers stand side by side before each swap.
    heap(name, key, show) {
      const t = story.trees[name], all = [];
      const lay = (list, up, down) => () => { now.tree[name] = list.length; list.forEach((id, i) => { const [x, s] = spot(t, i), b = now.block[id]; Object.assign(b, { x, s, z: 0, air: 1 }); if (up === undefined) return; const d = Math.sign(spot(t, down)[0] - spot(t, up)[0]) * b.w * .62; if (i === up) b.swing = d; if (i === down) b.swing = -d; }); };
      const versus = (out, a, b) => { if (show) out.moves.push(...S.sum([[a, undefined, show(a)], show(a) < show(b) ? '<' : show(a) > show(b) ? '>' : '==', [b, undefined, show(b)]], { quick: 1 })); };
      const swap = (out, i, j) => { [all[i], all[j]] = [all[j], all[i]]; out.moves.push(lay([...all], Math.min(i, j), Math.max(i, j))); };
      const sink = (out, i) => { for (;;) { let j = 2 * i + 1; if (j >= all.length) return out; if (j + 1 < all.length && key(all[j]) >= key(all[j + 1])) j++; if (key(all[j]) > key(all[i])) return out; out.met.push(all[j]); versus(out, all[i], all[j]); swap(out, i, j); i = j; } };
      return { all, put(ids) { all.push(...ids); return lay([...all]); }, sink: i => sink({ met: [], moves: [] }, i),
        push(id) { all.push(id); const out = { met: [], moves: [lay([...all])] }; let i = all.length - 1; while (i && key(id) < key(all[(i - 1) >> 1])) { out.met.push(all[(i - 1) >> 1]); versus(out, id, all[(i - 1) >> 1]); swap(out, i, (i - 1) >> 1); i = (i - 1) >> 1; } if (i) versus(out, id, all[(i - 1) >> 1]); return out; },
        pop() { const top = all[0], end = all.pop(), out = { top, last: null, met: [], moves: [] }; if (!all.length) { out.moves.push(lay([])); return out; } all[0] = end; out.last = end; out.moves.push(lay([...all])); return sink(out, 0); } };
    },
    // ids: the blocks of a tree, row by row, and null for an empty place.
    tree(ids, t, { labels, o = 1, w = .62, h = .56, c = '' } = {}) { ids.forEach((id, i) => { if (!id) return; const [x, s] = place(t, i); now.block[id] = { x, s, z: 0, air: 1, o, c, w, h, label: `${labels[i]}`, away: i && (i % 2 ? -1 : 1), gap: i && Math.abs(x - place(t, (i - 1) >> 1)[0]) }; now.up[id] = ids[(i - 1) >> 1] || null; }); },
    // To a place in the air. bob: on the way, it goes up or down a little, so two blocks can pass each other.
    // A copy of a block. It begins exactly where the original is, and flies to x and s.
    copy(id, of, x, s, { c, h, w, label, y } = {}) { const a = now.block[of], b = now.block[id]; Object.assign(b, { from: { x: a.x, s: a.s + a.z, z: 0, w: a.w, h: a.h, y: a.y || 0, label: a.label }, x, s, z: 0, o: 1, w: w || b.w, h: h || a.h, label: `${label ?? a.label}` }); if (y !== undefined) b.y = y; if (c !== undefined) b.c = c; },
    sit(id, [x, s], bob) { Object.assign(now.block[id], { x, s, z: 0, air: 1 }); if (bob) now.block[id].bob = bob; }, place,
    get now() { return now; }, get to() { return now.to; }, get low() { return now.low; }, get tie() { return now.tie; },
    pin(o) { Object.assign(now.pin, o); }, hide(...names) { for (const n of names.length ? names : has(now.pin)) now.pin[n] = null; },
    color(c, ...ids) { for (const id of ids) now.block[id].c = c; }, uncolor(...ids) { for (const id of ids.length ? ids : has(now.block)) now.block[id].c = ''; },
    move(id, x, s, z) { const b = now.block[id]; b.x = x; delete b.air; if (s !== undefined) b.s = s; if (z !== undefined) b.z = z; }, lift(id, z = .12) { now.block[id].z = z; }, show(id, o = 1) { now.block[id].o = o; },
    flag(id, text) { now.flag = id ? { id, text } : null; }, tray(t) { now.tray = t; }, cam(a, b) { now.cam = [a, b]; }, forget() { now.was = {}; S.quiet = true; }, hop(...ids) { for (const id of ids) now.block[id].hop = 1; },
    // The moves of a sum. parts: a sign, a block's id as [id, color, text], or just a number. What comes after = is the result.
    // bad: which parts lose a comparison, counted from 0 without the signs. to: the result (or the winner) flies to these blocks, and `then` changes them. quick: everything in one move. == is an equal sign that compares.
    sum(parts, { bad = [], to, then, first, quick } = {}) {
      const n = ++sums, SIGN = /^([-+−×÷·/^&|<>≤≥=≠,]|==|or|max|min|and|%|\/\/)$/, lost = [bad].flat(), end = parts.indexOf('='), moves = []; let items;
      const values = () => items.filter(p => !p.op), red = () => values().forEach((p, i) => { if (lost.includes(i)) p.c = 'bad'; }), set = f => { now.sum = { n, items: copy(items) }; f?.(); };
      moves.push(() => { first?.(); items = parts.map((p, i) => typeof p === 'string' && SIGN.test(p) ? { op: 1, t: p === '==' ? '=' : p, seen: quick } : Array.isArray(p) ? { from: p[0], c: p[1] ?? now.block[p[0]]?.c, t: `${p[2] ?? now.block[p[0]].label}`, seen: 1 } : { t: `${p}`, c: '', seen: 1 }); if (end > 0) for (const p of items.slice(end)) { p.seen = quick ? 1 : 0; if (!p.op) { p.c ||= 'now'; p.mid = 1; delete p.from; } } if (quick) red(); set(); });
      if (!quick) moves.push(() => { for (const p of items) p.seen = 1; set(); }); if (!quick && lost.length) moves.push(() => { red(); set(); });
      if (to || then) moves.push(() => { const v = values(), win = end > 0 ? v.at(-1) : v.find((p, i) => !lost.includes(i)); set(then); if (to) now.sum.fly = { i: items.indexOf(win), to: [to].flat() }; });
      return moves;
    },
    // The first move of a beat: the result of the beat before flies to these blocks.
    land(to, then, i) { return S.keep(() => { const { n, items } = now.sum; now.sum = { n, items, fly: { i: i ?? items.length - 1, to: [to].flat() } }; then?.(); }); },
    // The sum of the beat before stays.
    keep(f = () => {}) { return Object.assign(() => f(), { keep: 1 }); },
    step() { steps.push([]); S.fresh = true; },
    // lines: one line of code or a list, from 0. moves: a function, or a list of them, which run one after the other.
    beat(lines, title, text, moves, slow = 1) {
      const from = copy(now), scenes = []; if (![moves].flat()[0]?.keep) now.sum = null; if (S.fresh) { now.was = {}; S.fresh = false; }
      for (const f of [moves].flat()) {
        const old = copy(now); for (const id in now.block) { delete now.block[id].hop; delete now.block[id].swing; delete now.block[id].bob; delete now.block[id].from; } S.quiet = false; f?.(S);
        // An arrow that turned leaves a dotted one behind, until the next step.
        if (!S.quiet) for (const id in old.to) if (old.to[id] && now.to[id] !== old.to[id] && now.block[id].o) now.was[id] ??= old.to[id];
        for (const id in now.was) if (now.was[id] === now.to[id]) delete now.was[id];
        // Pointers at the same block stand below each other. Whoever came first stays on top.
        const spots = {}; has(now.pin).forEach((n, i) => { const at = now.pin[n]; if (at) (spots[at + (((narrow && story.phone?.pins) || story.pins)[n][0] === 'up')] ||= []).push([old.pin[n] === at ? old.lane[n] || 0 : 9 + i, n]); });
        for (const k in spots) spots[k].sort((a, b) => a[0] - b[0]).forEach(([, n], i) => now.lane[n] = i);
        scenes.push(copy(now));
      }
      const hot = { to: has(now.to).filter(k => now.to[k] && now.to[k] !== from.to[k]), low: has(now.low).filter(k => now.low[k] && now.low[k] !== from.low[k]), pin: has(now.pin).filter(k => now.pin[k] && now.pin[k] !== from.pin[k]) };
      steps.at(-1).push({ lines: [lines].flat(), title, text: whole(text), slow, scenes, hot });
    },
  };
  for (const n in story.trees) { const t = story.trees[n], r = (t.w || .62) / 2 + .09; now.tree[n] = 0; for (let i = 0; i < t.n; i++) { const [x, s] = spot(t, i); S.shelf(n + i, x - r, x + r, s); } }
  for (const n in story.links) now.link[n] = null;
  story.set(S); const start = copy(now); story.run(S); return { ...story, ...(narrow && story.phone), start, steps, sums };
}

// ---------- the picture ----------
const board = (svg, story) => {
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)'), first = story.start, ids = Object.keys(first.block);
  // One step to the right, one step to the back, and one step up, in pixels of a block of size 1.
  const EX = [1, story.tilt ?? .2], EY = story.back || [.42, -.36], D = story.deep || .56, [F, B, T] = story.slim ? [-.18, D + .16, .1] : [-.34, D + .3, .15];
  const el = (tag, cls, parent = svg, at = {}) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); set(e, at); parent.append(e); return e; };
  const set = (e, at) => { for (const k in at) e.setAttribute(k, at[k]); }, mix = (a, b, t) => a + (b - a) * t, blend = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)], clamp = x => Math.max(0, Math.min(1, x)), label = (g, text) => { const t = el('text', '', g, { 'text-anchor': 'middle' }); t.textContent = text; return t; };
  let now = first, frame = 0, box = [0, 0], last = null;
  // How many blocks fit from left to right, and from top to bottom.
  const tops = Object.values(first.shelf).map(s => s.s), top = Math.max(...tops), high = story.high || top + .72, wide = c => c[1] - c[0] + .55, units = c => high + .28 + (story.air || 0) + (story.below || 0) + (c[1] - c[0]) * EX[1], PAD = story.pad || 40, trees = story.trees || {}, twigs = {}, limbs = {}, wires = {};

  const shelves = {}, marks = {}, blocks = {}, arrows = [], pins = {}, ties = {}, layer = () => el('g'), [G0, G1, G2, G3, G4] = [0, 0, 0, 0, 0].map(layer);
  for (const id in first.shelf) { const g = el('g', '', G0); shelves[id] = { g, edge: el('path', 'board edge', g), side: el('path', 'board side', g), top: el('path', 'board top', g) }; }
  for (const id in first.mark) { marks[id] = label(G0, first.mark[id].text); marks[id].setAttribute('class', 'mark'); }
  for (const n in trees) twigs[n] = Array.from({ length: trees[n].n - 1 }, () => el('path', 'twig', G1));
  for (const id in first.up) limbs[id] = el('path', 'twig', G1);
  for (const n in story.links) { const g = el('g', 'wire', G1); wires[n] = { g, line: el('path', '', g), tip: story.links[n][2] && el('path', 'point', g) }; }
  for (const id of ids) {
    const b = first.block[id], shadow = el('path', 'shadow', G1), g = el('g', b.none ? 'ghost' : 'block', G2), faces = b.none ? { lines: el('path', '', g) } : { side: el('path', 'side', g), top: el('path', 'top', g), front: el('path', 'front', g) };
    blocks[id] = { g, shadow, ...faces, text: label(g, b.label), sub: story.subs && label(g, '') };
  }
  for (const id in story.ties || {}) ties[id] = el('path', 'i-tie', G3);
  for (const kind of ['low', 'to']) for (const id of ids) if (kind === 'to' ? !first.block[id].none : story.lows) { const was = el('path', 'was', G3), g = el('g', '', G3); arrows.push({ kind, id, was, g, back: el('path', 'i-halo', g), line: el('path', 'i-line', g), tip: el('path', 'i-tip', g), dot: el('ellipse', 'i-dot', g) }); }
  for (const name in story.pins) { const g = el('g', '', G4), w = name.length * 7.6 + 20; pins[name] = { g, w, up: story.pins[name][0] === 'up', side: story.pins[name][0] === 'side', line: el('path', '', g), dot: el('circle', '', g, { r: 3.2 }), r: el('rect', '', g, { rx: 13, height: 26, width: w }), text: label(g, name) }; g.style.setProperty('--c', `var(--${story.pins[name][1]})`); }
  const flag = el('g', 'flag', G4), flagR = el('rect', '', flag, { rx: 9, height: 28 }), flagT = label(flag, '');

  // Draws the moment between two scenes: e = 0 is A, and e = 1 is Z.
  // Of the blocks that are drawn, the lower ones come first. So in a pile, every block covers the one below it.
  // Where a place in the picture is on the screen, and how large a block of size 1 is.
  // On a low screen, the blocks are as large as the space allows. `tight` has their size, where the ground is, and how much wider than that everything may get: there's more room at the sides than above.
  let tight = null; const broad = () => tight ? tight[2] : 1;
  // From where to where a scene reaches, if a block of size 1 has K pixels: blocks, shelves, arrows, pointers and signs. 0 is the ground in the middle.
  function reach(s, K) {
    const cam = s.cam || story.cam, w = box[0], k = Math.min(w / wide(cam), K), all = w / k > wide(story.cam) ? story.cam : cam, mid = (all[0] + all[1]) / 2, Y = (x, y, z) => ((x - mid) * EX[1] + y * EY[1] - z) * k; let up = 1e9, low = -1e9, side = 0; const X = (x, y) => (x - mid - .1 + y * EY[0]) * k, out = (...q) => { if (!s.cam || wide(s.cam) >= wide(story.cam)) side = Math.max(side, ...q.map(Math.abs)); }, see = (a, b) => { up = Math.min(up, a); low = Math.max(low, b); };
    for (const id in s.shelf) { const a = s.shelf[id]; if (!a.o) continue; out(X(a.a, a.f ?? F), X(a.b, a.k ?? B)); see(Math.min(Y(a.a, a.k ?? B, a.s), Y(a.b, a.k ?? B, a.s)), Math.max(Y(a.a, a.f ?? F, a.s - T), Y(a.b, a.f ?? F, a.s - T))); }
    for (const id in s.mark) { const m = s.mark[id]; if (m.o) { const y = Y(m.x, m.y ?? F, m.s - T) + 16, half = `${m.text}`.length * 3.4, x = X(m.x, m.y ?? F); see(y - 11, y + 4); out(x - half, x + half); } }
    for (const id of ids) { const b = s.block[id], y = b.y || 0, v = b.s + b.z; if (!b.o) continue; see(Math.min(Y(b.x - b.w / 2, y + (b.d || D), v + b.h), Y(b.x + b.w / 2, y + (b.d || D), v + b.h)), Math.max(Y(b.x - b.w / 2, y, v), Y(b.x + b.w / 2, y, v)));
      const to = s.to[id] && s.block[s.to[id]], under = story.lows && s.low[id] && s.block[s.low[id]], far = o => Math.max(0, Math.abs(o.x - b.x) - 1); if (to?.o && Math.abs(to.s - b.s) < .9) { const z = Math.max(v + b.h, to.s + to.z + to.h); const y = Y((b.x + to.x) / 2, D / 2, z + (.42 + Math.min(.95, far(to) * .3)) * .55); see(y, y); } if (under?.o) { const y = Y((b.x + under.x) / 2, 0, Math.min(v, under.s + under.z) - (.62 + far(under) * .2) * .55); see(y, y); } }
    const done = []; for (const n of Object.keys(pins).filter(n => s.pin[n]).sort((a, b) => s.lane[a] - s.lane[b])) {
      const m = s.block[s.pin[n]], p = pins[n], lane = (s.lane[n] || 0) * 30; if (p.side) { const y = Y(m.x + m.w / 2 * (m.away || 1), (m.y || 0) + D / 2 * ((m.away || 1) > 0), m.s + m.z + m.h / 2); see(y - 14, y + 14); continue; }
      const x = X(m.x, 0); let y = p.up ? Y(m.x, (m.y || 0) + D * .8, m.s + m.z + m.h) - Math.max(story.slim ? 32 : 38, k * .4) - (story.rise || 0) - lane : Y(m.x, F, m.s - T) + (story.slim ? 16 : 19) + lane;
      // A pointer that has no room next to another one goes one row further, like in pushes().
      for (let i = 0; i < 4; i++) { const q = done.find(q => q.up === p.up && (q.w + p.w) / 2 + 3 - Math.abs(q.x - x) > 16 && Math.abs(q.y - y) < 27); if (!q) break; y = q.y + (p.up ? -28 : 28); } done.push({ x, y, w: p.w, up: p.up }); see(y - 14, y + 14);
    }
    if (s.flag) { const m = s.block[s.flag.id], y = Y(m.x, (m.y || 0) + D / 2, m.s + m.z + m.h) - Math.max(story.slim ? 38 : 46, k * .62); see(y - 15, y); }
    return [up - (s.sum ? 43 : 0), low, side];
  }
  // The largest size at which every scene of the story fits, and then it stands in the middle. Below `legible`, the words are wider than their blocks: then `tight` also says how high the picture has to be. Next to the explanation, there's less space, so the words may touch the edges.
  const wordy = Math.max(12, ...story.steps.flat().flatMap(b => b.scenes.flatMap(s => ids.map(id => { const q = s.block[id], n = Math.max(`${q.label ?? ''}`.length, `${q.sub ?? ''}`.length); return q.o && !q.none && n ? n * 8 / q.w / (story.flat || story.back ? 1 : 1.5) : 0; })))), legible = () => Math.min(svg.closest('[data-tab=learn]') ? 18 : 24, wordy);
  function snug() {
    const all = [first, ...story.steps.flat().flatMap(b => b.scenes)], whole = K => all.reduce(([a, b, c], s) => { const [u, l, x] = reach(s, K); return [Math.min(a, u), Math.max(b, l), Math.max(c, x)]; }, [1e9, -1e9, 0]), h = box[1] - 8; let a = 92;
    // From large to small, and not with a binary search: smaller blocks can need more height, because their pointers stand in more rows.
    for (const fits = K => { const [u, l, x] = whole(K); return l - u <= h && x < box[0] / 2 - 1; }; a > 12 && !fits(a);) a = Math.max(12, a * .985); const [u, l, x] = whole(a), min = legible(), need = a < min - .2 && [0, 1, 2, 3, 4, 5, 6].map(i => whole(min + i)).filter(q => q[2] < box[0] / 2 - 1).sort((p, q) => p[1] - p[0] - q[1] + q[0])[0]; return [a, 4 + (h - (l - u)) / 2 - u, story.flat || story.back ? 1 : Math.max(1, Math.min(1.5, 50 / a, (box[0] / 2 - 4) / x)), need ? Math.ceil(need[1] - need[0]) + 9 : 0];
  }
  const lens = (A, Z, e) => { const [w, h] = box, cam = [0, 1].map(i => mix((A.cam || story.cam)[i], (Z.cam || story.cam)[i], e)), k = Math.min(w / wide(cam), tight ? tight[0] : (h - PAD) / units(cam)), f = broad(), whole = w / k / f > wide(story.cam) ? story.cam : cam, mid = (whole[0] + whole[1]) / 2;
    const ox = w / 2 - (mid * f + .1) * k, oy = tight ? tight[1] - mid * EX[1] * k : h / 2 - mid * EX[1] * k + (high + (story.air || 0) - (story.below || 0)) / 2 * k - (PAD - 16) / 2 + (story.head || 0);
    return [k, (x, y, z) => [ox + (x * EX[0] * f + y * EY[0]) * k, oy + (x * EX[1] + y * EY[1] - z) * k]]; };
  // ---------- the sum above the picture ----------
  const HIGH = 30, chips = [[], []], G5 = el('g'), chip = (pool, i) => pool[i] ||= (g => ({ g, side: el('path', 'side', g), top: el('path', 'top', g), front: el('path', 'front', g), text: label(g, '') }))(el('g', 'block', G5)); let up = 0;
  const flies = (A, Z) => Z.sum?.fly && !(A.sum?.n === Z.sum.n && A.sum.fly) ? Z.sum.fly : null;
  // How far the blocks and pointers stay away from the top while there's a sum. If that's not enough, the picture begins lower.
  const spare = () => { let y = 99; for (const l of story.steps) for (const b of l) for (const s of b.scenes) if (s.sum) { const [k, P] = lens(s, s, 1), pinned = {}; for (const n in pins) if (s.pin[n] && pins[n].up) pinned[s.pin[n]] = Math.max(pinned[s.pin[n]] || 0, Math.max(story.slim ? 32 : 38, k * .4) + 14 + (s.lane[n] || 0) * 30 + (story.rise || 0)); for (const id of ids) { const b = s.block[id]; if (b.o || pinned[id]) y = Math.min(y, P(b.x, (b.y || 0) + (b.d || D), b.s + b.z + b.h)[1] - (pinned[id] || 0)); } } return y; };
  function sums(A, Z, e, at3, P) {
    const w = box[0], used = [0, 0], poly = (...p) => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', arc = Math.sin(Math.PI * e), over = id => { const m = at3[id]; return story.flat ? P(m.x, m.y + m.d / 2, m.s + m.z + m.h) : P(m.x, m.y, m.s + m.z + m.h / 2); };
    for (const s of A.sum && A.sum.n !== Z.sum?.n ? [A.sum, Z.sum] : [Z.sum]) if (s) {
      const pool = chips[s.n % 2], old = A.sum?.n === s.n ? A.sum.items : [], next = Z.sum?.n === s.n ? s.items : [], size = p => p.op ? p.t.length * 12 + 10 : Math.max(32, p.t.length * 9.8 + 15), all = s.items.reduce((n, p) => n + size(p) + 7, 0), f = Math.min(1, (w - 14) / all); let x = w / 2 - all * f / 2; const y = 26 - up;
      const slot = s.items.map(p => { const m = x + size(p) * f / 2; x += (size(p) + 7) * f; return [m, y]; }), mid = slot.filter((_, i) => !s.items[i].op && !s.items[i].mid).reduce((n, q, _, l) => n + q[0] / l.length, 0), fly = flies(A, Z);
      const show = (i, p, [cx, cy], o) => { const c = chip(pool, i), W = p.op ? 0 : (size(p) - 7) * f / 2, H = HIGH / 2, cls = p.op ? 'op' : `block ${p.c && 'is-' + p.c}`; if (c.g.getAttribute('class') !== cls) c.g.setAttribute('class', cls); set(c.g, { opacity: o.toFixed(2) }); if (c.text.textContent !== p.t) c.text.textContent = p.t; set(c.text, { x: cx.toFixed(1), y: (cy + 6).toFixed(1), 'font-size': (p.op ? 20 : 16.5) * Math.max(.8, f) });
        const d = (...q) => p.op ? '' : poly(...q.map(([a, b]) => [cx + a, cy + b])); set(c.front, { d: d([-W, -H], [W, -H], [W, H], [-W, H]) }); set(c.top, { d: d([-W, -H], [W, -H], [W + 7, -H - 6], [7 - W, -H - 6]) }); set(c.side, { d: d([W, -H], [W + 7, -H - 6], [W + 7, H - 6], [W, H]) }); };
      s.items.forEach((p, i) => { const a = old[i]?.seen, b = next[i]?.seen; let q = slot[i], o = mix(a ? 1 : 0, b ? 1 : 0, e); if (b && !a && (p.from || p.mid)) { const from = p.mid ? [mid, y] : over(p.from); q = [mix(from[0], q[0], e), mix(from[1], q[1], e) - (p.mid ? 0 : arc * 8)]; o = clamp(e * 6); } show(i, p, q, o); });
      let n = s.items.length; if (fly && s === Z.sum) for (const id of fly.to) { const [tx, ty] = over(id), q = slot[fly.i]; show(n++, s.items[fly.i], [mix(q[0], tx, e), mix(q[1], ty, e)], e < 1 ? 1 : 0); } used[s.n % 2] = n;
    }
    chips.forEach((pool, j) => pool.forEach((c, i) => { if (i >= used[j]) set(c.g, { opacity: 0 }); }));
  }

  let messy = true; const tidy = (some, s) => { for (const id of [...some].sort((a, b) => (s.block[b].y || 0) - (s.block[a].y || 0) || (s.block[a].over || 0) - (s.block[b].over || 0) || s.block[a].s - s.block[b].s || (story.flat ? s.block[a].x - s.block[b].x : 0))) G2.append(blocks[id].g); };
  function draw(A, Z, e) {
    last = [A, Z, e]; const [w, h] = box; if (!w) return; if (messy && A === Z) { messy = false; tidy(ids, Z); }
    const arc = Math.sin(Math.PI * e), [k, P] = lens(A, Z, e), lands = flies(A, Z)?.to || [], at = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`, poly = (...p) => 'M' + p.map(q => at(P(...q))).join('L') + 'Z';
    for (const id in shelves) { const p = shelves[id], a = A.shelf[id], b = Z.shelf[id], near = a.f ?? F, back = a.k ?? B, [L, R, s] = ['a', 'b', 's'].map(f => mix(a[f], b[f], e)); set(p.g, { opacity: mix(a.o, b.o, e).toFixed(2) }); set(p.top, { d: poly([L, near, s], [R, near, s], [R, back, s], [L, back, s]) }); set(p.edge, { d: poly([L, near, s], [R, near, s], [R, near, s - T], [L, near, s - T]) }); set(p.side, { d: poly([R, near, s], [R, back, s], [R, back, s - T], [R, near, s - T]) }); }
    for (const id in marks) { const m = first.mark[id], [x, y] = P(mix(A.mark[id].x, Z.mark[id].x, e), m.y ?? F, m.s - T); set(marks[id], { x: x.toFixed(1), y: (y + 16).toFixed(1), opacity: mix(A.mark[id].o, Z.mark[id].o, e).toFixed(2) }); }
    // The branches of a heap stay where they are, pale if nobody is there. Only the blocks change places.
    for (const n in twigs) twigs[n].forEach((e2, j) => { const i = j + 1, t = trees[n], [x, s] = spot(t, i), [u, v] = spot(t, (i - 1) >> 1); const full = mix(i < A.tree[n] ? 1 : 0, i < Z.tree[n] ? 1 : 0, e); set(e2, { d: `M${at(P(u, D / 2, v - T))}L${at(P(x, D / 2, s + (t.h || .56) * full))}`, opacity: (.35 + .65 * full).toFixed(2) }); });
    // Where every block is right now. One that changes shelves, or jumps over others, flies in an arc.
    const at3 = {}; for (const id of ids) { const b = Z.block[id], a = b.from ? { ...A.block[id], ...b.from } : A.block[id], fresh = !a.o && b.o && !b.from, fly = !fresh && b.o && b.swing === undefined && !b.bob && (a.s !== b.s || Math.hypot(a.x - b.x, (a.y || 0) - (b.y || 0)) > 1.4 || b.hop) ? .55 : 0; at3[id] = { y: fresh ? b.y || 0 : mix(a.y || 0, b.y || 0, e), d: b.d || D, x: (fresh ? b.x : mix(a.x, b.x, e)) + (b.swing || 0) * arc, s: fresh ? b.s : mix(a.s, b.s, e), z: (fresh && !['glass', 'water', 'window'].includes(b.c) ? mix(b.z + (b.w < .5 ? .25 : .7), b.z, e) : mix(a.z, b.z, e)) + (fly + (b.bob || 0)) * arc, w: fresh ? b.w : mix(a.w, b.w, e), h: fresh ? b.h : mix(a.h, b.h, e), label: (e < .5 && !fresh ? a : b).label, sub: (e < .5 && !fresh ? a : b).sub, o: b.from ? clamp(e * 8) : mix(a.o, b.o, e), move: a.s !== b.s || a.x !== b.x, away: b.away, gap: b.gap }; if (lands.includes(id)) { at3[id].label = (e < .92 ? a : b).label; if (fresh) Object.assign(at3[id], { o: clamp(e * 9 - 8), z: b.z }); } }
    for (const id in limbs) { const a = A.up[id], b = Z.up[id], p = at3[b || a], q = at3[id]; set(limbs[id], { opacity: p ? (mix(a ? 1 : 0, b ? 1 : 0, e) * Math.min(p.o, q.o)).toFixed(2) : 0 }); if (p) set(limbs[id], { d: `M${at(P(p.x, D / 2, p.s + p.z))}L${at(P(q.x, D / 2, q.s + q.z + q.h))}` }); }
    // A line grows from its first block to the second one. The blocks cover its ends, and the tip of an arrow stops in front of the block.
    for (const n in wires) {
      const [f, t] = story.links[n], u = A.link[n], v = Z.link[n], p = at3[f], q = at3[t], fresh = u === null && v !== null, w = wires[n], off = u === null && v === null; set(w.g, { opacity: off ? 0 : ((fresh ? 1 : mix(1, v === null ? 0 : 1, e)) * Math.min(p.o, q.o)).toFixed(2) }); if (off) continue;
      const mid = m => P(m.x, m.y + m.d / 2, m.s + m.z + m.h / 2), a = mid(p), c = mid(q), dx = c[0] - a[0], dy = c[1] - a[1]; let end = c;
      if (w.tip) { const r = Math.min(((q.w * broad() + EY[0] * q.d) / 2 * k + 4) / Math.max(.01, Math.abs(dx)), ((q.h - EY[1] * q.d) / 2 * k + 4) / Math.max(.01, Math.abs(dy))); end = [c[0] - dx * r, c[1] - dy * r]; }
      if (fresh) end = blend(a, end, e); const l = Math.hypot(end[0] - a[0], end[1] - a[1]) || 1, i = (end[0] - a[0]) / l, j = (end[1] - a[1]) / l, g = Math.max(9, k * .15);
      set(w.line, { d: `M${at(a)}L${at(w.tip ? [end[0] - i * g * .8, end[1] - j * g * .8] : end)}` }); if (w.tip) set(w.tip, { d: `M${at(end)}L${at([end[0] - i * g - j * g * .5, end[1] - j * g + i * g * .5])}L${at([end[0] - i * g + j * g * .5, end[1] - j * g - i * g * .5])}Z`, opacity: l < 2 * g ? 0 : 1 });
    }
    for (const id of ids) {
      const { x, y: Y, d: D, s, z, o, move, w: W, h: H, label, sub } = at3[id], b = blocks[id], v = s + z, l = x - W / 2, r = x + W / 2, Q = Y + D, front = poly([l, Y, v], [r, Y, v], [r, Y, v + H], [l, Y, v + H]), over = poly([l, Y, v + H], [r, Y, v + H], [r, Q, v + H], [l, Q, v + H]), side = poly([r, Y, v], [r, Q, v], [r, Q, v + H], [r, Y, v + H]), len = Math.max(1, label.length);
      let see = o; if (b.lines) { set(b.lines, { d: side + over + front }); see *= clamp(1 + Math.min(P(l, 0, 0)[0], w - P(r, D, 0)[0] + 6) / (k * .3)); } else set(b.front, { d: front }), set(b.top, { d: over }), set(b.side, { d: side });
      set(b.g, { opacity: see.toFixed(2) }); const sign = Z.block[id].c === 'sign', size = sign ? Math.max(20, k * .5) : b.lines ? Math.max(13, Math.min(18, k * .19)) : Math.max(13, k * (story.flat ? Math.min(.36, W * 1.4 / len, -EY[1] * D * .62) : Math.min(.32, W * broad() * 1.29 / len, H * (sub ? .36 : .8)))), [px, py] = story.flat ? P(x, Y + D / 2, v + H) : P(x, 0, v + H * (sub ? .7 : .5)), skew = (x, y) => `matrix(1 ${EX[1] / broad()} ${story.flat ? (-EY[0] / 2).toFixed(2) : 0} 1 ${x.toFixed(1)} ${(y + size * .35).toFixed(1)})`; if (b.sub) { b.sub.textContent = sub || ''; set(b.sub, { transform: skew(px, P(x, 0, v + H * .28)[1]), 'font-size': size.toFixed(1) }); } if (b.lines) b.text.textContent = k * W * broad() < 38 ? '∅' : 'None'; else if (b.text.textContent !== label) b.text.textContent = label; set(b.text, { transform: skew(px, py), 'font-size': size.toFixed(1) });
      const g = .04 + z * .3; set(b.shadow, { d: b.lines ? '' : poly([l - g, Y - g, s], [r + g, Y - g, s], [r + g, Q + g, s], [l - g, Q + g, s]), opacity: (Z.block[id].c === 'sign' || A.block[id].air || Z.block[id].air || move && A.block[id].s !== Z.block[id].s && e < 1 ? 0 : o * (document.documentElement.dataset.theme === 'dark' ? .4 : .13)).toFixed(2) });
    }
    if (story.sums) sums(A, Z, e, at3, P);
    // An arrow from block f to block t: where it starts, how it bends, and where it ends.
    const bow = (kind, f, t) => {
      const a = at3[f], b = at3[t], dx = b.x - a.x, dir = Math.abs(dx) < .3 ? 0 : Math.sign(dx), far = Math.max(0, Math.abs(dx) - 1), za = a.s + a.z, zb = b.s + b.z;
      const Ha = a.h, Hb = b.h, W = b.w; if (kind === 'low') { const d = f === t ? 1 : dir || 1, off = f === t ? .17 : .1, xa = a.x + d * off, xb = b.x - d * off; return [[xa, 0, za], [(xa + xb) / 2, 0, Math.min(za, zb) - .62 - far * .2], [xb, 0, zb - .02]]; }
      const xb = b.x - dir * W * .3; return [[a.x, D / 2, za + Ha], [(a.x + xb) / 2 + (dir ? 0 : .5), D / 2, Math.max(za + Ha, zb + Hb) + .42 + Math.min(.95, far * .3)], [xb, D / 2, zb + Hb]];
    };
    // Between two shelves, an arrow starts or ends at the bottom of the upper block. So it never runs over a number.
    const bend3 = (kind, f, t) => {
      const q = bow(kind, f, t), a = at3[f], b = at3[t], gap = a.s - b.s, u = kind === 'to' ? clamp((Math.abs(gap) - .8) * 2) : 0; if (!u) return q;
      const from = gap > 0 ? [a.x, 0, a.s + a.z] : q[0], to = gap > 0 ? [b.x, D / 2, b.s + b.z + b.h] : [b.x, 0, b.s + b.z - .02], dx = to[0] - from[0], mid = [(from[0] + to[0]) / 2 + (Math.abs(dx) < .4 ? .16 : 0), (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
      return [from, mid, to].map((p, i) => p.map((v, j) => mix(q[i][j], v, u)));
    };
    const line = ([S, C, E]) => [S, C, E].map(p => P(...p));
    for (const a of arrows) {
      const f = a.id, t0 = A[a.kind][f], t1 = Z[a.kind][f], o = at3[f].o, up = a.kind === 'to' ? 1 : -1;
      const w0 = A.was[f], w1 = Z.was[f], ww = a.kind === 'to' && (w1 || w0); set(a.was, { opacity: ww ? (mix(w0 ? 1 : 0, w1 ? 1 : 0, e) * o * at3[ww].o).toFixed(2) : 0 }); if (ww) { const [S, C, E] = line(bend3('to', f, ww)); set(a.was, { d: `M${at(S)}Q${at(C)} ${at(E)}` }); }
      const see = o * mix(t0 ? at3[t0].o : 0, t1 ? at3[t1].o : 0, t0 && t1 ? e : clamp(t1 ? e * 3 : e)); set(a.g, { opacity: see.toFixed(2) });
      const start = [at3[f].x, a.kind === 'to' ? D / 2 : 0, at3[f].s + at3[f].z + (a.kind === 'to' ? at3[f].h : 0)]; if (!t0 && !t1) { const [cx, cy] = P(...start); set(a.dot, { cx, cy }); continue; }
      let q0 = t0 ? bend3(a.kind, f, t0) : null, q1 = t1 ? bend3(a.kind, f, t1) : null, bend = q0 && q1 && t0 !== t1 ? arc : 0; q0 ||= [start, start, start]; q1 ||= q0;
      const q = q0.map((p, i) => p.map((v, j) => mix(v, q1[i][j], e))); q[2][2] += bend * .85 * up; q[1][2] += bend * .1 * up;
      const [s, c, p] = line(q), d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1, x = (p[0] - c[0]) / d, y = (p[1] - c[1]) / d, t = Math.max(9, k * .115), path = `M${at(s)}Q${at(c)} ${at([p[0] - x * t * .8, p[1] - y * t * .8])}`;
      set(a.line, { d: path }); set(a.back, { d: path }); set(a.tip, { d: `M${at(p)}L${at([p[0] - x * t - y * t * .55, p[1] - y * t + x * t * .55])}L${at([p[0] - x * t + y * t * .55, p[1] - y * t - x * t * .55])}Z` }); set(a.dot, { cx: s[0], cy: s[1], rx: Math.max(3.4, k * .042), ry: Math.max(2.6, k * .031) });
    }
    for (const id in ties) { const [f, t] = story.ties[id], a = at3[f], b = at3[t]; set(ties[id], { opacity: (mix(A.tie[id] ? 1 : 0, Z.tie[id] ? 1 : 0, e) * Math.min(a.o, b.o)).toFixed(2), d: `M${at(P(a.x - .16, 0, a.s))}L${at(P(b.x - .16, D / 2, b.s + b.z + b.h))}` }); }
    // Where a pointer stands: under its block, or over it, and never outside of the picture. In a tree, it keeps away from the block above. Pointers that would touch make room for each other: a little to the side if that's enough, or one row further.
    const stand = (p, m, lane) => { const half = p.w / 2 + 3, fit = x => Math.max(half, Math.min(w - half, x)); if (p.side) { const d = m.away || 1, [x, y] = P(m.x + d * m.w / 2, m.y + D / 2 * (d > 0), m.s + m.z + m.h / 2); return [fit(x + d * (p.w / 2 + 12)), y, y, x]; } if (p.up) { const y = P(m.x, m.y + D * .8, m.s + m.z + m.h)[1]; const aside = m.away ? m.away * Math.max(0, Math.min(.3 * k, half + .33 * k - m.gap * k * broad())) : 0; return [fit(P(m.x, m.y + D / 2, 0)[0] + aside), Math.max(14, y - Math.max(story.slim ? 32 : 38, k * .4) - (story.rise || 0) - lane * 30), y]; } return [fit(P(m.x, 0, 0)[0] - k * .06), P(m.x, F, m.s - T)[1] + (story.slim ? 16 : 19) + lane * 30, P(m.x, 0, m.s)[1]]; };
    const pushes = s => { const done = [], push = {}; for (const n of Object.keys(pins).filter(n => s.pin[n]).sort((a, b) => s.lane[a] - s.lane[b])) { const p = pins[n], [x, y] = stand(p, { y: 0, ...s.block[s.pin[n]] }, s.lane[n] || 0), hit = (u, v) => done.find(q => q.up === p.up && Math.abs(q.x - x - u) < (q.w + p.w) / 2 + 2 && Math.abs(q.y - y - v) < 27); let u = 0, v = 0, q = hit(0, 0);
      if (q) { const side = Math.sign(x - q.x) * ((q.w + p.w) / 2 + 3 - Math.abs(x - q.x)); if (Math.abs(side) <= 16 && x + side > p.w / 2 && x + side < w - p.w / 2 && !hit(side, 0)) u = side; else for (let i = 0; q && i < 4; i++) { v = q.y + (p.up ? -28 : 28) - y; q = hit(0, v); } }
      done.push({ x: x + u, y: y + v, w: p.w, up: p.up }); push[n] = [u, v]; } return push; };
    const pushA = pushes(A), pushZ = A === Z ? pushA : pushes(Z);
    for (const name in pins) {
      const p = pins[name], a = A.pin[name], b = Z.pin[name], spot = (id, lane, [u, v]) => { const [x, y, to, tx = x + u] = stand(p, at3[id], lane); return [x + u, y + v, to, tx]; };
      set(p.g, { opacity: mix(a ? 1 : 0, b ? 1 : 0, e).toFixed(2) }); if (!a && !b) continue;
      const u = spot(a || b, (a ? A : Z).lane[name] || 0, (a ? pushA : pushZ)[name] || [0, 0]), v = spot(b || a, (b ? Z : A).lane[name] || 0, (b ? pushZ : pushA)[name] || [0, 0]), x = mix(u[0], v[0], e), y = mix(u[1], v[1], e) + (a && b && a !== b ? arc * 12 * (p.up ? -1 : 1) : 0), to = mix(u[2], v[2], e), tx = mix(u[3], v[3], e);
      set(p.line, { d: `M${x.toFixed(1)} ${y.toFixed(1)}L${tx.toFixed(1)} ${to.toFixed(1)}` }); set(p.dot, { cx: tx, cy: to }); set(p.r, { x: x - p.w / 2, y: y - 13 }); set(p.text, { x, y: y + 5 });
    }
    const fl = Z.flag || A.flag; set(flag, { opacity: mix(A.flag ? 1 : 0, Z.flag ? 1 : 0, e).toFixed(2) });
    if (fl) { const m = at3[fl.id], wide = fl.text.length * 7.3 + 22, q = P(m.x, m.y + D / 2, m.s + m.z + m.h), x = Math.max(wide / 2 + 4, Math.min(w - wide / 2 - 4, q[0])), y = Math.max(16, q[1] - Math.max(story.slim ? 38 : 46, k * .62)); flagT.textContent = fl.text; set(flagR, { x: x - wide / 2, y: y - 14, width: wide }); set(flagT, { x, y: y + 5 }); }
  }

  // ---------- moving ----------
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  // A pointer that stands farther away is drawn first, so its line never crosses the words of another one.
  const paint = (s, hot) => { for (const id of ids) { const b = s.block[id]; if (!b.none) blocks[id].g.setAttribute('class', `block ${b.c && 'is-' + b.c}`); } for (const a of arrows) a.g.setAttribute('class', `arrow ${a.kind} ${hot?.[a.kind].includes(a.id) ? 'hot' : ''}`); for (const on of [false, true]) for (const a of arrows) if (!!hot?.[a.kind].includes(a.id) === on) G3.append(a.g); for (const n in wires) if (s.link[n] !== null) wires[n].g.setAttribute('class', `wire ${s.link[n] && 'is-' + s.link[n]}`); for (const n of Object.keys(pins).sort((a, b) => (s.lane[b] || 0) - (s.lane[a] || 0))) G4.insertBefore(pins[n].g, flag); for (const n in pins) pins[n].g.setAttribute('class', `pin ${n} ${hot?.pin.includes(n) ? 'hot' : ''}`); };
  const cut = () => { cancelAnimationFrame(frame); frame = 0; };
  // Glides through the scenes, each in ms. With 0, the last one is there at once. `then` runs when it has arrived.
  function go(scenes, hot, ms, then) {
    cut(); if (!ms || calm.matches) { now = scenes.at(-1); messy = true; paint(now, hot); draw(now, now, 1); then?.(); return; }
    const from = now, [to, ...more] = scenes, began = performance.now(); paint(to, hot);
    // What moves is drawn over the rest, until it has landed.
    messy = true; tidy(ids.filter(id => to.block[id].c !== 'water' && (to.block[id].from || from.block[id].x !== to.block[id].x || from.block[id].s !== to.block[id].s || from.block[id].y !== to.block[id].y)), to);
    const tick = t => { const p = clamp((t - began) / ms); draw(from, to, ease(p)); if (p < 1) { frame = svg.isConnected && requestAnimationFrame(tick); return; } frame = 0; now = to; draw(now, now, 1); more.length ? go(more, hot, ms, then) : then?.(); };
    frame = requestAnimationFrame(tick);
  }
  // On a phone, the picture is as high as it has to be. On a large screen, it takes the space that's left.
  const size = () => { const { width } = svg.getBoundingClientRect(); if (!width) return; const c = story.start.cam || story.cam; svg.style.height = innerWidth < 900 ? Math.round(Math.max(200, Math.min(400, width / wide(c) * units(c) + PAD + 6))) + 'px' : ''; svg.style.minHeight = ''; const fit = () => { box = [width, svg.getBoundingClientRect().height]; tight = story.snug || innerWidth >= 900 && innerHeight < 1040 ? snug() : null; }; fit(); if (tight?.[3]) { svg.style.minHeight = tight[3] + 'px'; fit(); } svg.setAttribute('viewBox', `0 0 ${box.join(' ')}`); if (story.sums) { const m = Math.max(0, Math.round(47 - spare())); if (Math.abs(m - up) > 1) { up = m; svg.style.marginTop = m + 'px'; svg.style.clipPath = `inset(${-Math.max(60, m + 6)}px 0)`; } } if (last) draw(...last); else draw(now, now, 1); };
  if (story.room) svg.style.setProperty('--room', story.room + 'px'); size(); return { go, cut, size, calm };
};
// ---------- the film: plays a step, one beat at a time. Then it waits for the next tap ----------
// view: where the picture goes. ran[i][1]: the lines that ran on the way to step i. light(on, by): marks the lines of code. pace(): how long everything takes, 1 is normal.
function film(id, view, ran, light, pace) {
  if (!STORIES[id]) return null;
  const story = tell(STORIES[id], innerWidth < 900), { steps } = story, start = { scenes: [story.start] }; let at = -1, beat = 0, timer = 0, busy = false;
  view.classList.add('film'); if (story.slim || story.start.tray) view.classList.add('tight'); view.innerHTML = `<p class="saying" aria-live="polite"></p>${story.start.tray ? '<p class="tray"></p>' : ''}<svg class="blocks${story.flat ? ' flat' : ''}" role="img" aria-label="A picture made of blocks. The text above says what moves."></svg><div class="beats" role="group" aria-label="The moves of this step. Tap one to see it again."></div>`;
  const [saying, tray, svg, beats] = ['.saying', '.tray', 'svg', '.beats'].map(q => view.querySelector(q)), pic = board(svg, story), wait = (f, ms) => { clearTimeout(timer); timer = setTimeout(() => svg.isConnected && f(), ms); };
  const before = (i, b) => b ? steps[i][b - 1] : i ? steps[i - 1].at(-1) : start;
  function mark(i, b, moving) {
    beat = b; const l = steps[i], did = j => j < b || j === b && !moving; saying.innerHTML = l[b].text; if (tray) tray.innerHTML = l[b].scenes.at(-1).tray; light(new Set(l[b].lines), new Set([...ran?.[i][1] || [], ...l.slice(0, b).flatMap(x => x.lines)].filter(x => !l[b].lines.includes(x))));
    const held = beats.contains(document.activeElement) && document.activeElement.dataset.b;
    beats.innerHTML = l.map((x, j) => `<button data-b="${j}" class="${did(j) ? 'did' : j === b ? 'does' : ''}"${j === b ? ' aria-current="step"' : ''}><i>${did(j) ? '✓' : j + 1}</i>${x.title}</button>`).join('') + '<button class="redo" aria-label="Play this step again" title="Play this step again">↻</button>';
    // The buttons stay in one row: first without their numbers, and then closer together.
    beats.classList.remove('many', 'close'); for (const less of ['many', 'close']) if (beats.lastChild.offsetTop > beats.firstChild.offsetTop) beats.classList.add(less);
    if (held !== false) (held === undefined ? beats.lastChild : beats.querySelector(`[data-b="${held}"]`) || beats.lastChild).focus({ preventScroll: true });
    me.changed?.();
  }
  // Plays beat b of step i. With all, the rest of the step follows. It stays busy until you've had the time to read the text.
  function run(i, b, all) {
    const x = steps[i][b]; busy = true; mark(i, b, true);
    pic.go(x.scenes, x.hot, 620 * pace() * x.slow * (x.scenes.length > 1 ? .85 : 1), () => { mark(i, b, false); wait(() => { if (all && b < steps[i].length - 1) run(i, b + 1, all); else busy = false; }, (700 + 26 * saying.textContent.length) * pace()); });
  }
  const jump = x => { clearTimeout(timer); pic.go(x.scenes, x.hot, 0); };
  beats.onclick = e => { const b = e.target.closest('button'); if (!b) return; me.touched?.(); const j = b.dataset.b; jump(before(at, +j || 0)); run(at, +j || 0, !j); };
  // The text always has the room of the longest one, so the picture never jumps.
  let width = 0; const roomy = () => { if (!saying.offsetWidth || saying.offsetWidth === width) return; width = saying.offsetWidth; const old = saying.innerHTML; saying.style.minHeight = ''; let most = 0; for (const x of steps.flat()) { saying.innerHTML = x.text; most = Math.max(most, saying.offsetHeight); } saying.innerHTML = old; saying.style.minHeight = most + 'px'; };
  const sized = new ResizeObserver(() => { roomy(); pic.size(); }); sized.observe(svg); document.fonts?.ready.then(() => { width = 0; if (svg.isConnected) { roomy(); pic.size(); } });
  const stay = b => { clearTimeout(timer); pic.cut(); busy = false; jump(steps[at][b]); mark(at, b, false); };
  const me = {
    // Goes to step i. If it's the next one, its first beat moves. Otherwise, or with still, it shows the end of this step at once.
    // The page begins with the first beat of the first step, and a step that's already open stays at its beat.
    show(i, still) { const next = i === at + 1, b = i === at ? beat : at < 0 ? 0 : steps[i].length - 1; clearTimeout(timer); pic.cut(); if (busy && next) jump(steps[at].at(-1)); at = i; if (still || !next) stay(b); else run(i, 0); },
    more: () => at >= 0 && beat < steps[at].length - 1,
    next() { clearTimeout(timer); pic.cut(); jump(steps[at][beat]); run(at, beat + 1); },
    // One beat back. At the first one, it's the page's turn: it goes to the step before.
    back() { if (!beat) return false; stay(beat - 1); return true; },
    rewind() { pic.cut(); jump(start); at = -1; beat = 0; busy = false; },
    // Stands still at the end of beat b, or of the last one.
    stay: (b = steps[at].length - 1) => stay(b),
    busy: () => busy, at: () => beat, steps: steps.length,
  };
  return me;
}
return { film, tell };
})();
