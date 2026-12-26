// Round 1 and 3 of the game (see book/rounds.js). The messenger with the hammer is round 2.
const ROUND = (() => { const { rand, until, cell, grid, lab } = PLAY, W = 6, H = 5, END = W * H - 1, near = i => [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(j => j >= 0 && j <= END);
  const flood = wall => { const d = Array(W * H).fill(-1), q = [0]; d[0] = 0; while (q.length) { const i = q.shift(); for (const j of near(i)) if (!wall[j] && d[j] < 0) { d[j] = d[i] + 1; q.push(j); } } return d; };
  const now = g => g.d.flatMap((x, i) => x === g.t ? [i] : []), left = g => now(g).filter(i => !g.wet.includes(i));
  const back = g => { const way = [END]; while (way.at(-1)) way.push(near(way.at(-1)).find(j => g.d[j] === g.d[way.at(-1)] - 1)); return way; }; return {
  first: true, title: 'The water finds the way',
  intro: 'A spring opens at the top left. Every minute, the water flows into <b>all the free neighbors</b> of the wet fields. You are the water! When does it reach the castle, and what does that tell you about the <b>shortest way</b>?',
  deal: () => until(() => { const wall = Array.from({ length: W * H }, (_, i) => i && i < END && Math.random() < .3); return { wall, d: flood(wall), t: 1, wet: [0] }; }, ({ d }) => { const n = d[END], wide = KIT.range(1, n - 1).map(t => d.filter(x => x === t).length); return n > 8 && n < 13 && d.filter(x => x > 0 && x < n).length < 20 && wide.filter(x => x > 1).length > 4; }),
  show(g) {
    const { wall, d, t, wet } = g, over = wet.includes(END), way = over ? back(g) : [];
    return { over, table: `<div>${lab(over ? 'The numbers: in which minute the water came' : `Minute ${t}`)}${grid(wall.map((w, i) => w ? cell('🧱', 'dim') : way.includes(i) ? cell(i === END ? '🏰' : i ? d[i] : '⛲', 'hit') : wet.includes(i) ? cell(i ? d[i] : '⛲', d[i] === t ? 'now' : 'a') : over ? cell(i === END ? '🏰' : '') : cell(i === END ? '🏰' : '', '', i, `Row ${Math.floor(i / W) + 1}, column ${i % W + 1}${i === END ? ', the castle' : ''}`)), W, 52)}</div>`,
      say: over ? `<b>The water reaches the castle in minute ${t}.</b> So the shortest way has ${t} steps: over a shorter one, the water would have come <b>earlier</b>. To find the way, go back from number to number. And no field was visited twice.`
        : `Which fields get wet in minute <b>${t}</b>? Tap ${left(g).length === 1 ? 'the last one' : `all ${left(g).length}`}.` };
  },
  act(g, v) {
    v = +v; if (g.d[v] !== g.t) return [false, 'The water can’t get there yet. It only flows into fields right next to a wet one, and not diagonally.'];
    g.wet.push(v); if (v === END) return [true, '']; if (!left(g).length) { g.t++; return [true, `Minute ${g.t - 1} is over. All these fields are exactly ${KIT.s1(g.t - 1, 'step')} away.`]; } return [null, ''];
  },
  best: g => g.d[END] === g.t ? END : left(g)[0],
}; })();
const IDEA = {
  to: 'the-place-isnt-enough',
  line: 'The water goes **ring by ring**: first everything that’s 1 step away, then 2 steps, then 3. So whoever is reached for the first time is reached on a **shortest way**. That’s BFS.',
  code: [['queue = deque([(start, 0)])', 'The spring, in minute 0'], ['visited = {start}', 'The wet fields'], ['while queue:', ''], ['    place, minute = queue.popleft()', 'Always the **oldest** wet field first'], ['    if place == castle:', ''], ['        return minute', 'The first time is the shortest way'], ['    for neighbor in neighbors(place):', 'The water flows into all free neighbors'], ['        if neighbor not in visited:', 'What’s wet already doesn’t count'], ['            visited.add(neighbor)', ''], ['            queue.append((neighbor, minute + 1))', 'It’s their turn one minute later']],
  ask: ['Now there are **three springs**, and they all open at the same time. What’s the smallest change?', ['Start once from each spring, and compare', 'Put all three into the queue at the beginning', 'Use a heap and not a queue'], 1, 'Then the three waves grow together, and each field is reached by the nearest spring. To start three times also works, but it’s three times the work. And in round 2, a place was more than a field: “here, with the hammer” and “here, without it” are two different places!'],
};
