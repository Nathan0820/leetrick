// The NeetCode 150 problems of this chapter. Each page: the trick it belongs to (under), the problem, the idea, Python code, an example, and its animation.
// In `code`, text after ¤ is a tag that the steps use to say which lines are running, and ! marks the most important line. A string means that this trick already solves the problem.
const CLASSIC_PAGES = (({ row, grid, chips, facts, chain, tree, net, hills, spans, range, num, list, s1 }) => ({
743: { under: 'it-only-gets-worse', emoji: '📡', test: 'networkDelayTime([[1, 2, 1], [1, 3, 6], [2, 3, 2], [2, 4, 7], [3, 4, 3]], 4, 1)', cost: 'O(E log E) time.',
  ask: 'A signal starts at node k and runs along arrows that take different amounts of time. When has it reached **all** the nodes? If it can’t, return −1.',
  idea: ['This is **Dijkstra**: always take the node that’s reached the earliest. Its time is final, because any other way would first go through something that’s even later.', 'A heap tells you who’s next. From there, tell all the neighbors: “with me, you’d be reached at this time”. At the end, the **latest** arrival counts.'],
  code: `def networkDelayTime(times, n, k):
    signals = defaultdict(list)¤init
    for source, target, delay in times:¤init
        signals[source].append((target, delay))¤init
    heap, done = [(0, k)], {}¤init
    while heap:
        time, node = heappop(heap)  # the earliest¤pop!
        if node in done:¤skip
            continue¤skip
        done[node] = time¤pop
        for other, delay in signals[node]:¤pop
            heappush(heap, (time + delay, other))¤pop
    if len(done) < n:¤done
        return -1¤done
    return max(done.values())¤done`,
  run(s) {
    const at = { 1: [6, 50], 2: [45, 0], 3: [45, 105], 4: [94, 50] }, E = [[1, 2, 1], [1, 3, 6], [2, 3, 2], [2, 4, 7], [3, 4, 3]], D = {}, H = [[0, 1]]; const v = now => [net(at, E, { dir: 1, is: { now, hit: x => D[x] !== undefined }, line: e => e[0] === now ? 'hot' : '' }), chips('Final: node → time', Object.entries(D), { none: 'None yet' }), chips('Heap: node → time', H.map(h => [h[1], h[0]]))];
    s('init', 'The signal starts at node 1, at time 0. The number on an arrow is the time it takes.', ...v());
    while (H.length) { const [t, x] = H.shift(); if (D[x] !== undefined) { s('skip', `Node ${x} at time ${t}? We were already there at ${D[x]}. **Skip it.**`, ...v()); continue; } D[x] = t; const O = E.filter(e => e[0] === x); O.forEach(e => H.push([t + e[2], e[1]])); H.sort((a, b) => a[0] - b[0]);
      s('pop', `The earliest one is node **${x}** at time **${t}**. That’s final.${O.length ? ` Follow its arrows: ${list(O.map(e => `node ${e[1]} at ${t} + ${e[2]} = ${t + e[2]}`))}.` : ' No arrows start here.'}`, ...v(x)); }
    s('done', 'All four are reached. The latest one was at time **6**. 🎉', ...v()); return 6; } },
332: { under: 'stuck-means-the-end', emoji: '✈️', test: 'findItinerary([["JFK", "KUL"], ["JFK", "NRT"], ["NRT", "SFO"], ["SFO", "JFK"]])', cost: 'O(E log E), because of the sorting.',
  ask: 'You have flight tickets, and begin in JFK. Use **every ticket exactly once**. If there are several ways, take the one that’s first in the alphabet.',
  idea: ['Always fly to the first city in the alphabet. But you may get stuck there, although you still have tickets left. Then this city must be the **last stop**.', 'So don’t write a city down when you arrive, but when you can’t go on from there. You go back, and still use the tickets that are left. At the end, **turn the list around**.'],
  code: `def findItinerary(tickets):
    flights = defaultdict(list)¤init
    for start, end in sorted(tickets, reverse=True):¤init
        flights[start].append(end)  # the first is at the end¤init
    route, stack = [], ['JFK']¤init
    while stack:
        while flights[stack[-1]]:¤go
            stack.append(flights[stack[-1]].pop())¤go
        route.append(stack.pop())  # stuck: write it¤stuck!
    return route[::-1]¤done`,
  run(s) {
    const at = { JFK: [50, 0], KUL: [6, 45], NRT: [90, 25], SFO: [60, 95] }, E = [['JFK', 'KUL'], ['JFK', 'NRT'], ['NRT', 'SFO'], ['SFO', 'JFK']], S = ['JFK'], R = []; let left = E; const v = hot => [net(at, hot ? [...left, hot] : left, { label: hot ? 'The tickets that are left, and the one we use now' : left.length ? 'The tickets that are left' : 'All the tickets are used', dir: 1, is: { now: S.at(-1), hit: R }, line: e => hot && e[0] === hot[0] && e[1] === hot[1] ? 'hot' : '' }), chips('Our way, we’re on the right', S, { none: 'Empty' }), chips('Written down', R, { none: 'Nothing yet' })];
    s('init', 'Four tickets, and we begin in JFK.', ...v());
    while (S.length) { let t; while (t = left.find(e => e[0] === S.at(-1))) { const more = left.filter(e => e[0] === t[0]).length > 1; left = left.filter(e => e !== t); S.push(t[1]); s('go', more ? `From ${t[0]}, there are two tickets. **${t[1]}** comes first in the alphabet, so fly there.` : `From ${t[0]}, there’s only one ticket left: to **${t[1]}**.`, ...v(t)); }
      const x = S.pop(); R.push(x); s('stuck', R.length === 1 ? `No ticket starts in ${x}, but three are still left! So **${x}** must be the last stop. Write it down, and go back.` : `No tickets are left from ${x}. Write **${x}** down${S.length ? ', and go back' : ''}.`, ...v()); }
    s('done', `Turned around: **${[...R].reverse().join(' → ')}**. 🎉`, chips('The route', [...R].reverse(), { still: 1 })); return R.reverse(); } },
1584: { under: 'the-well-is-a-house-too', emoji: '🔌', test: 'minCostConnectPoints([[0, 0], [2, 2], [3, 9], [5, 2], [7, 0]])', cost: 'O(n²) time and O(n) memory.',
  ask: 'Connect all the points. A line between two points costs |x₁ − x₂| + |y₁ − y₂|. What’s the smallest total?',
  idea: ['This is **Prim’s** method. Begin with one point. Then always add the point that’s **cheapest to connect** to what you already have. You never regret that.', 'For each point outside, remember only one number: its cheapest line to the inside. When a new point comes in, check for each one outside whether the new one is closer.'],
  code: `def minCostConnectPoints(points):
    n, total = len(points), 0¤init
    cost = [0] + [inf] * (n - 1)¤init
    outside = set(range(n))¤init
    while outside:
        nearest = min(outside, key=lambda other: cost[other])¤go!
        outside.remove(nearest)¤go
        total += cost[nearest]¤go
        for other in outside:¤go
            x1, y1 = points[nearest]¤go
            x2, y2 = points[other]¤go
            distance = abs(x1 - x2) + abs(y1 - y2)¤go
            cost[other] = min(cost[other], distance)¤go
    return total¤done`,
  run(s) { const P = [[0, 0], [2, 2], [3, 9], [5, 2], [7, 0]], N = [...'01234'], at = Object.fromEntries(P.map((p, i) => [N[i], [6 + p[0] * 12.5, 200 - p[1] * 22]])), C = [0, 1e9, 1e9, 1e9, 1e9], fr = [], O = [0, 1, 2, 3, 4], L = []; let t = 0; const v = i => [net(at, L, { is: { now: N[i], hit: x => !O.includes(+x) }, line: () => 'good' }), row(C.map(c => c === 1e9 ? '∞' : c), { label: 'The cheapest line to the inside', names: N, is: { dim: j => !O.includes(j) } }), facts({ Total: t })]; s('init', 'Nobody is connected yet. We begin with point 0.', ...v(-1)); while (O.length) { const i = O.reduce((a, b) => C[b] < C[a] ? b : a); O.splice(O.indexOf(i), 1); t += C[i]; if (fr[i] !== undefined) L.push([N[fr[i]], N[i], C[i]]); for (const j of O) { const d = Math.abs(P[i][0] - P[j][0]) + Math.abs(P[i][1] - P[j][1]); if (d < C[j]) { C[j] = d; fr[j] = i; } } s('go', `Point **${N[i]}** is the cheapest one, with ${C[i]}. ${O.length ? 'Now check who’s closer to it.' : 'That was the last one.'}`, ...v(i)); } s('done', `All the points are connected, for **${t}**. 🎉`, ...v(-1)); return t; } },
778: { under: 'step-back-and-forth', emoji: '🏊', test: 'swimInWater([[0, 1, 4], [8, 7, 2], [6, 5, 3]])', cost: 'O(n² log n) time.',
  ask: 'The water rises: at time t, you can swim in all the cells with a height of at most t. When can you get from the top left to the bottom right for the first time?',
  idea: ['On each path, only the **highest cell** counts, because that’s what you have to wait for. So we want the path whose highest cell is as low as possible.', 'It’s Dijkstra again, but instead of adding, you take the **maximum**. A heap always gives you the lowest cell at the shore. When you reach the goal, the highest one so far is the answer.'],
  code: `def swimInWater(grid):
    n = len(grid)
    heap, seen = [(grid[0][0], 0, 0)], {(0, 0)}¤init
    while heap:
        time, row, col = heappop(heap)¤go
        if row == col == n - 1:¤done
            return time¤done
        for near_row, near_col in (¤go
                (row + 1, col), (row - 1, col),¤go
                (row, col + 1), (row, col - 1)):¤go
            if (0 <= near_row < n and 0 <= near_col < n¤go
                    and (near_row, near_col) not in seen):¤go
                seen.add((near_row, near_col))¤go
                water = max(time, grid[near_row][near_col])¤go!
                heappush(heap, (water, near_row, near_col))¤go`,
  run(s) { const G = [[0, 1, 4], [8, 7, 2], [6, 5, 3]], S = ['0,0'], D = [], H = [[0, 0, 0]]; const v = (now, t) => [grid(G, { is: { now: now ? [now] : [], hit: (r, c) => D.includes(r + ',' + c), a: (r, c) => S.includes(r + ',' + c) } }), chips('Heap: cell → time', H.map(h => [G[h[1]][h[2]], h[0]]), { none: '–' }), facts({ Time: t })]; s('init', 'We begin at the top left. Blue cells are at the shore.', ...v(null, 0)); while (H.length) { const [t, r, c] = H.shift(); D.push(r + ',' + c); if (r === 2 && c === 2) { s('done', `We’re at the goal! The highest cell on the way was **${t}**. 🎉`, ...v([r, c], t)); return t; } for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (G[a]?.[b] !== undefined && !S.includes(a + ',' + b)) { S.push(a + ',' + b); H.push([Math.max(t, G[a][b]), a, b]); } H.sort((x, y) => x[0] - y[0]); s('go', `The lowest one is the **${G[r][c]}**, so we swim there at time ${t}. Its neighbors go into the heap.`, ...v([r, c], t)); } } },
269: { under: 'the-alphabet-is-a-map', emoji: '👽', test: 'alienOrder(["wrt", "wrf", "er", "ett", "rftt"])', cost: 'O(C) for C letters in total.',
  ask: 'The words are sorted, but in the alphabet of another planet. In which order are the letters there? If it’s impossible, return an empty text.',
  idea: ['Two words that stand one after the other tell you exactly **one thing**: at the first place where they differ, the letter above comes before the letter below. Everything after that tells you nothing.', 'Each of these is an arrow between two letters. Now you need an order that follows all the arrows. You know that already from Course Schedule: always take a letter that **nobody has to come before**.'],
  trap: 'If the first word is longer and begins with the second one, like “abc” before “ab”, the list is wrong.',
  code: `def alienOrder(words):
    after = {letter: set()¤init
             for word in words for letter in word}¤init
    for word1, word2 in zip(words, words[1:]):
        for letter1, letter2 in zip(word1, word2):¤pair
            if letter1 != letter2:¤pair!
                after[letter1].add(letter2)¤pair
                break¤pair
        else:
            if len(word1) > len(word2):¤pair
                return ''¤pair
    waiting_for = Counter(¤count
        later for letters in after.values()¤count
        for later in letters)¤count
    order = [letter for letter in after¤count
             if not waiting_for[letter]]¤count
    for letter in order:
        for later in after[letter]:¤take
            waiting_for[later] -= 1¤take
            if waiting_for[later] == 0:¤take
                order.append(later)¤take
    if len(order) < len(after):  # a ring¤done
        return ''¤done
    return ''.join(order)¤done`,
  run(s) { const W = ['wrt', 'wrf', 'er', 'ett', 'rftt'], at = { w: [5, 0], e: [28, 70], r: [50, 0], t: [73, 70], f: [95, 0] }, E = [], O = []; const v = now => [net(at, E, { dir: 1, is: { now, hit: x => O.includes(x) } }), chips(O.length ? 'Order' : 'Words', O.length ? O : W)]; s('init', 'Five letters. We compare the words that stand one after the other.', ...v()); for (let i = 0; i < 4; i++) { const k = [...W[i]].findIndex((c, j) => c !== W[i + 1][j]), a = W[i][k], b = W[i + 1][k]; E.push([a, b]); s('pair', `“${W[i]}” before “${W[i + 1]}”: at letter ${k + 1}, they differ. So **${a} comes before ${b}**.`, row([...W[i]], { is: { now: k, dim: j => j > k, hit: j => j < k } }), row([...W[i + 1]], { is: { now: k, dim: j => j > k, hit: j => j < k } }), ...v([a, b])); } O.push('w'); s('count', 'No arrow leads to the **w**. So it’s the first one.', ...v()); for (const x of ['e', 'r', 't', 'f']) { O.push(x); s('take', `${O.at(-2)} is done. Now nobody has to come before **${x}** anymore.`, ...v()); } s('done', 'The alphabet is **wertf**. 🎉', ...v()); return 'wertf'; } },
787: { under: 'cheap-or-fast', emoji: '🛫', test: 'findCheapestPrice(4, [[0, 1, 1], [0, 2, 5], [1, 2, 1], [2, 3, 1]], 0, 3, 1)', cost: 'O(k · E) time.',
  ask: 'What’s the cheapest flight from src to dst with **at most k stops** in between? If there’s none, return −1.',
  idea: ['Normal Dijkstra gets into trouble here: the cheapest way to a city may already have used up too many stops. So go **round by round** instead: after round 1, you know the best prices with one flight, after round 2 with two, and so on.', 'k stops mean k + 1 flights, so k + 1 rounds. It’s important that each round only uses the prices **of the round before**. Otherwise, you’d take two flights in a single round.'],
  code: `def findCheapestPrice(n, flights, src, dst, k):
    best = [inf] * n¤init
    best[src] = 0¤init
    for _ in range(k + 1):
        updated = best[:]  # a copy of the last round¤copy!
        for start, end, price in flights:¤go
            total = best[start] + price¤go
            updated[end] = min(updated[end], total)¤go
        best = updated¤go
    return best[dst] if best[dst] < inf else -1¤done`,
  run(s) { const at = { 0: [6, 50], 1: [45, 0], 2: [55, 100], 3: [94, 50] }, F = [[0, 1, 1], [0, 2, 5], [1, 2, 1], [2, 3, 1]], I = Infinity; let B = [0, I, I, I]; const sh = x => x.map(y => y === I ? '∞' : y); const v = (A, e, i) => [net(at, F, { dir: 1, is: { now: e || [] }, line: x => e && x[0] === e[0] && x[1] === e[1] ? 'hot' : '' }), row(sh(B), { label: 'After the last round', names: true, is: { a: e ? e[0] : -1 } }), ...(A ? [row(sh(A), { label: 'After this round', names: true, is: { now: i } })] : [])]; s('init', 'From 0 to 3 with at most **1** stop, so with at most 2 flights.', ...v()); for (const r of [1, 2]) { const A = [...B]; s('copy', `**Round ${r}**: begin with a copy.`, ...v(A)); for (const [a, b, p] of F) { if (B[a] === I) continue; const o = A[b]; A[b] = Math.min(o, B[a] + p); s('go', `From ${a} to ${b}: ${B[a]} + ${p} = ${B[a] + p}. ${A[b] < o ? 'That’s **better**.' : 'That’s not better.'}${r === 2 && b === 3 ? ' We must use the **5** of the last round, not the new 2.' : ''}`, ...v(A, [a, b], b)); } B = A; } s('done', 'The cheapest one costs **6**. The way for 3 would need two stops. 🎉', ...v()); return 6; } },
}))(KIT);
