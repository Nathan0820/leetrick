// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { mix, until } = PLAY, kids = (a, i) => [2 * i + 1, 2 * i + 2].filter(k => k < a.length), up = i => (i - 1) >> 1;
  const least = (a, i) => kids(a, i).reduce((m, k) => a[k] < a[m] ? k : m, i), swap = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  const heapify = a => { for (let i = a.length >> 1; i >= 0; i--) for (let p = i, k; (k = least(a, p)) !== p; p = k) swap(a, p, k); return a; };
  // Where the moving number should go: the smaller child if it sinks, its parent if it climbs, or its own place.
  const goal = g => g.op === 'push' ? g.at && g.a[g.at] < g.a[up(g.at)] ? up(g.at) : g.at : least(g.a, g.at);
  function begin(g) {
    g.op = g.ops.shift(); g.fresh = true; if (!g.op) { g.over = true; return; }
    if (g.op === 'push') { g.a.push(g.x); g.at = g.a.length - 1; } else { g.out.push(g.a[0]); g.a[0] = g.a.pop(); g.at = 0; }
  }
  const stuck = g => g.op === 'push' ? !g.at : !kids(g.a, g.at).length; return {
  title: 'The top is all you need',
  intro: 'A heap keeps the <b>smallest number on top</b>, and hardly any other order. There’s only one rule: <b>no parent is larger than its children</b>. Three times, something changes. Bring the heap in order again, with as few swaps as possible!',
  deal: () => until(() => { const v = mix(KIT.range(1, 30)), g = { a: heapify(v.slice(0, 7)), x: v[7], out: [], ops: ['pop', 'push', 'pop'] }; begin(g); return g; }, d => { const g = structuredClone(d); let n = 0, seen = []; while (!g.over) { const to = goal(g); if (to === g.at) { seen.push(n); n = 0; begin(g); } else { swap(g.a, g.at, to); g.at = to; n++; if (stuck(g)) { seen.push(n); n = 0; begin(g); } } } return seen.every(x => x > 0) && seen.some(x => x > 1); }),
  show(g) {
    const { a, at, op, out, over, fresh } = g, x = a[at], near = over ? [] : op === 'push' ? [up(at)] : kids(a, at);
    return { over, table: `<div class="full">${KIT.tree(a).draw({ is: { now: i => !over && i === at, a: near, hit: i => over && i === 0 } })}</div>${out.length ? `<div>${KIT.chips('Taken from the top', out.map(String), { is: { hit: () => 1 } })}</div>` : ''}`,
      acts: over ? [] : [...near.map(k => [k, `Swap with the ${a[k]}`]), [at, `The ${x} stays`]],
      say: over ? '<b>The smallest one is always on top.</b> Each time, you walked down or up <b>only one path</b>. The rest isn’t sorted, and nobody cares. With a million numbers, such a path has only about 20 nodes.'
        : fresh ? op === 'push' ? `A new number comes, the <b>${x}</b>. It sits down at the very end. Where does it belong?` : `The <b>${out.at(-1)}</b> was on top, so it’s out at once. The last one, the <b>${x}</b>, takes its place. Where does it belong?` : `And now? The <b>${x}</b> is yellow.` };
  },
  act(g, v) {
    const { a, at, op } = g, to = goal(g), x = a[at]; v = +v;
    if (v !== to) return [false, v === at ? `The ${a[to]} ${op === 'push' ? 'above it is larger' : 'below it is smaller'}, so they’re in the wrong order.` : to === at ? `No need: the ${x} is ${op === 'push' ? 'larger than its parent' : 'smaller than its children'}. The rule holds.` : `Then the ${a[v]} would be the parent of the ${a[to]}, and it’s larger. Always the <b>smaller</b> child goes up.`];
    if (v === at) { begin(g); return [true, 'Right, the rule holds everywhere again.']; }
    const moved = a[to]; swap(a, at, to); g.at = to; g.fresh = false; const end = stuck(g); if (end) begin(g); return [true, `The ${moved} and the ${x} have swapped.${end ? ' It can’t go any further, so the heap is in order.' : ''}`];
  },
  best: goal,
}; })();
const IDEA = {
  to: 'let-it-sink',
  line: 'You didn’t sort anything. You only made sure that **the smallest one is on top**. For “give me the best one, again and again”, that’s enough, and it’s much cheaper.',
  code: [['from heapq import heapify, heappush, heappop', ''], ['heap = [9, 4, 7, 2, 8]', ''], ['heapify(heap)', 'Now no parent is larger than its children'], ['heap[0]', 'The smallest one: just look, O(1)'], ['heappop(heap)', 'Take it. The last one sinks from the top: O(log n)'], ['heappush(heap, 3)', 'A new one climbs from the end: O(log n)']],
  ask: ['You want the **10 largest** of a million numbers. What do you keep in the heap?', ['All of the numbers', 'The best 10 so far, with the smallest of them on top', 'The 10 smallest numbers'], 1, 'The one on top is the weakest of your best 10. Each new number only has to beat that one, and then takes its place.'],
};
