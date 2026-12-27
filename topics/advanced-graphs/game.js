// Round 1 and 3 of the game (see book/rounds.js). The walk over every bridge is round 2.
const ROUND = (() => { const { rand, mix, until, cell } = PLAY, AT = [['🥖', 'bakery', 38, 52], ['⛪', 'church', 132, 32], ['🌾', 'mill', 226, 52], ['⚓', 'harbor', 38, 190], ['🏰', 'castle', 132, 122], ['🧺', 'market', 226, 190], ['🍺', 'inn', 132, 212]], ROADS = [[0, 1], [1, 2], [0, 3], [2, 5], [3, 6], [5, 6], [0, 4], [1, 4], [2, 4], [3, 4], [4, 5], [4, 6]];
  const open = g => g.time.flatMap((t, i) => g.done.includes(i) || t === null ? [] : [i]), first = g => open(g).reduce((a, b) => g.time[b] < g.time[a] ? b : a), name = i => `the ${AT[i][1]}`;
  // i is final, so it tells its neighbors. Returns who got a better time.
  const tell = (g, i) => { const better = []; g.done.push(i); for (const [a, b, w] of g.roads) { const j = a === i ? b : b === i ? a : -1; if (j < 0 || g.done.includes(j)) continue; const t = g.time[i] + w, was = g.time[j]; if (was === null || t < was) { g.time[j] = t; better.push([j, was, t]); } } return better; }; return {
  first: true, title: 'Whose time is final?',
  intro: 'News spreads through the town. The numbers on the roads are <b>minutes</b>, and each place shows the best time so far. But maybe there’s still a faster way! Always tap the place whose time <b>can’t get any better</b>.',
  deal: () => until(() => { const g = { roads: mix(ROADS).slice(0, 10).map(r => [...r, 1 + rand(9)]), time: Array(7).fill(null), done: [] }; g.time[[0, 2, 3, 5][rand(4)]] = 0; g.start = first(g); tell(g, g.start); return g; },
    d => { const g = structuredClone(d); let better = 0; while (open(g).length) { const i = first(g); if (open(g).some(j => j !== i && g.time[j] === g.time[i])) return false; better += tell(g, i).filter(x => x[1] !== null).length; } return g.done.length === 7 && better > 1; }),
  show(g) {
    const { roads, time, done, start } = g, over = done.length === 7;
    return { over, table: `<div class="town"><svg viewBox="0 0 264 244" aria-hidden="true">${roads.map(([a, b]) => `<path class="${done.includes(a) && done.includes(b) ? 'used' : ''}" d="M${AT[a][2]} ${AT[a][3]}L${AT[b][2]} ${AT[b][3]}"/>`).join('')}</svg>${roads.map(([a, b, w]) => `<b style="left:${(AT[a][2] + AT[b][2]) / 2}px;top:${(AT[a][3] + AT[b][3]) / 2}px">${w}</b>`).join('')}${AT.map(([e, n, x, y], i) => { const ok = done.includes(i); return cell(`<span>${e}</span><small>${time[i] ?? '?'}</small>`, `place ${ok ? 'won' : ''}`, ok ? undefined : i, `The ${n}: ${time[i] === null ? 'no time yet' : `${time[i]} minutes so far`}`).replace('class="gc', `style="left:${x}px;top:${y}px" class="gc`); }).join('')}</div>`,
      say: over ? '<b>Everybody knows it now, and every time is the best possible.</b> You always took the <b>smallest open time</b>. No detour can beat it, because each detour goes through a place that’s even later.'
        : done.length === 1 ? `The news starts at ${name(start)}, and its neighbors have heard a first time. Whose time is final?` : 'Who’s next?' };
  },
  act(g, v) {
    v = +v; const m = first(g), t = g.time[v]; if (t === null) return [false, `Nobody has told ${name(v)} anything yet.`];
    if (t > g.time[m]) return [false, `${name(v)[0].toUpperCase()}${name(v).slice(1)} says ${t}. But ${name(m)} is at ${g.time[m]}, and from there, a <b>faster way</b> might still come.`];
    const old = tell(g, v).filter(x => x[1] !== null); return [true, `Right: ${open(g).length ? `all the others are later than ${t}, so no detour can be faster` : 'nobody’s left who could bring a faster way'}.${old.length ? ` And look: ${KIT.list(old.map(([j, was, now]) => `${name(j)} drops from ${was} to ${now}`))}!` : ''}`];
  },
  best: first,
}; })();
const IDEA = {
  to: 'it-only-gets-worse',
  line: 'The **smallest open time is final**. Every other way would first go through a place that’s later, and roads never bring time back. That’s Dijkstra: BFS, but with a heap.',
  code: [['heap, final = [(0, start)], {}', 'The news starts here'], ['while heap:', ''], ['    time, place = heappop(heap)', 'The **smallest** open time'], ['    if place in final:', 'An old, slower message? Ignore it'], ['        continue', ''], ['    final[place] = time', 'From now on, it’s final'], ['    for neighbor, minutes in roads[place]:', 'It tells all its neighbors'], ['        heappush(heap, (time + minutes, neighbor))', 'Maybe they get a better time now']],
  ask: ['Every road takes exactly **1 minute**. What’s enough then?', ['A normal queue, so a BFS', 'You still need the heap', 'You have to try all the ways'], 0, 'If all roads are equally long, the times come out of the queue in the right order by themselves. The heap is only there because roads have different lengths.'],
};
