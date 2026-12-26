// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ net, chips }) => ({
  title: 'What if the roads have a price?', test: 'cheapest({"A": [("B", 4), ("C", 1)], "B": [("D", 1)], "C": [("B", 2), ("D", 6)], "D": []}, "A", "D")', fig: 'What’s the cheapest way from A to D?', ask: 'In a normal graph, every step costs the same. Here, each edge has a **weight**: a price, a time, or a length.',
  what: ['BFS finds the way with the fewest steps. But three cheap roads can be better than one expensive one. That’s what **Dijkstra’s algorithm** is for: always go on from the place that you can reach **most cheaply**. A heap tells you which one that is.', 'When you take a place out of the heap for the first time, its price is **final**. Every other way would have to start from a place that already costs more. That’s only true if no price is negative.'],
  ops: [['The next cheapest place', 'cost, node = heappop(heap)', 'O(log E)'], ['One start, no negative prices', 'Dijkstra', 'O(E log E)'], ['Negative prices, or at most k edges', 'Bellman-Ford', 'O(V · E)'], ['Connect everything cheaply', 'Kruskal or Prim', 'O(E log E)'], ['What must come first?', 'topological sort', 'O(V + E)']],
  use: ['The edges have a price, a time or a length', '“The cheapest way from … to …”', '“Connect all the points as cheaply as possible”', 'One thing must be finished before another'],
  trap: 'A place can be in the heap several times. If you take out one that’s already final, simply skip it.',
  code: `def cheapest(graph, start, goal):
    best = {}¤init
    heap = [(0, start)]¤init
    while heap:
        cost, node = heappop(heap)¤take!
        if node in best:¤old
            continue¤old
        best[node] = cost¤take
        for other, price in graph[node]:¤push
            if other not in best:¤push
                heappush(heap, (cost + price, other))¤push
    return best.get(goal, -1)¤done`,
  run(s) { const at = { A: [4, 50], B: [50, 0], C: [50, 100], D: [96, 50] }, E = [['A', 'B', 4], ['A', 'C', 1], ['B', 'D', 1], ['C', 'B', 2], ['C', 'D', 6]], D = {}; let H = [[0, 'A']];
    const v = (now, on = '') => [net(at, E, { dir: 1, label: 'Below each place: its final price', is: { now, hit: k => k in D }, sub: D, line: e => on && e[0] === now && on.includes(e[1]) ? 'hot' : '' }), chips('heap, the cheapest one is on the left', H.map(([c, k]) => [k, c]), { none: 'Empty' })], sort = () => H.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
    s('init', 'Only A is in the heap', 'To be at A costs nothing.', ...v('A'));
    const take = (h, n) => { const [c, k] = H.shift(); D[k] = c; s('take', h, n, ...v(k)); }, push = (k, add, h, n) => { H.push(...add); sort(); s('push', h, n, ...v(k, add.map(x => x[1]).join(''))); };
    take('A is final', 'Its price is **0**.'); push('A', [[4, 'B'], [1, 'C']], 'Two roads from A', 'B would cost **4**, and C would cost **1**. Both go into the heap.');
    take('C is the cheapest', 'Nothing in the heap is cheaper than **1**. So C is final.'); push('C', [[3, 'B'], [7, 'D']], 'A better way to B', 'Over C, B costs only 1 + 2 = **3**. The old 4 stays in the heap, but it doesn’t matter anymore.');
    take('B is next', 'B is final, with **3**. That’s less than the direct road from A!'); push('B', [[4, 'D']], 'A better way to D', 'Over B, D costs 3 + 1 = **4**, and not 7.');
    H.shift(); s('old', 'An old one: skip it', 'That’s B with 4. But B is already final, so we go on.', ...v('B')); take('D is final', 'It costs **4**.');
    H = []; s('done', 'From A over C and B to D', '1 + 2 + 1 = **4**. It has the most steps, but it’s the cheapest way. 🎉', ...v('D')); return 4; },
  tip: 'What comes out of the heap first has its final price.',
  quiz: [['Why doesn’t BFS work here?', ['It counts steps, and not prices', 'It can’t handle arrows', 'It’s too slow'], 0, 'BFS would say A, B, D, because that’s only two steps. But it costs 5.'], ['When must you not use Dijkstra?', ['If the graph has circles', 'If a price can be negative', 'If there are more than 100 places'], 1, 'Then a place that seems to be final could still get cheaper later.']],
  first: [743, 1584, 787] }))(KIT);
