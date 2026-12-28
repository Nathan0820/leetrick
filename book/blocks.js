// Pictures made of blocks: a linked list stands on a board, seen from above and a little from the side, and one thing moves after another.
// STORY has the pages that use them. Every step is a list of beats, and every beat is one line of code. All the other pages use motion.js.
const BLOCKS = (() => {
const board = (svg, vals) => {
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)'), n = vals.length;
  // One step to the right, one step to the back, and one step up, in pixels of a block of size 1.
  const EX = [1, .2], EY = [.42, -.36], W = .62, D = .56, H = .56;
  const el = (tag, cls, parent = svg, at = {}) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); for (const k in at) e.setAttribute(k, at[k]); parent.append(e); return e; };
  const set = (e, at) => { for (const k in at) e.setAttribute(k, at[k]); }, mix = (a, b, t) => a + (b - a) * t;
  let now = null, cls = {}, frame = 0, box = [0, 0];

  // ---------- the parts ----------
  const board = ['edge', 'side', 'top'].map(c => el('path', `board ${c}`)), blocks = [], arrows = [], pins = {};
  const ghosts = [-1, n].map(at => { const g = el('g', 'ghost'); return { at, g, lines: el('path', '', g), text: el('text', '', g, { 'text-anchor': 'middle' }) }; });
  ghosts.forEach(g => g.text.textContent = 'None');
  vals.forEach((v, i) => { const shadow = el('path', 'shadow'), g = el('g', 'block'), [side, top, front] = ['side', 'top', 'front'].map(c => el('path', c, g)), text = el('text', '', g, { 'text-anchor': 'middle' }); text.textContent = v; blocks.push({ g, shadow, side, top, front, text }); });
  vals.forEach((_, i) => { const was = el('path', 'was'), g = el('g', 'arrow'); arrows.push({ was, g, back: el('path', 'i-halo', g), line: el('path', 'i-line', g), tip: el('path', 'i-tip', g), dot: el('ellipse', 'i-dot', g) }); });
  for (const name of ['rest', 'head', 'prev']) { const g = el('g', `pin ${name}`), line = el('path', '', g), dot = el('circle', '', g, { r: 3.2 }), r = el('rect', '', g, { rx: 13, height: 26 }), text = el('text', '', g, { 'text-anchor': 'middle' }); text.textContent = name; pins[name] = { g, line, dot, r, text }; }
  const flag = el('g', 'flag'), flagR = el('rect', '', flag, { rx: 9, height: 28 }), flagT = el('text', '', flag, { 'text-anchor': 'middle' }); flagT.textContent = 'the new head';

  // ---------- one picture ----------
  function draw(s) {
    if (!box[0]) return; const [w, h] = box, k = Math.min(w / (s.b - s.a + .55), (h - 40) / (1.2 + (s.b - s.a) * .2)), all = (n - 1) / 2 + .03, mid = w / k > n + 2.4 ? all : (s.a + s.b) / 2, ox = w / 2 - (mid + .1) * k, oy = h / 2 - mid * EX[1] * k + .3 * k - 7;
    const P = (x, y, z) => [ox + (x * EX[0] + y * EY[0]) * k, oy + (x * EX[1] + y * EY[1] - z) * k], at = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`, poly = (...p) => 'M' + p.map(q => at(P(...q))).join('L') + 'Z';
    const block = (x, z, t = H) => { const l = x - W / 2, r = x + W / 2; return { front: poly([l, 0, z], [r, 0, z], [r, 0, z + t], [l, 0, z + t]), top: poly([l, 0, z + t], [r, 0, z + t], [r, D, z + t], [l, D, z + t]), side: poly([r, 0, z], [r, D, z], [r, D, z + t], [r, 0, z + t]) }; };
    // Text on the front of a block leans with it.
    const face = (e, x, z, size) => { const [px, py] = P(x, 0, z + H / 2); set(e, { transform: `matrix(1 ${EX[1]} 0 1 ${px.toFixed(1)} ${(py + size * .35).toFixed(1)})`, 'font-size': size.toFixed(1) }); };
    const L = -1.52, R = n + .52, F = -.34, B = D + .3, T = .15;
    set(board[2], { d: poly([L, F, 0], [R, F, 0], [R, B, 0], [L, B, 0]) }); set(board[0], { d: poly([L, F, 0], [R, F, 0], [R, F, -T], [L, F, -T]) }); set(board[1], { d: poly([R, F, 0], [R, B, 0], [R, B, -T], [R, F, -T]) });
    // An end that doesn't fit into the picture fades away.
    ghosts.forEach(g => { const b = block(g.at, 0), l = P(g.at - W / 2, 0, 0)[0], r = P(g.at + W / 2, D, 0)[0]; set(g.g, { opacity: Math.max(0, Math.min(1, 1 + Math.min(l, w - r + 6) / (k * .3))).toFixed(2) }); set(g.lines, { d: b.side + b.top + b.front }); face(g.text, g.at, 0, Math.max(13, Math.min(18, k * .19))); });
    blocks.forEach((b, i) => { const z = s['z' + i], q = block(i, z), e = .04 + z * .35; for (const f of ['side', 'top', 'front']) set(b[f], { d: q[f] }); set(b.shadow, { d: poly([i - W / 2 - e, -e, 0], [i + W / 2 + e, -e, 0], [i + W / 2 + e, D + e, 0], [i - W / 2 - e, D + e, 0]) }); face(b.text, i, z, k * .32); });
    const lift = x => { const i = Math.round(x); return i >= 0 && i < n ? s['z' + i] : 0; };
    // An arrow: it starts on top of its block, and u says where it points: 1 is the block on the right, −1 the one on the left. In between, it swings through the air.
    const bow = (i, u) => { const up = 1 - u * u, S = P(i, D / 2, s['z' + i] + H), x = i + u * (1 - W * .3), E = P(x, D / 2, mix(H + lift(i + Math.sign(u || 1)), H + .85, up)), C = P(i + u * .46, D / 2, H + .42 + up * .1); return [S, C, E]; };
    arrows.forEach((a, i) => {
      const [S, C, E] = bow(i, s['u' + i]), d = Math.hypot(E[0] - C[0], E[1] - C[1]) || 1, x = (E[0] - C[0]) / d, y = (E[1] - C[1]) / d, t = Math.max(9, k * .115), N = [E[0] - x * t * .8, E[1] - y * t * .8], path = `M${at(S)}Q${at(C)} ${at(N)}`;
      set(a.line, { d: path }); set(a.back, { d: path }); set(a.tip, { d: `M${at(E)}L${at([E[0] - x * t - y * t * .55, E[1] - y * t + x * t * .55])}L${at([E[0] - x * t + y * t * .55, E[1] - y * t - x * t * .55])}Z` }); set(a.dot, { cx: S[0], cy: S[1], rx: Math.max(3.4, k * .042), ry: Math.max(2.6, k * .031) });
      const [s1, c1, e1] = bow(i, 1); set(a.was, { d: `M${at(s1)}Q${at(c1)} ${at(e1)}`, opacity: s['g' + i].toFixed(2) });
    });
    for (const name in pins) {
      const p = pins[name], x = s[name], o = s[name + 'O'], up = name === 'rest', hop = s[name + 'H'] || 0, wide = 50, z = lift(x), from = up ? P(x, D * .8, H + z) : P(x, 0, 0), y = up ? from[1] - Math.max(38, k * .4) - hop : P(x, F, -T)[1] + 19 + s[name + 'L'] * 31 + hop, px = up ? P(x, D / 2, 0)[0] : from[0] - k * .06;
      set(p.g, { opacity: o.toFixed(2) }); set(p.line, { d: `M${px.toFixed(1)} ${y.toFixed(1)}L${at([px, from[1]])}` }); set(p.dot, { cx: px, cy: from[1] }); set(p.r, { x: px - wide / 2, y: y - 13, width: wide }); set(p.text, { x: px, y: y + 5 });
    }
    const q = P(n - 1, D / 2, H + s['z' + (n - 1)]), fy = q[1] - Math.max(46, k * .62), fx = Math.min(w - 62, q[0]); set(flag, { opacity: s.flag.toFixed(2) }); set(flagR, { x: fx - 54, y: fy - 14, width: 108 }); set(flagT, { x: fx, y: fy + 5 });
  }

  // ---------- moving ----------
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const paint = c => { cls = c; blocks.forEach((b, i) => b.g.setAttribute('class', `block ${c['c' + i] || ''}`)); arrows.forEach((a, i) => a.g.setAttribute('class', `arrow ${c.hot === i ? 'hot' : ''}`)); for (const k in pins) pins[k].g.setAttribute('class', `pin ${k} ${c.pin === k ? 'hot' : ''}`); };
  const cut = () => { cancelAnimationFrame(frame); frame = 0; };
  // Glides to the next scene in ms. With 0, it's there at once. `then` runs when it has arrived.
  function go(next, colors, ms, then) {
    cut(); paint(colors); const from = now || next, began = performance.now();
    if (!now || !ms || calm.matches) { now = { ...next }; draw(now); then?.(); return; }
    const tick = t => {
      const p = Math.max(0, Math.min(1, (t - began) / ms)), e = ease(p); now = {}; for (const key in next) now[key] = mix(from[key], next[key], e);
      // A pointer hops when it moves on.
      const shown = { ...now }; for (const name in pins) if (Math.abs(from[name] - next[name]) > .01) shown[name + 'H'] = Math.sin(Math.PI * e) * 12;
      draw(shown); if (p < 1) frame = svg.isConnected && requestAnimationFrame(tick); else { frame = 0; now = { ...next }; then?.(); }
    };
    frame = requestAnimationFrame(tick);
  }
  const size = () => { const r = svg.getBoundingClientRect(); if (!r.width) return; box = [r.width, r.height]; svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); if (now) draw(now); };
  size(); return { go, cut, size, calm };
};

// ---------- the stories ----------
// A beat: [line of code (from 0), name, what happens, what moves, colors, how much slower]. What isn't named stays as it was.
// a and b: how much of the board you see. rest, head and prev: where the pointers stand, and with an O, whether you see them. L is their row.
// u: where the arrow of a block points, 1 is right and −1 is left. g: its old arrow, dotted. z: how high the block floats.
const STORY = {
  'lc-206'() {
    const vals = [1, 2, 3, 4], n = vals.length, name = i => i < 0 || i >= n ? '<b>None</b>' : `the <b>${vals[i]}</b>`, start = { a: -1.45, b: 3.3, rest: 1, restO: 0, restL: 0, head: 0, headO: 1, headL: 0, prev: -1, prevO: 0, prevL: 0, flag: 0 };
    vals.forEach((_, i) => { start['z' + i] = i ? 0 : .12; start['u' + i] = 1; start['g' + i] = 0; });
    const steps = [[[1, 'Set prev', '<code>prev</code> begins at <b>None</b>, because there’s nothing behind the 1.', { prevO: 1 }, { pin: 'prev' }]]];
    vals.forEach((v, i) => steps.push([
      [3, 'Save', `<code>rest</code> remembers ${name(i + 1)}. Now we can’t lose it.`, { ...(i < 2 ? { a: -1.45, b: 3.3 } : { a: -.25, b: 4.55 }), ...(i && { ['g' + (i - 1)]: 0 }), rest: i + 1, restO: 1 }, { pin: 'rest' }],
      [4, 'Turn', `The arrow of the <b>${v}</b> swings around. It points to ${name(i - 1)} now.`, { ['u' + i]: -1, ['g' + i]: 1 }, { hot: i }, 1.35],
      [5, 'Move prev', `<code>prev</code> steps onto the <b>${v}</b>. This part is done.`, { prev: i, prevL: 1 }, { ['c' + i]: 'is-done', pin: 'prev' }],
      [6, 'Move head', i + 1 < n ? `<code>head</code> steps to ${name(i + 1)}, the one we saved.` : '<code>head</code> is <b>None</b> now, so the loop ends.', { head: i + 1, prevL: 0, ['z' + i]: 0, ...(i + 1 < n && { ['z' + (i + 1)]: .12 }) }, { ...(i + 1 < n && { ['c' + (i + 1)]: 'is-now' }), pin: 'head' }],
    ]));
    steps.push([[7, 'Return prev', '<code>prev</code> stands on the <b>4</b>. That’s where the list begins now.', { a: -1.35, b: 4.4, g3: 0, restO: 0, headO: 0, flag: 1, z3: .12 }, { pin: 'prev' }]]);
    return { vals, start, colors: { c0: 'is-now' }, steps };
  },
};

// ---------- the film: plays the beats of a step ----------
// view: where the picture goes. ran[i][1]: the lines that ran on the way to step i. light(on, by): marks the lines of code. pace(): how long everything takes, 1 is normal.
function film(id, view, ran, light, pace) {
  if (!STORY[id]) return null;
  const story = STORY[id](); let s = story.start, c = story.colors, at = -1, timer = 0, busy = false;
  const start = { s, c }, steps = story.steps.map(l => l.map(([line, title, text, move, colors, slow = 1]) => ({ line, title, text, slow, s: s = { ...s, ...move }, c: c = { ...c, hot: null, pin: null, ...colors } })));
  view.classList.add('film'); view.innerHTML = '<p class="saying" aria-live="polite"></p><svg class="blocks" role="img" aria-label="Blocks with arrows between them. The text above says what moves."></svg><div class="beats" role="group" aria-label="The moves of this step. Tap one to see it again."></div>';
  const [saying, svg, beats] = view.children, pic = board(svg, story.vals), wait = (f, ms) => { clearTimeout(timer); timer = setTimeout(() => svg.isConnected && f(), ms); };
  const before = (i, b) => b ? steps[i][b - 1] : i ? steps[i - 1].at(-1) : start;
  function mark(i, b, moving) {
    const l = steps[i], did = j => j < b || j === b && !moving; saying.innerHTML = l[b].text; light(new Set([l[b].line]), new Set([...ran?.[i][1] || [], ...l.slice(0, b).map(x => x.line)]));
    const held = beats.contains(document.activeElement) && document.activeElement.dataset.b;
    beats.innerHTML = l.map((x, j) => `<button data-b="${j}" class="${did(j) ? 'did' : j === b ? 'does' : ''}"${j === b ? ' aria-current="step"' : ''}><i>${did(j) ? '✓' : j + 1}</i>${x.title}</button>`).join('') + '<button class="redo" aria-label="Play this step again" title="Play this step again">↻</button>';
    if (held !== false) (held === undefined ? beats.lastChild : beats.querySelector(`[data-b="${held}"]`) || beats.lastChild).focus({ preventScroll: true });
  }
  // Plays step i from beat b on. With only, it plays just this one.
  function run(i, b, only) {
    const x = steps[i][b], last = only || b === steps[i].length - 1; busy = true; mark(i, b, true);
    pic.go(x.s, x.c, 620 * pace() * x.slow, () => { mark(i, b, false); wait(() => { if (last) busy = false; else run(i, b + 1); }, (last ? 900 : pic.calm.matches ? 0 : 520) * pace()); });
  }
  const jump = p => { clearTimeout(timer); pic.cut(); pic.go(p.s, p.c, 0); };
  beats.onclick = e => { const b = e.target.closest('button'); if (!b) return; me.touched?.(); const j = b.dataset.b; jump(before(at, +j || 0)); run(at, +j || 0, !!j); };
  const sized = new ResizeObserver(() => pic.size()); sized.observe(svg);
  const me = {
    // Goes to step i. If it's the next one, it moves. Otherwise, or with still, it shows the end of this step at once.
    show(i, still) { const next = i === at + 1; clearTimeout(timer); pic.cut(); at = i; if (still || !next) { const l = steps[i]; busy = false; jump(l.at(-1)); mark(i, l.length - 1, false); } else run(i, 0); },
    busy: () => busy, steps: steps.length,
  };
  return me;
}
return { film, STORY };
})();
