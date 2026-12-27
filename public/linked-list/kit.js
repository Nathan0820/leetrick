// Drawing helpers for the NeetCode 150 pages (topics/*/classics.js). Each one returns an HTML string.
// Colors: is = { now: 3, a: [1, 2], hit: i => i > 4 }. The first one that matches wins. In grids, cells are [row, column].
// now yellow, a blue, nb pink, hit green, bad red, dim, ghost (dashed), none (hidden)
const KIT = (() => {
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const num = x => x === null || x === undefined ? '' : String(x).replace(/^-/, '−');
  const list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : `${a[0] ?? ''}`;
  const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const pick = (is, ...at) => { for (const k in is) { const v = is[k]; if (typeof v === 'function' ? v(...at) : at.length > 1 ? (v || []).some(c => c[0] === at[0] && c[1] === at[1]) : Array.isArray(v) ? v.includes(at[0]) : v === at[0]) return k; } return ''; };
  const lab = s => s ? `<p class="lab">${s}</p>` : '';
  const cell = (v, c = '', more = '') => `<div class="cell ${c}" ${more}>${v ?? ''}</div>`;
  const marks = (ptr, i) => Object.entries(ptr).filter(p => p[1] === i).map(p => `<i class="p${Object.keys(ptr).indexOf(p[0]) % 3}">${p[0]}</i>`).join('');
  // ptr: { L: 0, R: 5 }. names: true for the indexes, or a list. frame: [from, to] draws a window around these cells. still: not compared with the step before.
  const row = (arr, { label, is = {}, ptr, names, max = 46, frame, still } = {}) => `<div>${lab(label)}<div class="kr${still ? ' still' : ''}" style="grid-template-columns:repeat(${arr.length || 1},minmax(0,${max}px))">${arr.map((v, i) => cell(num(v), pick(is, i))).join('')}${names ? (names === true ? arr.map((_, i) => i) : names).map(x => `<small>${x}</small>`).join('') : ''}${ptr ? arr.map((_, i) => `<div class="kp">${marks(ptr, i)}</div>`).join('') : ''}${frame && frame[1] >= frame[0] ? `<i class="frame" style="grid-area:1/${frame[0] + 1}/2/${frame[1] + 2}"></i>` : ''}</div></div>`;
  const grid = (m, { label, is = {}, top, left, max = 44 } = {}) => { const w = Math.max(...m.map(r => r.length)); return `<div>${lab(label)}<div class="kr kg" style="grid-template-columns:${left ? 'minmax(0,max-content) ' : ''}repeat(${w},minmax(0,${max}px))">${top ? (left ? '<small></small>' : '') + top.map(x => `<small>${x}</small>`).join('') : ''}${m.map((r, i) => (left ? `<small class="kl">${left[i] ?? ''}</small>` : '') + range(0, w - 1).map(j => cell(num(r[j]), pick(is, i, j) || (j >= r.length ? 'none' : ''))).join('')).join('')}</div></div>`; };
  // Items: 'a' or ['a', 3]. is picks by position.
  const chips = (label, items, { is = {}, none = 'Empty', still } = {}) => `<div class="kc"><p class="lab">${label}</p><div class="chips${still ? ' still' : ''}">${items.map((x, i) => { const [k, v] = Array.isArray(x) ? x : [x], c = pick(is, i); return `<span class="chip ${c && 'k-' + c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`; }).join('') || `<em>${none}</em>`}</div></div>`;
  const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${num(v)}</b></span>`).join('')}</div>`;
  // A linked list. links: one sign per node for the arrow behind it: > < = (both ways), space for nothing, 0 for the end.
  const chain = (vals, { label, is = {}, ptr, links = '>'.repeat(Math.max(0, vals.length - 1)) + '0', max = 42, names } = {}) => `<div>${lab(label)}<div class="kr kn" style="grid-template-columns:repeat(${vals.length || 1},minmax(0,${max}px) 15px)">${vals.map((v, i) => cell(num(v), pick(is, i)) + `<i class="kar">${{ '>': '→', '<': '←', '=': '⇄', 0: '∅' }[links[i]] || ''}</i>`).join('')}${names ? names.map(x => `<small>${x}</small><small></small>`).join('') : ''}${ptr ? vals.map((_, i) => `<div class="kp">${marks(ptr, i)}</div><i></i>`).join('') : ''}</div></div>`;
  // A binary tree in LeetCode's order. n: nodes { v, l, r, p, d, x }, numbered level by level without the empty ones.
  function tree(arr) {
    const n = arr.length && arr[0] !== null ? [{ v: arr[0], l: -1, r: -1, p: -1, d: 0 }] : [], q = [...n.keys()];
    for (let i = 1; q.length && i < arr.length;) { const p = q.shift(); for (const s of ['l', 'r']) { const v = arr[i++]; if (v === null || v === undefined) continue; n.push({ v, l: -1, r: -1, p, d: n[p].d + 1 }); q.push(n[p][s] = n.length - 1); } }
    let x = 0; (function go(i) { if (i < 0 || !n.length) return; go(n[i].l); n[i].x = x++; go(n[i].r); })(0);
    // sub: { 2: 'text below node 2' }. line(i): class for the line above node i.
    const draw = ({ label, is = {}, sub, line = () => '', text = i => n[i].v } = {}) => { const H = sub ? 66 : 54, h = Math.max(0, ...n.map(t => t.d)) * H + (sub ? 60 : 40), X = i => (n[i].x + .5) / x * 100, Y = i => n[i].d * H + 19, on = i => i >= 0 && pick(is, i) !== 'none';
      return `<div>${lab(label)}<div class="kt" style="height:${h}px;max-width:${x * 50}px"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true">${n.map((t, i) => on(t.p) && on(i) ? `<path class="${line(i)}" d="M${X(t.p)} ${Y(t.p)}L${X(i)} ${Y(i)}"/>` : '').join('')}</svg>${n.map((t, i) => on(i) ? cell(num(text(i)), pick(is, i), `style="left:${X(i)}%;top:${Y(i)}px"`) + (sub && sub[i] !== undefined ? `<small style="left:${X(i)}%;top:${Y(i) + 19}px">${num(sub[i])}</small>` : '') : '').join('')}</div></div>`; };
    const under = i => i < 0 ? [] : [i, ...under(n[i].l), ...under(n[i].r)];
    return { n, draw, under };
  }
  // A graph. at: { A: [x, y] } with x from 0 to 100 and y in pixels. edges: [from, to, label]. dir: arrows. line(e, i): class of an edge.
  function net(at, edges, { label, is = {}, line = () => '', dir, sub } = {}) {
    const W = 260, P = k => [at[k][0] * 2.2 + 20, at[k][1] + 20], h = Math.max(...Object.values(at).map(p => p[1])) + (sub ? 60 : 40);
    return `<div>${lab(label)}<svg class="ks" viewBox="0 0 ${W} ${h}" style="width:${W}px" aria-hidden="true">${edges.map(([a, b, t], i) => { let [x, y] = P(a), [u, v] = P(b); const d = Math.hypot(u - x, v - y) || 1, dx = (u - x) / d, dy = (v - y) / d; if (dir && edges.some(e => e[0] === b && e[1] === a)) { x -= dy * 6; u -= dy * 6; y += dx * 6; v += dx * 6; } const c = line([a, b, t], i), ex = u - dx * 17, ey = v - dy * 17;
      return `<path class="${c}" d="M${x} ${y}L${ex} ${ey}"/>${dir ? `<path class="${c} kh" d="M${ex} ${ey}L${ex - dx * 9 - dy * 5} ${ey - dy * 9 + dx * 5}L${ex - dx * 9 + dy * 5} ${ey - dy * 9 - dx * 5}Z"/>` : ''}${t === undefined ? '' : `<g><rect x="${(x + u) / 2 - 12}" y="${(y + v) / 2 - 10}" width="24" height="20"/><text x="${(x + u) / 2}" y="${(y + v) / 2 + 5}">${t}</text></g>`}`; }).join('')}${Object.keys(at).map(k => { const [x, y] = P(k), c = Object.keys(is).find(q => pick({ [q]: is[q] }, k) || !isNaN(k) && pick({ [q]: is[q] }, +k)) || ''; return c === 'none' ? '' : `<circle class="${c}" cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 5}">${k}</text>${sub && sub[k] !== undefined ? `<text class="kb" x="${x}" y="${y + 33}">${num(sub[k])}</text>` : ''}`; }).join('')}</svg></div>`;
  }
  // Bars. water: how much water stands on each one. box: [from, to, height] draws a rectangle over them.
  const hills = (arr, { label, is = {}, water = [], ptr, unit = 15, names, box } = {}) => `<div>${lab(label)}<div class="kr ku" style="grid-template-columns:repeat(${arr.length},minmax(0,38px))">${arr.map((v, i) => `<div class="kv">${water[i] ? `<i class="kwater" style="height:${water[i] * unit}px"></i>` : ''}<div class="cell ${pick(is, i)}" style="height:${v * unit + 22}px">${v}</div></div>`).join('')}${box ? `<i class="kbox" style="grid-area:1/${box[0] + 1}/2/${box[1] + 2};height:${box[2] * unit + 22}px"></i>` : ''}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}${ptr ? arr.map((_, i) => `<div class="kp">${marks(ptr, i)}</div>`).join('') : ''}</div></div>`;
  // Intervals on a line from a to b, one per row: [from, to, color, text].
  const spans = (items, a, b, { label } = {}) => `<div>${lab(label)}<div class="ki">${items.map(([s, e, c = '', t]) => `<div><i class="k-${c}" style="margin-left:${(s - a) / (b - a) * 100}%;width:max(4px,${(e - s) / (b - a) * 100}%)"></i><small>${t ?? `${s} to ${e}`}</small></div>`).join('')}</div></div>`;
  const show = x => x === null || x === undefined ? 'None' : x === true ? 'True' : x === false ? 'False' : typeof x === 'string' ? `"${x}"` : Array.isArray(x) ? `[${x.map(show).join(', ')}]` : num(x);
  // Draws a picture that slow.json describes, like ['row', [1, 2], { is: { now: [0] } }].
  function draw([kind, ...a]) {
    if (kind === 'tree') return tree(a[0]).draw(a[1]);
    if (kind === 'net') { const { lines = {}, ...o } = a[2]; return net(a[0], a[1], { ...o, line: (_, i) => ({ now: 'hot', bad: 'hot', hit: 'good', dim: 'soft' })[Object.keys(lines).find(k => lines[k].includes(i))] || '' }); }
    return { row, grid, chips, facts, chain, hills, spans }[kind](...a);
  }
  // The steps of a page. The last one also shows the answer.
  function steps(L) { const S = [], r = L.run((tag, note, ...v) => S.push({ tag, note, view: v.join('') })); S.at(-1).view += facts({ Answer: show(r) }); S.at(-1).win = 1; S.answer = r; return S; }
  return { range, num, list, s1, lab, row, grid, chips, facts, chain, tree, net, hills, spans, show, steps, draw };
})();
