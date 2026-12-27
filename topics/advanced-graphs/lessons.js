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
    if (a === b) { const [x, y] = P[a], s = y < h / 2 ? -1 : 1; if (t !== undefined) words.push(`<em style="left:${x}px;top:${y + 46 * s}px">${t}</em>`); return `<path class="${c}" d="M${x - 9} ${y + 16 * s}C${x - 26} ${y + 52 * s} ${x + 26} ${y + 52 * s} ${x + 9} ${y + 17 * s}m${s < 0 ? '1 -9l-1 9l-7 -6' : '1 9l-1 -9l-7 6'}"/>`; }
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

// Who belongs together? join returns false if the two were already connected.
const union = n => { const root = range(0, n - 1), find = x => root[x] === x ? x : find(root[x]); return { find, join: (a, b) => (a = find(a)) !== (b = find(b)) && (root[a] = b, true) }; };
const FIVE = { 0: [28, 90], 1: [92, 34], 2: [118, 146], 3: [176, 34], 4: [236, 90] };
const FOUR = { 0: [40, 90], 1: [132, 34], 2: [132, 146], 3: [224, 90] };
const inf = Infinity, shown = v => v === inf ? '∞' : v;

const LESSONS = [
// ------------------------------------------------------------------ Dijkstra with a twist
{
  id: 'it-only-gets-worse', emoji: '📉', name: 'It only ever gets worse', group: 'Dijkstra with a twist',
  signal: 'The best way, but the lengths aren’t added up', lc: [1514, 'Path with Maximum Probability', 'path-with-maximum-probability', 'Medium'],
  idea: ['Dijkstra finds the shortest way. But now each road has a **probability**, and along the way, you multiply them. You’re looking for the largest product. Is that still Dijkstra?',
    'Think about why Dijkstra works at all. It takes the best node out of the heap and says: this one is **finished**. That’s only right if no detour can make it better later. With lengths, a detour only gets longer. With probabilities, a detour only gets smaller, because each factor is at most 1.',
    'So the rule isn’t “add up”, but “**each step only makes it worse**”. Then you may use Dijkstra with sums, with products, with the steepest climb on the way, or with the weakest bridge. Only the formula changes, and the order of the heap.'],
  track: 'The best value for each node, with the best one first in the heap.', step: 'value · probability of the road.', why: 'No detour can improve a value again. So the best one in the heap is final.', cost: 'O(edges · log nodes).',
  problem: 'Each road works with a certain probability. How large is the probability of the best way from start to end? Here: from 0 to 3.',
  trap: 'Python’s heap gives you the **smallest** one. So store the values as negative numbers.',
  code: `def maxProbability(n, edges, prob, start, end):
    graph = defaultdict(list)
    for (node, neighbor), chance in zip(edges, prob):
        graph[node].append((neighbor, chance))
        graph[neighbor].append((node, chance))
    heap, done = [(-1, start)], set()¤init
    while heap:
        chance, node = heappop(heap)¤take
        if node == end:¤done
            return -chance¤done
        if node in done:¤old
            continue¤old
        done.add(node)¤take
        for neighbor, next_chance in graph[node]:¤take
            if neighbor not in done:¤take
                heappush(heap, (chance * next_chance, neighbor))¤take
    return 0`, jump: 'Next node ⏭',
  run(add) {
    const E = [[0, 1, .9], [0, 2, .7], [1, 2, .8], [1, 3, .5], [2, 3, .9]], r3 = x => Math.round(x * 1000) / 1000, best = {}, done = new Set(); let H = [[1, 0]];
    const view = (a, f = []) => net(FOUR, E.map(([x, y, p]) => [x, y, f.some(b => b === x && y === a || b === y && x === a) ? 'hot' : '', p]), { h: 194, cls: n => +n === a ? 'now' : done.has(+n) ? 'hit' : '', sub: n => best[n] ?? '' });
    const mem = () => panel('⛰️', 'The heap: node and value, the best one first', chips([...H].sort((x, y) => y[0] - x[0]).map(([p, n]) => [n, r3(p)]), 'Empty'));
    best[0] = 1; add('init', 'We’re at **0**, and that’s certain: the value is 1. The heap gets it with a minus, because `heappop` always takes the smallest.', view(), mem());
    for (;;) { H.sort((x, y) => y[0] - x[0]); const [p, a] = H.shift(); if (a === 3) { done.add(3); add('done', `The best one is node **3** with **${r3(p)}**. That’s the way 0, 1, 2, 3. 🎉`, view(3) + facts({ Probability: r3(p) }), mem(), { win: 1, g: 1 }); return r3(p); }
      if (done.has(a)) { add('old', `Node **${a}** comes again, with ${r3(p)}. It’s already finished, so throw it away.`, view(a), mem()); continue; }
      done.add(a); best[a] = r3(p); const f = [], say = []; for (const [x, y, q] of E) { const b = x === a ? y : y === a ? x : -1; if (b < 0 || done.has(b)) continue; H.push([p * q, b]); f.push(b); say.push(`${b} with ${r3(p)} · ${q} = **${r3(p * q)}**`); if (!(best[b] >= r3(p * q))) best[b] = r3(p * q); }
      add('take', `Take the best one: node **${a}** with ${r3(p)}. Nobody can improve that anymore. Its neighbors: ${list(say)}.`, view(a, f), mem(), { g: 1 }); }
  }, expect: .648,
  quiz: [['The height of a hike is its **steepest** step. Does Dijkstra work for the way with the smallest one?', ['No, only for sums', 'Yes, with max', 'Only without detours'], 1, 'A detour can only make the maximum larger, and never smaller. So the rule holds.'],
    ['Why does Dijkstra fail with **negative** lengths?', ['A detour could make a finished node better', 'The heap can’t sort negative numbers', 'The graph would have too many edges'], 0, 'Then “it only gets worse” isn’t true anymore.']],
  practice: [[1631, 'Path With Minimum Effort', 'path-with-minimum-effort', 'Medium'], [2812, 'Find the Safest Path in a Grid', 'find-the-safest-path-in-a-grid', 'Medium'], [1102, 'Path With Maximum Minimum Value', 'path-with-maximum-minimum-value', 'Medium', 1], [3341, 'Find Minimum Time to Reach Last Room I', 'find-minimum-time-to-reach-last-room-i', 'Medium']],
},
{
  id: 'count-the-ways-too', emoji: '🔢', name: 'Count the ways, too', group: 'Dijkstra with a twist',
  signal: 'How many shortest ways are there?', lc: [1976, 'Number of Ways to Arrive at Destination', 'number-of-ways-to-arrive-at-destination', 'Medium'],
  idea: ['You know how long the shortest way is. But **how many** different ways are exactly that long? If you list them all, there can be billions. So count them while Dijkstra is running.',
    'Each node gets a second number: how many shortest ways lead to me? If you find a **shorter** way to b, then everything from before is worthless, and b takes over the number of its predecessor. If the way is **equally long**, you add the numbers.',
    'This works because Dijkstra finishes the nodes from near to far. When a node hands on its number, it’s already complete. You can keep other things in the same way: the fewest stops, or the largest prize among all the shortest ways.'],
  track: 'For each node: the shortest length, and the number of ways with that length.', step: 'Shorter: take over the number. Equal: add it.', why: 'When a node comes out of the heap, all the shorter ones have already added theirs.', cost: 'O(edges · log nodes).',
  problem: 'In how many ways can you get from node 0 to the last node in the shortest time? The numbers on the roads are the times.',
  trap: 'If a **shorter** way comes, set the number, and don’t add. The old ways don’t count anymore.',
  code: `def countPaths(n, roads):
    graph = defaultdict(list)
    for node, neighbor, length in roads:
        graph[node].append((neighbor, length))
        graph[neighbor].append((node, length))
    shortest, ways = [inf] * n, [0] * n¤init
    shortest[0], ways[0] = 0, 1¤init
    heap = [(0, 0)]¤init
    while heap:
        distance, node = heappop(heap)¤take
        if distance > shortest[node]:¤old
            continue¤old
        for neighbor, length in graph[node]:
            total = distance + length
            if total < shortest[neighbor]:¤short
                shortest[neighbor] = total¤short
                ways[neighbor] = ways[node]¤short
                heappush(heap, (total, neighbor))¤short
            elif total == shortest[neighbor]:¤equal
                ways[neighbor] += ways[node]¤equal
    return ways[-1] % (10**9 + 7)¤done`, jump: 'Next node ⏭',
  run(add) {
    const E = [[0, 1, 1], [0, 2, 3], [1, 2, 1], [1, 3, 3], [2, 3, 2], [2, 4, 4], [3, 4, 2]], D = Array(5).fill(inf), W = Array(5).fill(0), done = new Set(); let H = [[0, 0]]; D[0] = 0; W[0] = 1;
    const view = (a, b) => net(FIVE, E.map(([x, y, w]) => [x, y, x === a && y === b || y === a && x === b ? 'hot' : '', w]), { h: 194, cls: n => +n === a ? 'now' : +n === b ? 'a' : done.has(+n) ? 'hit' : '', sub: n => D[n] === inf ? '' : `${D[n]}, ${W[n]}×` });
    const mem = () => panel('⛰️', 'The heap: node and length', chips([...H].sort((x, y) => x[0] - y[0]).map(([d, n]) => [n, d]), 'Empty'));
    add('init', 'Under each node: the length, and how many ways. At 0, there’s **one** way: stay there.', view(), mem());
    while (H.length) { H.sort((x, y) => x[0] - y[0] || x[1] - y[1]); const [d, a] = H.shift(); if (d > D[a]) { add('old', `Node ${a} with ${d} is out of date. There’s a shorter way now, with ${D[a]}. **Skip it.**`, view(a), mem()); continue; }
      add('take', `Take node **${a}**. Its number is complete: **${W[a]}** ${W[a] > 1 ? 'ways' : 'way'} of length ${d}.`, view(a), mem(), { g: 1 });
      for (const [x, y, w] of E) { const b = x === a ? y : y === a ? x : -1; if (b < 0) continue; const n = d + w; if (n < D[b]) { const o = D[b]; D[b] = n; W[b] = W[a]; H.push([n, b]); add('short', o === inf ? `To **${b}**: ${d} + ${w} = ${n}. That’s the first way, so take over the number: **${W[a]}**.` : `To **${b}**: ${d} + ${w} = ${n}, and that’s **shorter** than ${o}. Forget the old ways, and take over the number: **${W[a]}**.`, view(a, b), mem()); } else if (n === D[b]) { const o = W[b]; W[b] += W[a]; add('equal', `To **${b}**: ${d} + ${w} = ${n}, **just as long**. So add them: ${o} + ${W[a]} = **${W[b]}**.`, view(a, b), mem()); } }
      done.add(a); }
    add('done', `There are **${W[4]}** shortest ways to node 4. 🎉`, view() + facts({ Ways: W[4] }), mem(), { win: 1 });
    return W[4];
  }, expect: 3,
  quiz: [['Node b has the length 9 and 6 ways. Now a node with 2 ways offers the length 8. What does b have now?', ['Length 8, 2 ways', 'Length 8, 8 ways', 'Length 9, 8 ways'], 0, 'The six old ways are longer. So they don’t count anymore.'],
    ['Would counting also work if a road had the length **0**?', ['Yes, zero changes nothing', 'Only if there are no circles', 'Not safely: a node could hand on its number too early'], 2, 'Then two nodes can be equally far away, and one gets more ways after it has already handed on its number.']],
  practice: [[1786, 'Number of Restricted Paths From First to Last Node', 'number-of-restricted-paths-from-first-to-last-node', 'Medium'], [3123, 'Find Edges in Shortest Paths', 'find-edges-in-shortest-paths', 'Hard'], [3112, 'Minimum Time to Visit Disappearing Nodes', 'minimum-time-to-visit-disappearing-nodes', 'Medium'], [2662, 'Minimum Cost of a Path With Special Roads', 'minimum-cost-of-a-path-with-special-roads', 'Medium']],
},
{
  id: 'let-the-second-one-in', emoji: '🚪', name: 'Let the second one in', group: 'Dijkstra with a twist',
  signal: 'Not the best way, but the second best', lc: [2045, 'Second Minimum Time to Reach Destination', 'second-minimum-time-to-reach-destination', 'Hard'],
  idea: ['You’re looking for the **second** shortest time, strictly longer than the shortest one. The first idea: find the shortest way, take away one road, and search again. That takes forever, and it misses ways that go back and forth.',
    'It’s easier: normally, each node closes its door after the **first** visit. Now it stays open for one more, as long as it brings a new, larger value. So each node keeps its best two. That’s enough, because the second best way to the goal never needs the third best to a node in between.',
    'Here all roads take the same time. So you only count steps, with a BFS, and afterward you work out the traffic lights. For the k-th best way, let each node in k times.'],
  track: 'The two smallest different numbers of steps for each node.', step: 'Let a node in again if its number is new and larger than the first one.', why: 'A second best way consists only of best and second best pieces.', cost: 'O(nodes + edges).',
  problem: 'Each road takes `time` minutes. At each node, there’s a traffic light that changes every `change` minutes, and it begins with green. What’s the second shortest time from node 1 to node n? Here: time 3, and change 5.',
  trap: '**Strictly** larger: if the same number of steps comes again, it doesn’t count.',
  code: `def secondMinimum(n, edges, time, change):
    graph = defaultdict(list)
    for node, neighbor in edges:
        graph[node].append(neighbor)
        graph[neighbor].append(node)
    steps = [[] for _ in range(n + 1)]¤init
    steps[1], queue = [0], deque([(1, 0)])¤init
    while len(steps[n]) < 2:
        node, taken = queue.popleft()¤take
        for neighbor in graph[node]:¤take
            seen = steps[neighbor]¤take
            if not seen or (¤take
                    len(seen) == 1 and taken + 1 > seen[0]):¤take
                seen.append(taken + 1)¤take
                queue.append((neighbor, taken + 1))¤take
    now = 0¤walk
    for _ in range(steps[n][1]):
        if now // change % 2:  # red: wait for green¤walk
            now = (now // change + 1) * change¤walk
        now += time¤walk
    return now¤done`, jump: 'Next step ⏭',
  run(add) {
    const P = { 1: [40, 90], 2: [70, 28], 3: [132, 150], 4: [144, 60], 5: [226, 90] }, E = [[1, 2], [1, 3], [1, 4], [3, 4], [4, 5]], S = { 1: [0], 2: [], 3: [], 4: [], 5: [] }, Q = [[1, 0]], T = 3, C = 5;
    const view = (a, f = []) => net(P, E.map(([x, y]) => [x, y, f.some(b => b === x && y === a || b === y && x === a) ? 'hot' : '']), { h: 196, cls: n => +n === a ? 'now' : f.includes(+n) ? 'a' : S[n].length > 1 ? 'hit' : '', sub: n => S[n].join(' and ') });
    const mem = () => panel('🚶', 'The queue: node and steps', chips(Q.map(([a, s]) => [a, s]), 'Empty'));
    add('init', 'Under each node: with how many steps you can be there. Each one gets at most **two** numbers.', view(), mem());
    while (S[5].length < 2) { const [a, s] = Q.shift(), f = []; for (const [x, y] of E) { const b = x === a ? y : y === a ? x : 0; if (b && (!S[b].length || S[b].length < 2 && s + 1 > S[b][0])) { S[b].push(s + 1); Q.push([b, s + 1]); f.push(b); } } const again = f.filter(b => S[b].length === 2); add('take', `Node **${a}** with ${s1(s, 'step')}. ${!f.length ? 'The neighbors have two numbers already, or this one isn’t new.' : `${again.length ? `The door of ${list(again)} is still open for a **second** number: ${s + 1}. ` : ''}${f.length > again.length ? `Node ${list(f.filter(b => S[b].length === 1))} get${f.length - again.length > 1 ? '' : 's'} the first number: ${s + 1}.` : ''}`}`, view(a, f), mem(), f.length ? { g: 1 } : {}); }
    add('walk', `Node 5 has two numbers. The second best way has **${S[5][1]}** steps, for example 1, 3, 4, 5.`, view(5), mem(), { g: 1 });
    let now = 0; for (let i = 0; i < S[5][1]; i++) { const o = now, red = Math.floor(now / C) % 2; if (red) now = (Math.floor(now / C) + 1) * C; now += T; add('walk', red ? `At ${o}, the light is **red** (from 5 to 10). Wait until ${now - T}, and then go: ${now - T} + 3 = **${now}**.` : `At ${o}, the light is green. Go: ${o} + 3 = **${now}**.`, view(5) + facts({ Clock: now }), mem()); }
    add('done', `The second shortest time is **${now}** minutes. 🎉`, view(5) + facts({ Minutes: now }), mem(), { win: 1 });
    return now;
  }, expect: 13,
  quiz: [['You’re looking for the **fifth** best way. How often do you let each node in?', ['Twice', 'Five times', 'As often as it likes'], 1, 'The fifth best way never needs more than the five best ones to a node in between.'],
    ['The shortest way has 4 steps. How long is the second shortest one at most, if you may go back and forth?', ['5 steps', '8 steps', '6 steps'], 2, 'Walk one road back and then forth again. That’s always two more steps.']],
  practice: [[787, 'Cheapest Flights Within K Stops', 'cheapest-flights-within-k-stops', 'Medium'], [2093, 'Minimum Cost to Reach City With Discounts', 'minimum-cost-to-reach-city-with-discounts', 'Medium', 1], [2714, 'Find Shortest Path with K Hops', 'find-shortest-path-with-k-hops', 'Hard', 1], [1129, 'Shortest Path with Alternating Colors', 'shortest-path-with-alternating-colors', 'Medium']],
},
{
  id: 'step-back-and-forth', emoji: '🕰️', name: 'Step back and forth', group: 'Dijkstra with a twist',
  signal: 'A cell opens only at a certain time, and you can’t stand still', lc: [2577, 'Minimum Time to Visit a Cell In a Grid', 'minimum-time-to-visit-a-cell-in-a-grid', 'Hard'],
  idea: ['Each cell opens only at a certain time. If you could wait, it would be easy. But here you have to take a step **every second**. So do you have to remember all the ways that go in circles?',
    'You don’t need any circles. If you’re too early, simply step back and forth between two cells. That costs **2 seconds** each time. So you can wait for any even number of seconds, but not for an odd one.',
    'That means: if you’d have to wait for 3 seconds, you arrive after 4, one second late. The parity is always fixed, like on a **chessboard**. So Dijkstra needs only a small correction when it calculates the arrival time.'],
  track: 'The earliest time for each cell.', step: 't + 1, plus the waiting time, rounded up to an even number.', why: 'Whoever is earlier can also wait, and never arrives later than the others.', cost: 'O(cells · log cells).',
  problem: 'You start at the top left at time 0 and take one step each second. You may enter a cell only if the time is at least its number. When do you get to the bottom right at the earliest? The grid is in the picture.',
  trap: 'At the very beginning, you **can’t** step back and forth if both neighbors are still closed. Then the answer is −1.',
  code: `def minimumTime(grid):
    if grid[0][1] > 1 and grid[1][0] > 1:¤init
        return -1¤init
    rows, cols = len(grid), len(grid[0])
    heap, seen = [(0, 0, 0)], {(0, 0)}¤init
    while heap:
        time, row, col = heappop(heap)¤take
        if (row, col) == (rows - 1, cols - 1):¤done
            return time¤done
        neighbors = ((row + 1, col), (row - 1, col),
                     (row, col + 1), (row, col - 1))
        for near_row, near_col in neighbors:
            if (near_row, near_col) in seen:
                continue
            if not (0 <= near_row < rows
                    and 0 <= near_col < cols):
                continue
            seen.add((near_row, near_col))¤take
            opens = grid[near_row][near_col]¤take
            wait = max(0, opens - time - 1)¤take
            wait += wait % 2  # only in steps of two¤take
            arrival = time + 1 + wait¤take
            heappush(heap, (arrival, near_row, near_col))¤take`, jump: 'Next cell ⏭',
  run(add) {
    const G = [[0, 1, 3], [5, 1, 6], [3, 2, 5]], T = [[0, null, null], [null, null, null], [null, null, null]], done = []; let H = [[0, 0, 0]];
    const is = (L, a, b) => L.some(c => c[0] === a && c[1] === b);
    const view = (i, j, f = []) => lab('When each cell opens') + grid(G, (a, b) => a === i && b === j ? 'now' : is(f, a, b) ? 'a' : '', 52) + lab('When we can be there') + grid(T.map(r => r.map(v => v ?? '')), (a, b) => a === i && b === j ? 'now' : is(f, a, b) ? 'a' : is(done, a, b) ? 'hit' : T[a][b] === null ? 'ghost' : '', 52);
    add('init', 'One neighbor opens at time 1. So we can start, and **step back and forth** whenever we’re too early.', view(), '');
    for (;;) { H.sort((x, y) => x[0] - y[0]); const [t, i, j] = H.shift(); done.push([i, j]); if (i === 2 && j === 2) { add('done', `The earliest one is the last cell, at time **${t}**. 🎉`, view(2, 2) + facts({ Time: t }), '', { win: 1, g: 1 }); return t; }
      const f = [], say = []; for (const [x, y] of near(i, j, 3, 3)) if (T[x][y] === null) { const w = Math.max(0, G[x][y] - t - 1), e = w + w % 2; T[x][y] = t + 1 + e; H.push([T[x][y], x, y]); f.push([x, y]); say.push(w ? `the ${G[x][y]} isn’t open at ${t + 1}. We’re ${w} too early${w % 2 ? `, but we can only wait for an even time: **${e}**` : ''}. So we arrive at **${T[x][y]}**` : `the ${G[x][y]} is open, and we arrive at **${T[x][y]}**`); }
      add('take', `Time **${t}**. ${say.length ? say.map(s => s[0].toUpperCase() + s.slice(1)).join('. ') + '.' : 'There’s no new neighbor here.'}`, view(i, j, f), '', { g: 1 }); }
  }, expect: 6,
  quiz: [['It’s 6 o’clock, and the next cell opens at 10. When do you arrive?', ['At 10', 'At 11', 'At 12'], 1, 'At 7, you’re 3 too early. You can only wait for 4, so 7 + 4 = 11.'],
    ['You may also **stand still** for a second. What changes?', ['You always arrive at the later one of t + 1 and the opening time', 'Nothing, the parity stays fixed', 'You need a BFS now'], 0, 'Without the parity, that’s just a max.']],
  practice: [[3342, 'Find Minimum Time to Reach Last Room II', 'find-minimum-time-to-reach-last-room-ii', 'Medium'], [3604, 'Minimum Time to Reach Destination in Directed Graph', 'minimum-time-to-reach-destination-in-directed-graph', 'Medium'], [2290, 'Minimum Obstacle Removal to Reach Corner', 'minimum-obstacle-removal-to-reach-corner', 'Hard'], [2039, 'The Time When the Network Becomes Idle', 'the-time-when-the-network-becomes-idle', 'Medium']],
},
{
  id: 'cheap-or-fast', emoji: '💸', name: 'Cheap or fast?', group: 'Dijkstra with a twist',
  signal: 'The cheapest way, but with a time limit', lc: [1928, 'Minimum Cost to Reach Destination in Time', 'minimum-cost-to-reach-destination-in-time', 'Hard'],
  idea: ['You want the **cheapest** way, but you have only a limited time. With normal Dijkstra, each node is finished after its first visit. Here that’s wrong: the cheapest way may be too slow, and you need a more expensive one that’s **faster**.',
    'So nodes may come out of the heap several times. But when is a visit worth it? The heap sorts by cost, so each later visit is more expensive. It’s useful only if it’s **faster** than all the visits before. Otherwise, it’s worse in both, and you throw it away.',
    'For that, one number per node is enough: the fastest time so far. That’s a general rule for problems with two goals. Keep only what’s **better in something**. Everything that’s worse in every way can never win.'],
  track: 'The heap by cost, and for each node the fastest time so far.', step: 'Go on only if this visit is faster than all the earlier, cheaper ones.', why: 'More expensive and slower at the same time never helps.', cost: 'O(time · edges · log) at most, and usually much less.',
  problem: 'Each city costs a fee when you pass through it, the first one and the last one, too. Get from city 0 to the last city in at most `maxTime`, as cheaply as possible. Here: maxTime is 20. Under each city is its fee, and on the roads is the time.',
  trap: 'Don’t mark a city as **finished** after the first visit. That’s the typical mistake here.',
  code: `def minCost(maxTime, edges, passingFees):
    n = len(passingFees)
    graph = defaultdict(list)
    for node, neighbor, minutes in edges:
        graph[node].append((neighbor, minutes))
        graph[neighbor].append((node, minutes))
    heap = [(passingFees[0], 0, 0)]¤init
    fastest = [inf] * n¤init
    while heap:
        cost, time, node = heappop(heap)¤take
        if node == n - 1:¤done
            return cost¤done
        if time >= fastest[node]:¤drop
            continue¤drop
        fastest[node] = time¤take
        for neighbor, minutes in graph[node]:¤take
            later = time + minutes¤take
            if later <= maxTime:¤take
                pay = cost + passingFees[neighbor]¤take
                heappush(heap, (pay, later, neighbor))¤take
    return -1`, jump: 'Next visit ⏭',
  run(add) {
    const P = { 0: [30, 90], 1: [92, 34], 2: [156, 90], 3: [92, 146], 4: [234, 90] }, E = [[0, 1, 10], [1, 2, 10], [0, 3, 2], [3, 2, 3], [2, 4, 10]], fee = [1, 1, 2, 6, 3], F = Array(5).fill(inf), M = 20; let H = [[1, 0, 0]];
    const view = (a, f = []) => net(P, E.map(([x, y, w]) => [x, y, f.some(b => b === x && y === a || b === y && x === a) ? 'hot' : '', w]), { h: 194, cls: n => +n === a ? 'now' : f.includes(+n) ? 'a' : F[n] < inf ? 'hit' : '', sub: n => `fee ${fee[n]}` });
    const mem = () => panel('⛰️', 'The heap: city, cost, and time', chips([...H].sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(([c, t, n]) => [n, `${c} 💰 ${t} ⏱`]), 'Empty')) + panel('⏱', 'The fastest time so far', chips(F.map((t, n) => [n, t]).filter(x => x[1] < inf)));
    add('init', 'We begin in city 0, pay its fee of **1**, and the clock shows 0.', view(), mem());
    for (;;) { H.sort((x, y) => x[0] - y[0] || x[1] - y[1]); const [c, t, a] = H.shift(); if (a === 4) { F[4] = t; add('done', `City 4, for a cost of **${c}** and in ${t} minutes. The way over city 1 would be cheaper, but too slow. 🎉`, view(4) + facts({ Cost: c }), mem(), { win: 1, g: 1 }); return c; }
      if (t >= F[a]) { add('drop', `City **${a}** again: cost ${c}, time ${t}. That’s more expensive, and not faster than ${F[a]}. **Throw it away.**`, view(a), mem()); continue; }
      const again = F[a] < inf ? F[a] : 0; F[a] = t; const f = [], late = []; for (const [x, y, w] of E) { const b = x === a ? y : y === a ? x : -1; if (b < 0) continue; if (t + w <= M) { H.push([c + fee[b], t + w, b]); f.push(b); } else late.push(b); }
      add('take', `City **${a}**: cost ${c}, time ${t}. ${again ? `It’s more expensive than the first time, but **faster**: ${t} and not ${again}. So it counts!` : `${late.length ? `From here, we wouldn’t get to ${late.includes(4) ? 'city 4' : `city ${list(late)}`} in time anymore.` : 'Go on to its neighbors.'}`}`, view(a, f), mem(), { g: 1 }); }
  }, expect: 12,
  quiz: [['City 5 has already been visited with cost 8 and time 12. Which new visit is useful?', ['Cost 9, time 12', 'Cost 10, time 9', 'Cost 9, time 14'], 1, 'Only this one is better in something: it’s faster.'],
    ['What do you do if there’s a **limit on the stops**, and not on the time?', ['Normal Dijkstra is enough', 'A DP over all the subsets of the cities', 'The same: remember the fewest stops'], 2, 'Each road counts as 1 stop. A more expensive way is useful only if it has fewer stops.']],
  practice: [[787, 'Cheapest Flights Within K Stops', 'cheapest-flights-within-k-stops', 'Medium'], [2093, 'Minimum Cost to Reach City With Discounts', 'minimum-cost-to-reach-city-with-discounts', 'Medium', 1], [2065, 'Maximum Path Quality of a Graph', 'maximum-path-quality-of-a-graph', 'Hard'], [1129, 'Shortest Path with Alternating Colors', 'shortest-path-with-alternating-colors', 'Medium']],
},
// ------------------------------------------------------------------ reuse the distances
{
  id: 'how-far-from-each-side', emoji: '📏', name: 'How far from each side?', group: 'Calculate it once, use it often',
  signal: 'Points in the middle of the roads count, too', lc: [882, 'Reachable Nodes In Subdivided Graph', 'reachable-nodes-in-subdivided-graph', 'Hard'],
  idea: ['Each road is a chain with hundreds of small nodes on it. If you really build them all, the graph gets **huge**. But the small nodes are boring: you can only walk along them from one end to the other.',
    'So calculate only the distances of the large nodes, where a road with `inside` small nodes has the length `inside + 1`. After that, look at each road on its own: how many steps do I have **left** when I’m at its left end? And at its right end?',
    'From both ends, you walk toward each other. Together, you reach left + right small nodes, but at most as many as there are. That’s the trick: solve the **small graph** first, and then fill in the details with a formula.'],
  track: 'The distance of each large node.', step: 'For each road: min(inside, rest at the left + rest at the right).', why: 'You can enter a road only at its two ends.', cost: 'O(edges · log nodes), however long the roads are.',
  problem: 'A road [a, b, 10] has 10 small nodes on it. You start at node 0 and have `maxMoves` steps. How many nodes can you reach at all, large and small? Here: maxMoves is 6.',
  trap: 'The two parts can **overlap**. So don’t forget the `min` with `inside`.',
  code: `def reachableNodes(edges, maxMoves, n):
    graph = defaultdict(list)
    for node, neighbor, inside in edges:
        graph[node].append((neighbor, inside + 1))¤init
        graph[neighbor].append((node, inside + 1))¤init
    shortest, heap = {}, [(0, 0)]¤dist
    while heap:
        distance, node = heappop(heap)¤dist
        if node in shortest:¤dist
            continue¤dist
        shortest[node] = distance¤dist
        for neighbor, length in graph[node]:¤dist
            heappush(heap, (distance + length, neighbor))¤dist
    rest = [max(0, maxMoves - shortest.get(node, inf))¤rest
            for node in range(n)]¤rest
    total = sum(distance <= maxMoves¤rest
                for distance in shortest.values())¤rest
    for node, neighbor, inside in edges:
        total += min(inside, rest[node] + rest[neighbor])¤road
    return total¤done`, jump: 'Next road ⏭',
  run(add) {
    const P = { 0: [40, 40], 1: [224, 40], 2: [132, 150] }, E = [[0, 1, 10], [0, 2, 1], [1, 2, 2]], D = [0, 5, 2], M = 6, R = D.map(d => M - d); let t = 0;
    const view = (st, e = -1) => net(P, E.map(([x, y, c], i) => [x, y, i === e ? 'hot' : '', st ? `${c} small` : c]), { h: 200, cls: n => e >= 0 && E[e].slice(0, 2).includes(+n) ? 'a' : st > 1 ? 'hit' : '', sub: n => st === 1 ? '' : st === 2 ? `after ${D[n]}` : st > 2 ? `${R[n]} left` : '' });
    const bar = (e, on) => { const [a, b, c] = e < 0 ? [0, 0, 10] : E[e]; return row(range(1, c).map(() => ''), { label: e < 0 ? 'The small nodes of a road' : `The small nodes between ${a} and ${b}`, max: 24, cls: i => e < 0 ? 'ghost slim' : (i < R[a] ? i >= c - R[b] ? 'hit slim' : 'a slim' : i >= c - R[b] ? 'nb slim' : 'slim') }); };
    add('init', 'The road from 0 to 1 has 10 small nodes, so it’s **11** steps long. We don’t build them.', view(1) + bar(-1), '');
    add('dist', 'Dijkstra for the three large nodes. To node 1, the way over 2 is shorter: 2 + 3 = **5**.', view(2) + bar(-1), '', { g: 1 });
    t = 3; add('rest', 'We have 6 steps. So how many are **left** at each node? And all three large nodes are within reach.', view(3) + bar(-1) + facts({ Reached: t }), '', { g: 1 });
    E.forEach(([a, b, c], i) => { const s = R[a] + R[b], g = Math.min(c, s); t += g; add('road', `Between ${a} and ${b}: ${s1(R[a], 'step')} from one side, and ${R[b]} from the other. Together ${s}, ${s >= c ? `but there are only ${c}. So` : `of ${c}. So`} **${g}**.`, view(3, i) + bar(i) + facts({ Reached: t }), '', { g: 1 }); });
    add('done', `3 + 7 + 1 + 2 = **${t}** nodes. 🎉`, view(3) + bar(-1) + facts({ Nodes: t }), '', { win: 1 });
    return t;
  }, expect: 13,
  quiz: [['A road has 8 small nodes. You have 5 steps left at one end, and 4 at the other. How many do you reach?', ['9', '5', '8'], 2, '5 + 4 = 9, but there are only 8.'],
    ['Why is a road with 10 small nodes **11** steps long?', ['The large node at the end needs a step, too', 'You have to count the start as well', 'So that it’s never 0'], 0, 'With no small nodes, it’s still one step from one end to the other.']],
  practice: [[743, 'Network Delay Time', 'network-delay-time', 'Medium'], [1334, 'Find the City With the Smallest Number of Neighbors at a Threshold Distance', 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', 'Medium'], [2737, 'Find the Closest Marked Node', 'find-the-closest-marked-node', 'Medium', 1], [2473, 'Minimum Cost to Buy Apples', 'minimum-cost-to-buy-apples', 'Medium', 1]],
},
{
  id: 'is-this-road-on-the-way', emoji: '🛤️', name: 'Is this road on the way?', group: 'Calculate it once, use it often',
  signal: 'Which roads lie on a shortest way?', lc: [3123, 'Find Edges in Shortest Paths', 'find-edges-in-shortest-paths', 'Hard'],
  idea: ['For **each road**, you should say if it lies on some shortest way from 0 to the end. You can’t list all the shortest ways, there may be far too many. And running Dijkstra again for each road is too slow.',
    'Imagine you’re forced to take the road from a to b. The best you can do then is: the shortest way from the start to a, plus the road, plus the shortest way **from b to the end**. If that’s as long as the best one, the road lies on it.',
    'You get all the distances from the start with one Dijkstra. For the distances to the end, simply start another one **at the end**. After two runs, each question costs O(1). “Must I go over this?” is always: from the front, plus the middle, plus from the back.'],
  track: 'Two distances for each node: from the start, and from the end.', step: 'front[a] + w + back[b] == best?', why: 'The best way over a road consists of two shortest ways.', cost: 'Two Dijkstras, then O(1) for each road.',
  problem: 'For each road, say if it lies on at least one shortest way from node 0 to the last node. The roads are in the picture.',
  trap: 'You can use a road in **both directions**, so test both. And if the end can’t be reached, everything is False.',
  code: `def findAnswer(n, edges):
    graph = defaultdict(list)
    for node, neighbor, length in edges:
        graph[node].append((neighbor, length))
        graph[neighbor].append((node, length))
    def dijkstra(start):
        shortest, heap = [inf] * n, [(0, start)]
        while heap:
            distance, node = heappop(heap)
            if distance >= shortest[node]:
                continue
            shortest[node] = distance
            for neighbor, length in graph[node]:
                heappush(heap, (distance + length, neighbor))
        return shortest
    front = dijkstra(0)¤front
    back = dijkstra(n - 1)¤back
    best = front[n - 1]¤back
    answer = []¤road
    for node, neighbor, length in edges:¤road
        there = front[node] + length + back[neighbor]¤road
        other = front[neighbor] + length + back[node]¤road
        answer.append(best < inf and best in (there, other))¤road
    return answer¤road`, jump: 'Next road ⏭',
  run(add) {
    const E = [[0, 1, 1], [0, 2, 3], [1, 2, 2], [1, 3, 5], [2, 3, 1], [2, 4, 4], [3, 4, 2]], out = [];
    const dj = s => { const D = Array(5).fill(inf); D[s] = 0; for (let k = 0; k < 5; k++) for (const [a, b, w] of E) { D[b] = Math.min(D[b], D[a] + w); D[a] = Math.min(D[a], D[b] + w); } return D; }, F = dj(0), B = dj(4), best = F[4];
    const view = (st, e = -1, hit = []) => net(FIVE, E.map(([x, y, w], i) => [x, y, i === e ? 'hot' : out[i] === true ? 'good' : out[i] === false ? 'soft' : '', w]), { h: 194, cls: n => hit[0] === +n ? 'a' : hit[1] === +n ? 'nb' : '', sub: n => st > 1 ? `${F[n]} | ${B[n]}` : st ? `${F[n]}` : '' });
    add('front', 'One Dijkstra from node 0. Under each node is its distance **from the start**.', view(1), '');
    add('back', `A second one from node 4. Behind the bar is the distance **to the end**. The best way has the length **${best}**.`, view(2), '', { g: 1 });
    E.forEach(([a, b, w], i) => { const x = F[a] + w + B[b], y = F[b] + w + B[a], [p, q, v] = x <= y ? [a, b, x] : [b, a, y], ok = v === best; add('road', `The road from ${p} to ${q}: ${F[p]} from the start, ${w} for the road, and ${B[q]} to the end. That’s **${v}**, ${ok ? 'so it lies **on a shortest way**' : `and more than ${best}. **No**`}.`, view(2, i, [p, q]), '', { g: 1 }); out[i] = ok; });
    add('road', `**${out.filter(Boolean).length}** of the ${E.length} roads lie on a shortest way. They’re green. 🎉`, view(2) + facts({ 'Roads on the way': out.filter(Boolean).length }), '', { win: 1 });
    return out;
  }, expect: [true, true, true, false, true, false, true],
  quiz: [['From the start to a, it’s 4. The road has the length 3, and from b to the end, it’s 5. The best way is 11. Is the road on it?', ['Yes', 'No, it would be 12', 'You can’t tell'], 1, '4 + 3 + 5 = 12. Whoever takes this road loses 1.'],
    ['When does **every** shortest way go over a road?', ['When the counted ways over it are all of them', 'When the road is the shortest one of all', 'When it’s connected to the start'], 0, 'Count the ways from the front and from the back: ways to a, times ways from b, must be the total number.']],
  practice: [[2203, 'Minimum Weighted Subgraph With the Required Paths', 'minimum-weighted-subgraph-with-the-required-paths', 'Hard'], [1786, 'Number of Restricted Paths From First to Last Node', 'number-of-restricted-paths-from-first-to-last-node', 'Medium'], [2699, 'Modify Graph Edge Weights', 'modify-graph-edge-weights', 'Hard'], [2737, 'Find the Closest Marked Node', 'find-the-closest-marked-node', 'Medium', 1]],
},
{
  id: 'they-meet-somewhere', emoji: '🤝', name: 'They meet somewhere', group: 'Calculate it once, use it often',
  signal: 'Two starts, one goal, and shared roads count once', lc: [2203, 'Minimum Weighted Subgraph With the Required Paths', 'minimum-weighted-subgraph-with-the-required-paths', 'Hard'],
  idea: ['Two travelers start at different places and want to get to the same goal. Roads that both of them use cost **only once**. So sometimes a detour is worth it, just to walk together. How do you find the best plan?',
    'What does a good plan look like? Two ways that **meet somewhere**, and then go on together. After they’ve met, it makes no sense to split up again. So the picture is always a Y, and the only question is: which node is in the middle?',
    'So try all the nodes! For that, you need three distances: from the first start, from the second one, and **to the goal**. You get the last one with a Dijkstra on the reversed roads. Three runs, and then add up three numbers per node.'],
  track: 'For each node: the distance from both starts, and to the goal.', step: 'Add up the three numbers, and take the smallest sum.', why: 'Every good plan is a Y, so it has a meeting point.', cost: 'Three Dijkstras, then O(nodes).',
  problem: 'Choose directed roads that are as cheap as possible together, so that you can get from both starts to the goal. Here, the starts are 0 and 1, and the goal is 4.',
  trap: 'For the distance **to** the goal, you must turn all the roads around, and then start at the goal.',
  code: `def minimumWeight(n, edges, src1, src2, dest):
    graph = defaultdict(list)
    turned = defaultdict(list)
    for node, neighbor, weight in edges:
        graph[node].append((neighbor, weight))
        turned[neighbor].append((node, weight))¤goal
    def dijkstra(start, graph):
        shortest, heap = [inf] * n, [(0, start)]
        while heap:
            distance, node = heappop(heap)
            if distance >= shortest[node]:
                continue
            shortest[node] = distance
            for neighbor, weight in graph[node]:
                heappush(heap, (distance + weight, neighbor))
        return shortest
    one = dijkstra(src1, graph)¤one
    two = dijkstra(src2, graph)¤two
    goal = dijkstra(dest, turned)¤goal
    best = min(map(sum, zip(one, two, goal)))¤meet
    return best if best < inf else -1¤done`, jump: 'Next idea ⏭',
  run(add) {
    const P = { 0: [40, 34], 1: [40, 150], 2: [128, 92], 3: [150, 160], 4: [228, 92] }, E = [[0, 2, 2], [1, 2, 3], [2, 4, 3], [0, 4, 4], [1, 3, 1], [3, 4, 5]], n = 5;
    const dj = (s, back) => { const D = Array(n).fill(inf); D[s] = 0; for (let k = 0; k < n; k++) for (const [a, b, w] of E) if (back) D[a] = Math.min(D[a], D[b] + w); else D[b] = Math.min(D[b], D[a] + w); return D; }, O = dj(0), T = dj(1), G = dj(4, 1), S = O.map((x, i) => x + T[i] + G[i]), best = Math.min(...S);
    const view = (st, m = -1, end) => net(P, E.map(([x, y, w]) => [x, y, end && ([[0, 2], [1, 2], [2, 4]].some(e => e[0] === x && e[1] === y)) ? 'hot' : '', w]), { h: 200, dir: 1, cls: k => +k === m ? 'now' : +k === 0 ? 'a' : +k === 1 ? 'nb' : +k === 4 ? 'hit' : '' })
      + [['From start 0', O, 'a'], ['From start 1', T, 'nb'], ['To the goal', G, 'hit'], ['All together', S, '']].map(([l, V, c], i) => row(V.map(v => st > i ? shown(v) : ''), { label: l, max: 44, names: i === 3 ? range(0, 4) : undefined, cls: k => st <= i ? 'ghost slim' : k === m ? 'now slim' : c + ' slim' })).join('');
    add('one', 'A Dijkstra from the first start. Node 1 and node 3 can’t be reached from here: **∞**.', view(1), '');
    add('two', 'A second one from the other start.', view(2), '', { g: 1 });
    add('goal', 'And the third one from the goal, with all the roads **turned around**.', view(3), '', { g: 1 });
    add('meet', `If they meet only at the goal, that costs ${O[4]} + ${T[4]} + 0 = **${S[4]}**.`, view(4, 4), '', { g: 1 });
    add('meet', `If they meet at node **2**: ${O[2]} + ${T[2]} + ${G[2]} = **${S[2]}**. From there on, they share the road, and pay only once.`, view(4, 2), '', { g: 1 });
    add('done', `**${best}** is the best. For traveler 0 alone, the direct road would be cheaper, but together, the detour is worth it. 🎉`, view(4, 2, 1) + facts({ Cost: best }), '', { win: 1 });
    return best;
  }, expect: 8,
  quiz: [['The meeting point is one of the starts itself. Is that allowed?', ['Only if both start at the same place', 'No, both have to walk', 'Yes, its own distance is simply 0'], 2, 'Then one of them picks up the other one, and they go on together.'],
    ['Why don’t they ever split up again after they’ve met?', ['It’s forbidden by the rules', 'They’d both take the shorter one anyway, and pay once', 'Then they’d lose sight of each other'], 1, 'From the meeting point, both have the same goal. So the same way is best for both of them.']],
  practice: [[3123, 'Find Edges in Shortest Paths', 'find-edges-in-shortest-paths', 'Hard'], [3553, 'Minimum Weighted Subgraph With the Required Paths II', 'minimum-weighted-subgraph-with-the-required-paths-ii', 'Hard'], [1257, 'Smallest Common Region', 'smallest-common-region', 'Medium', 1], [1334, 'Find the City With the Smallest Number of Neighbors at a Threshold Distance', 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', 'Medium']],
},
{
  id: 'the-alphabet-is-a-map', emoji: '🔡', name: 'The alphabet is a map', group: 'Calculate it once, use it often',
  signal: 'Few nodes, but questions about every pair', lc: [2976, 'Minimum Cost to Convert String I', 'minimum-cost-to-convert-string-i', 'Medium'],
  idea: ['You may change one letter into another, and that costs something. Sometimes it’s cheaper **via a third letter**. There are 100,000 letters to change. But there are only 26 different ones! So the letters are cities, and the changes are roads.',
    'Now you need the cheapest way for **every pair**. For that, there’s Floyd–Warshall, with only three loops. The idea: allow one more city as a **stopover** in each round. Is the way from i to j shorter if I go via k?',
    'After the round with k, all the ways are right that use only the cities up to k in between. At the end, all of them are allowed. With up to about 400 nodes, it’s the shortest code there is, and it even copes with negative roads.'],
  track: 'A table with the best price for each pair.', step: 'For each stopover k: is i → k → j better than i → j?', why: 'A best way via k consists of two pieces that are already right.', cost: 'O(nodes³), here 26³.',
  problem: 'Each change costs a certain price, and you may do several in a row. How much does it cost at least to turn `source` into `target`? Here: `abad` into `cdad`. The changes are in the picture.',
  trap: 'The stopover k must be the **outermost** loop. Otherwise, the result is wrong.',
  code: `def minimumCost(source, target,
                original, changed, cost):
    price = defaultdict(lambda: inf)¤init
    for old, new, fee in zip(original, changed, cost):
        price[old, new] = min(price[old, new], fee)¤init
    letters = sorted(set(original + changed))
    for old in letters:¤init
        price[old, old] = 0¤init
    for middle, start, end in product(letters, repeat=3):¤via
        via = price[start, middle] + price[middle, end]¤via
        price[start, end] = min(price[start, end], via)¤via
    total = sum(price[old, new]¤sum
                for old, new in zip(source, target)¤sum
                if old != new)¤sum
    return total if total < inf else -1¤sum`, jump: 'Next stopover ⏭',
  run(add) {
    const P = { a: [44, 40], b: [220, 40], c: [220, 146], d: [44, 146] }, E = [['a', 'b', 2], ['b', 'c', 2], ['a', 'c', 7], ['c', 'd', 1], ['a', 'd', 9]], L = [...'abcd'], D = {}; for (const x of L) for (const y of L) D[x + y] = x === y ? 0 : inf; E.forEach(([x, y, c]) => D[x + y] = c);
    const view = (k, ch = [], from = []) => net(P, E.map(([x, y, c]) => [x, y, '', c]), { h: 186, dir: 1, cls: n => n === k ? 'now' : '' }) + lab('The best price, from the row to the column') + grid([['', ...L], ...L.map(x => [x, ...L.map(y => shown(D[x + y]))])], (r, c) => !r || !c ? 'hd' : ch.includes(L[r - 1] + L[c - 1]) ? 'now' : from.includes(L[r - 1] + L[c - 1]) ? 'a' : D[L[r - 1] + L[c - 1]] === inf ? 'dim' : '', 44);
    add('init', 'Four letters are cities, and each change is a one-way road. At first, we only know the **direct** prices.', view(), '');
    for (const k of L) { const ch = [], fr = [], say = []; for (const i of L) for (const j of L) { const v = D[i + k] + D[k + j]; if (v < D[i + j]) { say.push(`${i} to ${j}: ${D[i + k]} + ${D[k + j]} = **${v}**${D[i + j] < inf ? `, and not ${D[i + j]}` : ''}`); ch.push(i + j); fr.push(i + k, k + j); D[i + j] = v; } } add('via', ch.length ? `Now **${k}** is allowed as a stopover. ${say.join('. ')}.` : `**${k}** as a stopover doesn’t help anybody. ${k === 'a' ? 'No road leads to it.' : 'No road leads on from it.'}`, view(k, ch, fr), '', { g: 1 }); }
    const t = D.ac + D.bd; add('sum', `abad → cdad: a to c costs ${D.ac}, b to d costs ${D.bd}, and the last two stay. Together **${t}**. 🎉`, view(null, ['ac', 'bd']) + facts({ Cost: t }), '', { win: 1, g: 1 });
    return t;
  }, expect: 7,
  quiz: [['There are 200 cities, and you get 50,000 questions about the distance between two of them. What do you do?', ['One Dijkstra for each question', 'A BFS from each city', 'Floyd–Warshall once, and then look it up'], 2, '200³ is 8 million steps, and then each question is free.'],
    ['You only want to know **if** j can be reached from i. What changes?', ['Take “or” and “and”, not min and +', 'Nothing works anymore', 'You need the prices anyway'], 0, 'reach[i][j] or (reach[i][k] and reach[k][j]). The same three loops.']],
  practice: [[1334, 'Find the City With the Smallest Number of Neighbors at a Threshold Distance', 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', 'Medium'], [1462, 'Course Schedule IV', 'course-schedule-iv', 'Medium'], [2977, 'Minimum Cost to Convert String II', 'minimum-cost-to-convert-string-ii', 'Hard'], [2959, 'Number of Possible Sets of Closing Branches', 'number-of-possible-sets-of-closing-branches', 'Hard']],
},
{
  id: 'what-does-a-new-road-change', emoji: '🚧', name: 'What does a new road change?', group: 'Calculate it once, use it often',
  signal: 'Roads are added, and in between there are questions', lc: [2642, 'Design Graph With Shortest Path Calculator', 'design-graph-with-shortest-path-calculator', 'Hard'],
  idea: ['The map changes: again and again, a new road is built, and in between, somebody asks for a shortest way. Should you calculate everything from scratch **each time**? Floyd–Warshall needs n³ steps, and that’s too much for each road.',
    'But one new road doesn’t change much! A way either doesn’t use it, and then the old length is still right. Or it uses it **exactly once**. Then it looks like this: from i to the beginning of the road, over the road, and from its end to j.',
    'You know both pieces already. So for each pair, you need only one comparison: n² steps, and not n³. If something small changes, always ask: which old results are still right, and how do the **new ones** contain the change?'],
  track: 'A table with the distance of each pair.', step: 'dist[i][a] + w + dist[b][j] for the new road from a to b.', why: 'A shortest way never uses the same road twice.', cost: 'O(n³) once, O(n²) for each new road, O(1) for each question.',
  problem: 'Build a class that knows a graph with one-way roads. `addEdge` adds a road, and `shortestPath` returns the shortest length, or −1. We ask for 3 → 2 and 0 → 3, then we add the road 1 → 3 with length 4, and ask for 0 → 3 again.',
  trap: 'This only works if a road is **added**. If one is removed or gets longer, you have to calculate again.',
  code: `class Graph:
    def __init__(self, n, edges):
        self.dist = [[inf] * n for _ in range(n)]¤init
        dist = self.dist¤init
        for i in range(n):¤init
            dist[i][i] = 0¤init
        for start, end, length in edges:¤init
            dist[start][end] = length¤init
        for middle, i, j in product(range(n), repeat=3):¤init
            via = dist[i][middle] + dist[middle][j]¤init
            dist[i][j] = min(dist[i][j], via)¤init
    def addEdge(self, edge):
        start, end, length = edge¤add
        for row in self.dist:¤add
            there = row[start] + length¤add
            for j, rest in enumerate(self.dist[end]):¤add
                row[j] = min(row[j], there + rest)¤add
    def shortestPath(self, start, end):
        distance = self.dist[start][end]¤ask
        return distance if distance < inf else -1¤ask`, jump: 'Next call ⏭',
  run(add) {
    const n = 4, P = { 0: [40, 70], 1: [104, 28], 2: [224, 70], 3: [104, 150] }, E = [[0, 2, 5], [0, 1, 2], [1, 2, 1], [3, 0, 3]], D = range(0, 3).map(i => range(0, 3).map(j => i === j ? 0 : inf)), out = []; E.forEach(([a, b, w]) => D[a][b] = w);
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]);
    const view = (cur = [], ch = [], hot) => net(P, E.map(([x, y, w], i) => [x, y, hot && i === 4 ? 'hot' : '', w]), { h: 190, dir: 1, cls: x => cur[0] === +x ? 'a' : cur[1] === +x ? 'nb' : '' }) + lab('The distance, from the row to the column') + grid([['', 0, 1, 2, 3], ...D.map((r, i) => [i, ...r.map(shown)])], (r, c) => !r || !c ? 'hd' : r - 1 === cur[0] && c - 1 === cur[1] ? 'now' : ch.some(([a, b]) => a === r - 1 && b === c - 1) ? 'hit' : D[r - 1][c - 1] === inf ? 'dim' : '', 44);
    add('init', 'Once with Floyd–Warshall: now we know the distance of **every pair**.', view(), '');
    const ask = (a, b, x) => { const v = D[a][b] === inf ? -1 : D[a][b]; out.push(v); add('ask', v < 0 ? `From ${a} to ${b}? There’s **no way**: −1.` : `From ${a} to ${b}? Look it up: **${v}**.${x}`, view([a, b]), '', { g: 1 }); };
    ask(3, 2, ' That’s 3, 0, 1, 2.'); ask(0, 3, '');
    E.push([1, 3, 4]); const o = D.map(r => [...r]), ch = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = o[i][1] + 4 + o[3][j]; if (v < D[i][j]) { D[i][j] = v; ch.push([i, j]); } }
    add('add', `A new road from **1 to 3** with length 4. For each pair: from i to 1, plus 4, plus from 3 to j. For example, 0 to 3: ${o[0][1]} + 4 + ${o[3][3]} = **${D[0][3]}**. Only the green ones get better.`, view([], ch, 1), '', { g: 1 });
    ask(0, 3, ' That’s over the new road.');
    add('ask', `The answers are **${out.map(num).join(', ')}**. 🎉`, view([], [], 1) + facts({ Answers: out.map(num).join(', ') }), '', { win: 1 });
    return out;
  }, expect: [6, -1, 6],
  quiz: [['From i to a, it’s 3, the new road has the length 2, and from b to j, it’s 4. So far, i to j was 8. What’s the new distance?', ['9', '8', '6'], 1, '3 + 2 + 4 = 9, and that’s longer. So the old one stays.'],
    ['There are 100,000 cities, and only a few questions. What’s better?', ['A Dijkstra for each question', 'This table, with an update per road', 'Floyd–Warshall after every new road'], 0, 'A table with 10¹⁰ cells doesn’t fit into the memory.']],
  practice: [[3243, 'Shortest Distance After Road Addition Queries I', 'shortest-distance-after-road-addition-queries-i', 'Medium'], [3244, 'Shortest Distance After Road Addition Queries II', 'shortest-distance-after-road-addition-queries-ii', 'Hard'], [2959, 'Number of Possible Sets of Closing Branches', 'number-of-possible-sets-of-closing-branches', 'Hard'], [1334, 'Find the City With the Smallest Number of Neighbors at a Threshold Distance', 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance', 'Medium']],
},
// ------------------------------------------------------------------ the cheapest net
{
  id: 'the-well-is-a-house-too', emoji: '💧', name: 'The well is a house, too', group: 'The cheapest net',
  signal: 'Connect them, or build something on the spot', lc: [1168, 'Optimize Water Distribution in a Village', 'optimize-water-distribution-in-a-village', 'Hard', 1],
  idea: ['Every house needs water. It can get a pipe to another house, or its **own well**. If there were only pipes, you’d build the cheapest net that connects them all: sort the pipes by price, and take each one that connects something new. That’s called **Kruskal**. But what do you do with the wells?',
    'You could try which houses get a well. That’s 2ⁿ possibilities. Here’s a trick that makes the wells disappear: imagine **one more house**, and all the groundwater is there. Digging a well at house 3 is then simply a pipe from there to house 3.',
    'Now everything is a pipe, and the normal algorithm does the rest. It decides on its own where the wells go, and how many. If a problem has two kinds of costs, ask: can I turn one of them into **a road to an extra node**?'],
  track: 'All the pipes, the wells included, and who’s already connected.', step: 'The cheapest pipe first. Take it if it connects two groups.', why: 'A house has water exactly if it’s connected to the groundwater.', cost: 'O(m log m) for m pipes and wells.',
  problem: 'At each house, a well costs a certain price, and so does a pipe between two houses. What’s the lowest price for water in **every** house? Here: the wells cost 4, 1, 6 and 3. 💧 is the extra house.',
  trap: 'You need n pipes now, and not n − 1, because there’s one more house.',
  code: `def minCostToSupplyWater(n, wells, pipes):
    edges = [(cost, house, other)¤init
             for house, other, cost in pipes]¤init
    for house, cost in enumerate(wells, 1):¤init
        edges.append((cost, 0, house))  # 0 = groundwater¤init
    root = list(range(n + 1))
    def find(node):
        while root[node] != node:
            root[node] = node = root[root[node]]
        return node
    total = 0
    for cost, house, other in sorted(edges):¤take
        house, other = find(house), find(other)
        if house != other:¤skip
            root[house] = other¤take
            total += cost¤take
    return total¤done`, jump: 'Next pipe ⏭',
  run(add) {
    const W = '💧', P = { [W]: [132, 100], 1: [36, 36], 2: [228, 36], 3: [228, 164], 4: [36, 164] }, U = union(5), took = new Set();
    const E = [[W, 1, 4], [W, 2, 1], [W, 3, 6], [W, 4, 3], [1, 2, 2], [2, 3, 3], [3, 4, 4], [1, 4, 6]], at = x => x === W ? 0 : x, S = E.map((e, i) => i).sort((x, y) => E[x][2] - E[y][2]); let t = 0;
    const view = (i = -1, no) => net(P, E.map(([a, b, c], k) => [a, b, k === i ? no ? 'bad' : 'hot' : took.has(k) ? 'good' : S.indexOf(k) < S.indexOf(i) ? 'soft' : '', c]), { h: 200, cls: n => i >= 0 && E[i].slice(0, 2).some(x => String(x) === n) ? 'now' : U.find(n === W ? 0 : +n) === U.find(0) && t ? 'hit' : '' }) + facts({ Price: t });
    add('init', 'The four wells are pipes to the extra house 💧. So there are eight pipes, and five houses.', view(), '');
    for (const i of S) { const [a, b, c] = E[i], well = a === W; if (U.join(at(a), at(b))) { took.add(i); t += c; add('take', well ? `The cheapest one is a well: **dig at house ${b}**, for ${c}.` : `The pipe from ${a} to ${b} for ${c} connects something new. **Take it.**`, view(i), '', { g: 1 }); } else add('skip', well ? `A well at house ${b} for ${c}? It already has water. **No.**` : `The pipe from ${a} to ${b} for ${c}? They’re already connected. **No.**`, view(i, 1), ''); }
    add('done', `Two wells, at 2 and 4, and two pipes. Together **${t}**. 🎉`, view(), '', { win: 1 });
    return t;
  }, expect: 9,
  quiz: [['How many pipes and wells do you take for 10 houses?', ['9', '10', '11'], 1, 'With the extra house, there are 11, and a tree with 11 nodes has 10 edges.'],
    ['Islands need bridges to each other, or their own airport. Where’s the extra node?', ['On the largest island', 'Between any two islands', '“In the air”: each airport is a road to it'], 2, 'Two islands with airports are connected through the air. That’s one shared node.']],
  practice: [[1135, 'Connecting Cities With Minimum Cost', 'connecting-cities-with-minimum-cost', 'Medium', 1], [1584, 'Min Cost to Connect All Points', 'min-cost-to-connect-all-points', 'Medium'], [3600, 'Maximize Spanning Tree Stability with Upgrades', 'maximize-spanning-tree-stability-with-upgrades', 'Hard'], [2473, 'Minimum Cost to Buy Apples', 'minimum-cost-to-buy-apples', 'Medium', 1]],
},
{
  id: 'with-you-and-without-you', emoji: '💔', name: 'With you and without you', group: 'The cheapest net',
  signal: 'Which roads must be in the cheapest net?', lc: [1489, 'Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree', 'find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree', 'Hard'],
  idea: ['The cheapest net often isn’t the only one. Some roads are in **every** cheapest net, some only in a few, and some in none. How do you find out what a road is? You can’t list all the nets.',
    'Do two small experiments with each road. First: **forbid** it. If the cheapest net gets more expensive now, or falls apart, nobody can do without this road. Second: **force** it, so take it first, and then go on normally. If the price is still the best one, there’s a cheapest net with this road.',
    'So you don’t need any new theory, only the normal algorithm, many times. This works for other problems, too: to find out how important something is, calculate **with it and without it**, and compare.'],
  track: 'The best price, and a function that builds the net under a condition.', step: 'Without the road: more expensive? With the road: still the best?', why: 'If a road is in some best net, then forcing it costs nothing.', cost: 'O(m²) for m roads, plus sorting once.',
  problem: 'Find the roads that are in **every** cheapest net, and those that are only in **some** of them. Return the numbers of the roads. Here: road 0 is 0–1, then 1–2, 0–2, 2–3 and 1–3.',
  trap: 'Test “without it” **first**. A road that’s in every net would pass the second test, too.',
  code: `def findCriticalAndPseudoCriticalEdges(n, edges):
    order = sorted(range(len(edges)),¤init
                   key=lambda index: edges[index][2])¤init
    def price(without=None, first=()):
        root, total, left = list(range(n)), 0, n - 1
        def find(node):
            while root[node] != node:
                node = root[node]
            return node
        for index in [*first, *order]:
            node, other, weight = edges[index]
            node, other = find(node), find(other)
            if index != without and node != other:
                root[node] = other
                total += weight
                left -= 1
        return inf if left else total
    best, always, some = price(), [], []¤init
    for index in range(len(edges)):
        if price(without=index) > best:¤out
            always.append(index)¤out
        elif price(first=[index]) == best:¤force
            some.append(index)¤force
    return [always, some]¤done`, jump: 'Next road ⏭',
  run(add) {
    const E = [[0, 1, 1], [1, 2, 2], [0, 2, 2], [2, 3, 3], [1, 3, 5]], S = [0, 1, 2, 3, 4], kind = [], out = [[], []];
    const price = (no, first = []) => { const U = union(4), T = []; let t = 0; for (const i of [...first, ...S]) if (i !== no && U.join(E[i][0], E[i][1])) { T.push(i); t += E[i][2]; } return [T.length === 3 ? t : inf, T]; };
    const view = (T = [], i = -1, no, f = {}) => net(FOUR, E.map(([a, b, w], k) => [a, b, k === i ? no ? 'bad' : 'hot' : T.includes(k) ? 'good' : 'soft', w]), { h: 184 }) + row(E.map((e, k) => kind[k] ?? ''), { label: 'The roads 0 to 4', max: 48, names: range(0, 4), cls: k => k === i ? 'now' : kind[k] === '❤️' ? 'hit' : kind[k] ? '' : 'ghost' }) + facts({ Best: 6, ...f });
    const [best, T] = price(); add('init', `The cheapest net costs **${best}**. It’s green.`, view(T, -1, 0, { Now: best }), '');
    E.forEach(([a, b, w], i) => { const [p, X] = price(i); if (p > best) { kind[i] = '❤️'; out[0].push(i); add('out', `**Without** road ${i} (${a}–${b}): the net costs ${p}, and not ${best}. So it’s in **every** cheapest net. ❤️`, view(X, i, 1, { Now: p }), '', { g: 1 }); return; }
      add('out', `**Without** road ${i} (${a}–${b}): still ${p}. So we can do without it.`, view(X, i, 1, { Now: p }), '', { g: 1 }); const [q, Y] = price(null, [i]); if (q === best) { out[1].push(i); kind[i] = '🤷'; } else kind[i] = '✗'; add('force', q === best ? `**With** road ${i} first: also ${q}. So it’s in **some** cheapest net. 🤷` : `**With** road ${i} first: ${q}. That’s too expensive, so it’s in none.`, view(Y, i, 0, { Now: q }), ''); });
    add('done', `Always: roads ${list(out[0])}. Sometimes: roads ${list(out[1])}. 🎉`, view(T, -1, 0, { Always: out[0].join(', '), Sometimes: out[1].join(', ') }), '', { win: 1 });
    return out;
  }, expect: [[0, 3], [1, 2]],
  quiz: [['All the roads have **different** prices. How many cheapest nets are there?', ['You can’t know', 'One for each road', 'Only one'], 2, 'With a tie, you have a choice. Without ties, you never do.'],
    ['Without road 7, the net falls apart. What does that mean?', ['The road is unnecessary', 'It’s in every cheapest net', 'It’s only in some of the nets'], 1, 'The price without it is infinite, so it’s larger than the best one.']],
  practice: [[3600, 'Maximize Spanning Tree Stability with Upgrades', 'maximize-spanning-tree-stability-with-upgrades', 'Hard'], [3419, 'Minimize the Maximum Edge Weight of Graph', 'minimize-the-maximum-edge-weight-of-graph', 'Medium'], [1135, 'Connecting Cities With Minimum Cost', 'connecting-cities-with-minimum-cost', 'Medium', 1], [1579, 'Remove Max Number of Edges to Keep Graph Fully Traversable', 'remove-max-number-of-edges-to-keep-graph-fully-traversable', 'Hard']],
},
{
  id: 'shared-roads-first', emoji: '👯', name: 'Shared roads first', group: 'The cheapest net',
  signal: 'Two people, and some roads are for both of them', lc: [1579, 'Remove Max Number of Edges to Keep Graph Fully Traversable', 'remove-max-number-of-edges-to-keep-graph-fully-traversable', 'Hard'],
  idea: ['Alice and Bob both want to get everywhere. Some roads are only for Alice, some only for Bob, and some are for **both**. You want to remove as many roads as possible. That means: keep as few as possible.',
    'A shared road helps two people at once, and still counts only as one. So take the shared ones **first**, and only then the others. Take a road only if it connects something new, otherwise you don’t need it. After the shared ones, Alice and Bob go their separate ways, each with a copy of the groups.',
    'Here, no road has a price, but the order still decides. So Kruskal isn’t only for prices: it always works when you can say **which edges are more valuable**. Sort by that, and take whatever connects something new.'],
  track: 'The groups for both, then one copy for each person.', step: 'The shared roads first, then their own.', why: 'A shared road can always replace one of Alice’s and one of Bob’s.', cost: 'O(edges), nearly.',
  problem: 'Type 1 is only for Alice, type 2 only for Bob, and type 3 is for both. How many roads can you remove at most, so that both can still get everywhere? In the picture, the roads are marked with A, B, and AB.',
  trap: 'At the end, check if **both** of them get everywhere. If not, the answer is −1.',
  code: `def maxNumEdgesToRemove(n, edges):
    def find(root, node):
        while root[node] != node:
            root[node] = node = root[root[node]]
        return node
    def build(root, kind):  # how many roads we keep
        kept = 0
        for road_kind, node, other in edges:
            node, other = find(root, node), find(root, other)
            if road_kind == kind and node != other:¤road
                root[node] = other¤road
                kept += 1¤road
        return kept
    both = list(range(n + 1))
    shared = build(both, 3)¤road
    alice = build(both[:], 1)  # each gets a copy¤copy
    bob = build(both[:], 2)¤copy
    if min(alice, bob) + shared < n - 1:¤done
        return -1¤done
    return len(edges) - shared - alice - bob¤done`, jump: 'Next road ⏭',
  run(add) {
    const P = { 1: [36, 40], 2: [132, 104], 3: [132, 196], 4: [228, 40] }, E = [[1, 1, 2, 26], [3, 1, 2, -14], [3, 2, 3, 0], [3, 1, 3, 26], [1, 3, 4, 26], [2, 1, 4, 0], [2, 2, 4, 0]], T = { 1: 'A', 2: 'B', 3: 'AB' }, st = []; let kept = 0, both = union(5); const pairs = [];
    const view = (i = -1) => net(P, E.map(([t, a, b, c], k) => [a, b, k === i ? st[k] ? 'hot' : 'bad' : st[k] === 1 ? 'good' : st[k] === 0 ? 'soft' : '', T[t], c]), { h: 220, cls: n => i >= 0 && E[i].slice(1, 3).includes(+n) ? 'now' : '' }) + facts({ 'Roads to keep': kept, Remove: st.filter(x => x === 0).length });
    add('road', 'Seven roads. Alice’s road from 1 to 2 comes first in the list, but we begin with the ones marked **AB**.', view(), '');
    const go = (kind, U, who) => E.forEach(([t, a, b], i) => { if (t !== kind) return; const ok = U.join(a, b); st[i] = +ok; if (ok) { kept++; if (kind === 3) pairs.push([a, b]); } add('road', ok ? `The road ${a}–${b} for ${who}: it connects something new. **Keep it**${kind === 3 ? ', it counts for two' : ''}.` : `The road ${a}–${b} for ${who}: they can already get there. **Remove it.**`, view(i), '', { g: 1 }); });
    const copy = () => { const U = union(5); pairs.forEach(([a, b]) => U.join(a, b)); return U; };
    go(3, both, 'both'); add('copy', 'The shared roads are finished: 1, 2 and 3 are connected for both. Now each one gets a **copy** of the groups.', view(), '');
    go(1, copy(), 'Alice'); go(2, copy(), 'Bob');
    add('done', `We keep ${kept} of ${E.length} roads. So we can remove **${E.length - kept}**. 🎉`, view(), '', { win: 1 });
    return E.length - kept;
  }, expect: 3,
  quiz: [['There are 6 towns, and the shared roads already connect them all. How many of their own roads do Alice and Bob need?', ['5 each', 'None', '1 each'], 1, 'Then you can remove all the others.'],
    ['Why does each of them get a **copy** of the groups?', ['Alice’s own roads don’t help Bob', 'It’s faster to have two of them', 'So that the shared roads count twice'], 0, 'If they used the same groups, Bob would walk on roads that he isn’t allowed to use.']],
  practice: [[1135, 'Connecting Cities With Minimum Cost', 'connecting-cities-with-minimum-cost', 'Medium', 1], [2316, 'Count Unreachable Pairs of Nodes in an Undirected Graph', 'count-unreachable-pairs-of-nodes-in-an-undirected-graph', 'Medium'], [1319, 'Number of Operations to Make Network Connected', 'number-of-operations-to-make-network-connected', 'Medium'], [3493, 'Properties Graph', 'properties-graph', 'Medium']],
},
{
  id: 'sort-the-questions-too', emoji: '🙋', name: 'Sort the questions, too', group: 'The cheapest net',
  signal: 'Many questions, and each has its own limit', lc: [1697, 'Checking Existence of Edge Length Limited Paths', 'checking-existence-of-edge-length-limited-paths', 'Hard'],
  idea: ['Is there a way from a to b that uses only roads **shorter than 5**? And another pair, with limit 9? There are 100,000 such questions, each with its own limit. If you search the graph again for each one, it takes forever.',
    'Nobody says you have to answer the questions **in their order**! Sort them by their limit, from small to large. Then a road that’s allowed once stays allowed for all the later questions. So you only add roads, and never remove any.',
    'That’s exactly what union-find is good at: joining is cheap, but separating is impossible. So all the questions together cost only sorting, and going through the roads once. That’s called **offline**: read all the questions first, and then answer them in the order you like.'],
  track: 'The groups, connected by all the roads below the limit.', step: 'First add the roads below the limit, then ask: same group?', why: 'With a larger limit, the old roads are still allowed.', cost: 'O(m log m + q log q) for m roads and q questions.',
  problem: 'For each question [a, b, limit]: is there a way from a to b where **each** road is shorter than the limit? Here: 1 to 4 with 7, then 0 to 2 with 4, and 0 to 2 with 5.',
  trap: 'The answers must come back in the **original** order. So sort the numbers of the questions.',
  code: `def distanceLimitedPathsExist(n, edgeList, queries):
    root = list(range(n))
    def find(node):
        while root[node] != node:
            root[node] = node = root[root[node]]
        return node
    edges = sorted(edgeList, reverse=True,¤init
                   key=lambda edge: edge[2])¤init
    order = sorted(range(len(queries)),¤init
                   key=lambda i: queries[i][2])¤init
    answer = [False] * len(queries)¤init
    for i in order:
        start, end, limit = queries[i]¤ask
        while edges and edges[-1][2] < limit:¤open
            node, other, _ = edges.pop()  # the shortest one¤open
            root[find(node)] = find(other)¤open
        answer[i] = find(start) == find(end)¤ask
    return answer¤done`, jump: 'Next question ⏭',
  run(add) {
    const E = [[0, 1, 2], [1, 2, 4], [0, 2, 8], [2, 3, 6], [3, 4, 3]], Q = [[1, 4, 7], [0, 2, 4], [0, 2, 5]], ord = [1, 2, 0], A = ['', '', ''], on = new Set(), U = union(5);
    const view = (q = -1, f = []) => net(FIVE, E.map(([a, b, w], i) => [a, b, f.includes(i) ? 'hot' : on.has(i) ? 'good' : 'soft', w]), { h: 190, cls: n => q >= 0 && Q[q].slice(0, 2).includes(+n) ? 'now' : '' }) + row(Q.map((x, i) => A[i]), { label: 'The answers, in the original order', max: 82, names: Q.map(([a, b, l]) => `${a}→${b}, <${l}`.replace('<', '&lt;')), cls: i => i === q ? 'now' : A[i] ? 'hit' : 'ghost' });
    add('init', 'All the roads are still closed. We sort the questions by their limit: 4, 5, 7.', view(), '');
    for (const q of ord) { const [a, b, l] = Q[q], f = E.map((e, i) => i).filter(i => !on.has(i) && E[i][2] < l); f.forEach(i => { on.add(i); U.join(E[i][0], E[i][1]); }); add('open', `The next limit is **${l}**. Open all the roads that are shorter: ${list(f.sort((x, y) => E[x][2] - E[y][2]).map(i => `${E[i][0]}–${E[i][1]} (${E[i][2]})`))}.`, view(q, f), '', { g: 1 }); const ok = U.find(a) === U.find(b); A[q] = ok ? 'yes' : 'no'; add('ask', ok ? `Are ${a} and ${b} in the same group? **Yes.**` : `Are ${a} and ${b} in the same group? **No**, not yet.`, view(q), ''); }
    add('done', `The answers are **${A.join(', ')}**. We only went through the roads once. 🎉`, view() + facts({ Answers: A.join(', ') }), '', { win: 1 });
    return A.map(x => x === 'yes');
  }, expect: [true, false, true],
  quiz: [['The questions ask for roads **longer** than the limit. How do you sort?', ['The same way as before', 'By the names of the nodes', 'From the largest limit to the smallest'], 2, 'Then again, more and more roads are allowed, and none is taken away.'],
    ['When does this trick **not** work?', ['If there are more questions than roads', 'If two questions have the same limit', 'If you must answer right away'], 2, 'Then you don’t know the later questions yet, so you can’t sort them.']],
  practice: [[1724, 'Checking Existence of Edge Length Limited Paths II', 'checking-existence-of-edge-length-limited-paths-ii', 'Hard', 1], [2503, 'Maximum Number of Points From Grid Queries', 'maximum-number-of-points-from-grid-queries', 'Hard'], [1970, 'Last Day Where You Can Still Cross', 'last-day-where-you-can-still-cross', 'Hard'], [2421, 'Number of Good Paths', 'number-of-good-paths', 'Hard']],
},
{
  id: 'the-largest-comes-last', emoji: '🏔️', name: 'The largest comes last', group: 'The cheapest net',
  signal: 'Count paths where nothing in between is larger than the ends', lc: [2421, 'Number of Good Paths', 'number-of-good-paths', 'Hard'],
  idea: ['Count the paths whose two ends have the **same value**, and nothing in between is larger. If you start a search from each node, that’s n² steps. But look at the condition: what counts is the **maximum** on the path.',
    'So build the tree in the right order: first the edges between small values, and the ones with large values last. When you add an edge with the value 5, everything in the two groups is at most 5. So all the 5s on the left can reach all the 5s on the right, and nothing is in the way.',
    'For each group, you only need its largest value, and **how often** it occurs. If both sides have the same maximum, there are left × right new paths. This way, you count huge numbers of paths without walking a single one. It works whenever a max or a min decides about a path.'],
  track: 'For each group: its largest value, and how often it’s there.', step: 'Same maximum on both sides? Then add left × right.', why: 'All the values in both groups are at most as large as this edge.', cost: 'O(n log n), for sorting.',
  problem: 'In a tree, each node has a value. How many good paths are there? A path is good if both ends have the same value, and nothing in between is larger. A single node counts, too. The values are below the nodes.',
  trap: 'If one side has the larger maximum, **its** count stays. The smaller values are blocked from now on.',
  code: `def numberOfGoodPaths(vals, edges):
    root = list(range(len(vals)))  # the largest¤init
    times = [1] * len(vals)  # how often it's there¤init
    def find(node):
        while root[node] != node:
            root[node] = node = root[root[node]]
        return node
    good = len(vals)¤init
    def larger(edge):¤join
        return max(vals[node] for node in edge)¤join
    for a, b in sorted(edges, key=larger):¤join
        high, low = find(a), find(b)¤join
        if vals[high] < vals[low]:¤join
            high, low = low, high¤join
        if vals[high] == vals[low]:¤equal
            good += times[high] * times[low]¤equal
            times[high] += times[low]¤equal
        root[low] = high¤join
    return good¤done`, jump: 'Next edge ⏭',
  run(add) {
    const V = [3, 1, 3, 2, 2, 3], P = { 0: [36, 36], 1: [100, 84], 2: [36, 146], 3: [172, 84], 4: [232, 36], 5: [232, 146] }, E = [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]], U = range(0, 5), top = Array(6).fill(1), find = x => U[x] === x ? x : find(U[x]), on = new Set(); let g = 6;
    const S = E.map((e, i) => i).sort((x, y) => Math.max(...E[x].map(n => V[n])) - Math.max(...E[y].map(n => V[n])));
    const view = (i = -1, A = [], B = []) => net(P, E.map(([a, b], k) => [a, b, k === i ? 'hot' : on.has(k) ? 'good' : 'soft']), { h: 186, cls: n => A.includes(+n) ? 'a' : B.includes(+n) ? 'nb' : '', sub: n => `value ${V[n]}` }) + facts({ 'Good paths': g });
    const mem = () => panel('👥', 'The groups: the largest value, and how often', chips(range(0, 5).filter(x => U[x] === x).map(x => [range(0, 5).filter(y => find(y) === x).join(' '), `${V[x]}, ${top[x]}×`])));
    add('init', 'Each node on its own is already a good path: **6**. The edges come sorted by the larger value of their two ends.', view(), mem());
    for (const i of S) { let [a, b] = E[i].map(find); const m = Math.max(...E[i].map(n => V[n])), A = range(0, 5).filter(y => find(y) === a), B = range(0, 5).filter(y => find(y) === b); if (V[a] < V[b]) [a, b] = [b, a]; const eq = V[a] === V[b], x = top[a], y = top[b]; if (eq) { g += x * y; top[a] += y; } U[b] = a; on.add(i);
      add(eq ? 'equal' : 'join', eq ? `The edge ${E[i].join('–')} has the value ${m}. Both sides have the maximum **${V[a]}**: ${x} on one side, and ${y} on the other. So **${x} × ${y} = ${x * y}** more.` : `The edge ${E[i].join('–')} has the value ${m}. The largest ones are ${V[a]} and ${V[b]}, so there’s **no new path**. From now on, ${V[a]} counts.`, view(i, A, B), mem(), { g: 1 }); }
    add('done', `**${g}** good paths: 6 single nodes, one between the 2s, and three between the 3s. 🎉`, view() + '', mem(), { win: 1 });
    return g;
  }, expect: 10,
  quiz: [['On the left, the maximum is 7, three times. On the right, it’s 7, four times. How many new paths are there?', ['7', '12', '21'], 1, 'Each 7 on the left with each one on the right: 3 × 4.'],
    ['Why do the edges with **small** values come first?', ['They’re cheaper', 'There are more of them', 'Later, a large value could block their way'], 2, 'If a 9 were in the group already, you couldn’t tell which 2s still reach each other.']],
  practice: [[1697, 'Checking Existence of Edge Length Limited Paths', 'checking-existence-of-edge-length-limited-paths', 'Hard'], [2503, 'Maximum Number of Points From Grid Queries', 'maximum-number-of-points-from-grid-queries', 'Hard'], [2316, 'Count Unreachable Pairs of Nodes in an Undirected Graph', 'count-unreachable-pairs-of-nodes-in-an-undirected-graph', 'Medium'], [3108, 'Minimum Cost Walk in Weighted Graph', 'minimum-cost-walk-in-weighted-graph', 'Hard']],
},
{
  id: 'primes-are-meeting-places', emoji: '🗝️', name: 'Primes are meeting places', group: 'The cheapest net',
  signal: 'Numbers are connected if they share a divisor', lc: [2709, 'Greatest Common Divisor Traversal', 'greatest-common-divisor-traversal', 'Hard'],
  idea: ['Two numbers are connected if they share a divisor larger than 1. Can you get from each number to every other one? With 100,000 numbers, there are five billion pairs. You can’t even **look at** all of them.',
    'So don’t connect the numbers with each other, but with their **prime factors**. 6 goes to 2 and 3, and 10 goes to 2 and 5. They meet at the 2. Each prime is a meeting place, and everybody who has it is there.',
    'A number up to 100,000 has at most six different prime factors. So a few edges per number are enough, instead of billions. If “everybody with everybody” is the problem, look for **what they share**, and make a node of it. After that, simply count the groups.'],
  track: 'The groups of numbers and primes together.', step: 'Connect each number with each of its prime factors.', why: 'Two numbers with a common divisor also have a common prime.', cost: 'O(n · number of primes up to √max).',
  problem: 'You may go from one number to another if their greatest common divisor is larger than 1. Can you get from each number to every other one? Here: `[6, 35, 10, 33]`.',
  trap: 'The number **1** has no primes. So it’s connected to nobody, and it’s only fine when it’s alone.',
  code: `def is_prime(number):
    return all(number % divisor for divisor in range(2, number))
PRIMES = list(filter(is_prime, range(2, 317)))
def canTraverseAllPairs(nums):
    if len(nums) == 1:
        return True
    root = {}
    def find(num):
        while root.setdefault(num, num) != num:
            root[num] = num = root[root[num]]
        return num
    if 1 in nums:¤init
        return False¤init
    for num in nums:
        rest = num¤join
        for prime in PRIMES:
            if prime * prime > rest:
                break
            if rest % prime == 0:¤join
                root[find(-prime)] = find(num)  # the place¤join
                while rest % prime == 0:
                    rest //= prime
        if rest > 1:¤join
            root[find(-rest)] = find(num)¤join
    return len({find(num) for num in nums}) == 1¤done`, jump: 'Next number ⏭',
  run(add) {
    const A = [6, 35, 10, 33], R = [2, 3, 5, 7, 11], P = {}, E = [], U = union(9); A.forEach((x, i) => P[x] = [36 + 64 * i, 36]); R.forEach((p, i) => P['p' + p] = [28 + 52 * i, 150]);
    const view = (x, f = []) => net(P, E.map(([a, b]) => [a, b, a === x ? 'hot' : 'good']), { h: 186, cls: n => n[0] === 'p' ? `sq ${f.includes(+n.slice(1)) ? 'a' : ''}` : +n === x ? 'now' : '' }).replace(/>p(\d+)</g, '>$1<') + facts({ Groups: new Set(A.map((_, i) => U.find(i))).size });
    const none = () => view();
    add('init', 'Above are the numbers, and below are the primes as **meeting places**. In the code, they get a minus: the place of the 2 is −2. Nobody is connected yet.', none(), '');
    A.forEach((x, i) => { const f = R.filter(p => x % p === 0), old = f.filter(p => E.some(e => e[1] === 'p' + p)); f.forEach(p => { E.push([x, 'p' + p]); U.join(i, 4 + R.indexOf(p)); }); const who = old.map(p => `At the ${p}, it meets ${list(E.filter(e => e[1] === 'p' + p && e[0] !== x).map(e => e[0]))}`); add('join', `**${x}** = ${f.join(' · ')}. ${who.length ? who.join('. ') + '. So they’re connected.' : 'Nobody else is there yet.'}`, view(x, f), '', { g: 1 }); });
    add('done', 'All the numbers are in **one group**. So you can get from everywhere to everywhere. 🎉', view() + facts({ Answer: 'yes' }), '', { win: 1 });
    return true;
  }, expect: true,
  quiz: [['What does 60 get connected to?', ['All of its 12 divisors', '2, 2, 3 and 5', '2, 3 and 5'], 2, '60 = 2 · 2 · 3 · 5. Each prime counts once, and other divisors aren’t needed.'],
    ['People know each other if they have a **language** in common. How do you build the graph?', ['An edge between any two people', 'A node for each language', 'One graph for each language'], 1, 'Connect each person with their languages. Then they meet there.']],
  practice: [[952, 'Largest Component Size by Common Factor', 'largest-component-size-by-common-factor', 'Hard'], [1627, 'Graph Connectivity With Threshold', 'graph-connectivity-with-threshold', 'Hard'], [3378, 'Count Connected Components in LCM Graph', 'count-connected-components-in-lcm-graph', 'Hard'], [3493, 'Properties Graph', 'properties-graph', 'Medium']],
},
// ------------------------------------------------------------------ bridges, and every road once
{
  id: 'is-there-another-way-back', emoji: '🌉', name: 'Is there another way back?', group: 'Bridges and long walks',
  signal: 'One broken connection, and the network falls apart', lc: [1192, 'Critical Connections in a Network', 'critical-connections-in-a-network', 'Hard'],
  idea: ['Which connections are **critical**? If one of them breaks, the network falls into two parts. You could take away each edge and test. But with 100,000 edges, that’s too slow. One single DFS is enough!',
    'Number the nodes in the order in which you find them. And each node also keeps a second number, `low`: the **oldest** node that you can get back to from here, without using the edge you came in on. If you see an old acquaintance, there’s a circle, and so there’s another way back.',
    'On the way back, look at the edge from a to b. If b can only get back to nodes that are **younger than a**, then this edge is the only connection: a bridge. If there’s another way back, the edge is on a circle, and nothing happens if it breaks.'],
  track: 'For each node: its number, and the oldest number it can get back to.', step: 'low[b] > number of a? Then a–b is a bridge.', why: 'An edge is a bridge exactly when it isn’t on any circle.', cost: 'O(nodes + edges), with one single DFS.',
  problem: 'Servers are connected with each other. Which connections are critical, so that some servers can’t reach each other anymore without them? The network is in the picture.',
  trap: 'Leave out the edge to the **parent**. Otherwise, each node could “get back”, and you’d find no bridges.',
  code: `import sys
sys.setrecursionlimit(200_000)
def criticalConnections(n, connections):
    graph = defaultdict(list)
    for node, neighbor in connections:
        graph[node].append(neighbor)
        graph[neighbor].append(node)
    number, low, bridges = {}, {}, []
    def explore(node, parent):
        number[node] = low[node] = len(number)¤go
        for neighbor in graph[node]:
            if neighbor == parent:
                continue
            if neighbor in number:  # an old acquaintance¤back
                low[node] = min(low[node], number[neighbor])¤back
            else:
                explore(neighbor, node)
                low[node] = min(low[node], low[neighbor])¤up
                if low[neighbor] > number[node]:¤up
                    bridges.append([node, neighbor])¤up
    explore(0, None)
    return bridges¤done`, jump: 'Next node ⏭',
  run(add) {
    const P = { 0: [32, 36], 1: [96, 92], 2: [32, 148], 3: [168, 92], 4: [232, 36], 5: [232, 148] }, E = [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 3]], G = range(0, 5).map(a => E.filter(e => e.includes(a)).map(([x, y]) => x === a ? y : x)), N = {}, L = {}, br = [], used = []; const is = (e, a, b) => e[0] === a && e[1] === b || e[0] === b && e[1] === a;
    const view = (a, b, c = 'hot') => net(P, E.map(e => [e[0], e[1], b !== undefined && is(e, a, b) ? c : br.some(x => is(e, ...x)) ? 'bad' : used.some(x => is(e, ...x)) ? 'good' : 'soft']), { h: 192, cls: n => +n === a ? 'now' : +n === b ? 'a' : n in N ? 'hit' : '', sub: n => n in N ? `${N[n]} | ${L[n]}` : '' }) + facts({ Bridges: br.length });
    const go = (a, p) => { N[a] = L[a] = Object.keys(N).length; if (p !== null) used.push([p, a]); add('go', `Node **${a}** gets the number **${N[a]}**. ${p === null ? 'Below it is the number, and behind the bar is `low`. At first, both are the same.' : 'So far, it only gets back to itself.'}`, view(a, p ?? undefined), '', { g: 1 });
      for (const b of G[a]) { if (b === p) continue; if (b in N) { if (N[b] > N[a]) continue; const o = L[a]; L[a] = Math.min(L[a], N[b]); used.push([a, b]); add('back', `From ${a}, you can see **${b}** again. That’s a circle! So \`low\` of ${a} goes from ${o} to **${L[a]}**.`, view(a, b), ''); }
        else { go(b, a); const o = L[a]; L[a] = Math.min(L[a], L[b]); if (L[b] > N[a]) { br.push([a, b]); add('up', `Back at ${a}. From ${b}, you only get back to number ${L[b]}, and ${a} has ${N[a]}. So there’s no other way: **${a}–${b} is a bridge!** 🌉`, view(a, b, 'bad'), '', { g: 1 }); } else add('up', `Back at ${a}. From ${b}, you get back to number ${L[b]}. That isn’t younger than ${a}, so the edge is on a circle.${L[a] < o ? ` And ${a} takes over the **${L[a]}**.` : ''}`, view(a, b), ''); } } };
    go(0, null); add('done', `Only **${br[0].join('–')}** is critical. All the others are on a circle. 🎉`, view(), '', { win: 1 });
    return br;
  }, expect: [[1, 3]],
  quiz: [['Node a has the number 4. From its child b, you get back to number 4 at best. Is a–b a bridge?', ['No, there’s a circle through a', 'Yes', 'Only if a is the start'], 0, 'low[b] = 4 isn’t larger than 4. So b gets back to a in another way.'],
    ['How many bridges does a **tree** with 10 nodes have?', ['None', '1', '9'], 2, 'A tree has no circles, so each of its 9 edges is a bridge.']],
  practice: [[1568, 'Minimum Number of Days to Disconnect Island', 'minimum-number-of-days-to-disconnect-island', 'Hard'], [2685, 'Count the Number of Complete Components', 'count-the-number-of-complete-components', 'Medium'], [1489, 'Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree', 'find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree', 'Hard'], [928, 'Minimize Malware Spread II', 'minimize-malware-spread-ii', 'Hard']],
},
{
  id: 'two-are-always-enough', emoji: '✌️', name: 'Two are always enough', group: 'Bridges and long walks',
  signal: 'A hard question, but the answer can only be tiny', lc: [1568, 'Minimum Number of Days to Disconnect Island', 'minimum-number-of-days-to-disconnect-island', 'Hard'],
  idea: ['How many cells of an island must you turn into water, until it’s no longer **one** island? You could try all sets of cells, and that’s hopeless. But first ask: how large can the answer be at all?',
    'Look at the island’s topmost row, and the leftmost cell in it. It has no neighbor above and none on the left. So it has **at most two** neighbors! Take these two away, and the corner stands alone. That means the answer is never larger than 2.',
    'Now it’s easy. Is it already not one island? Then 0. Is there one cell that splits it? Then 1. Otherwise 2, without any search. Before you optimize something difficult, look for an **upper limit**. Sometimes only a few cases are left.'],
  track: 'The number of islands.', step: 'Already split? 0. One cell enough? 1. Otherwise 2.', why: 'A corner cell has at most two neighbors, so two are always enough.', cost: 'O(cells²), because you count again for each cell.',
  problem: 'Each day, you may turn one cell of land into water. After how many days is there no longer **exactly one** island? Here, the island has 2 × 3 cells.',
  trap: 'An island with a **single cell** needs 1 day: then there are 0 islands, and that isn’t exactly one either.',
  code: `def minDays(grid):
    rows, cols = len(grid), len(grid[0])
    def islands():
        land = {(row, col) for row in range(rows)¤count
                for col in range(cols) if grid[row][col]}¤count
        count = 0¤count
        while land:
            cell = land.pop()¤count
            count, stack = count + 1, [cell]¤count
            while stack:
                row, col = stack.pop()
                neighbors = ((row + 1, col), (row - 1, col),
                             (row, col + 1), (row, col - 1))
                for cell in neighbors:
                    if cell in land:
                        land.remove(cell)
                        stack.append(cell)
        return count
    if islands() != 1:¤count
        return 0¤count
    for row, col in product(range(rows), range(cols)):
        if grid[row][col]:
            grid[row][col] = 0¤try
            if islands() != 1:¤try
                return 1¤try
            grid[row][col] = 1¤try
    return 2¤done`, jump: 'Next cell ⏭',
  run(add) {
    const G = [[0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0]], is = (L, i, j) => L.some(c => c[0] === i && c[1] === j);
    const view = (off = [], me = [], n = 1) => grid(G.map((r, i) => r.map((v, j) => v ? is(off, i, j) ? '🌊' : is(me, i, j) ? '🚩' : '🌱' : '')), (i, j) => !G[i][j] ? 'a' : is(off, i, j) ? 'now' : 'hit', 48) + facts({ Islands: n });
    add('count', 'Exactly one island. So 0 days aren’t enough.', view(), '');
    for (const [i, j] of [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3]]) add('try', i + j === 2 ? 'Turn the first cell into water. The other five are still connected, so it’s still **one** island. Put it back.' : `Row ${i}, column ${j}: ${i + j === 5 ? 'the last one. S' : 's'}till **one** island. Put it back.`, view([[i, j]]), '', { g: 1 });
    add('done', 'No single cell is enough. But the corner 🚩 has only **two** neighbors. Without them, it stands alone.', view([[1, 2], [2, 1]], [[1, 1]], 2), '', { g: 1 });
    add('done', 'So it’s always possible with two, and the answer is **2**. We didn’t have to try any pairs. 🎉', view([[1, 2], [2, 1]], [[1, 1]], 2) + facts({ Days: 2 }), '', { win: 1 });
    return 2;
  }, expect: 2,
  quiz: [['The cells could also be connected **diagonally**. How many neighbors does the leftmost cell of the topmost row have at most?', ['Two', 'Four', 'Eight'], 1, 'Right, below, below left, and below right. Then four are always enough.'],
    ['You want to separate one node from a graph. What’s a simple upper limit?', ['The number of its edges', 'Half of all the nodes', 'There’s none'], 0, 'Cut all of its edges, and it’s alone. So the smallest degree is always enough.']],
  practice: [[1192, 'Critical Connections in a Network', 'critical-connections-in-a-network', 'Hard'], [928, 'Minimize Malware Spread II', 'minimize-malware-spread-ii', 'Hard'], [924, 'Minimize Malware Spread', 'minimize-malware-spread', 'Hard'], [2685, 'Count the Number of Complete Components', 'count-the-number-of-complete-components', 'Medium']],
},
{
  id: 'stuck-means-the-end', emoji: '🐌', name: 'Stuck means the end', group: 'Bridges and long walks',
  signal: 'Use every edge exactly once', lc: [2097, 'Valid Arrangement of Pairs', 'valid-arrangement-of-pairs', 'Hard'],
  idea: ['You have to walk along **every road exactly once**. If you just start walking, you’ll get stuck at some point, although there are still roads left. With backtracking, you’d try out a huge number of ways.',
    'But getting stuck isn’t bad luck, it’s **information**! In such a walk, there’s only one place where you can get stuck first: at the end. So write this node down as the last one, take one step back, and look if there’s still a road left. If yes, walk on from there. If not, write this one down, too.',
    'So the walk is created **from back to front**, and the detours insert themselves in the right place. Now only the start is missing: it’s the node with one more road going out than coming in. If there’s none, the walk is a circle, and you can start at any node.'],
  track: 'A stack with the way so far, and the finished part from the back.', step: 'Still a road? Walk on. Stuck? Write it down, and go back.', why: 'Whoever gets stuck has no road left, so nothing can come after it.', cost: 'O(edges): each road once there and once back.',
  problem: 'Arrange the pairs [a, b] so that each one begins with the number that the previous one ended with. There’s always a solution. Here: [1,2], [2,3], [3,1], [2,5], [5,2] and [1,4].',
  trap: 'Write a node down only when you’re **stuck**, and not when you arrive. And at the end, turn everything around.',
  code: `def validArrangement(pairs):
    graph, extra = defaultdict(list), Counter()¤init
    for node, after in pairs:
        graph[node].append(after)¤init
        extra[node] += 1  # one more goes out¤init
        extra[after] -= 1¤init
    start = next((node for node in extra if extra[node] == 1),¤init
                 pairs[0][0])¤init
    stack, walk = [start], []¤init
    while stack:
        roads = graph[stack[-1]]
        if roads:
            stack.append(roads.pop())¤go
        else:
            walk.append(stack.pop())¤stuck
    walk.reverse()¤done
    return [[node, after] for node, after in pairwise(walk)]¤done`, jump: 'Next step ⏭',
  run(add) {
    const P = { 1: [40, 92], 2: [150, 36], 3: [110, 160], 4: [40, 176], 5: [232, 100] }, E = [[1, 2], [2, 3], [3, 1], [2, 5], [5, 2], [1, 4]], used = new Set(), S = [1], W = [];
    const view = (i = -1, cur) => net(P, E.map(([a, b], k) => [a, b, k === i ? 'hot' : used.has(k) ? 'soft' : '', undefined, a + b === 7 ? 16 : 0]), { h: 210, dir: 1, cls: n => +n === cur ? 'now' : '' });
    const mem = () => panel('🥞', 'The way so far', chips(S.map(x => [x]), 'Empty')) + panel('📜', 'The walk, from the back', chips(W.map(x => [x]), 'Nothing yet'));
    add('init', 'Two roads go out of node **1**, and only one comes in. So we start there. Used roads are dashed.', view(-1, 1), mem());
    while (S.length) { const a = S.at(-1), i = E.map((e, k) => k).filter(k => E[k][0] === a && !used.has(k)).at(-1); if (i !== undefined) { used.add(i); S.push(E[i][1]); add('go', `There’s still a road at ${a}. Walk to **${E[i][1]}**.`, view(i, E[i][1]), mem(), { g: 1 }); } else { S.pop(); W.push(a); add('stuck', W.length === 1 ? `**Stuck** at ${a}, although there are many roads left. So ${a} is the **end** of the walk. One step back.` : `No road left at ${a}. Write it down **before** the others${S.length ? ', and go back' : ''}.`, view(-1, S.at(-1)), mem(), W.length < 3 ? { g: 1 } : {}); } }
    const last = mem(); W.reverse(); const out = W.slice(1).map((b, i) => [W[i], b]); add('done', `Turned around: **${W.join(' → ')}**. Each of the six roads exactly once. 🎉`, view() + facts({ Walk: W.join(' ') }), last, { win: 1 });
    return out;
  }, expect: [[1, 2], [2, 5], [5, 2], [2, 3], [3, 1], [1, 4]],
  quiz: [['Each node has as many roads going out as coming in. Where do you start?', ['Nowhere, because there’s no solution', 'At the node with the most roads', 'Anywhere, the walk is a circle'], 2, 'The walk ends where it began, as long as all the roads are connected.'],
    ['In “Reconstruct Itinerary”, you want the **alphabetically first** walk. What changes?', ['You try all the walks and sort them', 'You always take the smallest goal first', 'You start with the last airport'], 1, 'Sort the goals, and take the smallest one that’s left. The rest stays the same.']],
  practice: [[332, 'Reconstruct Itinerary', 'reconstruct-itinerary', 'Hard'], [753, 'Cracking the Safe', 'cracking-the-safe', 'Hard'], [2508, 'Add Edges to Make Degrees of All Nodes Even', 'add-edges-to-make-degrees-of-all-nodes-even', 'Hard'], [1743, 'Restore the Array From Adjacent Pairs', 'restore-the-array-from-adjacent-pairs', 'Medium']],
},
{
  id: 'the-overlap-is-the-node', emoji: '🔐', name: 'The overlap is the node', group: 'Bridges and long walks',
  signal: 'A string that contains every possible code', lc: [753, 'Cracking the Safe', 'cracking-the-safe', 'Hard'],
  idea: ['A safe opens as soon as the **last n digits** that you typed are the right code. You want one short string that contains every possible code. In the best case, each new digit completes a new code. Is that really possible?',
    'The obvious idea: each code is a node, and you want to visit all of them once. But that’s a hard problem. So turn it around: the last **n − 1 digits** are the node, and each code is a **road**. If you’re at 01 and type a 1, you use the road 011, and then you’re at 11.',
    'Now you want to use each **road** once, and that’s easy. Each node has k roads going out and k coming in, so there’s a round trip. And there’s even a simple rule: always type the **largest** digit that gives a new code. That keeps the 0 for last, the way back to the start.'],
  track: 'The string, and the codes that are already in it.', step: 'Append the largest digit that gives a new code.', why: 'The road with the 0 is the last way out. So you only get stuck when everything is done.', cost: 'O(kⁿ · k): one digit for each code.',
  problem: 'A code has n digits, each from 0 to k − 1. Find the shortest string that contains every code. Here: n = 3 and k = 2.',
  trap: 'The string has kⁿ + n − 1 digits, and not kⁿ, because the **first** code needs n digits.',
  code: `def crackSafe(n, k):
    text = '0' * n¤init
    seen = {text}¤init
    while len(seen) < k ** n:
        node = text[len(text) - n + 1:]¤type
        for digit in reversed(range(k)):¤type
            code = node + str(digit)¤type
            if code not in seen:¤type
                seen.add(code)¤type
                text += str(digit)¤type
                break
    return text¤done`, jump: 'Next digit ⏭',
  run(add) {
    const P = { '00': [40, 100], '01': [132, 56], '11': [224, 100], '10': [132, 146] }, E = []; for (const a of ['00', '01', '10', '11']) for (const d of '01') E.push([a, a[1] + d, d]); const seen = new Set(['000']); let t = '000';
    const view = (c, n) => net(P, E.map(([a, b, d]) => [a, b, a + d === c ? 'hot' : seen.has(a + d) ? 'good' : '', d, a + b === '0110' || a + b === '1001' ? 14 : 0]), { h: 200, dir: 1, cls: x => x === n ? 'now' : '' }) + row([...t], { label: 'The string', max: 26, cls: i => i > t.length - 4 ? 'a slim' : 'slim' });
    add('init', 'We begin with **000**. The nodes are the last two digits, and each road is a code with three.', view('000', '00'), '');
    while (seen.size < 8) { const n = t.slice(-2), one = !seen.has(n + 1), c = n + (one ? 1 : 0); seen.add(c); t += c[2]; add('type', one ? `We’re at ${n}. Type a **1**: that’s the new code ${c}.` : `We’re at ${n}. The code ${n}1 is already there, so type a **0**: ${c}.`, view(c, c.slice(1)), '', { g: 1 }); }
    add('done', `All eight codes are in **${t}**. That’s 10 digits, and not 24. 🎉`, view('', '00') + facts({ Digits: t.length }), '', { win: 1 });
    return t;
  }, expect: '0001110100',
  quiz: [['The code has 4 digits, each from 0 to 9. How long is the shortest string?', ['10,000 digits', '40,000 digits', '10,003 digits'], 2, '10⁴ codes, plus the 3 digits at the beginning.'],
    ['Why are the codes the **roads**, and not the nodes?', ['There are fewer codes than nodes', 'A walk over each road once is easy', 'Roads can’t be used twice'], 1, 'The first one is an Euler walk, and the second one a Hamilton path. That’s a huge difference.']],
  practice: [[2097, 'Valid Arrangement of Pairs', 'valid-arrangement-of-pairs', 'Hard'], [332, 'Reconstruct Itinerary', 'reconstruct-itinerary', 'Hard'], [1238, 'Circular Permutation in Binary Representation', 'circular-permutation-in-binary-representation', 'Medium'], [2508, 'Add Edges to Make Degrees of All Nodes Even', 'add-edges-to-make-degrees-of-all-nodes-even', 'Hard']],
},
{
  id: 'only-the-odd-ones-matter', emoji: '🧦', name: 'Only the odd ones matter', group: 'Bridges and long walks',
  signal: 'Make all the degrees even', lc: [2508, 'Add Edges to Make Degrees of All Nodes Even', 'add-edges-to-make-degrees-of-all-nodes-even', 'Hard'],
  idea: ['Each node should have an **even** number of edges, and you may add at most two new ones. There can be 100,000 nodes, so there are billions of possible edges. Which ones do you have to try?',
    'Nodes that are already even don’t matter. Each new edge changes exactly **two** nodes. So two new edges can repair at most **four** odd ones. If there are more, it’s impossible right away. And there can’t be one or three of them, because the sum of all degrees is always even.',
    'So only three cases are left: 0, 2, or 4 odd ones. With 4, there are only **three ways** to make pairs. With 2, connect them directly, or over a third node. Questions about even and odd often look huge, and then a handful of cases remain.'],
  track: 'The nodes with an odd number of edges.', step: '0: done. 2: directly, or over a third one. 4: try three pairings.', why: 'Each edge changes the parity of exactly two nodes.', cost: 'O(nodes + edges).',
  problem: 'Can you add **at most two** edges, so that each node has an even degree? No edge may be there twice, and no node may be connected to itself. The number of edges is below each node.',
  trap: 'An edge that’s **already there** can’t be added again. So test whether the pair is free.',
  code: `def isPossible(n, edges):
    graph = [set() for _ in range(n + 1)]¤odd
    for a, b in edges:
        graph[a].add(b)¤odd
        graph[b].add(a)¤odd
    odd = [node for node in range(1, n + 1)¤odd
           if len(graph[node]) % 2]¤odd
    def free(a, b):
        return b not in graph[a]
    if len(odd) == 2:
        a, b = odd
        return free(a, b) or any(
            free(a, node) and free(node, b)
            for node in range(1, n + 1) if node not in odd)
    if len(odd) == 4:
        a, b, c, d = odd¤pair
        return (free(a, b) and free(c, d) or¤pair
                free(a, c) and free(b, d) or¤pair
                free(a, d) and free(b, c))¤pair
    return not odd`, jump: 'Next pairing ⏭',
  run(add) {
    const P = { 1: [60, 80], 2: [28, 186], 3: [204, 80], 4: [236, 186], 5: [132, 24] }, E = [[1, 2], [3, 4], [1, 3], [1, 5], [3, 5]], deg = n => E.filter(e => e.includes(+n)).length, has = (a, b) => E.some(e => e.includes(a) && e.includes(b));
    const view = (N = []) => net(P, [...E.map(([a, b]) => [a, b, N.some(x => x.includes(a) && x.includes(b)) ? 'bad' : '']), ...N.filter(x => !has(...x)).map(([a, b]) => [a, b, 'hot'])], { h: 226, cls: n => deg(n) % 2 ? 'now' : 'hit', sub: n => s1(deg(n), 'edge') });
    add('odd', 'Count the edges of each node. The yellow ones are **odd**: 1, 2, 3 and 4. Node 5 is fine, so forget about it.', view() + facts({ Odd: 4 }), '');
    for (const N of [[[1, 2], [3, 4]], [[1, 3], [2, 4]], [[1, 4], [2, 3]]]) { const no = N.filter(x => has(...x)), t = N.map(x => x.join('–')); add('pair', no.length ? `Pair **${t[0]}** and **${t[1]}**? ${list(no.map(x => x.join('–')))} ${no.length > 1 ? 'are' : 'is'} already there. **No.**` : `Pair **${t[0]}** and **${t[1]}**? Both are free. **Yes!**`, view(N) + facts({ Odd: 4 }), '', { g: 1 }); }
    add('pair', 'With these two edges, all the degrees are even. There were only **three** pairings to test. 🎉', view([[1, 4], [2, 3]]) + facts({ Possible: 'yes' }), '', { win: 1 });
    return true;
  }, expect: true,
  quiz: [['Exactly **six** nodes are odd. Are two new edges enough?', ['Yes, with luck', 'Never', 'Only if they’re neighbors'], 1, 'Two edges have four ends. So at least two nodes stay odd.'],
    ['When can you walk along every road (in both directions allowed) **exactly once**?', ['With 0 or 2 odd nodes', 'With at least 4 odd nodes', 'Only if all the nodes are odd'], 0, 'You leave the start one extra time, and you enter the end one extra time. Everywhere else, in and out cancel out.']],
  practice: [[2097, 'Valid Arrangement of Pairs', 'valid-arrangement-of-pairs', 'Hard'], [1791, 'Find Center of Star Graph', 'find-center-of-star-graph', 'Easy'], [1615, 'Maximal Network Rank', 'maximal-network-rank', 'Medium'], [2997, 'Minimum Number of Operations to Make Array XOR Equal to K', 'minimum-number-of-operations-to-make-array-xor-equal-to-k', 'Medium']],
},
{
  id: 'begin-in-the-middle', emoji: '🎻', name: 'Begin in the middle', group: 'Bridges and long walks',
  signal: 'A short path with exactly four nodes', lc: [2242, 'Maximum Score of a Node Sequence', 'maximum-score-of-a-node-sequence', 'Hard'],
  idea: ['Find four nodes in a row, a–b–c–d, with the largest sum. If you begin at a, there are far too many ways to go on. But why begin at the end? The **middle edge** b–c is something you can simply try out: there are only as many as there are edges.',
    'Now a must be a neighbor of b, and d a neighbor of c, and both as large as possible. But careful: the best neighbor of b could be **c itself**. Or a and d could be the same node. So the very best one isn’t always allowed.',
    'How many do you have to remember? At most **two** are forbidden: c, and the one that the other side wants. So the best **three** neighbors of each node are always enough. That’s the general rule: if k things can be in the way, keep the best k + 1.'],
  track: 'The three best neighbors of each node.', step: 'For each middle edge, try 3 × 3 combinations.', why: 'Only two can be forbidden, so one of the best three always fits.', cost: 'O(edges · 9), plus finding the best three.',
  problem: 'Each node has points. Find four **different** nodes in a row, each connected to the next one, with the largest sum. If there’s none, return −1. The points are below the nodes.',
  trap: 'Test all three: a isn’t c, d isn’t b, **and** a isn’t d.',
  code: `def maximumScore(scores, edges):
    graph = [[] for _ in scores]
    for first, second in edges:
        graph[first].append(second)
        graph[second].append(first)
    best = [nlargest(3, near, key=lambda node: scores[node])¤top
            for near in graph]¤top
    answer = -1¤top
    for second, third in edges:¤mid
        pairs = product(best[second], best[third])¤mid
        for first, fourth in pairs:¤mid
            if len({first, second, third, fourth}) == 4:¤mid
                total = (scores[first] + scores[second]¤mid
                         + scores[third] + scores[fourth])¤mid
                answer = max(answer, total)¤mid
    return answer¤done`, jump: 'Next middle ⏭',
  run(add) {
    const V = [5, 2, 9, 8, 4], E = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4]], G = V.map((_, a) => E.filter(e => e.includes(a)).map(([x, y]) => x === a ? y : x).sort((x, y) => V[y] - V[x]).slice(0, 3)); let ans = -1, win = [];
    const view = (Q = [], M = []) => net(FIVE, E.map(([a, b]) => { const m = M.includes(a) && M.includes(b), q = Q.length && [[0, 1], [2, 3]].some(([i, j]) => [Q[i], Q[j]].includes(a) && [Q[i], Q[j]].includes(b)); return [a, b, m ? 'hot' : q ? 'good' : 'soft']; }), { h: 194, cls: n => M.includes(+n) ? 'now' : Q.includes(+n) ? 'hit' : '', sub: n => s1(V[n], 'point') }) + facts({ Best: num(ans) });
    const mem = () => panel('🥇', 'The best three neighbors', chips(G.map((g, n) => [n, g.join(', ')])));
    add('top', 'For each node, keep the **three** neighbors with the most points, the best one first.', view(), mem());
    for (const [b, c] of E) { let t = -1, Q = []; for (const a of G[b]) for (const d of G[c]) if (a !== c && d !== b && a !== d) { const s = V[a] + V[b] + V[c] + V[d]; if (s > t) { t = s; Q = [a, b, c, d]; } } const up = t > ans; if (up) { ans = t; win = Q; } add('mid', t < 0 ? `The middle **${b}–${c}**: ${G[c].filter(x => x !== b).length && G[b].filter(x => x !== c).length ? 'no pair of outer nodes fits' : `one of them has no other neighbor`}. So there are no four nodes here.` : `The middle **${b}–${c}**. The best outer ones that fit are ${Q[0]} and ${Q[3]}: ${Q.map(x => V[x]).join(' + ')} = **${t}**${up ? ', a new best' : ''}.`, view(Q, [b, c]), mem(), { g: 1 }); }
    add('done', `The best row is **${win.join('–')}**, with **${ans}** points. 🎉`, view(win, win.slice(1, 3)), mem(), { win: 1 });
    return ans;
  }, expect: 26,
  quiz: [['Up to **three** neighbors can be forbidden. How many do you keep for each node?', ['3', '4', 'All of them'], 1, 'Even if three are in the way, one is left.'],
    ['A path has **three** nodes, a–b–c. What do you try out?', ['Every pair a and c', 'The first node a', 'The middle node b'], 2, 'Then a and c are simply the two best neighbors of b.']],
  practice: [[2077, 'Paths in Maze That Lead to Same Room', 'paths-in-maze-that-lead-to-same-room', 'Medium', 1], [1761, 'Minimum Degree of a Connected Trio in a Graph', 'minimum-degree-of-a-connected-trio-in-a-graph', 'Hard'], [1782, 'Count Pairs Of Nodes', 'count-pairs-of-nodes', 'Hard'], [1615, 'Maximal Network Rank', 'maximal-network-rank', 'Medium']],
},
];
const CLASSICS = [
  [[743, 'Network Delay Time', 'network-delay-time', 'Medium'], 'Dijkstra from the start. The answer is the largest distance.'],
  [[332, 'Reconstruct Itinerary', 'reconstruct-itinerary', 'Hard'], 'Stuck means the end: write it down, and turn everything around.'],
  [[1584, 'Min Cost to Connect All Points', 'min-cost-to-connect-all-points', 'Medium'], 'Prim: always add the point that’s closest to the net.'],
  [[778, 'Swim in Rising Water', 'swim-in-rising-water', 'Hard'], 'Dijkstra with max instead of +. The highest step counts.'],
  [[269, 'Alien Dictionary', 'alien-dictionary', 'Hard', 1], 'The first different letter of two neighbors is an arrow. Then sort.'],
  [[787, 'Cheapest Flights Within K Stops', 'cheapest-flights-within-k-stops', 'Medium'], 'Bellman–Ford: k + 1 rounds, each with a copy of the prices.'],
];
if (typeof module !== 'undefined') module.exports = { LESSONS, CLASSICS };
