// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, until, cell, grid, lab } = PLAY, W = 4, H = 3, END = W * H - 1, right = i => i % W < W - 1 ? i + 1 : -1, down = i => i + W <= END ? i + W : -1, next = i => [right(i), down(i)].filter(j => j >= 0);
  const ready = g => i => g.best[i] === null && next(i).every(j => g.best[j] !== null), solve = f => { const b = []; for (let i = END; i >= 0; i--) b[i] = f[i] + Math.max(0, ...next(i).map(j => b[j])); return b; }; return {
  title: 'Ask the church first',
  intro: 'Write into each field how many mushrooms you can still get <b>from there to the church</b>, counting the field itself. But a field can only answer when the one <b>to its right</b> and the one <b>below it</b> are ready. So where do you begin?',
  deal: () => until(() => ({ field: Array.from({ length: W * H }, (_, i) => i && i < END ? 1 + rand(9) : 0), best: [...Array(END).fill(null), 0], arrow: {}, cur: -1 }), ({ field }) => { const b = solve(field), two = KIT.range(0, END).filter(i => next(i).length > 1); return two.every(i => b[right(i)] !== b[down(i)]) && two.some(i => field[right(i)] > field[down(i)] !== b[right(i)] > b[down(i)]); }),
  show(g) {
    const { field, best, arrow, cur } = g, over = best[0] !== null, way = [0]; if (over) while (way.at(-1) !== END) way.push(arrow[way.at(-1)] === '→' ? way.at(-1) + 1 : way.at(-1) + W);
    return { over, table: `<div>${lab('Large: the best from here. Small: the mushrooms, and the way')}${grid(field.map((v, i) => cell(i === END ? '⛪<small>0</small>' : `${best[i] ?? (i ? '' : '🚪')}<small>${i ? `🍄${v}` : ''} ${arrow[i] || ''}</small>`, i === cur ? 'now' : over && way.includes(i) ? 'hit' : best[i] !== null ? 'a' : '', best[i] === null && cur < 0 ? i : undefined, `Row ${Math.floor(i / W) + 1}, column ${i % W + 1}, ${v} mushrooms`)), W, 72)}</div>`,
      acts: cur < 0 ? [] : [['r', `→ ${field[cur]} + ${best[right(cur)]}`], ['d', `↓ ${field[cur]} + ${best[down(cur)]}`]],
      say: over ? `<b>${best[0]} mushrooms, and the arrows show the way.</b> Each field only asked its two neighbors. You filled 11 fields, and didn’t have to try all 10 ways one by one. In a wood with 20 × 20 fields, there are 35 billion ways, but only 400 fields.`
        : cur < 0 ? 'Tap a field that can answer now.' : 'Two neighbors are ready. Which way is better?' };
  },
  act(g, v) {
    const { field, best, cur } = g;
    if (cur < 0) {
      v = +v; if (!ready(g)(v)) { const m = next(v).filter(j => best[j] === null); return [false, `This field must ask its neighbors, but the one ${m.length > 1 ? 'to its right and the one below it are' : m[0] === right(v) ? 'to its right is' : 'below it is'} still empty.`]; }
      const n = next(v); if (n.length > 1) { g.cur = v; return [null, '']; } best[v] = field[v] + best[n[0]]; g.arrow[v] = n[0] === right(v) ? '→' : '↓'; return [true, `At the edge, there’s only one way: ${field[v]} + ${best[n[0]]} = ${best[v]}.`];
    }
    const a = best[right(cur)], b = best[down(cur)]; if (v !== (a > b ? 'r' : 'd')) return [false, `Look at the large numbers: ${Math.max(a, b)} is more than ${Math.min(a, b)}.`];
    best[cur] = field[cur] + Math.max(a, b); g.arrow[cur] = a > b ? '→' : '↓'; g.cur = -1; return [true, `${field[cur]} + ${Math.max(a, b)} = ${best[cur]}.`];
  },
  best: g => g.cur >= 0 ? g.best[right(g.cur)] > g.best[down(g.cur)] ? 'r' : 'd' : KIT.range(0, END).reverse().find(ready(g)),
}; })();
const IDEA = {
  to: 'ask-from-the-end',
  line: 'The state has **two numbers**, the row and the column. So the notes become a table. The only thing to find out: which fields do I need, and are they ready **before me**?',
  code: [['def most_mushrooms(field):', ''], ['    rows, cols = len(field), len(field[0])', ''], ['    best = [[0] * (cols + 1) for _ in range(rows + 1)]', 'The table, with zeros around the edge'], ['    for row in reversed(range(rows)):', 'From the church to the gate …'], ['        for col in reversed(range(cols)):', '… so both neighbors are ready'], ['            right = best[row][col + 1]', 'Ask the one on the right'], ['            down = best[row + 1][col]', 'Ask the one below'], ['            best[row][col] = field[row][col] + max(right, down)', 'The large number in the field'], ['    return best[0][0]', '']],
  ask: ['Which order would **also** work?', ['Column by column, from the last one, and each from the bottom up', 'Row by row, from the top down', 'Any order, if you fill all the fields'], 0, 'Then the right column and the field below are ready, too. The loops don’t have to look a certain way. They only must never ask an empty field.'],
};
