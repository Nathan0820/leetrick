// Round 2 and 3 of the game (see book/rounds.js).
const ROUND = (() => { const { rand, mix, until, cell } = PLAY, UP = [-1, 0, 0, 1, 1, 2, 2], X = [50, 26, 74, 13, 39, 61, 87], Y = [30, 118, 118, 206, 206, 206, 206], kids = i => i > 2 ? [] : [2 * i + 1, 2 * i + 2];
  const sum = a => a.reduce((x, y) => x + y, 0), ready = g => i => !g.ans[i] && kids(i).every(k => g.ans[k]);
  const solve = (v, i) => { const c = kids(i).map(k => solve(v, k)); return [v[i] + sum(c.map(x => x[1])), sum(c.map(x => Math.max(...x)))]; };
  // The right answer, what you get if you forget the rule, and one more.
  const options = (g, i, q) => { const c = kids(i).map(k => g.ans[k]), right = q ? sum(c.map(x => Math.max(...x))) : g.v[i] + sum(c.map(x => x[1])), wrong = q ? [sum(c.map(x => x[1])), g.v[i] + right] : [g.v[i] + sum(c.map(x => Math.max(...x))), g.v[i]];
    return mix([...new Set([right, ...wrong, right + 2, right + 3])].slice(0, 3)); }; return {
  title: 'Ask the children first',
  intro: 'Now each apple tells its parent <b>two numbers</b>: the best basket <b>with</b> this apple, and the best one <b>without</b> it. Then nobody has to look at the whole tree. Tap an apple that can answer already.',
  deal: () => until(() => ({ v: UP.map(() => 1 + rand(9)), ans: Array(7).fill(null), cur: -1, q: 0, opts: [] }), g => { const a = [0, 1, 2].map(i => solve(g.v, i)); return a[0][0] !== a[0][1] && a[1][0] > a[1][1] !== a[2][0] > a[2][1]; }),
  show(g) {
    const { v, ans, cur, q, opts } = g, over = !!ans[0];
    return { over, table: `<div class="r-tree" style="--th:262px"><svg viewBox="0 0 100 262" preserveAspectRatio="none" aria-hidden="true">${UP.map((p, i) => p < 0 ? '' : `<path d="M${X[p]} ${Y[p]}L${X[i]} ${Y[i]}"/>`).join('')}</svg>${v.map((x, i) => { const c = i === cur ? 'now' : ans[i] ? 'hit' : '', tap = !ans[i] && cur < 0;
        return cell(x, c, tap ? `n${i}` : undefined, `Apple worth ${x}`).replace('class="gc', `style="left:${X[i]}%;top:${Y[i]}px" class="gc`) + (ans[i] ? `<small style="left:${X[i]}%;top:${Y[i] + 26}px"><b>${ans[i][0]}</b> | <b>${ans[i][1]}</b></small>` : i === cur && q ? `<small style="left:${X[i]}%;top:${Y[i] + 26}px"><b>${solve(v, i)[0]}</b> | ?</small>` : ''); }).join('')}</div><p class="lab">Below each apple: best with it | best without it</p>`,
      acts: cur < 0 ? [] : opts.map(o => [`o${o}`, String(o)]),
      say: over ? `<b>The best basket is worth ${Math.max(...ans[0])}.</b> Each apple only asked its two children, and never looked further down. That’s 7 small answers, although there are 128 possible baskets.`
        : cur < 0 ? 'Which apple can answer now?' : q ? `And the best basket below here <b>without</b> the ${v[cur]}?` : `The best basket from here down, <b>with</b> the ${v[cur]}?` };
  },
  act(g, v) {
    const n = +v.slice(1);
    if (v[0] === 'n') {
      if (!ready(g)(n)) return [false, `The ${g.v[n]} has to wait. Its children haven’t answered yet, so start further down.`];
      if (n > 2) { g.ans[n] = [g.v[n], 0]; return [true, `Nothing hangs below it. With it: ${g.v[n]}. Without it: 0.`]; }
      g.cur = n; g.q = 0; g.opts = options(g, n, 0); return [null, ''];
    }
    const i = g.cur, right = solve(g.v, i)[g.q];
    if (n !== right) return [false, g.q ? 'Without this apple, each child may do what’s best for it: the <b>larger one</b> of its two numbers.' : `If you take the ${g.v[i]}, both children must stay. So use their numbers <b>without</b>, the ones on the right.`];
    if (!g.q) { g.q = 1; g.opts = options(g, i, 1); return [true, `Right: ${g.v[i]} plus what the children have <b>without</b> themselves.`]; }
    g.ans[i] = solve(g.v, i); g.cur = -1; return [true, 'Right: the larger number of each child, added up.'];
  },
  best: g => g.cur >= 0 ? `o${solve(g.v, g.cur)[g.q]}` : `n${[6, 5, 4, 3, 2, 1, 0].find(ready(g))}`,
}; })();
const IDEA = {
  to: 'return-two-answers',
  line: 'You never looked at the whole tree. Each node **trusts the answers of its children**, and puts them together. That’s all that recursion does.',
  code: [['def best(node):', 'One apple answers'], ['    if not node:', ''], ['        return 0, 0', 'Nothing there: 0 with it, and 0 without it'], ['    left = best(node.left)', 'Ask the children **first**'], ['    right = best(node.right)', ''], ['    with_it = node.val + left[1] + right[1]', 'Take it, so both children must stay'], ['    without = max(left) + max(right)', 'Leave it, so each child does what’s best'], ['    return with_it, without', 'The two numbers for the parent']],
  ask: ['Now you want to know **how tall** a tree is. What should each child tell its parent?', ['How tall it is itself', 'All the values below it', 'How far it is from the root'], 0, 'Then the parent takes the larger one, and adds 1. For most tree problems, this is the only question: what do I need from my children?'],
};
