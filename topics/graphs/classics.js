// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
200: { under: 'name-the-islands', emoji: '🏝️', test: 'numIslands([[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]])', cost: 'O(m · n) time and memory.',
  ask: 'In the grid, 1 is land and 0 is water. Land that touches above, below or at the side belongs together. How many islands are there?',
  idea: ['Walk over the grid until you find land. That’s a **new island**. Now explore it completely, and sink every cell of it. Then you’ll never count it again.', 'To explore, go from cell to cell to all four neighbors, until there’s only water around. Each cell is sunk only once, so it’s fast.'],
  code: `def numIslands(grid):
    rows, cols = len(grid), len(grid[0])¤init
    def sink(row, col):
        if (0 <= row < rows and 0 <= col < cols¤sink
                and str(grid[row][col]) == '1'):¤sink
            grid[row][col] = '0'¤sink
            sink(row + 1, col)¤sink
            sink(row - 1, col)¤sink
            sink(row, col + 1)¤sink
            sink(row, col - 1)¤sink
    count = 0¤init
    for row in range(rows):
        for col in range(cols):
            if str(grid[row][col]) == '1':¤found!
                count += 1¤found
                sink(row, col)¤sink
    return count¤done`,
  run(s) {
    const G = [[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]], D = []; let n = 0; const has = (r, c) => D.some(d => d[0] === r && d[1] === c); const v = is => [grid(G, { is: { ...is, hit: (r, c) => G[r][c] && has(r, c), dim: (r, c) => !G[r][c] } }), facts({ Islands: n })];
    s('init', 'We look at the cells one after the other, row by row.', ...v({}));
    const T = { '0,0': 'Sink this cell first, so that we never count it again. Then look below, above, right and left.', '1,0': '**Below** is more land. Sink it, too. Around it, there’s nothing new.', '0,1': 'Go back to the first cell. On the **right** is land. Sink it. The first island is done.', '1,3': 'Sink it, and look below, above, right and left.', '2,3': '**Below** is more land. Sink it.', '2,2': 'Below and on the right, the grid ends. But on the **left** is one more cell. Now this island is done, too.' };
    const sink = (r, c) => { if (!G[r]?.[c] || has(r, c)) return; D.push([r, c]); s('sink', T[`${r},${c}`], ...v({ now: [[r, c]] })); sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1); };
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (G[r][c] && !has(r, c)) { n++; s('found', `Here’s land that we don’t know yet: **island ${n}**.`, ...v({ now: [[r, c]] })); sink(r, c); }
    s('done', `There are **${n}** islands. 🎉`, ...v({})); return n; } },
695: { under: 'name-the-islands', emoji: '📐', test: 'maxAreaOfIsland([[0, 1, 0, 0], [1, 1, 0, 1], [0, 1, 0, 1]])', cost: 'O(m · n) time and memory.',
  ask: 'How many cells does the largest island have?',
  idea: ['It’s the same walk as with “Number of Islands”. But this time, the walk also **returns something**: the number of cells.', 'Each cell says: “me, plus everything that my four neighbors find”. Water returns 0, and so does land that’s already counted.'],
  code: `def maxAreaOfIsland(grid):
    rows, cols = len(grid), len(grid[0])¤init
    def area(row, col):
        if (not (0 <= row < rows and 0 <= col < cols)
                or grid[row][col] == 0):
            return 0
        grid[row][col] = 0  # don't count it twice¤go
        return (1 + area(row + 1, col) + area(row - 1, col)¤go!
                + area(row, col + 1) + area(row, col - 1))¤go
    return max(area(row, col) for row in range(rows)¤init
               for col in range(cols))¤init`,
  run(s) { const G = [[0, 1, 0, 0], [1, 1, 0, 1], [0, 1, 0, 1]], D = {}; let best = 0, k; const v = is => [grid(G.map((w, r) => w.map((x, c) => D[r * 4 + c] || (x ? '' : 0))), { is: { ...is, hit: (r, c) => D[r * 4 + c], a: (r, c) => G[r][c], dim: () => 1 } }), facts({ 'This island': k || '–', Best: best })]; s('init', 'Blue is land. We count each island completely.', ...v({})); const go = (r, c) => { if (r < 0 || c < 0 || r > 2 || c > 3 || !G[r][c] || D[r * 4 + c]) return; D[r * 4 + c] = ++k; best = Math.max(best, k); s('go', k === 1 ? 'A new island. This is its **1st** cell.' : `Go on to a neighbor. That’s cell number **${k}**.`, ...v({ now: [[r, c]] })); go(r + 1, c); go(r - 1, c); go(r, c + 1); go(r, c - 1); }; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (G[r][c] && !D[r * 4 + c]) { k = 0; go(r, c); } s('init', `The largest one has **${best}** cells. 🎉`, ...v({})); return best; } },
133: { under: 'leave-a-timestamp', emoji: '🧬', fig: 'Four nodes in a ring', test: 'cloneGraph([[2, 4], [1, 3], [2, 4], [1, 3]])', cost: 'O(n + E) time, and O(n) memory.',
  ask: 'Copy a graph completely. Each node has a value and a list of neighbors.',
  idea: ['While you’re copying, you’ll come back to nodes that you already know, because the graph has rings. Without a memory, you’d run in circles forever.', 'So keep a **dictionary from old to new**. If a node is in there, return its copy. If not, make a copy, write it down **immediately**, and only then copy its neighbors.'],
  trap: 'Write the copy down before you go to the neighbors. If you do it afterward, a neighbor asks for it too early, and you run in circles.',
  code: `def cloneGraph(node):
    copy = {}¤init
    def clone(old):
        if old in copy:¤known
            return copy[old]¤known
        copy[old] = Node(old.val)  # write it down¤make!
        copy[old].neighbors = [clone(neighbor)¤make
                               for neighbor in old.neighbors]¤make
        return copy[old]
    return clone(node) if node else None¤done`,
  run(s) { const at = { 1: [15, 0], 2: [85, 0], 3: [85, 80], 4: [15, 80] }, E = [[1, 2], [2, 3], [3, 4], [4, 1]], N = { 1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3] }, D = [], L = []; const v = (now, k) => [net(at, E, { label: 'The original', is: { now, a: k } }), net(Object.fromEntries(Object.entries(at).map(([a, b]) => [a + '′', b])), E.map(e => e.map(x => x + '′')), { label: 'The copy', is: { hit: x => D.includes(+x[0]), none: () => 1 }, line: e => L.includes([+e[0][0], +e[1][0]].sort().join('')) ? 'good' : 'soft' })]; s('init', 'There are no copies yet.', ...v()); let kn = 0; const go = (x, from) => { if (D.includes(x)) { if (from) L.push([from, x].sort().join('')); if (kn++ < 1 || x === 1 && from === 4) s('known', `${from} asks for its neighbor ${x}. We **already have** that copy, so just connect it.`, ...v(from, x)); return; } D.push(x); if (from) L.push([from, x].sort().join('')); s('make', `Node **${x}** is new. Make a copy, and write it down immediately.`, ...v(x)); N[x].forEach(y => go(y, x)); }; go(1); s('done', 'All the nodes and all the lines are copied. 🎉', ...v()); return [[2, 4], [1, 3], [2, 4], [1, 3]]; } },
286: { under: 'grow-until-you-touch', emoji: '🚪', test: 'wallsAndGates([[inf, -1, 0], [inf, inf, inf], [inf, -1, inf], [0, -1, inf]])', cost: 'O(m · n) time and memory.',
  ask: 'There are gates (0), walls (−1) and empty rooms (∞). Write the distance to the **nearest gate** into each empty room.',
  idea: ['Don’t start from each room. Turn it around, and start from **all the gates at the same time**. Put them all into one queue.', 'Then the wave spreads step by step. The first wave that reaches a room comes from its nearest gate. So you only need to write each room once.'],
  code: `def wallsAndGates(rooms):
    rows, cols = len(rooms), len(rooms[0])
    queue = deque((row, col) for row in range(rows)¤init
                  for col in range(cols)¤init
                  if rooms[row][col] == 0)  # all gates¤init!
    while queue:
        row, col = queue.popleft()¤go
        for near_row, near_col in (¤go
                (row + 1, col), (row - 1, col),¤go
                (row, col + 1), (row, col - 1)):¤go
            if (0 <= near_row < rows and 0 <= near_col < cols¤go
                    and rooms[near_row][near_col] == inf):¤go
                steps = rooms[row][col] + 1¤go
                rooms[near_row][near_col] = steps¤go
                queue.append((near_row, near_col))¤go`,
  run(s) { const I = Infinity, G = [[I, -1, 0], [I, I, I], [I, -1, I], [0, -1, I]]; let q = []; const v = d => grid(G.map(w => w.map(x => x === -1 ? '🧱' : x === I ? '∞' : x === 0 ? '🚪' : x)), { is: { now: (r, c) => d && G[r][c] === d, hit: (r, c) => G[r][c] >= 0 && G[r][c] < I, dim: (r, c) => G[r][c] < 0, ghost: () => 1 } }); G.forEach((w, r) => w.forEach((x, c) => x === 0 && q.push([r, c]))); s('init', 'Both gates start at the same time.', v()); let d = 0; while (q.length) { const nx = []; d++; for (const [r, c] of q) for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (G[a]?.[b] === I) { G[a][b] = d; nx.push([a, b]); } q = nx; if (q.length) s('go', `Wave **${d}** reaches ${s1(q.length, 'room')}. They’re ${s1(d, 'step')} away from a gate.`, v(d)); } s('go', 'No room is left over. 🎉', v()); return G; } },
994: { under: 'grow-until-you-touch', emoji: '🍊', test: 'orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]])', cost: 'O(m · n) time and memory.',
  ask: 'Rotten oranges (2) infect their fresh neighbors (1) every minute. After how many minutes is everything rotten? If some stay fresh, return −1.',
  idea: ['All the rotten oranges infect at the same time. So put **all of them** into the queue at the start. One round of the queue is then exactly one minute.', 'Also count the fresh ones. If the count reaches 0, you’re done. If the queue gets empty before that, some oranges can’t be reached.'],
  code: `def orangesRotting(grid):
    rows, cols = len(grid), len(grid[0])
    cells = [(row, col) for row in range(rows)
             for col in range(cols)]
    wave = [(row, col) for row, col in cells¤init
            if grid[row][col] == 2]¤init
    fresh = sum(grid[row][col] == 1 for row, col in cells)¤init
    minutes = 0¤init
    while wave and fresh:
        next_wave = []
        for row, col in wave:¤go!
            for near_row, near_col in (¤go
                    (row + 1, col), (row - 1, col),¤go
                    (row, col + 1), (row, col - 1)):¤go
                if (0 <= near_row < rows¤go
                        and 0 <= near_col < cols¤go
                        and grid[near_row][near_col] == 1):¤go
                    grid[near_row][near_col] = 2¤go
                    fresh -= 1¤go
                    next_wave.append((near_row, near_col))¤go
        wave = next_wave¤go
        minutes += 1¤go
    return -1 if fresh else minutes¤done`,
  run(s) { const G = [[2, 1, 1], [1, 1, 0], [0, 1, 1]]; let q = [[0, 0]], f = 6, t = 0; const v = is => [grid(G.map(w => w.map(x => ['', '🍊', '🦠'][x])), { is: { ...is, bad: (r, c) => G[r][c] === 2, dim: (r, c) => !G[r][c] } }), facts({ Minutes: t, Fresh: f })]; s('init', 'One orange is rotten, and six are fresh.', ...v({})); while (q.length && f) { const nx = []; for (const [r, c] of q) for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (G[a]?.[b] === 1) { G[a][b] = 2; f--; nx.push([a, b]); } q = nx; t++; s('go', `Minute **${t}**: ${s1(q.length, 'orange')} ${q.length > 1 ? 'are' : 'is'} infected.`, ...v({ now: q })); } s('done', `No fresh ones are left. It took **${t}** minutes. 🎉`, ...v({})); return t; } },
417: { under: 'walk-the-arrows-backward', emoji: '🌊', test: 'pacificAtlantic([[1, 2, 3], [8, 9, 4], [7, 6, 5]])', cost: 'O(m · n) time and memory.',
  ask: 'Water flows to neighbors that are lower or equally high. The Pacific is at the top and at the left, the Atlantic at the bottom and at the right. From which cells does water reach **both** oceans?',
  idea: ['Letting it rain on each cell takes far too long. Turn it around: begin **at the ocean**, and climb up the hills, always to cells that are at least as high.', 'Do that once for each ocean. Whatever you can reach from there can also send its water back there. The answer is the cells that are in **both sets**.'],
  code: `def pacificAtlantic(heights):
    rows, cols = len(heights), len(heights[0])
    def climb(cells):
        seen, todo = set(cells), list(cells)¤climb
        while todo:
            row, col = todo.pop()¤climb
            for near_row, near_col in (¤climb
                    (row + 1, col), (row - 1, col),¤climb
                    (row, col + 1), (row, col - 1)):¤climb
                if not (0 <= near_row < rows¤climb
                        and 0 <= near_col < cols):¤climb
                    continue¤climb
                near_height = heights[near_row][near_col]¤climb
                if near_height < heights[row][col]:¤climb!
                    continue  # that would be downhill¤climb
                if (near_row, near_col) not in seen:¤climb
                    seen.add((near_row, near_col))¤climb
                    todo.append((near_row, near_col))¤climb
        return seen
    top = [(0, col) for col in range(cols)]¤init
    left = [(row, 0) for row in range(rows)]¤init
    bottom = [(rows - 1, col) for col in range(cols)]¤init
    right = [(row, cols - 1) for row in range(rows)]¤init
    both = climb(top + left) & climb(bottom + right)¤both
    return [list(cell) for cell in sorted(both)]¤both`,
  run(s) { const H = [[1, 2, 3], [8, 9, 4], [7, 6, 5]], S = { P: [], A: [] }; const g = (is, label) => grid(H, { is, label }), in_ = X => (r, c) => X.includes(r * 3 + c); s('init', 'The Pacific touches the top and the left side. The Atlantic touches the bottom and the right side.', g({ a: (r, c) => !r || !c }, 'At the Pacific'), g({ nb: (r, c) => r === 2 || c === 2 }, 'At the Atlantic')); for (const [k, nm, st, col] of [['P', 'Pacific', (r, c) => !r || !c, 'a'], ['A', 'Atlantic', (r, c) => r === 2 || c === 2, 'nb']]) { const X = S[k]; let q = []; range(0, 2).forEach(r => range(0, 2).forEach(c => { if (st(r, c)) { X.push(r * 3 + c); q.push([r, c]); } })); s('climb', `We begin at the **${nm}**, with ${X.length} cells.`, g({ [col]: in_(X) })); while (q.length) { const nx = []; for (const [r, c] of q) for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (H[a]?.[b] >= H[r][c] && !X.includes(a * 3 + b)) { X.push(a * 3 + b); nx.push([a, b]); } if (nx.length) s('climb', `From here, we can climb up to the **${list(nx.map(([a, b]) => H[a][b]))}**.`, g({ now: nx, [col]: in_(X) })); q = nx; } } const B = S.P.filter(x => S.A.includes(x)).sort((a, b) => a - b); s('both', `**${B.length}** cells are in both sets: ${list(B.map(x => H[x / 3 | 0][x % 3]))}. 🎉`, g({ hit: in_(B), a: in_(S.P), nb: in_(S.A) })); return B.map(x => [x / 3 | 0, x % 3]); } },
130: { under: 'walk-the-arrows-backward', emoji: '🛡️', test: 'solve([["X", "X", "X", "X", "X"], ["X", "O", "O", "X", "O"], ["X", "X", "X", "O", "O"], ["X", "X", "X", "X", "X"]])', cost: 'O(m · n) time and memory.',
  ask: 'A group of O’s that’s completely surrounded by X’s is captured and turns into X’s. Groups that touch the border stay.',
  idea: ['Finding out whether a group is surrounded is annoying. The opposite is easy: a group is safe if it **touches the border**.', 'So begin at the O’s on the border, and mark everything that’s connected to them as safe. All the other O’s are captured. At the end, turn the marks back into O’s.'],
  code: `def solve(board):
    rows, cols = len(board), len(board[0])
    def save(row, col):
        if (0 <= row < rows and 0 <= col < cols¤save
                and board[row][col] == 'O'):¤save
            board[row][col] = 'S'  # safe¤save!
            save(row + 1, col)¤save
            save(row - 1, col)¤save
            save(row, col + 1)¤save
            save(row, col - 1)¤save
    for row in range(rows):
        save(row, 0)¤edge
        save(row, cols - 1)¤edge
    for col in range(cols):
        save(0, col)¤edge
        save(rows - 1, col)¤edge
    for row in range(rows):
        for col in range(cols):
            safe = board[row][col] == 'S'¤turn
            board[row][col] = 'O' if safe else 'X'¤turn`,
  run(s) {
    const B = ['XXXXX', 'XOOXO', 'XXXOO', 'XXXXX'].map(x => [...x]), v = is => grid(B, { is: { ...is, hit: (r, c) => B[r][c] === 'S', a: (r, c) => B[r][c] === 'O', dim: () => 1 } });
    s('edge', 'Two groups of O’s. Which one is surrounded?', v({})); s('edge', 'We only look along the **border**. There’s an O, on the right side.', v({ now: [[1, 4]] }));
    B[1][4] = 'S'; s('save', 'An O at the border can’t be surrounded. So it’s **safe**: turn it into an S.', v({ now: [[1, 4]] }));
    B[2][4] = 'S'; s('save', 'The O **below** is connected to it. So it’s safe, too.', v({ now: [[2, 4]] }));
    B[2][3] = 'S'; s('save', 'This O isn’t at the border itself. But it’s **connected** to a safe one, and that’s enough.', v({ now: [[2, 3]] }));
    s('turn', 'Nobody saved these two. So they’re surrounded.', v({ bad: [[1, 1], [1, 2]] })); B[1][1] = B[1][2] = 'X'; B[1][4] = B[2][4] = B[2][3] = 'O'; s('turn', 'They turn into X’s, and each S becomes an O again. 🎉', v({ now: [[1, 1], [1, 2]] })); return B; } },
207: { under: 'what-lies-on-top', emoji: '🎓', test: 'canFinish(5, [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]])', cost: 'O(n + E) time and memory.',
  ask: 'For some courses, you must first take another one: [1, 0] means 0 before 1. Can you finish all of them?',
  idea: ['Begin with the courses that **need nothing**. When a course is finished, it no longer blocks the others. So lower their counters by 1. Whoever reaches 0 is free.', 'In the end, count: did you finish all of them? If not, some courses wait for each other **in a ring**, and nobody can begin.'],
  code: `def canFinish(numCourses, prerequisites):
    waiting_for = [0] * numCourses¤init
    unlocks = [[] for _ in range(numCourses)]¤init
    for course, first in prerequisites:¤init
        waiting_for[course] += 1¤init
        unlocks[first].append(course)¤init
    free = [course for course in range(numCourses)¤init
            if waiting_for[course] == 0]¤init
    for course in free:  # the list grows while we walk¤go
        for later in unlocks[course]:¤go
            waiting_for[later] -= 1¤go!
            if waiting_for[later] == 0:¤go
                free.append(later)¤go
    return len(free) == numCourses¤done`,
  run(s) { const at = { 0: [6, 40], 1: [34, 0], 2: [34, 80], 3: [64, 40], 4: [94, 40] }, E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], N = [0, 1, 1, 2, 1], F = [0], D = []; const v = now => [net(at, E, { dir: 1, is: { now, hit: x => D.includes(+x), a: x => F.includes(+x) }, line: e => D.includes(e[0]) ? 'soft' : '' }), row(N, { label: 'How many are still missing?', names: true, is: { now: is => false, dim: i => D.includes(i) } }), chips('Free', F.filter(x => !D.includes(x)), { none: 'Nobody' })]; s('init', 'Only course **0** needs nothing.', ...v()); for (const c of F) { D.push(c); E.filter(e => e[0] === c).forEach(e => { if (!--N[e[1]]) F.push(e[1]); }); s('go', `Take course **${c}**. ${E.some(e => e[0] === c) ? N[3] === 1 && c === 1 ? 'The 3 still needs the 2.' : `Now ${list(E.filter(e => e[0] === c).map(e => e[1]))} ${E.filter(e => e[0] === c).length > 1 ? 'are' : 'is'} free.` : 'Nobody was waiting for it.'}`, ...v(c)); } s('done', 'All 5 courses are finished. **Yes!** 🎉', ...v()); return true; } },
210: { under: 'sort-the-boxes-too', emoji: '🗒️', test: 'findOrder(4, [[1, 0], [2, 0], [3, 1], [3, 2]])', cost: 'O(n + E) time and memory.',
  ask: 'In which order can you take all the courses? If it’s impossible, return an empty list.',
  idea: ['It’s exactly the same method as in Course Schedule. Look: the list of free courses that you’re walking through **is already the order**.', 'A course only gets in there when everything that it needs is already standing before it. This is called a **topological order**.'],
  code: `def findOrder(numCourses, prerequisites):
    waiting_for = [0] * numCourses¤init
    unlocks = [[] for _ in range(numCourses)]¤init
    for course, first in prerequisites:¤init
        waiting_for[course] += 1¤init
        unlocks[first].append(course)¤init
    order = [course for course in range(numCourses)¤init
             if waiting_for[course] == 0]¤init
    for course in order:
        for later in unlocks[course]:¤go
            waiting_for[later] -= 1¤go
            if waiting_for[later] == 0:¤go
                order.append(later)¤go!
    return order if len(order) == numCourses else []¤done`,
  run(s) { const at = { 0: [8, 40], 1: [50, 0], 2: [50, 80], 3: [92, 40] }, E = [[0, 1], [0, 2], [1, 3], [2, 3]], N = [0, 1, 1, 2], F = [0]; let k = -1; const v = () => [net(at, E, { dir: 1, is: { now: x => F[k] === +x, hit: x => F.slice(0, k).includes(+x), a: x => F.includes(+x) } }), chips('Order', F, { is: { now: k, hit: i => i < k } }), row(N, { label: 'How many are still missing?', names: true })]; s('init', 'Course 0 needs nothing, so it’s the first one in the list.', ...v()); for (const c of F) { k++; const E2 = E.filter(e => e[0] === c), nw = []; E2.forEach(e => { if (!--N[e[1]]) { F.push(e[1]); nw.push(e[1]); } }); s('go', `Take **${c}**. ${nw.length ? `Now ${list(nw)} ${nw.length > 1 ? 'have' : 'has'} everything, so append ${nw.length > 1 ? 'them' : 'it'}.` : E2.length ? 'The 3 still needs one more.' : 'Nobody was waiting for it.'}`, ...v()); } k = 9; s('done', 'The list has all 4 courses, so it’s a valid order. 🎉', ...v()); return F; } },
261: { under: 'count-the-rings', emoji: '🌲', test: 'validTree(5, [[0, 1], [0, 2], [0, 3], [1, 4]])', cost: 'Practically O(n) with a shortcut in `find`. Without it, a long chain can make it O(n²).',
  ask: 'There are n nodes and some lines. Do they form a tree? That means: everything is connected, and there’s no ring.',
  idea: ['A tree with n nodes always has exactly **n − 1 lines**. With fewer, something is loose, and with more, there’s a ring. So check that first.', 'Then connect the groups, line by line. If both ends are **already in the same group**, the line closes a ring. If that never happens, n − 1 lines are enough to connect everything.'],
  code: `def validTree(n, edges):
    if len(edges) != n - 1:¤count
        return False¤count
    boss = list(range(n))¤init
    def find(node):¤find
        while boss[node] != node:¤find
            node = boss[node]¤find
        return node¤find
    for a, b in edges:
        boss_a, boss_b = find(a), find(b)¤find
        if boss_a == boss_b:  # a ring¤join!
            return False¤join
        boss[boss_b] = boss_a¤join
    return True¤done`,
  run(s) { const at = { 0: [45, 0], 1: [10, 65], 2: [45, 80], 3: [85, 65], 4: [10, 135] }, E = [[0, 1], [0, 2], [0, 3], [1, 4]], B = [0, 1, 2, 3, 4], f = x => B[x] === x ? x : f(B[x]); let k = 0; const v = e => [net(at, E, { is: { now: e || [], hit: x => k && f(+x) === 0 }, line: (_, i) => i < k ? 'good' : 'soft' }), row(B, { label: 'Everybody’s boss', names: true })]; s('count', '5 nodes and 4 lines. That fits, so go on.', ...v()); s('init', 'At first, everybody is their own boss.', ...v()); for (const [a, b] of E) { const x = f(a), y = f(b); s('find', `The line ${a}–${b}: the bosses are **${x}** and **${y}**. They’re different, so there’s no ring.`, ...v([a, b])); B[y] = x; k++; s('join', `Join them: ${x} is now the boss of ${y}.`, ...v([a, b])); } s('done', 'Never a ring, so it’s a tree. 🎉', ...v()); return true; } },
323: { under: 'count-the-rings', emoji: '👨‍👩‍👧', test: 'countComponents(6, [[0, 1], [1, 2], [3, 4], [0, 2]])', cost: 'Practically O(n + E) with a shortcut in `find`. Without it, a long chain makes it slower.',
  ask: 'There are n nodes and some lines. How many separate groups are there?',
  idea: ['At first, everybody is alone, so there are n groups. Each line that connects **two different** groups makes one group fewer.', 'But if both ends are already in the same group, nothing changes. So you only have to know: who’s the boss of this group?'],
  code: `def countComponents(n, edges):
    boss, groups = list(range(n)), n¤init
    def find(node):
        while boss[node] != node:¤find
            node = boss[node]¤find
        return node¤find
    for a, b in edges:
        boss_a, boss_b = find(a), find(b)¤find
        if boss_a != boss_b:¤join
            boss[boss_b] = boss_a¤join
            groups -= 1¤join!
    return groups¤done`,
  run(s) { const at = { 0: [10, 0], 1: [45, 30], 2: [10, 80], 3: [70, 0], 4: [95, 60], 5: [55, 95] }, E = [[0, 1], [1, 2], [3, 4], [0, 2]], B = range(0, 5), f = x => B[x] === x ? x : f(B[x]); let k = 0, g = 6; const v = (e = []) => [net(at, E, { is: { now: e, a: x => f(+x) === 0 && k, nb: x => f(+x) === 3 && k > 2 }, line: (_, i) => i < k ? 'good' : 'soft' }), facts({ Groups: g })]; s('init', 'Six nodes, and everybody is alone. That’s **6** groups.', ...v()); for (const [a, b] of E) { const x = f(a), y = f(b); k++; if (x !== y) { B[y] = x; g--; s('join', `The line ${a}–${b} connects two groups. Now there are **${g}**.`, ...v([a, b])); } else s('find', `The line ${a}–${b}: both already have the boss ${x}. **Nothing changes.**`, ...v([a, b])); } s('done', `**${g}** groups: one with three, one with two, and the 5 alone. 🎉`, ...v()); return g; } },
684: { under: 'two-suspects', emoji: '💍', test: 'findRedundantConnection([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]])', cost: 'Practically O(n) with a shortcut in `find`. Without it, a long chain can make it O(n²).',
  ask: 'Someone added one line to a tree. Now there’s a ring. Which line can you remove to get a tree again? If there are several, return the last one.',
  idea: ['Build the graph line by line, and join the groups. As long as a line connects two **different** groups, it’s needed.', 'The first line whose ends are **already connected** closes the ring. And since it’s the last line of the ring, it’s exactly the one we’re looking for.'],
  code: `def findRedundantConnection(edges):
    boss = list(range(len(edges) + 1))¤init
    def find(node):
        while boss[node] != node:¤join
            node = boss[node]¤join
        return node¤join
    for a, b in edges:
        boss_a, boss_b = find(a), find(b)¤join
        if boss_a == boss_b:¤ring!
            return [a, b]¤ring
        boss[boss_b] = boss_a¤join`,
  run(s) { const at = { 1: [35, 0], 2: [90, 0], 3: [90, 85], 4: [35, 85], 5: [5, 40] }, E = [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]], B = range(0, 5), f = x => B[x] === x ? x : f(B[x]); let k = 0; const v = (e = [], bad) => net(at, E, { is: { [bad ? 'bad' : 'now']: e, hit: x => k && f(+x) === 1 }, line: (_, i) => bad && i === k ? 'hot' : i < k ? 'good' : 'soft' }); s('init', 'We add the lines one after the other.', v()); for (const [a, b] of E) { const x = f(a), y = f(b); if (x === y) { s('ring', `The line **${a}–${b}**: both are already in the same group. So this one closes the ring! 🎉`, v([a, b], 1)); return [a, b]; } B[y] = x; k++; s('join', `The line ${a}–${b} connects two different groups. It’s needed.`, v([a, b])); } } },
127: { under: 'dig-from-both-sides', emoji: '🪜', test: 'ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"])', cost: 'O(n · L²) for n words with L letters.',
  ask: 'In each step, you may change exactly one letter, and the new word must be in the list. How many words does the shortest way have, with both ends?',
  idea: ['Imagine the words as nodes, with a line between two words that differ in one letter. Then you need the **shortest path**, and that’s a job for a wave (BFS).', 'To find the neighbors quickly, don’t compare all pairs. Replace one letter with a **star**: “hot” becomes “*ot”, “h*t” and “ho*”. All the words with the same pattern are neighbors.'],
  code: `def ladderLength(begin, end, words):
    groups = defaultdict(list)¤init
    def patterns(word):¤init
        return [word[:i] + '*' + word[i + 1:]¤init!
                for i in range(len(word))]¤init
    for word in words:¤init
        for pattern in patterns(word):¤init
            groups[pattern].append(word)¤init
    wave, seen, steps = [begin], {begin}, 1¤start
    while wave:
        if end in wave:¤done
            return steps¤done
        near = {near_word for word in wave¤go
                for pattern in patterns(word)¤go
                for near_word in groups[pattern]}¤go
        wave = list(near - seen)¤go
        seen |= near¤go
        steps += 1¤go
    return 0`,
  run(s) { const at = { hit: [6, 60], hot: [28, 60], dot: [50, 15], lot: [50, 105], dog: [73, 15], log: [73, 105], cog: [95, 60] }, E = [['hit', 'hot'], ['hot', 'dot'], ['hot', 'lot'], ['dot', 'lot'], ['dot', 'dog'], ['lot', 'log'], ['dog', 'log'], ['dog', 'cog'], ['log', 'cog']]; let q = ['hit'], S = ['hit'], n = 1; const v = () => [net(at, E, { is: { now: q, hit: x => S.includes(x) } }), facts({ Words: n })]; s('init', 'For example, “dot” and “lot” both fit the pattern *ot. So they’re neighbors.', chips('Pattern *ot', ['hot', 'dot', 'lot']), chips('Pattern do*', ['dot', 'dog']), chips('Pattern *og', ['dog', 'log', 'cog'])); s('start', 'The wave begins at **hit**.', ...v()); while (!q.includes('cog')) { q = Object.keys(at).filter(x => !S.includes(x) && E.some(e => e.includes(x) && q.some(y => e.includes(y)))); S.push(...q); n++; s('go', `The next wave: **${list(q)}**.`, ...v()); } s('done', `We’ve reached **cog**. The way has **${n}** words. 🎉`, ...v()); return n; } },
}))(KIT);
