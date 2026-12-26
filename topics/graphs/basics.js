// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ net, chips, facts }) => ({
  title: 'What is a graph?', test: 'fewest({"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "D"], "D": ["B", "C", "E"], "E": ["D"]}, "A", "E")', fig: 'How many steps is it from A to E, at least?', ask: 'A graph is like a **map of cities and roads**: things (nodes), and connections between them (edges).',
  what: ['A tree is a graph, too, but a graph may have **circles**. So you have to remember where you’ve been. Otherwise you walk around forever.', 'There are two ways to explore it. **DFS** follows one road to the end, and then goes back. It’s good for “is there a way?” and “what belongs together?”. **BFS** goes in rings: first everything that’s 1 step away, then 2 steps, and so on. So it finds the shortest way.'],
  ops: [['Who are the neighbors?', 'for other in graph[node]:', 'O(neighbors)'], ['Have I been here?', 'if other not in seen:', 'O(1)'], ['Next one for BFS', 'queue.popleft()', 'O(1)'], ['See everything once', 'BFS or DFS', 'O(nodes + edges)']],
  use: ['A grid where you can walk up, down, left and right', 'Things that are connected, or that depend on each other', 'You want the fewest steps (BFS)', 'You count islands or groups (DFS)'],
  trap: 'Mark a node as seen when you **put it into** the queue, and not when you take it out. Otherwise it gets in many times.',
  code: `def fewest(graph, start, goal):
    steps = {start: 0}¤init
    queue = deque([start])¤init
    while queue:
        node = queue.popleft()¤take
        if node == goal:¤done
            return steps[node]¤done
        for other in graph[node]:¤look
            if other not in steps:¤look!
                steps[other] = steps[node] + 1¤look
                queue.append(other)¤look
    return -1`,
  run(s) { const at = { A: [4, 50], B: [36, 0], C: [36, 100], D: [66, 50], E: [98, 50] }, E = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']], G = { A: 'BC', B: 'AD', C: 'AD', D: 'BCE', E: 'D' }, D = { A: 0 }, Q = ['A'], O = [];
    const v = (is = {}, hot = []) => [net(at, E, { label: 'Below each node: the steps from A', is: { ...is, hit: k => O.includes(k), a: k => k in D }, sub: D, line: e => hot.some(h => h.includes(e[0]) && h.includes(e[1])) ? 'hot' : '' }), chips('queue, the next one is on the left', Q, { none: 'Empty' })];
    s('init', 'Start at A', 'A is 0 steps away from itself. It’s the only one in the queue.', ...v({ now: 'A' }));
    const say = { A: ['Two new neighbors', 'B and C are **1** step away. Both go into the queue.'], B: ['D is new', 'We’ve already seen A. D is new, so it’s 1 + 1 = **2** steps away.'], C: ['Nothing new here', 'A and D both have a number already. The first number was the best one, so we leave them alone.'], D: ['E is new', 'We know B and C. E is new, and it’s 2 + 1 = **3** steps away.'] };
    for (const x of 'ABCD') { Q.shift(); s('take', `Take ${x}`, `**${x}** has waited the longest.`, ...v({ now: x })); const add = [...G[x]].filter(y => !(y in D)); for (const y of add) { D[y] = D[x] + 1; Q.push(y); } s('look', ...say[x], ...v({ now: x }, add.map(y => x + y))); O.push(x); }
    Q.shift(); s('take', 'Take E', '**E** is the last one.', ...v({ now: 'E' })); s('done', 'That’s our goal', 'E is **3** steps away. BFS goes in rings, so there can’t be a shorter way. 🎉', ...v({ now: 'E' })); return 3; },
  tip: 'BFS uses a queue, and it goes in rings. DFS uses recursion or a stack, and it goes deep.',
  quiz: [['Why do we need to know which nodes we’ve seen?', ['To count them', 'A graph can have circles, so we’d walk around forever', 'So that the order is right'], 1, 'From A to B, back to A, to B again … In a tree without parents, that can’t happen.'], ['You want the fewest moves out of a maze. What do you use?', ['BFS', 'DFS', 'Sorting'], 0, 'BFS reaches everything on the shortest way first. DFS may find a long way before a short one.']],
  first: [200, 133, 207] }))(KIT);
