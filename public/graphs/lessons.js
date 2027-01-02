// Every lesson: the trick, a LeetCode problem, Python code, a step generator, a quiz and practice links.
// In `code`, text after ¤ is a tag; a step names a tag to say which lines are running (one tag can mark several lines).
// Each step is add(tag, note, stage, memory, options). Text fields use `code` and **bold**.

const md = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/`([^`]+)`/g, (_, c) => `<code${c.length < 19 ? ' class="nb"' : ''}>${c}</code>`).replace(/\*\*([^*]+)\*\*/g, (_, b) => `<b${/^\S+ .{1,9}$/.test(b) ? ' class="nb"' : ''}>${b}</b>`);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const num = x => String(x).replace('-', '−');
const list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0];
const s1 = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------- small parts ----------
const panel = (icon, title, html) => `<p>${icon} ${title}</p>${html}`;
const chips = (list, none = 'Nothing yet') => `<div class="chips">${list.map(([k, v, c = '']) => `<span class="chip ${c}"><b>${num(k)}</b>${v === undefined ? '' : `<i>${num(v)}</i>`}</span>`).join('')}${list.length ? '' : `<em>${none}</em>`}</div>`;
const facts = o => `<div class="facts">${Object.entries(o).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>`;

// ---------- drawings ----------
// A graph. P = { name: [x, y] } in a field of 264 px, E = [[from, to, class, text, bend]], dir = with arrowheads. sub(name) is a text below a circle, boxes = [[left, top, width, height, title]].
function net(P, E, { h = 180, cls = () => '', sub, dir, boxes = [] } = {}) {
  const words = [], path = ([a, b, c = '', t, bend = 0]) => {
    const [x, y] = P[a], [u, v] = P[b], d = Math.hypot(u - x, v - y), mx = (x + u) / 2 - (v - y) / d * bend, my = (y + v) / 2 + (u - x) / d * bend;
    const cut = (px, py, r) => { const q = Math.hypot(mx - px, my - py); return [px + (mx - px) / q * r, py + (my - py) / q * r]; };
    const [sx, sy] = cut(x, y, 18), [ex, ey] = cut(u, v, dir ? 20 : 18), w = Math.atan2(v - my, u - mx), tip = s => `${(ex - 9 * Math.cos(w + s)).toFixed(1)} ${(ey - 9 * Math.sin(w + s)).toFixed(1)}`;
    if (t !== undefined) words.push(`<em style="left:${(sx + 2 * mx + ex) / 4}px;top:${(sy + 2 * my + ey) / 4}px">${t}</em>`);
    return `<path class="${c}" d="M${sx.toFixed(1)} ${sy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}${dir ? `M${tip(.45)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${tip(-.45)}` : ''}"/>`;
  }, lines = E.map(path).join('');
  return `<div class="net" style="height:${h}px">${boxes.map(([x, y, w, k, s]) => `<i class="box" style="left:${x}px;top:${y}px;width:${w}px;height:${k}px">${s}</i>`).join('')}<svg viewBox="0 0 264 ${h}" aria-hidden="true">${lines}</svg>${words.join('')}${Object.entries(P).map(([n, [x, y]]) => `<div class="cell ${cls(n)}" style="left:${x}px;top:${y}px">${n}</div>${sub && sub(n) !== '' ? `<small style="left:${x}px;top:${y + 19}px">${sub(n)}</small>` : ''}`).join('')}</div>`;
}
// bars: [from, to, class, text] line up under the cells; room reserves space for them.
function row(arr, { label = '', cls = () => '', names, bars, room = 0, max = 60 } = {}) {
  const cols = `style="grid-template-columns:repeat(${arr.length},minmax(0,${max}px))`;
  return `<div class="rowwrap">${label ? `<p class="lab">${label}</p>` : ''}<div class="row" ${cols}">${arr.map((v, i) => `<div class="cell ${cls(i)}">${v}</div>`).join('')}${names ? names.map(x => `<small>${x}</small>`).join('') : ''}</div>${room
    ? `<div class="row bars" ${cols};min-height:${room * 27}px">${(bars || []).map(([a, b, c, t]) => `<i class="${c}" style="grid-column:${a + 1}/${b + 2}">${t}</i>`).join('')}</div>` : ''}</div>`;
}
const grid = (m, cls, max = 60) => `<div class="grid" style="grid-template-columns:repeat(${m[0].length},minmax(0,${max}px))">${m.map((r, i) => r.map((v, j) => `<div class="cell ${cls(i, j)}">${v}</div>`).join('')).join('')}</div>`;
// The neighbors of a cell that are inside the grid.
const near = (r, c, R, C) => [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(([y, x]) => y >= 0 && x >= 0 && y < R && x < C);
const lab = s => `<p class="lab">${s}</p>`;

const LESSONS = [
// ------------------------------------------------------------------ the map
{
  id: 'name-the-islands', emoji: '🏷️', name: 'Give every island a name', group: 'Read the map differently',
  signal: 'What if I changed one single cell?', lc: [827, 'Making A Large Island', 'making-a-large-island', 'Hard'],
  idea: ['You may turn one water cell into land. Which one makes the largest island? The slow way is to try each water cell, and flood the whole map every time. But the islands never change! So why measure them again and again?',
    'Measure them **once**. Walk through the map, and give each island a name: 2, 3, 4 and so on. Write this name into all of its cells, and note the size in a small list.',
    'Now a water cell only has to look at its four neighbors: who are you, and how big are you? Add the sizes, and one for the cell itself. That’s **four looks**, and not a whole flood.'],
  node: 'A cell with land.', edge: 'Two land cells next to each other.', why: 'All cells of an island give the same answer, so you can write that answer down once.', cost: 'O(n²): each cell is flooded once, and each water cell looks at four neighbors.',
  problem: 'You may change one 0 into a 1. How big can the largest island be? Here: `[1, 1, 0], [1, 0, 0], [0, 1, 0]`.',
  trap: 'The same island can touch your cell on **two sides**. So collect the names in a set, or you’ll count it twice.',
  code: `def largestIsland(grid):
    n, size, name = len(grid), {0: 0}, 2
    def neighbors(row, col):
        cells = ((row + 1, col), (row - 1, col),
                 (row, col + 1), (row, col - 1))
        return [cell for cell in cells
                if min(cell) >= 0 and max(cell) < n]

    for row in range(n):
        for col in range(n):
            if grid[row][col] != 1:
                continue
            stack = [(row, col)]¤name
            grid[row][col] = name¤name
            size[name] = 0¤name
            while stack:
                cell = stack.pop()
                size[name] += 1¤name
                for near_row, near_col in neighbors(*cell):
                    if grid[near_row][near_col] == 1:
                        grid[near_row][near_col] = name¤name
                        stack.append((near_row, near_col))
            name += 1

    best = max(size.values())¤best
    for row in range(n):
        for col in range(n):
            if grid[row][col] == 0:
                names = {grid[near_row][near_col]¤ask
                         for near_row, near_col in neighbors(row, col)}¤ask
                total = 1 + sum(size[name] for name in names)  # water: 0¤ask
                best = max(best, total)¤ask
    return best¤done`, jump: 'Next cell ⏭',
  run(add) {
    const G = [[1, 1, 0], [1, 0, 0], [0, 1, 0]], size = {}; let best = 0, name = 2;
    const view = (cur, look = [], hot) => grid(G.map(r => r.map(v => v || '')), (r, c) => { const v = G[r][c], me = cur && cur[0] === r && cur[1] === c; return me ? hot || 'now' : look.some(([y, x]) => y === r && x === c) && v ? `${v === 2 ? 'a' : 'nb'} ring` : v === 2 ? 'a' : v > 2 ? 'nb' : v ? '' : 'dim'; }) + facts({ Best: best || '–' });
    const m = () => panel('📏', 'Name, and size', chips(Object.entries(size)));
    add('name', 'The map: a 1 is land, and the dark cells are water.', view(), m());
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (G[r][c] === 1) { const st = [[r, c]]; G[r][c] = name; size[name] = 0; while (st.length) { const [y, x] = st.pop(); size[name]++; for (const [a, b] of near(y, x, 3, 3)) if (G[a][b] === 1) { G[a][b] = name; st.push([a, b]); } } add('name', `Flood this island, and write **${name}** into all of its cells. Its size is **${size[name]}**.`, view(), m(), { g: 1 }); name++; }
    best = Math.max(...Object.values(size)); add('best', `Without any change, the best island has ${best} cells.`, view(), m());
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!G[r][c]) { const N = near(r, c, 3, 3), all = N.map(([y, x]) => G[y][x]).filter(Boolean), S = [...new Set(all)], t = 1 + S.reduce((a, k) => a + size[k], 0), rec = t > best; best = Math.max(best, t);
      add('ask', `${S.length ? `This cell touches ${S.length > 1 ? `the islands ${list(S.map(k => `**${k}**`))}` : `only the island **${S[0]}**`}${all.length > S.length ? ', and one of them **twice**. It still counts once' : ''}: 1 + ${S.map(k => size[k]).join(' + ')} = **${t}**.` : 'This cell touches no land at all, so it would be an island of **1**.'}${rec ? ' A new best!' : ''}`, view([r, c], N), m(), { g: 1 }); }
    add('done', `The largest possible island has **${best}** cells. We flooded each island only once. 🎉`, view(), m(), { win: 1 });
    return best;
  }, expect: 5,
  quiz: [['Why do the names start at 2?', ['A name must be larger than the size of the island', '0 and 1 already mean water and new land', 'The first island is always the second largest'], 1, 'So a name also says: this cell has been visited. You don’t need another set.'],
    ['The map has no water at all. What does the code return?', ['The size of the whole map', '0, because no cell can be changed', 'One more than the size of the map'], 0, 'That’s why `best` starts with the largest island, and not with 0.']],
  practice: [[695, 'Max Area of Island', 'max-area-of-island', 'Medium'], [1020, 'Number of Enclaves', 'number-of-enclaves', 'Medium'], [1254, 'Number of Closed Islands', 'number-of-closed-islands', 'Medium'], [2658, 'Maximum Number of Fish in a Grid', 'maximum-number-of-fish-in-a-grid', 'Medium'], [694, 'Number of Distinct Islands', 'number-of-distinct-islands', 'Medium', 1]],
},
{
  id: 'zoom-in', emoji: '🔬', name: 'Zoom in', group: 'Read the map differently',
  signal: 'Lines or walls inside of the cells', lc: [959, 'Regions Cut By Slashes', 'regions-cut-by-slashes', 'Medium'],
  idea: ['Sometimes one cell isn’t **one** thing. A slash cuts it into two halves, and they may belong to different regions. Then a normal flood doesn’t work, because it can only say “visited” or “not visited” for the whole cell.',
    'You could write a lot of special rules for the halves. Or you take a magnifying glass: make every cell **3 × 3 small cells**. Now a slash is simply a diagonal wall of three cells.',
    'And that’s an ordinary map again! Count the regions with the flood that you know from Number of Islands. If your map is awkward, don’t make the search more clever. Make the **map** simpler.'],
  node: 'A small cell without a wall.', edge: 'Two free small cells next to each other.', why: 'Three small cells per side are enough: the halves stay apart, and neighbors stay connected.', cost: 'O(9 · n²), which is still O(n²).',
  problem: 'Each cell of an n × n grid is empty or has a slash in it. The slashes cut the square into regions. How many are there? Here: a diamond, made of four slashes.',
  trap: '2 × 2 isn’t enough. Two slashes next to each other would then close a gap that’s really **open**.',
  code: `def regionsBySlashes(grid):
    n = 3 * len(grid)
    wall = [[False] * n for _ in range(n)]
    for row, line in enumerate(grid):
        for col, sign in enumerate(line):
            for i in range(3):
                if sign == '/':
                    wall[3*row + i][3*col + 2 - i] = True¤zoom
                if sign == '\\\\':
                    wall[3*row + i][3*col + i] = True¤zoom
    regions = 0
    for row in range(n):
        for col in range(n):
            if wall[row][col]:
                continue
            regions += 1¤flood
            wall[row][col] = True
            stack = [(row, col)]
            while stack:
                y, x = stack.pop()
                neighbors = ((y + 1, x), (y - 1, x),
                             (y, x + 1), (y, x - 1))
                for near_y, near_x in neighbors:
                    inside = min(near_y, near_x) >= 0
                    inside = inside and max(near_y, near_x) < n
                    if inside and not wall[near_y][near_x]:
                        wall[near_y][near_x] = True¤flood
                        stack.append((near_y, near_x))
    return regions¤done`, jump: 'Next region ⏭',
  run(add) {
    const S = ['/\\', '\\/'], W = Array.from({ length: 6 }, () => Array(6).fill('')), C = ['a', 'nb', 'hit', 'now', 'bad']; let n = 0;
    const big = () => lab('Four big cells') + grid(S.map(r => [...r].map(c => c === '/' ? '╱' : '╲')), () => '', 48), small = (k = 9) => `${lab('Now 6 × 6 small ones')}${grid(W.map(r => r.map(v => v === '#' ? '' : v)), (r, c) => { const v = W[r][c]; return `slim ${v === '#' ? 'wall' : v ? C[v - 1] : r >= k ? 'ghost' : ''}`; }, 34)}` + facts({ Regions: n || '0' });
    add('zoom', 'Four cells, and each one has a slash. They form a diamond.', big() + small(0), '');
    S.forEach((row, r) => { [...row].forEach((s, c) => { for (let i = 0; i < 3; i++) W[3 * r + i][3 * c + (s === '/' ? 2 - i : i)] = '#'; }); add('zoom', r ? 'And the second row. Now the diamond is a real wall.' : 'Zoom in: each cell becomes 3 × 3, and a slash is a **diagonal wall**.', big() + small(3 * r + 3), ''); });
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if (W[r][c] === '') { n++; const st = [[r, c]]; W[r][c] = n; let k = 0; while (st.length) { const [y, x] = st.pop(); k++; for (const [a, b] of near(y, x, 6, 6)) if (W[a][b] === '') { W[a][b] = n; st.push([a, b]); } } add('flood', `A free cell! Flood from here: **${k}** small cells. That’s region **${n}**${k > 3 ? ', the inside of the diamond' : ''}.${n === 1 ? ' Each cell it reaches counts as a **wall** from now on, so nobody counts it twice.' : ''}`, big() + small(), '', { g: 1 }); }
    add('done', `**${n}** regions: four corners, and the middle. An ordinary flood was enough. 🎉`, big() + small(), '', { win: 1 });
    return n;
  }, expect: 5,
  quiz: [['The grid is 30 × 30. How many small cells do you flood at most?', ['900', '2,700', '8,100'], 2, '30 · 3 = 90 per side, and 90 · 90 = 8,100. Still very fast.'],
    ['When does zooming in help, too?', ['When there are walls between the cells', 'When the grid is too large for the memory', 'When you look for the shortest path'], 0, 'Then every wall gets its own small cells. In a maze with thin walls, 2n + 1 cells per side are enough.']],
  practice: [[200, 'Number of Islands', 'number-of-islands', 'Medium'], [1391, 'Check if There is a Valid Path in a Grid', 'check-if-there-is-a-valid-path-in-a-grid', 'Medium'], [463, 'Island Perimeter', 'island-perimeter', 'Easy'], [1905, 'Count Sub Islands', 'count-sub-islands', 'Medium']],
},
{
  id: 'grow-until-you-touch', emoji: '🌉', name: 'Grow until you touch', group: 'Read the map differently',
  signal: 'The shortest way from one area to another', lc: [934, 'Shortest Bridge', 'shortest-bridge', 'Medium'],
  idea: ['Two islands, and you want to build the **shortest bridge** between them. Where should it start? You could begin a search in each coast cell. But then you’d walk over the same water many times.',
    'Better: let the **whole island** be the start. First, a flood collects all of its cells. Then put all of them into the queue at the same time, with the distance 0.',
    'Now the island grows by one ring in every round, on all sides. The first ring that touches the other island gives the answer. So one normal BFS solves it, only with **many starting points**.'],
  node: 'A cell of the map.', edge: 'Two cells next to each other.', why: 'BFS visits everything at distance 1, then 2, and so on, from the closest starting point.', cost: 'O(n²): each cell is visited once.',
  problem: 'The map has exactly two islands. How many water cells do you have to fill to connect them? Here: a 4 × 4 map with one island at the top left, and one at the bottom right.',
  trap: 'The bridge is made of **water** cells only. So when you reach the other island after 4 steps, the bridge has 3 cells.',
  code: `def shortestBridge(grid):
    n = len(grid)
    def neighbors(row, col):
        cells = ((row + 1, col), (row - 1, col),
                 (row, col + 1), (row, col - 1))
        return [cell for cell in cells
                if min(cell) >= 0 and max(cell) < n]
    first = next((row, col) for row in range(n)
                 for col in range(n) if grid[row][col])¤flood
    ring, seen = [first], {first}¤flood
    for cell in ring:
        for near_row, near_col in neighbors(*cell):
            if (grid[near_row][near_col]
                    and (near_row, near_col) not in seen):
                seen.add((near_row, near_col))
                ring.append((near_row, near_col))¤flood

    water = 0
    while True:
        next_ring = []
        for cell in ring:
            for near_row, near_col in neighbors(*cell):
                if (near_row, near_col) in seen:
                    continue
                if grid[near_row][near_col]:¤touch
                    return water¤touch
                seen.add((near_row, near_col))¤grow
                next_ring.append((near_row, near_col))¤grow
        ring = next_ring¤grow
        water += 1¤grow`, jump: 'Next ring ⏭',
  run(add) {
    const G = [[1, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 1]], D = G.map(r => r.map(() => -1)); let ring = [[0, 0]], w = 0;
    const view = (hot, end) => grid(G.map((r, i) => r.map((v, j) => v ? '🏝️' : D[i][j] > 0 ? D[i][j] : '')), (r, c) => { const h = hot && hot[0] === r && hot[1] === c; return h ? 'hit' : G[r][c] ? D[r][c] === 0 ? 'a' : 'nb' : D[r][c] === w && w ? 'now' : D[r][c] > 0 ? 'a' : 'dim'; }) + facts(end ? { Bridge: w } : { 'Water so far': w || '0' });
    add('flood', 'Two islands. Which cells are the best ends for a bridge? We don’t have to know.', view(), '');
    D[0][0] = 0; for (const [r, c] of ring) for (const [y, x] of near(r, c, 4, 4)) if (G[y][x] && D[y][x] < 0) { D[y][x] = 0; ring.push([y, x]); }
    add('flood', `First, a flood collects the **whole** island: ${ring.length} cells. All of them are starting points now.`, view(), '', { g: 1 });
    for (;;) { const nx = []; for (const [r, c] of ring) for (const [y, x] of near(r, c, 4, 4)) { if (D[y][x] >= 0) continue; if (G[y][x]) { add('touch', 'The next ring would step on the **other island**. So here we touch it!', view([y, x]), '', { g: 1 }); add('touch', `The bridge needs **${w}** water cells. One single BFS was enough. 🎉`, view([y, x], 1), '', { win: 1 }); return w; } D[y][x] = w + 1; nx.push([y, x]); }
      ring = nx; w++; add('grow', `Grow by one ring on all sides: ${s1(nx.length, 'new cell')} at distance **${w}**.`, view(), '', { g: 1 }); }
  }, expect: 3,
  quiz: [['For each empty cell, you need the distance to the **closest** shop. What do you do?', ['One BFS from each of the empty cells', 'One BFS that starts at all the shops', 'One DFS that starts at the first shop'], 1, 'Search backward from all the shops at once. Each cell gets its distance from the closest one.'],
    ['Why does the first flood not have to be a BFS?', ['We only need the cells, in any order', 'The island has no water inside of it', 'A DFS finds shorter ways on land'], 0, 'All of them get the distance 0. Only the second part has to go ring by ring.']],
  practice: [[1162, 'As Far from Land as Possible', 'as-far-from-land-as-possible', 'Medium'], [542, '01 Matrix', '01-matrix', 'Medium'], [1765, 'Map of Highest Peak', 'map-of-highest-peak', 'Medium'], [994, 'Rotting Oranges', 'rotting-oranges', 'Medium']],
},
// ------------------------------------------------------------------ states
{
  id: 'the-place-isnt-enough', emoji: '🔨', name: 'The place isn’t enough', group: 'More than a place',
  signal: 'The shortest path, and you can break k rules', lc: [1293, 'Shortest Path in a Grid with Obstacles Elimination', 'shortest-path-in-a-grid-with-obstacles-elimination', 'Hard'],
  idea: ['Normal BFS says: whoever reaches a cell first has the best path, so mark it as visited. But now you may break **k walls**. Somebody comes early, but has no hammer left. Somebody else comes later, and still has one. Who’s better?',
    'You can’t say! The first one is faster, but the second one may get through the next wall. So a place alone doesn’t describe your situation. The **state** is the place and the number of hammers left.',
    'Imagine one floor of a building for each number of hammers. When you break a wall, you fall down one floor. And BFS runs through the whole building. That’s how many hard problems become easy: ask what you’d have to **know** to go on.'],
  node: 'A cell, together with the walls you can still break.', edge: 'One step. Through a wall, it costs a hammer.', why: 'In the bigger graph, all steps cost the same again, so BFS is right.', cost: 'O(rows · columns · k).',
  problem: 'Walk from the top left to the bottom right. You may walk through at most `k` walls. What’s the smallest number of steps? Here: 2 rows with 6 cells, and `k = 1`.',
  trap: 'You can skip a state if somebody was there **earlier with at least as many** hammers. With more hammers than before, go in again!',
  code: `def shortestPath(grid, k):
    rows, cols = len(grid), len(grid[0])
    if k >= rows + cols - 2:
        return rows + cols - 2
    best_budget = {(0, 0): k}¤init
    ring, steps = [(0, 0, k)], 0¤init
    while ring:
        next_ring = []
        for row, col, budget in ring:
            if (row, col) == (rows - 1, cols - 1):¤done
                return steps¤done
            neighbors = ((row + 1, col), (row - 1, col),
                         (row, col + 1), (row, col - 1))
            for near in neighbors:
                near_row, near_col = near
                if not (0 <= near_row < rows
                        and 0 <= near_col < cols):
                    continue
                wall = grid[near_row][near_col]¤step
                budget_left = budget - wall¤step
                if budget_left > best_budget.get(near, -1):¤better
                    best_budget[near] = budget_left¤better
                    next_ring.append((*near, budget_left))
        ring = next_ring¤step
        steps += 1¤step
    return -1`, jump: 'Next idea ⏭',
  run(add) {
    const G = [[0, 1, 0, 1, 0, 0], [0, 0, 0, 1, 1, 0]], F = [1, 0].map(() => G.map(r => r.map(() => -1))), most = { '0,0': 1 }; let ring = [[0, 0, 1]], d = 0; F[1][0][0] = 0;
    const view = end => [1, 0].map(k => lab(k ? 'Upstairs: 1 hammer left' : 'Downstairs: no hammer left') + grid(G.map((r, i) => r.map((v, j) => F[k][i][j] >= 0 ? F[k][i][j] : v ? '🧱' : '')), (r, c) => { const v = F[k][r][c]; return v === d ? r === 1 && c === 5 ? 'hit' : 'now' : v >= 0 ? 'a' : ''; }, 46)).join('') + (end ? facts({ Steps: d }) : '');
    add('init', 'We start at the top left with **1 hammer**. The numbers will show after how many steps we get there.', view(), '');
    const T = { 1: ['step', 'Go down, and we keep the hammer. Or go right **through the wall**: that costs it, so we land downstairs.'], 2: ['step', 'Both of them go on. The one without a hammer is already at the third cell.'], 3: ['step', 'Downstairs, we’re **stuck** in front of the next wall. Upstairs, we go around the first wall.'], 4: ['better', 'Look at the third cell at the top! Downstairs, we were there after 2 steps, and now after 4. But **with the hammer**! So this isn’t too late.'], 5: ['step', 'And now the hammer breaks the second wall.'], 6: ['step', 'Free way behind the wall.'], 7: ['step', 'Only one more step.'] };
    for (;;) { const nx = []; for (const [r, c, l] of ring) { if (r === 1 && c === 5) { add('done', `The goal after **${d}** steps. Whoever used the hammer at the first wall never got here. 🎉`, view(1), '', { win: 1 }); return d; } for (const [y, x] of near(r, c, 2, 6)) { const q = l - G[y][x]; if (q > (most[[y, x]] ?? -1)) { most[[y, x]] = q; F[q][y][x] = d + 1; nx.push([y, x, q]); } } } ring = nx; d++; if (T[d]) add(...T[d], view(), '', { g: d === 1 || d === 3 || d === 4 || d === 5 }); }
  }, expect: 8,
  quiz: [['You must get home with a car that has fuel for 50 km. What’s the state?', ['Only the town where you are', 'The town, and the fuel you have left', 'All the towns you have visited so far'], 1, 'Two cars in the same town with different amounts of fuel have different futures.'],
    ['How many states are there in a 10 × 10 grid with `k = 3`?', ['400', '300', '1,000'], 0, 'Four floors, for 3, 2, 1 and 0 walls: 4 · 100. Don’t forget the 0.']],
  practice: [[1129, 'Shortest Path with Alternating Colors', 'shortest-path-with-alternating-colors', 'Medium'], [1926, 'Nearest Exit from Entrance in Maze', 'nearest-exit-from-entrance-in-maze', 'Medium'], [3286, 'Find a Safe Walk Through a Grid', 'find-a-safe-walk-through-a-grid', 'Medium'], [909, 'Snakes and Ladders', 'snakes-and-ladders', 'Medium']],
},
{
  id: 'keys-in-your-pocket', emoji: '🗝️', name: 'Keys in your pocket', group: 'More than a place',
  signal: 'Collect things on a shortest path', lc: [864, 'Shortest Path to Get All Keys', 'shortest-path-to-get-all-keys', 'Hard'],
  idea: ['There’s a door, and the key lies in the other direction. So the best path goes there, and then **back over the same cells**. A normal BFS never does that, because it doesn’t enter a visited cell again.',
    'But you aren’t the same person when you come back: now you’ve got a key in your pocket! So the state is the place and the **content of your pocket**. The same corridor with a new key is a new state.',
    'How do you store the pocket? With one bit for each key: key a is 1, key b is 2, key c is 4. Then the pocket is a small number, and it fits into a tuple. With 6 keys, there are only **64 different pockets**.'],
  node: 'A cell, together with the keys you have.', edge: 'One step. A door is open only if its key is in the pocket.', why: 'Picking up a key takes you into a new copy of the maze, and there you may go anywhere again.', cost: 'O(rows · columns · 2^keys), and there are at most 6 keys.',
  problem: 'Start at `@`. Small letters are keys, and capital letters are their doors. How many steps do you need to get all the keys? Here, the maze is one single row: `bA@.a`.',
  trap: 'You don’t have to open all the **doors**. You’re done as soon as you have the last key.',
  code: `def shortestPathAllKeys(grid):
    rows, cols = len(grid), len(grid[0])
    spots = {grid[row][col]: (row, col) for row in range(rows)
             for col in range(cols)}
    full = 0¤init
    for sign in spots:¤init
        if sign.islower():¤init
            full |= 1 << ord(sign) - ord('a')¤init
    start = (*spots['@'], 0)¤init
    seen, ring, steps = {start}, [start], 0¤init
    while ring:
        next_ring = []
        for row, col, keys in ring:
            if keys == full:¤done
                return steps¤done
            neighbors = ((row + 1, col), (row - 1, col),
                         (row, col + 1), (row, col - 1))
            for near_row, near_col in neighbors:
                if not (0 <= near_row < rows
                        and 0 <= near_col < cols):
                    continue
                sign = grid[near_row][near_col]
                new_keys = keys
                if sign == '#':
                    continue
                if sign.isupper():
                    if not keys >> ord(sign) - ord('A') & 1:¤door
                        continue¤door
                if sign.islower():¤key
                    new_keys |= 1 << ord(sign) - ord('a')¤key
                state = (near_row, near_col, new_keys)
                if state not in seen:
                    seen.add(state)
                    next_ring.append(state)¤step
        ring = next_ring¤step
        steps += 1¤step
    return -1`, jump: 'Next key ⏭',
  run(add) {
    const M = 'bA@.a', seen = new Set(['2,0']), D = { '2,0': 0 }; let ring = [[2, 0]], d = 0; const N = { 0: 'Pocket: empty', 1: 'Pocket: a', 3: 'Pocket: a and b' };
    const view = (door, end) => [0, 1, 3].map(k => row([...M].map(c => c === 'a' && k & 1 || c === 'b' && k & 2 ? '' : { '.': '', a: '🔑a', b: '🔑b', A: '🚪A' }[c] ?? c), { label: N[k], max: 58, cls: i => { const v = D[[i, k]]; return door === i && k === 0 ? 'bad' : v === d ? k === 3 ? 'hit' : 'now' : v !== undefined ? 'a' : ''; }, names: [...M].map((_, i) => D[[i, k]] ?? '&nbsp;') })).join('') + (end ? facts({ Steps: d }) : '');
    add('init', 'The same corridor three times: once for each pocket that can happen here. The numbers below will count the steps.', view(), '');
    const T = { 1: ['door', 'To the right, the way is free. To the left, there’s the door **A**, and the pocket is empty. **Closed!**', 1], 2: ['key', 'Key **a**! So we go on in the second corridor, where nothing has been visited yet.', 0, 1], 3: ['step', 'We go **back**. In the first corridor, this cell has already been visited. But with the key, it’s a new state.'], 4: ['step', 'At the start again, and this time with the key a.'], 5: ['door', 'The door **A**: the key is in the pocket, so it’s **open**.'], 6: ['key', 'Key **b**! Now the pocket is full.', 0, 1] };
    while (ring.length) { if (ring.some(s => s[1] === 3)) { add('done', `All keys after **${d}** steps: two to the right, and four back to the left. 🎉`, view(undefined, 1), '', { win: 1 }); return d; } const nx = []; for (const [i, k] of ring) for (const j of [i + 1, i - 1]) { const h = M[j]; if (!h || h === 'A' && !(k & 1)) continue; const q = k | (h === 'a' ? 1 : h === 'b' ? 2 : 0); if (!seen.has(`${j},${q}`)) { seen.add(`${j},${q}`); D[[j, q]] = d + 1; nx.push([j, q]); } } ring = nx; d++; const [t, n, b, g] = T[d]; add(t, n, view(b), '', { g: g || b || d === 5 }); }
  }, expect: 6,
  quiz: [['You must visit all 12 towns in any order, and you may pass a town twice. What’s the state?', ['The town, and the number of towns you’ve seen', 'The town, and which towns you’ve already seen', 'The two towns that you visited last'], 1, 'The number isn’t enough. Two people with 5 towns each may have different ones left.'],
    ['The pocket is 5. Which keys do you have?', ['Key e', 'Keys a and b', 'Keys a and c'], 2, '5 = 4 + 1, so it’s bit 0 and bit 2.']],
  practice: [[847, 'Shortest Path Visiting All Nodes', 'shortest-path-visiting-all-nodes', 'Hard'], [1284, 'Minimum Number of Flips to Convert Binary Matrix to Zero Matrix', 'minimum-number-of-flips-to-convert-binary-matrix-to-zero-matrix', 'Hard'], [1298, 'Maximum Candies You Can Get from Boxes', 'maximum-candies-you-can-get-from-boxes', 'Hard'], [1730, 'Shortest Path to Get Food', 'shortest-path-to-get-food', 'Medium', 1]],
},
{
  id: 'free-rides-first', emoji: '🎢', name: 'Free rides first', group: 'More than a place',
  signal: 'Some steps are free, and others cost 1', lc: [1368, 'Minimum Cost to Make at Least One Valid Path in a Grid', 'minimum-cost-to-make-at-least-one-valid-path-in-a-grid', 'Hard'],
  idea: ['Each cell has an arrow. Following it is **free**, and going in another direction costs 1. Now a normal BFS is wrong: a long way with free steps can be cheaper than a short one. Do you need Dijkstra with a heap?',
    'No! There are only two prices: 0 and 1. So a queue with **two ends** is enough. A free step goes to the **front**, because it’s as cheap as the one you’ve just taken out. A step that costs 1 goes to the back.',
    'So the queue is always sorted, without any sorting: first everything with price p, and then everything with p + 1. That’s called **0-1 BFS**, and it’s as fast as a normal one.'],
  node: 'A cell of the grid.', edge: 'Along the arrow for 0, or any other way for 1.', why: 'Every time, you take the cheapest one out. So the first time you take out a cell, its price is final.', cost: 'O(rows · columns), without the logarithm of a heap.',
  problem: 'Follow the arrows from the top left to the bottom right. Turning the arrow of a cell costs 1. How many do you have to turn at least? Here: 2 rows with 3 arrows each.',
  trap: 'Mark a cell as finished when you take it **out**, and not when you put it in. A cheaper way may still come in at the front.',
  code: `def minCost(grid):
    rows, cols = len(grid), len(grid[0])
    moves = {1: (0, 1), 2: (0, -1), 3: (1, 0), 4: (-1, 0)}
    cost, queue = {}, deque([(0, 0, 0)])¤init
    while queue:
        price, row, col = queue.popleft()¤out
        if (row, col) in cost:¤old
            continue¤old
        cost[row, col] = price¤out
        if (row, col) == (rows - 1, cols - 1):¤done
            return price¤done
        for sign, (down, right) in moves.items():
            near_row, near_col = row + down, col + right
            if not (0 <= near_row < rows
                    and 0 <= near_col < cols):
                continue
            if sign == grid[row][col]:
                queue.appendleft((price, near_row, near_col))¤out
            else:
                next_price = price + 1¤out
                queue.append((next_price, near_row, near_col))¤out`, jump: 'Next cell ⏭',
  run(add) {
    const G = [[1, 2, 3], [4, 1, 2]], A = { 1: '→', 2: '←', 3: '↓', 4: '↑' }, go = { 1: [0, 1], 2: [0, -1], 3: [1, 0], 4: [-1, 0] }, cost = {}; let q = [[0, 0, 0]];
    const view = (cur, hot, end) => grid(G.map(r => r.map(v => A[v])), (r, c) => cur && cur[1] === r && cur[2] === c ? hot || 'now' : cost[[r, c]] !== undefined ? 'a' : '', 62) + facts(end ? { Price: cur[0] } : { 'Finished cells': Object.keys(cost).length || '0' });
    const nm = (r, c) => `${['top', 'bottom'][r]} ${['left', 'middle', 'right'][c]}`, m = () => panel('🎢', 'The queue, from the front to the back', chips(q.map(([p, r, c]) => [nm(r, c), p, p ? '' : 'got']), 'Empty'));
    add('init', 'We start at the top left, with the price 0. Green in the queue means: **free so far**.', view(), m());
    while (q.length) { const [p, r, c] = q.shift(); if (cost[[r, c]] !== undefined) { add('old', `Take out **${nm(r, c)}** again. It’s already finished, for ${cost[[r, c]]}. Throw it away.`, view([p, r, c], 'bad'), m()); continue; } cost[[r, c]] = p;
      if (r === 1 && c === 2) { add('done', `We take out the **goal**, for the price **${p}**. So turning one arrow is enough. 🎉`, view([p, r, c], 'hit', 1), m(), { win: 1 }); return p; }
      const f = [], b = []; for (const [s, [y, x]] of Object.entries(go)) { const a = r + y, e = c + x; if (a < 0 || e < 0 || a > 1 || e > 2) continue; if (+s === G[r][c]) { q.unshift([p, a, e]); f.push(nm(a, e)); } else { q.push([p + 1, a, e]); b.push(nm(a, e)); } }
      add('out', `Take out **${nm(r, c)}**, for ${p}. ${f.length ? `Its arrow leads to ${f[0]}: free, so that goes to the **front**.` : 'Its arrow leads out of the grid.'}${b.length ? ` ${list(b).replace(/^./, h => h.toUpperCase())} for ${p + 1}: to the **back**.` : ''}`, view([p, r, c]), m(), { g: 1 }); }
  }, expect: 1,
  quiz: [['All steps cost 1 or 2. Can you still use a simple queue?', ['Yes, cut each 2-step into two steps of 1', 'Yes, put the steps for 2 at the front', 'No, only a heap works with a 2'], 0, 'Put a small extra node in the middle of the long edge. Then every step costs 1 again.'],
    ['What’s in the queue at any time?', ['Prices in any order', 'Only the smallest price', 'At most two different prices, sorted'], 2, 'Everything with p, and then everything with p + 1. That’s why you don’t need a heap.']],
  practice: [[2290, 'Minimum Obstacle Removal to Reach Corner', 'minimum-obstacle-removal-to-reach-corner', 'Hard'], [3286, 'Find a Safe Walk Through a Grid', 'find-a-safe-walk-through-a-grid', 'Medium'], [1631, 'Path With Minimum Effort', 'path-with-minimum-effort', 'Medium'], [2577, 'Minimum Time to Visit a Cell In a Grid', 'minimum-time-to-visit-a-cell-in-a-grid', 'Hard']],
},
{
  id: 'dig-from-both-sides', emoji: '⛏️', name: 'Dig from both sides', group: 'More than a place',
  signal: 'You know the start and the goal', lc: [752, 'Open the Lock', 'open-the-lock', 'Medium'],
  idea: ['Every ring of a BFS is much bigger than the last one. With 8 new states from each one, that’s 8, then 64, then 512. After 6 steps, you look at more than 200,000. But if you know the goal, there’s a better way: start **at both ends**.',
    'Two teams dig a tunnel, one from each side. Each of them only needs **half the depth**. And two small circles are far smaller than a big one: 3 steps from both sides are only about 1,000 states.',
    'In code, both sides are sets. In each round, let the **smaller set** grow by one step. If the two sets have something in common, the teams have met.'],
  node: 'One position of the lock, like 0000.', edge: 'Turn one wheel by one digit.', why: 'A shortest path has a middle, and both teams reach it.', cost: 'About 2 · b^(d/2) states instead of b^d, with b moves and d steps.',
  problem: 'A lock with four wheels shows 0000. One move turns one wheel by one, and 9 comes next to 0. Some positions are forbidden. How many moves to the target? Here: the target `0111`, with `0110` and `0101` forbidden.',
  trap: 'This works only if you can walk **backward**, too. Here a wheel turns in both directions, so it’s fine.',
  code: `def openLock(deadends, target):
    def turns(code):
        for i in range(4):
            for turn in 1, 9:
                digit = str((int(code[i]) + turn) % 10)
                yield code[:i] + digit + code[i+1:]
    seen = set(deadends)¤init
    if '0000' in seen:
        return -1
    near, far, steps = {'0000'}, {target}, 0¤init
    while near and far:
        if near & far:¤meet
            return steps¤meet
        if len(near) > len(far):
            near, far = far, near¤grow
        seen |= near
        near = {after for code in near¤grow
                for after in turns(code)} - seen¤grow
        steps += 1¤grow
    return -1`, jump: 'Next round ⏭',
  run(add) {
    const dead = ['0110', '0101'], T = '0111', turns = s => [0, 1, 2, 3].flatMap(i => [1, 9].map(d => s.slice(0, i) + (+s[i] + d) % 10 + s.slice(i + 1))); let A = ['0000'], B = [T], steps = 0, seen = new Set(dead), total = 2;
    const show = (S, hot = []) => { const L = [...S].sort((a, b) => hot.includes(b) - hot.includes(a)); return chips(L.slice(0, 8).map(s => [s, undefined, hot.includes(s) ? 'got' : ''])) + (L.length > 8 ? `<p class="lab">and ${L.length - 8} more</p>` : ''); };
    const view = hot => lab('The team from the start') + show(A, hot) + lab('The team from the goal') + show(B, hot) + facts({ 'Seen so far': total, Moves: steps || '0' });
    add('init', 'Two teams: one at **0000**, and one at **0111**.', view(), '');
    const grow = side => { const S = side ? B : A; S.forEach(s => seen.add(s)); const N = [...new Set(S.flatMap(turns))].filter(t => !seen.has(t)); if (side) B = N; else A = N; steps++; total += N.length; return N.length; };
    for (;;) { const hot = A.filter(s => B.includes(s)); if (hot.length) { add('meet', `Both teams have **${hot[0]}**. They’ve met! So ${steps} moves are enough. 🎉`, view(hot), '', { win: 1 }); return steps; }
      const side = B.length < A.length, was = side ? B.length : A.length, n = grow(side); add('grow', steps === 1 ? `Both teams have one position. The start team digs first: **${n}** new ones, by turning each wheel up or down.` : steps === 2 ? `The goal team is smaller now, so it’s their turn: **${n}** new ones, without the forbidden 0110 and 0101.` : `Nothing in common yet. The smaller team, with ${was} positions, digs again: **${n}** new ones.`, view(), '', { g: 1 }); }
  }, expect: 3,
  quiz: [['Each state has 10 neighbors, and the goal is 6 steps away. How many states does one team look at?', ['About 60 of them', 'About a million', 'About two thousand'], 1, 'One team: 10⁶. Two teams: only 10³ + 10³.'],
    ['Why does the **smaller** side grow?', ['It makes fewer new states', 'It’s closer to the goal', 'The other one has already finished'], 0, 'The cost of a round depends on the number of states you start from.']],
  practice: [[127, 'Word Ladder', 'word-ladder', 'Hard'], [433, 'Minimum Genetic Mutation', 'minimum-genetic-mutation', 'Medium'], [1091, 'Shortest Path in Binary Matrix', 'shortest-path-in-binary-matrix', 'Medium'], [773, 'Sliding Puzzle', 'sliding-puzzle', 'Hard']],
},
{
  id: 'the-bus-is-a-node', emoji: '🚌', name: 'The bus is a node, too', group: 'More than a place',
  signal: 'Members of a group all reach each other', lc: [815, 'Bus Routes', 'bus-routes', 'Hard'],
  idea: ['A bus line has 1,000 stops, and you can ride from each one to each other one. If you draw all these connections, you get about **500,000 edges** for a single bus. That’s too much.',
    'So don’t connect the stops with each other. Make the **bus itself** a node! From a stop, you get into a bus, and from the bus, you get out at any stop. Now it’s 1,000 edges, and not 500,000.',
    'And one more thing: once you’ve ridden a bus, all of its stops are visited. So **never get into the same bus twice**. That’s what makes the search fast.'],
  node: 'The stops and the buses.', edge: 'A stop and a bus that stops there.', why: 'A group with n members needs n edges to a center, and not n² between the members.', cost: 'O(total length of all routes).',
  problem: 'Each bus drives in a circle through its stops. How many buses do you have to take from the source to the target? Here: the routes `[1, 2, 4], [4, 5, 6], [2, 5]`, from stop 1 to stop 6.',
  trap: 'If the source is the target, the answer is **0**. You don’t need a bus to stay where you are.',
  code: `def numBusesToDestination(routes, source, target):
    if source == target:
        return 0
    buses = defaultdict(list)
    for bus, route in enumerate(routes):
        for stop in route:¤init
            buses[stop].append(bus)¤init

    ring, seen, used, rides = [source], {source}, set(), 0¤init
    while ring:
        rides += 1¤ride
        next_ring = []
        for stop in ring:
            for bus in buses[stop]:
                if bus in used:¤used
                    continue¤used
                used.add(bus)¤ride
                for next_stop in routes[bus]:
                    if next_stop == target:¤done
                        return rides¤done
                    if next_stop not in seen:
                        seen.add(next_stop)
                        next_ring.append(next_stop)¤ride
        ring = next_ring
    return -1`, jump: 'Next bus ⏭',
  run(add) {
    const R = { A: [1, 2, 4], B: [4, 5, 6], C: [2, 5] }, P = { A: [110, 24], 1: [40, 90], 2: [110, 90], 4: [205, 90], C: [110, 160], B: [205, 160], 5: [140, 230], 6: [225, 230] }, E = Object.entries(R).flatMap(([b, s]) => s.map(x => [b, x])), seen = new Set(['1']), used = new Set(); let ring = [1], rides = 0;
    const view = (bus, end) => net(P, E.map(([b, s]) => [b, s, b === bus ? 'hot' : used.has(b) ? '' : 'soft']), { h: 256, cls: n => `${'ABC'.includes(n) ? 'sq' : ''} ${n === '6' && end ? 'hit' : n === bus ? 'now' : used.has(n) || seen.has(n) ? 'a' : ''}` }) + facts({ Buses: rides || '0' });
    const m = () => panel('🚏', 'Stops where we can get in now', chips(ring.map(s => [s])));
    add('init', 'Squares are buses, and circles are stops. A line means: this bus stops here. We start at stop **1**.', view(), m());
    while (ring.length) { rides++; const nx = []; for (const s of ring) for (const [b, st] of Object.entries(R)) { if (!st.includes(s)) continue; if (used.has(b)) { add('used', `Stop ${s}, and bus **${b}** again. We’ve already ridden it, so it can’t show us anything new.`, view(), m()); continue; }
          used.add(b); const fresh = []; for (const x of st) { if (x === 6) { seen.add('6'); add('done', `Stop ${s}, and get into bus **${b}**. It goes to stop **6**, the goal! That’s **${rides}** buses. 🎉`, view(b, 1), m(), { win: 1 }); return rides; } if (!seen.has(String(x))) { seen.add(String(x)); nx.push(x); fresh.push(x); } }
          add('ride', `Stop ${s}, and get into bus **${b}**, as ride number ${rides}. ${fresh.length > 1 ? `The stops ${list(fresh)} are new.` : `Stop ${fresh[0]} is new.`}`, view(b), m(), { g: 1 }); } ring = nx; }
  }, expect: 2,
  quiz: [['20 words belong together if they have the same first letter. What’s the extra node?', ['Each word gets a copy of itself', 'The letter', 'The number of words'], 1, 'Every word is connected with its letter, and so with all the others, over two edges.'],
    ['In the graph with stops and buses, how long is a path with 3 buses?', ['3 edges', '4 edges', '6 edges'], 2, 'Get in and get out: 2 edges per bus. So divide by 2, or count only the buses, like in the code.']],
  practice: [[2101, 'Detonate the Maximum Bombs', 'detonate-the-maximum-bombs', 'Medium'], [952, 'Largest Component Size by Common Factor', 'largest-component-size-by-common-factor', 'Hard'], [433, 'Minimum Genetic Mutation', 'minimum-genetic-mutation', 'Medium'], [1971, 'Find if Path Exists in Graph', 'find-if-path-exists-in-graph', 'Easy']],
},
{
  id: 'use-the-shortcut-once', emoji: '🐇', name: 'Use the shortcut once', group: 'More than a place',
  signal: 'You can jump between equal values', lc: [1345, 'Jump Game IV', 'jump-game-iv', 'Hard'],
  idea: ['You can step to the left, to the right, or jump to **any place with the same number**. If the array has 50,000 sevens, each of them has 49,999 jumps. Together, that’s more than a billion. A normal BFS is far too slow.',
    'But look closely: when you reach the **first** seven, all the other sevens go into the queue. From then on, no other seven can find anything new with a jump. All of their jumps are wasted time.',
    'So use the group once, and then **delete it**. The dictionary entry is taken out with `pop`. This one word turns O(n²) into O(n), and you’ll need it in many problems with big groups.'],
  node: 'A place in the array.', edge: 'One step left or right, or a jump to an equal number.', why: 'After the first jump, everybody in the group has already been reached.', cost: 'O(n): each group is used once, and each place is visited once.',
  problem: 'Go from the first place to the last one. In each move, go one step left or right, or jump to an equal number. How many moves do you need? Here: `[5, 2, 2, 8, 2, 5, 4, 8]`.',
  trap: 'Without deleting, the answer is still right. But the program is **too slow**, and that’s hard to see in small tests.',
  code: `def minJumps(arr):
    same = defaultdict(list)
    for i, value in enumerate(arr):¤init
        same[value].append(i)¤init
    ring, seen, moves = [0], {0}, 0¤init
    while True:
        next_ring = []
        for i in ring:
            if i == len(arr) - 1:¤done
                return moves¤done
            jumps = same.pop(arr[i], [])¤pop
            for j in jumps + [i - 1, i + 1]:¤go
                if 0 <= j < len(arr) and j not in seen:
                    seen.add(j)¤go
                    next_ring.append(j)¤go
        ring = next_ring
        moves += 1`, jump: 'Next place ⏭',
  run(add) {
    const A = [5, 2, 2, 8, 2, 5, 4, 8], same = {}, D = { 0: 0 }; A.forEach((x, i) => (same[x] ||= []).push(i)); let ring = [0], d = 0;
    const view = (i, end) => row(A, { label: 'The array, with the moves below', max: 44, cls: k => k === i ? end ? 'hit' : 'now' : D[k] !== undefined ? 'a' : '', names: A.map((_, k) => D[k] === undefined ? '&nbsp;' : `<b>${D[k]}</b>`) }) + facts({ Moves: d || '0' });
    const m = () => panel('🐇', 'Groups that we haven’t used yet', chips(Object.entries(same).map(([k, v]) => [k, v.join(' ')]), 'All used'));
    add('init', 'Group the places by their number. We start at place 0.', view(-1), m());
    for (;;) { const nx = []; for (const i of ring) { if (i === 7) { add('done', `The last place, after **${d}** moves. Every group was used once at most. 🎉`, view(i, 1), m(), { win: 1 }); return d; }
        const x = A[i], J = same[x]; delete same[x]; const f = [...new Set([...J || [], i - 1, i + 1])].filter(j => j >= 0 && j < 8 && D[j] === undefined); f.forEach(j => { D[j] = d + 1; nx.push(j); });
        add(J ? 'pop' : 'go', J ? `Place ${i} has ${x === 8 ? 'an' : 'a'} **${x}**. Take the whole group ${x} out of the dictionary, and also look left and right. New: ${f.length ? `**${f.join(', ')}**` : 'nothing'}.` : `Place ${i} is another ${x}, but its group is **gone**. So only look left and right. New: ${f.length ? `**${f.join(', ')}**` : 'nothing'}.`, view(i), m(), { g: 1 }); } ring = nx; d++; }
  }, expect: 3,
  quiz: [['The array has 50,000 equal numbers. How often does the code go through that group?', ['50,000 times', 'Once', 'Never'], 1, 'The first one takes it out. After that, `pop` returns an empty list.'],
    ['Which other lesson uses the same idea?', ['Give every island a name', 'Free rides first', 'The bus is a node, too'], 2, 'There, each bus is ridden only once. A group of equal numbers is a bus, too!']],
  practice: [[1654, 'Minimum Jumps to Reach Home', 'minimum-jumps-to-reach-home', 'Medium'], [1306, 'Jump Game III', 'jump-game-iii', 'Medium'], [1871, 'Jump Game VII', 'jump-game-vii', 'Medium'], [45, 'Jump Game II', 'jump-game-ii', 'Medium']],
},
// ------------------------------------------------------------------ order
{
  id: 'walk-the-arrows-backward', emoji: '🔄', name: 'Walk the arrows backward', group: 'Follow the arrows',
  signal: 'Which nodes always come to an end?', lc: [802, 'Find Eventual Safe States', 'find-eventual-safe-states', 'Medium'],
  idea: ['A node is safe if **every** path from it comes to an end. If you walk forward, you have to try all the paths, and take care that you don’t run in circles. That’s possible, but easy to get wrong.',
    'Turn it around! Who’s safe for sure? The nodes without any arrow going out: there, everything ends. And who’s next? A node whose arrows **all** lead to safe nodes.',
    'So begin at the ends, and walk the arrows backward. Each node counts how many of its arrows aren’t safe yet. When that number gets to 0, the node is safe as well. Whoever is in a cycle, or leads into one, never gets to 0. You don’t even have to **look for** the cycles.'],
  node: 'As given in the problem.', edge: 'All arrows turned around.', why: 'It’s the normal topological sort, only from the other end.', cost: 'O(nodes + arrows), plus sorting the answer.',
  problem: '`graph[i]` says where the arrows from i lead. Return all the nodes from which every path ends. Here: `[[1, 2], [2, 3], [5], [0], [5], []]`.',
  trap: 'Count the arrows that go **out**, and not the ones that come in. You’re walking backward, so the roles are swapped.',
  code: `def eventualSafeNodes(graph):
    comes_from = [[] for _ in graph]
    exits_left = [len(targets) for targets in graph]¤init
    for node, targets in enumerate(graph):
        for target in targets:¤init
            comes_from[target].append(node)¤init
    safe = [node for node, exits in enumerate(exits_left)¤ends
            if exits == 0]¤ends
    for target in safe:  # the list grows while we walk
        for node in comes_from[target]:
            exits_left[node] -= 1¤less
            if exits_left[node] == 0:¤less
                safe.append(node)¤less
    return sorted(safe)¤done`, jump: 'Next safe node ⏭',
  run(add) {
    const G = [[1, 2], [2, 3], [5], [0], [5], []], P = { 0: [32, 115], 1: [130, 85], 2: [222, 135], 3: [70, 30], 4: [110, 205], 5: [215, 215] }, E = G.flatMap((o, a) => o.map(b => [a, b])), left = G.map(o => o.length), safe = [];
    const view = (cur, end) => net(P, E.map(([a, b]) => [a, b, b === cur ? 'hot' : safe.includes(b) ? 'good' : end ? 'bad' : '']), { h: 250, dir: 1, cls: n => +n === cur ? 'now' : safe.includes(+n) ? 'hit' : end ? 'bad' : '', sub: n => `${left[n]} left` }) + (end ? facts({ Safe: [...safe].sort().join(', ') }) : '');
    const m = () => panel('🔄', 'Safe nodes, in the order in which we found them', chips(safe.map(s => [s])));
    add('init', 'Below each node: how many of its arrows don’t lead to a safe node **yet**.', view(), m());
    left.forEach((k, i) => { if (!k) safe.push(i); }); add('ends', 'Node **5** has no arrow going out. Every path ends there, so it’s safe.', view(), m(), { g: 1 });
    for (const b of safe) { const from = E.filter(e => e[1] === b).map(e => e[0]), won = []; from.forEach(a => { if (!--left[a]) { won.push(a); safe.push(a); } }); const rest = from.filter(a => left[a]); add('less', from.length ? `Who has an arrow to **${b}**? ${list(from).replace(/^./, h => h.toUpperCase())}. ${won.length ? `${list(won.map(x => `**${x}**`))} ${won.length > 1 ? 'have' : 'has'} no other arrow left: **safe**.` : ''}${rest.length ? `But ${list(rest)} still ${rest.length > 1 ? 'have' : 'has'} another one, so not yet.` : ''}` : `Nobody has an arrow to **${b}**. Nothing to do.`, view(b), m(), { g: 1 }); }
    const r = [...safe].sort((a, b) => a - b); add('done', `Safe: **${r.join(', ')}**. The nodes 0, 1 and 3 run in a circle, and we never had to look for it. 🎉`, view(undefined, 1), m(), { win: 1 });
    return r;
  }, expect: [2, 4, 5],
  quiz: [['For each city, you want to know if it can reach the sea. How do you search?', ['From each city, until you find the sea', 'From the sea, against the arrows', 'From the city with the most roads'], 1, 'One backward search from the goal answers the question for all cities at once.'],
    ['A node has one arrow to a safe node, and one into a cycle. Is it safe?', ['No, its count never gets to 0', 'Yes, one safe arrow is enough', 'Only if the cycle is short'], 0, 'All paths must end, and one of them doesn’t.']],
  practice: [[207, 'Course Schedule', 'course-schedule', 'Medium'], [417, 'Pacific Atlantic Water Flow', 'pacific-atlantic-water-flow', 'Medium'], [1466, 'Reorder Routes to Make All Paths Lead to the City Zero', 'reorder-routes-to-make-all-paths-lead-to-the-city-zero', 'Medium'], [2115, 'Find All Possible Recipes from Given Supplies', 'find-all-possible-recipes-from-given-supplies', 'Medium']],
},
{
  id: 'the-last-one-decides', emoji: '⏰', name: 'The last one decides', group: 'Follow the arrows',
  signal: 'Jobs that need time, and need each other', lc: [2050, 'Parallel Courses III', 'parallel-courses-iii', 'Hard'],
  idea: ['A topological sort tells you in which **order** things can happen. But often you want to know more: when is everything finished, if you can do many things at the same time?',
    'A job can’t start before **all** of its earlier jobs are done. So the slowest one decides. Give each job a start time, and whenever an earlier job is finished, push the start time back if you have to: `max`.',
    'The best part: when a job leaves the queue, all of its earlier jobs have already been there. So its start time is **final**. That’s why you can calculate nearly anything along a topological order: longest paths, numbers of ways, or best values.'],
  node: 'A course, with its length.', edge: 'Must be finished before.', why: 'In topological order, everything that you depend on is already calculated.', cost: 'O(courses + relations).',
  problem: 'Each course takes `time[i]` months, and you can take as many as you like at the same time. When are you finished? Here: 1 → 3, 2 → 3, 2 → 4 and 3 → 4, with the times `[3, 2, 4, 1]`.',
  trap: 'It’s not the course with the most arrows that decides, but the **longest way** in months.',
  code: `def minimumTime(n, relations, time):
    followers = [[] for _ in range(n + 1)]
    waiting = [0] * (n + 1)
    for before, after in relations:
        followers[before].append(after)¤init
        waiting[after] += 1¤init
    start = [0] * (n + 1)
    ready = [course for course in range(1, n + 1)¤ready
             if waiting[course] == 0]¤ready
    months = 0
    for course in ready:  # the list grows while we walk
        finish = start[course] + time[course - 1]¤take
        months = max(months, finish)¤take
        for follower in followers[course]:
            start[follower] = max(start[follower], finish)¤push
            waiting[follower] -= 1¤push
            if waiting[follower] == 0:¤push
                ready.append(follower)¤push
    return months¤done`, jump: 'Next course ⏭',
  run(add) {
    const T = [0, 3, 2, 4, 1], E = [[1, 3], [2, 3], [2, 4], [3, 4]], P = { 1: [40, 30], 2: [40, 108], 3: [132, 58], 4: [224, 118] }, wait = [0, 0, 0, 2, 2], start = [0, 0, 0, 0, 0], done = {}; const ready = []; let best = 0;
    const view = cur => net(P, E.map(([a, b]) => [a, b, a === cur ? 'hot' : done[a] ? 'good' : '']), { h: 165, dir: 1, cls: n => +n === cur ? 'now' : done[n] ? 'a' : '', sub: n => `${T[n]} month${T[n] > 1 ? 's' : ''}` }) + row(range(1, 8), { label: 'The months', max: 34, cls: () => 'slim', bars: Object.keys(done).map(i => [start[i], done[i] - 1, +i === cur ? 'hit' : 'a', `${i}`]), room: 3 }) + facts({ Months: best || '0' });
    const m = () => panel('⏰', 'Can’t start before month', chips([1, 2, 3, 4].filter(i => !done[i]).map(i => [i, start[i] + 1]), 'All done'));
    add('init', 'Four courses. An arrow means: this one must be finished first.', view(), m()); ready.push(1, 2); add('ready', 'The courses **1** and **2** don’t wait for anybody. They start at the same time.', view(), m(), { g: 1 });
    for (const i of ready) { done[i] = start[i] + T[i]; best = Math.max(best, done[i]); add('take', `Course **${i}** starts right after month ${start[i]}, and takes ${T[i]}. So it ends in month **${done[i]}**.`.replace('right after month 0', 'at the beginning'), view(i), m(), { g: 1 });
      const K = E.filter(e => e[0] === i).map(e => e[1]); if (!K.length) continue; const say = K.map(j => { const o = start[j]; start[j] = Math.max(o, done[i]); const r = !--wait[j]; if (r) ready.push(j); return `Course ${j} ${start[j] > o ? `has to wait until month **${done[i]}** is over` : `already waits for month ${o}, so nothing changes`}${r ? ', and then it’s **ready**' : ''}.`; }); add('push', say.join(' '), view(i), m()); }
    add('done', `Everything is finished after **${best}** months. All courses one after the other would take 10. 🎉`, view(), m(), { win: 1 });
    return best;
  }, expect: 8,
  quiz: [['You want to know in how many ways you can get from A to B in a graph without cycles. What do you do in topological order?', ['Add the numbers of all nodes before', 'Take the largest number of the nodes before', 'Count the arrows on the shortest path'], 0, 'Only one word changes: a sum, and not a maximum.'],
    ['Course 1 gets one month longer. Is the end always one month later?', ['Yes, always', 'No, nothing ever changes', 'Only if it’s on the longest way'], 2, 'That way is called the critical path. All the others have some time to spare.']],
  practice: [[210, 'Course Schedule II', 'course-schedule-ii', 'Medium'], [1857, 'Largest Color Value in a Directed Graph', 'largest-color-value-in-a-directed-graph', 'Hard'], [2192, 'All Ancestors of a Node in a Directed Acyclic Graph', 'all-ancestors-of-a-node-in-a-directed-acyclic-graph', 'Medium'], [1136, 'Parallel Courses', 'parallel-courses', 'Medium', 1]],
},
{
  id: 'sort-the-boxes-too', emoji: '📦', name: 'Sort the boxes, too', group: 'Follow the arrows',
  signal: 'An order, but groups must stay together', lc: [1203, 'Sort Items by Groups Respecting Dependencies', 'sort-items-by-groups-respecting-dependencies', 'Hard'],
  idea: ['Some things must come before others, and that’s a normal topological sort. But now there’s a second rule: things in the **same box** must stand next to each other. A single sort mixes the boxes.',
    'So sort twice. If a thing in box A must come before a thing in box B, then the **whole box** A must come before B. That gives you arrows between the boxes, and you can sort those as well.',
    'At the end, put them together: take the boxes in their order, and inside each box, the things in **their** order. It’s the same function, called twice, with different arrows.'],
  node: 'First the things, and then the boxes.', edge: 'Must come before. Between boxes, only if the boxes are different.', why: 'The order of the things is still right if you look at only one box.', cost: 'O(things + boxes + arrows).',
  problem: 'Sort the items so that all rules are kept, and each group stays together. Here: 0 and 2 are in one box, 1 and 3 in another one, and 4 has no box. The rules: 4 → 2, 0 → 3 and 1 → 3.',
  trap: 'Things without a box must **not** share one. Give each of them its own new box.',
  code: `def sortItems(n, m, group, beforeItems):
    def order(size, pairs):
        followers = [[] for _ in range(size)]
        waiting = [0] * size
        for before, after in pairs:
            followers[before].append(after)
            waiting[after] += 1
        result = [node for node in range(size) if waiting[node] == 0]
        for node in result:
            for follower in followers[node]:
                waiting[follower] -= 1
                if waiting[follower] == 0:
                    result.append(follower)
        return result if len(result) == size else []

    group = group[:]
    for item in range(n):
        if group[item] < 0:¤own
            group[item], m = m, m + 1¤own
    pairs = [(before, after) for after in range(n)¤rules
             for before in beforeItems[after]]¤rules
    items = order(n, pairs)¤items
    boxes = order(m, {(group[before], group[after])¤lift
                      for before, after in pairs¤boxes
                      if group[before] != group[after]})¤boxes
    if not items or not boxes:
        return []

    inside = defaultdict(list)
    for item in items:¤fill
        inside[group[item]].append(item)¤fill
    return [item for box in boxes for item in inside[box]]¤done`, jump: 'Next sort ⏭',
  run(add) {
    const P = { 4: [35, 95], 0: [128, 50], 2: [128, 140], 1: [225, 140], 3: [225, 50] }, E = [[4, 2], [0, 3], [1, 3]], g = { 0: 0, 2: 0, 1: 1, 3: 1, 4: 2 }, C = ['a', 'nb', 'hit'], B = [[100, 6, 56, 178, 'box 0'], [197, 6, 56, 178, 'box 1'], [7, 51, 56, 88, 'box 2']]; let two = 0, up = 0;
    const view = end => net(P, E.map(([a, b]) => [a, b, up && g[a] !== g[b] ? 'hot' : '']), { h: 192, dir: 1, boxes: B.slice(0, two ? 3 : 2), cls: n => C[g[n]] === 'hit' && !two ? '' : C[g[n]] }) + (end ? row([4, 0, 2, 1, 3], { label: 'The result', max: 44, cls: i => C[[2, 0, 0, 1, 1][i]] }) : '');
    const L = [[], [], []], m = () => panel('1️⃣', 'The things in order', chips(L[0])) + panel('2️⃣', 'The boxes in order', chips(L[1])) + panel('📦', 'What’s inside, in the order of the first sort', chips(L[2])); add('rules', 'Five things, two boxes, and three arrows. Item 4 stands alone.', view(), m()); two = 1; add('own', 'Give item 4 **its own box**, number 2. Now everybody has one.', view(), m());
    L[0] = [0, 1, 4, 3, 2].map(x => [x]); add('items', 'First sort: only the things. We get 0, 1, 4, 3, 2. All arrows are kept, but the **boxes are mixed up**.', view(), m(), { g: 1 });
    up = 1; add('lift', '4 comes before 2, so box 2 comes before box 0. And 0 comes before 3, so box 0 comes before box 1. The arrow from 1 to 3 stays **inside** a box, so it doesn’t count here.', view(), m());
    L[1] = [['box 2'], ['box 0'], ['box 1']]; add('boxes', 'Second sort: the **boxes**. The order is 2, 0, 1.', view(), m(), { g: 1 });
    L[2] = [['box 0', '0 2'], ['box 1', '1 3'], ['box 2', '4']]; add('fill', 'Walk through the first order, and put each thing into its box. So each box is sorted, too.', view(), m(), { g: 1 });
    add('done', 'Empty the boxes one after the other: **4, 0, 2, 1, 3**. 🎉', view(1) + facts({ Order: '4, 0, 2, 1, 3' }), m(), { win: 1 });
    return [4, 0, 2, 1, 3];
  }, expect: [4, 0, 2, 1, 3],
  quiz: [['The arrows are 0 → 1 and 1 → 2, and items 0 and 2 are in the same box, without 1. Is there a solution?', ['Yes, 0, 2, 1', 'Yes, if 1 gets its own box', 'No'], 2, 'The boxes would have to stand before each other. That’s a cycle between boxes, even though the things have none.'],
    ['Why is a **set** used for the arrows between the boxes?', ['The same arrow would come up many times', 'The order of the boxes must be random', 'A list can’t hold pairs of numbers'], 0, 'Here it’s only faster. But if you count the arrows somewhere else, doubles must be handled the same way on both sides.']],
  practice: [[210, 'Course Schedule II', 'course-schedule-ii', 'Medium'], [1462, 'Course Schedule IV', 'course-schedule-iv', 'Medium'], [2115, 'Find All Possible Recipes from Given Supplies', 'find-all-possible-recipes-from-given-supplies', 'Medium'], [269, 'Alien Dictionary', 'alien-dictionary', 'Hard', 1]],
},
{
  id: 'what-lies-on-top', emoji: '🖼️', name: 'What lies on top?', group: 'Follow the arrows',
  signal: 'Find the order in which it was made', lc: [1591, 'Strange Printer II', 'strange-printer-ii', 'Hard'],
  idea: ['Nobody gives you a graph here. You only see a picture, painted with colored rectangles, one on top of the other. Was it possible to paint it with each color **used once**? The graph is hidden, and you have to draw it yourself.',
    'Every color is a rectangle that reaches at least from its first to its last cell, in both directions. If there’s **another color inside** of this frame, it must have been painted later. So that’s an arrow: this one lies on top of that one.',
    'Then do what you’d do with a pile of paper: take away what lies **on top**, and look again. If you get to the table, everything was fine. If every sheet has something on top of it, there’s a cycle, and it’s impossible.'],
  node: 'A color.', edge: 'Lies on top of.', why: 'An order exists exactly if the arrows have no cycle.', cost: 'O(colors · cells), and that’s small here.',
  problem: 'Each color is painted at most once, as one full rectangle. Can this picture be made? Here: a 4 × 4 picture with four colors.',
  trap: 'You see only what’s **left** of a rectangle. So use its frame, from the smallest to the largest row and column.',
  code: `def isPrintable(targetGrid):
    frame = {}
    for row, line in enumerate(targetGrid):
        for col, color in enumerate(line):
            top, left, bottom, right = frame.get(
                color, (row, col, row, col))
            frame[color] = (min(top, row), min(left, col),¤frame
                            max(bottom, row), max(right, col))¤frame
    above = {}
    for color, (top, left, bottom, right) in frame.items():
        inside = {targetGrid[row][col]¤above
                  for row in range(top, bottom + 1)¤above
                  for col in range(left, right + 1)}¤above
        above[color] = inside - {color}¤above

    while above:
        on_top = [color for color in above¤take
                  if not above[color]]¤take
        if not on_top:
            return False
        for color in on_top:¤take
            del above[color]¤take
        for rest in above.values():
            rest.difference_update(on_top)¤take
    return True¤done`, jump: 'Next layer ⏭',
  run(add) {
    const G = [[1, 1, 2, 2], [1, 3, 3, 2], [4, 3, 3, 2], [4, 4, 1, 1]], C = { 1: 'a', 2: 'nb', 3: 'hit', 4: 'now' }, F = {}, above = {}; let gone = new Set();
    G.forEach((l, r) => l.forEach((v, c) => { const [t, x, b, e] = F[v] || [r, c, r, c]; F[v] = [Math.min(t, r), Math.min(x, c), Math.max(b, r), Math.max(e, c)]; }));
    const P = { 1: [35, 60], 2: [135, 30], 4: [135, 95], 3: [230, 60] }, E = () => Object.entries(above).flatMap(([v, S]) => [...S].map(u => [u, v]));
    const view = f => grid(G.map(l => l.map(v => gone.has(v) ? '' : v)), (r, c) => { const v = G[r][c], [t, x, b, e] = F[f] || [9, 9, 0, 0]; return `${gone.has(v) ? 'ghost' : C[v]} ${r >= t && r <= b && c >= x && c <= e ? 'ring' : ''}`; }, 44) + (Object.keys(above).length ? lab('An arrow means: lies on top of') + net(Object.fromEntries(Object.entries(P).filter(([k]) => above[k] || gone.has(+k))), E().filter(([a, b]) => above[a] && above[b]).map(([a, b]) => [a, b, String(b) === String(f) ? 'hot' : '']), { h: 125, dir: 1, cls: n => gone.has(+n) ? 'off' : C[n] }) : '');
    add('frame', 'The picture. In which order were the four rectangles painted?', view(), '');
    for (const v of [1, 2, 3, 4]) { const [t, x, b, e] = F[v], S = new Set(); for (let r = t; r <= b; r++) for (let c = x; c <= e; c++) if (G[r][c] !== v) S.add(G[r][c]); above[v] = S; add('above', `The frame of color **${v}**, in red. ${S.size ? `Inside, there${S.size > 1 ? ' are' : '’s'} also ${list([...S].sort().map(u => `**${u}**`))}. So ${S.size > 1 ? 'they lie' : 'it lies'} on top.` : 'There’s nothing else inside, so nothing lies on it.'}`, view(v), '', { g: v === 1 }); }
    while (gone.size < 4) { const f = Object.keys(above).filter(v => !gone.has(+v) && !above[v].size); f.forEach(v => gone.add(+v)); Object.values(above).forEach(S => f.forEach(v => S.delete(+v))); add('take', `Nothing lies on ${list(f.map(v => `**${v}**`))}. Take ${f.length > 1 ? 'them' : 'it'} away.`, view(), '', { g: 1 }); }
    add('done', 'We got down to the table, so the answer is **True**. It was painted the other way around: 1 first, and 3 last. 🎉', view() + facts({ 'Can be painted': 'yes' }), '', { win: 1 });
    return true;
  }, expect: true,
  quiz: [['The picture is `[1, 2, 1, 2]` in one row. Can it be painted?', ['No, each one would lie on the other', 'Yes, first the 1, and then the 2', 'Yes, with two brushes at the same time'], 0, 'The frame of 1 has a 2 in it, and the frame of 2 has a 1 in it. That’s a cycle.'],
    ['You get a list of sorted words in an unknown alphabet. What are the arrows?', ['Between two words that start with the same letter', 'Between the first letters that differ in two neighbors', 'Between all the letters of the longest word'], 1, 'That’s the Alien Dictionary. Again, you have to find the graph before you can sort it.']],
  practice: [[269, 'Alien Dictionary', 'alien-dictionary', 'Hard', 1], [444, 'Sequence Reconstruction', 'sequence-reconstruction', 'Medium', 1], [2115, 'Find All Possible Recipes from Given Supplies', 'find-all-possible-recipes-from-given-supplies', 'Medium'], [207, 'Course Schedule', 'course-schedule', 'Medium']],
},
{
  id: 'leave-a-timestamp', emoji: '🕰️', name: 'Leave a timestamp', group: 'Follow the arrows',
  signal: 'Each node has only one arrow going out', lc: [2360, 'Longest Cycle in a Graph', 'longest-cycle-in-a-graph', 'Hard'],
  idea: ['If every node has **at most one arrow**, a graph is much simpler. You can’t choose where to go. So you walk until the way ends, or until you come to a place where you’ve been before.',
    'But “been before” can mean two things. Did you come by on **this walk**? Then it’s a cycle. Or on an earlier one? Then you only ran into an old path, and there’s nothing new here.',
    'One clock answers both questions. It never stops, and each node gets the **time** when you were there. If the time is from this walk, then now minus that time is the **length of the cycle**. No sets, and no second walk.'],
  node: 'As given in the problem.', edge: 'At most one arrow for each node.', why: 'The clock goes up by 1 for each new node, so the difference is the number of nodes in between.', cost: 'O(n), because each node gets its time only once.',
  problem: '`edges[i]` is where the arrow from i leads, or −1. How long is the longest cycle? Here: `[1, 2, 3, 1, 5, 4, 2]`.',
  trap: 'Remember when **this walk** started. Without that, you’d take an old path for a cycle.',
  code: `def longestCycle(edges):
    time = [0] * len(edges)
    clock, best = 1, -1¤init
    for node in range(len(edges)):
        began = clock¤stamp
        while node >= 0 and time[node] == 0:
            time[node] = clock¤stamp
            clock += 1¤stamp
            node = edges[node]¤stamp
        if node >= 0 and time[node] >= began:¤check
            best = max(best, clock - time[node])¤cycle
    return best¤done`, jump: 'Next walk ⏭',
  run(add) {
    const A = [1, 2, 3, 1, 5, 4, 2], P = { 0: [28, 50], 1: [98, 50], 2: [176, 50], 3: [137, 122], 6: [240, 50], 4: [80, 195], 5: [190, 195] }, t = A.map(() => 0); let clock = 1, best = -1, began = 1;
    const view = (cur, c, hot = []) => net(P, A.map((b, a) => [a, b, hot.includes(a) ? 'hot' : t[a] ? 'good' : '', undefined, a === 4 || a === 5 ? 16 : 0]), { h: 240, dir: 1, cls: n => +n === cur ? c || 'now' : hot.includes(+n) ? 'hit' : t[n] >= began ? 'a' : t[n] ? 'dim' : '', sub: n => t[n] ? `time ${t[n]}` : '' }) + facts({ Clock: clock, Longest: num(best) });
    add('init', 'Every node has one arrow. The clock starts at 1.', view(), '');
    for (let s = 0; s < 7; s++) { began = clock; let n = s; if (t[s]) { add('check', `Start at ${s}? It has the time ${t[s]}, and that’s from an older walk. **Nothing to do.**`, view(s, 'bad'), ''); continue; }
      const w = []; while (!t[n]) { t[n] = clock++; w.push(n); n = A[n]; } add('stamp', `A new walk begins at **${s}**, with the time ${began}. ${w.length > 1 ? `It goes on to ${list(w.slice(1))}, always with the next time.` : 'Only this one gets a time.'}`, view(w.at(-1)), '', { g: 1 });
      if (t[n] >= began) { const L = clock - t[n], cyc = w.slice(w.indexOf(n)), rec = L > best; best = Math.max(best, L); add('cycle', `Back at **${n}**, with the time ${t[n]}, from **this** walk. So it’s a cycle: ${clock} − ${t[n]} = **${L}** nodes.${rec ? '' : ` Not longer than ${best}.`}`, view(n, 'hit', cyc), '', { g: 1 }); }
      else add('check', `Now we’re at **${n}**, with the time ${t[n]}. But this walk only began at ${began}. So it’s an **old path**, and no new cycle.`, view(n, 'bad'), '', { g: 1 }); }
    add('done', `The longest cycle has **${best}** nodes. 🎉`, view().replace(/<span>Clock.*?<\/span>/, ''), '', { win: 1 });
    return best;
  }, expect: 3,
  quiz: [['Seven nodes, and each has exactly one arrow. How many cycles are there at least?', ['None', 'One', 'Two'], 1, 'You can always walk on, and there are only seven nodes. So at some point, you must come back.'],
    ['The clock shows 12, and you come back to a node with the time 5. The walk began at 3. How long is the cycle?', ['9', '5', '7'], 2, '12 − 5 = 7. The nodes with the times 3 and 4 were only the way to the cycle.']],
  practice: [[457, 'Circular Array Loop', 'circular-array-loop', 'Medium'], [565, 'Array Nesting', 'array-nesting', 'Medium'], [142, 'Linked List Cycle II', 'linked-list-cycle-ii', 'Medium'], [2876, 'Count Visited Nodes in a Directed Graph', 'count-visited-nodes-in-a-directed-graph', 'Hard']],
},
{
  id: 'the-round-table', emoji: '🍽️', name: 'The round table', group: 'Follow the arrows',
  signal: 'Everybody wants to sit next to somebody', lc: [2127, 'Maximum Employees to Be Invited to a Meeting', 'maximum-employees-to-be-invited-to-a-meeting', 'Hard'],
  idea: ['Everybody has one favorite person, so again each node has one arrow. Such a graph always looks the same: a few **cycles**, and paths that lead into them, like **tails**. As soon as you see this picture, you can think about it calmly.',
    'Who can sit at the round table? A cycle can take all the seats, but then nobody else fits in: everybody already has a neighbor they like, and one on the other side who likes them. So for long cycles, it’s only **the cycle itself**.',
    'A cycle of two is special. The two sit next to each other, and on both sides, there’s an **open seat**. So the longest tail can sit down on the left, and on the right, too. And several such rows fit at the same table. Then compare: the longest cycle, or all the pairs with their tails together.'],
  node: 'A person.', edge: 'One arrow to the favorite person.', why: 'Take off the tails first, like in a topological sort. Only the cycles are left.', cost: 'O(n).',
  problem: 'Each person comes only if they can sit next to their favorite. How many can you invite to one round table? Here: `[1, 0, 0, 2, 1, 6, 7, 5]`.',
  trap: 'Pairs with their tails are **added up**. But of the long cycles, only one can sit at the table.',
  code: `def maximumInvitations(favorite):
    n = len(favorite)
    fans, tail = [0] * n, [1] * n¤init
    for liked in favorite:¤init
        fans[liked] += 1¤init
    ready = [person for person in range(n)¤ends
             if fans[person] == 0]¤ends
    for person in ready:  # the list grows while we walk
        liked = favorite[person]
        tail[liked] = max(tail[liked], tail[person] + 1)¤peel
        fans[liked] -= 1¤peel
        if fans[liked] == 0:¤peel
            ready.append(liked)¤peel

    ring = pairs = 0
    for person in range(n):
        size, current = 0, person
        while fans[current]:  # walk around the cycle once
            fans[current] = 0¤walk
            size += 1¤walk
            current = favorite[current]¤walk
        if size == 2:¤pair
            pairs += tail[person] + tail[favorite[person]]¤pair
        else:¤ring
            ring = max(ring, size)¤ring
    return max(ring, pairs)¤done`, jump: 'Next idea ⏭',
  run(add) {
    const A = [1, 0, 0, 2, 1, 6, 7, 5], P = { 3: [45, 28], 2: [45, 108], 0: [118, 108], 1: [200, 108], 4: [200, 28], 5: [80, 180], 6: [180, 180], 7: [130, 238] }, tail = A.map(() => 1), fans = A.map((_, i) => A.filter(x => x === i).length), off = new Set(), C = {}; let ring = 0, pairs = 0;
    const view = (cur, hot = []) => net(P, A.map((b, a) => [a, b, hot.includes(a) ? 'hot' : off.has(a) ? 'soft' : '', undefined, a < 2 ? 14 : 0]), { h: 262, dir: 1, cls: n => +n === cur ? 'now' : C[n] || (off.has(+n) ? 'dim' : ''), sub: n => +n < 5 ? `tail ${tail[n]}` : '' }) + facts({ 'Longest cycle': ring || '–', 'Pairs with tails': pairs || '–' });
    add('init', 'Eight people, each with an arrow to their favorite. The tail of everybody starts with 1: only themselves.', view(), '');
    const ready = A.map((_, i) => i).filter(i => !fans[i]); add('ends', `Nobody likes ${list(ready.map(i => `**${i}**`))} best. So that’s where the tails begin.`, view(), '', { g: 1 });
    for (const i of ready) { const f = A[i]; tail[f] = Math.max(tail[f], tail[i] + 1); off.add(i); const r = !--fans[f]; if (r) ready.push(f); add('peel', `Take off **${i}**. The tail at ${f} is now **${tail[f]}** long, counting ${f}.${r ? ` Nobody else points at ${f}, so it’s next.` : ''}`, view(f, [i]), ''); }
    add('walk', 'All tails are off. What’s left are only **cycles**: one with two people, and one with three.', view(), '', { g: 1 });
    pairs = tail[0] + tail[1]; [0, 1, 2, 3, 4].forEach(i => C[i] = 'a'); add('pair', `The pair **0 and 1**: the tails can sit down on both sides. ${tail[0]} + ${tail[1]} = **${pairs}** people in a row: 3, 2, 0, 1, 4.`, view(undefined, [0, 1]), '', { g: 1 });
    ring = 3; [5, 6, 7].forEach(i => C[i] = 'nb'); add('ring', 'The cycle **5, 6, 7** can only sit alone, with all three of them.', view(undefined, [5, 6, 7]), '', { g: 1 });
    const best = Math.max(ring, pairs); [0, 1, 2, 3, 4].forEach(i => C[i] = 'hit'); add('done', `The larger one wins: **${best}** guests. 🎉`, view().replace(/<div class="facts">.*?<\/div>/, facts({ Guests: best })), '', { win: 1 });
    return best;
  }, expect: 5,
  quiz: [['There are three pairs without any tails, and one cycle of five. How many can come?', ['5', '6', '11'], 1, 'The three pairs sit at the same table: 2 + 2 + 2 = 6. That’s more than the cycle of 5.'],
    ['Why can’t a tail sit down next to a cycle of three?', ['All seats next to the favorite are taken', 'The table has only as many seats as the cycle', 'Tails are always longer than the cycle'], 0, 'In a cycle, everybody has both neighbors from the cycle. Only a pair leaves a seat open.']],
  practice: [[2360, 'Longest Cycle in a Graph', 'longest-cycle-in-a-graph', 'Hard'], [2876, 'Count Visited Nodes in a Directed Graph', 'count-visited-nodes-in-a-directed-graph', 'Hard'], [684, 'Redundant Connection', 'redundant-connection', 'Medium'], [457, 'Circular Array Loop', 'circular-array-loop', 'Medium']],
},
// ------------------------------------------------------------------ groups
{
  id: 'carry-the-ratio', emoji: '⚖️', name: 'Carry the ratio', group: 'Who belongs together?',
  signal: 'a is 2 times b, and b is 3 times c', lc: [399, 'Evaluate Division', 'evaluate-division', 'Medium'],
  idea: ['Union-find answers one question: do these two belong together? But you can teach it more. Here you know that a is **2 times** b, and want to find out how a and d are related, over several corners.',
    'In union-find, everybody points to a parent. Write a number on this arrow: **how many times my parent am I?** On the way to the root, you multiply these numbers. Then everybody knows their own value, measured in “roots”.',
    'When two things have the same root, compare them: my value divided by yours. When two groups come together, you calculate the number between the **two roots**, so that the new equation is right. The same works with differences, distances, or “same and opposite”.'],
  node: 'A variable.', edge: 'An arrow to the parent, with the ratio on it.', why: 'If two values use the same unit, you can divide them.', cost: 'Nearly O(1) for each equation and each question.',
  problem: 'You get equations like a / b = 2, and questions like a / d. Answer −1 if you can’t know it. Here: a / b = 2, c / d = 4 and b / d = 3. The questions: `a / d, a / c, a / x`.',
  trap: 'If you shorten the path, the numbers must be **multiplied**. So shorten the parent first, and then yourself.',
  code: `def calcEquation(equations, values, queries):
    parent, ratio = {}, {}  # name = ratio * parent
    def find(name):
        if parent[name] != name:
            root = find(parent[name])¤find
            ratio[name] *= ratio[parent[name]]¤find
            parent[name] = root¤find
        return parent[name]

    for (a, b), value in zip(equations, values):
        for name in a, b:
            if name not in parent:¤join
                parent[name], ratio[name] = name, 1.0¤join
        root_a, root_b = find(a), find(b)
        if root_a != root_b:
            parent[root_a] = root_b¤join
            ratio[root_a] = value * ratio[b] / ratio[a]¤join
    answers = []
    for a, b in queries:
        known = a in parent and b in parent
        if not known or find(a) != find(b):
            answers.append(-1.0)¤no
        else:
            answers.append(ratio[a] / ratio[b])¤ask
    return answers¤done`, jump: 'Next idea ⏭',
  run(add) {
    const P = { a: [70, 140], b: [70, 45], c: [200, 140], d: [200, 45] }, up = {}, ra = {}, out = []; const find = x => { if (up[x] !== x) { const r = find(up[x]); ra[x] *= ra[up[x]]; up[x] = r; } return up[x]; };
    const view = (on = [], c = 'now') => net(Object.fromEntries(Object.entries(P).filter(([k]) => up[k])), Object.keys(up).filter(x => up[x] !== x).map(x => [x, up[x], on.includes(x) ? 'hot' : '', `×${ra[x]}`]), { h: 180, dir: 1, cls: n => on.includes(n) ? c : up[n] === n ? 'a' : '' });
    const m = () => panel('📜', 'Answers', chips(out));
    const join = (a, b, v, note) => { for (const x of [a, b]) if (!up[x]) { up[x] = x; ra[x] = 1; } const p = find(a), q = find(b); up[p] = q; ra[p] = v * ra[b] / ra[a]; add('join', note, view([p]), m(), { g: 1 }); };
    join('a', 'b', 2, 'a / b = 2. So a points to b, and the arrow says: a is **2 times** b. Blue is the root of a group.'); join('c', 'd', 4, 'c / d = 4. That’s a second group, and its root is d.');
    join('b', 'd', 3, 'b / d = 3. The two roots come together: b is **3 times** d. Now everything is one group.');
    find('a'); add('find', 'The first question is a / d. Walk from a to the root: 2 · 3 = **6**. And shorten the way: a now points directly to d.', view(['a']), m(), { g: 1 });
    out.push(['a / d', ra.a / ra.d]); add('ask', 'd is the root, so its own value is 1. a / d = 6 / 1 = **6**.', view(['a', 'd'], 'hit'), m()); find('c'); out.push(['a / c', ra.a / ra.c]); add('ask', 'a / c: both are measured in d. So it’s 6 / 4 = **1.5**, although nobody ever told us about a and c.', view(['a', 'c'], 'hit'), m(), { g: 1 });
    out.push(['a / x', -1]); add('no', 'a / x: nobody knows x. So the answer is **−1**.', view(), m(), { g: 1 }); add('done', 'The answers are **6, 1.5 and −1**. 🎉', view() + facts({ Answers: '6, 1.5, −1' }), m(), { win: 1 });
    return out.map(o => o[1]);
  }, expect: [6, 1.5, -1],
  quiz: [['x is 5 times the root, and y is 2 times the root. How much is x / y?', ['10', '2.5', '7'], 1, 'Both are measured with the same unit, so it’s 5 / 2.'],
    ['You know who is **how much taller** than somebody else. What changes?', ['Nothing, multiply here as well', 'It isn’t possible with union-find', 'Add and subtract, and don’t multiply'], 2, 'On the way to the root, the differences are added. To compare two people, you subtract.']],
  practice: [[990, 'Satisfiability of Equality Equations', 'satisfiability-of-equality-equations', 'Medium'], [684, 'Redundant Connection', 'redundant-connection', 'Medium'], [2307, 'Check for Contradictions in Equations', 'check-for-contradictions-in-equations', 'Hard', 1], [1061, 'Lexicographically Smallest Equivalent String', 'lexicographically-smallest-equivalent-string', 'Medium']],
},
{
  id: 'rows-meet-columns', emoji: '🪨', name: 'Rows meet columns', group: 'Who belongs together?',
  signal: 'The same row or the same column', lc: [947, 'Most Stones Removed with Same Row or Column', 'most-stones-removed-with-same-row-or-column', 'Medium'],
  idea: ['Two stones belong together if they share a row or a column. You could compare each stone with each other one, but with many stones, that’s O(n²). And the stones don’t really matter here! What connects them are the **rows and columns**.',
    'So turn it around. Rows and columns are the nodes, and a stone at (2, 5) is an **edge**: it connects row 2 with column 5. Now each stone is only one `union`, and you never compare two stones.',
    'Then the answer is easy. In each group, you can take away one stone after the other, until **a single one** is left. So it’s the number of stones minus the number of groups.'],
  node: 'A row or a column.', edge: 'A stone.', why: 'Take the stones away from the outside to the inside, so the rest always stays connected.', cost: 'Nearly O(n) for n stones.',
  problem: 'You may take away a stone if another one is still in the same row or column. How many can you take away? Here: five stones in a 3 × 3 field.',
  trap: 'Row 2 and column 2 are **different nodes**. In the code, `~col` makes a negative number out of the column, so they can’t be mixed up.',
  code: `def removeStones(stones):
    parent = {}
    def find(line):
        parent.setdefault(line, line)
        while parent[line] != line:
            parent[line] = parent[parent[line]]
            line = parent[line]
        return line

    for row, col in stones:
        parent[find(row)] = find(~col)¤join
    groups = {find(row) for row, col in stones}¤count
    return len(stones) - len(groups)¤done`, jump: 'Next stone ⏭',
  run(add) {
    const S = [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], P = { r0: [45, 28], r1: [132, 28], r2: [219, 28], c0: [45, 125], c1: [132, 125], c2: [219, 125] }, g = Object.fromEntries(Object.keys(P).map(k => [k, k])); let k = 0;
    const view = (end) => { const C = [...new Set(S.slice(0, k).map(([r]) => g['r' + r]))]; const col = n => { const i = C.indexOf(g[n]); return i < 0 ? '' : ['a', 'nb', 'hit'][i]; };
      return grid(range(0, 2).map(r => range(0, 2).map(c => S.some(s => s[0] === r && s[1] === c) ? '🪨' : '')), (r, c) => { const i = S.findIndex(s => s[0] === r && s[1] === c); return i < 0 ? '' : i === k - 1 && !end ? 'now' : i < k ? col('r' + r) : ''; }, 46) + net(P, S.slice(0, k).map(([r, c], i) => ['r' + r, 'c' + c, i === k - 1 && !end ? 'hot' : '']), { h: 153, cls: col }); };
    add('join', 'The squares show where the stones are. The circles are the rows and the columns as nodes, still without any edge.', view(), '');
    for (const [r, c] of S) { k++; const a = g['r' + r], b = g['c' + c], same = a === b; Object.keys(g).forEach(x => { if (g[x] === a) g[x] = b; }); add('join', `The stone at (${r}, ${c}) connects **row ${r}** with **column ${c}**.${same ? ' They were already in the same group.' : ''}`, view(), '', { g: 1 }); }
    const n = new Set(S.map(([r]) => g['r' + r])).size; add('count', `**${n}** groups: a big one with four stones, and the single one in the middle.`, view(1) + facts({ Stones: 5, Groups: n }), '');
    add('done', `One stone stays in each group: 5 − ${n} = **${5 - n}**. 🎉`, view(1) + facts({ 'Taken away': 5 - n }), '', { win: 1 });
    return 5 - n;
  }, expect: 3,
  quiz: [['100 stones lie in a single row. How many unions do you make?', ['4,950, one for each pair', '100, one for each stone', '1, for the row'], 1, 'Each stone connects its row with its column. The pairs of stones never come up.'],
    ['Numbers belong together if they share a prime factor. What are the extra nodes?', ['The primes', 'The pairs of numbers', 'The even numbers'], 0, 'Connect each number with its primes. That’s Largest Component Size by Common Factor.']],
  practice: [[952, 'Largest Component Size by Common Factor', 'largest-component-size-by-common-factor', 'Hard'], [721, 'Accounts Merge', 'accounts-merge', 'Medium'], [1632, 'Rank Transform of a Matrix', 'rank-transform-of-a-matrix', 'Hard'], [547, 'Number of Provinces', 'number-of-provinces', 'Medium']],
},
{
  id: 'rewind-time', emoji: '⏪', name: 'Rewind time', group: 'Who belongs together?',
  signal: 'Things are taken away, one after the other', lc: [803, 'Bricks Falling When Hit', 'bricks-falling-when-hit', 'Hard'],
  idea: ['Union-find can put groups **together**, but it can’t take them apart. And in this problem, a brick is shot out of the wall, and everything that isn’t connected to the roof anymore falls down. That’s exactly the wrong direction!',
    'So let the film run **backward**. First shoot all the bricks, and look only at what’s left at the end. Then put the bricks back in, one after the other, from the last one to the first.',
    'When a brick comes back, it connects groups with the roof. How many bricks does the roof hold now, and how many before? The difference is what **fell down** when this brick was shot, except for the brick itself.'],
  node: 'A brick, and one extra node for the roof.', edge: 'Two bricks next to each other, or a brick in the top row and the roof.', why: 'Taking away, seen backward, is adding. And adding is what union-find can do.', cost: 'Nearly O(cells + shots).',
  problem: 'Bricks hold if they’re connected to the top row. For each shot, how many **other** bricks fall down? Here: a 3 × 3 wall, and the shots at (1, 1) and (0, 0).',
  trap: 'Some shots hit an **empty** cell. Remember that, or you’ll put a brick there that never existed.',
  code: `def hitBricks(grid, hits):
    rows, cols = len(grid), len(grid[0])
    roof = rows * cols
    parent, size = list(range(roof + 1)), [1] * roof + [0]
    def find(brick):
        while parent[brick] != brick:
            parent[brick] = parent[parent[brick]]
            brick = parent[brick]
        return brick
    def join(brick, other):
        brick, other = find(brick), find(other)
        if brick != other:
            parent[brick] = other
            size[other] += size[brick]
    def place(row, col):
        if row == 0:
            join(col, roof)
        neighbors = ((row + 1, col), (row - 1, col),
                     (row, col + 1), (row, col - 1))
        for near_row, near_col in neighbors:
            if (0 <= near_row < rows and 0 <= near_col < cols
                    and grid[near_row][near_col] == 1):
                near = near_row * cols + near_col
                join(row * cols + col, near)

    for row, col in hits:¤shoot
        grid[row][col] -= 1¤shoot
    for row in range(rows):
        for col in range(cols):
            if grid[row][col] == 1:¤rest
                place(row, col)¤rest
    fallen = []
    for row, col in reversed(hits):
        grid[row][col] += 1¤back
        before = size[find(roof)]
        if grid[row][col] == 1:¤back
            place(row, col)¤back
        fallen.append(max(0, size[find(roof)] - before - 1))¤fell
    return fallen[::-1]¤done`, jump: 'Next brick ⏭',
  run(add) {
    const G = [[1, 0, 0], [1, 1, 0], [0, 1, 1]], H = [[1, 1], [0, 0]], out = [];
    const held = () => { const s = new Set(), q = [0, 1, 2].filter(c => G[0][c] === 1).map(c => [0, c]); q.forEach(p => s.add(String(p))); while (q.length) { const [r, c] = q.pop(); for (const p of near(r, c, 3, 3)) if (G[p[0]][p[1]] === 1 && !s.has(String(p))) { s.add(String(p)); q.push(p); } } return s; };
    const view = (cur, fresh = new Set(), end) => { const h = held(); return lab('━━━ the roof ━━━') + grid(G.map(l => l.map(v => v === 1 ? '🧱' : '')), (r, c) => { const k = `${r},${c}`; return cur && cur[0] === r && cur[1] === c ? 'now' : fresh.has(k) ? 'hit' : G[r][c] !== 1 ? H.some(x => String(x) === k) ? 'ghost' : '' : h.has(k) ? 'a' : 'dim'; }, 54) + facts(end ? { 'Fell down': [...out].reverse().join(', ') } : { 'Held by the roof': h.size || '0' }); };
    const m = () => panel('⏪', 'Answers, from the last shot to the first', chips(out.map((o, i) => [`shot ${2 - i}`, o])));
    add('shoot', 'The wall at the beginning. Everything is connected to the roof.', view(), m()); H.forEach(([r, c]) => G[r][c]--); add('shoot', 'Shoot **both** bricks first: (1, 1) and (0, 0). The dashed cells are the holes.', view(), m(), { g: 1 });
    add('rest', 'What’s left? The gray bricks aren’t connected to the roof. So the roof holds **nothing** at the end.', view(), m());
    for (const [r, c] of [...H].reverse()) { const b = held(); G[r][c]++; const a = held(), f = new Set([...a].filter(x => !b.has(x) && x !== `${r},${c}`)); add('back', `Backward: put the brick (${r}, ${c}) back in. The roof held ${b.size}, and now it holds **${a.size}**.`, view([r, c], f), m(), { g: 1 }); out.push(Math.max(0, a.size - b.size - 1)); add('fell', `${a.size} − ${b.size} − 1 = **${out.at(-1)}**. So ${out.at(-1) === 1 ? 'one other brick' : `${out.at(-1)} other bricks`} fell down when this one was shot.`, view([r, c], f), m()); }
    out.reverse(); const r = [...out]; out.reverse(); add('done', `In the right order again: **${r.join(', ')}**. 🎉`, view(undefined, undefined, 1), m(), { win: 1 });
    return r;
  }, expect: [2, 1],
  quiz: [['Every day, one more cell is flooded. On which day can you cross the map for the last time? What do you do?', ['Start with a dry map, and search anew each day', 'Union all the wet cells with the dry ones', 'Start at the end, and dry the cells one by one'], 2, 'As soon as the top and the bottom are connected, you’ve found the day.'],
    ['When does this trick **not** work?', ['If you must answer each question before you know the next one', 'If there are more questions than cells', 'If the same group is asked about twice'], 0, 'To rewind a film, you need to have all of it.']],
  practice: [[1970, 'Last Day Where You Can Still Cross', 'last-day-where-you-can-still-cross', 'Hard'], [1697, 'Checking Existence of Edge Length Limited Paths', 'checking-existence-of-edge-length-limited-paths', 'Hard'], [924, 'Minimize Malware Spread', 'minimize-malware-spread', 'Hard'], [305, 'Number of Islands II', 'number-of-islands-ii', 'Hard', 1]],
},
{
  id: 'forget-the-meeting', emoji: '🤫', name: 'Forget the meeting', group: 'Who belongs together?',
  signal: 'Groups that exist only for a moment', lc: [2092, 'Find All People With Secret', 'find-all-people-with-secret', 'Hard'],
  idea: ['A secret is passed on in meetings. People in the same meeting tell each other everything, and at the same moment, it can run through **several meetings**. That sounds like union-find. But there’s a problem with time.',
    'If two people meet at 1 o’clock, and neither knows the secret, nothing happens. But a union stays forever! If one of them hears the secret at 3 o’clock, union-find thinks that the other one knows it, too. **Wrong**.',
    'So work through the meetings by time. Unite everybody who meets at the same moment. Then look at each of them: if they aren’t connected with the secret now, **take the union back**, and let them stand alone again. The code for that is one line.'],
  node: 'A person.', edge: 'A meeting, but only for this moment.', why: 'Groups without the secret leave nothing behind, so nobody needs them later.', cost: 'O(m log m) for sorting m meetings.',
  problem: 'Persons 0 and `firstPerson` know a secret. A meeting is `[x, y, time]`. Who knows it at the end? Here: the first person is 1, and the meetings are 3–4 at time 1, 1–2 and 2–3 at time 2, and 4–5 at time 3.',
  trap: 'Take the unions back only after **all** meetings of the same time. The secret can still come in through the last one.',
  code: `def findAllPeople(n, meetings, firstPerson):
    parent = list(range(n))
    parent[firstPerson] = 0¤init
    def find(person):
        while parent[person] != person:
            parent[person] = parent[parent[person]]
            person = parent[person]
        return person

    meetings.sort(key=lambda meeting: meeting[2])
    for _, group in groupby(meetings,
                            key=lambda meeting: meeting[2]):
        group = list(group)
        for a, b, _ in group:
            parent[find(a)] = find(b)¤join
        for a, b, _ in group:
            for person in a, b:
                if find(person) != find(0):¤forget
                    parent[person] = person¤forget
    return [person for person in range(n)¤done
            if find(person) == find(0)]¤done`, jump: 'Next time ⏭',
  run(add) {
    const P = { 0: [40, 45], 1: [132, 45], 2: [224, 45], 3: [224, 140], 4: [132, 140], 5: [40, 140] }, M = { 1: [[3, 4]], 2: [[1, 2], [2, 3]], 3: [[4, 5]] }, know = new Set([0, 1]); let keep = [[0, 1]];
    const view = (now = [], gone = [], end) => net(P, [...keep.map(e => [...e, 'good']), ...now.map(e => [...e, 'hot']), ...gone.map(e => [...e, 'soft'])], { h: 185, cls: n => know.has(+n) ? end ? 'hit' : 'a' : '', sub: n => know.has(+n) ? '🤫' : '' }) + facts(end ? { 'Know it': [...know].sort().join(', ') } : { 'Know it': know.size });
    add('init', 'People **0** and **1** know the secret from the beginning.', view(), '');
    add('join', 'Time **1**: 3 and 4 meet. So they’re one group for the moment.', view(M[1]), '', { g: 1 }); add('forget', 'Is this group connected with person 0? No. So **forget the meeting**: both of them stand alone again.', view([], M[1]), '', { g: 1 });
    add('join', 'Time **2**: 1 meets 2, and at the same moment, 2 meets 3.', view(M[2]), '', { g: 1 }); keep.push(...M[2]); know.add(2); know.add(3); add('forget', 'All of them are connected with person 0 now. So 2 **and** 3 know the secret, and these unions stay.', view(), '');
    add('join', 'Time **3**: 4 meets 5. Did 4 hear the secret from 3? No, they met at time 1, and back then, 3 didn’t know it yet.', view(M[3]), '', { g: 1 }); add('forget', 'Not connected with 0. **Forget** this meeting, too. With a normal union-find, 4 and 5 would be wrong here.', view([], M[3]), '');
    const r = [...know].sort(); add('done', `The secret is known by **${r.join(', ')}**. 🎉`, view([], [], 1), '', { win: 1 });
    return r;
  }, expect: [0, 1, 2, 3],
  quiz: [['Can this trick also take back **one** union in the middle of a large group?', ['Yes, set `parent[person] = person` for one of the two', 'Yes, but only if the group has a secret', 'No, only a whole group at once'], 2, 'Others may point to this person. Here it’s fine, because everybody in the group is reset.'],
    ['Two meetings are at the same time, 5–6 and 6–0. Does person 5 learn the secret?', ['Yes', 'No, only person 6', 'Only if 6–0 comes first in the list'], 0, 'At the same moment, it runs through all of them. That’s why you unite first, and check later.']],
  practice: [[1101, 'The Earliest Moment When Everyone Become Friends', 'the-earliest-moment-when-everyone-become-friends', 'Medium', 1], [1697, 'Checking Existence of Edge Length Limited Paths', 'checking-existence-of-edge-length-limited-paths', 'Hard'], [2421, 'Number of Good Paths', 'number-of-good-paths', 'Hard'], [1998, 'GCD Sort of an Array', 'gcd-sort-of-an-array', 'Hard']],
},
{
  id: 'count-the-rings', emoji: '💑', name: 'Count the rings', group: 'Who belongs together?',
  signal: 'The smallest number of swaps', lc: [765, 'Couples Holding Hands', 'couples-holding-hands', 'Hard'],
  idea: ['Couples sit on sofas, but all mixed up. What’s the smallest number of swaps, so that each couple sits together? You could simply swap, and that even works. But **why** is it the smallest number? A graph shows it.',
    'Make each couple a node, and each **sofa an edge**: it connects the two couples whose people sit on it. A couple that already sits together is alone. The others form rings: A sits with B, B sits with C, and C sits with A.',
    'A ring with k couples needs exactly **k − 1 swaps**. Each good swap frees one couple, and the last swap frees two at once. So the answer is the number of couples minus the number of groups. You find this formula in nearly all problems with swaps.'],
  node: 'A couple.', edge: 'A sofa.', why: 'A swap can add one group at most, and at the end, each couple is its own group.', cost: 'Nearly O(n).',
  problem: '0 and 1 are a couple, 2 and 3, and so on. Each sofa has two seats. How many swaps do you need? Here: `[0, 3, 2, 5, 4, 1, 6, 7]`.',
  trap: 'You don’t have to find out **which** swaps. If only the number is asked, counting groups is enough.',
  code: `def minSwapsCouples(row):
    parent = list(range(len(row) // 2))
    def find(sofa):
        while parent[sofa] != sofa:
            parent[sofa] = parent[parent[sofa]]
            sofa = parent[sofa]
        return sofa

    swaps = 0
    for i in range(0, len(row), 2):
        sofa_a = find(row[i] // 2)¤sofa
        sofa_b = find(row[i + 1] // 2)¤sofa
        if sofa_a != sofa_b:
            parent[sofa_a] = sofa_b¤join
            swaps += 1¤join
    return swaps¤done`, jump: 'Next sofa ⏭',
  run(add) {
    const R = [0, 3, 2, 5, 4, 1, 6, 7], N = 'ABCD', P = { A: [80, 35], B: [180, 35], C: [130, 120], D: [235, 120] }, g = [0, 1, 2, 3], col = ['a', 'nb', 'hit', 'now'], E = []; let sw = 0;
    const view = (s = -1, end) => row(R.map(x => `${x}`), { label: 'The sofas, and which couple it is', max: 38, cls: i => `${col[R[i] >> 1]} ${i >> 1 === s ? 'ring' : ''}`, names: R.map(x => N[x >> 1]) }) + net(P, E.map((e, i) => [...e, i === E.length - 1 && !end && s >= 0 ? 'hot' : '']), { h: 150, cls: n => col[N.indexOf(n)] }) + facts({ Swaps: sw || '0' });
    add('sofa', 'Four couples, A to D, and four sofas. Nobody but D sits with the right person.', view(), '');
    for (let s = 0; s < 4; s++) { const a = R[2 * s] >> 1, b = R[2 * s + 1] >> 1, x = g[a], y = g[b]; if (a === b) { add('sofa', `Sofa ${s + 1}: both are from couple **${N[a]}**. They already sit together, so nothing to do.`, view(s), '', { g: 1 }); continue; } E.push([N[a], N[b]]); if (x === y) { add('sofa', `Sofa ${s + 1}: **${N[a]}** and **${N[b]}** are already in the same group. This sofa **closes the ring**, and costs no swap.`, view(s), '', { g: 1 }); continue; } g.forEach((v, i) => { if (v === x) g[i] = y; }); sw++; add('join', `Sofa ${s + 1}: somebody from **${N[a]}** sits with somebody from **${N[b]}**. Unite them: one swap more.`, view(s), '', { g: 1 }); }
    add('done', `A ring of three needs 2 swaps, and D needs none. So it’s **${sw}**, or 4 couples − 2 groups. 🎉`, view(-1, 1), '', { win: 1 });
    return sw;
  }, expect: 2,
  quiz: [['You sort 10 numbers by swapping any two of them. They form 3 rings. How many swaps?', ['7', '3', '9'], 0, '10 − 3. A number that’s already in its place is a ring, too.'],
    ['What does a swap of two people from **different** rings do?', ['It frees both of the rings', 'It joins them into a larger ring', 'It doesn’t change anything'], 1, 'So that’s a step backward. Good swaps happen inside a ring.']],
  practice: [[1202, 'Smallest String With Swaps', 'smallest-string-with-swaps', 'Medium'], [1722, 'Minimize Hamming Distance After Swap Operations', 'minimize-hamming-distance-after-swap-operations', 'Medium'], [41, 'First Missing Positive', 'first-missing-positive', 'Hard'], [645, 'Set Mismatch', 'set-mismatch', 'Easy']],
},
{
  id: 'the-opposite-side', emoji: '⚔️', name: 'The opposite side', group: 'Who belongs together?',
  signal: 'Two teams, and some people can’t stand each other', lc: [886, 'Possible Bipartition', 'possible-bipartition', 'Medium'],
  idea: ['Everybody must go into one of two teams, and people who don’t like each other can’t be in the same one. You can color the graph with BFS, that’s the classic way. But what if the bad news comes in **one by one**, and you want to know at once when it breaks?',
    'Union-find knows only “together”. So how do you say “**not** together”? With a trick: give everybody a shadow, their **opposite**. The opposite of 1 stands for “the team without 1”.',
    'If 1 and 2 don’t like each other, then 1 is together with the opposite of 2, and 2 with the opposite of 1. That’s two normal unions! And if you ever find two enemies **in the same group**, it’s impossible.'],
  node: 'Each person, and the opposite of each person.', edge: 'Must be on the same side.', why: 'The enemy of my enemy ends up in my group, all by itself.', cost: 'Nearly O(1) for each piece of news.',
  problem: 'Can you split n people into two teams, so that nobody is in a team with somebody they dislike? Here: 4 people, and the dislikes 1–2, 3–4, 2–4 and 2–3.',
  trap: 'You always need **both** unions. If you make only one of them, the opposites know nothing about each other.',
  code: `def possibleBipartition(n, dislikes):
    parent = list(range(2 * n + 1))¤init
    def find(person):
        while parent[person] != person:
            parent[person] = parent[parent[person]]
            person = parent[person]
        return person

    for a, b in dislikes:
        if find(a) == find(b):¤clash
            return False¤clash
        parent[find(a)] = find(b + n)  # a with "not b"¤join
        parent[find(b)] = find(a + n)  # b with "not a"¤join
    return True`, jump: 'Next dislike ⏭',
  run(add) {
    const D = [[1, 2], [3, 4], [2, 4], [2, 3]], P = { 1: [50, 35], 2: [50, 130], 3: [214, 35], 4: [214, 130] }, side = { 1: 'a', 2: 'a', 3: 'a', 4: 'a' }, up = range(0, 8), find = x => up[x] === x ? x : find(up[x]); let k = 0;
    const nm = x => x > 4 ? `not ${x - 4}` : `${x}`, groups = () => { const o = {}; range(1, 8).forEach(x => (o[find(x)] ||= []).push(nm(x))); return Object.values(o).filter(v => v.length > 1); };
    const view = bad => net(P, D.slice(0, k).map((e, i) => [...e, i === k - 1 ? bad ? 'bad' : 'hot' : '']), { h: 165, cls: n => k === 0 ? '' : bad && D[k - 1].includes(+n) ? 'bad' : k === 1 && +n > 2 ? '' : side[n] }) + (bad ? facts({ 'Two teams possible': 'no' }) : '');
    const m = () => panel('👥', 'On the same side', chips(groups().map(x => [x.join(', ')]), 'Nobody yet'));
    add('init', 'Four people. Everybody also has an **opposite**, like “not 1”. The lines will show who can’t stand each other.', view(), m());
    const T = ['**1 and 2** don’t like each other. So 1 goes with “not 2”, and 2 goes with “not 1”. The two colors are the two teams.', '**3 and 4**: the same again. They get two new colors, because we don’t know yet how this pair fits with the first one.', '**2 and 4**: now the pairs come together. 2 goes with “not 4”, and that’s where 3 is. So **2 and 3** are on the same side. Union-find found that out all by itself.'];
    for (const [a, b] of D) { k++; if (find(a) === find(b)) { add('clash', '**2 and 3** don’t like each other? But they’re in the **same group**! So two teams are impossible: False. 🎉', view(1), m(), { win: 1, g: 1 }); return false; } up[find(a)] = find(b + 4); up[find(b)] = find(a + 4); side[a] = 'a'; if (k === 1) { side[1] = 'a'; side[2] = 'nb'; } if (k === 2) { side[3] = 'now'; side[4] = 'hit'; } if (k === 3) { side[3] = 'nb'; side[2] = 'nb'; side[1] = 'a'; side[4] = 'a'; } add('join', T[k - 1], view(), m(), { g: 1 }); }
  }, expect: false,
  quiz: [['Five people sit in a circle, and nobody likes the person next to them. Are two teams possible?', ['Yes, with 2 and 3 people', 'No, the circle is odd', 'Yes, if one of them changes seats'], 1, 'Go around: left, right, left, right, left. The last one and the first one are neighbors.'],
    ['Now there are **three** kinds, and each kind beats the next one, like rock, paper, scissors. How many nodes per person?', ['One', 'Two', 'Three'], 2, '“Same kind as x”, “beaten by x” and “beats x”. The trick works with more than two sides, too.']],
  practice: [[785, 'Is Graph Bipartite', 'is-graph-bipartite', 'Medium'], [2493, 'Divide Nodes Into the Maximum Number of Groups', 'divide-nodes-into-the-maximum-number-of-groups', 'Hard'], [990, 'Satisfiability of Equality Equations', 'satisfiability-of-equality-equations', 'Medium'], [2076, 'Process Restricted Friend Requests', 'process-restricted-friend-requests', 'Hard']],
},
{
  id: 'two-suspects', emoji: '🕵️', name: 'Two suspects', group: 'Who belongs together?',
  signal: 'One edge is wrong. Which one?', lc: [685, 'Redundant Connection II', 'redundant-connection-ii', 'Hard'],
  idea: ['A tree got one arrow too many, and you must find it. Don’t start to code yet! First think: what can be **broken** in a tree with one more arrow? There are only two things. Some node has two parents, or there’s a cycle.',
    'If a node has two parents, you’ve got **two suspects**: the two arrows that lead to it. One of them is the wrong one. How do you find out which? Leave out the second one, and look at the rest.',
    'Is there still a cycle without it? Then it was the **first** one. Is everything fine? Then it was the second one. And if no node has two parents, simply take the arrow that closes the cycle. So one test decides everything.'],
  node: 'As given in the problem.', edge: 'An arrow from the parent to the child.', why: 'Only one arrow is wrong. So if it’s still broken without the second one, the second one is innocent.', cost: 'Nearly O(n).',
  problem: 'A tree with a root got one extra arrow. Which one do you take out, so that it’s a tree again? If there are several, take the last one. Here: 2 → 1, 3 → 1, 4 → 2 and 1 → 4.',
  trap: 'Without a direction, any edge of the cycle can go. **With arrows**, it has to be the one that also gives somebody a second parent.',
  code: `def findRedundantDirectedConnection(edges):
    n = len(edges)
    parent, first, second = [0] * (n + 1), None, None
    for a, b in edges:
        if parent[b]:
            first, second = [parent[b], b], [a, b]¤two
        else:
            parent[b] = a¤look

    boss = list(range(n + 1))
    def find(node):
        while boss[node] != node:
            boss[node] = boss[boss[node]]
            node = boss[node]
        return node
    for a, b in edges:
        if [a, b] == second:¤skip
            continue¤skip
        if find(a) == find(b):¤cycle
            return first or [a, b]¤cycle
        boss[find(b)] = find(a)¤join
    return second`, jump: 'Next idea ⏭',
  run(add) {
    const E = [[2, 1], [3, 1], [4, 2], [1, 4]], P = { 2: [60, 32], 1: [60, 145], 4: [160, 88], 3: [200, 170] }, st = ['', '', '', ''];
    const view = (cl = {}, end) => net(P, E.map((e, i) => [...e, st[i]]), { h: 200, dir: 1, cls: n => cl[n] || '' }) + (end ? facts({ 'Take out': '2 → 1' }) : ''); const S = [];
    const m = () => panel('🕵️', 'The suspects', chips(S, 'Nobody yet'));
    add('look', 'Four arrows. In a tree, everybody has one parent, and only the root has none.', view(), m()); st[0] = 'hot'; st[1] = 'hot'; S.push(['2 → 1', 'first'], ['3 → 1', 'second']); add('two', 'Look: node **1** has two parents, 2 and 3. So we’ve got our two suspects.', view({ 1: 'now' }), m(), { g: 1 });
    st[1] = 'soft'; add('skip', 'The test: leave out the **second** one, 3 → 1, and build the rest with union-find.', view({ 1: 'now' }), m(), { g: 1 }); st[0] = 'good'; add('join', '2 → 1: two different groups, so unite them.', view({ 1: 'a', 2: 'a' }), m()); st[2] = 'good'; add('join', '4 → 2: also fine.', view({ 1: 'a', 2: 'a', 4: 'a' }), m());
    st[0] = st[2] = st[3] = 'bad'; add('cycle', '1 → 4: both are **already in the same group**. That’s a cycle, even without the second suspect! So the second one is innocent.', view({ 1: 'bad', 2: 'bad', 4: 'bad' }), m(), { g: 1 });
    st[0] = 'soft'; st[1] = st[2] = st[3] = 'good'; S[0][2] = 'got'; add('cycle', 'It was the first one: **2 → 1**. Without it, 3 is the root, and everything is a tree. 🎉', view({ 1: 'a', 2: 'a', 4: 'a', 3: 'hit' }, 1), m(), { win: 1 });
    return [2, 1];
  }, expect: [2, 1],
  quiz: [['No node has two parents. What’s wrong with the graph?', ['It has two roots', 'It has a cycle that contains the root', 'Nothing at all'], 1, 'The extra arrow leads to the root. So nobody has two parents, but there’s no root anymore.'],
    ['What’s the general idea of this lesson?', ['Try every edge, and test the whole graph each time', 'Always take the last edge in the list', 'First list all the cases, then find a test that decides'], 2, 'Trying every edge costs O(n²). Two suspects and one test cost O(n).']],
  practice: [[684, 'Redundant Connection', 'redundant-connection', 'Medium'], [1361, 'Validate Binary Tree Nodes', 'validate-binary-tree-nodes', 'Medium'], [261, 'Graph Valid Tree', 'graph-valid-tree', 'Medium', 1], [1319, 'Number of Operations to Make Network Connected', 'number-of-operations-to-make-network-connected', 'Medium']],
},
];

// The NeetCode 150 problems for this topic, one line each.
const CLASSICS = [
  [[200, 'Number of Islands', 'number-of-islands', 'Medium'], 'Flood each island once, and count how often you start.'],
  [[695, 'Max Area of Island', 'max-area-of-island', 'Medium'], 'The same flood, but it returns the number of cells.'],
  [[133, 'Clone Graph', 'clone-graph', 'Medium'], 'A dictionary from the old node to its copy.'],
  [[286, 'Walls and Gates', 'walls-and-gates', 'Medium', 1], 'Start the BFS at all gates at the same time.'],
  [[994, 'Rotting Oranges', 'rotting-oranges', 'Medium'], 'All rotten oranges start together, and each ring is a minute.'],
  [[417, 'Pacific Atlantic Water Flow', 'pacific-atlantic-water-flow', 'Medium'], 'Climb up from both oceans, and see where they meet.'],
  [[130, 'Surrounded Regions', 'surrounded-regions', 'Medium'], 'Save what’s connected to the border, and turn the rest around.'],
  [[207, 'Course Schedule', 'course-schedule', 'Medium'], 'Topological sort: is everything taken at the end?'],
  [[210, 'Course Schedule II', 'course-schedule-ii', 'Medium'], 'The same sort, and the queue is the answer.'],
  [[261, 'Graph Valid Tree', 'graph-valid-tree', 'Medium', 1], 'n − 1 edges, and all connected.'],
  [[323, 'Number of Connected Components in an Undirected Graph', 'number-of-connected-components-in-an-undirected-graph', 'Medium', 1], 'Start with n groups, and take 1 away for each real union.'],
  [[684, 'Redundant Connection', 'redundant-connection', 'Medium'], 'The first edge whose ends are already connected.'],
  [[127, 'Word Ladder', 'word-ladder', 'Hard'], 'BFS over patterns like h*t.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
