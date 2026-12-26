// The basics of this chapter, for beginners: what it is, what it can do, when to use it, and one small example with its animation.
// ops: [what you want, the code, what it costs]. In `code`, text after ¤ is a tag for the steps, and ! marks the most important line. first: NeetCode problems to begin with.
const BASICS = (({ grid }) => ({
  title: 'What is 2-D DP?', test: 'cheapest([[1, 3, 1], [2, 1, 4]])', fig: 'You go from the top left to the bottom right, only right or down. What’s the lowest sum on the way?', ask: 'The same idea as in 1-D DP, but one number isn’t enough to describe a small question. You need **two**.',
  what: ['Which two? In a grid, it’s the row and the column. With two words, it’s how much of each word you’ve used. With a backpack, it’s how many things you’ve looked at, and how much room is left.', 'So your answers go into a **table**. Each box asks only a few boxes that are already filled: mostly the one above, the one to the left, and the one between them.'],
  ops: [['Create the table', '[[0] * cols for _ in range(rows)]', 'O(rows · cols)'], ['Fill one box', 'best[r][c] = …', 'O(1)'], ['Fill all of them', 'for r …: for c …:', 'O(rows · cols)'], ['Keep only the last row', 'best = [0] * cols', 'O(cols) space']],
  use: ['Ways through a grid', 'You compare two words or two lists', 'You pick things, and there’s a limit', 'With one index, your sentence isn’t complete'],
  trap: 'Never write `[[0] * cols] * rows`. Then all the rows are the **same** list, and if you change one, you change them all.',
  code: `def cheapest(grid):
    rows, cols = len(grid), len(grid[0])
    best = [[0] * cols for _ in range(rows)]¤init
    for r in range(rows):
        for c in range(cols):
            above = best[r - 1][c] if r else inf¤fill
            before = best[r][c - 1] if c else inf¤fill
            came = min(above, before) if r or c else 0¤fill!
            best[r][c] = came + grid[r][c]¤fill
    return best[-1][-1]¤done`,
  run(s) { const G = [[1, 3, 1], [2, 1, 4]], B = [['', '', ''], ['', '', '']], v = (is, k) => [grid(G, { label: 'grid', is: { now: k || [] } }), grid(B, { label: 'best: the lowest sum up to this box', is: { ...is, ghost: (r, c) => B[r][c] === '' } })];
    s('init', 'An empty table', '`best[r][c]` is the lowest sum on the way **from the start to this box**.', ...v({}));
    G.forEach((R, r) => R.forEach((x, c) => { const a = r ? B[r - 1][c] : null, b = c ? B[r][c - 1] : null, m = a === null ? b ?? 0 : b === null ? a : Math.min(a, b); B[r][c] = m + x;
      s('fill', r + c === 0 ? 'The start' : `This box is ${m + x}`, r + c === 0 ? 'Here we only pay the **1**.' : a !== null && b !== null ? `From above it’s ${a}, and from the left it’s ${b}. We take the smaller one: ${m} + ${x} = **${m + x}**.` : `We can only come from ${a === null ? 'the left' : 'above'}: ${m} + ${x} = **${m + x}**.`, ...v({ now: [[r, c]], a: [...r ? [[r - 1, c]] : [], ...c ? [[r, c - 1]] : []] }, [[r, c]])); }));
    s('done', 'The answer is in the corner', 'The best way costs **8**. We looked at each box only once, although there are several ways through it. 🎉', ...v({ hit: [[1, 2]] })); return B[1][2]; },
  tip: 'What do I have to know to describe what’s left? If it’s two things, you need a table.',
  quiz: [['You compare two words. What does best[i][j] usually mean?', ['The answer for the first i letters of one word, and the first j letters of the other', 'How often letter i is in word j', 'Whether the words are the same'], 0, 'With that, each box follows from a slightly shorter pair of words.'], ['In which order do you fill the table here?', ['Any order is fine', 'So that the box above and the box to the left are already filled', 'From the bottom right to the top left'], 1, 'Each box has to find its answers ready. Row by row, from left to right, does that.']],
  first: [62, 1143, 518] }))(KIT);
