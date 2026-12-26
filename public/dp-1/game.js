// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, until, cell, grid, lab } = PLAY, N = 7, land = (g, i) => Math.min(N, i + g.jars[i][1] + 1);
  const solve = jars => { const f = Array(N + 1).fill(0); for (let i = N - 1; i >= 0; i--) f[i] = Math.max(f[i + 1], jars[i][0] + f[Math.min(N, i + jars[i][1] + 1)]); return f; }; return {
  title: 'Begin at the last jar',
  intro: 'Now the clever way: go <b>from the back to the front</b>, and stick a note on each jar: how many spoons can I still get <b>from here on</b>? For each jar, there are only two choices, and the notes behind it already know the rest.',
  deal: () => until(() => { const jars = Array.from({ length: N }, () => [2 + rand(8), rand(4)]); return { jars, i: N - 1, note: [...Array(N).fill(null), 0], to: 0 }; }, ({ jars }) => { const f = solve(jars), skip = jars.filter((_, i) => f[i] === f[i + 1]).length; return skip > 1 && skip < 5 && jars[N - 1][1] < 2 && jars.filter(j => j[1] > 1).length > 2 && jars.every(([p, r], i) => p + f[Math.min(N, i + r + 1)] !== f[i + 1]); }),
  show(g) {
    const { jars, i, note, to } = g, over = i < 0, way = []; if (over) for (let k = 0; k < N;) if (note[k] === note[k + 1]) k++; else { way.push(k); k = land(g, k); }
    const one = k => k === N ? `🏁<small>end</small><small class="note">0</small>` : `🍯 ${jars[k][0]}<small>hide ${jars[k][1]}</small>${note[k] === null ? '<small>&nbsp;</small>' : `<small class="note">${note[k]}</small>`}`;
    return { over, table: `<div>${lab('The yellow notes: how much you can get from here on')}${grid(KIT.range(0, N).map(k => cell(one(k), k === i ? 'nb' : over && way.includes(k) ? 'hit' : k === to && to ? 'a' : k < i ? 'dim' : '', !over && !to && k > i ? k : undefined, k === N ? 'The end of the shelf' : `Jar ${k + 1}`)), 4, 82)}</div>`,
      acts: to ? [['take', `Take it: ${jars[i][0]} + ${note[to]}`], ['skip', `Walk past: ${note[i + 1]}`]] : [],
      say: over ? `<b>${note[0]} spoons are possible, and the first note says so.</b> The green jars are the best way. You answered 7 small questions, although there are 128 ways to choose from 7 jars.`
        : to ? `Which one is better for jar ${i + 1}?` : `Jar ${i + 1} gives <b>${jars[i][0]}</b> spoons, and then you hide for <b>${KIT.s1(jars[i][1], 'jar')}</b>. If you take it, where can you go on? Tap that place.` };
  },
  act(g, v) {
    const { jars, i, note, to } = g;
    if (!to) { const t = land(g, i), r = jars[i][1]; if (+v !== t) return [false, r ? `You hide while ${r === 1 ? 'one jar goes' : `${r} jars go`} by. So skip ${r === 1 ? 'the next one' : `the next ${r}`}, and take the place behind ${r === 1 ? 'it' : 'them'}.` : 'This one is quiet, so you go on right at the next place.']; g.to = t; return [true, `From there, you still get <b>${note[t]}</b>. The note says so, so you don’t have to calculate it again.`]; }
    const a = jars[i][0] + note[to], b = note[i + 1], right = a > b ? 'take' : 'skip'; if (v !== right) return [false, `Compare: ${jars[i][0]} + ${note[to]} = ${a}, and walking past gives ${b}.`];
    note[i] = Math.max(a, b); g.i--; g.to = 0; return [true, `So the note on jar ${i + 1} says <b>${note[i]}</b>.`];
  },
  best: g => g.to ? g.jars[g.i][0] + g.note[g.to] > g.note[g.i + 1] ? 'take' : 'skip' : land(g, g.i),
}; })();
const IDEA = {
  to: 'start-at-the-end',
  line: 'Each note answers **one small question**: what’s the best from here on? Once it’s written down, nobody has to think about it again. That’s dynamic programming.',
  code: [['def most_spoons(jars):', ''], ['    best = [0] * (len(jars) + 1)', 'The notes. At the end of the shelf, it’s 0'], ['    for i in reversed(range(len(jars))):', 'From the last jar to the first one'], ['        spoons, hide = jars[i]', ''], ['        after = min(len(jars), i + hide + 1)', 'The place where you can go on'], ['        take = spoons + best[after]', 'Take it, and read the note over there'], ['        skip = best[i + 1]', 'Walk past, and read the next note'], ['        best[i] = max(take, skip)', 'The better one goes on the note'], ['    return best[0]', '']],
  ask: ['A thief may not rob two houses **next to each other**. What does `take` look like there?', ['`nums[i] + best[i + 1]`', '`nums[i] + best[i + 2]`', '`nums[i] + nums[i + 2]`'], 1, 'After house i, the next one is closed, so you go on at i + 2. And you add the **note** there, not only the house, because the note knows the whole rest.'],
};
